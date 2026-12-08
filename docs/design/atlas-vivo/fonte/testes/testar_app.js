const { chromium } = require('playwright');
const ARQ = process.argv[2] || ('file://' + __dirname + '/viajador-atlas-vivo-app.html');
(async () => {
  const b = await chromium.launch(); let ok = 0; const falha = [];
  const t = (c, n) => { if (c) ok++; else { falha.push(n); console.log('FALHA', n); } };
  for (const [w, h] of [[390, 844], [1280, 800]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const pg = await ctx.newPage(); const erros = [];
    pg.on('pageerror', x => erros.push(x.message)); pg.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
    await pg.goto(ARQ); await pg.waitForTimeout(1500);
    const vis = () => pg.evaluate(() => [...document.querySelectorAll('iframe')].filter(f => !f.hidden).map(f => f.id).join(','));
    const fr = (id) => pg.frameLocator('#q-' + id);
    t(await vis() === 'q-home', w + ' abre no Explorar');
    t(/Descubra o Uruguai/.test(await fr('home').locator('#hero-titulo').textContent()), w + ' Explorar: Descubra o Uruguai');
    t(await fr('home').locator('.studio-bar').isHidden(), w + ' sem barra de estúdio');
    t(await fr('home').locator('.trio-card[data-app-lugar]').count() === 3, w + ' 3 fotos viram botões');
    const nome = await fr('home').locator('.trio-card .trio-title').first().textContent();
    await fr('home').locator('.trio-card').first().click(); await pg.waitForTimeout(1500);
    t(await vis() === 'q-lugares', w + ' foto abre a ficha');
    t(await fr('lugares').locator('#dlg-ficha[open]').count() === 1 && (await fr('lugares').locator('#ficha-titulo').textContent()).startsWith(nome), w + ' ficha do lugar certo: ' + nome);
    // carimbo na ficha
    await fr('lugares').locator('.ficha-pe [data-fui]').click(); await pg.waitForTimeout(300);
    t(await fr('lugares').locator('.ficha-pe [data-segurar]').count() === 1, w + ' Já fui vira carimbo na ficha');
    // fechar e ir ao álbum pela barra (celular) ou menu (PC)
    await fr('lugares').locator('[data-fechar]').first().click(); await pg.waitForTimeout(400);
    const pilar = async (id, p) => { const l = fr(id).locator(`[data-pilar="${p}"]:visible`).first(); await l.click(); await pg.waitForTimeout(1500); };
    for (const [p, tela, txt] of [['album', 'album', /álbum|Álbum|Passaporte/], ['roteiro', 'roteiro', /dias|Roteiro/], ['falar', 'falar', /Falar|frases|Situa/], ['ia', 'ia', /GuIA/]]) {
      const de = await vis();
      await pilar(de.replace('q-', ''), p);
      t(await vis() === 'q-' + tela, `${w} ${p} abre a tela certa`);
      t(txt.test(await fr(tela).locator('body').innerText()), `${w} ${p} tem conteúdo`);
      t(await fr(tela).locator(`[data-pilar="${p}"][aria-current="page"]`).count() >= 1 && await fr(tela).locator(`[data-pilar]:not([data-pilar="${p}"])[aria-current="page"]`).count() === 0, `${w} ${p} marcado na barra`);
      t(await pg.evaluate((p) => { const f = [...document.querySelectorAll('iframe')].find(x => !x.hidden); const a = f.contentDocument.activeElement; return a && a.dataset && a.dataset.pilar === p; }, p), `${w} ${p} foco no menu`);
    }
    // voltar ao Explorar
    await pilar('ia', 'explorar');
    t(await vis() === 'q-home', w + ' Explorar volta para a abertura');
    // Ver todos os lugares
    await fr('home').locator('[data-app-lugares]').click(); await pg.waitForTimeout(800);
    t(await vis() === 'q-lugares' && await fr('lugares').locator('#dlg-ficha[open]').count() === 0, w + ' Ver os lugares abre a lista');
    await pilar('lugares', 'explorar');
    // Trocar destino para o RS
    await fr('home').locator('[data-abrir-atlas]').click(); await pg.waitForTimeout(500);
    await fr('home').locator('.destino[data-cod="rs"]').first().click(); await pg.waitForTimeout(800);
    t(/Rio Grande do Sul/.test(await fr('home').locator('#hero-titulo').textContent()), w + ' trocou para o RS');
    await pilar('home', 'album');
    t(await fr('album').locator('html[data-pais="rs"]').count() === 1, w + ' álbum segue o RS');
    await pilar('album', 'falar');
    const txtF = await fr('falar').locator('main').innerText();
    t(!/Ouvir|Mostrar|MAIÚSCULA/.test(txtF), w + ' RS sem Ouvir/Mostrar na tela Falar');
    await pilar('falar', 'explorar');
    await fr('home').locator('.trio-card').first().click(); await pg.waitForTimeout(1500);
    t(await fr('lugares').locator('html[data-pais="rs"]').count() === 1 && await fr('lugares').locator('#dlg-ficha[open]').count() === 1, w + ' ficha do RS');
    await pg.screenshot({ path: `app-${w}-ficha-rs.png` });
    t(await pg.evaluate(() => localStorage.length) === 0, w + ' nada gravado');
    t(erros.length === 0, w + ' sem erros: ' + erros.slice(0, 3).join(' | '));
    await ctx.close();
  }
  console.log(`${ok}/${ok + falha.length}`); await b.close();
})();
