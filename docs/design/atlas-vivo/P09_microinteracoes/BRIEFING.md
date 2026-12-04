# P09 — Microinterações e movimento

**Status:** proposta para avaliação, não aprovada.  
**Escopo:** Transversal  
**Prioridade:** Alta · **Impacto subjetivo:** 8.5/10 · **Complexidade:** Média

## Objetivo
Dar feedback e continuidade espacial sem retardar tarefas.

## O que fazer
- Carimbo ao visitar, transição de aba ativa e abertura de mapa.
- Transições de território, expansão de foto e desbloqueio de conquista com propósito.
- Respeitar reduced motion, evitar loops decorativos, manter foco e estados sem depender de animação.

## Alternativas para avaliar
- A — Carimbo de visita e desfazer.
- B — Barra inferior existente com indicador ativo.
- C — Painéis e mapas com expansão progressiva.

O arquivo `exemplo.html` é um sketch responsivo e independente, destinado a ilustrar a proposta; não contém todas as alternativas completas. Na Fase 1, avaliar as alternativas sem criar protótipos. Na Fase 2, somente após aprovação explícita, produzir 2–3 alternativas comparáveis se solicitado. Não interpretar o conteúdo de demonstração como dado real.

## Referências
IDs: V05, V04, V01, R01, R03, R07. Consultar o [catálogo central](../REFERENCIAS.md) para URLs e justificativas.

## Assets e direção artística
- SVG próprio do carimbo e ícones, CSS transform/opacity.
- Não importar efeito complexo se a alternativa CSS resolve.

## Integração com outras propostas
Transversal: cada tela é dona do estado de domínio; P09 só trata apresentação.

## Critérios de aceitação
- [ ] Estados finais idênticos com ou sem animação; não bloquear clique repetido nem disparar duplicatas.
- [ ] Barra mantém ordem Explorar, Falar, GuIA, Roteiro e Álbum.
- [ ] Registrar duração, propriedade animada e fallback; testar prefers-reduced-motion.
- [ ] Validar os seis breakpoints (320, 360, 390, 768, 1024, 1440 px) e o checklist do [WORKFLOW.md](../WORKFLOW.md).
- [ ] Preservar navegação, dados e comportamento já existentes; testar foco, contraste, estados vazios e offline.
- [ ] Informar arquivos alterados, decisões não aprovadas, regressões e limitações.

## Entrega esperada
Protótipo HTML/CSS/JS separado, screenshots desktop/mobile, breve comparação das alternativas, lista de assets/dependências e plano de integração. Só implementar na produção após autorização explícita. Seguir [DESIGN.md](../DESIGN.md), [WORKFLOW.md](../WORKFLOW.md) e regras do repositório. A entrega de protótipo descrita acima pertence exclusivamente à Fase 2; na Fase 1 entregar apenas auditoria e proposta de decisão.
