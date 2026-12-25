// Testes de lógica do Viajador sobre os dados reais (data/uy.js e data/rs.js).
// Rodar: node --test tests/   (só node:test e node:assert/strict; nada de npm)
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { carregarApp } from "./carregar.mjs";

const uy = carregarApp("uy");
const rs = carregarApp("rs");
const nomes = (lista) => [...lista].map((x) => x.l.nome);
// Objetos criados dentro do vm têm outro Array/Object: copia para comparar com deepEqual.
const plano = (v) => JSON.parse(JSON.stringify(v));
const obrigatorios = (app, cidades) => app.dados.lugares.filter((c) => cidades.includes(c.cidade)).flatMap((c) => c.itens).filter((l) => l.prioridade === "obrigatorio").map((l) => l.nome);

describe("montarRoteiro", () => {
  const casos = [
    ["uy", uy, ["Montevidéu"], 2],
    ["uy", uy, ["Montevidéu", "Punta del Este"], 3],
    ["rs", rs, ["Metropolitana e Vales", "Serra Gaúcha"], 3],
    ["rs", rs, ["Metropolitana e Vales"], 2],
  ];

  for (const [sigla, app, cidades, dias] of casos) {
    test(`automático respeita o teto de 25% de estrada (${sigla}: ${cidades.join(" + ")}, ${dias} dias)`, () => {
      const r = app.montarRoteiro(cidades, dias, { limiteEstrada: 0.25 });
      assert.ok(r.escolhidos.size > 0, "o roteiro tem paradas");
      assert.ok(r.estrada.fracao <= 0.25 + 1e-9, `estrada em ${(r.estrada.fracao * 100).toFixed(1)}% do tempo`);
    });

    test(`automático põe todo obrigatório que cabe (${sigla}: ${cidades.join(" + ")})`, () => {
      const r = app.montarRoteiro(cidades, dias, { limiteEstrada: 0.25 });
      const dentro = new Set(nomes(r.escolhidos));
      const fora = new Set([...nomes(r.faltam), ...nomes(r.longe)]);
      for (const nome of obrigatorios(app, cidades)) assert.ok(dentro.has(nome) || fora.has(nome), `${nome} não está no roteiro nem listado como de fora`);
    });
  }

  test("sem limite de estrada, o roteiro pode passar de 25%; com limite, nunca passa", () => {
    const todas = uy.dados.lugares.map((c) => c.cidade);
    const comLimite = uy.montarRoteiro(todas, 3, { limiteEstrada: 0.25 });
    const semLimite = uy.montarRoteiro(todas, 3, { limiteEstrada: null });
    assert.ok(comLimite.estrada.fracao <= 0.25 + 1e-9);
    assert.ok(semLimite.estrada.fracao >= comLimite.estrada.fracao);
  });

  test("Do meu jeito usa só os lugares marcados com Quero ir, de qualquer cidade", () => {
    // Um de Montevidéu, um de Punta del Este e um de Piriápolis: nomes tirados do próprio dado.
    const [mvd, punta, piri] = ["Montevidéu", "Punta del Este", "Piriápolis"].map((c) => uy.dados.lugares.find((x) => x.cidade === c).itens[0].nome);
    const quero = new Set([mvd, punta, piri]);
    const r = uy.montarRoteiro(uy.dados.lugares.map((c) => c.cidade), 3, { so: quero, limiteEstrada: 0.25, podeTirarObrig: true });
    for (const nome of nomes(r.escolhidos)) assert.ok(quero.has(nome), `${nome} não foi marcado`);
    const todos = new Set([...nomes(r.escolhidos), ...nomes(r.faltam), ...nomes(r.sobras), ...nomes(r.longe)]);
    for (const nome of quero) assert.ok(todos.has(nome), `${nome} sumiu do resultado`);
    assert.ok(r.estrada.fracao <= 0.25 + 1e-9);
  });

  test("lugares em Já fui ficam de fora do automático", () => {
    const fui = new Set(["Teatro Solís", "Mercado del Puerto", "Ciudad Vieja & Peatonal Sarandí"]);
    const r = uy.montarRoteiro(["Montevidéu"], 3, { sem: fui, limiteEstrada: 0.25 });
    for (const nome of [...nomes(r.escolhidos), ...nomes(r.sobras)]) assert.ok(!fui.has(nome), `${nome} já foi visitado e voltou ao roteiro`);
  });

  test("troca de parada: o escolhido entra (como obrigatório) e o trocado sai", () => {
    const base = uy.montarRoteiro(["Montevidéu"], 2, { limiteEstrada: 0.25 });
    const de = nomes(base.escolhidos)[0];
    const para = uy.dados.lugares[0].itens.map((l) => l.nome).find((n) => !nomes(base.escolhidos).includes(n));
    assert.ok(para, "há um lugar de fora para trocar");
    const r = uy.montarRoteiro(["Montevidéu"], 2, { sem: new Set([de]), forcar: new Set([para]), limiteEstrada: 0.25 });
    assert.ok(nomes(r.escolhidos).includes(para), `${para} deveria entrar`);
    assert.ok(!nomes(r.escolhidos).includes(de), `${de} deveria sair`);
    assert.ok([...r.escolhidos].find((x) => x.l.nome === para).obrig, "o lugar da troca entra como obrigatório");
  });

  test("a agenda só tem lugares escolhidos, em manhã, tarde e noite", () => {
    const r = rs.montarRoteiro(["Metropolitana e Vales"], 2, { limiteEstrada: 0.25 });
    assert.equal(r.agenda.length, 2);
    const naAgenda = r.agenda.flat().flatMap((tu) => tu.itens).filter((y) => y.l && !y.continua && !y.estrada && !y.estradaSegue);
    for (const y of naAgenda) assert.ok(r.escolhidos.has(y), `${y.l.nome} na agenda sem estar escolhido`);
    for (const dia of r.agenda) assert.deepEqual(plano(dia.map((tu) => tu.id)), ["manha", "tarde", "noite"]);
  });

  test("diasParaIncluir nunca sugere menos dias que o já escolhido quando faltam obrigatórios", () => {
    const opcoes = { sem: new Set(), forcar: new Set(), limiteEstrada: 0.25 };
    const r = uy.montarRoteiro(["Montevidéu", "Punta del Este"], 1, opcoes);
    const semTempo = r.faltam.filter((x) => !r.longe.includes(x));
    assert.ok(semTempo.length > 0, "em 1 dia com 2 cidades falta obrigatório por tempo");
    const aviso = uy.diasParaIncluir(["Montevidéu", "Punta del Este"], 1, opcoes, semTempo);
    assert.ok(aviso.dias === null || aviso.dias > 1, `dias sugeridos (${aviso.dias}) deveria ser > 1 ou null`);
    if (aviso.dias !== null) {
      const t = uy.montarRoteiro(["Montevidéu", "Punta del Este"], aviso.dias, opcoes);
      const aindaFaltam = semTempo.filter((x) => !aviso.nunca.includes(x.l) && t.faltam.some((y) => y.l === x.l));
      assert.equal(aindaFaltam.length, 0, "nos dias sugeridos, os obrigatórios avisados devem entrar");
    }
  });
});

