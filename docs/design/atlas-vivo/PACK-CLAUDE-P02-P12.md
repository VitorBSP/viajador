# Pack de Continuidade para Claude Code — Atlas Vivo (`P02` a `P12`)

> **Status oficial (06/12/2026):** **P01 (`Explorar`) está APROVADA** na direção **Concierge de Bordo** (`Finalista 2` de `P01_explorar-cinematografico/prototipo_p01_finalistas_gemini.html?finalista=2`).
> Este documento é a fonte de verdade para o **Claude Code** continuar a **Fase 2** (`P02` → `P12`) na branch `design/atlas-vivo` com 100% de coerência visual, arquitetural e de qualidade.

---

## 1. Regras Inegociáveis da Branch `design/atlas-vivo` (Fase 2)

1. **Zero alterações em produção durante a Fase 2:** NÃO editar `index.html`, `app.js`, `styles.css`, `sw.js`, `manifest.webmanifest`, `data/*.js`, `img/`, `tests/` nem `.github/workflows/pages.yml`. Todo protótipo vive isolado em `docs/design/atlas-vivo/Pxx_.../prototipo.html`.
2. **NÃO fazer merge** de `design/atlas-vivo` na `main`. A integração em produção (Fase 3) acontecerá em PR separado após aprovação explícita do Vítor.
3. **Stack obrigatório:** **HTML + CSS + JS puro** (zero React, zero Tailwind, zero Framer Motion, zero CDN externa, zero Google Fonts remota obrigatória, zero registro de Service Worker nos protótipos).
4. **Invariantes do produto real (`v1.50`):**
   - **5 pilares** na navegação: `Explorar`, `Falar` *(UY)* / `Vocabulário` *(RS)*, **`GuIA` elevada no centro** (mobile `< 960 px`), `Roteiro`, `Álbum`.
   - **1 território ativo por sessão** (`uy` ou `rs` via `data/uy.js` e `data/rs.js`; no app real `viajador:pais` + reload). Nunca inventar países, atrações, horários de funcionamento, datas de visita ou tempos de trânsito fictícios.
   - **Dados, fotos e contornos reais:** ler `../../../../data/uy.js`, `../../../../data/rs.js`, `../../../../img/guia/{id}.jpg` (com fallback `.sem-foto` em erro HTTP `404`) e usar os paths geográficos reais `CONTORNOS` (copiados do protótipo P01).
   - **Zero emojis na UI** (usar apenas SVGs inline limpos).
   - **Offline-first honesto:** catálogo, fotos e ferramentas funcionam sem rede; apenas a **GuIA** depende de internet e deve exibir estado explícito quando offline.

---

## 2. Contrato Visual Travado pela P01 (`Concierge de Bordo`)

**Referência viva obrigatória (abrir e ler antes de codar):**
- `docs/design/atlas-vivo/P01_explorar-cinematografico/prototipo_p01_finalistas_gemini.html` (modo `?finalista=2`)
- `docs/design/atlas-vivo/DESIGN.md`
- `docs/design/atlas-vivo/REFERENCIAS.md`

### Tokens CSS exatos (herdar sem desvio em P02–P11)

```css
:root {
  color-scheme: light;
  --bg-primary: #F8F6F1;        /* Alabastro quente de galeria */
  --bg-secondary: #EFECE5;      /* Rodapé desktop / superfícies secundárias */
  --bg-elevated: #FFFFFF;       /* Cards, inputs, diálogos, barra inferior */
  --text-primary: #162032;      /* Tinta */
  --text-secondary: #4B5968;    /* Texto secundário (WCAG AA) */
  --border-sutil: #E3DDD1;      /* Linhas finas 1px / separadores */

  --brand-passaporte: #103269;  /* Ação global principal */
  --brand-passaporte-hover: #18448C;
  --brand-dourado: #F2C96B;     /* Acento pontual / CTA sobre escuro / GuIA */
  --territorio: #2F6E96;        /* Acento editorial UY (nunca em botão global/foco) */
  --territorio-soft: #E7F1F7;
  --success: #1F5B3E;           /* Já fui / GPS ativo / concluído */
  --success-bg: #E3F3EA;
  --chip-active-bg: #E6EEFB;
  --action-text: #103269;
  --warning: #8C5300;
  --focus: #1B4B99;

  --font-serif: Fraunces, "Iowan Old Style", Georgia, "Times New Roman", serif;
  --font-sans: Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;

  /* Disciplina estrita de 3 tamanhos no corpo (zero < 13px acima da dobra) */
  --text-heading: clamp(1.5rem, 2.4vw, 2rem);
  --text-body: 0.9375rem;       /* 15px */
  --text-sm: 0.8125rem;         /* 13px */

  --ease: cubic-bezier(0.22, 1, 0.36, 1);
  --dur: 180ms;
  --grain-opacity: .018;
}
:root[data-pais="rs"] { --territorio: #2E5D40; --territorio-soft: #E4EFE8; }
:root[data-tema="escuro"] {
  color-scheme: dark;
  --bg-primary: #0C0E13;        /* Obsidiana */
  --bg-secondary: #07080B;
  --bg-elevated: #141821;
  --text-primary: #F5F3EE;
  --text-secondary: #A6B4C9;
  --border-sutil: rgba(255, 255, 255, .12);
  --territorio: #87BFE0;        /* RS escuro: #7BC99A */
  --territorio-soft: #172738;   /* RS escuro: #142B20 */
  --success: #81D6A4;
  --success-bg: #132C20;
  --chip-active-bg: #1C2B47;
  --action-text: #B7D2FF;
  --warning: #F2C96B;
  --focus: #8BB4FF;
}
```

