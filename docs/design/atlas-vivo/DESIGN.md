# VIAJADOR — Atlas Vivo | Design system proposto

Status: direção artística sugerida, não aprovada. Não substitui o APP_SPEC.md do repositório.

## Norte do produto
O Viajador é um guia/companheiro de viagem, não um marketplace de reservas. Une revista de viagem (fotografia e narrativa), atlas (mapas e territórios) e diário (memórias e figurinhas). Cinco pilares: Explorar, Falar, GuIA, Roteiro, Álbum. O objetivo é ser memorável sem perder utilidade na rua. Preserve o botão central elevado da GuIA e a ordem da navegação inferior já aprovada; não redesenhe a barra sem autorização.

## Identidade
| Token | Hex | Uso |
|---|---|---|
| Passaporte | #103269 | marca, ação principal, capa |
| Papel | #F7F5EF | superfície editorial clara |
| Sol | #E59A00 | acento pontual; texto escuro sobre dourado |
| Tinta | #162032 | texto e estrutura |
| Meia-noite | #0E131E | tema escuro e contexto de fotografia |
| Dourado claro | #FFD15C | contraste em azul escuro, selos |
| Muted claro | #52606D | texto secundário sobre papel |
| Linha clara | #DCD6C9 | separação editorial |

Acentos sugeridos: Uruguai Atlântico #397EA8, Areia #D6BB91, Celeste #87BFE0, Terracota #AF6347. RS Mate #346647, Pampa #A9AB75, Vinho #783F4D, Serra #687D82. Usar sobretudo em capas, selos, ilustrações e mapas. Não recolorir todos os controles. As cores territoriais não são decisão aprovada.

Tipografia: Fraunces (display), Inter (UI), JetBrains Mono (coordenadas, índice e detalhes técnicos pontuais). Usar fontes locais já licenciadas quando disponíveis; fallback Georgia/system-ui/monospace. Nenhuma fonte acompanha este pacote. Texto funcional 14–16 px como ponto de partida, títulos fluidos, alvos de toque preferencialmente 44 × 44 px. Contraste WCAG AA (4,5:1 para texto comum; 3:1 para texto grande e elementos não textuais pertinentes). Não usar apenas cor para estados.

Espaçamento sugerido: 4, 8, 12, 16, 24, 32, 48, 64. Poucas superfícies com raio 8–16 px, exceções para controles de navegação já existentes. Fotografia real com recorte consistente, crédito e texto alternativo. Camadas de leitura sobre fotos testadas em claros e escuros. Evitar glassmorphism generalizado, cards idênticos, excesso de badges, gradientes genéricos de IA e textos de marketing.

## Tokens de interface (propostos)

| Token CSS | Claro | Escuro | Uso |
|---|---|---|---|
| surface | #F7F5EF | #0E131E | Fundo |
| surface-elevated | #FFFDF8 | #151D2C | Painéis e controles |
| text-primary | #162032 | #F5F7FB | Texto principal |
| text-muted | #52606D | #AAB8CE | Texto secundário |
| line | #DCD6C9 | #354158 | Separadores |
| focus | #1B4B99 | #8BB4FF | Foco visível |
| success | #246044 | #81D6A4 | Conclusão/visita |
| warning | #8C5300 | #FFD15C | Atenção |
| action | #103269 | #1B4B99 | Ação principal (texto branco) |
| action-text | #103269 | #B7D2FF | Links e ações textuais |

Use variáveis CSS com prefixo `--`. Não usar Atlântico (#397EA8) nem Mate (#346647) em foco, botões, navegação ou estados globais; reservar para arte territorial. O significado deve ser reforçado por texto/ícone. Testar contraste de controles e foco inclusive sobre fotografia e superfícies de marca; os tokens são hipótese, não certificação WCAG.

**Peso visual:** Explorar, Detalhes e Álbum privilegiam fotografia, narrativa e composição editorial; Falar, Roteiro e GuIA privilegiam leitura rápida, ações grandes, contraste e densidade funcional. Nenhuma decoração pode bloquear a tarefa na rua.

## Movimento e interação
Transições curtas (120–240 ms como ponto de partida, abertura editorial até 400 ms se necessário). Preferir transform/opacity. Respeitar prefers-reduced-motion, teclado, foco visível e semântica. Nenhuma animação pode bloquear informação. Layout mobile-first com 320/360/390/768/1024/1440 px como checkpoints. Desktop usa composição própria, sem lógica duplicada. Preservar tema claro/escuro existente, safe-area e PWA offline-first. Evitar novas dependências; avaliar CSS/SVG/JS antes de Motion, Three.js, Rive, Blender ou WebM.

## Arquitetura e qualidade
Repositório: https://github.com/VitorBSP/viajador. Ler AGENTS.md, se existir, e regras locais reais (a ausência na main consultada deve ser registrada); conferir `docs/APP_SPEC.md`, `docs/TOM-DE-VOZ.md`, `docs/PROPOSTA-ROTEIRO-E-ALBUM.md`, `docs/referencias/`, `app.js`, `styles.css` e demais arquivos necessários. Esses caminhos foram identificados na avaliação anterior; conferir versão/branch antes de alterar. A avaliação anterior apontou HTML/CSS/JS sem React, versão 1.50; não migrar framework para copiar bibliotecas. Usar os handlers, dados, estado, armazenamento, fontes de informação, cache e lógica de domínio já existentes. Não alterar contrato, esquema ou comportamento de outra proposta silenciosamente. Se existir conflito com o repositório, reportar e priorizar regras reais do projeto e decisões já aprovadas.

As referências de terceiros são inspiração, não autorização de cópia: conferir licenças e atribuições de código, imagens, fontes e mapas. Exemplos deste pacote são sketches novos, dados fictícios e ilustrações SVG não geográficas; não são capturas dos sites nem implementações de produção. Substituir por fotos verdadeiras/ativos aprovados. A arte final permanece pendente de avaliação.
