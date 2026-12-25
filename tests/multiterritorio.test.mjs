// Multi-território (#147) e data de chegada do roteiro (#158).
// Os destinos de teste (Chile e Santa Catarina) existem só aqui: são montados a partir de AR e SP,
// para provar que o app descobre o destino pelos dados, sem código que conheça "uy" ou "rs".
// Rodar: node --test tests/*.test.mjs   (só node:test e node:assert/strict; nada de npm)
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { carregarApp, ARQUIVOS_PAISES } from "./carregar.mjs";

const plano = (v) => JSON.parse(JSON.stringify(v));
// Chile: espanhol, artigo "o", sem história, quiz, futebol, conversas, moeda nem checklist; sem arte própria.
const CL = `(() => {
  const p = JSON.parse(JSON.stringify(window.VIAJADOR.paises.ar));
  Object.assign(p, { codigo: "cl", nome: "Chile", artigo: "o" });
  for (const k of ["historias", "quiz", "futebol", "conversas", "moeda", "origem", "checklist", "etiqueta", "frasesQuiz", "ia", "ranking"]) delete p[k];
  window.VIAJADOR.paises.cl = p;
})();`;
// Santa Catarina: português, sem artigo ("em Santa Catarina").
const SC = `(() => {
  const p = JSON.parse(JSON.stringify(window.VIAJADOR.paises.sp));
  Object.assign(p, { codigo: "sc", nome: "Santa Catarina" });
  delete p.artigo;
  window.VIAJADOR.paises.sc = p;
})();`;
const comExtras = (codigo, hash = "#/") => carregarApp(codigo, {}, hash, [CL, SC]);
const TELAS = ["#/", "#/historia", "#/futebol", "#/origem", "#/quiz", "#/girias", "#/ditados", "#/dicas", "#/lugares", "#/conversas",
  "#/preparar", "#/conversor", "#/album", "#/favoritos", "#/creditos", "#/roteiro", "#/guia", "#/ia"];

