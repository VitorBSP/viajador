# P02 — Seletor de destinos: atlas interativo

**Status:** proposta para avaliação, não aprovada.  
**Escopo:** Seletor territorial  
**Prioridade:** Alta · **Impacto subjetivo:** 9/10 · **Complexidade:** Média a alta

## Objetivo
Transformar a troca de território em uma descoberta sem comprometer a velocidade.

## O que fazer
- Abrir um painel de destinos a partir do seletor atual.
- Oferecer mapa dobrável com textura leve e lista de territórios; globo como alternativa.
- Indicar destino ativo e cobertura disponível; usar nomes e dados reais.

## Alternativas para avaliar
- A — Globo interativo: rotaciona e aproxima a região escolhida; lista acessível em paralelo.
- B — Mapa dobrável: desdobra o atlas e destaca os territórios disponíveis (preferida inicialmente).

O arquivo `exemplo.html` é um sketch responsivo e independente, destinado a ilustrar a proposta; não contém todas as alternativas completas. Na Fase 1, avaliar as alternativas sem criar protótipos. Na Fase 2, somente após aprovação explícita, produzir 2–3 alternativas comparáveis se solicitado. Não interpretar o conteúdo de demonstração como dado real.

## Referências
IDs: V01, R02, R03. Consultar o [catálogo central](../REFERENCIAS.md) para URLs e justificativas.

## Assets e direção artística
- Mapa geográfico baseado em dados confiáveis; SVG do exemplo é esquemático, não usar como geografia.
- Se 3D for aprovado, entregar demonstração separada e orçamento de bytes/renderização.

## Integração com outras propostas
Consumido por P01, P05, P06 e P03. Uma única fonte de verdade para território.

## Critérios de aceitação
- [ ] Troca de Uruguai e Rio Grande do Sul atualiza o estado territorial existente.
- [ ] Seleção utilizável por teclado e toque, sem exigir arrasto, com cancelamento e retorno de foco.
- [ ] Offline preserva seleção; globo/efeito 3D tem fallback estático e lista.
- [ ] Validar os seis breakpoints (320, 360, 390, 768, 1024, 1440 px) e o checklist do [WORKFLOW.md](../WORKFLOW.md).
- [ ] Preservar navegação, dados e comportamento já existentes; testar foco, contraste, estados vazios e offline.
- [ ] Informar arquivos alterados, decisões não aprovadas, regressões e limitações.

## Entrega esperada
Protótipo HTML/CSS/JS separado, screenshots desktop/mobile, breve comparação das alternativas, lista de assets/dependências e plano de integração. Só implementar na produção após autorização explícita. Seguir [DESIGN.md](../DESIGN.md), [WORKFLOW.md](../WORKFLOW.md) e regras do repositório. A entrega de protótipo descrita acima pertence exclusivamente à Fase 2; na Fase 1 entregar apenas auditoria e proposta de decisão.