describe("diaCerto (aviso de dia da semana no roteiro)", () => {
  const dicaDe = (app, nome) => app.dados.lugares.flatMap((c) => c.itens).find((l) => l.nome === nome).dica;

  test("UY: Feria de Tristán Narvaja (só aos domingos) avisa", () => {
    const nome = uy.dados.lugares.flatMap((c) => c.itens).find((l) => /Trist[aá]n Narvaja/.test(l.nome)).nome;
    assert.equal(uy.diaCerto(dicaDe(uy, nome)), "Encaixe este num domingo.");
  });

  test("RS: Parque Farroupilha (aos domingos, o Brique) avisa", () => {
    const nome = rs.dados.lugares.flatMap((c) => c.itens).find((l) => /Farroupilha/.test(l.nome) && /domingos/.test(l.dica)).nome;
    assert.equal(rs.diaCerto(dicaDe(rs, nome)), "Encaixe este num domingo.");
  });

  test("RS: Morro do Farol (Igreja de São Domingos) não avisa", () => {
    assert.equal(rs.diaCerto(dicaDe(rs, "Morro do Farol")), "");
  });

  test("nome próprio ou ordinal não vira aviso; preposição + dia vira", () => {
    assert.equal(uy.diaCerto("Em Caçapava do Sul, que foi a segunda capital farroupilha."), "");
    assert.equal(uy.diaCerto("Rua Domingos de Almeida"), "");
    assert.equal(uy.diaCerto(""), "");
    assert.equal(uy.diaCerto(undefined), "");
    assert.equal(uy.diaCerto("Só domingo de manhã."), "Encaixe este num domingo.");
    assert.equal(uy.diaCerto("Feira às segundas-feiras."), "Encaixe este numa segunda.");
    assert.equal(uy.diaCerto("Show nos sábados à noite."), "Encaixe este num sábado.");
    assert.equal(uy.diaCerto("AS TERÇAS tem desconto."), "Encaixe este numa terça.");
    assert.equal(uy.diaCerto("Toda quinta tem roda de samba."), "Encaixe este numa quinta.");
  });
});

