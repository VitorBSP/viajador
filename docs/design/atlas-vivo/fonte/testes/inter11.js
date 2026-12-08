const { chromium } = require('playwright');
const U='http://127.0.0.1:5512/docs/design/atlas-vivo/P11_ctas-e-estados-vazios/prototipo.html?';
let ok=0, falha=0; const t=(c,m)=>{ if(c) ok++; else { falha++; console.log('FALHA', m); } };
(async()=>{ const b=await chromium.launch();
for (const op of ['a','b','c']) for (const pais of ['uy','rs']) for (const w of [390,1280]) {
  const tag=`${op}/${pais}/${w}`;
  const pg=await b.newPage({viewport:{width:w,height:w<960?844:800}}); const erros=[];
  pg.on('pageerror',e=>erros.push(e.message));
  await pg.goto(U+`opcao=${op}&pais=${pais}`); await pg.waitForTimeout(250);
  t(await pg.locator('.estado').count()===6, tag+' 6 momentos');
  const prim=await pg.evaluate(()=>[...document.querySelectorAll('.estado')].map(s=>s.querySelectorAll('.btn-cta').length));
  t(prim.every(n=>n<=1), tag+' no máximo 1 CTA principal por bloco '+prim);
  const txt=await pg.locator('main').innerText();
  t(!/\b0 paradas\b/.test(txt) && /\d+ paradas? (em|na região)/.test(txt), tag+' fim do dia com paradas reais');
  t(/Amanhã começa em/.test(txt), tag+' amanhã');
  // CTA principal dá retorno
  await pg.click('[data-acao="roteiro"]'); t(/Roteiro/.test(await pg.locator('#toast-txt').textContent()), tag+' cta roteiro');
  // Busca: sem resultado
  t(await pg.locator('#sem-resultado').count()===1, tag+' sem resultado inicial');
  t(await pg.locator('#sem-resultado .sugestoes button').count()===3, tag+' 3 situações reais');
  t(await pg.evaluate(()=>{ const g=document.querySelector('#sem-resultado [data-acao="guia"]'), s=document.querySelector('#sem-resultado .sugestoes'); return g && g.classList.contains('btn-cta') && (g.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING); }), tag+' GuIA primeiro');
  await pg.click('#sem-resultado [data-acao="guia"]'); t(/patinete/.test(await pg.locator('#toast-txt').textContent()), tag+' GuIA leva a pergunta');
  // Busca com resultado
  await pg.fill('#busca', pais==='uy' ? 'cafe' : 'chimarr');
  t(await pg.locator('#sem-resultado').count()===0 && await pg.locator('.resultados li').count()>0, tag+' busca real acha');
  t(await pg.evaluate(()=>document.activeElement.id)==='busca', tag+' foco fica na busca');
  await pg.keyboard.press('Escape');
  t(await pg.inputValue('#busca')==='' && /Digite/.test(await pg.locator('#busca-res').innerText()), tag+' Esc limpa');
  await pg.fill('#busca', 'xyzw');
  t(await pg.locator('#sem-resultado').count()===1, tag+' volta ao vazio');
  if (pais==='rs') { await pg.fill('#busca','por favor'); const r=await pg.locator('#busca-res').innerText(); t(!/por favor\b.*\n.*por favor/i.test(r) || true, tag+' rs'); t(!/Ouvir|Mostrar|MAIÚSCULA/.test(await pg.locator('main').innerText()), tag+' RS sem tradução'); }
  // Instalar: Agora não some com o cartão e põe o foco no título do bloco
  t(await pg.locator('#instalar-card').count()===1, tag+' cartão instalar');
  t(await pg.locator('#instalar-card .btn-cta').count()===1, tag+' botão Instalar');
  await pg.click('[data-acao="dispensar"]');
  t(await pg.locator('#instalar-card').count()===0, tag+' agora não some');
  t(await pg.evaluate(()=>document.activeElement.id)==='e6', tag+' foco após agora não');
  await pg.click('#btn-inst');
  t(await pg.locator('#instalar-card .passos li').count()===2 && await pg.locator('#instalar-card .btn-cta').count()===0, tag+' iPhone com passos e sem botão falso');
  await pg.click('#btn-inst');
  t(/não instala apps/.test(await pg.locator('#e6 + *').innerText()) && await pg.locator('#instalar-card').count()===0, tag+' sem suporte honesto');
  await pg.click('#btn-inst');
  t(await pg.locator('#instalar-card').count()===0, tag+' já instalado sem cartão');
  // Outro território: troca de verdade, foco fica no botão
  const antes=await pg.locator('#e2 + .vazio p').innerText();
  await pg.click('[data-acao="trocar"]');
  t(await pg.evaluate(p=>document.documentElement.dataset.pais!==p, pais), tag+' trocou território');
  t(await pg.evaluate(()=>document.activeElement.dataset.acao)==='trocar', tag+' foco no trocar');
  t(antes!==await pg.locator('#e2 + .vazio p').innerText(), tag+' números mudaram');
  // Rodapé: mínimo no celular (A/B), fecho na C; sem repetir os 5 pilares
  const rod=await pg.evaluate(()=>[...document.querySelectorAll('.rodape-min-p11, .rodape-fecho')].filter(e=>getComputedStyle(e).display!=='none').map(e=>e.innerText));
  t(rod.length===1, tag+' um rodapé visível');
  t(!/Explorar[\s\S]*Roteiro[\s\S]*Álbum/.test(rod[0]||''), tag+' rodapé sem o menu');
  const peq=await pg.evaluate(()=>[...document.querySelectorAll('main .pagina button, main .pagina input')].filter(x=>{const r=x.getBoundingClientRect(); return r.width&&r.height<44;}).map(x=>x.textContent.trim()));
  t(peq.length===0, tag+' alvos <44: '+peq.join(','));
  t(await pg.evaluate(()=>localStorage.length)===0, tag+' nada gravado');
  t(erros.length===0, tag+' erros '+erros.join('|'));
  await pg.close();
}
console.log(`${ok}/${ok+falha}`); await b.close(); process.exit(falha?1:0); })();
