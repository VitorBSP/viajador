# Registro de decisões — Atlas Vivo

Auditoria da Fase 1 concluída em 04/12/2026 contra a `main` (`a622642`, `v1.50`). **P01 aprovada em 06/12/2026 na direção `Concierge de Bordo` (Finalista 2 com skill `gemini-frontend-design`)**. Fase 2 continua em [PACK-CLAUDE-P02-P12.md](PACK-CLAUDE-P02-P12.md) para os próximos Ps (`P02–P12`). Nenhuma alteração de produção foi integrada ainda (Fase 3 exige PR separado).

| Proposta | Estado | Alternativa | Justificativa | Arquivos aprovados | Pendências | Impacto técnico | Conflitos/Dependências | Caminho do protótipo |
|---|---|---|---|---|---|---|---|---|
| P01 | **Direção visual aprovada (Fase 2 concluída)** | **Finalista 2 · Concierge de Bordo** *(Luxury Concierge + Revista de Bordo + skill `gemini-frontend-design`)* | Abertura arejada com 3 grandes retratos (`24 px`) de cidades reais distintas (`1:1` nítido hoje mesmo com fotos `500 px`), busca limpa com abas sublinhadas, grade sem badges sobre fotos, split editorial aberto de Revista de Bordo, máx. 2 fontes (`Fraunces` + `Inter` com `tabular-nums`), texto enxuto no mobile/desktop, 1 território ativo e barra elevada da GuIA preservada. | Protótipo oficial isolado aprovado; produção aguarda Fase 3 | Integrar em Fase 3 (PR separado) após alinhar P02–P10 no mesmo contrato visual | HTML+CSS+JS em `index.html`, `styles.css`, `app.js` (Explorar) | Define o contrato visual base para P02–P11 | [prototipo_p01_finalistas_gemini.html](P01_explorar-cinematografico/prototipo_p01_finalistas_gemini.html) (`?finalista=2`) |
| P02 | **Aprovada: A · Atlas (Onda 1). No app, é a abertura do Explorar** | Ajustar · seletor `Para onde é a viagem?` (sheet no celular, modal de 2 colunas no PC) | Atlas com os 2 `CONTORNOS` reais na relação geográfica verdadeira (RS ao norte do UY) e os pontos reais do guia; lista paralela de rádios nativos (teclado e toque, sem arrastar); 1 CTA (`Trocar para X` / `Continuar no X`); números reais (63 lugares · 6 cidades / 109 lugares · 8 regiões). Sem países `em breve`. | 06/12/2026 | Aprovar e seguir para Onda 2; na Fase 3 trocar o re-render do protótipo pelo `viajador:pais` + `reload` real | HTML+CSS+JS (topbar, seletor) | Herda tokens da P01; usa `CONTORNOS` | [prototipo.html](P02_atlas-interativo/prototipo.html) (`?opcao=a\|b\|c&pais=uy\|rs&tema=claro\|escuro`) |
| P03 | **Aprovada: A (Onda 2), com o carimbo de segurar da P09-A** | Ajustar (reaproveitar `viajador:fui:{pais}`, mosaico + carimbos táteis sem inventar datas) | Schema real não guarda datas nem categorias; figurinhas nascem de dados/fotos reais com fallback offline. | — | Protótipo isolado + contrato comum com P04/P05/P09 | HTML+CSS+JS (`album`, storage) | P01/P02/P04/P05/P09 | [sketch](P03_album-passaporte/exemplo.html); alvo: `P03_album-passaporte/prototipo.html` |
| P04 | **Aprovada: A (Onda 2), apagar roteiro salvo segurando** | Ajustar (abertura direta na ferramenta, turnos/`minutos`/teto 25% reais + resumo Revista de Bordo + `Chapter Scrubber` desktop) | Catálogo tem `minutos`, `turno` e `coords`; respeitar `montarRoteiro()` sem inventar horários/trânsito nem desperdiçar dobra com hero gigante. | — | Protótipo isolado + validação Playwright | HTML+CSS+JS (`roteiro`) | P01/P03/P05/P10 | [sketch](P04_roteiro-cartografico/exemplo.html); alvo: `P04_roteiro-cartografico/prototipo.html` |
| P05 | **Aprovada: A · Ficha (Onda 1), com o carimbo de segurar da P09-A** | Ajustar · ficha editorial (página inteira no celular, modal 2 colunas no PC com foto e ficha técnica fixas) | Foto limpa `16:10` com crédito Wikimedia completo; nome, `cidade · coordenadas` em `tabular-nums`, resumo; `Quero ir`/`Já fui` (data do dia, como no app); `Ouvir a história` e `Ver no mapa` offline; abas reais `História · Repare · Frases/Palavras · Fontes` com setas/Home/End. RS sem espanhol, sem Ouvir/Mostrar e sem pronúncia. Sem horário ou preço inventado. | 06/12/2026 | Aprovar e seguir para Onda 2 (P03 usa o mesmo `Já fui`) | HTML+CSS+JS (`ficha` em `app.js`) | P01/P03/P04/P09 | [prototipo.html](P05_detalhes-editoriais/prototipo.html) (`?opcao=a\|b\|c&pais=uy&lugar=teatro-solis`) |
| P06 | **Aprovada: C (Onda 2)** | Ajustar (abertura direta na conversa + identidade GuIA + anel de cota `30/dia` + cartões de lugares + estado `Online`/`Offline` limpo) | GuIA requer rede (`/api/guia`); manter aviso offline claro, zero pulsação ociosa e tom de voz de `docs/TOM-DE-VOZ.md`. | — | Protótipo isolado + validação Playwright | CSS+HTML+JS (`ia` em `app.js`) | P05/P07/P10 | [sketch](P06_guia-identidade/exemplo.html); alvo: `P06_guia-identidade/prototipo.html` |
| P07 | **Aprovada: C (Onda 2)** | Aprovar com ajustes (abertura direta nas frases, `Falar` UY vs `Vocabulário` RS, onda sonora viva em `speechSynthesis`, Modo Mostrar acessível, zero emojis) | Já existe `speechSynthesis` + `mostrar`; elevar legibilidade na rua e feedback tátil de áudio. | — | Protótipo isolado + validação Playwright | HTML+CSS+JS (`falar` em `app.js`) | P06/P09/P10 | [sketch](P07_falar-na-rua/exemplo.html); alvo: `P07_falar-na-rua/prototipo.html` |
| P08 | Escopo enxuto | Adiar / enxugar (somente SVGs inline leves: `CONTORNOS`, marca e ícones, sem peso extra no cache PWA) | Evitar explosão de assets ou problemas de licença; reaproveitar SVGs inline. | — | Validar apenas assets inline leves quando necessário | Assets/SVG + `app.js` | P02/P03/P11 | [sketch](P08_ilustracoes-autorais/exemplo.html) |
| P09 | **Aprovada: A · Carimbo com expansão (Onda 3), integrada em P03, P04 e P05** | Ajustar (microinterações explícitas `180ms cubic-bezier(0.22, 1, 0.36, 1)`, checkmark SVG, `Hold to Delete` apenas em ações destrutivas, `prefers-reduced-motion`) | Feedback tátil sutil sem bloquear interação nem atrasar leitura; zero `transition: all`. | — | Integrar como contrato transversal nos protótipos P02–P07 | Só CSS + ajustes pontuais JS | P01–P07 | [sketch](P09_microinteracoes/exemplo.html) |
| P10 | Integrada em P01–P07 | Ajustar (layout desktop integrado nas propostas P01–P07 + rodapé tipográfico `Viajador` só em `>= 960 px`, sem fork separado) | Desktop já validado em P01 com topbar 1 linha, `Chapter Scrubber` e rodapé editorial; replicar nas demais telas sem duplicar lógica. | — | Garantir paridade desktop em P02–P07 | CSS responsivo + ajustes HTML | P01–P07/P09 | [sketch](P10_desktop-proprio/exemplo.html) |
| P11 | **Aprovada: A · A estrada te espera (Onda 3); ainda não levada para P03, P04, P06 e P07** | Ajustar (estados vazios honestos + convite discreto de instalação PWA offline sem popup intrusivo) | Manter tom editorial calmo do `Concierge de Bordo` e zero banner agressivo na dobra. | — | Protótipo isolado / revisão nos estados vazios de P03–P07 | HTML+CSS+JS | P03/P06/P07/P10 | [sketch](P11_ctas-e-estados-vazios/exemplo.html) |
| P12 | Adiada / simplificada | Adiar / simplificar (sem splash screen bloqueante; carregamento imediato e `prefers-reduced-motion`) | Abertura longa penaliza reabertura rápida na rua e conflita com performance offline-first. | — | Mantida fora do escopo prioritário | HTML+CSS+JS (abertura) | — | [sketch](P12_abertura-cinematografica/exemplo.html) |

