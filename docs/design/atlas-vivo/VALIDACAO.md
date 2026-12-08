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

## Fase 2 — Protótipo isolado P01 (`prototipo.html`)

Data: 04/12/2026. Navegador: **Chromium headless 159.0.8154.6** + Playwright, servido via HTTP local isolado em `127.0.0.1` (porta efêmera, sem Service Worker registrado), altura `900 px` na matriz e `844 px` nos testes mobile. Arquivo validado: `docs/design/atlas-vivo/P01_explorar-cinematografico/prototipo.html` lendo dados reais (`data/uy.js`, `data/rs.js`) e fotografias reais (`img/guia/*.jpg`) com atribuições Wikimedia Commons.

### Matriz de viewport e tema (Alt A, B e C)

Cada célula testa **claro e escuro** (`3 alternativas × 6 larguras × 2 temas = 36/36 aprovados`): `document.documentElement.scrollWidth <= window.innerWidth`, zero `console.error` e zero `pageerror`, zero requisições externas (`external_requests == 0`), zero SW registrados, exatamente `1` aba ativa (`aria-current="page"`) em cada navegação, botão central **GuIA** elevado no mobile (`< 960 px`), cabeçalho sem corte horizontal, rodapé sem sobreposição com a barra inferior e imagem real carregada (`naturalWidth > 0`).

| Alternativa | 320 px | 360 px | 390 px | 768 px | 1024 px | 1440 px |
|---|---|---|---|---|---|---|
| A · Painel L01 (fiel à referência L01, claro/escuro) | OK | OK | OK | OK | OK | OK |
| B · Caderno Wildsam (editorial livro de bolso, claro/escuro) | OK | OK | OK | OK | OK | OK |
| C · Luxury Concierge (Dribbble 11202187, claro/escuro) | OK | OK | OK | OK | OK | OK |

- **Território RS (`pais=rs`):** `6/6 OK` (Alt A, B e C em `390 px` e `1440 px`, claro) — confirma troca real para `Rio Grande do Sul` (`Cânion Itaimbezinho` no hero + contorno real de RS + `Vale dos Vinhedos` no banner), fotos reais de RS e rótulo `Vocabulário` no lugar de `Falar`.

### Interações, acessibilidade, fallback e offline (Alt A, B e C)

- **Interações e teclado (`3/3 OK`):** busca real (`#inp-busca` filtrando `Casapueblo` mantendo foco no campo), filtro por cidade (`#sel-cidade`, chips mobile na Alt A e abas sublinhadas na Alt C), paginação real do trilho na Alt A (`#btn-rail-next`), troca de território `UY ↔ RS`, diálogo GPS (`#dlg-gps`) com fechamento via `Escape` e foco restaurado em `#btn-gps`, simulação de distância por GPS, diálogo de detalhe de lugar (`#dlg-lugar`) com `Quero ir`, `Já fui`, contagem atualizada na faixa do álbum (`1 de 63`), fechamento via `Escape` com foco restaurado no botão de origem, e navegação por `Tab` / `Shift+Tab` sem armadilha de foco.
- **Fallback sem foto (`3/3 OK`):** simulado via interceptação HTTP `404` real em `**/*.jpg` e via `?semfoto=1`; classe `.sem-foto` aplicada automaticamente no evento `error` em hero, prancha Wildsam, galeria Luxury, cards poster, banner panorâmico e vitrine; título, resumo, coordenadas e ações (`>= 44 px`) seguem visíveis e acessíveis, zero `pageerror` e zero overflow.
- **Modo offline (`3/3 OK`):** `context.set_offline(True)` + evento `offline`; indicador explícito na faixa da GuIA muda para `"Offline · requer rede"`, enquanto busca e catálogo local continuam 100% utilizáveis sem requisições externas.
- **`prefers-reduced-motion: reduce` (`3/3 OK`):** transições desabilitadas (`transitionDuration` efetivo `0s`/`0.001s`), acesso imediato ao conteúdo.

### Inspeção visual e limitação medida nas fotos reais (500 px)

Todas as 140 fotos reais em `img/guia/` têm largura máxima `<= 500 px` (nenhuma `>= 1000 px`). Fator de ampliação horizontal medido em `Casapueblo (Punta Ballena)` (`natural 500 × 332 px`):

| Alternativa | Mobile (`390 px`) | Desktop (`1440 px`) | Observação visual |
|---|---|---|---|
| A · Painel L01 | `390 × 594 px` (`0,78×` larg.) | `1440 × 498 px` (`2,88×` larg.) | Fiel à referência `L01`; nítida no mobile e pede `2–4` capas HD (`1600 px` WebP) para ficar cristalina no desktop `1440 px`. |
| B · Caderno Wildsam | `336 × 252 px` (`0,67×`) | `506 × 380 px` (`1,01×`) | Nitidez `1:1` no desktop hoje mesmo sem trocar fotos; melhor leitura sob sol forte, com `Nota de Campo` real e índice `01–05`. |
| C · Luxury Concierge | `301 × 370 px` (`0,60×`) | `491 × 420 px` (`0,98×`) | Nitidez `1:1` (`0,98×`) no desktop hoje mesmo; galeria arredondada (`26 px`) mostrando 3 cidades reais distintas simultaneamente em claro ou escuro obsidiana. |

