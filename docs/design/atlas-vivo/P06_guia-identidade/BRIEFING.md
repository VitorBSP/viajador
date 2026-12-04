# P06 — GuIA: identidade própria para o assistente

**Status:** proposta para avaliação, não aprovada.  
**Escopo:** GuIA  
**Prioridade:** Alta · **Impacto subjetivo:** 9/10 · **Complexidade:** Média

## Objetivo
Dar personalidade a um amigo local, não a um clone de chat genérico.

## O que fazer
- Símbolo próprio: estrela cartográfica, bússola luminosa ou mascote da Duck AI.
- Sugestões contextuais (por perto, comida, idioma, roteiro), sem poluir a conversa.
- Campo de conversa com feedback de envio, geração, erro e indisponibilidade offline.

## Alternativas para avaliar
- A — Estrela cartográfica luminosa.
- B — Bússola que reage aos estados da conversa.
- C — Pato viajante: mascote integrado com discrição.

O arquivo `exemplo.html` é um sketch responsivo e independente, destinado a ilustrar a proposta; não contém todas as alternativas completas. Na Fase 1, avaliar as alternativas sem criar protótipos. Na Fase 2, somente após aprovação explícita, produzir 2–3 alternativas comparáveis se solicitado. Não interpretar o conteúdo de demonstração como dado real.

## Referências
IDs: R06. Consultar o [catálogo central](../REFERENCIAS.md) para URLs e justificativas.

## Assets e direção artística
- Ícone vetorial próprio, com estados repouso, processamento e concluído.
- Mascote: usar marca existente somente após validar ativos e direção visual.

## Integração com outras propostas
Consome contexto territorial P02 e links de lugares P05. P09 define movimento comum.

## Critérios de aceitação
- [ ] Mensagens, ações, fontes e erros do fluxo atual continuam operacionais.
- [ ] Não simular resposta real: protótipo deve rotular resposta fictícia e produção deve usar a API existente.
- [ ] Campo e histórico acessíveis; teclado não encobre envio; animação desativável.
- [ ] Validar os seis breakpoints (320, 360, 390, 768, 1024, 1440 px) e o checklist do [WORKFLOW.md](../WORKFLOW.md).
- [ ] Preservar navegação, dados e comportamento já existentes; testar foco, contraste, estados vazios e offline.
- [ ] Informar arquivos alterados, decisões não aprovadas, regressões e limitações.

## Entrega esperada
Protótipo HTML/CSS/JS separado, screenshots desktop/mobile, breve comparação das alternativas, lista de assets/dependências e plano de integração. Só implementar na produção após autorização explícita. Seguir [DESIGN.md](../DESIGN.md), [WORKFLOW.md](../WORKFLOW.md) e regras do repositório. A entrega de protótipo descrita acima pertence exclusivamente à Fase 2; na Fase 1 entregar apenas auditoria e proposta de decisão.
