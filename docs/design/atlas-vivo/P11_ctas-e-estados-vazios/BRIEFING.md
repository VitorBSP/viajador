# P11 — CTAs, estados vazios e encerramentos

**Status:** proposta para avaliação, não aprovada.  
**Escopo:** Transversal  
**Prioridade:** Média · **Impacto subjetivo:** 6.5/10 · **Complexidade:** Baixa

## Objetivo
Dar um próximo passo útil sem transformar o aplicativo em página de vendas.

## O que fazer
- Chamadas para primeiro roteiro, primeiro álbum, fim do dia e explorar outro território.
- CTA de instalação PWA somente quando fizer sentido; fallback de instruções se prompt não estiver disponível.
- Rodapé mínimo no aplicativo; rodapé mais expressivo apenas em landing page.

## Alternativas para avaliar
- A — A estrada te espera: ilustração em papel e CTA de roteiro.
- B — O mundo deixa marcas: selo e álbum.
- C — Encerramento com linhas topográficas, marca e links essenciais.

O arquivo `exemplo.html` é um sketch responsivo e independente, destinado a ilustrar a proposta; não contém todas as alternativas completas. Na Fase 1, avaliar as alternativas sem criar protótipos. Na Fase 2, somente após aprovação explícita, produzir 2–3 alternativas comparáveis se solicitado. Não interpretar o conteúdo de demonstração como dado real.

## Referências
IDs: C03, F01, F02, F03, F04, F05, S02. Consultar o [catálogo central](../REFERENCIAS.md) para URLs e justificativas.

## Assets e direção artística
- Ilustração arquitetônica, estrada em traço, selo, linhas topográficas; aproveitar P08.
- Links de Heron vieram da avaliação anterior e podem ter mudado.

## Integração com outras propostas
Usa componentes e arte de P08; preservar comportamento de instalação e offline existentes.

## Critérios de aceitação
- [ ] Estado vazio explica próximo passo e não é exibido sobre conteúdo existente.
- [ ] CTAs conduzem à ação real e não disputam com navegação; instalação é honesta sobre suporte.
- [ ] Rodapé mobile discreto, sem reproduzir o menu inteiro nem ocupar a tela.
- [ ] Validar os seis breakpoints (320, 360, 390, 768, 1024, 1440 px) e o checklist do [WORKFLOW.md](../WORKFLOW.md).
- [ ] Preservar navegação, dados e comportamento já existentes; testar foco, contraste, estados vazios e offline.
- [ ] Informar arquivos alterados, decisões não aprovadas, regressões e limitações.

## Entrega esperada
Protótipo HTML/CSS/JS separado, screenshots desktop/mobile, breve comparação das alternativas, lista de assets/dependências e plano de integração. Só implementar na produção após autorização explícita. Seguir [DESIGN.md](../DESIGN.md), [WORKFLOW.md](../WORKFLOW.md) e regras do repositório. A entrega de protótipo descrita acima pertence exclusivamente à Fase 2; na Fase 1 entregar apenas auditoria e proposta de decisão.
