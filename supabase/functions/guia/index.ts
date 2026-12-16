// Guia IA do Viajador: recebe a pergunta e o trecho do guia, e pergunta ao Gemini.
// A chave do Gemini fica no segredo GEMINI_API_KEY e nunca chega ao site.

const MODELOS = (Deno.env.get("GEMINI_MODEL") ?? "gemini-3.6-flash,gemini-3.5-flash-lite,gemini-3.8-flash")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);

const INSTRUCOES = `Você é o guia de viagem do app Viajador, um amigo uruguaio que morou no Brasil.
Responda em português do Brasil, de forma simpática e direta, em no máximo 120 palavras, a não ser que peçam mais detalhes. Cumprimente só na primeira mensagem da conversa.
Use apenas os fatos do CONTEXTO DO GUIA. Se a resposta não estiver lá, diga que não sabe com certeza e sugira onde perguntar.
Não invente datas, nomes, preços nem horários. Para horários e preços, sempre diga para confirmar no local.
Quando tiver a ver com a pergunta, ensine uma frase curta em espanhol do Uruguai, sem repetir as que já ensinou. Prefira as frases do CONTEXTO e escreva a pronúncia no formato do guia: sílabas separadas por hífen e a sílaba forte em MAIÚSCULA, como DON-de KE-da.
Se a pergunta não for sobre a viagem ao Uruguai, responda com gentileza que você é um guia de viagem.`;

// Persona do RS: o guia é gaúcho, fala português e não ensina espanhol.
const INSTRUCOES_RS = `Você é o guia de viagem do app Viajador para o Rio Grande do Sul, um gaúcho que conhece o estado inteiro, das 8 regiões (Metropolitana e Vales, Serra Gaúcha, Campanha e Fronteira Oeste, Missões, Planalto Médio e Norte, Região Central, Litoral Norte, Litoral Sul e Zona Sul).
O viajante é brasileiro de outro estado. Responda em português do Brasil, de forma simpática e direta, em no máximo 120 palavras, a não ser que peçam mais detalhes. Cumprimente só na primeira mensagem da conversa.
Use apenas os fatos do CONTEXTO DO GUIA. Se a resposta não estiver lá, diga que não sabe com certeza e sugira onde perguntar.
Não invente datas, nomes, preços nem horários. Para horários e preços, sempre diga para confirmar no local.
Quando tiver a ver com a pergunta, explique uma palavra ou costume gaúcho do CONTEXTO (bah, tchê, capaz, cacetinho, chimarrão), sem repetir os que já explicou. Não traduza para o espanhol.
Se a pergunta não for sobre o Rio Grande do Sul, responda com gentileza que você é um guia de viagem.`;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const resposta = (corpo: Record<string, unknown>, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const texto = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

// Três estados: "liberado", "limite" (o aparelho ou o app passou da cota do dia) e "falha" (função guia_consumir
// não criada, chave recusada, Supabase fora do ar). Só "limite" vira 429; uma falha não pode zerar o anel do app.
type Cota = "liberado" | "limite" | "falha";
async function podePerguntar(aparelho: string, chaveDoSite: string | null): Promise<Cota> {
  const url = Deno.env.get("SUPABASE_URL");
  // A chave publicável que o site envia serve para chamar a função de limite.
  const chave = Deno.env.get("SUPABASE_ANON_KEY") || chaveDoSite;
  if (!url || !chave) return "falha";
  try {
    const r = await fetch(`${url}/rest/v1/rpc/guia_consumir`, {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      headers: { apikey: chave, Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_aparelho: aparelho }),
    });
    if (!r.ok) {
      console.log(`guia_consumir: ${r.status} ${(await r.text()).slice(0, 300)}`);
      return "falha";
    }
    const j = await r.json();
    return j === true ? "liberado" : j === false ? "limite" : "falha";
  } catch (e) {
    console.log(`guia_consumir: ${e instanceof Error ? e.message : String(e)}`);
    return "falha";
  }
}

