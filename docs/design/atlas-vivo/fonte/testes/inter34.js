const { chromium } = require('playwright');
const B = 'http://127.0.0.1:5512/docs/design/atlas-vivo/';
let ok = 0; const falhas = [];
const ver = (nome, cond) => { if (cond) ok++; else falhas.push(nome); };
(async () => {
  const b = await chromium.launch();
  const nova = async (w, url) => {
    const pg = await b.newPage({ viewport: { width: w, height: w < 768 ? 844 : 900 } });
    pg.erros = []; pg.on('pageerror', (e) => pg.erros.push(e.message));
    await pg.addInitScript(() => { window.__compart = null; navigator.canShare = (o) => Boolean(o && o.files); navigator.share = (o) => { window.__compart = o.files ? `${o.files[0].name}:${o.files[0].type}:${o.files[0].size}` : o.text; return Promise.resolve(); }; });
    await pg.goto(B + url); await pg.waitForTimeout(300); return pg;
  };
  const foco = (pg) => pg.evaluate(() => { const a = document.activeElement; return a ? (a.dataset.abrir || a.id || a.dataset.fui || a.dataset.nome || a.dataset.pagina || a.dataset.pino || a.dataset.dia || a.dataset.dias || a.dataset.cheguei || a.className) : ''; });
  const t = (pg, s) => pg.textContent(s);
  const n = (pg, s) => pg.locator(s).count();

  // ================= P04 =================
  let pg = await nova(390, 'P04_roteiro-cartografico/prototipo.html');
  const est = await t(pg, '.resumo div:nth-child(4) dd');
  ver('P04 estrada no teto de 25%', parseInt(est) <= 25);
  ver('P04 dias 4', /^4 dias$/.test((await t(pg, '#dias-out')).trim()));
  ver('P04 celular: Salvar é um ícone ao lado do resumo', (await n(pg, '.resumo-linha #btn-salvar')) === 1 && (await n(pg, '.dias-a > .aviso-dia')) === 0);
  ver('P04 celular: escolhas sempre à vista, sem Ajustar', (await n(pg, '#btn-ajustar')) === 0 && await pg.evaluate(() => getComputedStyle(document.getElementById('controles')).display !== 'none' && document.getElementById('controles').getBoundingClientRect().top < 600));
  ver('P04 escolhas discretas (até 2 linhas)', await pg.evaluate(() => document.getElementById('controles').offsetHeight <= 110));
  ver('P04 alvos de 44 px nas escolhas', await pg.evaluate(() => [...document.querySelectorAll('#controles button')].every((b) => b.offsetHeight >= 44)));
  ver('P04 resumo com jantares sugeridos', /\d+\s*jantar/.test(await t(pg, '.resumo')));
  ver('P04 destaque em cada dia', await pg.evaluate(() => [...document.querySelectorAll('.dia')].every((d) => !d.querySelector('.parada') || d.querySelector('.destaque-dia img, .destaque-dia svg'))));
  ver('P04 aviso de domingo (Tristán Narvaja)', /Encaixe este num domingo/.test(await t(pg, 'main')) && (await n(pg, '.dia-chip .dia-certo-ico')) === 1);
  // Meus roteiros: salvar, tirar com Desfazer, abrir um salvo, apagar
  await pg.click('#btn-salvar');
  ver('P04 salvar em Meus roteiros', (await pg.getAttribute('#btn-salvar', 'aria-pressed')) === 'true' && /Meus roteiros \(1\)/.test(await t(pg, '#meus-roteiros summary')) && (await foco(pg)) === 'btn-salvar');
  await pg.click('[data-dias="1"]');
  ver('P04 escolha mudou: Salvar volta', (await pg.getAttribute('#btn-salvar', 'aria-pressed')) === 'false');
  await pg.click('#meus-roteiros summary');
  await pg.click('[data-abrir-salvo="0"]');
  ver('P04 abrir roteiro salvo', /4 dias/.test(await t(pg, '#dias-out')) && /aberto agora/.test(await t(pg, '#meus-roteiros')));
  await pg.click('[data-apagar-salvo="0"]');
  ver('P04 toque curto na lixeira não apaga e oferece Apagar agora', (await n(pg, '[data-abrir-salvo]')) === 1 && /segure a lixeira/.test(await t(pg, '#toast-txt')) && await pg.evaluate(() => document.activeElement.id === 'toast-desfazer' && document.activeElement.textContent === 'Apagar agora'));
  await pg.keyboard.press('Escape');
  ver('P04 Esc no aviso devolve o foco à lixeira', await pg.evaluate(() => document.activeElement.dataset.apagarSalvo === '0'));
  await pg.evaluate(() => { window.__vib = []; navigator.vibrate = (x) => { window.__vib.push(x); return true; }; });
  { const bx = await pg.locator('[data-apagar-salvo="0"]').boundingBox(); await pg.mouse.move(bx.x + 22, bx.y + 22); await pg.mouse.down(); await pg.waitForTimeout(800); await pg.mouse.up(); }
  ver('P04 segurar a lixeira apaga e vibra', (await pg.evaluate(() => window.__vib.join(','))) === '30');
  ver('P04 apagar com Desfazer', (await n(pg, '#meus-roteiros')) === 0 && await pg.evaluate(() => document.getElementById('toast').classList.contains('on') && !document.getElementById('toast-desfazer').hidden));
  await pg.click('#toast-desfazer');
  ver('P04 Desfazer devolve o salvo', (await n(pg, '[data-abrir-salvo]')) === 1);
  const antes = parseInt(await t(pg, '.resumo div:nth-child(1) dd'));
  await pg.click('[data-dias="1"]');
  ver('P04 + dia', /5 dias/.test(await t(pg, '#dias-out')) && (await foco(pg)) === '1');
  ver('P04 mais dias, mais ou iguais paradas', parseInt(await t(pg, '.resumo div:nth-child(1) dd')) >= antes);
  await pg.click('.chip[data-cidade="Punta del Este"]');
  ver('P04 tirar cidade refaz', parseInt(await t(pg, '.resumo div:nth-child(1) dd')) !== antes && (await foco(pg)) === 'chip');
  await pg.click('.chip[data-cidade="Montevidéu"]');
  ver('P04 sem cidade: estado vazio', (await n(pg, '.vazio')) === 1 && /Escolha por onde andar/.test(await t(pg, '.vazio')));
  await pg.click('#btn-mais-cidade');
  ver('P04 + Cidade abre a lista e Esc fecha com foco', (await n(pg, '#menu-cidades [data-cidade]')) >= 5 && await pg.evaluate(() => document.activeElement.matches('#menu-cidades button')));
  await pg.keyboard.press('Escape');
  ver('P04 Esc fecha + Cidade', (await n(pg, '#menu-cidades')) === 0 && (await foco(pg)) === 'btn-mais-cidade');
  await pg.click('#btn-mais-cidade');
  await pg.click('#menu-cidades .chip[data-cidade="Montevidéu"]');
  ver('P04 somar cidade pela lista', (await n(pg, '.chips-faixa [data-cidade="Montevidéu"]')) === 1 && (await n(pg, '#menu-cidades')) === 0);
  ver('P04 escolhas só com as cidades marcadas', (await n(pg, '.chips-faixa .chip')) === 1);
  // abrir parada, Esc, tirar, desfazer
  const primeiro = await pg.getAttribute('.parada-abre >> nth=0', 'data-abrir');
  await pg.click('.parada-abre >> nth=0');
  ver('P04 abre parada', (await pg.getAttribute('.parada-abre >> nth=0', 'aria-expanded')) === 'true' && await pg.isVisible('.parada-mais >> nth=0'));
  await pg.keyboard.press('Escape');
  ver('P04 Esc fecha parada com foco', (await pg.getAttribute('.parada-abre >> nth=0', 'aria-expanded')) === 'false' && (await foco(pg)) === primeiro);
  await pg.click('.parada-abre >> nth=0');
  await pg.click('.parada-mais:not([hidden]) [data-tirar]');
  ver('P04 tirar do roteiro', !(await pg.evaluate((nm) => [...document.querySelectorAll('.parada-abre')].some((x) => x.dataset.abrir === nm), primeiro)) && await pg.evaluate(() => document.getElementById('toast').classList.contains('on')));
  await pg.click('#toast-desfazer');
  ver('P04 Desfazer devolve a parada e o foco', (await foco(pg)) === primeiro);
  // Do meu jeito
  await pg.click('[data-modo="meu"]');
  ver('P04 Do meu jeito', (await pg.getAttribute('[data-modo="meu"]', 'aria-pressed')) === 'true' && (await n(pg, '.chip[data-limite]')) === 4);
  ver('P04 Do meu jeito só usa os Quero ir', parseInt(await t(pg, '.resumo div:nth-child(1) dd')) <= 7);
  await pg.click('#btn-marcas'); await pg.click('#btn-marcas'); // aparelho -> nenhuma
  ver('P04 sem Quero ir: aviso e automático', /Nenhum lugar marcado/.test(await t(pg, '.controles')) || /Nenhum lugar marcado/.test(await t(pg, 'main')));
  ver('P04 nada gravado no localStorage', await pg.evaluate(() => localStorage.length === 0));
  ver('P04 sem erros (celular A)', pg.erros.length === 0);
  await pg.close();

  // A no PC grande: régua de dias
  pg = await nova(1440, 'P04_roteiro-cartografico/prototipo.html?opcao=a');
  ver('P04-A PC: dias em destaque no topo da lateral', await pg.evaluate(() => { const p = document.querySelector('.lateral > .passo-grande'); return p && p === document.querySelector('.lateral').firstElementChild && parseFloat(getComputedStyle(p.querySelector('output strong')).fontSize) >= 24 && document.querySelectorAll('[data-dias="1"]').length === 1; }));
  await pg.click('.passo-grande [data-dias="1"]');
  ver('P04-A PC: + dia no passo grande', /^5 dias$/.test((await t(pg, '#dias-out')).trim()) && await pg.evaluate(() => document.activeElement.dataset.dias === '1'));
  await pg.click('.passo-grande [data-dias="-1"]');
  ver('P04-A régua lateral no PC', await pg.evaluate(() => getComputedStyle(document.querySelector('.dias-nav ul')).flexDirection === 'column'));
  await pg.click('.dia-chip[data-dia="2"]'); await pg.waitForTimeout(700);
  ver('P04-A régua leva ao Dia 3', await pg.evaluate(() => { const r = document.getElementById('dia-2').getBoundingClientRect(); return r.top < 300 && document.activeElement.id === 'dia-2-t'; }));
  ver('P04-A régua marca o dia', (await pg.getAttribute('.dia-chip[data-dia="2"]', 'aria-current')) === 'true');
  ver('P04-A sem erros', pg.erros.length === 0);
  await pg.close();

  // B: em viagem
  for (const w of [390, 1440]) {
    pg = await nova(w, 'P04_roteiro-cartografico/prototipo.html?opcao=b');
    const total = await n(pg, '.segmentos i');
    const p1 = await t(pg, '#prox-nome');
    await pg.click('[data-cheguei]');
    ver(`P04-B ${w} Cheguei avança`, (await t(pg, '#prox-nome')) !== p1 && /1 de/.test(await t(pg, '.hoje-topo span')) && (await foco(pg)) !== '');
    ver(`P04-B ${w} feita aparece com Já fui`, /Já fui em/.test(await t(pg, '.lista-b li.feita')));
    await pg.click('#toast-desfazer');
    ver(`P04-B ${w} Desfazer volta`, (await t(pg, '#prox-nome')) === p1 && /0 de/.test(await t(pg, '.hoje-topo span')));
    for (let i = 0; i < total; i++) await pg.click('[data-cheguei]');
    ver(`P04-B ${w} dia completo`, (await n(pg, '.dia-feito')) === 1);
    await pg.click('.dia-feito .btn-sec');
    ver(`P04-B ${w} vai ao Dia 2`, /Dia 2/.test(await t(pg, '#hoje-t')) && (await foco(pg)) === '1');
    ver(`P04-B ${w} sem erros`, pg.erros.length === 0);
    await pg.close();
  }

  // C: mapa junto
  for (const w of [390, 1440]) {
    pg = await nova(w, 'P04_roteiro-cartografico/prototipo.html?opcao=c');
    const vis = w < 960 ? '.mapa-celular' : '.mapa-pc';
    ver(`P04-C ${w} um mapa só visível`, await pg.evaluate(() => [...document.querySelectorAll('.mapa-c')].filter((m) => getComputedStyle(m).display !== 'none').length === 1));
    const pino = pg.locator(`${vis} [data-pino] >> nth=2`);
    const nome = await pino.getAttribute('data-pino');
    await pino.click(); await pg.waitForTimeout(500);
    ver(`P04-C ${w} pino seleciona e foca a parada`, (await foco(pg)) === nome && await pg.evaluate((nm) => [...document.querySelectorAll('.coluna-c .parada.selecionada')].some((x) => x.dataset.parada === nm), nome));
    await pg.focus(`${vis} [data-pino] >> nth=0`); await pg.keyboard.press('Enter'); await pg.waitForTimeout(400);
    ver(`P04-C ${w} Enter no pino`, (await foco(pg)) === await pg.getAttribute(`${vis} [data-pino] >> nth=0`, 'data-pino'));
    await pg.click('.dia-chip[data-dia="1"]');
    ver(`P04-C ${w} troca de dia`, /Dia 2/.test(await t(pg, '.dia h2')) && (await foco(pg)) === '1');
    ver(`P04-C ${w} sem erros`, pg.erros.length === 0);
    await pg.close();
  }
  // RS nas 3
  for (const op of ['a', 'b', 'c']) {
    pg = await nova(390, `P04_roteiro-cartografico/prototipo.html?opcao=${op}&pais=rs`);
    ver(`P04-${op} RS monta`, (await n(pg, '.resumo')) === 1 && /Metropolitana e Vales/.test(await t(pg, 'main')) && pg.erros.length === 0);
    await pg.close();
  }

  // ================= P03 =================
  pg = await nova(390, 'P03_album-passaporte/prototipo.html?opcao=a');
  const totalTxt = await t(pg, '.selo-ouro');
  ver('P03-A capa com contagem real', /8\s*de 63/.test(totalTxt.replace(/\s+/g, ' ')));
  ver('P03-A capa: mapa se pinta com a bandeira', (await n(pg, '.passaporte .mapa-album')) === 1 && (await n(pg, '.mapa-nivel.enche')) === 1 && /13%/.test(await t(pg, '.capa-pct')));
  ver('P03-A capa: alfinete por página', (await n(pg, '.pino')) >= 5);
  ver('P03-A leque com os 5 últimos postais na capa', (await n(pg, '.grade-a > .leque-a [data-postal-ir]')) === 5);
  const postal = await pg.getAttribute('[data-postal-ir] >> nth=4', 'data-postal-ir');
  await pg.click('[data-postal-ir] >> nth=4'); await pg.waitForTimeout(400);
  ver('P03-A postal abre a página e realça a figurinha', (await foco(pg)) === 'pag-t' && await pg.evaluate((nm) => { const li = document.querySelector('.figurinha.realce'); return li && li.querySelector(`[data-fui="${CSS.escape(nm)}"], [data-nome="${CSS.escape(nm)}"]`) !== null; }, postal));
  ver('P03-A vaga não aceita foto própria', (await n(pg, '.figurinha.vaga [data-foto]')) === 0);
  const fotoAlvo = await pg.getAttribute('.figurinha.colada [data-foto] >> nth=0', 'data-foto');
  await pg.click('.figurinha.colada [data-foto] >> nth=0');
  await pg.setInputFiles('#arquivo-foto', require('path').resolve(__dirname, '../../../../../img/guia') + '/aldeia-imigrante.jpg');
  await pg.waitForTimeout(400);
  ver('P03-A foto própria entra na figurinha', await pg.evaluate((nm) => { const b = document.querySelector(`[data-foto-tirar="${CSS.escape(nm)}"]`); return b && document.activeElement === b && b.closest('.figurinha').querySelector('.fig-arte img').src.startsWith('blob:'); }, fotoAlvo) && /Fica só neste aparelho/.test(await t(pg, '#toast-txt')));
  ver('P03-A foto própria não vai ao localStorage', await pg.evaluate(() => localStorage.length === 0));
  await pg.click(`[data-foto-tirar="${fotoAlvo}"]`);
  ver('P03-A voltar à foto do guia', await pg.evaluate((nm) => { const b = document.querySelector(`[data-foto="${CSS.escape(nm)}"]`); return b && document.activeElement === b && !b.closest('.figurinha').querySelector('.fig-arte img').src.startsWith('blob:'); }, fotoAlvo));
  await pg.click('#toast-desfazer');
  ver('P03-A Desfazer devolve a sua foto', (await n(pg, `[data-foto-tirar="${fotoAlvo}"]`)) === 1);
  await pg.click('[data-capa]');
  await pg.click('.pino[data-pino="1"]');
  ver('P03-A alfinete abre a página', /Punta del Este/.test(await t(pg, '#pag-t')) && (await n(pg, '.pagina-album.vira-frente')) === 1);
  ver('P03-A colada: foto, faixa e holográfico', (await n(pg, '.figurinha.colada .fig-arte img')) >= 1 && (await n(pg, '.figurinha.colada .fig-faixa')) >= 1 && (await n(pg, '.figurinha.especial')) >= 1);
  // folhear deslizando: 120 px para a esquerda vai à próxima
  await pg.evaluate(() => { const pg = document.querySelector('[data-swipe]'); const r = pg.getBoundingClientRect(); const o = { bubbles: true, pointerType: 'touch', pointerId: 7, isPrimary: true }; pg.dispatchEvent(new PointerEvent('pointerdown', { ...o, clientX: r.left + 250, clientY: r.top + 200 })); for (let x = 240; x >= 110; x -= 10) document.dispatchEvent(new PointerEvent('pointermove', { ...o, clientX: r.left + x, clientY: r.top + 205 })); document.dispatchEvent(new PointerEvent('pointerup', { ...o, clientX: r.left + 110, clientY: r.top + 205 })); });
  ver('P03-A deslizar vira para a próxima', /Arredores de Punta/.test(await t(pg, '#pag-t')) && (await n(pg, '.pagina-album.vira-frente')) === 1);
  await pg.evaluate(() => { const pg = document.querySelector('[data-swipe]'); const r = pg.getBoundingClientRect(); const o = { bubbles: true, pointerType: 'touch', pointerId: 8, isPrimary: true }; pg.dispatchEvent(new PointerEvent('pointerdown', { ...o, clientX: r.left + 40, clientY: r.top + 200 })); for (let x = 50; x <= 80; x += 10) document.dispatchEvent(new PointerEvent('pointermove', { ...o, clientX: r.left + x, clientY: r.top + 200 })); document.dispatchEvent(new PointerEvent('pointerup', { ...o, clientX: r.left + 80, clientY: r.top + 200 })); });
  ver('P03-A arrasto curto não vira', /Arredores de Punta/.test(await t(pg, '#pag-t')));
  await pg.click('[data-capa]');
  await pg.click('.indice [data-pagina="0"]');
  ver('P03-A abre página com foco no título', (await foco(pg)) === 'pag-t' && /Montevidéu/.test(await t(pg, '#pag-t')));
  await pg.keyboard.press('Escape');
  ver('P03-A Esc volta à capa com foco', (await foco(pg)) === '0' && (await n(pg, '.passaporte')) === 1);
  await pg.click('.indice [data-pagina="0"]');
  const vaga = pg.locator('.figurinha.vaga [data-fui] >> nth=0');
  ver('P03-A vaga: só contorno em cinza, sem foto', (await n(pg, '.figurinha.vaga img')) === 0 && (await n(pg, '.figurinha.vaga .fig-silhueta svg')) >= 1);
  const nomeV = await vaga.getAttribute('data-fui');
  const antesB = await t(pg, '.barra:nth-child(3) .barra-num');
  await vaga.click();
  const carV = `.pagina-album [data-segurar="tirar"][data-nome="${nomeV}"]`;
  ver('P03-A Já fui cola com carimbo (o carimbo vira o botão, sem Já fui cheio)', (await n(pg, `.pagina-album [data-fui="${nomeV}"]`)) === 0 && (await pg.getAttribute(carV, 'aria-pressed')) === 'true' && (await n(pg, '.carimbo.batendo')) === 1 && (await n(pg, '.figurinha.nova')) === 1 && (await foco(pg)) === nomeV);
  ver('P03-A dica de segurar o carimbo aparece após colar', /segure o carimbo/.test(await t(pg, '.figurinha.nova .dica-carimbo')));
  ver('P03-A carimbo com alvo de 44px', await pg.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.width >= 44 && r.height >= 44; }, carV));
  ver('P03-A carimbo na cor do território', await pg.evaluate(() => { const c = getComputedStyle(document.querySelector('.carimbo')).color; const s = document.createElement('i'); s.style.color = 'var(--territorio)'; document.body.append(s); const v = getComputedStyle(s).color; s.remove(); return c === v && parseFloat(getComputedStyle(document.querySelector('.carimbo strong')).fontSize) >= 15; }));
  ver('P03-A contagem sobe', (await t(pg, '.barra:nth-child(3) .barra-num')) !== antesB);
  await pg.click('#toast-desfazer');
  ver('P03-A Desfazer descola e foca', (await pg.getAttribute(`[data-fui="${nomeV}"]`, 'aria-pressed')) === 'false' && (await foco(pg)) === nomeV);
  // Segurar o carimbo: toque curto só ensina; Enter curto oferece "Tirar do álbum"; segurar 600 ms tira e vibra
  await pg.click(`.pagina-album [data-fui="${nomeV}"]`); await pg.waitForTimeout(800);
  await pg.click(carV);
  ver('P03-A toque curto no carimbo não tira e oferece Tirar do álbum', (await n(pg, carV)) === 1 && /segure o carimbo/.test(await t(pg, '#toast-txt')) && await pg.evaluate(() => document.activeElement.id === 'toast-desfazer' && document.activeElement.textContent === 'Tirar do álbum'));
  await pg.keyboard.press('Escape');
  ver('P03-A Esc no aviso devolve o foco ao carimbo', await pg.evaluate((s) => document.activeElement === document.querySelector(s), carV));
  await pg.keyboard.press('Enter');
  await pg.keyboard.press('Enter');
  ver('P03-A leitor de tela: Tirar do álbum tira e oferece Desfazer', (await n(pg, carV)) === 0 && /saiu do álbum/.test(await t(pg, '#toast-txt')) && (await t(pg, '#toast-desfazer')) === 'Desfazer' && (await foco(pg)) === nomeV);
  await pg.click('#toast-desfazer');
  ver('P03-A Desfazer recoloca o carimbo', (await n(pg, carV)) === 1);
  await pg.waitForTimeout(450);
  await pg.evaluate(() => { window.__vib = []; navigator.vibrate = (x) => { window.__vib.push(x); return true; }; });
  const bx = await pg.locator(carV).boundingBox();
  await pg.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await pg.mouse.down(); await pg.waitForTimeout(250); await pg.mouse.up();
  ver('P03-A segurar curto cancela', (await n(pg, carV)) === 1);
  await pg.waitForTimeout(450);
  await pg.mouse.down(); await pg.waitForTimeout(260);
  ver('P03-A carimbo enche enquanto segura', await pg.evaluate((s) => document.querySelector(s).classList.contains('segurando') && new DOMMatrix(getComputedStyle(document.querySelector(s + ' .segurar-fundo')).transform).a > 0.05, carV));
  await pg.waitForTimeout(500); await pg.mouse.up();
  ver('P03-A segurar 600 ms tira do álbum e vibra', (await n(pg, carV)) === 0 && (await pg.evaluate(() => window.__vib.join(','))) === '30' && /saiu do álbum/.test(await t(pg, '#toast-txt')));
  ver('P03-A dica some depois de aprender', (await n(pg, '.dica-carimbo')) === 0);
  await pg.click('#toast-desfazer');
  // fechar o Turista de Montevidéu
  const obrigVagas = await pg.evaluate(() => [...document.querySelectorAll('.figurinha.vaga')].filter((li) => /Obrigatório/.test(li.textContent)).map((li) => li.querySelector('[data-fui]').dataset.fui));
  for (const nm of obrigVagas) await pg.click(`.pagina-album [data-fui="${nm}"]`);
  ver('P03-A confete ao completar a página', (await n(pg, '.confete i')) === 40);
  ver('P03-A página completa: selo Turista', (await n(pg, '.selo-pagina')) >= 1 && /Turista/.test(await t(pg, '.selo-pagina')) && /Página completa/.test(await t(pg, '#toast-txt')));
  ver('P03-A selo com frase local', (await pg.evaluate(() => document.querySelector('.selo-pagina').textContent)).match(/Bárbaro|Pa!|Bien|De más/) !== null);
  ver('P03 nada gravado no localStorage', await pg.evaluate(() => localStorage.length === 0));
  await pg.click('[data-capa]');
  await pg.click('[data-nivel="viajante"]');
  ver('P03 nível Viajante', (await pg.getAttribute('[data-nivel="viajante"]', 'aria-pressed')) === 'true' && /Viajante/.test(await t(pg, '.barras .barra-rot')) && (await foco(pg)) === 'nivel-tab');
  ver('P03 nada compartilhado antes do toque', (await pg.evaluate(() => window.__compart)) === null);
  await pg.click('#btn-compartilhar'); await pg.waitForTimeout(1200);
  ver('P03 compartilhar abre a escolha do destino', await pg.evaluate(() => document.getElementById('dlg-compartilhar').open) && (await n(pg, '#comp-destinos input[name=formato]')) === 5 && await pg.evaluate(() => document.activeElement.value === 'stories'));
  ver('P03 Stories em 1080x1920', await pg.evaluate(() => { const c = document.querySelector('#comp-previa canvas'); return c && c.width === 1080 && c.height === 1920; }));
  ver('P03 nada compartilhado só de abrir', (await pg.evaluate(() => window.__compart)) === null);
  await pg.keyboard.press('Escape');
  ver('P03 Esc fecha e devolve o foco', await pg.evaluate(() => !document.getElementById('dlg-compartilhar').open && document.activeElement.id === 'btn-compartilhar'));
  await pg.click('#btn-compartilhar'); await pg.waitForTimeout(600);
  await pg.click('label.destino:has(input[value=x])'); await pg.waitForTimeout(1200);
  ver('P03 X em 1600x900', await pg.evaluate(() => { const c = document.querySelector('#comp-previa canvas'); return c.width === 1600 && c.height === 900; }));
  await pg.click('label.destino:has(input[value=insta])'); await pg.waitForTimeout(1200);
  ver('P03 compartilhar começa no destino inteiro e no nível da tela', (await pg.inputValue('#comp-recorte')) === '-1' && (await pg.inputValue('#comp-nivel')) === 'viajante' && /Uruguai, Viajante, \d+%/.test(await pg.getAttribute('#comp-previa canvas', 'aria-label')));
  await pg.selectOption('#comp-recorte', '0'); await pg.selectOption('#comp-nivel', 'turista'); await pg.waitForTimeout(1200);
  ver('P03 compartilhar Montevidéu · Turista com a % da página', await pg.evaluate(() => /Montevidéu, Turista, 100%/.test(document.querySelector('#comp-previa canvas').getAttribute('aria-label'))));
  ver('P03 post do Instagram em 1080x1350', await pg.evaluate(() => { const c = document.querySelector('#comp-previa canvas'); return c.width === 1080 && c.height === 1350; }));
  await pg.click('#btn-comp-enviar'); await pg.waitForTimeout(800);
  ver('P03 compartilhar manda o PNG do formato', /^viajador-album-uy-montevideu-turista-insta\.png:image\/png:\d{5,}$/.test(await pg.evaluate(() => window.__compart || '')) && await pg.evaluate(() => !document.getElementById('dlg-compartilhar').open));
  await pg.click('#btn-marcas'); await pg.click('#btn-marcas'); // aparelho -> vazio
  ver('P03 estado vazio acolhedor', /O álbum começa no primeiro Já fui/.test(await t(pg, 'main')) && (await n(pg, '#btn-compartilhar')) === 0);
  await pg.click('.vazio [data-pagina="0"]');
  ver('P03 vazio leva à 1ª página', (await foco(pg)) === 'pag-t');
  await pg.click('#btn-marcas'); // completo
  await pg.click('.indice [data-pagina="1"]').catch(() => {});
  ver('P03 completo: 3 selos na página', (await n(pg, '.selo-pagina')) === 3 || (await pg.click('[data-capa]').then(() => pg.click('.indice [data-pagina="1"]')).then(() => n(pg, '.selo-pagina'))) === 3);
  ver('P03-A sem erros', pg.erros.length === 0);
  await pg.close();

  pg = await nova(1440, 'P03_album-passaporte/prototipo.html?opcao=a');
  ver('P03-A PC: passaporte aberto em duas páginas, sem capa', (await n(pg, '.passaporte')) === 0 && (await n(pg, '.livro .folha-esq .indice')) === 1 && (await n(pg, '.livro .folha-dir .pagina-album')) === 1);
  ver('P03-A PC: páginas lado a lado', await pg.evaluate(() => { const a = document.querySelector('.folha-esq').getBoundingClientRect(), b = document.querySelector('.folha-dir').getBoundingClientRect(); return Math.abs(a.top - b.top) < 2 && b.left >= a.right - 1; }));
  await pg.evaluate(() => document.activeElement && document.activeElement.blur());
  await pg.keyboard.press('ArrowRight');
  ver('P03-A PC: seta folheia', /Punta del Este/.test(await t(pg, '#pag-t')) && (await foco(pg)) === 'pag-t');
  // download quando não dá para compartilhar arquivo
  await pg.evaluate(() => { navigator.canShare = () => false; });
  await pg.click('#btn-compartilhar'); await pg.waitForTimeout(600);
  await pg.click('label.destino:has(input[value=whatsapp])'); await pg.waitForTimeout(1200);
  const [baixado] = await Promise.all([pg.waitForEvent('download', { timeout: 6000 }).catch(() => null), pg.click('#btn-comp-enviar')]);
  ver('P03-A PC: sem Web Share, baixa o PNG', baixado && baixado.suggestedFilename() === 'viajador-album-uy-turista-whatsapp.png' && /Imagem do álbum salva/.test(await t(pg, '#toast-txt')));
  ver('P03-A PC: leque na folha esquerda, dentro da página', await pg.evaluate(() => { const f = document.querySelector('.folha-esq').getBoundingClientRect(); return [...document.querySelectorAll('.folha-esq .leque-a [data-postal-ir]')].length === 5 && [...document.querySelectorAll('.folha-esq [data-postal-ir]')].every((b) => { const r = b.getBoundingClientRect(); return r.left >= f.left - 4 && r.right <= f.right + 4; }); }));
  await pg.click('.indice [data-pagina="2"]');
  ver('P03-A PC: índice troca a página e mantém o foco', (await foco(pg)) === '2' && /Arredores de Punta/.test(await t(pg, '#pag-t')));
  await pg.close();

  pg = await nova(390, 'P03_album-passaporte/prototipo.html?opcao=b');
  await pg.click('.capa[data-pagina="1"]');
  ver('P03-B capa escolhe o álbum', (await pg.getAttribute('.capa[data-pagina="1"]', 'aria-pressed')) === 'true' && /Punta del Este/.test(await t(pg, '#pag-t')) && (await foco(pg)) === '1');
  await pg.keyboard.press('ArrowRight');
  ver('P03-B seta anda na estante', (await foco(pg)) === '2');
  ver('P03-B capa completa colorida', await pg.evaluate(() => getComputedStyle(document.querySelector('.capa[data-pagina="1"] .capa-foto')).getPropertyValue('--cinza').trim() === '0.00'));
  ver('P03-B sem erros', pg.erros.length === 0);
  await pg.close();

  pg = await nova(390, 'P03_album-passaporte/prototipo.html?opcao=c');
  await pg.click('#btn-leque');
  ver('P03-C abre o leque', await pg.evaluate(() => document.querySelector('.leque').classList.contains('aberto')));
  await pg.click('[data-postal] >> nth=-1');
  ver('P03-C escolhe postal', (await pg.getAttribute('[data-postal] >> nth=-1', 'aria-pressed')) === 'true');
  await pg.click('.city-tab[data-pagina="3"]');
  ver('P03-C aba troca a página', /Piriápolis/.test(await t(pg, '#pag-t')) && (await foco(pg)) === '3');
  ver('P03-C sem erros', pg.erros.length === 0);
  await pg.close();
  // GPS simulado: só sugere; marcar continua à mão
  pg = await nova(390, 'P03_album-passaporte/prototipo.html?opcao=a&gps=simulado');
  ver('P03 GPS sugere lugar perto', (await n(pg, '.perto')) === 1 && /Você está perto de/.test(await t(pg, '.perto')) && (await pg.getAttribute('#btn-gps', 'aria-pressed')) === 'true');
  const perto = await pg.getAttribute('.perto [data-fui]', 'data-fui');
  ver('P03 GPS não marca sozinho', (await pg.evaluate(() => Object.keys(window).length)) > 0 && (await pg.getAttribute('.perto [data-fui]', 'aria-pressed')) === 'false');
  await pg.click('.perto [data-pagina]');
  ver('P03 GPS: figurinha destacada na página', (await n(pg, '.figurinha.perto-aqui')) === 1 && /Perto de você/.test(await t(pg, '.figurinha.perto-aqui')));
  await pg.click('.perto [data-fui]');
  ver('P03 GPS: Colar marca e foca a figurinha', (await pg.getAttribute(`.pagina-album [data-segurar][data-nome="${perto}"]`, 'aria-pressed')) === 'true' && (await foco(pg)) === perto);
  if (await n(pg, '.perto')) { await pg.click('.perto [data-dispensar]'); }
  ver('P03 GPS: Agora não dispensa', (await n(pg, '.perto')) === 0 || !(await t(pg, '.perto')).includes(perto));
  ver('P03 GPS sem erros', pg.erros.length === 0);
  await pg.close();
  for (const op of ['a', 'b', 'c']) {
    pg = await nova(390, `P03_album-passaporte/prototipo.html?opcao=${op}&pais=rs`);
    ver(`P03-${op} RS: 8 páginas e 146 lugares`, /146/.test(await t(pg, 'main')) && pg.erros.length === 0);
    await pg.close();
  }
  console.log('OK', ok, 'de', ok + falhas.length, falhas);
  await b.close();
})();
