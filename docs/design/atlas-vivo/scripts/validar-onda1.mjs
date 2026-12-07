// Validação Playwright dos protótipos P02 e P05 (Onda 1, opções A/B/C) + prontidão multi-território (#145).
// Uso: na raiz do repo, `python3 -m http.server 5510 --bind 127.0.0.1` e depois `node docs/design/atlas-vivo/scripts/validar-onda1.mjs [pasta-das-capturas]`.
// Os territórios sp e ar são de TESTE: clonados de rs/uy só dentro do navegador, nada em data/.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { mkdirSync } from "node:fs";

const BASE = "http://127.0.0.1:5510/docs/design/atlas-vivo";
const SHOTS = process.argv[2] || "./shots";
mkdirSync(SHOTS, { recursive: true });
const PROTOS = { p02: `${BASE}/P02_atlas-interativo/prototipo.html`, p05: `${BASE}/P05_detalhes-editoriais/prototipo.html` };
const VW = [320, 360, 390, 768, 1024, 1440];
const falhas = [];
let ok = 0;
const conta = (nome, cond, extra = "") => { if (cond) ok++; else falhas.push(`${nome} ${extra}`); };

// Territórios de TESTE injetados só no navegador (nada em data/): "sp" sem artigo/contorno/bandeira, voz pt;
// "ar" com artigo "a", voz es. Clonados de rs/uy para ter lugares e guia.
const INJETA = `;(function(){var P=window.VIAJADOR.paises;var c=function(o){return JSON.parse(JSON.stringify(o))};
var sp=c(P.rs);sp.codigo="sp";sp.nome="São Paulo";delete sp.artigo;sp.voz=["pt-BR"];P.sp=sp;
var ar=c(P.uy);ar.codigo="ar";ar.nome="Argentina";ar.artigo="a";ar.voz=["es-AR","es"];P.ar=ar;})();`;

async function pagina(browser, { w, h = 844, tema, multi = false, offline = false, sem404 = true, reduz = false }) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w >= 1024 ? 900 : h }, reducedMotion: reduz ? "reduce" : "no-preference", colorScheme: tema === "escuro" ? "dark" : "light" });
  const page = await ctx.newPage();
  const erros = [], externos = [];
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|net::ERR_/.test(m.text())) erros.push(m.text()); });
  page.on("pageerror", (e) => erros.push(String(e)));
  await page.route("**/*", async (route) => {
    const u = route.request().url();
    if (!u.startsWith("http://127.0.0.1:5510")) { externos.push(u); return route.abort(); }
    if (!sem404 && /\.(jpg|webp|png)(\?|$)/.test(u)) return route.fulfill({ status: 404, body: "" });
    if (multi && /\/data\/rs\.js$/.test(u)) {
      const r = await route.fetch(); return route.fulfill({ response: r, body: (await r.text()) + INJETA });
    }
    return route.continue();
  });
  if (offline) await ctx.setOffline(false);
  return { ctx, page, erros, externos };
}

// Medidas comuns da matriz
async function medir(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const overflow = doc.scrollWidth > window.innerWidth + 1;
    const vis = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none" && r.top < window.innerHeight && r.bottom > 0; };
    let pequenos = 0;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let n; while ((n = walker.nextNode())) {
      const el = n.parentElement; if (!el || !n.textContent.trim()) continue;
      if (el.closest(".v-bottom-nav, .barra-inferior, .bottom-nav, nav[aria-label*='inferior'], .studio, .estudio, .sr, [class*='studio']")) continue;
      if (!vis(el)) continue;
      if (parseFloat(getComputedStyle(el).fontSize) < 12.9) pequenos++;
    }
    const texto = document.body.innerText;
    let upper = 0; document.querySelectorAll("body *").forEach((el) => { if (getComputedStyle(el).textTransform === "uppercase" && el.textContent.trim() && !el.closest("[class*='studio']")) upper++; });
    let transAll = 0; document.querySelectorAll("body *").forEach((el) => { const s = getComputedStyle(el); if (/(^|,\s*)all(\s|$)/.test(s.transitionProperty) && parseFloat(s.transitionDuration) > 0) transAll++; });
    return {
      overflow, pequenos, upper, transAll,
      travessao: (texto.match(/—/g) || []).length,
      emoji: /\p{Extended_Pictographic}/u.test(texto.replace(/[©®™]/g, "")),
      lixo: /undefined|NaN|\[object Object\]|null\b/.test(texto),
      sw: !!(navigator.serviceWorker && navigator.serviceWorker.controller),
    };
  });
}