## Fase 2 — Protótipo isolado P01 Editorial Flutuante (`prototipo_editorial_flutuante.html`)

Data: 04/12/2026. Navegador: **Chromium headless 159.0.8154.6** + Playwright, servido via HTTP local isolado em `127.0.0.1` (sem Service Worker, zero requisições externas), derivado do blueprint editorial de referência com topbar transparente flutuante sobre o hero, busca modular encaixada (`-28 px`), papel editorial `#F7F5EF` / `#0E131E`, carrossel horizontal no mobile → grade 4 colunas no desktop, banner assimétrico `1fr 2fr` e barra inferior elevada da **GuIA** preservada.

- **Matriz viewport × tema (`12/12 OK`):** `320, 360, 390, 768, 1024, 1440 px` em **claro e escuro** — zero overflow horizontal, zero `console.error`/`pageerror`, zero imagens quebradas (`naturalWidth > 0`), `1` aba ativa por navegação, rodapé livre da barra inferior em todas as larguras (incluindo `768 px` tablet após ajuste de `padding-bottom` até o breakpoint `960 px`).
- **Território RS (`2/2 OK`, `390 px` e `1440 px`):** troca real para `Rio Grande do Sul` (`Cânion Itaimbezinho` + contorno `CONTORNOS.rs` + chips de regiões reais + `Vocabulário` no lugar de `Falar`).
- **Interações, teclado, fallback e offline (`OK`):** busca real (`Teatro Solís`), filtro por chip de cidade (`Montevidéu`), diálogo GPS (`#dlg-gps`) com simulação ativa, diálogo de lugar (`#dlg-lugar`) fechando com `Escape` e restaurando foco no botão de origem, salvar no hero, fallback HTTP `404` (`.sem-foto` aplicado no hero e nos cards), evento `offline` atualizando selo da GuIA (`Offline · requer rede`) e `prefers-reduced-motion: reduce` zerando transições (`transitionDuration: 0s`, `animationName: none`).
- **Prévia autocontida (`file://`):** bundle `p01_editorial_flutuante.html` (`2,35 MB`, `140` fotos WebP + `data/uy.js` e `data/rs.js` inlined) validado em UY e RS sem erros nem imagens quebradas.

## Fase 2 — Protótipo isolado P01 · 3 Opções de Craft (`prototipo_opcoes_craft.html`)

Data: 04/12/2026. Navegador: **Chromium headless 159.0.8154.6** + Playwright, servido via HTTP local isolado em `127.0.0.1` (sem Service Worker, zero requisições externas), evoluindo o **Editorial Flutuante** em 3 opções com os achados dos 7 sites avaliados (`Designeer`, `Ruixen UI`, `Footer.design`, `Vibrant`, `CTA.gallery`): **A · Papel Vivo**, **B · Revista de Bordo** e **C · Cinema Noturno**.

- **Matriz viewport × tema (`36/36 OK`):** `A, B, C × 320, 360, 390, 768, 1024, 1440 px × claro/escuro` — zero overflow horizontal, zero `console.error`/`pageerror`, zero imagens quebradas (`naturalWidth > 0`), `1` aba ativa por navegação, pílula deslizante `Magnetic Tabs` calculada (`width > 10 px`) e rodapé livre da barra elevada da GuIA em todas as larguras (`padding-bottom: 108 px` até `960 px`, quando entra o rodapé tipográfico editorial desktop).
- **RS, interações, fallback e offline (`OK`):** troca para `Rio Grande do Sul` (`no Rio Grande do Sul` + `Vocabulário`), pílula ao vivo de GPS (`live-gps-island`) ligando/desligando via diálogo `#dlg-gps`, diálogo `#dlg-lugar` fechando com `Escape` e restaurando foco, fallback HTTP `404` (`.sem-foto`), `offline` atualizando `Badge Morph` (`Offline · requer rede`), `prefers-reduced-motion: reduce` (`transitionDuration: 0s`) e bundle autocontido `file://` (`p01_opcoes_craft.html`, `2,37 MB`, 140 fotos WebP) validado em UY e RS sem erros.

## Fase 2 — Protótipo isolado P01 · Finalistas com Skill `gemini-frontend-design` (`prototipo_p01_finalistas_gemini.html`)

Data: 06/12/2026. Navegador: **Chromium headless 159.0.8154.6** + Playwright, servido via HTTP local isolado em `127.0.0.1` (sem Service Worker, zero requisições externas), sintetizando os 3 favoritos selecionados pelo dono do produto (**Editorial Flutuante**, **Revista de Bordo** e **Luxury Concierge**) em 2 finalistas sob a disciplina estrita de `gemini-frontend-design`: **Finalista 1 · Atlas Editorial** e **Finalista 2 · Concierge de Bordo**.