### Disciplina `gemini-frontend-design` (obrigatória em todos os próximos Ps)

- **Máx. 2 famílias de fonte:** `Fraunces` (títulos editoriais em itálico suave ou bold) + `Inter` (UI/corpo) com `font-variant-numeric: tabular-nums` para coordenadas, minutos, contadores e distâncias. **Nunca adicionar 3ª fonte monospace.**
- **Zero poluição decorativa:**
  - Sem eyebrows `ALL CAPS` em cima de `<h1>`/`<h2>`.
  - Sem badges/pílulas decorativas tampando fotografias (tempo, cidade e status vão em linha tipográfica limpa abaixo do título).
  - Sem caixas aninhadas (`card dentro de card`); agrupar metadados com respiro e linhas finas de `1 px` (sólidas ou `dashed` no estilo Revista de Bordo).
  - Sem numeração decorativa (`01`, `02`), sem bolinha piscando ociosa, sem paredes de botões (máx. **1 CTA principal** por bloco).
  - Texto enxuto no mobile e desktop (nada de coordenadas ou links CC poluindo a capa; atribuição Wikimedia e coordenadas ficam completas dentro da ficha do lugar e nos créditos do rodapé).
  - Zero travessão (`—`) em textos gerados de UI (preservar literalmente strings vindas de `data/uy.js` e `data/rs.js`).
- **Abertura certa por tipo de tela:**
  - `Explorar` (P01) e `Álbum` (P03) privilegiam fotografia e respiro editorial.
  - **`Falar` (P07), `Roteiro` (P04) e `GuIA` (P06) abrem direto na ferramenta útil**, sem hero banner gigante desperdiçando a dobra na rua.
- **Movimento e acessibilidade:** apenas `transform`, `opacity`, `color`, `background-color`, `border-color` em `180ms cubic-bezier(0.22, 1, 0.36, 1)` (nunca `transition: all`), `@media (prefers-reduced-motion: reduce)` desligando transições, alvos de toque `>= 44 × 44 px` e foco restaurado ao fechar modais com `Escape`.

---

## 3. Roteiro Priorizado para `P02` a `P12`

Execute **um P por vez** (ou em pares fortemente acoplados), sempre validando com Playwright e atualizando `VALIDACAO.md` e `DECISOES.md` antes de passar ao próximo.

### Onda 1 — Fechar navegação e leitura de lugar (`P02` + `P05`)

1. **`P02` · Seletor Territorial (Atlas Interativo)** → `docs/design/atlas-vivo/P02_atlas-interativo/prototipo.html`
   - **Briefing base:** `P02_atlas-interativo/BRIEFING.md` (confrontar com `app.js` real).
   - **Direção aprovada:** acionado pelo seletor de território na topbar do `Concierge de Bordo`, abre um **sheet/modal editorial limpo** mostrando os territórios realmente disponíveis (`Uruguai` e `Rio Grande do Sul`) com contorno SVG real (`CONTORNOS`), contagem real de lugares e cidades/regiões lida de `uy.js`/`rs.js`, destaque claro do território ativo e confirmação limpa da troca (preservando 1 território por sessão).
   - **O que evitar:** não inventar países indisponíveis como se estivessem prontos (se mostrar "Em breve", deixar claramente inativo e sem números fictícios); não quebrar o foco de teclado (`Escape` restaura foco no seletor).