async function abrirEstado(page, proto, opcao) {
  if (proto === "p02") {
    if (opcao === "c") return;
    await page.click("#btn-territorio"); await page.waitForSelector("#dlg-atlas[open]");
  } else {
    await page.locator("[data-abrir]").first().click(); await page.waitForTimeout(250);
  }
}

const browser = await chromium.launch();

// 1) Matriz: 2 protótipos × 3 opções × 6 viewports × claro/escuro × UY/RS (página + estado aberto)
for (const proto of ["p02", "p05"]) for (const opcao of ["a", "b", "c"]) for (const w of VW) for (const tema of ["claro", "escuro"]) for (const pais of ["uy", "rs"]) {
  const { ctx, page, erros, externos } = await pagina(browser, { w, tema });
  await page.goto(`${PROTOS[proto]}?pais=${pais}&tema=${tema}&opcao=${opcao}`, { waitUntil: "networkidle" });
  const m1 = await medir(page);
  await abrirEstado(page, proto, opcao);
  const m2 = await medir(page);
  const id = `${proto}-${opcao} ${w} ${tema} ${pais}`;
  const bom = [m1, m2].every((m) => !m.overflow && m.pequenos === 0 && m.upper === 0 && m.transAll === 0 && m.travessao === 0 && !m.emoji && !m.lixo && !m.sw) && !erros.length && !externos.length;
  conta(`matriz ${id}`, bom, JSON.stringify({ m1, m2, erros: erros.slice(0, 2), externos: externos.slice(0, 2) }));
  await ctx.close();
}
const okMatriz = ok;

// 2) Multi-território (dados de teste injetados): 2 protótipos × 3 opções × 6 viewports × claro/escuro × sp/ar
for (const proto of ["p02", "p05"]) for (const opcao of ["a", "b", "c"]) for (const w of VW) for (const tema of ["claro", "escuro"]) for (const pais of ["sp", "ar"]) {
  const { ctx, page, erros, externos } = await pagina(browser, { w, tema, multi: true });
  await page.goto(`${PROTOS[proto]}?pais=${pais}&tema=${tema}&opcao=${opcao}`, { waitUntil: "networkidle" });
  const m1 = await medir(page);
  await abrirEstado(page, proto, opcao);
  const m2 = await medir(page);
  const id = `${proto}-${opcao} ${w} ${tema} ${pais}`;
  const txt = await page.evaluate(() => document.body.innerText);
  const preposicao = pais === "sp" ? !/\b(na|no|da|do|à|ao) São Paulo/.test(txt) : !/\b(no|do|ao|em|de) Argentina/.test(txt);
  const bom = [m1, m2].every((m) => !m.overflow && m.pequenos === 0 && m.upper === 0 && m.transAll === 0 && !m.emoji && !m.lixo) && !erros.length && !externos.length && preposicao;
  conta(`multi ${id}`, bom, JSON.stringify({ m1, m2, preposicao, erros: erros.slice(0, 2) }));
  await ctx.close();
}
const okMulti = ok - okMatriz;

// 3) Interações
async function inter(nome, fn, opts = {}) {
  const { ctx, page, erros } = await pagina(browser, { w: opts.w || 390, tema: "claro", ...opts });
  try { const r = await fn(page, ctx); conta(`inter ${nome}`, r !== false && !erros.length, erros.join(" | ")); }
  catch (e) { conta(`inter ${nome}`, false, String(e).slice(0, 300)); }
  await ctx.close();
}
const ativo = (page) => page.evaluate(() => { const a = document.activeElement; return a ? (a.id || a.getAttribute("name") + ":" + a.value || a.className) : ""; });