- **Matriz viewport × tema (`24/24 OK`):** `2 finalistas × 320, 360, 390, 768, 1024, 1440 px × claro/escuro` — zero overflow horizontal, zero `console.error`/`pageerror`, zero imagens quebradas (`naturalWidth > 0`), `1` aba ativa por navegação, rodapé livre da barra elevada da GuIA em todas as larguras e **zero texto visível `< 13 px` acima da dobra** (`tinyAboveFold == 0`).
- **Auditoria `gemini-frontend-design` (`OK`):** máximo 2 famílias de fonte (`Fraunces` + `Inter` com `tabular-nums`, zero `monospace`), escala estrita de 3 tamanhos no corpo, zero eyebrows `ALL CAPS`, zero badges decorativos sobre fotos, zero caixas aninhadas (split aberto na seção de roteiro), zero `transition: all`, zero travessão em textos gerados e inspeção visual direta em desktop (`1440 px` claro/escuro/RS) e mobile (`390 × 844 px`).
- **RS, interações, fallback e offline (`OK`):** troca para `Rio Grande do Sul` (`Descubra o melhor no Rio Grande do Sul.` + `Vocabulário`), diálogo GPS + barra contextual de distância, diálogo `#dlg-lugar` fechando com `Escape` e restaurando foco, fallback HTTP `404` (`.sem-foto`), `offline` (`Sem internet no momento`), `prefers-reduced-motion: reduce` (`transitionDuration: 0s`) e bundle autocontido `file://` (`p01_finalistas_gemini.html`, `2,36 MB`, 140 fotos WebP) validado em UY e RS sem erros.

### Limites desta validação

- Validação executada em Chromium headless no Linux; não testada ainda em Safari/iOS real, Firefox, leitor de tela (VoiceOver/TalkBack) nem contraste automatizado por pixel em todas as combinações de foto do catálogo.
- Nenhuma integração em produção foi realizada; `index.html`, `app.js`, `styles.css`, `sw.js`, `manifest.webmanifest`, `data/` e `.github/workflows/pages.yml` permanecem intactos.

## Fase 2 · Onda 1 · P02 Seletor territorial (`P02_atlas-interativo/prototipo.html`)

Data: 06/12/2026. Navegador: **Chromium headless 158.0.8127.36** + Playwright 1.63.0, servido por `python3 -m http.server` em `127.0.0.1` (sem Service Worker, zero requisições externas). Dados de `data/uy.js` e `data/rs.js`, fotos de `img/guia/`, contornos de `CONTORNOS`.

- **Matriz (`24/24 OK`):** `320, 360, 390, 768, 1024, 1440 px` × claro/escuro × UY/RS, medida com a página e com o seletor aberto: zero overflow horizontal, zero `console.error`/`pageerror`, zero requisição externa, zero Service Worker, `1` pilar ativo, rodapé livre da barra inferior, zero texto `< 13 px` acima da dobra (fora a barra inferior, isenta), zero `transition: all`, zero travessão, zero emoji, zero `text-transform: uppercase`.
- **Interações (`13/13 OK`):** `Enter` abre; `Escape` fecha, mantém o Uruguai e devolve o foco ao seletor; seta troca o rádio para RS e o botão vira `Trocar para Rio Grande do Sul`; confirmar troca o território, atualiza `?pais=rs` e devolve o foco; RS mostra `Vocabulário` e nunca `Falar`; toque (sem arrastar) volta para UY; offline: nota de aviso e troca funcionando; HTTP `404` em `*.jpg`: todos os cartões no fallback; `prefers-reduced-motion`: transição zerada.
- **Inspeção visual:** `1440` claro UY e escuro RS (modal de 2 colunas), `390 × 844` e `320` escuro (sheet com os 2 destinos e o CTA visíveis na primeira tela).

## Fase 2 · Onda 1 · P05 Ficha editorial (`P05_detalhes-editoriais/prototipo.html`)

Mesmo ambiente da P02.

- **Matriz (`24/24 OK`):** mesmos 6 viewports × claro/escuro × UY/RS, medida com a grade e com a ficha aberta, com os mesmos critérios. Desde 07/12/2026 o travessão dos dados vira `-` no protótipo, e o teste de travessão vale para a tela inteira (0 na P01, P02 e P05, conferido no Playwright).
- **Interações (`15/15 OK`):** `Enter` abre a ficha com foco no `Voltar` e atualiza `?lugar=`; `Escape` e `Voltar` fecham, devolvem o foco ao cartão de origem e preservam a rolagem da lista; abas com seta, `Home` e `End`; Fontes com `Conferido em mm/aaaa`; UY com frase em `lang="es"`, pronúncia e `Ouvir`; `Quero ir` com `aria-pressed`; `Já fui` grava `Você marcou em dd/mm/aaaa`, esconde `Quero ir` e mantém o foco; `Ver no mapa` abre o contorno offline com `aria-expanded`; offline: `Offline · requer rede` na linha da GuIA e aviso nas Fontes; RS: aba `Palavras` sem `lang="es"`, sem `Ouvir`/`Mostrar`, sem pronúncia; HTTP `404`: contorno + pino e crédito escondido; `prefers-reduced-motion`: transição zerada.
- **Inspeção visual:** `1440` claro UY e escuro RS, `768` claro, `390 × 844` com foto, sem foto (`Colonia`) e após marcar `Já fui` com o mapa aberto.

### Limites da Onda 1

