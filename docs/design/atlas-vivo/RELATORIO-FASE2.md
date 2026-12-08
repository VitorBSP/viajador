# Relatório da Fase 2 · Atlas Vivo

Balanço em 08/12/2026, na branch `design/atlas-vivo`: o que ficou pronto, o que não ficou e por quê.
O registro detalhado de cada escolha está em [DECISOES.md](DECISOES.md) e o dos testes em [VALIDACAO.md](VALIDACAO.md).

## Para ver

- **App da Fase 2:** [app.html](app.html) junta os protótipos aprovados e abre no Explorar. Para abrir no repositório, rode `python3 -m http.server 5510` na raiz.
- **Arquivo único** `viajador-atlas-vivo-app.html` (6,6 MB): é o mesmo app, com dados, fotos e fontes embutidos. Abre sem servidor e sem internet. Ele não fica no repositório: é gerado por `python3 docs/design/atlas-vivo/fonte/montar_app.py <pasta>`.
- Cada protótipo continua sozinho na sua pasta, com as opções A/B/C para comparar (`?opcao=a|b|c&pais=uy|rs&tema=claro|escuro`).

## O que foi feito

### Escolhas aprovadas

| Pilar ou tema | Protótipo | Opção aprovada | Onde aparece no app |
|---|---|---|---|
| Direção visual | P01 | Concierge de Bordo | Tokens, fontes e barra inferior de todas as telas |
| Trocar destino | P02 | A · Atlas | Abertura do Explorar |
| Ficha do lugar | P05 | A · Ficha | Fotos do Explorar e `Ver os N lugares` |
| Álbum | P03 | A · Passaporte | Barra inferior, Álbum |
| Roteiro | P04 | A · Linha do tempo | Barra inferior, Roteiro |
| GuIA | P06 | C · Pato viajante | Barra inferior, GuIA |
| Falar | P07 | C · Mostrar primeiro | Barra inferior, Falar |
| Microinterações | P09 | A · Carimbo com expansão | Dentro do Álbum, da ficha e do Roteiro |
| Estados vazios e chamadas | P11 | A · A estrada te espera | Busca sem resultado do Falar; o resto só no próprio P11 |
| Desktop | P10 | Embutido em cada protótipo (`>= 960 px`) | Todas as telas no PC |

### A P09 não estava integrada. Agora está

Até a rodada anterior, o carimbo de segurar só existia dentro da P09. Dela, só o check desenhado ao salvar tinha ido para a P04. Agora:

- **Álbum (P03-A):** o carimbo é o próprio `Já fui`. O botão cheio saiu das figurinhas coladas. Segurar o carimbo por 600 ms tira do álbum, com vibração curta e `Desfazer`. Segurar o carimbo não vira a página.
- **Ficha (P05-A):** no pé da ficha, `Já fui` vira o carimbo com a data. O segurar e a dica são os mesmos do Álbum.
- **Roteiro (P04-A):** para apagar um roteiro salvo, é preciso segurar a lixeira.
- **Dica para aprender:** depois de colar, uma linha explica "segure o carimbo". Ela some depois do primeiro uso.
- **Troca de aba (P05 e P07):** o sublinhado cresce do meio.
- **Mapa da P09:** fecha voltando ao cartão.

### Quem não consegue segurar (VoiceOver, TalkBack, teclado)

- Toque curto, Enter ou Espaço não apagam nada.
- Em vez disso, abre um aviso com o botão `Tirar do álbum`, que já recebe o foco. Na P09 o botão é `Limpar agora`; na P04, `Apagar agora`.
- Depois de usar o botão, aparece `Desfazer`.
- Esc fecha o aviso e devolve o foco ao carimbo.
- O aviso não some enquanto o foco estiver nele.

### O app que abre no Explorar

- **Navegação:**
  - Começa no Explorar (P02-A, "Descubra o Uruguai.").
  - As 3 fotos abrem a ficha do lugar.
  - `Ver os N lugares` abre a lista com filtro por cidade.
  - A barra inferior (no PC, o menu do topo) leva a Falar, GuIA, Roteiro e Álbum.
- **Território:** só um fica ativo. Trocar o destino no Explorar leva as outras telas para o mesmo destino. No RS não aparece espanhol, nem `Ouvir`/`Mostrar`.
- **Foco:** o pilar atual fica marcado em todas as telas. Pelo teclado, o foco vai para o pilar escolhido. No toque, o foco também vai, mas sem o anel.

### Regras que valeram em todas as telas

