# P10 — Experiência desktop própria

**Status:** proposta para avaliação, não aprovada.  
**Escopo:** Todos os pilares  
**Prioridade:** Alta · **Impacto subjetivo:** 8.5/10 · **Complexidade:** Média a alta

## Objetivo
Usar o espaço de tela para melhorar leitura e planejamento, não esticar mobile.

## O que fazer
- Explorar: composição editorial; Roteiro: timeline + mapa; Falar: categorias + frases.
- GuIA: conversa + referências; Álbum: páginas duplas.
- Manter o mesmo conteúdo, modelo de dados, estado, ações e identidade do mobile.

## Alternativas para avaliar
- A — Revista editorial para Explorar.
- B — Workspace dividido para Roteiro, Falar e GuIA.
- C — Livro aberto para Álbum.

O arquivo `exemplo.html` é um sketch responsivo e independente, destinado a ilustrar a proposta; não contém todas as alternativas completas. Na Fase 1, avaliar as alternativas sem criar protótipos. Na Fase 2, somente após aprovação explícita, produzir 2–3 alternativas comparáveis se solicitado. Não interpretar o conteúdo de demonstração como dado real.

## Referências
IDs: D04, D03, S01, S03, R04. Consultar o [catálogo central](../REFERENCIAS.md) para URLs e justificativas.

## Assets e direção artística
- Usar as fotografias e componentes já aprovados em P01/P03/P04/P05.
- Evitar criar um segundo design system para desktop.

## Integração com outras propostas
Integra todas as propostas; finalizar depois das decisões sobre telas principais.

## Critérios de aceitação
- [ ] Validar larguras 360, 390, 768, 1024 e 1440 px, sem overflow horizontal.
- [ ] Não duplicar ações nem estado entre versões; preservar navegação e acesso às funcionalidades.
- [ ] Mapa e painéis colapsam quando necessário; leitura confortável sem linhas excessivas.
- [ ] Validar os seis breakpoints (320, 360, 390, 768, 1024, 1440 px) e o checklist do [WORKFLOW.md](../WORKFLOW.md).
- [ ] Preservar navegação, dados e comportamento já existentes; testar foco, contraste, estados vazios e offline.
- [ ] Informar arquivos alterados, decisões não aprovadas, regressões e limitações.

## Entrega esperada
Protótipo HTML/CSS/JS separado, screenshots desktop/mobile, breve comparação das alternativas, lista de assets/dependências e plano de integração. Só implementar na produção após autorização explícita. Seguir [DESIGN.md](../DESIGN.md), [WORKFLOW.md](../WORKFLOW.md) e regras do repositório. A entrega de protótipo descrita acima pertence exclusivamente à Fase 2; na Fase 1 entregar apenas auditoria e proposta de decisão.