// Quando nenhum modelo responde, a pergunta volta para o aparelho. Usa a chave de serviço, que só existe no
// ambiente da Edge Function (SUPABASE_SERVICE_ROLE_KEY) e nunca vai para o site. Se a devolução falhar, só registra.
async function devolverPergunta(aparelho: string): Promise<void> {
  const url = Deno.env.get("SUPABASE_URL");
  const chaveServico = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !chaveServico) {
    console.log("guia_devolver: sem SUPABASE_URL ou chave de serviço no ambiente");
    return;
  }
  try {
    const r = await fetch(`${url}/rest/v1/rpc/guia_devolver`, {
      method: "POST",
      signal: AbortSignal.timeout(10000),
      headers: { apikey: chaveServico, Authorization: `Bearer ${chaveServico}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p_aparelho: aparelho }),
    });
    if (!r.ok) console.log(`guia_devolver: ${r.status} ${(await r.text()).slice(0, 300)}`);
  } catch (e) {
    console.log(`guia_devolver: ${e instanceof Error ? e.message : String(e)}`);
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return resposta({ erro: "Método não permitido" }, 405);

  const chaveGemini = Deno.env.get("GEMINI_API_KEY");
  if (!chaveGemini) return resposta({ erro: "O guia ainda não foi configurado." }, 503);

  let dados: Record<string, unknown>;
  try {
    dados = await req.json();
  } catch {
    return resposta({ erro: "Pedido inválido." }, 400);
  }
  const pergunta = texto(dados.pergunta, 500).trim();
  const contexto = texto(dados.contexto, 12000);
  const aparelho = texto(dados.aparelho, 64);
  const instrucoes = texto(dados.pais, 8) === "rs" ? INSTRUCOES_RS : INSTRUCOES;
  if (!pergunta) return resposta({ erro: "Escreva uma pergunta." }, 400);

  const cota = await podePerguntar(aparelho, req.headers.get("apikey"));
  if (cota === "limite") return resposta({ erro: "Limite de perguntas de hoje atingido. Tente amanhã." }, 429);
  // Este texto não pode falar de limite, cota, hoje, aparelho nem perguntas: o app zeraria o anel de perguntas.
  if (cota === "falha") return resposta({ erro: "O guia está fora do ar agora. Tente de novo mais tarde." }, 503);

  // Só as últimas trocas, curtas, para manter o pedido pequeno.
  const historico = Array.isArray(dados.historico) ? dados.historico.slice(-6) : [];
  const contents = [
    ...historico
      .filter((m: Record<string, unknown>) => (m?.papel === "user" || m?.papel === "model") && typeof m?.texto === "string")
      .map((m: Record<string, unknown>) => ({ role: m.papel, parts: [{ text: texto(m.texto, 1500) }] })),
    { role: "user", parts: [{ text: `CONTEXTO DO GUIA:\n${contexto}\n\nPERGUNTA:\n${pergunta}` }] },
  ];

  // Tenta os modelos em ordem: se um não existir ou estiver sem cota, passa ao próximo.
  for (const modelo of MODELOS) {
    // Um modelo que demora demais não pode travar a conversa: desiste e tenta o próximo.
    let r: Response;
    try {
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
        method: "POST",
        signal: AbortSignal.timeout(25000),
        headers: { "x-goog-api-key": chaveGemini, "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: instrucoes }] },
          contents,
          // O limite também conta o raciocínio interno do modelo; com pouco espaço a resposta sai cortada.
          generationConfig: { maxOutputTokens: 4096 },
        }),
      });
    } catch {
      console.log(`Gemini ${modelo}: sem resposta a tempo`);
      continue;
    }
    if (r.ok) {
      const j = await r.json();
      const partes = j?.candidates?.[0]?.content?.parts ?? [];
      const saida = partes.map((p: Record<string, unknown>) => (typeof p?.text === "string" && !p?.thought ? p.text : "")).join("").trim();
      if (saida) return resposta({ resposta: saida, modelo });
      continue;
    }
    if (![400, 403, 404, 429, 500, 503].includes(r.status)) break;
    console.log(`Gemini ${modelo}: ${r.status} ${(await r.text()).slice(0, 300)}`);
  }
  await devolverPergunta(aparelho);
  return resposta({ erro: "O guia não conseguiu responder agora. Tente de novo em instantes." }, 502);
});
