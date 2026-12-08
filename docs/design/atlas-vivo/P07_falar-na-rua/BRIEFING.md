# P07 — Falar: experiência de uso na rua

**Status:** proposta para avaliação, não aprovada.  
**Escopo:** Falar  
**Prioridade:** Alta · **Impacto subjetivo:** 8/10 · **Complexidade:** Baixa a média

## Objetivo
A comunicação deve funcionar rapidamente, sob sol e com uma mão.

## O que fazer
- Frase no idioma local em destaque, tradução, pronúncia e ação Ouvir.
- Modo Mostrar em tela cheia com tipografia muito grande; retorno imediato.
- Categorias e busca eficientes, preservando frases e áudio disponíveis.

## Alternativas para avaliar
- A — Cartão editorial com frase e tradução.
- B — Modo Mostrar sem distrações, em contraste alto.

O arquivo `exemplo.html` é um sketch responsivo e independente, destinado a ilustrar a proposta; não contém todas as alternativas completas. Na Fase 1, avaliar as alternativas sem criar protótipos. Na Fase 2, somente após aprovação explícita, produzir 2–3 alternativas comparáveis se solicitado. Não interpretar o conteúdo de demonstração como dado real.

## Referências
IDs: R07, S02. Consultar o [catálogo central](../REFERENCIAS.md) para URLs e justificativas.

## Assets e direção artística
- Sem fotografia no fundo das frases; ícones SVG de áudio e tela cheia.
- Exemplo: ¿Me traés la cuenta, por favor? / Pode trazer a conta, por favor?

## Integração com outras propostas
P09 fornece comportamento de movimento; P10 adapta lista e detalhe. Preservar áudio e dados de frases existentes.

## Critérios de aceitação
- [ ] Mostrar e sair funcionam com teclado/toque e restauram o foco.
- [ ] Reprodução indica estado real, permite pausa e informa indisponibilidade; não animar sem áudio.
- [ ] Frases longas cabem em 320 px; modo Mostrar não depende de rede.
- [ ] Validar os seis breakpoints (320, 360, 390, 768, 1024, 1440 px) e o checklist do [WORKFLOW.md](../WORKFLOW.md).
- [ ] Preservar navegação, dados e comportamento já existentes; testar foco, contraste, estados vazios e offline.
- [ ] Informar arquivos alterados, decisões não aprovadas, regressões e limitações.

## Entrega esperada
Protótipo HTML/CSS/JS separado, screenshots desktop/mobile, breve comparação das alternativas, lista de assets/dependências e plano de integração. Só implementar na produção após autorização explícita. Seguir [DESIGN.md](../DESIGN.md), [WORKFLOW.md](../WORKFLOW.md) e regras do repositório. A entrega de protótipo descrita acima pertence exclusivamente à Fase 2; na Fase 1 entregar apenas auditoria e proposta de decisão.