## Decisões da Onda 1 (P02 e P05, 06/12/2026)
- **P02 · troca sem reload no protótipo:** o app real grava `viajador:pais` e recarrega. O protótipo só re-renderiza e atualiza `?pais=` para não tocar no `localStorage` de quem testa; na Fase 3 vale o fluxo real (mesma chave, sem chave nova).
- **P02 · nada de destinos fictícios:** o seletor mostra só os 2 territórios que existem nos dados. Nenhum país `em breve`, nenhum número inventado.
- **P02 · mapa como apoio, lista como controle:** o atlas é clicável, mas a escolha acessível é o grupo de rádios nativos (setas, Espaço, toque). Rótulos do mapa somem abaixo de `768 px` para não cair abaixo de `13 px`.
- **P02 · offline:** a nota do rodapé muda para `Sem internet agora. Os dois destinos abrem do aparelho; só a GuIA espera a rede.` e a troca continua funcionando.
- **P05 · ordem no celular:** foto, crédito, nome, resumo, ações; a ficha técnica (tempo, prioridade, conferido em) desce para depois das ações. No PC ela fica na coluna fixa da foto.
- **P05 · Já fui igual ao app:** grava a data do dia, tira o lugar do `Quero ir` e esconde esse botão; o check se desenha só no instante da marcação (P09). Estado em memória no protótipo; na Fase 3 usa `viajador:quero-ir:{pais}` e `viajador:ja-fui:{pais}` já existentes.
- **P05 · sem foto:** degradê Passaporte para o acento do território com o contorno real e o pino do lugar (`Sem foto local deste lugar`), e o crédito some. Vale para os 32 lugares sem foto e para HTTP 404.
- **Travessão nos dados (07/12/2026):** nos protótipos P01, P02 e P05, todo `—` vindo de `uy.js`/`rs.js` vira `-` ao carregar (só em memória; `data/` e o `localStorage` do app não mudam). Os 29 casos estão em `nome`, `alternativa`, `ex`, `uso`, `pt`, quiz e roteiro; nenhum em `es`. Na implementação v2, trocar direto nos dados exige migrar `Já fui`/`Quero ir` dos 2 nomes de lugar e manter `nome` = `alternativa` no roteiro. O texto da interface do P01 também passou a usar `-`.