describe("lugaresCitados", () => {
  test("UY: acha até 3 lugares, na ordem em que aparecem", () => {
    const texto = "O Teatro Solís abriu em 1856. Fica a poucos passos da Plaza Independencia, e dali dá pra descer ao Mercado del Puerto e depois à Rambla.";
    assert.deepEqual(plano(uy.lugaresCitados(texto)), ["teatro-solis", "plaza-independencia", "mercado-del-puerto"]);
  });

  test("RS: aceita o nome curto (Mercado Público) e o nome inteiro", () => {
    const texto = "Você está perto do **Mercado Público**, inaugurado em 1869. Dali, a Casa de Cultura Mario Quintana fica a uns 700 m.";
    assert.deepEqual(plano(rs.lugaresCitados(texto)), ["mercado-publico-poa", "casa-de-cultura-mario-quintana"]);
  });

  test("ignora acento e caixa", () => {
    assert.deepEqual(plano(uy.lugaresCitados("passei no TEATRO SOLIS ontem")), ["teatro-solis"]);
  });

  test("texto sem lugar do guia não gera cartão", () => {
    assert.deepEqual(plano(uy.lugaresCitados("Peça a conta com ¿Me traés la cuenta?")), []);
    assert.deepEqual(plano(rs.lugaresCitados("Bah, tchê, que frio!")), []);
  });

  test("todo id devolvido existe no guia do país", () => {
    const ids = new Set(rs.dados.guia.map((g) => g.id));
    const texto = rs.dados.guia.slice(0, 10).map((g) => g.lugar).join(". ");
    const achados = rs.lugaresCitados(texto);
    assert.equal(achados.length, 3);
    for (const id of achados) assert.ok(ids.has(id));
  });
});

