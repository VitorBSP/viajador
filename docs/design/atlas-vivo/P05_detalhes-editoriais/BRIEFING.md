# P05 — Detalhes dos lugares: guia editorial

**Status:** proposta para avaliação, não aprovada.  
**Escopo:** Detalhe de lugar  
**Prioridade:** Alta · **Impacto subjetivo:** 9/10 · **Complexidade:** Média

## Objetivo
Transformar cada atração em uma pequena reportagem útil.

## O que fazer
- Fotografia ampla, nome, localização e informação essencial; história abaixo.
- Ações Quero ir, Já fui e salvar com hierarquia, sem competir pela mesma atenção.
- Escuta da descrição e revelação progressiva por painel inferior, quando pertinente.

## Alternativas para avaliar
- A — Página editorial: fotografia e narrativa com rolagem.
- B — Painel de detalhes: foto permanece como contexto e informações aparecem em níveis.

O arquivo `exemplo.html` é um sketch responsivo e independente, destinado a ilustrar a proposta; não contém todas as alternativas completas. Na Fase 1, avaliar as alternativas sem criar protótipos. Na Fase 2, somente após aprovação explícita, produzir 2–3 alternativas comparáveis se solicitado. Não interpretar o conteúdo de demonstração como dado real.

## Referências
IDs: R03, S01, S03, R07. Consultar o [catálogo central](../REFERENCIAS.md) para URLs e justificativas.

## Assets e direção artística
- Fotografia documental do local, legenda e crédito; detalhes arquitetônicos para fotos secundárias.
- Não representar uma atração real com imagem gerada que inventa detalhes.

## Integração com outras propostas
P01/P04 abrem o mesmo detalhe. P03 e P09 refletem a ação Já fui.

## Critérios de aceitação
- [ ] Abrir e fechar detalhe restaura a posição anterior e o foco.
- [ ] Todas as ações preservam os handlers e estados reais; sem dados falsos de abertura ou preço.
- [ ] Conteúdo longo, sem imagem, sem áudio e offline têm tratamento digno.
- [ ] Validar os seis breakpoints (320, 360, 390, 768, 1024, 1440 px) e o checklist do [WORKFLOW.md](../WORKFLOW.md).
- [ ] Preservar navegação, dados e comportamento já existentes; testar foco, contraste, estados vazios e offline.
- [ ] Informar arquivos alterados, decisões não aprovadas, regressões e limitações.

## Entrega esperada
Protótipo HTML/CSS/JS separado, screenshots desktop/mobile, breve comparação das alternativas, lista de assets/dependências e plano de integração. Só implementar na produção após autorização explícita. Seguir [DESIGN.md](../DESIGN.md), [WORKFLOW.md](../WORKFLOW.md) e regras do repositório. A entrega de protótipo descrita acima pertence exclusivamente à Fase 2; na Fase 1 entregar apenas auditoria e proposta de decisão.