- Só Chromium headless no Linux. Falta Safari/iOS real, Firefox e leitor de tela (VoiceOver/TalkBack).
- `Fraunces` e `Inter` não estão no repositório e o protótipo não usa CDN: as capturas usam os fallbacks (`Georgia`/`system-ui`). Resolvido em 07/12/2026: as fontes estão em `fontes/` (ver abaixo).
- Fotos de `img/guia/` têm até `500 px` de largura: a foto `16:10` da ficha fica um pouco ampliada em `768 px` (cerca de `660 px` de largura). Fica nítida no celular e no PC (`~520 px`).
- `speechSynthesis` não foi testado com voz real (headless não tem vozes); o caminho sem voz avisa `Seu navegador não tem voz.`
- Nenhum arquivo de produção alterado.

## Fase 2 · Onda 1 · 3 opções de P02 e P05 (`?opcao=a|b|c`)

Mesmo ambiente (Chromium headless 158.0.8127.36, Playwright 1.63.0, HTTP local).

- **Matriz (`144/144 OK`):** 2 protótipos × 3 opções × 6 viewports × claro/escuro × UY/RS, com o mesmo critério da Onda 1 (página e estado aberto).
- **Interações (`47/47 OK`):** as 28 da Onda 1 (opção A) e mais 19 das opções B e C:
  - P02-B: abre com as 2 capas e foco no destino atual; seta escolhe RS; `Escape` cancela e devolve o foco; toque na capa e confirmar trocam.
  - P02-C: seta troca na hora com foco mantido e aviso; `Desfazer` volta com foco no controle; "Trocar destino" leva ao controle.
  - P05-B: abre na altura do meio; alça expande (`aria-expanded`); arrastar para baixo fecha e devolve o foco; arrastar para cima expande; `Escape` fecha; no PC vira painel lateral de altura total.
  - P05-C: abre como página com foco no título e 4 seções; `Voltar` do navegador, `Escape` e o botão `Lugares` voltam à lista com foco e rolagem; `Já fui` funciona; índice acompanha a leitura; RS sem espanhol.
- **404, offline e movimento reduzido:** testados na opção A; B e C usam o mesmo HTML de ficha e as mesmas regras globais.
- **Pacotes autocontidos:** `viajador-P02-opcoes.html` e `viajador-P05-opcoes.html` (cerca de `4,3 MB` cada, dados e 140 fotos WebP embutidos) abertos via `file://` em modo avião nas 3 opções: zero erro, zero requisição externa, zero imagem quebrada.
- **Limite:** o arraste da gaveta foi testado com mouse no Chromium; falta toque real em iOS/Android.


## Fase 2 · Onda 2 (P06, P07) e ajustes escolhidos de P02-A e P05-A (07/12/2026)

Mesmo ambiente (Chromium headless, Playwright, HTTP local).

- **Matriz (`288/288 OK`):** P02, P05, P06 e P07 × 3 opções × 6 viewports (`320`, `360`, `390`, `768`, `1024`, `1440`) × claro/escuro × UY/RS, com o estado aberto (atlas, ficha, uma resposta da GuIA). Critérios: sem rolagem lateral, zero erro de JS, zero requisição externa, zero texto `< 13 px` acima da dobra, zero `transition: all`, zero caixa-alta, zero fonte mono, zero emoji, zero travessão, zero Service Worker, bandeira do destino na barra inferior e, no RS, nada de `Ouvir`, `Mostrar` ou pronúncia.
- **Interações P06/P07 (`43/43 OK`):** busca e destaque sem acento, `Esc` limpa, troca de aba, cartão a cartão com setas e arraste, `Mostrar` abre e fecha devolvendo o foco, ajuste de tamanho e giro, aviso sem voz, perguntas que acham lugar, gíria, comida e "perto de mim", termo citado que não existe no guia, cota que acaba e volta, sem internet.
- **Ajustes P02-A (`30/30 OK`):** bandeira na barra, `Fraunces` carregada, legenda no celular, marcas no mapa, sem botão de confirmar, cidades escondidas no celular, setas só pré-visualizam, toque no mapa e na lista troca, `Enter` troca, `Desfazer` volta, foco no seletor, `Escape` fecha e devolve o foco.
- **Ajustes P05-A (`23/23 OK`):** acordeão no celular e abas no PC, foto 60/40, pé fixo visível ao rolar, `Já fui` com destaque e check `>= 19 px`, anterior/próximo da mesma cidade com foco mantido, 1º lugar com `anterior` desativado, `Escape` fecha e devolve o foco ao cartão.
- **Fontes:** `document.fonts.check` confirma `Fraunces` e `Inter` carregadas do próprio repositório, sem requisição externa.
- **Limites:** sem voz real (headless), sem toque real em iOS/Android, sem leitor de tela. Nenhum arquivo de produção alterado.

## Fase 2 · Onda 1 · Prontidão multi-território de P02 e P05 (07/12/2026)

Mesmo ambiente (Chromium headless + Playwright, HTTP local, sem Service Worker). Script versionado: [`scripts/validar-onda1.mjs`](scripts/validar-onda1.mjs).