describe("calcularMoeda", () => {
  const cfg = uy.dados.moeda;
  const est = (o) => ({ taxa: cfg.taxaPadrao, valor: "740", direcao: "local-brl", gorjeta: false, ...o });

  test("UYU → BRL com a taxa padrão", () => {
    const r = uy.calcularMoeda(est({ taxa: 7.4, valor: "740" }));
    assert.equal(r.principal, "R$ 100,00");
    assert.match(r.detalhe, /1 R\$ = 7,40 UYU/);
  });

  test("BRL → UYU", () => {
    const r = uy.calcularMoeda(est({ taxa: 7.4, valor: "100", direcao: "brl-local" }));
    assert.equal(r.principal, `${cfg.simbolo} 740`);
  });

  test("taxa customizada e valor com vírgula", () => {
    assert.equal(uy.calcularMoeda(est({ taxa: 8, valor: "740" })).principal, "R$ 92,50");
    assert.equal(uy.calcularMoeda(est({ taxa: 8, valor: "12,5", direcao: "brl-local" })).principal, `${cfg.simbolo} 100`);
  });

  test("+10% de propina soma no total e aparece no detalhe", () => {
    assert.equal(cfg.gorjeta, 10);
    const r = uy.calcularMoeda(est({ taxa: 7.4, valor: "740", gorjeta: true }));
    assert.equal(r.principal, "R$ 110,00");
    assert.match(r.detalhe, /Conta: \$U 740 \(R\$ 100,00\) \+ 10% propina: \$U 74 \(R\$ 10,00\)/);
    assert.equal(uy.calcularMoeda(est({ taxa: 7.4, valor: "100", direcao: "brl-local", gorjeta: true })).principal, `${cfg.simbolo} 814`);
  });

  test("valor inválido vira zero, e taxa zero cai na padrão", () => {
    assert.equal(uy.calcularMoeda(est({ valor: "abc" })).principal, "R$ 0,00");
    assert.equal(uy.calcularMoeda(est({ taxa: 0, valor: String(cfg.taxaPadrao * 10) })).principal, "R$ 10,00");
  });

  test("#74: aceita 1.250,50, 1250,50 e 1250.50 como o mesmo valor", () => {
    for (const valor of ["1.250,50", "1250,50", "1250.50"]) {
      assert.equal(uy.lerNumero(valor), 1250.5, valor);
      assert.equal(uy.calcularMoeda(est({ taxa: 10, valor })).principal, "R$ 125,05", valor);
    }
  });

  test("#74: milhar sem decimais e formatos com vírgula de milhar", () => {
    assert.equal(uy.lerNumero("1.250"), 1250);
    assert.equal(uy.lerNumero("1.250.000"), 1250000);
    assert.equal(uy.lerNumero("1.250.000,75"), 1250000.75);
    assert.equal(uy.lerNumero("1,250.50"), 1250.5);
    assert.equal(uy.lerNumero(" 1 250,50 "), 1250.5);
    assert.equal(uy.lerNumero("12,5"), 12.5);
    assert.equal(uy.lerNumero("7.4"), 7.4);
    assert.equal(uy.lerNumero("0.125"), 0.125);
  });

  test("#74: texto inválido ou negativo vira zero", () => {
    for (const valor of ["", "abc", "-5", "1,2,3.4.5", "1.2.3,4,5", "1,250.50.1"]) assert.equal(uy.lerNumero(valor), 0, valor);
  });

  test("RS não tem conversor", () => {
    assert.deepEqual(plano(rs.calcularMoeda()), { principal: "", detalhe: "" });
  });
});

