const { chromium } = require('playwright');
const U='http://127.0.0.1:5512/docs/design/atlas-vivo/P09_microinteracoes/prototipo.html?';
let ok=0, falha=0; const t=(c,m)=>{ if(c) ok++; else { falha++; console.log('FALHA', m); } };
(async()=>{ const b=await chromium.launch();
for (const op of ['a','b','c']) for (const pais of ['uy','rs']) for (const mov of ['normal','reduzido']) {
  const tag=`${op}/${pais}/${mov}`;
  const pg=await b.newPage({viewport:{width:390,height:844}}); const erros=[];
  await pg.addInitScript(()=>{ window.__vib=0; navigator.vibrate=()=>{ window.__vib++; return true; }; });
  pg.on('pageerror',e=>erros.push(e.message));
  await pg.goto(U+`opcao=${op}&pais=${pais}&movimento=${mov}`); await pg.waitForTimeout(300);
  const ls0=await pg.evaluate(()=>localStorage.length);
  if (op==='a') { t(await pg.locator('.dica-carimbo').count()===1 && await pg.locator('.lugar:has(.carimbo-fui) .dica-carimbo').count()===1, tag+' dica no cartão carimbado'); } else t(await pg.locator('.dica-carimbo').count()===0, tag+' B/C sem dica no cartão');
  // Quero ir: liga, conta no roteiro, sem duplicar com clique duplo rápido
  const q=pg.locator('[data-quero]').nth(3);
  const nome=await q.getAttribute('data-quero');
  const n0=await pg.locator('.roteiro-lista li').count();
  await q.click(); await pg.locator(`[data-quero="${nome}"]`).click(); await pg.locator(`[data-quero="${nome}"]`).click();
  t(await pg.locator('.roteiro-lista li').count()===n0+1, tag+' quero 3 cliques = ligado 1x');
  t(await pg.locator(`[data-quero="${nome}"]`).getAttribute('aria-pressed')==='true', tag+' aria-pressed quero');
  t(await pg.evaluate(()=>document.activeElement.dataset.quero)===nome, tag+' foco fica no Quero ir');
  // Já fui
  const f=pg.locator('[data-fui]').first(); const nf=await f.getAttribute('data-fui');
  await f.scrollIntoViewIfNeeded(); const fb=await f.boundingBox(); const fx=fb.x+fb.width/2, fy=fb.y+fb.height/2;
  await pg.mouse.click(fx,fy);
  const sel=`[data-segurar="tirar"][data-nome="${nf}"]`;
  t(await pg.evaluate(s=>document.activeElement===document.querySelector(s), sel), tag+' foco no Já fui');
  await pg.mouse.click(fx,fy);
  t(await pg.locator(sel).count()===1, tag+' já fui sem duplicar');
  t(await pg.evaluate(()=>!document.getElementById('dlg-mapa').open), tag+' 2º toque não abre o mapa');
  if (op==='a') { t(await pg.locator(`.lugar[data-lugar="${nf}"] .acao.fui`).count()===0, tag+' A sem botão Já fui cheio'); t(await pg.locator(`.lugar[data-lugar="${nf}"] button.carimbo-fui`).count()===1, tag+' A carimbo é o botão'); t(await pg.locator(`.lugar[data-lugar="${nf}"] .dica-carimbo`).count()===1 && await pg.locator('.dica-carimbo').count()===1, tag+' dica foi para o cartão novo'); t(/segure o carimbo/.test(await pg.locator('#toast-txt').textContent()), tag+' aviso ensina a tirar'); t(await pg.locator(sel).getAttribute('title')==='Segure para tirar do álbum', tag+' legenda no PC'); const r=await pg.locator(sel).boundingBox(); t(r.width>=44&&r.height>=44, tag+' carimbo 44px'); }
  t((await pg.locator('#toast-txt').textContent()).includes('colado'), tag+' toast colado');
  t(await pg.evaluate(()=>!/^Segure/.test(document.getElementById('toast-txt').textContent)), tag+' toque duplo sem dica');
  if (op==='a') t(await pg.locator(`.lugar[data-lugar="${nf}"] .carimbo-fui`).count()===1, tag+' carimbo');
  // Clique simples no Já fui marcado só mostra a dica
  await pg.waitForTimeout(750);
  await pg.locator(sel).click();
  t(await pg.locator(sel).count()===1, tag+' clique não tira');
  t(/segure/i.test(await pg.locator('#toast-txt').textContent()), tag+' dica de segurar');
  t(await pg.evaluate(()=>document.activeElement.id==='toast-desfazer' && document.activeElement.textContent==='Tirar do álbum'), tag+' toque leva ao botão Tirar do álbum');
  await pg.keyboard.press('Escape');
  t(await pg.evaluate(s=>document.activeElement===document.querySelector(s) && !document.getElementById('toast').classList.contains('on'), sel), tag+' Esc no aviso devolve o foco');
  // Segurar curto (300ms) cancela
  const bx=await pg.locator(sel).boundingBox();
  await pg.mouse.move(bx.x+bx.width/2, bx.y+bx.height/2); await pg.mouse.down(); await pg.waitForTimeout(300); await pg.mouse.up();
  t(await pg.locator(sel).count()===1, tag+' segurar curto cancela');
  t(await pg.locator('.segurando').count()===0, tag+' sem resto de segurando');
  // Segurar e sair do botão cancela
  await pg.mouse.down(); await pg.waitForTimeout(200); await pg.mouse.move(5,5); await pg.waitForTimeout(900); await pg.mouse.up();
  t(await pg.locator(sel).count()===1, tag+' sair do botão cancela');
  // Segurar 1s tira
  await pg.mouse.move(bx.x+bx.width/2, bx.y+bx.height/2); await pg.mouse.down(); await pg.waitForTimeout(700); await pg.mouse.up();
  t(await pg.evaluate(()=>window.__vib||0)===1, tag+' vibrou 1 vez');
  t(await pg.locator(sel).count()===0 && await pg.locator(`[data-fui="${nf}"]`).count()===1, tag+' segurar tira do álbum');
  if (op==='a') t(await pg.locator('.dica-carimbo').count()===0, tag+' dica some depois de aprender');
  t(await pg.evaluate(n=>document.activeElement.dataset.fui===n, nf), tag+' foco volta ao Já fui vazio');
  await pg.click('#toast-desfazer');
  t(await pg.locator(sel).count()===1, tag+' desfazer devolve');
  t(await pg.evaluate(s=>document.activeElement===document.querySelector(s), sel), tag+' foco após desfazer');
  await pg.click('#btn-salvar');
  t(await pg.locator('#btn-salvar').getAttribute('aria-pressed')==='true' && /Salvo/.test(await pg.locator('#btn-salvar').innerText()), tag+' salvar roteiro');
  t(await pg.locator('#btn-salvar.recem-salvo .check-traco').count()===1, tag+' check desenhado ao salvar');
  t(await pg.evaluate(()=>document.activeElement.id)==='btn-salvar', tag+' foco no salvar');
  if (mov==='normal') t(await pg.evaluate(()=>getComputedStyle(document.querySelector('#btn-salvar .check-traco')).animationName)==='tracar', tag+' anima o traço');
  // Leitor de tela/teclado: toque curto no Limpar oferece "Limpar agora"
  await pg.waitForTimeout(450); await pg.locator('[data-segurar="limpar"]').focus(); await pg.keyboard.press('Enter');
  t(await pg.evaluate(()=>document.activeElement.textContent==='Limpar agora'), tag+' Enter curto oferece Limpar agora');
  if(!await pg.evaluate(()=>document.activeElement.textContent==='Limpar agora')) console.log(await pg.evaluate(()=>[document.activeElement.outerHTML.slice(0,100),document.getElementById('toast-txt').textContent]));
  await pg.keyboard.press('Enter');
  t(await pg.locator('.roteiro-lista li').count()===0 && /Roteiro limpo/.test(await pg.locator('#toast-txt').textContent()), tag+' Limpar agora limpa');
  await pg.click('#toast-desfazer');
  t(await pg.locator('.roteiro-lista li').count()>0, tag+' desfazer depois do Limpar agora');
  // Teclado: segurar Espaço no Limpar
  await pg.locator('[data-segurar="limpar"]').focus();
  await pg.keyboard.down(' '); await pg.waitForTimeout(1000); await pg.keyboard.up(' ');
  t(await pg.locator('.roteiro-lista li').count()===0, tag+' segurar Espaço limpa');
  t(await pg.evaluate(()=>document.activeElement.id)==='rot-t', tag+' foco no título do roteiro');
  await pg.click('#toast-desfazer');
  t(await pg.locator('.roteiro-lista li').count()===n0+1, tag+' desfazer limpar');
  // Abas: seta direita troca, foco e painel
  await pg.locator('#aba-0').focus(); await pg.keyboard.press('ArrowRight');
  t(await pg.locator('#aba-1').getAttribute('aria-selected')==='true', tag+' aba seta');
  t(await pg.evaluate(()=>document.activeElement.id)==='aba-1', tag+' foco aba');
  t(await pg.locator('#painel-aba').getAttribute('aria-labelledby')==='aba-1', tag+' painel ligado');
  if (op==='b') { await pg.waitForTimeout(300); const [ix,ax]=await pg.evaluate(()=>[document.querySelector('.aba-indicador').getBoundingClientRect().left, document.querySelector('#aba-1').getBoundingClientRect().left]); t(Math.abs(ix-ax)<2, tag+' sublinhado foi até a aba'); }
  await pg.keyboard.press('Home');
  // Mapa: abre, Esc fecha, foco volta
  const m=pg.locator('[data-mapa]').first(); await m.click(); await pg.waitForTimeout(350);
  t(await pg.evaluate(()=>document.getElementById('dlg-mapa').open), tag+' mapa abre');
  t(await pg.locator('.mapa-lugar .pin-ativo').count()===1, tag+' pino ativo');
  t(await pg.evaluate(()=>document.activeElement.id)==='btn-fechar-mapa', tag+' foco no fechar');
  await pg.keyboard.press('Escape'); await pg.waitForTimeout(320);
  t(await pg.evaluate(()=>!document.getElementById('dlg-mapa').open && document.activeElement.hasAttribute('data-mapa')), tag+' Esc devolve foco');
  // Barra inferior
  await pg.click('.v-bottom-nav [data-pilar="roteiro"]'); await pg.waitForTimeout(300);
  t(await pg.locator('.v-bottom-nav [data-pilar="roteiro"]').getAttribute('aria-current')==='page', tag+' pilar ativo');
  if (op==='b') { const [ix,ax]=await pg.evaluate(()=>[document.querySelector('.nav-indicador').getBoundingClientRect().left, document.querySelector('.v-bottom-nav [data-pilar="roteiro"] .nav-ico').getBoundingClientRect().left]); t(Math.abs(ix-ax)<2, tag+' pílula foi até o pilar'); }
  // Alvos >= 44
  const peq=await pg.evaluate(()=>[...document.querySelectorAll('main button, .v-bottom-nav button')].filter(x=>{const r=x.getBoundingClientRect(); return r.width&&(r.height<44||r.width<44);}).map(x=>x.textContent.trim()||x.getAttribute('aria-label')));
  t(peq.length===0, tag+' alvos <44: '+peq.join(','));
  t(await pg.evaluate(()=>localStorage.length)===ls0, tag+' nada gravado');
  if (pais==='rs') { const txt=await pg.evaluate(()=>document.body.innerText); t(!/Ouvir|Mostrar|MAIÚSCULA/.test(txt), tag+' RS sem tradução'); }
  t(!/—/.test(await pg.evaluate(()=>document.querySelector('main').innerText)), tag+' sem travessão');
  t(erros.length===0, tag+' erros '+erros.join('|'));
  await pg.close();
}
console.log(`${ok}/${ok+falha}`); await b.close(); process.exit(falha?1:0); })();
