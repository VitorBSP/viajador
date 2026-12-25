# Formato de um país

Cada país é um arquivo `data/<código>.js` que registra um objeto em `window.VIAJADOR.paises`. Só dados literais: nada de variáveis, funções ou textos concatenados com `+`.

```js
window.VIAJADOR = window.VIAJADOR || { paises: {} };
window.VIAJADOR.paises.uy = { codigo: "uy", /* ... */ };
```

Para começar um país novo, copie `data/_modelo.js`. Arquivos que começam com `_` não são validados por padrão.

Para validar:

```bash
python scripts/validar.py
```

## Campos do país

Todos são obrigatórios, porque `app.js` usa cada um sem conferir se existe.

| Campo | Tipo | Regra |
|---|---|---|
| `codigo` | texto | 2 letras minúsculas (ISO 3166). Igual ao nome do arquivo e à chave em `paises`. |
| `nome` | texto | Nome em português. |
| `bandeira` | texto | Emoji da bandeira. |
| `voz` | lista de textos | Idiomas para a voz do navegador, do mais específico ao mais geral. Pelo menos 1. |
| `cidades` | lista de textos | Cidades cobertas. Deve bater com `lugares[].cidade`. |
| `intro` | texto | Uma ou duas frases sobre o espanhol local. |
| `situacoes` | lista | Pelo menos 1. |
| `girias`, `ditados`, `falsosAmigos`, `pronuncia`, `comidas`, `lugares` | lista | Podem estar vazias (gera aviso e a tela fica em branco), mas precisam existir. |
| `conversas`, `etiqueta`, `checklist`, `guia`, `historias`, `quiz` | lista | Opcionais. |
| `imagens` | objeto | Opcional: créditos em `lugares` (por id do guia), `pessoas` (por nome) e `origem`. |
| `artigo` | texto | Opcional: `o`, `a`, `os` ou `as`, para o app escrever "Quiz do Uruguai" e "Como nasceu a Argentina". Sem ele, "Quiz de Cuba". |
| `origem` | objeto | Opcional: aba "Origem do país". `lead`, `imagem` (caminho no repositório), `alt`, `legenda` e, se quiser, `quiz` (id de um nível). Exige `fundacao` na primeira história. |
| `rapidas` | lista | Opcional: atalhos da tela inicial, `{ rotulo, icone, es }`, com o `es` exato de uma frase de `situacoes` ou `lugares`. Sem ela, o app procura "baño", "la cuenta", "sacás una foto" e "ayuda"; se nada bater, a faixa some. |
| `capas` | lista de textos | Opcional: ilustrações do topo que o país usa (`inicio`, `lugares`, `girias`...). Sem ela, todas aparecem; várias são do Uruguai. |
| `ia` | verdadeiro/falso | Opcional: `true` mostra a aba do GuIA. O app envia o código do país, e a função `supabase/functions/guia` escolhe a persona (`rs` fala como gaúcho, sem espanhol). O validador recusa `true` em país sem persona no servidor (hoje só `uy` e `rs`, em `PERSONAS_GUIA`). |
| `ranking` | verdadeiro/falso | Opcional: `true` liga o ranking geral do Quiz (`supabase/ranking.sql`). A tabela não tem coluna de país, então só um país pode ter, e todos os níveis do `quiz` precisam estar na lista da tabela. Hoje: Uruguai. Sem ele, o ranking fica no aparelho. |
| `frasesQuiz` | lista de 3 textos | Opcional: frase do resultado do Quiz, na ordem acertou tudo, acertou metade ou mais, acertou menos. Sem ela, português neutro ("Perfeito. Acertou tudo."). |
| `rotuloCidades` | lista de 2 textos | Opcional: como chamar as `cidades` nos modelos de post do álbum, no singular e no plural. O RS usa `["região", "regiões"]`. Sem ele, "cidade" e "cidades". |
| `mapa` | objeto | Opcional: mapa esquemático do álbum "Por onde andei". Cada chave é uma cidade de `cidades`, com `[coluna, linha]` ou `[coluna, linha, largura, altura]`. |
| `parabens` | lista de textos | Opcional: comemorações locais mostradas ao completar um nível do álbum. |
| `sugestoesIA` | lista de textos | Opcional: perguntas prontas do GuIA Turístico. Sem ela, o app usa sugestões genéricas. |
| `futebol` | objeto | Opcional: `intro`, `titulos`, `momentos`, `clubes`, `estadios`, `idolos`, `cultura`, `jogo`, `frases`, `fontes`. |

## Itens de cada lista

Na coluna "Opcionais", o campo pode faltar, mas não pode estar vazio. Nos demais, nenhum texto pode ser vazio.