2. **`P05` · Ficha Editorial de Detalhes** → `docs/design/atlas-vivo/P05_detalhes-editoriais/prototipo.html`
   - **Briefing base:** `P05_detalhes-editoriais/BRIEFING.md` + `#dlg-lugar` já validado em P01 + abas reais da ficha em `app.js`.
   - **Direção aprovada:** sheet/página de detalhe no estilo `Concierge de Bordo`: fotografia limpa `16:10` (fallback `.sem-foto`), título em `Fraunces`, linha limpa `cidade · coordenadas (tabular-nums)`, crédito Wikimedia completo com link CC, resumo, história, dica `"Repare"`, ações tátil/claras **`Quero ir`** e **`Já fui`** (com checkmark SVG), e atalho `"Ver no mapa"` / `"Ouvir"` quando aplicável.

### Onda 2 — Pilares diários de viagem (`P03` → `P04` → `P06` → `P07`)

3. **`P03` · Álbum / Passaporte ("Por onde andei")** → `docs/design/atlas-vivo/P03_album-passaporte/prototipo.html`
   - **Briefing base:** `P03_album-passaporte/BRIEFING.md` + `docs/PROPOSTA-ROTEIRO-E-ALBUM.md`.
   - **Direção aprovada:** reaproveitar estritamente o schema real (`viajador:fui:{pais}` — sem inventar datas de visita ou categorias). Unir a galeria fotográfica limpa do `Concierge de Bordo` com **carimbos táteis sutis** (*Designeer · stamps*) nos lugares visitados, barra de progresso honesta (`X de 63 lugares`), filtro por cidade/região real em abas sublinhadas e estado vazio acolhedor (alinhado a P11).

4. **`P04` · Roteiro Cartográfico** → `docs/design/atlas-vivo/P04_roteiro-cartografico/prototipo.html`
   - **Briefing base:** `P04_roteiro-cartografico/BRIEFING.md` + lógica real de `montarRoteiro()` em `app.js` (teto de 25% de estrada, turnos manhã/tarde/noite, `minutos`, `prioridade: obrigatorio`, trilha SVG offline).
   - **Direção aprovada:** **abertura direta na ferramenta** (sem hero gigante). Cabeçalho de resumo no estilo **Revista de Bordo** (linhas finas pontilhadas com dias, paradas, tempo estimado real e teto de estrada), linha do tempo limpa por dia/turno + **Chapter Scrubber** discreto na margem direita do desktop (`>= 1280 px`, sem números `01/02` decorativos) para saltar entre dias, e trilha SVG cartográfica limpa.

5. **`P06` · GuIA (Identidade e Conversa)** → `docs/design/atlas-vivo/P06_guia-identidade/prototipo.html`
   - **Briefing base:** `P06_guia-identidade/BRIEFING.md` + `docs/TOM-DE-VOZ.md` + comportamento real de `app.js` (RAG client-side, anel de cota `30/dia`, cartões automáticos de lugares citados, `429`, modo offline).
   - **Direção aprovada:** **abertura direta na conversa**. Identidade visual coerente com `Passaporte #103269` + `Ouro #F2C96B`, status semântico limpo (`Online` / `Pensando` / `Offline · requer rede`, sem pulsação ociosa), sugestões reais de perguntas ligadas ao território ativo (UY vs RS), cartões clicáveis de lugares citados no estilo `Concierge de Bordo` e estado offline honesto (mostrando que o resto do app segue offline).

6. **`P07` · Falar na Rua / Vocabulário** → `docs/design/atlas-vivo/P07_falar-na-rua/prototipo.html`
   - **Briefing base:** `P07_falar-na-rua/BRIEFING.md` + `app.js` (`speechSynthesis`, Modo Mostrar em tela cheia com zoom/girar/Wake Lock, conversor `#/conversor` BRL↔UYU).
   - **Direção aprovada:** **abertura direta na busca e situações** (sem hero gigante), zero emojis estruturais, diferenciando claramente **`Falar` (UY, espanhol + pronúncia + áudio)** vs **`Vocabulário` (RS, expressões gaúchas em PT-BR)**. Adicionar **onda sonora viva discreta** (*Ruixen Live Waveform* em CSS/SVG puro, respeitando `prefers-reduced-motion`) no botão de ouvir enquanto `speechSynthesis` estiver falando, e Modo Mostrar de alto contraste acessível por `Enter`/`Tab`/`Escape` com retorno de foco.

### Onda 3 — Acabamento transversal (`P09`, `P10`, `P11`, `P08`/`P12`)

