// P07 · busca sem resultado no padrão P11-A
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); let ok = 0; const f = [];
  const t = (c, n) => { if (c) ok++; else { f.push(n); console.log('FALHA', n); } };
  for (const op of ['a', 'b', 'c']) for (const pais of ['uy', 'rs']) for (const w of [390, 1280]) {
    const tag = `${op}/${pais}/${w}`;
    const pg = await b.newPage({ viewport: { width: w, height: 844 } }); const e = []; pg.on('pageerror', x => e.push(x.message));
    await pg.goto(`http://127.0.0.1:5512/docs/design/atlas-vivo/P07_falar-na-rua/prototipo.html?opcao=${op}&pais=${pais}`); await pg.waitForTimeout(300);
    await pg.fill('#campo-busca', 'patinete'); await pg.waitForTimeout(300);
    const ordem = await pg.evaluate(() => { const v = document.getElementById('sem-resultado'); if (!v) return null; return [...v.children].map(x => x.className || x.tagName); });
    t(ordem && ordem.indexOf('btn-cta') === 1 && ordem.indexOf('sugestoes') === 3, tag + ' GuIA primeiro, situações depois ' + ordem);
    t(await pg.locator('#sem-resultado .btn-cta').count() === 1 && await pg.locator('#sem-resultado [data-sugestao]').count() === 3, tag + ' 1 CTA e 3 situações');
    t(await pg.evaluate(() => { const r = document.querySelector('#sem-resultado .btn-cta').getBoundingClientRect(); return r.height >= 44; }), tag + ' CTA 44px');
    const alvo = await pg.locator('#sem-resultado [data-sugestao]').first().getAttribute('data-sugestao');
    await pg.locator('#sem-resultado [data-sugestao]').first().click(); await pg.waitForTimeout(300);
    t(await pg.inputValue('#campo-busca') === '' && await pg.locator('#sem-resultado').count() === 0, tag + ' situação limpa a busca');
    t(await pg.evaluate((a) => document.activeElement && document.activeElement.dataset.tema === a, alvo), tag + ' foco na situação aberta');
    if (pais === 'rs') t(!/Ouvir|Mostrar|espanhol/.test(await pg.locator('main').innerText()), tag + ' RS sem espanhol');
    t(e.length === 0, tag + ' sem erros ' + e.join('|'));
    if (op === 'c' && w === 390 && pais === 'uy') { await pg.fill('#campo-busca', 'patinete'); await pg.waitForTimeout(300); await pg.screenshot({ path: 'p07-vazio.png' }); }
    await pg.close();
  }
  console.log(`${ok}/${ok + f.length}`); await b.close(); })();