| Lista | Obrigatórios | Opcionais | Único no país |
|---|---|---|---|
| `situacoes[]` | `id`, `icone`, `titulo`, `frases` | | `id` |
| `girias[]` | `es`, `pt`, `pr` | `ex`, `dica`, `regioes` | `es` |
| `ditados[]` | `es`, `pt`, `uso` | `regioes` | `es` |
| `falsosAmigos[]` | `es`, `pt`, `errado` | | `es` |
| `pronuncia[]` | `regra`, `ex` | `dica` | `regra` |
| `comidas[]` | `nome`, `desc`, `pedir` | `regioes` | `nome` |
| `lugares[]` | `cidade`, `itens` | | `cidade` |
| `lugares[].itens[]` | `nome`, `icone`, `dica`, `frases` | `prioridade`, `minutos`, `turno`, `alternativa`, `coords` | `nome` (na cidade) |
| frase (em `frases[]`) | `es`, `pt`, `pr` | `dica`, `regioes` | ver abaixo |
| `conversas[]` | `id`, `icone`, `titulo`, `passos` | | `id` |
| `conversas[].passos[]` | `titulo`, `es` | | |
| `etiqueta[]` | `titulo`, `texto` | | |
| `checklist[]` | `id`, `texto` | `nota` | `id` |
| `guia[]` | `id`, `lugar`, `coords`, `revisado`, `resumo`, `historia`, `reparar`, `fontes` | | `id` |
| `guia[].fontes[]` | `titulo`, `url` | | |
| `historias[]` | `id`, `titulo`, `icone`, `intro`, `momentos`, `costumes`, `pessoas`, `estrelas`, `datas`, `fontes` | `fundacao`, `base` | `id` |
| `historias[].momentos[]`, `datas[]` | `data`, `titulo`, `texto` | | |
| `historias[].costumes[]` | `titulo`, `texto` | | |
| `historias[].pessoas[]` | `nome`, `origem`, `texto` | | |
| `historias[].estrelas[]` | `nome`, `area`, `origem`, `texto` | | |
| `quiz[]` | `id`, `titulo`, `icone`, `descricao`, `perguntas` | | `id` |
| `quiz[].perguntas[]` | `pergunta`, `certa`, `erradas` (3 ou mais), `explica` | `imagem` | |

- **`id` da situação:** só `a-z`, `0-9` e `-`, porque vai na URL (`#/s/comer`).
- **`frases`:** pelo menos 1 em cada situação e em cada lugar.
- **`girias[]`:** use `ex` ou `dica`. Se houver os dois, o app mostra só `ex`.
- **`conversas[].passos[].es`:** lista de frases de `situacoes` ou `lugares`, citadas pelo texto exato de `es`. Citação inexistente é erro.
- **Roteiro (`lugares[].itens[]`):** `prioridade` é `"obrigatorio"` ou `"recomendado"` (sem o campo, recomendado). `minutos` é o tempo sugerido no lugar, de 10 a 600 (sem ele, 90); acima de 270, o lugar ocupa o dia inteiro, como bate-volta. `turno: "noite"` manda o lugar para a noite (só nas noites da cidade onde o dia termina). `alternativa` é o `nome` exato de outro lugar do país, mostrado como plano B. `coords` serve para o lugar que não está no `guia`; quem está no `guia` usa as coordenadas de lá, e é com elas que o roteiro calcula a estrada (linha reta × 1,3, a 70 km/h). A aba Roteiro só aparece se algum lugar tiver `prioridade`.
- **`regioes`** (em palavras de `situacoes`, `girias`, `ditados` e `comidas`): nomes iguais aos de `cidades`. Ao filtrar por uma região, aparece só o que tem ela em `regioes`; o que não tem `regioes` vale para o país todo e aparece só em "Todas".
- **`guia[]`:** `lugar` é o `nome` exato de um item de `lugares`, de onde vêm as frases. `coords` é `[latitude, longitude]`. `revisado` é o mês da última conferência (`AAAA-MM`). `historia` é uma lista de parágrafos, e cada fato precisa estar nas `fontes`.
- **`falsosAmigos[].pt`:** começar com `⚠️` destaca o item como alerta (palavrão, por exemplo).
- **`ditados[]` e `comidas[].pedir`:** não têm campo de pronúncia, e o app não mostra pronúncia neles.

## Pronúncia (`pr`)

Escrita do jeito brasileiro, com a sílaba tônica em MAIÚSCULA: `DON-de es-TÁ el BA-nho`. O validador avisa quando:

- nenhuma letra está em maiúscula;
- `es` e `pr` têm números diferentes de palavras (o teste é ignorado se `es` tiver algarismos);
- `es` e `pr` têm números diferentes de opções separadas por `/`.

## O que o validador reporta

- **Erro** (saída 1): campo obrigatório ausente ou vazio, tipo errado, id ou chave repetidos, arquivo que não pode ser lido.
- **Aviso** (não reprova): campo desconhecido, seção vazia, cidade que não bate, pronúncia suspeita, frase repetida.

