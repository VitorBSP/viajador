// Homologação dos territórios gerados pelo sync do Atlas (data/ar.js e data/sp.js, #145).
// Rodar: node --test tests/*.test.mjs   (só node:test e node:assert/strict; nada de npm)
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { carregarApp, ARQUIVOS_PAISES } from "./carregar.mjs";

const plano = (v) => JSON.parse(JSON.stringify(v));
const sw = readFileSync(new URL("../sw.js", import.meta.url), "utf8");
const TELAS = ["#/", "#/s/", "#/historia", "#/futebol", "#/origem", "#/quiz", "#/girias", "#/ditados", "#/dicas", "#/lugares", "#/conversas", "#/preparar", "#/conversor", "#/album", "#/favoritos", "#/creditos", "#/roteiro", "#/guia"];

describe("territórios do Atlas (ar, sp)", () => {
  test("index.html carrega uy, rs, ar e sp, com o Uruguai como padrão", () => {
    assert.deepEqual(plano(ARQUIVOS_PAISES), ["data/uy.js", "data/rs.js", "data/ar.js", "data/sp.js"]);
  });

  for (const codigo of ["ar", "sp"]) {
    const app = carregarApp(codigo);
    const p = app.dados;

    test(`${codigo}: o arquivo traz o carimbo do sync com sha256`, () => {
      const txt = readFileSync(new URL(`../data/${codigo}.js`, import.meta.url), "utf8");
      assert.match(txt, /^\/\/ GERADO por scripts\/sync_acervo\.py/);
      assert.match(txt, /sha256 [0-9a-f]{64}/);
    });

    test(`${codigo}: cada tela abre sem erro (inclusive cada ficha do guia e cada história)`, () => {
      const detalhes = [...p.guia.map((g) => `#/guia/${g.id}`), ...p.historias.map((h) => `#/historia/${h.id}`)];
      for (const hash of [...TELAS, ...detalhes]) {
        const rota = hash === "#/s/" ? `#/s/${p.situacoes[0].id}` : hash;
        assert.doesNotThrow(() => carregarApp(codigo, {}, rota), `falhou em ${rota}`);
      }
    });

    test(`${codigo}: lugares e guia do pacote 0.2.0 chegam ao app, ligados entre si`, () => {
      const nomes = new Set(p.lugares.flatMap((c) => c.itens.map((l) => l.nome)));
      assert.ok(nomes.size > 0, "lugares vazio");
      assert.ok(p.guia.length > 0, "guia vazio");
      assert.deepEqual(plano(p.lugares.map((c) => c.cidade).sort()), plano([...p.cidades].sort()), "cada cidade tem lugares");
      for (const g of p.guia) {
        assert.ok(nomes.has(g.lugar), `${g.id} aponta para lugar inexistente: ${g.lugar}`);
        assert.ok(g.id.startsWith(`${codigo}-`), `${g.id} sem prefixo`);
      }
    });

    test(`${codigo}: fotos do guia no disco, no FOTOS do sw.js e com crédito`, () => {
      const creditos = p.imagens.lugares;
      assert.ok(Object.keys(creditos).length > 0);
      for (const [id, c] of Object.entries(creditos)) {
        const arq = `img/guia/${id}.jpg`;
        assert.ok(id.startsWith(`${codigo}-`), `${id} sem prefixo`);
        assert.ok(p.guia.some((g) => g.id === id), `${id} sem ponto no guia`);
        assert.ok(existsSync(new URL(`../${arq}`, import.meta.url)), `${arq} não existe`);
        assert.ok(sw.includes(`"${arq}"`), `${arq} fora do sw.js`);
        assert.ok(c.licenca && c.pagina.startsWith("https://"), `${id} sem crédito`);
      }
    });

    test(`${codigo}: roteiro automático monta dias e respeita o teto de 25% de estrada`, () => {
      const cidade = p.lugares[0].cidade;
      const r = app.montarRoteiro([cidade], 2, { limiteEstrada: 0.25 });
      assert.ok(r.escolhidos.size > 0, "o roteiro tem paradas");
      assert.ok(r.estrada.fracao <= 0.25 + 1e-9);
      assert.equal(r.agenda.length, 2);
    });

    test(`${codigo}: mídias com prefixo do território, no disco e no cache offline`, () => {
      const imagem = p.origem.imagem;
      assert.match(imagem, new RegExp(`^img/arte/${codigo}-`));
      assert.ok(existsSync(new URL(`../${imagem}`, import.meta.url)), `${imagem} não existe`);
      assert.ok(sw.includes(`"${imagem}"`), `${imagem} fora do sw.js`);
      assert.ok(p.imagens.origem.licenca && p.imagens.origem.pagina.startsWith("https://"), "crédito da origem");
    });

    test(`${codigo}: GuIA e ranking online continuam desligados (#146)`, () => {
      assert.notEqual(p.ia, true);
    });

    test(`${codigo}: só ilustrações de capa neutras (sem as do Uruguai)`, () => {
      assert.deepEqual(plano(p.capas), ["lugares", "dicas", "favoritos"]);
    });
  }

  // A UI usa ícones de traço (SVG); emoji do dado não aparece em Falar. Todo tema precisa de um ícone mapeado em app.js.
  for (const codigo of ARQUIVOS_PAISES.map((a) => a.slice(5, 7))) {
    test(`${codigo}: toda situação, conversa e frase rápida resolve para um ícone SVG mapeado`, () => {
      const app = carregarApp(codigo);
      const p = app.dados;
      const temas = [...p.situacoes, ...(p.conversas || [])];
      for (const s of temas) {
        const nome = app.ICONE_SITUACAO[s.id];
        assert.ok(nome && app.ICONES[nome], `"${s.id}" sem ícone em ICONE_SITUACAO (app.js)`);
        assert.equal(app.nomeIconeTema(s.id), nome);
      }
      const situacaoDaFrase = new Map(p.situacoes.flatMap((s) => s.frases.map((f) => [f.es, s.id])));
      for (const r of p.rapidas || []) {
        const nome = r.ico && app.ICONES[r.ico] ? r.ico : app.ICONE_SITUACAO[situacaoDaFrase.get(r.es)];
        assert.ok(nome && app.ICONES[nome], `rápida "${r.rotulo}" sem ícone`);
      }
      assert.ok(app.ICONES[app.nomeIconeTema("id-que-nao-existe")], "fallback neutro é um SVG");
    });
  }

  // O servidor do GuIA só tem persona do Uruguai e do RS (personas de AR e SP são o #146): em AR e SP o GuIA some.
  const RASTRO_GUIA = /#\/ia\b|ia-atalho|ia-sugestao|busca-guia|chamada-guia|Gu(?:<span class="ia">)?IA/;
  const telasDoGuia = (codigo) => {
    const { dados } = carregarApp(codigo);
    return ["#/guia", `#/guia/${dados.guia[0].id}`, "#/lugares", "#/ia", "#/", `#/s/${dados.situacoes[0].id}`];
  };
  for (const codigo of ["ar", "sp"]) {
    test(`${codigo}: GuIA escondido (sem aba, atalho, chamada nem rota #/ia)`, () => {
      const app = carregarApp(codigo);
      assert.equal(app.temGuia(), false);
      assert.notEqual(app.dados.ia, true, "dados sem ia: true (o validar.py recusa sem persona)");
      assert.equal(app.rankingOnline(), false, "ranking geral só no país com ranking: true");
      for (const hash of telasDoGuia(codigo)) {
        const html = carregarApp(codigo, {}, hash).htmlDe("#conteudo");
        assert.ok(html.length > 0, `nada desenhado em ${hash}`);
        assert.doesNotMatch(html, RASTRO_GUIA, `rastro do GuIA em ${codigo} ${hash}`);
      }
    });
  }
  for (const codigo of ["uy", "rs"]) {
    test(`${codigo}: GuIA continua como está (aba #/ia e atalhos do guia)`, () => {
      assert.equal(carregarApp(codigo).temGuia(), true);
      assert.match(carregarApp(codigo, {}, "#/ia").htmlDe("#conteudo"), /data-acao="ia-sugestao"|pergunta-ia/);
      assert.match(carregarApp(codigo, {}, "#/guia").htmlDe("#conteudo"), /ia-atalho/);
      const ficha = carregarApp(codigo).dados.guia[0].id;
      assert.match(carregarApp(codigo, {}, `#/guia/${ficha}`).htmlDe("#conteudo"), RASTRO_GUIA);
    });
  }

  test("rodapé cita todos os destinos carregados, com a preposição de cada um", () => {
    const app = carregarApp("sp");
    const ps = ARQUIVOS_PAISES.map((a) => carregarApp(a.slice(5, 7)).dados);
    assert.equal(app.destinosDoRodape(ps), "pelo Uruguai, pelo Rio Grande do Sul, pela Argentina e por São Paulo");
    assert.equal(app.destinosDoRodape(ps.slice(0, 1)), "pelo Uruguai");
    assert.match(carregarApp("ar", {}, "#/").htmlDe("#conteudo") + carregarApp("ar", {}, "#/creditos").htmlDe("#conteudo"), /viajar pelo Uruguai, pelo Rio Grande do Sul, pela Argentina e por São Paulo\./);
  });

  // Arte de cada destino (#147): contorno real, bandeira desenhada, cor no claro e no escuro e confete.
  const CAPITAIS = { uy: [-34.9058, -56.1913], rs: [-30.0346, -51.2177], ar: [-34.6037, -58.3816], sp: [-23.5503, -46.6339] };
  const css = readFileSync(new URL("../styles.css", import.meta.url), "utf8");
  // Ponto dentro de um anel (raio par-ímpar), com o `d` no formato "Mx y x y …Z".
  const aneis = (d) => d.split("M").filter((t) => t.trim()).map((t) => {
    const n = t.replace(/Z/g, " ").trim().split(/\s+/).map(Number);
    const pts = [];
    for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i], n[i + 1]]);
    return pts;
  });
  const dentro = ([x, y], anel) => {
    let d = false;
    for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
      const [xi, yi] = anel[i], [xj, yj] = anel[j];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
    }
    return d;
  };
  for (const codigo of Object.keys(CAPITAIS)) {
    test(`${codigo}: contorno, bandeira, cor e confete próprios; a capital cai dentro do contorno`, () => {
      const app = carregarApp(codigo);
      const c = app.CONTORNOS[codigo];
      assert.ok(c && c.w > 0 && c.h > 0 && c.proj.length === 4 && /^M[\d. ]+Z/.test(c.d), "contorno");
      assert.ok(c.d.length < 4000, `contorno grande demais (${c.d.length})`);
      const [k, x0, y0, e] = c.proj;
      const [lat, lon] = CAPITAIS[codigo];
      const pino = [(lon * k - x0) * e, (-lat - y0) * e];
      assert.ok(pino[0] >= 0 && pino[0] <= c.w && pino[1] >= 0 && pino[1] <= c.h, `pino fora do viewBox: ${pino}`);
      assert.ok(aneis(c.d).some((a) => dentro(pino, a)), `capital fora do contorno: ${pino}`);
      const nome = app.dados.nome;
      assert.match(app.BANDEIRAS[codigo], new RegExp(`^<svg class="bandeira" viewBox="0 0 27 18" role="img" aria-label="Bandeira d[aoe] ${nome}">`));
      assert.doesNotMatch(app.BANDEIRAS[codigo], /<image|href=/, "bandeira só com desenho inline");
      assert.ok(app.CORES_CONFETE[codigo] && app.CORES_CONFETE[codigo].length >= 5, "confete");
      const claro = new RegExp(`:root\\[data-pais="${codigo}"\\] \\{ --territorio: #[0-9A-F]{6}; --territorio-soft: #[0-9A-F]{6}; \\}`, "g");
      assert.equal((css.match(claro) || []).length, 2, "cor no claro e no escuro");
      assert.match(css, new RegExp(`\\.terr\\[data-cod="${codigo}"\\]`), "cor no Atlas");
    });
  }
  test("Atlas: os 4 destinos entram no mesmo plano, a Argentina com a Terra do Fogo", () => {
    const plano = carregarApp("uy").planoDoAtlas();
    assert.deepEqual(plano.geo && Object.keys(plano.geo).sort(), ["ar", "rs", "sp", "uy"]);
    assert.equal(plano.geo.ar.length, 2);
    for (const [cod, [lat, lon]] of Object.entries(CAPITAIS)) {
      const [x, y] = plano.proj([lat, lon]);
      assert.ok(x > 0 && x < plano.W && y > 0 && y < plano.H, `${cod} fora do Atlas`);
      assert.ok(plano.geo[cod].some((a) => dentro([x, y], a.map(plano.proj))), `${cod}: capital fora do contorno no Atlas`);
    }
  });

  test("ar: espanhol com voz es-AR e pronúncia com tônica em MAIÚSCULA em frases e gírias", () => {
    const { dados } = carregarApp("ar");
    assert.equal(dados.voz[0], "es-AR");
    const itens = [...dados.situacoes.flatMap((s) => s.frases), ...dados.girias];
    assert.ok(itens.length > 0);
    for (const f of itens) assert.ok(f.pr && f.pr !== f.pr.toLowerCase(), `sem tônica: ${f.es}`);
  });

  test("ar: conversor ARS ↔ BRL usa a taxa do pacote", () => {
    const ar = carregarApp("ar");
    const cfg = ar.dados.moeda;
    assert.equal(cfg.codigo, "ARS");
    const r = ar.calcularMoeda({ taxa: cfg.taxaPadrao, valor: String(cfg.taxaPadrao * 10), direcao: "local-brl", gorjeta: false });
    assert.equal(r.principal, "R$ 10,00");
  });

  test("sp: português sem tradução (voz pt-BR), sem pronúncia, e regiões herdam a história estadual", () => {
    const { dados } = carregarApp("sp");
    assert.equal(dados.voz[0], "pt-BR");
    assert.equal(dados.pronuncia.length, 0);
    for (const f of dados.situacoes.flatMap((s) => s.frases)) assert.ok(!f.pr, `pronúncia em SP: ${f.es}`);
    const [estado, ...regioes] = dados.historias;
    assert.ok(estado.fundacao && !estado.base);
    assert.equal(regioes.length, dados.cidades.length);
    for (const h of regioes) assert.equal(h.base, estado.id, `${h.id} sem base`);
    assert.equal(dados.moeda, undefined, "SP usa real: sem conversor");
  });
});
