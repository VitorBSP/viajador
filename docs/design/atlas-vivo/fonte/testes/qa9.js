const { chromium } = require('playwright');
const BASE = 'http://127.0.0.1:5512/docs/design/atlas-vivo/';
const VPS = [320, 360, 390, 768, 1024, 1440];
const EMOJI = /\p{Extended_Pictographic}/u;
async function auditar(pg) {
  return pg.evaluate(() => {
    const r = { sw: document.documentElement.scrollWidth, iw: innerWidth, pequenos: [], tAll: 0, upper: 0, emoji: 0, travessao: 0, mono: 0 };
    const vis = (el) => { const s = getComputedStyle(el); return s.display !== 'none' && s.visibility !== 'hidden' && el.getClientRects().length; };
    for (const el of document.querySelectorAll('body *')) {
      if (el.closest('.studio-bar, .v-bottom-nav, .sr, script, style, svg')) continue;
      const s = getComputedStyle(el);
      if (s.transitionProperty.split(',').map((x) => x.trim()).includes('all') && s.transitionDuration !== '0s') r.tAll++;
      if (s.textTransform === 'uppercase') r.upper++;
      if (/mono/i.test(s.fontFamily)) r.mono++;
      const temTexto = [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());
      if (temTexto && vis(el)) {
        const b = el.getBoundingClientRect();
        if (b.top < innerHeight && b.bottom > 0 && parseFloat(s.fontSize) < 13) r.pequenos.push(el.className + ':' + s.fontSize);
      }
    }
    const t = document.body.innerText;
    r.emoji = (t.match(/\p{Extended_Pictographic}/gu) || []).length;
    r.travessao = (t.match(/—/g) || []).length;
    return r;
  });
}
(async () => {
  const b = await chromium.launch();
  let ok = 0, falhas = [];
  for (const [proto, pg_q] of (process.argv[2]||'P09_microinteracoes').split(',').map(x=>[x,''])) {
    for (const op of ['a', 'b', 'c']) for (const pais of ['uy', 'rs']) for (const tema of ['claro', 'escuro']) for (const w of VPS) {
      const ctx = await b.newContext({ viewport: { width: w, height: w < 768 ? 844 : 900 } });
      const pg = await ctx.newPage();
      const erros = [], rede = [];
      pg.on('pageerror', (e) => erros.push(e.message)); pg.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
      pg.on('request', (r) => { if (!r.url().startsWith('http://127.0.0.1:5512/')) rede.push(r.url()); });
      await pg.goto(`${BASE}${proto}/prototipo.html?opcao=${op}&pais=${pais}&tema=${tema}`); await pg.waitForTimeout(250);
      if (proto.startsWith('P06')) { await pg.click('[data-sugestao] >> nth=0'); await pg.waitForTimeout(1300); }
      if (proto.startsWith('P03') && w < 960 && op === 'a') { await pg.click('.indice [data-pagina] >> nth=0'); await pg.waitForTimeout(250); }
      if (proto.startsWith('P02')) { await pg.click('#btn-territorio, [data-abrir-atlas] >> nth=0'); await pg.waitForTimeout(300); }
      if (proto.startsWith('P05')) { await pg.click('[data-abrir] >> nth=0'); await pg.waitForTimeout(300); }
      const flag = await pg.evaluate(() => { const n = document.querySelector('.v-bottom-nav'); return !n || getComputedStyle(n).display === 'none' || !!n.querySelector('.nav-bandeira svg, .nav-bandeira img, .nav-bandeira .bandeira'); });
      const a = await auditar(pg);
      const sw = await pg.evaluate(() => navigator.serviceWorker && navigator.serviceWorker.controller ? 1 : 0);
      const extra = proto.startsWith('P07') && pais === 'rs' ? await pg.evaluate(() => ({ ouvir: document.querySelectorAll('main [data-ouvir], main [data-mostrar], main [data-rapida]').length + (/Ouvir|Mostrar|sílaba/.test(document.querySelector('main').innerText) ? 1 : 0), pr: document.querySelectorAll('main .pr').length })) : { ouvir: 0, pr: 0 };
      const prob = [];
      if (a.sw > a.iw) prob.push('overflow ' + a.sw);
      if (erros.length) prob.push('erros ' + erros.join(';'));
      if (rede.length) prob.push('rede ' + rede.join(','));
      if (a.pequenos.length) prob.push('<13px ' + [...new Set(a.pequenos)].slice(0, 4).join(','));
      if (a.tAll || a.upper || a.mono) prob.push(`tAll ${a.tAll} upper ${a.upper} mono ${a.mono}`);
      if (a.emoji || a.travessao) prob.push(`emoji ${a.emoji} travessao ${a.travessao}`);
      if (sw) prob.push('sw');
      if (!flag) prob.push('sem bandeira na barra');
      if (extra.ouvir || extra.pr) prob.push('RS com Ouvir/Mostrar/pronúncia');
      if (prob.length) falhas.push(`${proto} ${op} ${pais} ${tema} ${w}: ${prob.join(' | ')}`); else ok++;
      await ctx.close();
    }
  }
  console.log('OK', ok, 'de', ok + falhas.length); falhas.slice(0, 30).forEach((f) => console.log(f));
  await b.close();
})();