// P02 opção A
await inter("P02-A Enter abre, Escape fecha e devolve foco", async (page) => {
  await page.goto(`${PROTOS.p02}?pais=uy&opcao=a`); await page.focus("#btn-territorio"); await page.keyboard.press("Enter");
  await page.waitForSelector("#dlg-atlas[open]"); await page.keyboard.press("Escape"); await page.waitForTimeout(100);
  return (await ativo(page)) === "btn-territorio" && new URL(page.url()).searchParams.get("pais") === "uy";
});
await inter("P02-A seta só pré-visualiza; Enter troca, aviso e foco no seletor", async (page) => {
  await page.goto(`${PROTOS.p02}?pais=uy&opcao=a`); await page.click("#btn-territorio"); await page.keyboard.press("ArrowDown");
  const previa = /pais=uy/.test(page.url()); await page.keyboard.press("Enter"); await page.waitForTimeout(200);
  const txt = await page.evaluate(() => document.body.innerText); const aviso = await page.textContent("#aviso-troca-txt");
  return previa && /pais=rs/.test(page.url()) && /Agora no Rio Grande do Sul/.test(aviso) && /Vocabulário/.test(txt) && !/\bFalar\b/.test(txt) && (await ativo(page)) === "btn-territorio";
});
await inter("P02-A offline: nota e troca funcionando", async (page, ctx) => {
  await page.goto(`${PROTOS.p02}?pais=uy&opcao=a`); await ctx.setOffline(true); await page.click("#btn-territorio");
  const nota = await page.textContent("#atlas-nota"); await page.click('.destino[data-cod="rs"] .destino-nome'); await page.waitForTimeout(200);
  return /Os dois destinos abrem do aparelho/.test(nota) && /pais=rs/.test(page.url());
});
await inter("P02 HTTP 404: todos os cartões no fallback", async (page) => {
  await page.goto(`${PROTOS.p02}?pais=uy&opcao=a`, { waitUntil: "networkidle" });
  return page.evaluate(() => [...document.querySelectorAll(".trio-card")].every((c) => c.classList.contains("sem-foto")));
}, { sem404: false });
await inter("P02 prefers-reduced-motion zera transição", async (page) => {
  await page.goto(`${PROTOS.p02}?pais=uy&opcao=a`); await page.click("#btn-territorio");
  return page.evaluate(() => [...document.querySelectorAll(".destino, .atlas-cam")].every((el) => parseFloat(getComputedStyle(el).transitionDuration) === 0));
}, { reduz: true });
// P02 opção B e C
await inter("P02-B seta escolhe RS, Escape cancela e devolve foco", async (page) => {
  await page.goto(`${PROTOS.p02}?pais=uy&opcao=b`); await page.click("#btn-territorio"); await page.keyboard.press("ArrowRight");
  const btn = await page.textContent("#btn-confirmar"); await page.keyboard.press("Escape"); await page.waitForTimeout(100);
  return /Trocar para Rio Grande do Sul/.test(btn) && /pais=uy/.test(page.url()) && (await ativo(page)) === "btn-territorio";
});
await inter("P02-C seta troca na hora e Desfazer volta", async (page) => {
  await page.goto(`${PROTOS.p02}?pais=uy&opcao=c`); await page.focus('input[name="territorio"]:checked'); await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(100); const aviso = await page.textContent("#aviso-troca-txt");
  await page.click("#btn-desfazer"); await page.waitForTimeout(100);
  return /pais=uy/.test(page.url()) && /Agora no Rio Grande do Sul/.test(aviso);
});