- **Regressão UY/RS (`144/144 OK`):** 2 protótipos × 3 opções × 6 viewports (`320, 360, 390, 768, 1024, 1440`) × claro/escuro × UY/RS, página e estado aberto: zero overflow horizontal, zero `console.error`/`pageerror`, zero requisição externa, zero Service Worker, zero texto `< 13 px` acima da dobra (barra inferior isenta), zero `transition: all`, zero travessão, zero emoji, zero `uppercase`, e nenhum `undefined`/`NaN`/`null` na tela.
- **Territórios de teste (`144/144 OK`):** mesma matriz com `sp` e `ar` injetados só no navegador (clones de `rs` e `uy`; nada em `data/`). `sp` sem `artigo`, sem contorno e sem bandeira, voz `pt-BR`; `ar` com `artigo: "a"`, voz `es-AR`. Além dos critérios acima: nenhuma preposição errada (`na/no/da/do São Paulo`, `no/do/em/de Argentina`).
- **Interações (`16/16 OK`), já com os ajustes escolhidos da P02-A (troca sem botão):**
  - P02-A: `Enter` abre, `Escape` fecha e devolve o foco; seta só pré-visualiza e `Enter` troca para RS com aviso `Agora no Rio Grande do Sul` e foco no seletor (`Vocabulário`, sem `Falar`); offline com nota e troca pelo toque na lista; HTTP `404` com todos os cartões no fallback; `prefers-reduced-motion` com transição zerada.
  - P02-B: seta escolhe RS, `Escape` cancela e devolve o foco. P02-C: seta troca na hora, aviso `Agora no Rio Grande do Sul`, `Desfazer` volta.
  - Multi P02-A: a lista mostra `uy, rs, sp, ar` na ordem dos dados; SP sem contorno usa o pino neutro; com SP escolhido o atlas mostra só a legenda (sem desenho), e a seta para RS traz o desenho de volta com RS destacado; toque em SP e `Enter` em AR trocam com `Agora em São Paulo`, `Agora na Argentina`, `Descubra São Paulo.`, `Guia de São Paulo`, `Descubra a Argentina.`, `Guia da Argentina`, e `Desfazer` anuncia `De volta a São Paulo`; na opção B, `Continuar em São Paulo` e `Trocar para Argentina`; offline conta `Os 4 destinos abrem do aparelho`.
  - Multi P02-C: SP sem bandeira e com sigla `SP`; aviso `Agora em São Paulo`; `Desfazer` volta. Multi P02-B: capa de SP cai no 1º lugar obrigatório com foto (Mercado Público, no clone de teste).
  - P05-A: `Enter` abre, `Escape` fecha e devolve o foco ao cartão. P05 RS sem `lang="es"`, sem `Mostrar` e sem pronúncia (o `Ouvir a história`, em português, é permitido). Multi P05: o botão Território percorre `uy → rs → sp → ar → uy`, com `109 lugares em São Paulo`.
- **Inspeção visual:** P02 `1440` claro UY (sem mudança visual), `390` escuro RS, `1440` e `390` com SP ativo (pino neutro legível no escuro com `--action-text`), `1440` AR opção B; P05 `390` com SP.
- **Limites:** `sp` e `ar` são clones de teste com lugares do RS e do UY, só para exercitar o código; os pacotes reais vêm do acervo depois do `#52`. Só Chromium no Linux, sem leitor de tela. P06 e P07 não foram revistos para multi-território nesta rodada.

## Fase 2 · Onda 2 · P03 (Álbum) e P04 (Roteiro) (07/12/2026)

- **Matriz (`144/144 OK`):** 2 protótipos × 3 opções × 6 viewports × claro/escuro × UY/RS, com os mesmos critérios da Onda 2 (página aberta no P03-A celular).
- **Motor do roteiro:** o `montarRoteiro()` copiado pelo montador dá a mesma agenda, os mesmos de fora e a mesma fração de estrada que o do `app.js` em 10 de 10 casos (UY e RS, 1 a 5 dias, com e sem limite).
- **Interações (`75/75 OK`):** P04: teto de 25%, escolhas recolhidas e `Esc`, mais um dia com foco mantido, tirar cidade, estado vazio, abrir e fechar parada com `Esc`, tirar do roteiro e `Desfazer` com foco, Do meu jeito só com os Quero ir, régua de dias no PC, `Cheguei` e `Desfazer`, dia completo e próximo dia, pino e `Enter` levam à parada, troca de dia, RS nas 3 opções. P03: contagem real da capa, página com foco no título e `Esc` de volta, colar com carimbo e `Desfazer`, selo Turista com frase local ao fechar a página, troca de nível, compartilhar só ao tocar, vazio, completo com 3 selos, estante com setas, leque, abas de página, RS com 146 lugares. Nada gravado no `localStorage`.
- **Arquivo único da Onda 2:** `viajador-onda2-P03-P04-P06-P07.html` (cerca de `5,4 MB`, dados, 140 fotos WebP, pato e fontes embutidos) aberto via `file://`: `139/140` (a falha é do critério: a capa do P03-A no celular não tem foto), zero erro de JS, zero requisição externa, fontes carregadas, painel de ajustes copiando as 4 escolhas.
- **Limites:** sem toque real em iOS/Android e sem leitor de tela. Nenhum arquivo de produção alterado.

## Fase 2 · Onda 2 · Escolhas aplicadas: P03-A, P04-A, P06-C e P07-C (07/12/2026)

