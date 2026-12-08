# P12 — Experiência de abertura especial

**Status:** proposta para avaliação, não aprovada.  
**Escopo:** Inicialização  
**Prioridade:** Experimental · **Impacto subjetivo:** 6/10 · **Complexidade:** Alta

## Objetivo
Dar uma assinatura memorável ao início sem prejudicar o acesso rápido.

## O que fazer
- Explorar atlas que se abre, bússola que se orienta ou paisagens miniaturizadas.
- Preservar o pato/abertura atual como baseline; medir impacto antes de trocar.
- Animação subordinada ao carregamento real, interrompível e com versão estática.

## Alternativas para avaliar
- A — Bússola se orientando.
- B — Atlas abrindo.
- C — Diorama de território (Blender/WebM ou Three.js se justificado).

O arquivo `exemplo.html` é um sketch responsivo e independente, destinado a ilustrar a proposta; não contém todas as alternativas completas. Na Fase 1, avaliar as alternativas sem criar protótipos. Na Fase 2, somente após aprovação explícita, produzir 2–3 alternativas comparáveis se solicitado. Não interpretar o conteúdo de demonstração como dado real.

## Referências
IDs: V01, V03. Consultar o [catálogo central](../REFERENCIAS.md) para URLs e justificativas.

## Assets e direção artística
- Miniatura do farol/costa e dos cânions; arte estilizada claramente ilustrativa.
- Vídeo local curto, poster estático e licença; protótipo CSS antes de avaliar Blender/Three.js.

## Integração com outras propostas
Última etapa; depende de decisões P08/P09. Não acoplar a inicialização a um efeito visual.

## Critérios de aceitação
- [ ] Não adicionar espera artificial: app pronto implica entrada imediata.
- [ ] Erro de mídia, offline e reduced motion exibem fallback sem bloquear acesso.
- [ ] Medir inicialização a frio/quente, tamanho adicional e consumo de recursos; rejeitar regressão desnecessária.
- [ ] Validar os seis breakpoints (320, 360, 390, 768, 1024, 1440 px) e o checklist do [WORKFLOW.md](../WORKFLOW.md).
- [ ] Preservar navegação, dados e comportamento já existentes; testar foco, contraste, estados vazios e offline.
- [ ] Informar arquivos alterados, decisões não aprovadas, regressões e limitações.

## Entrega esperada
Protótipo HTML/CSS/JS separado, screenshots desktop/mobile, breve comparação das alternativas, lista de assets/dependências e plano de integração. Só implementar na produção após autorização explícita. Seguir [DESIGN.md](../DESIGN.md), [WORKFLOW.md](../WORKFLOW.md) e regras do repositório. A entrega de protótipo descrita acima pertence exclusivamente à Fase 2; na Fase 1 entregar apenas auditoria e proposta de decisão.
