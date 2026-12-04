# P03 — Álbum: passaporte colecionável

**Status:** proposta para avaliação, não aprovada.  
**Escopo:** Álbum  
**Prioridade:** Máxima · **Impacto subjetivo:** 10/10 · **Complexidade:** Média a alta

## Objetivo
Fazer o usuário desejar colecionar as experiências.

## O que fazer
- Capa de passaporte, progresso editorial, páginas de figurinhas e estados de bloqueio.
- Carimbo ao marcar Já fui, com desfazer; compartilhar somente por ação explícita.
- Capas por território, com ilustrações próprias e contagem derivada dos dados.

## Alternativas para avaliar
- A — Passaporte: capa azul com selo dourado e páginas em papel.
- B — Estante de álbuns: capas por território e navegação horizontal inspirada na estante 3D.
- C — Leque de postais: cartões de viagens selecionáveis inspirados no Image Card Fan.

O arquivo `exemplo.html` é um sketch responsivo e independente, destinado a ilustrar a proposta; não contém todas as alternativas completas. Na Fase 1, avaliar as alternativas sem criar protótipos. Na Fase 2, somente após aprovação explícita, produzir 2–3 alternativas comparáveis se solicitado. Não interpretar o conteúdo de demonstração como dado real.

## Referências
IDs: R01, V03, D03, S02. Consultar o [catálogo central](../REFERENCIAS.md) para URLs e justificativas.

## Assets e direção artística
- Ilustrações autorais do Palacio Salvo, Casapueblo, Cabo Polonio e atrações gaúchas.
- Textura de papel leve, carimbos e relevo em CSS/SVG; 3D só se melhorar a experiência.

## Integração com outras propostas
Depende de P08 para arte final, P09 para carimbo e P05 para a ação Já fui. Não duplicar armazenamento.

## Critérios de aceitação
- [ ] Marcar/desmarcar visita altera contagem, figurinha e estado de lugar de forma consistente.
- [ ] Estados 0%, parcial e completo; imagem ausente e álbum vazio não parecem erro.
- [ ] Sem bloquear o acesso a atrações; estado bloqueado representa apenas conquista.
- [ ] Validar os seis breakpoints (320, 360, 390, 768, 1024, 1440 px) e o checklist do [WORKFLOW.md](../WORKFLOW.md).
- [ ] Preservar navegação, dados e comportamento já existentes; testar foco, contraste, estados vazios e offline.
- [ ] Informar arquivos alterados, decisões não aprovadas, regressões e limitações.

## Entrega esperada
Protótipo HTML/CSS/JS separado, screenshots desktop/mobile, breve comparação das alternativas, lista de assets/dependências e plano de integração. Só implementar na produção após autorização explícita. Seguir [DESIGN.md](../DESIGN.md), [WORKFLOW.md](../WORKFLOW.md) e regras do repositório. A entrega de protótipo descrita acima pertence exclusivamente à Fase 2; na Fase 1 entregar apenas auditoria e proposta de decisão.