// Multi-território (P02)
await inter("multi P02-A: 4 destinos dos dados, SP sem contorno usa pino neutro", async (page) => {
  await page.goto(`${PROTOS.p02}?pais=uy&opcao=a`); await page.click("#btn-territorio");
  return page.evaluate(() => {
    const cods = [...document.querySelectorAll('input[name="destino"]')].map((i) => i.value);
    const sp = document.querySelector('.destino[data-cod="sp"] .destino-contorno svg');
    const terrs = [...document.querySelectorAll(".terr")].map((g) => g.dataset.terr);
    return cods.join() === "uy,rs,sp,ar" && sp && sp.getAttribute("viewBox") === "0 0 48 48" && terrs.join() === "uy,rs";
  });
}, { multi: true });
await inter("multi P02-A: tocar em SP e Enter em AR, com preposições certas", async (page) => {
  await page.goto(`${PROTOS.p02}?pais=uy&opcao=a`); await page.click("#btn-territorio");
  await page.click('.destino[data-cod="sp"] .destino-nome'); await page.waitForTimeout(200);
  const a1 = await page.textContent("#aviso-troca-txt"); const t1 = await page.evaluate(() => document.body.innerText);
  await page.click("#btn-territorio"); const semDesenho = await page.evaluate(() => !document.querySelector("#atlas-mapa svg") && /São Paulo/.test(document.getElementById("atlas-legenda-viva").textContent));
  await page.keyboard.press("ArrowUp"); const voltaDesenho = await page.evaluate(() => !!document.querySelector("#atlas-mapa svg .terr-rs.escolhido"));
  await page.focus('input[name="destino"][value="ar"]'); await page.keyboard.press("Enter"); await page.waitForTimeout(200);
  const a2 = await page.textContent("#aviso-troca-txt"); const t2 = await page.evaluate(() => document.body.innerText);
  await page.click("#btn-desfazer"); await page.waitForTimeout(150); const volta = await page.textContent("#live-status");
  const okv = /Agora em São Paulo/.test(a1) && /Guia de São Paulo/.test(t1) && /Descubra São Paulo\./.test(t1) && /Vocabulário/.test(t1) && semDesenho && voltaDesenho
    && /Agora na Argentina/.test(a2) && /Guia da Argentina/.test(t2) && /Descubra a Argentina\./.test(t2) && /Falar/.test(t2) && /De volta a São Paulo/.test(volta);
  if (!okv) console.log({ a1, a2, semDesenho, voltaDesenho, volta });
  return okv;
}, { multi: true });
await inter("multi P02-B: Continuar em São Paulo e Trocar para Argentina", async (page) => {
  await page.goto(`${PROTOS.p02}?pais=sp&opcao=b`); await page.click("#btn-territorio"); const b1 = await page.textContent("#btn-confirmar");
  await page.click('.capa[data-cod="ar"] .capa-nome'); const b2 = await page.textContent("#btn-confirmar");
  return /Continuar em São Paulo/.test(b1) && /Trocar para Argentina/.test(b2);
}, { multi: true });
await inter("multi P02-A offline: nota conta 4 destinos", async (page, ctx) => {
  await page.goto(`${PROTOS.p02}?pais=sp&opcao=a`); await ctx.setOffline(true); await page.click("#btn-territorio");
  return /Os 4 destinos abrem do aparelho/.test(await page.textContent("#atlas-nota"));
}, { multi: true });
await inter("multi P02-C: sigla SP sem bandeira e aviso 'Agora em São Paulo'", async (page) => {
  await page.goto(`${PROTOS.p02}?pais=uy&opcao=c`);
  await page.click('.seg-opcao:has(input[value="sp"])'); await page.waitForTimeout(100);
  const aviso = await page.textContent("#aviso-troca-txt");
  const sem = await page.evaluate(() => !document.querySelector('.seg-opcao:has(input[value="sp"]) svg') && document.querySelector('.seg-opcao:has(input[value="sp"]) .nome-curto').textContent === "SP");
  await page.click("#btn-desfazer"); await page.waitForTimeout(100);
  return /Agora em São Paulo/.test(aviso) && sem && /pais=uy/.test(page.url());
}, { multi: true, w: 1440 });
await inter("multi P02-B: capa de SP cai no 1º obrigatório com foto", async (page) => {
  await page.goto(`${PROTOS.p02}?pais=uy&opcao=b`, { waitUntil: "networkidle" }); await page.click("#btn-territorio"); await page.waitForTimeout(800);
  return page.evaluate(() => { const img = document.querySelector('.capa[data-cod="sp"] img'); return !!img && img.naturalWidth > 0; });
}, { multi: true });
// P05
await inter("P05-A Enter abre, Escape fecha e devolve foco ao cartão", async (page) => {
  await page.goto(`${PROTOS.p05}?pais=uy&opcao=a`); const b = page.locator("[data-abrir]").first(); await b.focus(); await page.keyboard.press("Enter");
  await page.waitForTimeout(250); const aberto = /lugar=/.test(page.url()); await page.keyboard.press("Escape"); await page.waitForTimeout(250);
  return aberto && (await page.evaluate(() => !!document.activeElement.dataset.abrir));
});
await inter("P05 RS sem espanhol (sem lang=es, Ouvir de tradução, Mostrar ou pronúncia; Ouvir a história em pt é permitido)", async (page) => {
  await page.goto(`${PROTOS.p05}?pais=rs&opcao=a`); await page.locator("[data-abrir]").first().click(); await page.waitForTimeout(250);
  return page.evaluate(() => !document.querySelector('[lang="es"]') && !/\bOuvir\b(?! a história)|\bMostrar\b|pronúncia/i.test(document.body.innerText));
});
await inter("multi P05: botão Território percorre uy, rs, sp, ar e volta; 'lugares em São Paulo'", async (page) => {
  await page.goto(`${PROTOS.p05}?pais=uy&opcao=a`); const seq = [];
  for (let i = 0; i < 4; i++) { await page.click("#btn-pais"); seq.push(new URL(page.url()).searchParams.get("pais")); if (seq[i] === "sp") seq.push(/lugares em São Paulo\./.test(await page.evaluate(() => document.body.innerText)) ? "prep-ok" : "prep-x"); }
  return seq.join() === "rs,sp,prep-ok,ar,uy";
}, { multi: true });

