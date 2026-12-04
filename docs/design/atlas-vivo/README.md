# Viajador — Atlas Vivo | Auditoria Antigravity

**04/12/2026 · 12 propostas · direção de design não aprovada**

Abra [index.html](index.html) em servidor local isolado para avaliar os sketches existentes. Cada P contém `BRIEFING.md` e `exemplo.html`; P01 inclui excepcionalmente três referências locais complementares em `referencias/`, separadas do sketch validado. A fonte única de verdade é [DESIGN.md](DESIGN.md) e [REFERENCIAS.md](REFERENCIAS.md). Iniciar pela Fase 1, somente leitura, de [WORKFLOW.md](WORKFLOW.md). Nenhuma proposta foi aprovada.

## Propostas
| ID | Proposta | Impacto /10 | Complexidade |
|---|---|---:|---|
| P01 | [Explorar: experiência cinematográfica](P01_explorar-cinematografico/BRIEFING.md) | 10 | Média |
| P02 | [Seletor de destinos: atlas interativo](P02_atlas-interativo/BRIEFING.md) | 9 | Média a alta |
| P03 | [Álbum: passaporte colecionável](P03_album-passaporte/BRIEFING.md) | 10 | Média a alta |
| P04 | [Roteiro: timeline cartográfica](P04_roteiro-cartografico/BRIEFING.md) | 9.5 | Média |
| P05 | [Detalhes dos lugares: guia editorial](P05_detalhes-editoriais/BRIEFING.md) | 9 | Média |
| P06 | [GuIA: identidade própria para o assistente](P06_guia-identidade/BRIEFING.md) | 9 | Média |
| P07 | [Falar: experiência de uso na rua](P07_falar-na-rua/BRIEFING.md) | 8 | Baixa a média |
| P08 | [Sistema autoral de ilustrações](P08_ilustracoes-autorais/BRIEFING.md) | 9.5 | Média a alta |
| P09 | [Microinterações e movimento](P09_microinteracoes/BRIEFING.md) | 8.5 | Média |
| P10 | [Experiência desktop própria](P10_desktop-proprio/BRIEFING.md) | 8.5 | Média a alta |
| P11 | [CTAs, estados vazios e encerramentos](P11_ctas-e-estados-vazios/BRIEFING.md) | 6.5 | Baixa |
| P12 | [Experiência de abertura especial](P12_abertura-cinematografica/BRIEFING.md) | 6 | Alta |

## Referências adicionais da P01
Consultar L01–L03 no [catálogo central](REFERENCIAS.md#referências-locais-complementares-da-p01-não-aprovadas) e no [briefing P01](P01_explorar-cinematografico/BRIEFING.md). São ideias para auditoria, não alternativas aprovadas nem novos protótipos. Os HTMLs históricos dependem de imagens e fontes remotas; não fazem parte da matriz de sketches offline.

## Sequência sugerida
1. Estabelecer o `DESIGN.md` e fechar P01 e P02 em conjunto (hero, cabeçalho/busca e seletor territorial). Depois P03 e P04, com P08 em paralelo para ativos.
2. P05 e P06; P07 e P09 para funcionalidade e movimento.
3. P10 integra desktop; P11 melhora estados vazios; P12 somente se houver benefício comprovado.

## Como trabalhar em partes
- Fase 1: auditar os briefings e o produto real, sem editar produção nem gerar protótipos. Registrar recomendações e aguardar aprovação explícita.
- Fase 2: protótipos isolados conforme WORKFLOW.md, sem copiar os sketches para produção. Registrar decisões em DECISOES.md.
- Consolidar tokens, estado, navegação e lógica de domínio antes de eventual integração (fora deste escopo).

## Limites do pacote
- Os 12 arquivos `exemplo.html` são sketches autorais, não capturas da conversa, cópias dos sites nem implementações prontas. Há um sketch por P, com direções alternativas descritas no briefing; não foram produzidas 36 telas finalizadas.
- Não foi possível baixar fotografias e mídias externas no ambiente de geração do arquivo. Incluímos os links originais, descrições, SVGs ilustrativos e orientação de assets. Fotografia documental, modelos 3D, fontes e arte final devem ser incorporados a partir dos ativos licenciados/aprovados do projeto. Referências genéricas e URLs antigas não reconfirmadas foram removidas; links externos restantes podem mudar.
- Dados, percentuais, horários e mapas dos sketches são demonstrativos. Os estados interativos não persistem, não usam API/IA real e não substituem a lógica do Viajador. A síntese de voz de P07 depende do navegador. As referências externas exigem internet.
- Os scores são julgamento subjetivo de impacto, não pesquisa de usuários. As paletas, direção Atlas Vivo e escolhas de layout são sugestões para aprovação. Nenhuma implementação de produção faz parte desta branch.

## Documentos comuns
- `WORKFLOW.md` — auditoria somente leitura e prototipação autorizada.
- `VALIDACAO.md` — evidências e limites da validação dos sketches.
- `DESIGN.md` — direção visual compartilhada e restrições.
- `REFERENCIAS.md` — catálogo de referências e aplicação específica.
- `DECISOES.md` — registro de aprovação, dependências e integração.