- **Matriz P03 e P04 (`144/144 OK`) e P02, P05, P06 e P07 (`288/288 OK`):** 6 viewports × claro/escuro × UY/RS × 3 opções. Critérios: sem rolagem lateral, zero erro de JS, zero requisição externa, nada `< 13 px` acima da dobra, sem `transition: all`, sem caixa alta, sem fonte mono, sem emoji, sem travessão, sem Service Worker, bandeira na barra inferior e RS sem Ouvir, Mostrar ou pronúncia.
- **Motor do roteiro:** continua igual ao do `app.js` em 10 de 10 casos.
- **Interações P03 e P04 (`102/102 OK`):**
  - P03-A:
    - Capa: mapa que se enche (13% no exemplo) com um alfinete por página; o alfinete abre a página virando para a frente.
    - Figurinhas: colada com foto, faixa e holográfico; vaga sem foto, só o contorno.
    - Folhear: deslizar 130 px vira para a próxima; um arrasto curto não vira.
    - Já fui: colar com carimbo batendo e figurinha nova; carimbo na cor do território, com 15 px ou mais.
    - Página completa: confete (40 peças).
    - Compartilhar: PNG `image/png` pelo Web Share e só depois do toque; sem Web Share, o arquivo é baixado e aparece um aviso.
    - PC: duas páginas lado a lado, sem capa; a seta do teclado folheia.
    - GPS simulado: sugere sem marcar, `Ver a página` destaca a figurinha, `Colar: Já fui` marca e foca, `Agora não` dispensa.
  - P04-A:
    - Escolhas à vista no celular, sem `Ajustar`, com 110 px ou menos e todos os alvos de 44 px.
    - Resumo com jantares; destaque em cada dia.
    - Aviso de domingo da Feria de Tristán Narvaja.
    - Meus roteiros: salvar, mudar a escolha, abrir o salvo, apagar e `Desfazer`.
  - Os testes anteriores de B, C e RS continuam passando, e nada é gravado no `localStorage`.
- **Interações P06 e P07 (`54/54 OK`):**
  - P07-C celular: o toque abre o cartão na linha, sem tela cheia; `Mostrar` abre a tela cheia e `Esc` devolve o foco ao botão; outro `Esc` fecha o cartão e foca a linha; sem estouro lateral.
  - Voz lenta: liga e passa a fala a `0,6`.
  - Busca por voz (reconhecimento simulado): preenche e busca.
  - P07-C PC: situações na lateral e nada aberto em cima; painel branco à vista; um clique leva a frase ao painel; `Tela cheia` abre.
  - RS: abre o cartão e não mostra Ouvir, Mostrar nem Voz lenta.
- **Movimento reduzido no P03:** mapa, página, figurinha nova e holográfico ficam sem animação, e não há confete.
- **Limites:** sem toque real em iOS/Android, sem leitor de tela, reconhecimento de fala e GPS reais não testados (simulados). Nenhum arquivo de produção alterado.

## Fase 2 · Onda 2 · 2ª rodada de ajustes (07/12/2026)

- **Matriz P03 e P04 (`144/144 OK`) e P02, P05, P06 e P07 (`288/288 OK`):** mesmos critérios da rodada anterior.
- **Motor do roteiro:** igual ao do `app.js` em 10 de 10 casos. Movimento reduzido no P03 continua sem animação e sem confete.
- **Interações P03 e P04 (`120/120 OK`):**
  - P03-A leque: os 5 últimos postais na capa do celular; o postal abre a página do lugar, com foco no título e a figurinha realçada. No PC, o leque fica na folha esquerda sem sair da página.
  - P03-A suas fotos: vaga sem botão de foto; a foto escolhida entra na figurinha (`blob:`), com foco no botão e aviso "Fica só neste aparelho"; `Voltar à foto do guia` e `Desfazer`. Nada gravado no `localStorage`.
  - P03 compartilhar: abre a escolha com 5 destinos e foco no marcado; prévia real em `1080 × 1920` (Stories), `1600 × 900` (X) e `1080 × 1350` (post do Instagram); nada sai só de abrir; `Esc` fecha e devolve o foco; `Compartilhar` manda `viajador-album-uy-insta.png`. No PC sem Web Share de arquivo, baixa `viajador-album-uy-whatsapp.png` e avisa.
  - P04-A: escolhas com 110 px ou menos e alvos de 44 px; só as cidades marcadas como chips; `+ Cidade` abre a lista com foco, `Esc` fecha e devolve o foco, somar pela lista fecha a lista; resumo em faixa com jantar; aviso de domingo mais curto.
- **Interações P06 e P07 (`60/60 OK`):**
  - P06-C PC: saudação acima do campo e o campo acima das sugestões; `Nova conversa` da lateral desligada sem conversa; pergunta em balão à direita, sem itálico; histórico na lateral; `Nova conversa` limpa e foca o campo.
  - P07: os testes anteriores passam com os atalhos na linha da busca.
- **Arquivo único:** `140/140` (a capa do P03-A agora tem fotos, no leque). Abre nas opções escolhidas. O compartilhar gera o PNG `1080 × 1920` também via `file://`.
- **Limites:** sem toque real em iOS/Android e sem leitor de tela. O menu de compartilhar foi simulado; não foi testado com o Instagram, o Facebook, o X ou o WhatsApp de verdade. Nenhum arquivo de produção alterado.