// 4) Capturas para inspeção visual
async function cap(nome, url, { w, tema, multi = false, abrir = false, proto }) {
  const { ctx, page } = await pagina(browser, { w, tema, multi });
  await page.goto(url, { waitUntil: "networkidle" });
  if (abrir) await abrirEstado(page, proto, "a");
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${SHOTS}/${nome}.png` });
  await ctx.close();
}
await cap("p02-1440-claro-uy-aberto", `${PROTOS.p02}?pais=uy&tema=claro&opcao=a`, { w: 1440, tema: "claro", abrir: true, proto: "p02" });
await cap("p02-390-escuro-rs-aberto", `${PROTOS.p02}?pais=rs&tema=escuro&opcao=a`, { w: 390, tema: "escuro", abrir: true, proto: "p02" });
await cap("p02-1440-multi-sp-aberto", `${PROTOS.p02}?pais=sp&tema=claro&opcao=a`, { w: 1440, tema: "claro", multi: true, abrir: true, proto: "p02" });
await cap("p02-390-multi-sp-aberto", `${PROTOS.p02}?pais=sp&tema=escuro&opcao=a`, { w: 390, tema: "escuro", multi: true, abrir: true, proto: "p02" });
await cap("p02-1440-multi-capas", `${PROTOS.p02}?pais=ar&tema=claro&opcao=b`, { w: 1440, tema: "claro", multi: true, abrir: false, proto: "p02" });
await cap("p05-1440-claro-uy-aberto", `${PROTOS.p05}?pais=uy&tema=claro&opcao=a`, { w: 1440, tema: "claro", abrir: true, proto: "p05" });
await cap("p05-390-multi-sp", `${PROTOS.p05}?pais=sp&tema=claro&opcao=a`, { w: 390, tema: "claro", multi: true, proto: "p05" });

await browser.close();
console.log(`matriz UY/RS: ${okMatriz}/144 · multi sp/ar: ${okMulti}/144 · interações: ${ok - okMatriz - okMulti}/${ok - okMatriz - okMulti + falhas.filter((f) => f.startsWith("inter")).length}`);
console.log(`falhas: ${falhas.length}`);
for (const f of falhas.slice(0, 40)) console.log(" -", f.slice(0, 600));
