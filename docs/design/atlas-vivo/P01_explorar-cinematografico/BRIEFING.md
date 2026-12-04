# P01 — Explorar: experiência cinematográfica

**Status:** proposta para avaliação, não aprovada.  
**Escopo:** Explorar  
**Prioridade:** Máxima · **Impacto subjetivo:** 10/10 · **Complexidade:** Média

## Objetivo
Fazer o usuário desejar conhecer o lugar.

## O que fazer
- Hero fotográfico full-bleed com título editorial, ações essenciais e navegação integrada.
- Alternar destaque grande, dois recortes lado a lado e descoberta cultural; preservar busca e categorias.
- Adaptar a fotografia ao território, sem substituir imagens reais por cenas inventadas.

## Alternativas para avaliar
- A — Cinema: fotografia até as bordas, título grande e controles discretos, sem cabeçalho rígido.
- B — Capa editorial: fotografia dominante com títulos em papel creme e busca visível.
- C — Cartão-postal panorâmico: enquadramento horizontal e sequência de descobertas.

O arquivo `exemplo.html` é um sketch responsivo e independente, destinado a ilustrar a proposta; não contém todas as alternativas completas. Na Fase 1, avaliar as alternativas sem criar protótipos. Na Fase 2, somente após aprovação explícita, produzir 2–3 alternativas comparáveis se solicitado. Não interpretar o conteúdo de demonstração como dado real.

## Referências
IDs: V02, S01, S02, S03, L01, L02, L03. Consultar o [catálogo central](../REFERENCIAS.md) para URLs e justificativas.

## Referências complementares a comparar na Fase 1

- [L01 — Painel editorial](referencias/painel-editorial.webp): referência principal de linguagem visual; hero fotográfico, serifada editorial, navegação discreta, busca e descoberta por cards. Desktop com base creme e mobile com base escura são exemplos, não exigência de temas diferentes.
- [L02 — Três estudos refinados](referencias/viajador_p01_refinado_com_imagens.html): Horizonte (impacto e busca), Editorial (menos ruído) e Mosaico (ritmo visual).
- [L03 — Híbrido Horizonte + Editorial](referencias/viajador_p01_hibrido_recomendado.html): hipótese prioritária para comparar com o sketch e o produto real, não aprovação.

Avaliar e recomendar quais características aproveitar, adaptar ou descartar, em conjunto com P02 e considerando P05/P10. Preservar fotografia dominante sem tornar a busca secundária; mobile deve manter busca e acesso aos cinco pilares, com GuIA central elevada e apenas a aba real ativa. Não importar os cabeçalhos externos de apresentação, controles fictícios, textos de demonstração, emojis como sistema de ícones, fotos genéricas associadas a lugares reais, distâncias, coordenadas ou itinerários não verificados. A seleção territorial deve seguir os dados e estados reais do produto. Não substituir o design system compartilhado pelas cores dos anexos; qualquer mudança exige decisão explícita.

Os dois HTMLs são arquivos históricos originais, dependem de Google Fonts e Unsplash e não são certificados para offline, responsividade ou acessibilidade. O painel é conceitual, não fonte documental. Validar fotos/licenças, recorte e legibilidade, peso, fallback, navegação e busca reais, tema claro/escuro, safe-area e contraste antes de qualquer protótipo autorizado. Na Fase 1, apenas registrar evidências e recomendação; não criar ou editar protótipos.

## Assets e direção artística
- Fotografias reais de Cabo Polonio, Aparados da Serra e Montevidéu; luz natural, horizonte, escala humana, espaço negativo para o título.
- Se o hero não carregar, manter fundo de marca e conteúdo acessível.

## Integração com outras propostas
P02 fornece o seletor; P05 abre detalhes; P10 adapta a composição desktop. Não criar outro roteador.

## Critérios de aceitação
- [ ] Busca, seleção territorial, categorias e detalhe permanecem acessíveis sem rolagem excessiva.
- [ ] Hero tem leitura em 360 px e 1440 px, com texto sobre área de contraste suficiente.
- [ ] As três alternativas usam o mesmo conteúdo e a mesma navegação; sem publicidade ou textos redundantes.
- [ ] Validar os seis breakpoints (320, 360, 390, 768, 1024, 1440 px) e o checklist do [WORKFLOW.md](../WORKFLOW.md).
- [ ] Preservar navegação, dados e comportamento já existentes; testar foco, contraste, estados vazios e offline.
- [ ] Informar arquivos alterados, decisões não aprovadas, regressões e limitações.

## Entrega esperada
Protótipo HTML/CSS/JS separado, screenshots desktop/mobile, breve comparação das alternativas, lista de assets/dependências e plano de integração. Só implementar na produção após autorização explícita. Seguir [DESIGN.md](../DESIGN.md), [WORKFLOW.md](../WORKFLOW.md) e regras do repositório. A entrega de protótipo descrita acima pertence exclusivamente à Fase 2; na Fase 1 entregar apenas auditoria e proposta de decisão.
