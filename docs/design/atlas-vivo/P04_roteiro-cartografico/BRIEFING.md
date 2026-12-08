# P04 — Roteiro: timeline cartográfica

**Status:** proposta para avaliação, não aprovada.  
**Escopo:** Roteiro  
**Prioridade:** Máxima · **Impacto subjetivo:** 9.5/10 · **Complexidade:** Média

## Objetivo
Ajudar o usuário a viver as experiências que escolheu.

## O que fazer
- Timeline por dia e período (manhã, tarde e noite), com paradas, duração e estado.
- Seletor de dias compacto; deslocamento entre paradas e próxima parada destacada.
- Desktop com mapa ao lado da timeline quando houver dados suficientes.

## Alternativas para avaliar
- A — Linha do tempo editorial com foto pequena e hora.
- B — Modo em viagem com próxima parada compacta e etapas concluídas.
- C — Mapa sincronizado com timeline (desktop).

O arquivo `exemplo.html` é um sketch responsivo e independente, destinado a ilustrar a proposta; não contém todas as alternativas completas. Na Fase 1, avaliar as alternativas sem criar protótipos. Na Fase 2, somente após aprovação explícita, produzir 2–3 alternativas comparáveis se solicitado. Não interpretar o conteúdo de demonstração como dado real.

## Referências
IDs: R04, R05, V04, D03, D04, R03. Consultar o [catálogo central](../REFERENCIAS.md) para URLs e justificativas.

## Assets e direção artística
- Fotografias pequenas de pontos reais e mapa com fonte/atribuição adequada.
- Sem rota calculada, declarar estimativa ou omitir métricas; demo usa dados fictícios.

## Integração com outras propostas
P05 fornece detalhe de lugar; P10 define desktop; P03 recebe visitas pelo mesmo modelo.

## Critérios de aceitação
- [ ] Dias e visitas usam dados reais; horários, distâncias e duração não são inventados.
- [ ] Ordem, edição e demais regras do planejador existente permanecem intactas.
- [ ] Sem mapa disponível, timeline continua funcional; seleção por teclado e toque.
- [ ] Validar os seis breakpoints (320, 360, 390, 768, 1024, 1440 px) e o checklist do [WORKFLOW.md](../WORKFLOW.md).
- [ ] Preservar navegação, dados e comportamento já existentes; testar foco, contraste, estados vazios e offline.
- [ ] Informar arquivos alterados, decisões não aprovadas, regressões e limitações.

## Entrega esperada
Protótipo HTML/CSS/JS separado, screenshots desktop/mobile, breve comparação das alternativas, lista de assets/dependências e plano de integração. Só implementar na produção após autorização explícita. Seguir [DESIGN.md](../DESIGN.md), [WORKFLOW.md](../WORKFLOW.md) e regras do repositório. A entrega de protótipo descrita acima pertence exclusivamente à Fase 2; na Fase 1 entregar apenas auditoria e proposta de decisão.