describe("contexto do GuIA", () => {
  const perguntasRs = [...rs.dados.sugestoesIA, "Como peço a conta?", "O que é cacetinho?", "Me fala do Grenal", "O que ver nas Missões?", "e quem projetou?"];

  test("RS: a orientação não fala de espanhol nem manda dizer Hola", () => {
    for (const continua of [false, true]) {
      const o = rs.orientacaoDaConversa(continua);
      assert.doesNotMatch(o, /espanhol|hola|undefined/i, o);
    }
  });

  test("UY: a orientação continua ensinando frase em espanhol", () => {
    assert.match(uy.orientacaoDaConversa(false), /frase em espanhol/);
    assert.match(uy.orientacaoDaConversa(true), /Hola, che/);
  });

  test("RS: o contexto não tem 'Hola', '(undefined)', 'undefined' nem pronúncia de espanhol", () => {
    for (const p of perguntasRs) {
      const c = rs.montarContexto(p);
      assert.doesNotMatch(c, /\bhola\b/i, `pergunta: ${p}`);
      assert.doesNotMatch(c, /undefined/, `pergunta: ${p}`);
      assert.doesNotMatch(c, /\([a-zñ]*-?[A-ZÁÉÍÓÚ]{2,}-[a-zñ]/, `pronúncia vazou na pergunta: ${p}`);
    }
  });

  test("RS: 'espanhol' só aparece quando vem do próprio conteúdo histórico do guia", () => {
    const textoDoGuia = JSON.stringify(rs.dados).toLowerCase();
    for (const p of perguntasRs) {
      for (const frase of rs.montarContexto(p).split(/\n+/)) {
        if (!/espanhol/i.test(frase)) continue;
        // Os 30 caracteres antes da palavra têm de existir no próprio dado (é história ou vocabulário, não instrução).
        const i = frase.toLowerCase().indexOf("espanhol");
        const antes = frase.toLowerCase().slice(Math.max(0, i - 30), i);
        const corte = Math.max(antes.lastIndexOf(":"), antes.lastIndexOf("="), antes.lastIndexOf(")"));
        const trecho = (antes.slice(corte + 1) + "espanhol").trim();
        assert.ok(textoDoGuia.includes(trecho), `"espanhol" fora do conteúdo do guia: ${trecho}`);
      }
    }
  });

  test("o contexto cabe no limite e sempre traz o país", () => {
    for (const [app, p] of [[uy, "Me conta a história do Teatro Solís"], [rs, "O que fazer na Serra no inverno?"]]) {
      const c = app.montarContexto(p);
      assert.ok(c.length <= 12000);
      assert.match(c, new RegExp(`^País: ${app.dados.nome}`));
    }
  });

  test("UY: pergunta sobre um lugar traz o lugar e as frases com pronúncia", () => {
    const c = uy.montarContexto("Me conta a história do Teatro Solís");
    assert.match(c, /LUGAR: Teatro Solís/);
    assert.match(c, /\(DOS en-TRA-das/);
  });
});

// JPEG mínimo com EXIF: IFD0 aponta para o IFD Exif, que tem DateTimeOriginal (0x9003).
function jpegComData(data, { bigEndian = false, tag = 0x9003 } = {}) {
  const tiff = [];
  const u16 = (v) => (bigEndian ? [v >> 8, v & 255] : [v & 255, v >> 8]);
  const u32 = (v) => (bigEndian ? [v >>> 24, (v >> 16) & 255, (v >> 8) & 255, v & 255] : [v & 255, (v >> 8) & 255, (v >> 16) & 255, v >>> 24]);
  const texto = [...data].map((c) => c.charCodeAt(0)).concat(0); // 20 bytes
  tiff.push(...(bigEndian ? [0x4d, 0x4d] : [0x49, 0x49]), ...u16(42), ...u32(8));
  // IFD0 em 8: 1 entrada (ExifIFD → 26)
  tiff.push(...u16(1), ...u16(0x8769), ...u16(4), ...u32(1), ...u32(26), ...u32(0));
  // IFD Exif em 26: 1 entrada (tag de data, ASCII, 20 bytes em 44)
  tiff.push(...u16(1), ...u16(tag), ...u16(2), ...u32(texto.length), ...u32(44), ...u32(0));
  tiff.push(...texto);
  const app1 = [0x45, 0x78, 0x69, 0x66, 0, 0, ...tiff];
  const tam = app1.length + 2;
  return new Uint8Array([0xff, 0xd8, 0xff, 0xe1, tam >> 8, tam & 255, ...app1, 0xff, 0xd9]);
}

describe("data do Já fui (foto e data informada)", () => {
  const { dataDaFoto, dataDeVisita } = uy;
  test("lê a data da câmera de um JPEG com EXIF, nos dois sentidos de bytes", () => {
    assert.equal(dataDaFoto(jpegComData("2024:01:13 18:42:07")), "2024-01-13");
    assert.equal(dataDaFoto(jpegComData("2024:01:13 18:42:07", { bigEndian: true })), "2024-01-13");
    assert.equal(dataDaFoto(jpegComData("2023:12:31 23:59:59", { tag: 0x9004 })), "2023-12-31");
  });
  test("sem EXIF, PNG, data inválida ou no futuro: não sugere nada", () => {
    assert.equal(dataDaFoto(new Uint8Array([0x89, 0x50, 0x4e, 0x47])), "");
    assert.equal(dataDaFoto(new Uint8Array([0xff, 0xd8, 0xff, 0xd9])), "");
    assert.equal(dataDaFoto(jpegComData("0000:00:00 00:00:00")), "");
    assert.equal(dataDaFoto(jpegComData("2999:01:01 10:00:00")), "");
    assert.equal(dataDaFoto(new Uint8Array(0)), "");
  });
  test("data de visita: só datas reais, de 2000 até hoje", () => {
    assert.equal(dataDeVisita("2024-02-29", "2026-12-10"), "2024-02-29");
    assert.equal(dataDeVisita("2023-02-29", "2026-12-10"), "");
    assert.equal(dataDeVisita("2026-12-11", "2026-12-10"), "");
    assert.equal(dataDeVisita("1999-12-31", "2026-12-10"), "");
    assert.equal(dataDeVisita("15/01/2024", "2026-12-10"), "");
  });
});

describe("histórico que vai ao GuIA", () => {
  const eu = (t) => ({ quem: "eu", texto: t });
  const guia = (t) => ({ quem: "guia", texto: t });
  const erro = (t) => ({ quem: "erro", texto: t });

  test("avisos de erro não viram fala do guia, e a pergunta sem resposta sai junto", () => {
    const h = plano(uy.historicoDaConversa([eu("Oi"), erro("Sem conexão com o guia. Tente de novo.")]));
    assert.deepEqual(h, []);
    // Sem histórico, a próxima pergunta ainda é a primeira da conversa.
    assert.match(uy.orientacaoDaConversa(h.length > 0), /PRIMEIRA MENSAGEM/);
  });

  test("só trocas reais, alternando user e model, até 6 mensagens", () => {
    const conversa = [
      eu("p1"), guia("r1"),
      eu("p2"), erro("Limite de perguntas de hoje atingido. Tente amanhã."),
      eu("p3"), guia("r3"),
      eu("p4"), erro("O guia demorou demais para responder. Tente de novo."),
      eu("p5"), guia("r5"),
      eu("p6"), guia("r6"),
    ];
    const h = plano(uy.historicoDaConversa(conversa));
    assert.deepEqual(h.map((m) => m.texto), ["p3", "r3", "p5", "r5", "p6", "r6"]);
    h.forEach((m, i) => assert.equal(m.papel, i % 2 ? "model" : "user"));
    assert.ok(!h.some((m) => /Limite|demorou|Sem conexão/.test(m.texto)));
  });

  test("uma conversa só de falhas conta como nova", () => {
    const h = uy.historicoDaConversa([eu("a"), erro("x"), eu("b"), erro("y")]);
    assert.equal(h.length, 0);
  });
});

describe("GuIA · estado do cabeçalho", () => {
  test("cada resultado vira o estado certo", () => {
    assert.equal(uy.resultadoDoGuia({ status: 200, resposta: "Olá" }), "ok");
    assert.equal(uy.resultadoDoGuia({ falhaRede: true }), "rede");
    assert.equal(uy.resultadoDoGuia({ status: 502, texto: "O guia não conseguiu responder agora." }), "fora");
    assert.equal(uy.resultadoDoGuia({ status: 503, texto: "O guia está fora do ar agora. Tente de novo mais tarde." }), "fora");
    assert.equal(uy.resultadoDoGuia({ status: 404 }), "fora");
    assert.equal(uy.resultadoDoGuia({ status: 429, texto: "Limite de perguntas de hoje atingido. Tente amanhã." }), "limite");
    assert.equal(uy.resultadoDoGuia({ status: 400, texto: "Escreva uma pergunta." }), null);
  });
});

describe("GuIA · voz em espanhol nas respostas", () => {
  const es = (app, t) => plano(app.trechosParaVoz(t)).filter((x) => x.es).map((x) => x.texto);

  test("UY: itálico ou aspas com ¿, ¡, ñ ou frase do guia vão para a voz em espanhol", () => {
    const frase = uy.dados.situacoes.flatMap((s) => s.frases).find((f) => !/[¿¡ñ]/.test(f.es) && !/[áéíóú]/i.test(f.es)).es;
    assert.deepEqual(es(uy, "Peça assim: *¿Me traés la cuenta?* e agradeça."), ["¿Me traés la cuenta?"]);
    assert.deepEqual(es(uy, `Diga "${frase}" no balcão.`), [frase]);
    assert.deepEqual(es(uy, "Fala *mañana* para amanhã."), ["mañana"]);
  });

  test("UY: pronúncia, português entre aspas e texto solto ficam em pt-BR", () => {
    assert.deepEqual(es(uy, "Diga *DON-de KE-da* e pronto."), []);
    assert.deepEqual(es(uy, "Ele disse *é aqui* e *não sei*."), []);
    assert.deepEqual(es(uy, "¿Qué tal? sem marca fica em português."), []);
    const todos = plano(uy.trechosParaVoz("Peça *¿Me traés la cuenta?* (me tra-ES la KUEN-ta)."));
    assert.equal(todos.map((x) => x.texto).join(" "), "Peça ¿Me traés la cuenta? (me tra-ES la KUEN-ta).");
    assert.ok(!todos.some((x) => /[*_]/.test(x.texto)), "sem marcas de formatação na voz");
  });

  test("RS: nada vai para a voz em espanhol", () => {
    assert.deepEqual(es(rs, "Diga *¿bah?* e *mañana*, tchê."), []);
  });
});

describe("Quiz · frase do resultado", () => {
  test("RS: os 3 resultados em português, sem espanhol", () => {
    for (const [a, t] of [[10, 10], [6, 10], [2, 10]]) {
      const f = rs.fraseDoQuiz(a, t);
      assert.doesNotMatch(f, /bien|ahí|tranqui|cidadania|[¡¿]/i, f);
    }
  });
  test("outro território em português (ex.: SP): pt-BR neutro, sem gauchismo nem espanhol", () => {
    for (const [a, t] of [[10, 10], [6, 10], [2, 10]]) {
      const f = uy.fraseDoQuizPara({ codigo: "sp" }, a, t);
      assert.doesNotMatch(f, /bah|chimarr|tchê|bien|ahí|tranqui|cidadania|[¡¿]/i, f);
    }
    assert.equal(uy.fraseDoQuizPara({ codigo: "sp" }, 10, 10), "Perfeito. Acertou tudo.");
    assert.equal(rs.fraseDoQuiz(6, 10), "Bah, mandou bem!");
  });

  test("destino em espanhol sem frasesQuiz (ex.: AR): nada de cidadania uruguaia", () => {
    for (const [a, t] of [[10, 10], [6, 10], [2, 10]]) {
      assert.doesNotMatch(uy.fraseDoQuizPara({ codigo: "ar", voz: ["es-AR"] }, a, t), /cidadania|bien ahí|tranqui/i);
    }
  });

  test("UY: os textos de sempre continuam", () => {
    assert.equal(uy.fraseDoQuiz(10, 10), "Perfeito. Pode pedir a cidadania.");
    assert.equal(uy.fraseDoQuiz(6, 10), "Bien ahí! Mandou bem.");
    assert.equal(uy.fraseDoQuiz(2, 10), "Tranqui: a seção de História ajuda.");
  });
});