## Fase 2 · Onda 2 · 3ª rodada: P04 dias e celular, P03 recorte no compartilhar (07/12/2026)

- **Matriz P03 e P04 (`144/144 OK`).** P06 e P07 sem mudança nesta rodada (aprovados).
- **Interações P03 e P04 (`125/125 OK`):**
  - P04-A celular: `4 dias` no passo, `Salvar` como ícone ao lado do resumo, sem aviso de dia no topo e calendário só no chip do dia da Feria de Tristán Narvaja. A frase "Encaixe este num domingo." continua na parada.
  - P04-A PC: o passo grande é o primeiro item da lateral, com o número a 24 px ou mais, e é o único `+ dia` da tela. `+` vai a `5 dias` e mantém o foco.
  - P03: abre no destino inteiro e no nível da tela (`Uruguai, Viajante`). Trocar para `Montevidéu` e `Turista` refaz a prévia com a porcentagem da página. O arquivo sai como `viajador-album-uy-montevideu-turista-insta.png` e, sem Web Share, como `viajador-album-uy-turista-whatsapp.png`.
- **Inspeção dos cartões:** Stories (Montevidéu · Turista), post 4:5 (Uruguai · Explorador) e X 16:9 (Punta del Este · Viajante) sem texto sobreposto e com o alfinete no lugar certo.
- **Limites:** os mesmos da rodada anterior. Nenhum arquivo de produção alterado.

## Fase 2 · Onda 3 · P09 (Microinterações) e P11 (Estados vazios e chamadas) (07/12/2026)

- **Matriz P09 e P11 (`144/144 OK`):** 6 larguras (320 a 1440 px), claro e escuro, UY e RS, opções A, B e C.
  - Sem rolagem lateral, sem erro de JS e sem requisição externa.
  - Sem Service Worker, sem `transition: all`, sem caixa alta e sem 3ª fonte.
  - Nenhum texto menor que 13 px acima da dobra, sem emoji e sem travessão. A barra inferior tem bandeira.
- **Interações P09 (`390/390 OK`):** 12 combinações (3 opções × UY/RS × movimento normal e reduzido).
  - `Quero ir` com 3 toques rápidos fica ligado uma vez só. O foco fica no botão.
  - `Já fui` com toque duplo cola uma vez só, sem a dica de segurar.
  - Segurar 300 ms ou sair do botão cancela. Segurar 1 s tira do álbum, e `Desfazer` devolve com o foco no lugar certo.
  - `Espaço` segurado limpa o roteiro, com o foco no título, e `Desfazer` refaz.
  - Abas: as setas, `Home` e `End` mudam a aba e o painel. Na B, o sublinhado chega à aba e a pílula chega ao pilar.
  - Mapa: abre com o alfinete e o foco em `Fechar`. `Esc` fecha e devolve o foco ao botão do mapa.
  - Alvos de 44 px, nada gravado no `localStorage`. No RS, sem Ouvir, Mostrar nem sílaba.
- **Movimento reduzido:** transições e animações a `0s` (carimbo, pulo, check, sublinhado, FLIP do C), com o mesmo estado final. Só o enchimento de segurar continua andando, a 48% em 450 ms, porque é o aviso de progresso.
- **Foto 404 no P09:** as 6 fotos somem e fica o fundo do cartão, sem ícone de imagem quebrada.
- **Interações P11 (`324/324 OK`):** 12 combinações (3 opções × UY/RS × 390 e 1280 px).
  - Há 6 momentos e no máximo 1 botão principal por bloco.
  - Fim do dia vem do motor real, com paradas e a primeira de amanhã.
  - Busca: abre sem resultado, com 3 situações reais. `cafe` ou `chimarr` encontram resultados, e `Esc` limpa.
  - Instalar:
    - `Agora não` some com o cartão e põe o foco no bloco.
    - No iPhone, aparecem 2 passos e nenhum botão de instalar.
    - Sem suporte, aparece um texto honesto. Já instalado, não há cartão.
  - `Trocar para` muda o território, os números e mantém o foco.
  - Um só rodapé visível, sem repetir o menu. Nada gravado.
- **Limites:** sem toque real em iOS/Android e sem leitor de tela. A janela de instalação do navegador não aparece em teste automático, então foi simulada. Nenhum arquivo de produção alterado.

## Fase 2 · Onda 3 · Escolhas aplicadas: P09-A (Carimbo com expansão) e P11-A (07/12/2026)

- **Matriz P04, P09 e P11 (`216/216 OK`):** mesmos critérios da rodada anterior.
- **Interações P09 (`468/468 OK`):**
  - Na A, `Já fui` vira o carimbo e o botão cheio some. O carimbo é um botão de 44 px ou mais, e o foco fica nele.
  - Um segundo toque no mesmo ponto não duplica e não abre o mapa.
  - Segurar 700 ms tira do álbum (limite de 600 ms) e vibra 1 vez. Segurar 300 ms ou sair do botão cancela.
  - `Salvar` no `Seu roteiro` desenha o check (`tracar`) e mantém o foco. Os demais testes continuam passando.
