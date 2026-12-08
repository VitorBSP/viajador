const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  let ok = 0, falha = [];
  const ver = (n, c) => { if (c) ok++; else falha.push(n); };
  for (const w of [390, 1440]) {
    const pg = await b.newPage({ viewport: { width: w, height: w < 768 ? 844 : 900 } });
    const e = []; pg.on('pageerror', x => e.push(x.message)); pg.on('console', m => m.type() === 'error' && e.push(m.text()));
    await pg.goto('http://127.0.0.1:5512/docs/design/atlas-vivo/P05_detalhes-editoriais/prototipo.html'); await pg.waitForTimeout(500);
    await pg.click('[data-abrir="teatro-solis"]'); await pg.waitForTimeout(500);
    if (w < 768) {
      ver('acordeão no celular', (await pg.locator('.acc-btn').count()) === 4 && (await pg.locator('[role=tablist]').count()) === 0);
      ver('história aberta', (await pg.getAttribute('[data-acc=historia]', 'aria-expanded')) === 'true');
      await pg.click('[data-acc=repare]'); await pg.waitForTimeout(200);
      ver('abre Repare e foca', (await pg.getAttribute('[data-acc=repare]', 'aria-expanded')) === 'true' && await pg.evaluate(() => document.activeElement.dataset.acc === 'repare'));
    } else {
      ver('abas no PC', (await pg.locator('[role=tab]').count()) === 4);
      const larg = await pg.evaluate(() => [document.querySelector('.ficha-col-a').offsetWidth, document.querySelector('.ficha-col-b').offsetWidth]);
      ver('foto 60/40', larg[0] / (larg[0] + larg[1]) > 0.57);
    }
    ver(w + ' pé fixo visível', await pg.evaluate(() => { const p = document.querySelector('.ficha-pe'); const r = p.getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.height > 40; }));
    await pg.evaluate(() => { const r = document.getElementById('ficha-rolagem'); r.scrollTop = 600; }); await pg.waitForTimeout(200);
    ver(w + ' pé fixo ao rolar', await pg.evaluate(() => { const r = document.querySelector('.ficha-pe').getBoundingClientRect(); return r.top > 0 && r.bottom <= innerHeight + 1; }));
    await pg.click('.ficha-pe [data-fui]'); await pg.waitForTimeout(300);
    ver(w + ' já fui vira carimbo', await pg.evaluate(() => { const b = document.querySelector('.ficha-pe [data-segurar]'); return b && b.getAttribute('aria-pressed') === 'true' && !document.querySelector('.ficha-pe [data-fui]'); }));
    await pg.screenshot({ path: `p05-${w}.png` });
    const t1 = await pg.textContent('#ficha-titulo');
    await pg.click('[data-vizinho="1"]'); await pg.waitForTimeout(300);
    const t2 = await pg.textContent('#ficha-titulo');
    ver(w + ' próximo da cidade', t1 !== t2 && await pg.evaluate(() => document.getElementById('dlg-ficha').open));
    ver(w + ' foco fica na seta', await pg.evaluate(() => document.activeElement.dataset.vizinho === '1'));
    await pg.click('[data-vizinho="-1"]'); await pg.waitForTimeout(300);
    ver(w + ' anterior volta', (await pg.textContent('#ficha-titulo')) === t1);
    ver(w + ' primeiro sem anterior', await pg.evaluate(() => document.querySelector('[data-vizinho="-1"]').disabled));
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(300);
    ver(w + ' Esc fecha e foca cartão', await pg.evaluate(() => !document.getElementById('dlg-ficha').open && document.activeElement.dataset.abrir === 'teatro-solis'));
    ver(w + ' sem erro', e.length === 0); if (e.length) console.log(e);
    await pg.close();
  }
  console.log('OK', ok, 'de', ok + falha.length, falha);
  await b.close();
})();
