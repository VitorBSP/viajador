# Workflow Antigravity — Atlas Vivo

## Fase 1 — Auditoria e decisão (somente leitura)

Objetivo: avaliar compatibilidade e recomendar uma decisão por P, sem implementar nada. Ler `DESIGN.md` e os 12 briefings, referências, sketches e decisões. Na raiz do repositório procurar `AGENTS.md` e regras locais; se ausentes, registrar (na main a62264219aa76b25bda8e2917b27b6c4a74a07fc não havia AGENTS.md). Cruzar com `docs/APP_SPEC.md`, `docs/TOM-DE-VOZ.md`, `docs/PROPOSTA-ROTEIRO-E-ALBUM.md`, `app.js`, `styles.css`, `index.html`, `data/uy.js`, `data/rs.js`, fotos reais em `img/guia/`, arte e fontes existentes, manifest, SW e deploy. Confirmar IDs, handlers, estados, rotas hash, dados e ativos/licenças. Para P01/P02, incluir as referências locais L01–L03 do catálogo na comparação com o produto real; não tratá-las como aprovação nem reutilizar seu código ou dados ilustrativos. Não inventar atrações, distâncias, horários ou persistência.

- Para cada P: listar evidências com caminhos/linhas, acertos, conflitos com a especificação, dependências entre propostas, custo/risco, alternativa recomendada (aprovar, ajustar, rejeitar ou adiar) e critérios verificáveis. P01/P02 devem ser fechados juntos; P03/P04/P08 e P09/P10 exigem contrato comum.
- Apresentar matriz de decisão no formato de DECISOES.md, inclusive impacto técnico e caminho proposto. Não editar o arquivo nesta fase; entregar a matriz na resposta.
- Não editar produção, não alterar docs, não gerar protótipos nem assets, não instalar bibliotecas, não fazer commit. Aguardar aprovação explícita do usuário por P e alternativa antes de iniciar Fase 2.

## Fase 2 — Protótipos isolados (após aprovação explícita)

Somente os Ps/alternativas aprovados. Usar HTML/CSS/JS puro, sem framework novo nem serviços externos obrigatórios; preservar a barra inferior de cinco pilares com GuIA central elevada, tema claro/escuro, safe-area e o PWA offline-first. Prototipar dentro de docs/design/atlas-vivo/Pxx.../ (caminho aprovado na matriz); não copiar markup, CSS ou JS dos sketches para produção. Reutilizar dados e fotos reais do projeto em leitura, mantendo fallbacks. Nenhuma alteração de produção, SW, manifest ou deploy nesta fase; integração exige autorização e PR separados. Usar servidor local em origem/porta isolada sem SW de produção.

### Checklist obrigatório (por alternativa)

- [ ] Testar 320, 360, 390, 768, 1024 e 1440 px, em claro e escuro; registrar largura, altura, tema, navegador, evidência e resultado por caso.
- [ ] Em cada largura: document.documentElement.scrollWidth <= window.innerWidth; sem rolagem horizontal da página, controles cortados ou sobreposição com barra inferior/safe-area.
- [ ] Zero erros de console e exceções de página em carga e ações principais; capturar logs.
- [ ] Fallback sem foto (falha simulada), conteúdo e ações acessíveis; dados reais e atribuições.
- [ ] Simular offline: núcleo utilizável, nenhuma nova dependência remota obrigatória, estado de rede explícito na GuIA. Não registrar SW nos protótipos.
- [ ] prefers-reduced-motion: reduzir/desligar movimento não essencial, sem atrasar acesso.
- [ ] Teclado: Tab/Shift+Tab, Enter/Espaço, Escape em modais, foco visível/restaurado, sem armadilhas; verificar nomes acessíveis, toque e contraste AA.
- [ ] Capturas mobile/desktop; comparar alternativas com conteúdo equivalente; registrar limitações, regressões, arquivos, impacto técnico e dependências.

Atualizar DECISOES.md e VALIDACAO.md com resultados reais somente na fase autorizada; não marcar aprovação ou testes que não ocorreram. Entregar diff isolado para revisão; não fazer merge.