describe("multi-território: destinos descobertos pelos dados (#147)", () => {
  test("um destino novo nos dados aparece no app sem mexer no código", () => {
    const cl = comExtras("cl");
    assert.equal(cl.dados.nome, "Chile");
    const rodape = comExtras("cl", "#/creditos").htmlDe("#conteudo");
    assert.match(rodape, /pelo Uruguai, pelo Rio Grande do Sul, pela Argentina, por São Paulo, pelo Chile e por Santa Catarina/);
  });

  test("prep() usa o artigo de cada destino, inclusive sem artigo e no plural", () => {
    const { prep } = carregarApp("uy");
    assert.equal(prep({ nome: "Chile", artigo: "o" }, "em"), "no Chile");
    assert.equal(prep({ nome: "Argentina", artigo: "a" }, "de"), "da Argentina");
    assert.equal(prep({ nome: "Santa Catarina" }, "em"), "em Santa Catarina");
    assert.equal(prep({ nome: "Santa Catarina" }, "de"), "de Santa Catarina");
    assert.equal(prep({ nome: "Santa Catarina" }, "a"), "a Santa Catarina");
    assert.equal(prep({ nome: "Estados Unidos", artigo: "os" }, "a"), "aos Estados Unidos");
    assert.equal(prep({ nome: "Filipinas", artigo: "as" }, "em"), "nas Filipinas");
  });

  test("cada tela dos destinos de teste abre sem erro", () => {
    for (const codigo of ["cl", "sc"]) {
      for (const hash of TELAS) assert.doesNotThrow(() => comExtras(codigo, hash), `${codigo} ${hash}`);
      const p = comExtras(codigo).dados;
      assert.doesNotThrow(() => comExtras(codigo, `#/s/${p.situacoes[0].id}`));
      assert.doesNotThrow(() => comExtras(codigo, `#/guia/${p.guia[0].id}`));
    }
  });

  test("só aparecem as abas que o destino tem", () => {
    const cl = comExtras("cl");
    const s = cl.secoes();
    for (const k of ["historia", "origem", "futebol", "quiz", "conversas", "conversor", "ia"]) assert.equal(s[k], false, k);
    assert.equal(s.guia, true);
    const todas = Object.keys(cl.PILARES).map((p) => cl.subabas(p, "")).join("");
    for (const r of ["historia", "origem", "futebol", "quiz", "conversas", "conversor"]) {
      assert.doesNotMatch(todas, new RegExp(`#/${r}"`), `aba ${r} no Chile`);
    }
    // Rota de seção que o destino não tem abre o início, sem desenhar a seção.
    assert.equal(comExtras("cl", "#/quiz").htmlDe("#conteudo"), comExtras("cl", "#/").htmlDe("#conteudo"));
    // No Uruguai, a mesma conta mostra as abas (controle do teste).
    const uy = carregarApp("uy");
    assert.match(Object.keys(uy.PILARES).map((p) => uy.subabas(p, "")).join(""), /#\/historia"/);
  });

  test("destino sem arte própria usa os neutros (sem bandeira, contorno nem confete de outro país)", () => {
    const cl = comExtras("cl");
    assert.equal(cl.BANDEIRAS.cl, undefined);
    assert.equal(cl.CONTORNOS.cl, undefined);
    assert.equal(cl.CORES_CONFETE.cl, undefined);
    assert.doesNotMatch(comExtras("cl", "#/album").htmlDe("#conteudo"), /Bandeira d[oa] (Uruguai|Argentina)/);
  });

  test("Santa Catarina em português: sem Ouvir nem Mostrar, sem espanhol no resultado do quiz", () => {
    const sc = comExtras("sc");
    const html = comExtras("sc", `#/s/${sc.dados.situacoes[0].id}`).htmlDe("#conteudo");
    assert.doesNotMatch(html, /Ouvir|Mostrar|sílaba em MAIÚSCULA/);
    assert.equal(sc.fraseDoQuiz(10, 10), "Perfeito. Acertou tudo.");
  });

  test("GuIA e ranking geral só onde os dados e o servidor permitem", () => {
    for (const c of ["ar", "sp"]) assert.equal(carregarApp(c).temGuia(), false, c);
    for (const c of ["uy", "rs"]) assert.equal(carregarApp(c).temGuia(), true, c);
    assert.equal(comExtras("cl").temGuia(), false);
    const comRanking = ARQUIVOS_PAISES.map((a) => a.slice(5, 7)).filter((c) => carregarApp(c).dados.ranking === true);
    assert.deepEqual(plano(comRanking), ["uy"]);
  });
});

describe("multi-território: moeda", () => {
  const conta = (app, valor, direcao, gorjeta = false) => {
    const m = app.dados.moeda;
    return app.calcularMoeda({ taxa: m.taxaPadrao, valor: String(valor), direcao, gorjeta });
  };
  const reais = (t) => Number(t.replace(/[^\d,]/g, "").replace(",", "."));
  for (const codigo of ARQUIVOS_PAISES.map((a) => a.slice(5, 7))) {
    const app = carregarApp(codigo);
    if (!app.dados.moeda) continue;
    test(`${codigo}: conversão nos dois sentidos com a taxa do próprio destino`, () => {
      const t = app.dados.moeda.taxaPadrao;
      assert.ok(Math.abs(reais(conta(app, 1000, "local-brl").principal) - 1000 / t) < 0.01);
      assert.match(conta(app, 100, "brl-local").principal, new RegExp(app.dados.moeda.simbolo.replace(/\$/g, "\\$")));
      assert.ok(Math.abs(reais(conta(app, 100, "brl-local").principal) - 100 * t) < 0.01 * t);
    });
  }
  test("destino sem moeda não quebra o conversor", () => {
    assert.deepEqual(plano(comExtras("cl").calcularMoeda()), { principal: "", detalhe: "" });
  });
});

describe("multi-território: roteiro", () => {
  for (const codigo of ARQUIVOS_PAISES.map((a) => a.slice(5, 7))) {
    const app = carregarApp(codigo);
    if (!app.secoes().roteiro) continue;
    test(`${codigo}: roteiro de 3 dias só com lugares do destino e estrada dentro do limite`, () => {
      const nomes = new Set(app.dados.lugares.flatMap((c) => c.itens.map((l) => l.nome)));
      const r = app.montarRoteiro(app.dados.cidades, 3, { limiteEstrada: 0.25 });
      assert.equal(r.agenda.length, 3);
      assert.ok(r.escolhidos.size > 0);
      for (const x of r.escolhidos) assert.ok(nomes.has(x.l.nome), x.l.nome);
      assert.ok(Number.isFinite(r.estrada.fracao));
      assert.ok(r.estrada.fracao <= 0.25 || r.escolhidos.size <= 2, `estrada ${r.estrada.fracao}`);
      assert.deepEqual(plano(r.semDia), []);
    });
  }
});

describe("roteiro: data de chegada (#158)", () => {
  const uy = carregarApp("uy");
  const FERIA = "Feria de Tristán Narvaja";
  const opcoes = { forcar: new Set([FERIA]), limiteEstrada: 0.25 };
  const diaDe = (r, nome) => r.agenda.findIndex((dia) => dia.some((tu) => tu.itens.some((y) => y.l && y.l.nome === nome)));
  const lugaresDe = (r) => [...r.escolhidos].map((x) => x.l.nome).sort();

  test("lerChegada aceita só datas reais AAAA-MM-DD", () => {
    assert.ok(uy.lerChegada("2026-12-13"));
    for (const ruim of ["", null, "2027-02-30", "13/12/2026", "2026-13-01"]) assert.equal(uy.lerChegada(ruim), null, String(ruim));
    assert.equal(uy.rotuloData(uy.lerChegada("2026-12-13")), "dom 13/12");
    assert.equal(uy.rotuloData(uy.lerChegada("2027-01-01")), "sex 01/01");
  });

  test("sem data, o roteiro fica como antes: sem datas e sem avisos", () => {
    const r = uy.montarRoteiro(["Montevidéu"], 3, opcoes);
    assert.ok(r.agenda.every((dia) => !dia.data));
    assert.deepEqual(plano(r.semDia), []);
  });

  test("viagem com domingo: a feira de domingo vai para o domingo, e os lugares são os mesmos", () => {
    const sem = uy.montarRoteiro(["Montevidéu"], 3, opcoes);
    // Chegada num sábado: o domingo é o Dia 2 (índice 1). Sem data, a feira cai no Dia 3.
    const r = uy.montarRoteiro(["Montevidéu"], 3, { ...opcoes, chegada: "2026-12-12" });
    const i = diaDe(r, FERIA);
    assert.ok(i >= 0);
    assert.equal(r.agenda[i].data.getUTCDay(), 0, `feira no dia ${i}`);
    assert.deepEqual(lugaresDe(r), lugaresDe(sem));
    assert.deepEqual(plano(r.semDia), []);
    assert.deepEqual(plano(r.agenda.map((dia) => uy.rotuloData(dia.data))), ["sáb 12/12", "dom 13/12", "seg 14/12"]);
  });

  test("viagem sem domingo: o lugar fica onde estava e o aviso diz que a viagem não pega o dia", () => {
    const r = uy.montarRoteiro(["Montevidéu"], 3, { ...opcoes, chegada: "2027-01-04" }); // segunda a quarta
    assert.equal(r.semDia.length, 1);
    assert.equal(r.semDia[0].x.l.nome, FERIA);
    assert.equal(r.semDia[0].dia, 0);
    assert.equal(r.semDia[0].motivo, "sem-dia");
  });

  test("RS: o Parque Farroupilha (Brique de domingo) vai para o domingo da viagem", () => {
    const rs = carregarApp("rs");
    const PARQUE = "Parque Farroupilha (Redenção)";
    const cidade = rs.dados.lugares.find((c) => c.itens.some((l) => l.nome === PARQUE)).cidade;
    for (const chegada of ["2026-12-11", "2026-12-12", "2026-12-13"]) { // sexta, sábado, domingo
      const r = rs.montarRoteiro([cidade], 3, { limiteEstrada: 0.25, chegada });
      const i = diaDe(r, PARQUE);
      if (i < 0) continue;
      const falta = r.semDia.find((z) => z.x.l.nome === PARQUE);
      assert.ok(r.agenda[i].data.getUTCDay() === 0 || (falta && falta.motivo === "sem-troca"), `${chegada}: dia ${i}`);
    }
  });

  test("a troca de dias nunca mexe em dia com estrada", () => {
    const todas = uy.dados.lugares.map((c) => c.cidade);
    const r = uy.montarRoteiro(todas, 5, { ...opcoes, chegada: "2026-12-12" });
    const sem = uy.montarRoteiro(todas, 5, opcoes);
    const estradas = (x) => x.agenda.map((dia) => dia.flatMap((tu) => tu.itens).filter((y) => y.estrada || y.estradaSegue).length);
    assert.deepEqual(estradas(r).filter(Boolean).length, estradas(sem).filter(Boolean).length);
    assert.deepEqual(lugaresDe(r), lugaresDe(sem));
  });
});