- **P04:** `Salvar roteiro` desenha o check no celular (ícone) e no PC (botão). Interações `125/125 OK`.
- **Interações P11 (`348/348 OK`):** na busca sem resultado, `Perguntar ao GuIA` é o botão principal, vem antes das situações e leva a palavra buscada.
- **Arquivos únicos:** Onda 3 `84/84` e Onda 2 `140/140`, refeito com o check do P04.
- **Com a prontidão multi-território (`#145`) da outra sessão:** o `validar-onda3.mjs` dá 144/144 em UY e RS, 144/144 com os territórios de teste sp e ar e 7/7 interações, e os testes acima continuam passando.
- **Limites:** a vibração foi simulada (`navigator.vibrate`) e não foi testada num Android real; o iPhone não vibra. Nenhum arquivo de produção alterado.

## Fase 2 · Onda 3 · Prontidão multi-território de P09 e P11 (07/12/2026)

Chromium headless + Playwright, HTTP local, sem Service Worker. Script: [`scripts/validar-onda3.mjs`](scripts/validar-onda3.mjs), com os mesmos critérios do `validar-onda1.mjs`.

- **Matriz UY/RS (`144/144 OK`):** P09 e P11 × 3 opções × 6 viewports × claro/escuro × UY/RS.
- **Matriz SP/AR de teste (`144/144 OK`):** a mesma, com `sp` (sem artigo, contorno e bandeira) e `ar` (`artigo: "a"`) injetados só no navegador. Nenhuma preposição errada.
- **Interações (`7/7 OK`):**
  - P11 UY mostra "Depois do Uruguai, o Rio Grande do Sul".
  - Multi P11: RS aponta "São Paulo", com "expressões locais"; `Trocar` vai para SP com "Agora em São Paulo" e aponta "Depois de São Paulo, a Argentina", com "frases em espanhol" e "álbum de São Paulo".
  - Multi P09: o botão Território percorre `uy → rs → sp → ar → uy`; o rótulo do mapa não usa preposição errada.
  - P09 e P11 no RS sem `lang="es"`.
  - HTTP 404 nas fotos e troca offline sem erro de JS.
- **Inspeção visual:** P09 `390` claro SP, P11 `1440` escuro SP (opção B, selo vazio sem contorno) e P11 `390` claro UY.
- **Produção:** `node --test tests/*.test.mjs` 38/38 e `validar.py` 0 erros. Nenhum arquivo de produção alterado.
- **Limites:** só Chromium no Linux, sem leitor de tela e sem toque real (segurar para confirmar testado só com mouse pela sessão anterior).


## Fase 2 · Onda 3 · Aprovação: dica de como tirar do Já fui no P09-A (07/12/2026)

- **Matriz P09 (`72/72 OK`)** e **validador da Onda 3** (`144/144` UY e RS, `144/144` com sp e ar de teste, `7/7` interações).
- **Interações P09 (`496/496 OK`):**
  - Na A, a dica aparece só no cartão carimbado. Ao carimbar outro lugar, vai para o cartão novo, e o aviso diz "segure o carimbo".
  - O carimbo tem a legenda "Segure para tirar do álbum".
  - Depois de tirar um carimbo segurando, a dica some. B e C não mostram a dica.
- **Arquivo único da Onda 3:** `84/84`.
- **Limites:** os mesmos de antes. Nenhum arquivo de produção alterado.

## Fase 2 · Integração da P09-A, P11-A no Falar e app da Fase 2 (08/12/2026)
- **P09-A integrada:** P03-A 138/138 (com P04), P05-A 128/128 (390 e 1440 px, UY/RS, movimento normal e reduzido) e 23/23, P09 556/556.
  - Segurar 600 ms tira, com vibração (simulada) e `Desfazer`.
  - Toque curto, Enter ou Espaço oferecem `Tirar do álbum` com o foco no botão; Esc devolve o foco.
  - A dica some depois do primeiro uso.
- **P07:** busca sem resultado no padrão P11-A, 78/78 (A/B/C, UY/RS, 390 e 1280 px). Interações P06/P07 60/60.
- **Aba:** o sublinhado cresce do meio em P05 e P07 (medido: escala menor que 1 logo após o toque e 1 depois).
- **Matriz visual:** 504/504, em 7 protótipos × 6 larguras (320 a 1440 px) × claro/escuro, sem rolagem lateral, sem texto menor que 13 px acima da dobra, sem `ALL CAPS`, emoji, travessão, fonte mono ou `transition: all`.
- **Validadores da outra sessão:**
  - `validar-onda1.mjs`: 144/144, 144/144 (territórios fictícios) e 16/16.
  - `validar-onda3.mjs`: 144/144, 144/144 e 7/7.
- **App ([app.html](app.html) e arquivo único):** 62/62 em cada forma, no celular e no PC.
  - Abre no Explorar, a foto abre a ficha certa e a barra leva às 4 telas com o pilar marcado e o foco no menu.
  - Trocar para o RS leva Álbum, Falar e ficha junto, sem `Ouvir`/`Mostrar` no RS.
  - Nada gravado, sem erros de JS.
- **Não testado:** aparelho real, VoiceOver e TalkBack ligados, vibração real.

