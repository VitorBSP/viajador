// P05-A: Já fui vira carimbo; segurar 600 ms tira; toque curto/Enter oferece "Tirar do álbum"; Esc devolve o foco
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); let ok = 0; const falha = [];
  const t = (c, n) => { if (c) ok++; else { falha.push(n); console.log('FALHA', n); } };
  for (const w of [390, 1440]) for (const pais of ['uy', 'rs']) for (const mov of ['normal', 'reduzido']) {
    const tag = `${w}/${pais}/${mov}`;
    const ctx = await b.newContext({ viewport: { width: w, height: w < 768 ? 844 : 900 }, reducedMotion: mov === 'reduzido' ? 'reduce' : 'no-preference' });
    await ctx.addInitScript(() => { window.__vib = []; navigator.vibrate = (x) => { window.__vib.push(x); return true; }; });
    const pg = await ctx.newPage(); const e = []; pg.on('pageerror', x => e.push(x.message));
    await pg.goto(`http://127.0.0.1:5512/docs/design/atlas-vivo/P05_detalhes-editoriais/prototipo.html?pais=${pais}`); await pg.waitForTimeout(300);
    await pg.locator('[data-abrir]').first().click(); await pg.waitForTimeout(400);
    await pg.click('.ficha-pe [data-fui]'); await pg.waitForTimeout(200);
    const car = '.ficha-pe [data-segurar]';
    t(await pg.locator(car).count() === 1 && await pg.locator('.ficha-pe [data-fui]').count() === 0, tag + ' Já fui vira carimbo');
    t(await pg.evaluate((s) => document.activeElement === document.querySelector(s), car), tag + ' foco no carimbo');
    t(/segure o carimbo/.test(await pg.locator('.carimbo-dica').textContent()), tag + ' dica visível');
    t(await pg.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.width >= 44 && r.height >= 44 && r.bottom <= innerHeight; }, car), tag + ' carimbo ≥44px e no pé visível');
    // toque curto
    await pg.waitForTimeout(750); await pg.click(car);
    t(await pg.locator(car).count() === 1 && await pg.evaluate(() => document.activeElement.matches('[data-aviso-acao]') && document.activeElement.textContent === 'Tirar do álbum'), tag + ' toque curto oferece Tirar do álbum');
    await pg.keyboard.press('Escape'); await pg.waitForTimeout(100);
    t(await pg.evaluate((s) => document.getElementById('dlg-ficha').open && document.activeElement === document.querySelector(s) && !document.querySelector('.aviso-pe'), car), tag + ' Esc fecha só o aviso e devolve o foco');
    // Enter curto + Enter na ação
    await pg.keyboard.press('Enter'); await pg.keyboard.press('Enter'); await pg.waitForTimeout(100);
    t(await pg.locator(car).count() === 0 && /saiu do álbum/.test(await pg.locator('.aviso-pe').textContent()) && await pg.evaluate(() => document.activeElement.textContent === 'Desfazer'), tag + ' Tirar do álbum tira e foca Desfazer');
    await pg.keyboard.press('Enter'); await pg.waitForTimeout(100);
    t(await pg.locator(car).count() === 1 && await pg.evaluate((s) => document.activeElement === document.querySelector(s), car), tag + ' Desfazer recoloca o carimbo');
    t(await pg.locator('.carimbo-dica').count() === 0, tag + ' dica some depois de aprender');
    // segurar com o mouse
    await pg.waitForTimeout(450);
    const bx = await pg.locator(car).boundingBox();
    await pg.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await pg.mouse.down(); await pg.waitForTimeout(250); await pg.mouse.up();
    t(await pg.locator(car).count() === 1, tag + ' segurar curto cancela');
    t(await pg.evaluate(() => document.activeElement.textContent === 'Tirar do álbum'), tag + ' clique curto também oferece Tirar do álbum');
    await pg.waitForTimeout(450);
    const bx2 = await pg.locator(car).boundingBox();
    await pg.mouse.move(bx2.x + bx2.width / 2, bx2.y + bx2.height / 2); await pg.mouse.down(); await pg.waitForTimeout(280);
    t(await pg.evaluate((s) => new DOMMatrix(getComputedStyle(document.querySelector(s + ' .segurar-fundo')).transform).a > 0.05, car), tag + ' enche enquanto segura');
    await pg.waitForTimeout(500); await pg.mouse.up(); await pg.waitForTimeout(100);
    t(await pg.locator(car).count() === 0 && await pg.locator('.ficha-pe [data-fui]').count() === 1 && (await pg.evaluate(() => window.__vib.join(','))) === '30', tag + ' segurar 600 ms tira e vibra');
    // Esc sem aviso em foco fecha a ficha
    await pg.locator('.ficha-pe [data-fui]').focus(); await pg.keyboard.press('Escape'); await pg.waitForTimeout(400);
    t(await pg.evaluate(() => !document.getElementById('dlg-ficha').open), tag + ' Esc fecha a ficha');
    t(await pg.evaluate(() => localStorage.length === 0), tag + ' nada gravado');
    t(e.length === 0, tag + ' sem erros ' + e.join('|'));
    if (mov === 'normal' && pais === 'uy') { await pg.locator('[data-abrir]').first().click(); await pg.waitForTimeout(400); await pg.click('.ficha-pe [data-fui]'); await pg.waitForTimeout(500); await pg.screenshot({ path: `p05-carimbo-${w}.png` }); }
    await ctx.close();
  }
  console.log(`${ok}/${ok + falha.length}`); await b.close();
})();