- **Base:**
  - HTML, CSS e JS puros.
  - Zero CDN e zero Service Worker.
  - Dados, fotos e contornos reais (`data/uy.js`, `data/rs.js`, `img/guia/`, `CONTORNOS`).
- **Visual:**
  - Duas fontes empacotadas (Fraunces e Inter), números em `tabular-nums`.
  - Três tamanhos de texto, nada abaixo de 13 px acima da dobra.
  - Sem `ALL CAPS`, sem emoji e sem travessão na interface.
  - Sem selos sobre fotos.
- **Uso:**
  - Alvos de 44 px ou mais.
  - Transições de 180 ms, com `prefers-reduced-motion` respeitado. As exceções estão documentadas: animações do álbum de hoje e o enchimento do segurar.
- **Dados do usuário:**
  - Nenhuma chave nova no `localStorage`; os protótipos só leem as chaves que já existem.
  - Nada é gravado.
- **Produção:**
  - Nenhum arquivo de produção foi alterado: `index.html`, `app.js`, `styles.css`, `sw.js`, `manifest.webmanifest`, `data/` e `pages.yml`.
  - Sem merge.

### Testes (todos passando em 08/12/2026)

| Conjunto | Resultado |
|---|---|
| App (arquivo único e `app.html`, celular e PC) | 62/62 cada |
| P09 · interações (A/B/C, UY/RS, movimento normal e reduzido) | 556/556 |
| P03 e P04 · interações | 138/138 |
| P05 · carimbo e ficha | 128/128 e 23/23 |
| P06 e P07 · interações | 60/60 |
| P07 · busca sem resultado no padrão P11-A | 78/78 |
| P11 · interações | 348/348 |
| Matriz visual (7 protótipos, 6 larguras de 320 a 1440 px, claro e escuro) | 504/504 |
| `scripts/validar-onda1.mjs` (P02, P05) | 144/144, 144/144 com 2 territórios fictícios, 16/16 |
| `scripts/validar-onda3.mjs` (P09, P11) | 144/144, 144/144 com 2 territórios fictícios, 7/7 |
| Checagens do repositório (`validar.py`, `node --test`, `node --check`) | ok |

Os modelos dos protótipos montados por script e os testes de interação estão em [fonte/](fonte/). Antes só existiam na máquina desta sessão.

## O que não foi feito

- **P11 só em parte nas outras telas.** A busca sem resultado do Falar já segue o P11-A: `Perguntar ao GuIA` primeiro e, embaixo, 3 situações para quem está sem internet. O álbum vazio, o roteiro vazio, o fim do dia e o convite para instalar no estilo "A estrada te espera" ainda só existem no próprio P11; Álbum e Roteiro usam os estados vazios das próprias rodadas.
- **Marcas compartilhadas entre telas.** Cada tela guarda o `Quero ir` e o `Já fui` só na própria memória. Marcar `Já fui` na ficha não faz o lugar aparecer no Álbum. Ligar isso pede gravar no `localStorage` real, e isso fica para a Fase 3.
- **P01 fora do app.** A abertura cinematográfica da P01 deu a direção visual, mas o Explorar do app é a P02-A. A P01 continua na pasta dela.
- **P08, P12.**
  - A P08 (ilustrações) ficou no escopo mínimo: só os contornos e a marca em SVG.
  - A P12 (abertura) foi adiada de propósito, para não ter tela de espera.
- **Testes em aparelho de verdade.** Nada foi testado em iPhone ou Android de verdade, nem com VoiceOver ou TalkBack ligados. Os testes rodaram num navegador automatizado.
  - A vibração foi conferida com um simulador.
  - O convite de instalar também é simulado.
  - A alternativa para leitor de tela segue o padrão certo (botão real, foco, Esc), mas precisa ser ouvida num aparelho.
- **Fase 3 (produção) não começou.** Ainda falta levar o visual para `app.js`, `styles.css` e `index.html`, pôr as fontes no `NUCLEO` do `sw.js` e subir a versão nos dois arquivos.
- **Kanban.** O quadro em `VitorBSP/cerebro-operacao` não foi atualizado: esta sessão não tem acesso a esse repositório.

## Próximos passos sugeridos

1. Levar os outros estados do P11-A (álbum vazio, roteiro vazio, fim do dia, instalar) para Álbum e Roteiro.
2. Testar o app num iPhone e num Android, com e sem leitor de tela.
3. Abrir a Fase 3 por partes, uma tela por vez, mantendo `validar.py` e os testes verdes e a versão sincronizada.
