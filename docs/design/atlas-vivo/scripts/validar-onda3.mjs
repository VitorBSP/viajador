// Validação Playwright dos protótipos P09 e P11 (Onda 3, opções A/B/C) + prontidão multi-território (#145).
// Uso: na raiz do repo, `python3 -m http.server 5510 --bind 127.0.0.1` e depois `node docs/design/atlas-vivo/scripts/validar-onda3.mjs [pasta-das-capturas]`.
// Os territórios sp e ar são de TESTE: clonados de rs/uy só dentro do navegador, nada em data/.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { mkdirSync } from "node:fs";

const BASE = "http://127.0.0.1:5510/docs/design/atlas-vivo";
const SHOTS = process.argv[2] || "./shots";
mkdirSync(SHOTS, { recursive: true });
const PROTOS = { p09: `${BASE}/P09_microinteracoes/prototipo.html`, p11: `${BASE}/P11_ctas-e-estados-vazios/prototipo.html` };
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
const txtDe = (page) => page.evaluate(() => document.body.innerText);

// 1) Matriz: 2 protótipos × 3 opções × 6 viewports × claro/escuro × UY/RS/SP/AR (SP e AR de teste)
const cont = {};
for (const proto of ["p09", "p11"]) for (const opcao of ["a", "b", "c"]) for (const w of VW) for (const tema of ["claro", "escuro"]) for (const pais of ["uy", "rs", "sp", "ar"]) {
  const multi = pais === "sp" || pais === "ar";
  const { ctx, page, erros, externos } = await pagina(browser, { w, tema, multi });
  await page.goto(`${PROTOS[proto]}?pais=${pais}&tema=${tema}&opcao=${opcao}`, { waitUntil: "networkidle" });
  const m = await medir(page);
  const txt = await txtDe(page);
  const prepOk = pais === "sp" ? !/\b(na|no|da|do|à|ao) São Paulo/.test(txt) : pais === "ar" ? !/\b(no|do|ao|em|de) Argentina/.test(txt) : true;
  const id = `${proto}-${opcao} ${w} ${tema} ${pais}`;
  const bom = !m.overflow && m.pequenos === 0 && m.upper === 0 && m.transAll === 0 && m.travessao === 0 && !m.emoji && !m.lixo && !m.sw && !erros.length && !externos.length && prepOk;
  const k = multi ? "multi" : "uyrs"; cont[k] = (cont[k] || 0) + (bom ? 1 : 0);
  conta(`matriz ${id}`, bom, JSON.stringify({ m, prepOk, erros: erros.slice(0, 2), externos: externos.slice(0, 2) }));
  await ctx.close();
}

async function inter(nome, fn, opts = {}) {
  const { ctx, page, erros } = await pagina(browser, { w: opts.w || 390, tema: "claro", ...opts });
  try { const r = await fn(page, ctx); conta(`inter ${nome}`, r !== false && !erros.length, erros.join(" | ")); }
  catch (e) { conta(`inter ${nome}`, false, String(e).slice(0, 300)); }
  await ctx.close();
}
const antesInter = ok;
await inter("P11 outro destino UY: 'Depois do Uruguai, o Rio Grande do Sul'", async (page) => {
  await page.goto(`${PROTOS.p11}?pais=uy&opcao=a`); return /Depois do Uruguai, o Rio Grande do Sul/.test(await txtDe(page));
});
await inter("multi P11: RS aponta SP sem artigo; SP aponta AR; trocar avisa 'Agora em São Paulo'", async (page) => {
  await page.goto(`${PROTOS.p11}?pais=rs&opcao=a`); const t1 = await txtDe(page);
  await page.click('[data-acao="trocar"]'); await page.waitForTimeout(200); const t2 = await txtDe(page);
  const okv = /Depois do Rio Grande do Sul, São Paulo/.test(t1) && /expressões locais/.test(t1) && /pais=sp/.test(page.url()) && /Agora em São Paulo/.test(t2) && /Depois de São Paulo, a Argentina/.test(t2) && /frases em espanhol/.test(t2) && /álbum de São Paulo/.test(t2);
  if (!okv) console.log({ t1: t1.slice(0, 300), t2: t2.slice(0, 600) });
  return okv;
}, { multi: true });
await inter("multi P09: botão Território percorre uy, rs, sp, ar e volta", async (page) => {
  await page.goto(`${PROTOS.p09}?pais=uy&opcao=a`); const seq = [];
  for (let i = 0; i < 4; i++) { await page.click("#btn-pais"); await page.waitForTimeout(100); seq.push(new URL(page.url()).searchParams.get("pais")); }
  return seq.join() === "rs,sp,ar,uy";
}, { multi: true });
await inter("multi P09: mapa do lugar com rótulo 'no mapa de São Paulo'", async (page) => {
  await page.goto(`${PROTOS.p09}?pais=sp&opcao=a`);
  return page.evaluate(() => { const svgs = [...document.querySelectorAll("svg[aria-label]")].map((s) => s.getAttribute("aria-label")); return !svgs.some((a) => /\b(na|no|da|do) São Paulo/.test(a)); });
}, { multi: true });
await inter("P09 RS e P11 RS sem espanhol (sem lang=es)", async (page) => {
  await page.goto(`${PROTOS.p09}?pais=rs&opcao=a`); const a = await page.evaluate(() => !document.querySelector('[lang^="es"]'));
  await page.goto(`${PROTOS.p11}?pais=rs&opcao=a`); const b = await page.evaluate(() => !document.querySelector('[lang^="es"]'));
  return a && b;
});
await inter("P09 e P11 com HTTP 404 nas fotos: sem erro de JS", async (page) => {
  await page.goto(`${PROTOS.p09}?pais=uy&opcao=a`, { waitUntil: "networkidle" }); await page.goto(`${PROTOS.p11}?pais=uy&opcao=a`, { waitUntil: "networkidle" }); return true;
}, { sem404: false });
await inter("P09 e P11 offline depois de abrir: sem erro de JS", async (page, ctx) => {
  await page.goto(`${PROTOS.p11}?pais=uy&opcao=b`, { waitUntil: "networkidle" }); await ctx.setOffline(true); await page.click('[data-acao="trocar"]'); await page.waitForTimeout(200);
  return /pais=rs/.test(page.url());
});

async function cap(nome, url, { w, tema, multi = false }) {
  const { ctx, page } = await pagina(browser, { w, tema, multi });
  await page.goto(url, { waitUntil: "networkidle" }); await page.waitForTimeout(300);
  await page.screenshot({ path: `${SHOTS}/${nome}.png`, fullPage: false }); await ctx.close();
}
await cap("p09-390-claro-sp", `${PROTOS.p09}?pais=sp&tema=claro&opcao=a`, { w: 390, tema: "claro", multi: true });
await cap("p11-1440-escuro-sp", `${PROTOS.p11}?pais=sp&tema=escuro&opcao=b`, { w: 1440, tema: "escuro", multi: true });
await cap("p11-390-claro-uy", `${PROTOS.p11}?pais=uy&tema=claro&opcao=a`, { w: 390, tema: "claro" });

await browser.close();
console.log(`matriz UY/RS: ${cont.uyrs || 0}/144 · multi sp/ar: ${cont.multi || 0}/144 · interações: ${ok - antesInter}/7`);
console.log(`falhas: ${falhas.length}`);
for (const f of falhas.slice(0, 30)) console.log(" -", f.slice(0, 700));