Frases iguais em `situacoes`, `lugares` ou `comidas[].pedir` geram aviso porque os favoritos guardam o texto de `es`: salvar uma marca as duas.

## Como um país aparece no site

1. Inclua `<script src="data/<código>.js"></script>` em `index.html`, depois do Uruguai. O primeiro script é o país padrão.
2. Inclua o arquivo em `NUCLEO`, no `sw.js`, e suba `VERSAO`, para funcionar sem internet.
3. O seletor no topo lista os países carregados. A escolha, os favoritos, o checklist, o quiz e o ranking do aparelho ficam guardados por país.
4. Se o primeiro idioma de `voz` for português (`pt-BR`), o app entende que não há tradução: `es` é como se fala no lugar e `pt` é o que quer dizer. Somem "Ouvir" e "Mostrar", "Pronúncia" vira "Jeito de falar" e a busca sugere gírias do lugar.
5. As abas de seções opcionais (`guia`, `historias`, `origem`, `futebol`, `quiz`, `conversas`, `checklist`/`etiqueta`, `moeda`) somem quando o país não as tem. O app descobre os destinos por `Object.values(window.VIAJADOR.paises)` e não tem código para um país específico: tudo o que muda de um para outro vem dos dados (`artigo`, `voz`, `ia`, `ranking`, `frasesQuiz`, `rotuloCidades`) ou da arte opcional em `app.js` (`BANDEIRAS`, `CONTORNOS`, `CORES_CONFETE`), que tem um neutro para quem não tem a sua.

O que depende do servidor:

- **Ranking online:** `supabase/ranking.sql` só aceita os níveis do Uruguai e não separa países. Por isso `ranking: true` vale para um país só.
- **GuIA Turístico:** `supabase/functions/guia/index.ts` tem persona do Uruguai e do RS. Para liberar outro país (AR e SP são o #146), a persona entra no servidor e o código entra em `PERSONAS_GUIA`, no `validar.py`.
- **Fotos:** ficam em `img/guia/<id>.jpg` e `img/pessoas/<id>.jpg`, sem pasta por país. O validador recusa id repetido entre países e, nos países escritos à mão, id com o prefixo de um país gerado pelo sync (`ar-`, `sp-`), para um pacote novo nunca sobrescrever uma foto antiga. Países gerados usam sempre o próprio prefixo.

Rotas que cruzam destinos (RS ↔ SC, UY ↔ AR, PR ↔ PY) ainda não estão no formato: a proposta está em `docs/ROTAS-DE-FRONTEIRA.md`.

`historias[].base` é o `id` de outra história. A página mostra primeiro a região e depois, em "Vale para o estado todo", os costumes e as datas da base. No RS, a primeira história é o estado e as 8 regiões apontam para ela.

`regioes` em `girias`, `ditados` e `comidas` deve usar nomes de `cidades`. Em `comidas`, o filtro de cidade da aba Lugares esconde as comidas de outras regiões.

## Países gerados pelo Atlas (`ar`, `sp`)

`data/ar.js` e `data/sp.js` não são editados à mão: vêm dos pacotes de `VitorBSP/duckai-viajador-packs` (repositório privado, só leitura) pelo `scripts/sync_acervo.py`, que confere o `manifest.json`, o tamanho e o SHA-256 de cada pacote e a licença e o prefixo (`ar-*`, `sp-*`) de cada mídia antes de escrever qualquer arquivo. Cada chave de primeiro nível do pacote e de cada seção (`meta`, `historia`, `lingua`, `quiz`, `lugares_guia`) precisa estar mapeada em `ESTRUTURA`, no script: **chave nova faz o sync falhar**, para nenhum conteúdo do Atlas sumir em silêncio. `lugares_guia` vira `lugares`, `guia` e `futebol`; cada foto de guia vai para `img/guia/<id>.jpg`, com crédito em `imagens.lugares`, e precisa entrar no `FOTOS` do `sw.js`. O que foi gerado também precisa bater com as `contagens` do manifesto. Atenção: lá, `frases` soma as frases das situações **e** as dos lugares. Ficam de fora só os campos que este schema não tem, e eles aparecem no relatório: `id`, `topico_id`, `dificuldade` e `fontes` das perguntas, `imagem_id` da origem e `fontes` gerais de `meta` e `lingua`.

```bash
python3 scripts/sync_acervo.py --fonte ../duckai-viajador-packs           # só confere
python3 scripts/sync_acervo.py --fonte ../duckai-viajador-packs --gerar   # escreve data/ e img/arte/
python3 -m unittest discover -s tests -p 'test_*.py'                     # testes do sync, com pacote falso
```

Incluir o país em `index.html` e no `sw.js` e subir a versão continua manual. Para corrigir um texto, corrija no acervo do Atlas e rode o sync de novo.