- **`P09` (Microinterações):** aplicar diretamente em `P02–P07` (checkmark SVG ao salvar/visitar, transição de abas sublinhadas, `Hold to Delete` apenas em limpar roteiro/desmarcar álbum) — sem criar efeitos pesados.
- **`P10` (Desktop Próprio):** já integrada ao layout de cada P (`>= 960 px`: topbar 1 linha, grades largas, `Chapter Scrubber` quando útil e rodapé tipográfico `Viajador`). Não criar fork separado.
- **`P11` (CTAs e Estados Vazios):** validar estados vazios honestos em P03/P04/P06/P07 + 1 card calmo e discreto de instalação do PWA offline (sem modal intrusivo na dobra).
- **`P08` (Ilustrações):** escopo mínimo (SVGs inline leves como `CONTORNOS` e marca, sem inflar cache PWA).
- **`P12` (Abertura):** **adiada/simplificada** — nunca criar splash screen bloqueante.

---

## 4. Checklist Obrigatório de Validação por Protótipo (Playwright)

Antes de considerar qualquer `Pxx/prototipo.html` pronto, rodar Playwright em servidor HTTP local isolado (`127.0.0.1`, sem SW):

- [ ] **Matriz 12/12:** `320, 360, 390, 768, 1024, 1440 px` × `claro` e `escuro` (`scrollWidth <= innerWidth`, zero `console.error`/`pageerror`, zero requisição externa, zero SW, `1` aba ativa por navegação, barra inferior da GuIA sem encobrir o rodapé até `959 px`).
- [ ] **Zero `< 13 px` acima da dobra** (fora `.v-bottom-nav` e `.sr`), zero `transition: all`, zero travessão em copy gerada, zero 3ª fonte monospace.
- [ ] **Troca de território `UY ↔ RS`:** fotos, textos, contornos e rótulo `Falar ↔ Vocabulário` atualizam com dados reais.
- [ ] **Interações e teclado:** `Tab`/`Shift+Tab`, `Enter`/`Espaço`, `Escape` fechando diálogos e restaurando o foco no botão de origem.
- [ ] **Fallback HTTP `404` sem foto** + **modo `offline`** + **`prefers-reduced-motion: reduce`** (`transitionDuration: 0s`).
- [ ] **Inspeção visual humana das capturas** (`1440 px` claro/escuro + `390 × 844 px`) e registro factual em `docs/design/atlas-vivo/VALIDACAO.md` e `docs/design/atlas-vivo/DECISOES.md`.

---

## 5. Prompt Pronto para Colar no Claude Code

```text
Estamos na branch `design/atlas-vivo` do Viajador. A Fase 1 já foi concluída e a P01 foi aprovada na direção **Concierge de Bordo** (`Finalista 2`).

Antes de escrever qualquer código, leia obrigatoriamente:
1. `docs/design/atlas-vivo/PACK-CLAUDE-P02-P12.md` (contrato visual travado, regras `gemini-frontend-design`, roteiro e checklist)
2. `docs/design/atlas-vivo/DECISOES.md` e `docs/design/atlas-vivo/WORKFLOW.md`
3. `docs/design/atlas-vivo/P01_explorar-cinematografico/prototipo_p01_finalistas_gemini.html` (modo `?finalista=2`, que define nossa identidade visual exata)
4. Os briefings da onda atual e os trechos reais correspondentes em `app.js`, `styles.css`, `index.html`, `data/uy.js` e `data/rs.js`.

Tarefa agora: executar a Fase 2 da **Onda 1 (`P02 · Seletor Territorial` e `P05 · Ficha Editorial`)** — criando protótipos isolados em `docs/design/atlas-vivo/P02_atlas-interativo/prototipo.html` e `docs/design/atlas-vivo/P05_detalhes-editoriais/prototipo.html`.

Restrições obrigatórias:
- Herdar fielmente os tokens, tipografia (máx. 2 fontes `Fraunces` + `Inter` com `tabular-nums`), respiro e disciplina anti-poluição do `Concierge de Bordo` (zero eyebrows `ALL CAPS`, zero badges sobre fotos, zero caixas aninhadas, texto enxuto no mobile/desktop, zero emojis na UI).
- HTML/CSS/JS puro, 100% dados/fotos/contornos reais (`uy.js`, `rs.js`, `img/guia/`, `CONTORNOS`), 1 território ativo, barra inferior elevada da GuIA preservada, zero CDN e zero Service Worker.
- NÃO tocar em nenhum arquivo de produção (`index.html`, `app.js`, `styles.css`, `sw.js`, `manifest.webmanifest`, `data/`, `.github/workflows/pages.yml`) e NÃO fazer merge.
- Validar com Playwright nos 6 viewports (`320–1440 px`) × claro/escuro + UY/RS + teclado/`Escape` + HTTP 404 + offline + `prefers-reduced-motion`, inspecionar visualmente as capturas desktop e mobile, e registrar a evidência real em `VALIDACAO.md` e `DECISOES.md`.
```