## Opções de teste da Onda 1 (06/12/2026)
Base: avaliação das fontes em [REFERENCIAS.md](REFERENCIAS.md#avaliação-de-06122026-claude-code--sites-e-skills-por-p). As três opções usam os mesmos dados, tokens e regras; muda a forma.
- **P02-A · Atlas:** o seletor validado, agora com o mapa aproximando do destino escolhido e legenda viva (R02).
- **P02-B · Duas capas:** a foto real de cada destino é a escolha (S03, Hallmark); números e crédito embaixo da foto, nada sobre ela.
- **P02-C · Troca direta:** controle segmentado no topo, troca na hora, aviso com `Desfazer` por 8 s; sem janela (Impeccable). No app real o Desfazer recarrega de volta.
- **P05-A · Ficha:** modal validado; citação sem barra lateral e onda no `Ouvir` enquanto lê (R07).
- **P05-B · Gaveta:** celular abre na altura do meio com a lista visível; alça ou arraste levam à altura cheia; arrastar para baixo fecha por distância ou velocidade (R03, Emil Kowalski). PC: painel lateral à direita.
- **P05-C · Página:** sem modal; seções em sequência (História, Repare, Frases/Palavras, Fontes) e índice "Nesta página" que acompanha a leitura no PC; `Voltar` do navegador e `Escape` voltam à lista com foco e rolagem preservados (S03, Impeccable).
- **Correções em todas:** todas as transições em `180 ms`; rótulos da barra inferior e do aviso sem quebra no meio da palavra em `320 px`.

## Escolhas da Onda 1 (07/12/2026)
- **P02 = A · Atlas**, com os ajustes:
  - legenda viva também no celular;
  - pontos de `Já fui` (ponto verde cheio) e `Quero ir` (anel dourado) no mapa de cada destino, com contagem na legenda e na lista. O estúdio alterna `Marcas: exemplo` (padrão, 3 obrigatórios como fui e 4 como quero), `do aparelho` (só LÊ `viajador:ja-fui:{cod}` e `viajador:quero-ir:{cod}`) e `nenhuma`;
  - lista mais curta no celular: só nome e números, sem a linha de cidades;
  - tocar no mapa ou na linha da lista (ou Enter no rádio) já troca, sem botão; o aviso traz `Desfazer` e o foco volta ao seletor. As setas só pré-visualizam.
- **P05 = A · Ficha**, com os ajustes:
  - foto 60/40 no PC (`>= 960 px`);
  - abas viram acordeão no celular (`< 768 px`), com História aberta;
  - `Quero ir` e `Já fui` fixos no pé da ficha enquanto rola;
  - setas `anterior` / `próximo` dentro da mesma cidade, na ordem do guia, sem fechar a ficha (foco fica na seta, rolagem volta ao topo, leitor de tela anuncia o lugar);
  - check do `Já fui` maior (20 px, traço 2,4), botão marcado com fundo de sucesso e um pulo curto no instante da marcação (P09).
- **Geral:**
  - **Fontes empacotadas:** `Fraunces` (normal e itálico) e `Inter`, variáveis, subconjunto latino, `woff2` de `@fontsource-variable` 5.3.1, licença OFL, em [fontes/](fontes/) (cerca de 130 KB no total) e ligadas em P02, P05, P06 e P07. Na Fase 3 os 3 arquivos entram no app, no `NUCLEO` do `sw.js`, com subida de versão.
  - **Bandeira do destino na barra inferior:** no canto do ícone de Explorar, com `, destino {nome}` para leitor de tela. Aplicada em P02, P05, P06 e P07.
- **Próximas:** P03 (Álbum) e P04 (Roteiro) podem começar, porque dependiam da forma da ficha.

## Onda 2 · opções de teste (P06 e P07, 07/12/2026)
Mesmos tokens, dados e regras das ondas anteriores; aguardando escolha.
- **P07-A · Cartões:** espanhol, pronúncia, tradução e dica num cartão com `Ouvir`, `Mostrar` e `Salvar`. No PC, índice de situações fixo à esquerda e cartões em 2 colunas.
- **P07-B · Uma por vez:** um cartão grande com `‹ Ouvir ›`, arraste e setas do teclado, `n de N`. No PC, lista ao lado.
- **P07-C · Mostrar primeiro:** linhas compactas; no celular o toque abre `Mostrar` direto. No PC, painel de alto contraste ao lado (1º clique escolhe, 2º abre).
- **Comum ao P07:** abre direto na ferramenta; busca sem acento; atalhos Banheiro, Conta, Foto e Ajuda (UY); `Mostrar` em tela cheia com alto contraste, ajuste de tamanho, giro e tela sempre acesa onde houver; voz anima só quando começa de fato e avisa se não houver voz em espanhol. No RS, nada de `Ouvir`, `Mostrar` ou pronúncia.
- **P06-A · Estrela:** avatar estrela dourada sobre Passaporte; resposta em texto editorial; a estrela só gira enquanto pensa.
- **P06-B · Bússola:** a agulha aponta para o primeiro lugar citado; respostas com minimapa do contorno real e pinos; no PC, painel "Mapa da conversa".
- **P06-C · Pato viajante:** avatar do pato de `img/duck-loading.webp`; caderno de perguntas, cartões de lugar com foto e sugestões por tema; no PC, índice "Nesta conversa".
- **Comum ao P06:** sem IA no protótipo. A resposta é montada com o texto real do guia e diz isso (`Demonstração: resposta montada com o texto do guia, sem IA.`); cota de 30 por dia; estado sem internet pelo estúdio e pelos eventos reais do navegador.

## Prontidão multi-território de P02 e P05 (07/12/2026)
Preparação para `ar` e `sp` (`#145`), sem criar nenhum território agora e sem tocar em `data/`.
- **Lista dos dados:** os destinos vêm de `Object.values(window.VIAJADOR.paises)` (filtrando objetos com `codigo` e `lugares`), na ordem em que os arquivos carregam. O território inicial sem `?pais=` é o primeiro da lista, não mais `uy` fixo. No P05, o botão Território percorre a mesma lista.
- **Preposições pelo `artigo` do `data/SCHEMA.md`:** um único `prep(p, "em" | "de" | "a")` cobre `o`, `a`, `os` e `as`, e sem artigo escreve `em São Paulo`, `de São Paulo`. Substitui os ternários `o`/`a`, que escreveriam `na São Paulo`.
- **Fallbacks sem arte própria:** sem `BANDEIRAS[cod]`, nenhuma bandeira (o `p.bandeira` dos dados é emoji e a UI não usa emoji). Sem `CURTO[cod]`, a sigla vem do código (`SP`). Sem `CONTORNOS[cod]`, um pino neutro no lugar do contorno na lista, e o território fica fora do atlas. Quando ele é o destino escolhido, o desenho do atlas sai e ficam só a legenda e as marcas, para o mapa não mostrar um lugar que não está nele; ao voltar para um destino com contorno, o desenho volta.
- **Cor sem acento próprio:** território sem `--mapa-<cod>` usa `--action-text` (Passaporte no claro, `#B7D2FF` no escuro). O azul Passaporte puro sumia no tema escuro.
- **Capa sem preferência:** sem `HERO_PREF[cod]`, a capa da opção B é o 1º ponto do guia com foto cujo lugar é `obrigatorio`, depois qualquer um com foto.
- **Textos:** a nota offline conta os destinos (`Os 4 destinos abrem do aparelho`). O idioma da lista vem de `voz` (`pt` → `Vocabulário local em português`; `es` → `Frases em espanhol com pronúncia`), e o RS mantém `Vocabulário gaúcho em português`.
- **Para o app (Fase 3):** os mesmos 5 pontos valem para `app.js`. Os novos territórios precisam do acento de cor (`--mapa-<cod>` e `:root[data-pais=<cod>]`), do contorno e, se quiser, da bandeira em SVG. Isso fica como pendência no Kanban.

## Onda 2 · opções de teste (P03 e P04, 07/12/2026)
Mesmos tokens, dados e regras; aguardando escolha.
- **P03-A · Passaporte:** capa azul Passaporte com o contorno do destino em ouro e o selo `x de N`; cada cidade (UY) ou região (RS) é uma página de papel. No PC, capa e índice fixos à esquerda e a página aberta à direita.
- **P03-B · Estante:** uma capa por cidade ou região numa estante horizontal (setas do teclado andam entre elas); a foto da capa sai do cinza e ganha cor conforme a porcentagem do nível escolhido.
- **P03-C · Leque de postais:** os 5 últimos lugares visitados num leque que abre e escolhe postal; as páginas mostram os visitados primeiro, como postais, e os vagos tracejados.
- **Comum ao P03:** níveis Turista, Viajante e Explorador e a contagem copiados literalmente de `app.js` (`NIVEIS_ALBUM`, `contaAlbum`); carimbo com a data ao marcar `Já fui` e `Desfazer`; selo da página quando um nível fecha, com a comemoração local de `parabens` (mesma regra do `giria()` do app); estados vazio, parcial e completo; compartilhar só ao tocar e só texto. Nada escrito sobre as fotos; a figurinha da opção A não tem moldura porque a página já é a superfície (sem cartão dentro de cartão). `Já fui` com o destaque escolhido no P05-A.
- **P04-A · Linha do tempo:** todos os dias em sequência, manhã, tarde e noite, com foto pequena, tempo, distância da parada anterior, estrada e jantar; régua de dias à direita no PC a partir de `1280 px`, que acompanha a leitura.
- **P04-B · Em viagem:** um dia por vez, próxima parada em destaque e as feitas embaixo; `Cheguei` marca `Já fui` (o mesmo modelo do álbum) com `Desfazer`. Na Fase 3 o plano do dia precisa ficar congelado (o automático tira quem já foi), usando o `salvos` que já existe em `viajador:roteiro:{pais}`.
- **P04-C · Mapa junto:** a trilha do dia desenhada com as coordenadas do guia (sem mapa externo) ligada à linha do tempo: pino leva à parada e vice-versa, por toque e teclado. Pinos a poucos metros se afastam o bastante para todos aparecerem (é esquema, não mapa em escala).
- **Comum ao P04:** abre direto na ferramenta; o roteiro sai do `montarRoteiro()` e do `diasParaIncluir()` copiados literalmente de `app.js` pelo montador (conferido: 10 de 10 casos iguais ao app em UY e RS). Sem horários inventados; estrada declarada como estimativa (linha reta x 1,3 a 70 km/h). No celular, depois que o roteiro existe, as escolhas viram uma linha de resumo com `Ajustar`, como no app.

## Escolhas da Onda 2 (07/12/2026)
- **P03 · Álbum: A · Passaporte**, mais perto do álbum de hoje. Pedido: "No A eu quero algo mais próximo do que é hoje, eu acho muito bonito nossas animações e o jeito de colar a figurinha e o mapa completando, queria juntar os dois."
  - **Capa (celular):** o mapa do destino se enche com a bandeira de baixo para cima conforme as figurinhas coladas, com um alfinete por cidade ou região (o `mapaDoAlbum()` do app). O enchimento só anima quando a porcentagem muda e parte do nível anterior, para não repetir a cada toque. Os alfinetes abrem a página.
  - **Figurinhas do app:** a colada tem foto, faixa na cor do índice (`corDoIndice`), inclinação à mão, reflexo que segue o mouse, holográfico nas obrigatórias e a animação de colar. A vaga não tem foto: só o contorno do destino em cinza, tracejado, com o ponto do lugar. Código (`UY 01`), nome e data ficam na faixa e no carimbo, nada escrito sobre a foto.
  - **Folhear:** a página acompanha o dedo e vira depois de 60 px, com a anterior e a próxima aparecendo por trás. Botões de página anterior e próxima continuam embaixo, e no PC as setas do teclado também folheiam.
  - **PC:** passaporte aberto em duas páginas, sem capa. À esquerda o título, um mapa pequeno pintado, níveis, índice e compartilhar; à direita a página com as figurinhas.
  - **Exceção ao card-dentro-de-card, de propósito:** a figurinha é um objeto colado no papel, não um card de interface. É o pedido explícito de manter o jeito do álbum de hoje.
  - **Exceção às durações de 180 ms, de propósito:** as animações do álbum (colar `.75s`, carimbar `.55s`, virar `.5s`, mapa `1.4s`, confete `2.2s`, holográfico `5s`) mantêm as durações do app, a pedido. Continuam só em `transform`, `opacity` e cor, e todas param com `prefers-reduced-motion: reduce` (o confete nem aparece).
- **Geral do P03 (A, B e C):**
  - O carimbo do `Já fui` ficou maior, em tinta dupla na cor do território (antes verde). O botão `Já fui` marcado e as barras seguem a mesma cor.
  - Página completa solta o confete do app, nas cores do território.
  - Compartilhar gera um cartão PNG de 1080 x 1350: fundo Passaporte, mapa pintado, porcentagem e contagem. Usa o Web Share com arquivo onde existe; senão, baixa o arquivo. Só sai do aparelho com o toque.
  - GPS: "Você está perto de X" com `Colar: Já fui`, `Ver a página` e `Agora não`. É só sugestão (até 500 m, lugar ainda sem figurinha): marcar continua à mão. A figurinha do lugar fica com borda na cor do território. O protótipo nunca pede localização; usa a real só se a permissão já foi dada, e o estúdio tem `GPS: simulado perto`.
- **P04 · Roteiro: A · Linha do tempo.** Pedido: escolhas tanto no PC quanto no celular "mais tímido, ter a opção lá, mas poder mudar", e "um destaque bonito de cada como o da opção B".
  - **Escolhas sempre à vista, sem a linha `Ajustar`:** o modo virou abas de texto e o resto é uma faixa só, com o passo de dias e as cidades (ou o limite de estrada) em chips sem borda. Ocupa cerca de 100 px no celular e rola na horizontal; os alvos continuam com 44 px. No PC a faixa fica em cima da linha do tempo e a lateral guarda o resumo e Meus roteiros.
  - **Destaque de cada dia:** um cartão no estilo da opção B (foto 16:9, turno, tempo, nome e dica). Escolhe a obrigatória com foto, senão a primeira com foto. No PC, foto e texto ficam lado a lado.
  - **Resumo:** a Revista de Bordo ganhou `Jantares sugeridos`.
  - **Meus roteiros:** salva a escolha (modo, cidades, dias, limite, tirados), como no app. Tocar em `Salvo` tira o roteiro; dá para abrir e apagar com `Desfazer`. No protótipo fica só em memória; com `Marcas: do aparelho`, só lê os `salvos` de `viajador:roteiro:{pais}`.
  - **Dias certos:** a frase do app ("Encaixe este num domingo.") aparece na parada, no destaque e num aviso no topo, valendo para qualquer dia da semana citado com preposição na dica (`aos domingos`, `às segundas`). O app usa `/domingo/i`, que também pega "Igreja de São Domingos" no Morro do Farol (RS). Aqui isso não acontece. Para a Fase 3, levar a regra nova para o `app.js`.
- **P06 · GuIA: C · Pato viajante**, sem ajustes.
- **P07 · Falar: C · Mostrar primeiro.** Pedido: "No PC fica tudo aberto em cima meio esquisito."
  - **Celular:** tocar na linha abre o cartão ali mesmo (como em A): frase grande, pronúncia, dica e os botões `Mostrar` (primário), `Ouvir` e `Salvar`. `Esc` fecha o cartão e devolve o foco à linha.
  - **PC:** as 22 situações saíram de cima e viraram uma lista lateral, junto com os 4 atalhos e o conversor. Ficam 3 colunas: situações, frases e o painel de alto contraste. Um clique na linha já põe a frase no painel; `Tela cheia` fica num botão.
  - **Busca por voz:** um microfone na busca, só onde o navegador tem reconhecimento de fala. Escuta em português e avisa quando falta permissão ou internet; no Chrome, o reconhecimento costuma usar a internet.
  - **Voz lenta:** um botão `Voz lenta` no cabeçalho da lista e no Mostrar, que muda a fala de `0,85` para `0,6`. Vale nas 3 opções. No RS não aparece, porque lá não há Ouvir.

## Ajustes da Onda 2, 2ª rodada (07/12/2026)
- **P03-A · Leque de postais dentro do Passaporte.** Pedido: "pensar em algo em como utilizar o Leque de Postais em algum local."
  - Os 5 últimos `Já fui` aparecem num leque com o título `Últimos postais`: no celular, logo abaixo da capa; no PC, na folha da esquerda, embaixo do mapa. Cada postal mostra só a foto e o nome; a data vai no rótulo de acessibilidade.
  - Tocar num postal abre a página daquele lugar virando para a frente e realça a figurinha por quase 2 segundos.
- **P03-A · Suas fotos.** Pedido: "as pessoas subirem as próprias fotos".
  - Cada figurinha colada ganha um botão de câmera ao lado do `Já fui`. A foto escolhida entra no lugar da foto do guia, com a mesma faixa e o mesmo carimbo, e nada escrito por cima. Vaga não aceita foto: primeiro você vai, depois põe a sua.
  - Com foto própria, o botão vira `Voltar à foto do guia`, com `Desfazer`.
  - **Onde fica a foto:** no protótipo, só na memória da página (some ao recarregar). **Fase 3:** guardar no IndexedDB do aparelho, reduzida para 1600 px em JPEG, sem login e sem servidor. O `localStorage` não muda (fotos não cabem nele), e as chaves de hoje ficam intactas.
- **P03 · Compartilhar por rede.** Pedido: stories do Instagram, post do Instagram, post do Facebook, X e WhatsApp.
  - `Compartilhar o álbum` abre uma janela com a prévia real e 5 destinos, cada um no tamanho certo: Stories do Instagram e Status do WhatsApp `1080 × 1920` (9:16), post do Instagram e do Facebook `1080 × 1350` (4:5), post no X `1600 × 900` (16:9).
  - A imagem leva o mapa pintado, a porcentagem e até 3 postais dos últimos lugares, com as fotos da própria pessoa quando ela pôs.
  - `Compartilhar` abre o menu de compartilhar do aparelho com o arquivo; onde ele não aceita arquivo (a maioria dos PCs), baixa o PNG e avisa. `Baixar imagem` sempre baixa. `Esc` fecha e devolve o foco.
  - **Sem logos das redes:** cada destino mostra o nome e um retângulo na proporção do formato.
  - **Limite honesto da web:** um site não posta direto no Stories, no feed ou no X. Ele entrega a imagem pronta ao menu do aparelho, e a pessoa escolhe o app ali. Postar sem esse passo exigiria login em cada rede e uma API de cada uma.
- **Precisa de login? Não, para nada disso.** As fotos ficam no aparelho e o compartilhar usa o menu do próprio aparelho. Login só vira necessário para: (1) ver o mesmo álbum em outro aparelho, (2) um link público do álbum para abrir no navegador, (3) backup das fotos na nuvem. Essas 3 entram na camada futura `Duck AI PRO` com o Supabase que já existe, sem tirar nada do que é gratuito e offline.
- **P04-A · Menos texto nas escolhas.** Pedido: "ainda está com muito texto nas opções."
  - O passo de dias subiu para a linha das abas, à direita. As abas viraram `Automático` e `Do meu jeito`. O nome do modo do app continua `Do meu jeito`, porque as mensagens do motor citam esse nome.
  - Cidades: só aparecem as escolhidas, cada uma com um `×` para tirar, e um `+ Cidade` (`+ Região` no RS) abre as outras logo abaixo. `Esc` fecha a lista e devolve o foco.
  - O resumo virou uma faixa de 5 números (`4 dias · 23 paradas · 27h40 de visita · 1 jantar · 7% estrada`). As obrigatórias e o cálculo da estrada (linha reta x 1,3 a 70 km/h) foram para a dica do número.
  - Textos menores: `Salvar roteiro` e `Salvo`, `Sem os 2 lugares onde você já foi`, aviso `Feria de Tristán Narvaja, Dia 1: encaixe este num domingo` e destaque só com turno e tempo.
- **P06-C · PC no formato dos assistentes de conversa.** Pedido: "só ajuste no PC, deixe mais parecido com o GPT."
  - Lateral fixa à esquerda com `Nova conversa` e a lista de perguntas da conversa.
  - Sem conversa: `Para onde vamos hoje?` no meio da tela, com o campo logo embaixo e as sugestões em cartões de 2 colunas.
  - Com conversa: a pergunta num balão claro à direita, a resposta solta na coluna, o campo fixo embaixo e `O GuIA pode errar. Confirme horários e preços no local.` centralizado sob ele. O cabeçalho ficou numa linha só (pato, `GuIA Turístico`, estado e `Duck AI PRO`).
  - O celular não mudou.
- **P07-C · Sem vazio ao lado dos atalhos.** Pedido: "falta ajustes nos ícones só para não ficar um vazio."
  - No PC, os 4 atalhos (`Banheiro`, `Conta`, `Foto`, `Ajuda`) ficam na mesma linha da busca, com ícone ao lado do nome, e a busca ocupa o resto da largura. Vale para A e C.
  - Na C, a lateral ficou só com o conversor e as situações. No RS, sem atalhos, a busca usa a linha inteira.
- **Arquivo único:** abre cada protótipo na opção escolhida (P03 A, P04 A, P06 C, P07 C). Antes, todos abriam na A.

## Ajustes da Onda 2, 3ª rodada (07/12/2026)
- **P06-C e P07-C aprovados.**
- **P04-A · Dias em destaque no PC.** Pedido: "mais destaque para a escolha de dias no PC".
  - No PC, a escolha de dias abre a lateral, grande: botões de 48 px, número em Fraunces no tamanho de título e `dias` ao lado. Embaixo vêm o resumo e o `Salvar roteiro`.
  - No celular, o passo de dias continua na linha das abas.
- **P04-A · Celular menos espalhado.** Pedido: "ainda com muita coisa no mobile jogado".
  - O resumo perdeu o `dias`, que o passo já mostra, e ficou com 4 números. O `Salvar roteiro` virou um ícone de marcador na mesma linha.
  - O aviso de dia certo saiu do topo: a régua ganhou um calendário no dia que tem esse lugar, e a frase do app ("Encaixe este num domingo.") continua na parada.
  - `Sem os 2 lugares onde você já foi` e `Meus roteiros` foram para o fim da lista.
  - O topo do celular ficou com: abas e dias, cidades, a faixa de números com o marcador e a régua de dias.
- **P03 · Compartilhar um recorte.** Pedido: "escolher qual cidade e qual nível quer compartilhar, por exemplo, Uruguai · Turista e compartilhar quantos % desse".
  - Na janela de compartilhar, dois campos: `O quê` (o destino inteiro ou uma cidade ou região) e `Nível` (Turista, Viajante ou Explorador). Abre no destino inteiro e no nível que está na tela.
  - A imagem mostra o nome do recorte, por exemplo `Montevidéu`, e a linha `Turista · 3 de 5 obrigatórios`. Embaixo vem a porcentagem daquele nível (`60% do nível Turista concluído`).
  - O mapa se pinta com essa porcentagem. Numa cidade ou região, um alfinete dourado marca onde ela fica. Os postais são só de lugares daquele recorte e daquele nível.
  - O arquivo leva o recorte no nome, por exemplo `viajador-album-uy-montevideu-turista-stories.png`.

## Onda 3 · opções de teste (P09 e P11, 07/12/2026)
- **Pedido:** "Podemos começar a onda 3 também". Escopo do PACK: P09 e P11 com protótipo; P10 já está dentro de cada protótipo; P08 mínima; P12 adiada.
- **P09 · Microinterações** (`P09_microinteracoes/prototipo.html?opcao=a|b|c`). Uma tela de Explorar com dados reais: abas das 4 primeiras cidades ou regiões, 6 lugares com foto, `Quero ir`, `Já fui`, mapa do lugar e `Seu roteiro`.
  - **A · Carimbo:** `Já fui` bate um carimbo com a data no cartão (260 ms). As abas e a barra só trocam de cor.
  - **B · Trilho que desliza:** um só sublinhado anda entre as abas, e uma só pílula anda entre os pilares da barra inferior. O `Já fui` enche da esquerda para a direita, e o mapa sobe de baixo no celular.
  - **C · Expansão:** o cartão vira o painel do mapa (FLIP, só `transform`). O sublinhado cresce do meio, o cartão sobe 4 px ao marcar e o alfinete cai no mapa.
  - **Comum às 3:**
    - O marcador do `Quero ir` se enche e dá um pulo curto. O check do `Já fui` se desenha.
    - **Segurar para confirmar** vale só em `Limpar` o roteiro e em tirar do álbum, como pede o PACK. São 900 ms com enchimento linear, por toque, mouse ou `Espaço`/`Enter`. Soltar antes ou sair do botão cancela.
    - Um toque simples mostra `Segure ... até encher`. O toque duplo logo após marcar não mostra a dica.
    - Ao concluir, vem o aviso com `Desfazer`, e o foco vai para um lugar que faz sentido.
- **P11 · Estados vazios e chamadas** (`P11_ctas-e-estados-vazios/prototipo.html?opcao=a|b|c`). Seis momentos com números reais:
  - **Os momentos:**
    - roteiro sem paradas (obrigatórios das cidades iniciais)
    - álbum sem postais (lugares do álbum)
    - fim do dia, pelo `montarRoteiro()` real (paradas do dia 1 e primeira parada do dia 2)
    - busca sem resultado, com busca real nas frases e lugares e 3 situações reais
    - outro destino, que troca de território de verdade
    - convite para instalar
  - **As opções:**
    - **A · A estrada te espera:** estrada em traço sobre papel, com variação por momento (alfinete, postal, sol, lupa, bifurcação). Tudo centralizado.
    - **B · O mundo deixa marcas:** selo redondo com o contorno real do território, tracejado quando ainda está vazio. A partir de 600 px, fica ao lado do texto.
    - **C · Linhas topográficas:** curvas de nível feitas do contorno real, numa coluna à direita do texto. Fecha a página com marca, uma frase e 3 links essenciais.
  - **Convite para instalar:**
    - É um cartão calmo, nunca modal, com `Agora não`.
    - No Android e no PC, tem `Instalar`, que usa o `beforeinstallprompt` real quando existe.
    - No iPhone, mostra os 2 passos do Safari e nenhum botão que finja instalar.
    - Num navegador sem suporte, diz que o Viajador segue funcionando ali. Já instalado, o cartão não aparece.
    - `Agora não` guarda a escolha só em memória, nenhuma chave nova.
  - **Rodapé:** mínimo no celular (A e B), numa linha sem repetir o menu. O rodapé tipográfico do PC segue o da P10.
- **Exceções de movimento (documentadas):**
  - O check desenhado usa `stroke-dashoffset` (240 ms).
  - O enchimento de segurar é linear e dura 900 ms.
  - Com `prefers-reduced-motion`, o enchimento de segurar continua andando, porque é o aviso de progresso (só `transform`, sem deslocar nada); o resto fica parado, no mesmo estado final.
  - O estúdio do P09 tem `Movimento: reduzido` para simular isso.
- **P10 · Desktop próprio:** sem protótipo à parte. Já está em cada P (topbar de 1 linha, grades largas, rodapé tipográfico `Viajador`).
- **P08 · Ilustrações:** mínima. Só SVG inline do contorno real e da marca (P11 B e C, mapa do P09), sem arquivo novo e sem crescer o cache do app.
- **P12 · Abertura:** adiada. Nada de tela de abertura que bloqueie.

## Escolhas da Onda 3 (07/12/2026)
- **P09: A · Carimbo, fundida com a C · Expansão.** Pedido: "Quero uma fusão de Carimbo com Expansão da melhor maneira possível." A opção A virou `Carimbo com expansão`:
  - **O carimbo é o próprio `Já fui`.** Ao marcar, o botão cheio some e fica só o carimbo com a data, no canto do cartão, enquanto o cartão sobe 4 px. Pedido: "Tirar o botão Já fui cheio quando já tem carimbo".
  - **Para tirar do álbum, segura-se o carimbo.** A tinta se apaga da esquerda para a direita e depois vem `Desfazer`. O carimbo é um botão de 96 × 48 px com nome e data para leitor de tela.
  - **Da Expansão:**
    - O cartão vira o painel do mapa (FLIP, só `transform`) e o alfinete cai no lugar.
    - O sublinhado das abas cresce do meio.
  - **Ordem dos botões na A:** `Quero ir`, mapa e `Já fui` por último. Assim, quando o `Já fui` vira carimbo, nada desliza para baixo do dedo e um toque duplo não abre o mapa.
- **P09 · Geral:**
  - **Segurar ficou em 600 ms** (antes 900).
  - **Vibração curta (30 ms)** ao concluir o segurar, onde o aparelho permite: Android sim, iPhone e PC não.
  - **Check desenhado ao salvar o roteiro:** no `Salvar` do `Seu roteiro` do P09 e no `Salvar roteiro` do P04 (ícone no celular, botão no PC).
- **P11: A · A estrada te espera.** Na busca sem resultado, `Perguntar ao GuIA` vem primeiro, como botão principal e já com a palavra buscada. Embaixo fica "O GuIA responde com internet. Sem internet, comece por uma situação:" e as 3 situações reais.
- **Arquivo único:** abre nas opções escolhidas (P09 A, P11 A). As opções B e C seguem no protótipo para comparação.

## Onda 3 · prontidão multi-território de P09 e P11 (07/12/2026)
Mesmo padrão do P02/P05 (`#145`), sem criar território e sem tocar em `data/`.
- **Território inicial e troca:** o território inicial vem da lista dos dados, `Object.values(window.VIAJADOR.paises)`, e não mais de `uy` fixo. O botão Território do estúdio e o "Outro destino" do P11 vão para o próximo da lista, em vez de alternar `uy`↔`rs`.
- **Preposições:** pelo `artigo` do `SCHEMA.md` (`prep`). Saem "no mapa de São Paulo", "álbum de São Paulo", "Depois de São Paulo, a Argentina" e "Agora em São Paulo".
- **Fallbacks:**
  - sem `BANDEIRAS[cod]`, nenhuma bandeira;
  - sem `INICIO[cod]` no P11, as 2 primeiras cidades do território;
  - o idioma do outro destino vem de `voz`; o RS mantém "expressões gaúchas".
  - Sem contorno, o mapa do lugar (P09) não aparece e o selo do P11-B fica um círculo vazio. Isso já existia e continua.
- **Escolha das opções A/B/C:** feita na seção "Escolhas da Onda 3" (P09 A com a C, P11 A); a prontidão vale para as 3 opções.

## Onda 3 aprovada (07/12/2026)
- **P09-A (Carimbo com expansão) e P11-A aprovados.** Pedido: "No P09 só deixar mais claro como tirar do Já fui, pode ser algum aviso em algum lugar. De resto, aprovado!"
- **Como tirar do `Já fui`, em três lugares:**
  - **Dica no cartão:** no último cartão carimbado aparece uma linha com ícone: "Para tirar do álbum, **segure o carimbo** até ele apagar." Ela começa no lugar que já vem carimbado e muda para cada carimbo novo.
    - É uma linha simples, separada por um tracejado, sem caixa dentro do cartão.
    - Some depois que a pessoa tira um carimbo pela primeira vez. Isso fica só em memória, sem chave nova no `localStorage`.
  - **Aviso ao carimbar:** "Mercado del Puerto colado no álbum. Para tirar, segure o carimbo.", com `Desfazer`.
  - **No PC:** passar o mouse no carimbo mostra "Segure para tirar do álbum".
- Continuam valendo: o toque simples no carimbo, que avisa "Segure o carimbo até apagar para tirar do álbum.", o rótulo para leitor de tela e a linha do fim da página.

## Integração da P09-A e app da Fase 2 (08/12/2026)
- **Resposta direta:** até a rodada anterior a P09-A só existia na própria P09 (mais o check desenhado ao salvar, na P04). Agora está nos protótipos aprovados:
  - **P03-A (Álbum):** o carimbo é o próprio `Já fui`. Segurar 600 ms tira do álbum, com vibração curta e `Desfazer`. O botão `Já fui` cheio saiu das figurinhas coladas; nas vagas continua `Colar: Já fui`. Dica na figurinha recém-colada até a pessoa tirar o primeiro carimbo. Segurar o carimbo não vira a página.
  - **P05-A (Ficha):** no pé da ficha, `Já fui` vira o carimbo com a data. Mesmo segurar, mesma dica, e um aviso no próprio pé (dentro do diálogo, para não ficar escondido atrás da ficha) com `Tirar do álbum` ou `Desfazer`.
  - **P04-A (Roteiro):** apagar um roteiro salvo pede segurar a lixeira; o círculo enche de baixo para cima.
  - **P09-A:** o mapa fecha voltando ao cartão (o mesmo movimento da abertura, ao contrário).
  - **Troca de aba (P05, P07):** o sublinhado cresce do meio, como na P09-A.
- **Para quem usa VoiceOver, TalkBack ou teclado:** segurar é difícil ou impossível. Um toque curto, Enter ou Espaço não tira nada: abre o aviso "Para tirar X do álbum, segure o carimbo." com o botão `Tirar do álbum` (`Limpar agora` na P09, `Apagar agora` na P04), já com o foco. Ativar o botão faz a ação e oferece `Desfazer`. Esc fecha o aviso e devolve o foco ao carimbo. O aviso fica aberto enquanto o foco estiver nele.
- **App da Fase 2** ([app.html](app.html)): junta os protótipos aprovados e abre no Explorar.
  - Explorar = P02-A. As 3 fotos abrem a ficha P05-A do lugar, e `Ver os N lugares` abre a lista P05-A.
  - Barra inferior (e menu do PC): Falar = P07-C, GuIA = P06-C, Roteiro = P04-A, Álbum = P03-A. O pilar atual fica marcado em todas as telas. No teclado, o foco vai para o pilar escolhido; no toque, vai sem anel.
  - 1 território ativo: trocar destino no Explorar leva as outras telas para o mesmo destino quando forem abertas.
  - Também existe como arquivo único com tudo embutido (6,6 MB, abre sem servidor e sem internet).
  - Limite: cada tela guarda as próprias marcas na memória. Um `Já fui` na ficha não aparece no Álbum até a Fase 3 ligar tudo ao `localStorage` real.
- **P11-A no Falar (P07):** a busca sem resultado mostra `Perguntar ao GuIA` primeiro (no app, leva ao GuIA) e, embaixo, "O GuIA responde com internet. Sem internet, comece por uma situação:" com 3 situações reais. Tocar numa situação limpa a busca e abre a situação.
- **Modelos e testes no repositório:** [fonte/](fonte/) guarda os modelos de P03, P04, P06, P07, P09 e P11, o `montar.py`, a casca do app e os testes Playwright. Antes ficavam só na máquina da sessão.
- Balanço completo do que foi feito e do que falta: [RELATORIO-FASE2.md](RELATORIO-FASE2.md).

## Mudanças no design system (contrato travado pela P01 — Concierge de Bordo)
- **06/12/2026 (travado na Fase 2 para P01–P11, ainda não integrado em produção):**
  - **Superfícies:** Claro alabastro `#F8F6F1` / elevado `#FFFFFF` / secundário `#EFECE5` / linha `#E3DDD1` / texto `#162032` e `#4B5968` (com granulação SVG de papel `1.8%`); Escuro obsidiana `#0C0E13` / elevado `#141821` / secundário `#07080B` / linha `rgba(255,255,255,.12)` / texto `#F5F3EE` e `#A6B4C9`.
  - **Marca e territórios:** Ação global `#103269` (`hover #18448C`), Ouro `#F2C96B`, Sucesso `#1F5B3E`/`#81D6A4`, Foco `#1B4B99`/`#8BB4FF`; acentos territoriais restritos a detalhes editoriais/mapas (`UY #2F6E96 / #87BFE0`, `RS #2E5D40 / #7BC99A`).
  - **Tipografia (`gemini-frontend-design`):** Máximo **2 famílias** (`Fraunces` + `Inter`), usando `font-variant-numeric: tabular-nums` no lugar de 3ª fonte monospace. Escala de **3 tamanhos no corpo** (`--text-heading: clamp(1.5rem, 2.4vw, 2rem)`, `--text-body: 15px`, `--text-sm: 13px`), zero texto `< 13px` acima da dobra, zero eyebrows `ALL CAPS`, zero badges decorativos sobre fotos, zero card-dentro-de-card e zero travessão em textos gerados.
  - **Movimento e navegação:** Transições explícitas `180ms cubic-bezier(0.22, 1, 0.36, 1)` (nunca `transition: all`), `prefers-reduced-motion: reduce`, 5 pilares com **GuIA** central elevada no mobile (`< 960px`) e topbar 1 linha + rodapé tipográfico no desktop (`>= 960px`).

## Integração
- Branch de trabalho: `design/atlas-vivo` (base `6f416c1` sobre `main` `a622642`).
- Pack de continuidade para Claude Code: [PACK-CLAUDE-P02-P12.md](PACK-CLAUDE-P02-P12.md).
- Nenhum arquivo de produção (`index.html`, `app.js`, `styles.css`, `sw.js`, `manifest.webmanifest`, `data/`, `.github/workflows/pages.yml`) alterado nesta fase. Sem merge.


