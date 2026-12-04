# Validação da refatoração — Atlas Vivo

Data: 04/12/2026. Chromium headless 144.0.7559.96 + Playwright, conteúdo HTML local carregado em documento novo, altura 900 px. Validação dos sketches existentes após higienização, não auditoria do app nem aprovação das propostas.

## Matriz de abertura

Cada célula representa **claro e escuro**, com `prefers-reduced-motion: reduce`: `document.documentElement.scrollWidth == window.innerWidth` e zero erros de console do tipo error ou exceções de página na carga. Total: 13 páginas × 6 larguras × 2 temas = 156 casos, 156 aprovados neste critério.

| Página | 320 | 360 | 390 | 768 | 1024 | 1440 |
|---|---|---|---|---|---|---|
| index.html | OK | OK | OK | OK | OK | OK |
| P01 | OK | OK | OK | OK | OK | OK |
| P02 | OK | OK | OK | OK | OK | OK |
| P03 | OK | OK | OK | OK | OK | OK |
| P04 | OK | OK | OK | OK | OK | OK |
| P05 | OK | OK | OK | OK | OK | OK |
| P06 | OK | OK | OK | OK | OK | OK |
| P07 | OK | OK | OK | OK | OK | OK |
| P08 | OK | OK | OK | OK | OK | OK |
| P09 | OK | OK | OK | OK | OK | OK |
| P10 | OK | OK | OK | OK | OK | OK |
| P11 | OK | OK | OK | OK | OK | OK |
| P12 | OK | OK | OK | OK | OK | OK |

## Links e interações

- 130 ocorrências de links internos HTML/Markdown verificadas por resolução relativa; todos os destinos existem. URLs externas não foram reconfirmadas nesta refatoração; oito IDs solicitados removidos. Não foi testada navegação HTTP em produção.
- Em 390 px, escuro, movimento reduzido: P01 rolagem; P02 dobra e destino; P03/P09 carimbo e desfazer; P04/P10 dias; P05 Quero ir/Já fui/Salvar; P06 pergunta e resposta fictícia; P07 Modo Mostrar por Enter, Tab, Escape e retorno de foco; P11 CTA; P12 replay, entrada imediata e animação desabilitada. Seleção de GuIA nos sete sketches com barra inferior. Zero erros de console/exceções nessas verificações.
- Em P01/P05, remoção do SVG do hero confirmou título ainda visível; não equivale a teste de falha de download de fotografia real. Os sketches usam SVGs locais e não registram Service Worker.

## Deploy e cache (leitura da main a62264219aa76b25bda8e2917b27b6c4a74a07fc)

- `.github/workflows/pages.yml`: PR executa build/validações, sem upload do Pages nem deploy. Push para main ou execução manual pode publicar `_site`, mas a allowlist copia somente os arquivos de produção e diretórios data, icons, img, assets. `docs/design/atlas-vivo/` fica fora do artefato. O repositório é público; arquivos continuam acessíveis no GitHub.
- `sw.js`: NUCLEO e FOTOS não incluem docs; não há precache do pacote. O fetch de navegação same-origin é redirecionado à raiz do app; GET de recursos same-origin bem-sucedidos pode ser cacheado sob demanda por redePrimeiro. Se outro deploy publicar docs no escopo do SW, esse comportamento merece nova revisão. No Pages atual, docs não são publicados.
- Não alterar versão do PWA, manifest, SW, workflow ou arquivos de produção. AGENTS.md não encontrado na main consultada; verificar novamente na auditoria.

## Limites

Não foram realizados testes de acessibilidade completos, inspeção visual humana de todas as telas, contraste AA integral, Safari/Firefox, áudio real, fotos reais, integração, cache offline do app ou CI local de produção. As verificações acima são pontuais e não substituem a Fase 1 nem o checklist de Fase 2. As alternativas e os tokens continuam não aprovados.

## Revisão complementar — referências P01 e higiene

Os resultados de navegador acima são históricos e correspondem aos 31 arquivos da primeira revisão. Nesta revisão foram substituídos os rodapés dos 12 sketches e adicionadas ações de briefing/exemplo ao índice; foram conferidas estaticamente as 12 substituições, os 12 pares de ações e os destinos locais novos. Os três arquivos históricos L01–L03 não pertencem à matriz original nem são certificados para offline, responsividade ou acessibilidade. Os dois HTMLs foram preservados byte a byte; o painel foi convertido para WebP, 1448 × 1086, 223.034 bytes. Não foi repetida nesta etapa a matriz de navegador; revalidar antes de declarar a nova revisão integralmente testada.
