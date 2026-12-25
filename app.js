(function () {
  const paises = window.VIAJADOR.paises;
  const $ = (s) => document.querySelector(s);
  const main = $("#conteudo");
  const CHAVE_PAIS = "viajador:pais";
  // O país padrão é o primeiro <script> de dados em index.html. Trocar de país recarrega a página.
  // Multi-território (#147): nada aqui conhece "uy" ou "rs"; tudo sai da lista de destinos carregados.
  const DESTINOS = Object.values(paises);
  let pais = DESTINOS[0];
  try { pais = paises[localStorage.getItem(CHAVE_PAIS)] || pais; } catch (e) {}
  // Preposição + artigo do destino: prep(p, "em") = "no Uruguai", "na Argentina", "em Cuba"; "de" e "a" do mesmo jeito.
  const CONTRAI = {
    em: { o: "no", a: "na", os: "nos", as: "nas" },
    de: { o: "do", a: "da", os: "dos", as: "das" },
    a: { o: "ao", a: "à", os: "aos", as: "às" },
  };
  const prep = (p, base) => `${(CONTRAI[base] || {})[p.artigo] || base} ${p.nome}`;
  const comArtigo = pais.artigo ? `${pais.artigo} ${pais.nome}` : pais.nome;
  // "pelo Uruguai, pela Argentina e por São Paulo": todos os destinos carregados, na ordem do index.html.
  const PREP_POR = { o: "pelo", a: "pela", os: "pelos", as: "pelas" };
  const listaComE = (itens) => (itens.length < 2 ? itens.join("") : `${itens.slice(0, -1).join(", ")} e ${itens[itens.length - 1]}`);
  const destinosDoRodape = (lista) => listaComE(lista.map((p) => `${PREP_POR[p.artigo] || "por"} ${p.nome}`));
  const doNome = prep(pais, "de");
  // Idioma das frases. Em lugar que já fala português (o RS), não há o que traduzir: `es` é como se fala
  // por lá e `pt` é o que quer dizer, então somem "Ouvir", "Mostrar" e os textos sobre espanhol.
  const LANG = pais.voz[0];
  const semTraducao = /^pt/i.test(LANG);
  // Acento territorial sutil (chips ativos), definido no CSS por [data-pais]. A marca no topo fica neutra.
  document.documentElement.dataset.pais = pais.codigo;

  // Favoritos, checklist, quiz e ranking são de cada país. Antes do seletor só existia o Uruguai,
  // então as chaves antigas passam para ":uy"; a antiga só sai depois de copiada.
  const doPais = (chave) => `${chave}:${pais.codigo}`;
  const POR_PAIS = ["viajador:favoritos", "viajador:checklist", "viajador:quiz", "viajador:quiz-vistas", "viajador:ranking"];
  try {
    for (const chave of POR_PAIS) {
      const antigo = localStorage.getItem(chave);
      if (antigo === null) continue;
      if (localStorage.getItem(chave + ":uy") === null) localStorage.setItem(chave + ":uy", antigo);
      if (localStorage.getItem(chave + ":uy") === antigo) localStorage.removeItem(chave);
    }
  } catch (e) {}
  const CHAVE_FAV = doPais("viajador:favoritos");
  const CHAVE_ESCALA = "viajador:escala";
  const CHAVE_CHECK = doPais("viajador:checklist");
  const CHAVE_QUIZ = doPais("viajador:quiz");
  const CHAVE_QUIZ_VISTAS = doPais("viajador:quiz-vistas");
  const RODADA = 10;
  const CHAVE_RANKING = doPais("viajador:ranking");
  const CHAVE_NOME = "viajador:nome";
  // Versão "território.número": 0 = Uruguai, 1 = RS, 2 = o próximo território. O número só cresce (ver docs/VERSOES.md).
  const VERSAO_APP = "2.05";
  const SUPABASE = window.VIAJADOR_SUPABASE || {};
  const supabaseOnline = () => Boolean(SUPABASE.url && SUPABASE.chave);
  // Ranking geral só no país com `ranking: true` nos dados; os outros ficam com o ranking do aparelho.
  // O validar.py garante que os níveis cabem em supabase/ranking.sql e que só um país liga o ranking.
  const rankingOnline = () => supabaseOnline() && pais.ranking === true;
  const TAM_RANKING = 10;
  const ESCALAS = [0.75, 1, 1.25, 1.5, 1.85];
  // Atalhos da tela inicial. O país pode trazer os seus em `rapidas` (com o `es` exato da frase);
  // sem eles, valem estes, em que `chave` é um trecho da frase em espanhol.
  const RAPIDAS = pais.rapidas || [
    { rotulo: "Banheiro", icone: "🚻", ico: "banheiro", chave: "baño" },
    { rotulo: "Conta", icone: "🧾", ico: "recibo", chave: "la cuenta" },
    { rotulo: "Foto", icone: "📷", ico: "camera", chave: "sacás una foto" },
    { rotulo: "Ajuda", icone: "🆘", ico: "sirene", chave: "ayuda" },
  ];

  // Favoritos ficam no aparelho; tudo funciona mesmo se o armazenamento falhar.
  let favoritos = [];
  try { favoritos = JSON.parse(localStorage.getItem(CHAVE_FAV)) || []; } catch (e) {}
  const salvarFav = () => { try { localStorage.setItem(CHAVE_FAV, JSON.stringify(favoritos)); } catch (e) {} };

  let marcados = [];
  try { marcados = JSON.parse(localStorage.getItem(CHAVE_CHECK)) || []; } catch (e) {}

  // "Quero ir" alimenta o roteiro "Do meu jeito"; "Já fui" alimenta o álbum e tira o lugar do roteiro automático.
  // Os dois guardam o nome do lugar, por país; "Já fui" guarda também a data.
  const CHAVE_QUERO = doPais("viajador:quero-ir");
  const CHAVE_FUI = doPais("viajador:ja-fui");
  let queroIr = [];
  let jaFui = {};
  try { queroIr = JSON.parse(localStorage.getItem(CHAVE_QUERO)) || []; } catch (e) {}
  try { jaFui = JSON.parse(localStorage.getItem(CHAVE_FUI)) || {}; } catch (e) {}
  const salvarMarcas = () => {
    try {
      localStorage.setItem(CHAVE_QUERO, JSON.stringify(queroIr));
      localStorage.setItem(CHAVE_FUI, JSON.stringify(jaFui));
    } catch (e) {}
  };
  const NOME_ALBUM = "Por onde andei";

  const esc =(s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // Bandeiras desenhadas, iguais em qualquer sistema. Sem desenho, não há bandeira: o emoji do dado vira "UY" no Windows.
  const BANDEIRAS = {
    uy: '<svg class="bandeira" viewBox="0 0 27 18" role="img" aria-label="Bandeira do Uruguai"><rect width="27" height="18" fill="#fff"/><g fill="#0038a8"><rect y="2" width="27" height="2"/><rect y="6" width="27" height="2"/><rect y="10" width="27" height="2"/><rect y="14" width="27" height="2"/></g><rect width="13" height="10" fill="#fff"/><circle cx="6.5" cy="5" r="3.3" fill="none" stroke="#fcd116" stroke-width="1.4" stroke-dasharray="1.1 .9"/><circle cx="6.5" cy="5" r="2" fill="#fcd116"/></svg>',
    rs: '<svg class="bandeira" viewBox="0 0 27 18" role="img" aria-label="Bandeira do Rio Grande do Sul"><rect width="27" height="18" fill="#e4002b"/><path d="M0 0h20L0 13z" fill="#00843d"/><path d="M27 5v13H7z" fill="#ffd100"/></svg>',
    ar: '<svg class="bandeira" viewBox="0 0 27 18" role="img" aria-label="Bandeira da Argentina"><rect width="27" height="18" fill="#74acdf"/><rect y="6" width="27" height="6" fill="#fff"/><path d="M13.22 8.15L13.5 6.45L13.78 8.15zM13.57 8.1L14.28 7.11L14.09 8.32zM13.9 8.2L15.3 7.2L14.3 8.6zM14.18 8.41L15.39 8.22L14.4 8.93zM14.35 8.72L16.05 9L14.35 9.28zM14.4 9.07L15.39 9.78L14.18 9.59zM14.3 9.4L15.3 10.8L13.9 9.8zM14.09 9.68L14.28 10.89L13.57 9.9zM13.78 9.85L13.5 11.55L13.22 9.85zM13.43 9.9L12.72 10.89L12.91 9.68zM13.1 9.8L11.7 10.8L12.7 9.4zM12.82 9.59L11.61 9.78L12.6 9.07zM12.65 9.28L10.95 9L12.65 8.72zM12.6 8.93L11.61 8.22L12.82 8.41zM12.7 8.6L11.7 7.2L13.1 8.2zM12.91 8.32L12.72 7.11L13.43 8.1z" fill="#f6b40e" stroke="#85340a" stroke-width=".12" stroke-linejoin="round"/><circle cx="13.5" cy="9" r="1.05" fill="#f6b40e" stroke="#85340a" stroke-width=".14"/></svg>',
    sp: '<svg class="bandeira" viewBox="0 0 27 18" role="img" aria-label="Bandeira de São Paulo"><rect width="27" height="18" fill="#fff"/><path d="M0 0h27v1.38H0zM0 2.77h27v1.38H0zM0 5.54h27v1.38H0zM0 8.31h27v1.38H0zM0 11.08h27v1.38H0zM0 13.85h27v1.38H0zM0 16.62h27v1.38H0z" fill="#212125"/><path d="M0 0h10.59v7.06H0z" fill="#fff"/><rect width="10.38" height="6.92" fill="#c40008"/><path d="M1.38 0.35L1.62 1.06L2.37 1.06L1.76 1.51L2 2.22L1.38 1.78L0.77 2.22L1.01 1.51L0.4 1.06L1.15 1.06zM1.38 4.5L1.62 5.22L2.37 5.22L1.76 5.66L2 6.38L1.38 5.94L0.77 6.38L1.01 5.66L0.4 5.22L1.15 5.22zM9 0.35L9.23 1.06L9.99 1.06L9.38 1.51L9.61 2.22L9 1.78L8.39 2.22L8.62 1.51L8.01 1.06L8.77 1.06zM9 4.5L9.23 5.22L9.99 5.22L9.38 5.66L9.61 6.38L9 5.94L8.39 6.38L8.62 5.66L8.01 5.22L8.77 5.22z" fill="#ffec00"/><circle cx="5.19" cy="3.46" r="2.77" fill="#fff"/><path d="M3.58 1.74L4.25 1.69L4.11 1.46L4.54 1.36L4.73 1.79L5.34 1.69L5.5 1.46L5.66 1.8L5.37 2.09L5.56 2.03L5.69 2.21L5.94 1.99L6.2 2.27L6.7 2.23L7.2 2.53L7.23 2.83L6.82 3.3L6.59 4.3L5.79 4.66L5.78 5.01L5.3 5.57L4.86 5.18L5.27 4.75L5.05 4.34L4.82 4.3L4.78 3.68L4.08 3.22L4.04 2.97L3.49 3.11L3.5 2.94L3.33 3L3.14 2.74L3.26 2.48L3.56 2.39z" fill="#294292"/></svg>',
  };
  // Contornos para o mapa da capa do álbum, a partir do IBGE (RS e SP, malha estadual) e do Natural Earth (Uruguai e
  // Argentina, 1:50m), todos de uso livre. SP: municípios do IBGE redistribuídos em github.com/tbrugz/geodata-br
  // (CC0, commit 56dca53), unidos num contorno só. Argentina: continente e Terra do Fogo (dois anéis no mesmo `d`),
  // como o Natural Earth traça o país (github.com/nvkelso/natural-earth-vector, domínio público, commit ca96624). `proj` leva latitude e longitude ao desenho: x = (lon·k − x0)·esc, y = (−lat − y0)·esc.
  const CONTORNOS = {
    uy: { w: 300, h: 322.8, proj: [0.845287, -49.397018, 30.101074, 66.805762], d: "M286.2 243.2 283.4 245.7 280.4 250.4 276.9 261.6 265.1 277.1 262.7 285.9 250 295 241.1 305.3 235.3 305 230 309.4 199.7 322.8 188.8 320.3 180.7 320.3 173.2 314.4 156.1 312.3 145.4 314.6 131 321.1 126.7 321 123.6 320.7 115.8 318 111.5 312.3 89.4 305.7 71.6 290.7 50.5 290.4 34.4 292.4 31.9 290.4 30.3 286.5 26.9 281 13.1 267.8 2.1 254.6 0 241.7 1.5 227.7 4.8 211 4.2 205.8 8.2 202.9 12.2 202.3 16.1 198 19.5 191.5 20.1 186.6 17.4 177.4 15.6 164.7 13.4 158.4 17.8 148.4 18 143.5 15.4 139.2 14.7 134.8 15.9 130.3 15.7 126 14.1 121.8 15.3 118.4 19.3 115.6 22.4 111.4 24.3 105.8 25.4 101.5 25.4 98.5 24.2 95.8 21.7 93.1 22.9 87.9 27.7 80.1 30.8 73.1 32.2 67 32.1 62.1 30.5 58.4 31.2 55.9 34.1 54.5 35.4 50.6 35 40.8 31.9 32.7 34.3 26.3 41 18.9 44.5 13 44.7 8.4 46.8 5.8 50 10.7 59.5 12 69.1 12.2 70.7 10.9 74.4 2.9 79.4 0.6 84.8 0 90.7 0.4 96.9 5.7 114.7 23.1 127.7 35.2 131.7 40.9 135.2 45.2 137.7 49.2 136.6 59.5 136.8 64 137.4 65.3 140.4 65.5 144.8 64.7 148.5 62.5 151.4 59.2 154.3 56.5 156.6 55 157.4 52.8 158.7 50.6 160.1 50.1 162.7 51.8 168.8 57.7 173.5 63.1 174.6 66.3 176.5 69.5 178.4 72.4 179.8 75.1 184.4 78.7 189 81 192.1 78.7 200 86.2 217.4 92.5 220.6 96.3 223.6 101.7 229.7 109.8 238.2 117.2 244.9 120.3 251.5 122.1 255.1 123.7 257.6 126.5 261.6 129.5 264.1 130.7 264.9 133.4 267.5 139.3 270.2 146.8 273.1 153.8 279.5 160.5 286.6 165.7 294 168.6 298.2 172.3 300 176.1 295 181.7 289.6 188.8 284.8 194.4 279.8 198.2 278.2 200.9 277.1 205.1 277.1 227.1 276.7 235.3 277.1 237.5 277.8 238.9 280.9 241.1 284.6 242.9 286.2 243.2Z" },
    rs: { w: 300, h: 291.6, proj: [0.867178, -49.944326, 27.0931, 43.84106], d: "M138.6 213.1 147.1 219.4 148.9 225.6 150.2 232 158 239.2 168 244 174.8 241 175.9 236.6 182.2 234.7 185.1 231.3 181.5 229.8 185.3 221.9 189 221.5 186.5 229.1 189.8 235.3 189.1 243.1 185.2 251.7 181 255.2 174.6 250.1 169.9 249.9 168 259.1 164.8 263.7 162.3 261.8 156.8 270.2 158.5 278.1 155.4 282.2 154.8 289.2 158.6 291.6 160.6 291.6 183.1 271.4 189 263.5 193.8 253.1 196.6 242.7 201.5 230 209 222.2 208.3 212.6 202.9 208.5 204.2 205.9 206.9 201.9 211.3 201.8 212.2 197.5 212.3 193.2 215.7 184.9 219.8 183.8 227.2 183.1 226.8 178 230.2 176.3 233.9 175.1 231.7 170.2 233.6 165.7 236.5 165.7 236.2 155.7 238.6 155.8 240.6 148.5 245.5 146.6 242.7 140.7 238.2 137.4 239.2 129.8 240.4 129.2 241.8 135.5 248.3 138.8 248.6 144.6 253.4 146.5 253.9 141.8 263.8 140 265.1 136.1 268.1 138.5 266.6 148.9 261 143.6 262.6 149.4 262.5 158.4 260.1 163.3 252 166.7 252.4 171.4 243.9 177.2 244.7 183.8 241.7 191.3 237 194.6 234.4 192.9 225.7 204.9 218.8 206.4 216.4 209.4 208.9 207.9 212.1 211.7 209.7 221.4 219.1 211.6 234.5 201.8 243.6 193.4 256.7 179.6 259.5 176.1 276 149.4 279.1 140.8 280.2 137.8 282.2 131.7 284.2 126.4 285.8 122.4 286.3 121.3 288 117.5 291.2 111 291.7 110.2 296.2 103 299.6 97.9 296.6 96.1 292.5 93 290.3 92.3 284.4 94.9 287.4 98.9 287.2 99.2 283.2 95.4 283.5 92.1 288.1 91.6 290.3 86.6 290.4 81.4 290.6 78.9 291.2 71.6 294.8 71 297 66.5 300 67.4 300 67.3 299.1 62.5 295.7 60.3 289.8 59.1 286.1 60.8 272.6 58.8 265.4 57 262.3 51.6 260.2 50.7 255.4 41.6 251.5 37.5 250.6 38.1 248.5 34.8 248.7 34 240.3 28.2 239 27.5 233.3 22.6 229.9 20.4 228.7 21.2 226.6 17.3 224 17 220.7 18.5 218.9 18.8 218.1 16.7 213.3 12.4 210.8 11.1 208.6 11 204.1 10.4 202.7 7.2 201.3 9.9 197.6 8.7 196.7 8.3 196.2 5.5 192.3 7.3 192 6.5 186.4 8.4 182.8 4.9 182.2 4.8 180.3 3.4 175.8 5.5 174.9 2.1 174 0 171.7 0.6 167.5 4.3 162.4 5.1 163.4 1.7 161.1 0.8 156.1 4.4 153.8 3.7 151.9 4.2 147.4 3.9 143.5 3.6 142.8 3.3 138.7 2.6 134.5 7.5 132.4 9.2 129.5 7.5 128.4 12.8 125.8 15.6 121 13.7 118.6 17 114.2 16 112.6 19.8 109.1 20.6 105.6 19.4 102.3 26.6 98.6 30.6 96.7 33.3 90.9 33.5 88.1 36.8 85.7 38.3 84.3 41.3 82 43.5 69.3 50.3 73.2 54.7 72.3 58 66.3 55.3 65 60.8 59.7 62.7 60.5 65.1 53.2 73.7 49.2 75.2 48.3 80.3 44.2 87.1 38.2 88.9 35.3 96.5 31 102 23.7 111.8 17.6 117.4 13.6 117.8 10.1 122.5 10.1 126.2 4.9 132.3 0 135.3 1 138.5 7.8 140.7 14.8 139.9 18.2 132.4 28.3 131.3 35.6 136.3 39.8 143.3 43 144.3 46.2 149.4 49.6 150.8 53.5 154 54.9 158.4 59.7 161.9 60.2 174.9 65.5 174.4 73.3 169.3 76.6 164 82 171.5 85.3 172.9 89.2 182.3 95.8 185.8 97.3 183.7 104.8 190.7 110 190.4 114.3 191.3 118.7 196.3 119.4 199.9 133.3 212.1 138.6 213.1Z" },
    ar: { w: 240, h: 511.3, proj: [0.783506, -57.647412, 21.802539, 15.386781], d: "M192.5 129 189.3 135.2 190.1 139.3 187.1 149.1 187.9 151.1 185.5 155.7 185.7 171.7 184.8 173.5 182.7 174 181.2 182.5 183.1 190.6 181.4 192.2 184.4 198.2 193.2 203.4 197.8 208.6 195.3 216.9 198.9 223 203.2 224.4 203.1 233.2 195.1 245.3 193.2 250.5 185.6 255.9 165.7 262.1 150.3 264.5 141.4 264 135.5 261.5 136 268.4 138.9 270.4 137.4 270.5 138.6 271.7 138 277.3 136.1 278.4 134.7 283 134.8 287.1 136.6 290.4 134.8 293.7 128 297.1 120 297.8 105.2 292.5 105 291.3 102.6 292.4 101.5 297 103.6 312.3 109 314.7 108.6 317.2 110.4 317.4 114.2 316.9 114.7 314.9 112.7 314.1 117.9 312.5 119.9 315.1 120.1 321.5 119.2 323.2 115 324.3 109.6 318.7 103.7 321 103.1 322.5 111.6 325.7 105.3 329.1 100.4 335 100.2 345.9 99 348.9 95.6 351.7 95.7 357.1 89 356.4 84.3 359.7 80 360.9 72.1 373.1 73.2 379.1 82 387.8 93.1 390.1 94.5 393 94 396.5 92.7 398.5 88.6 400.4 92.1 400.4 93.6 402.2 73.7 417.7 71 422.3 69.8 431.7 68.3 433.6 64.1 435.5 59.2 430.1 59.2 432.9 55.4 433.9 60 434 62.1 436.3 55.9 439.8 53.3 447.2 50.8 449.7 52.7 449.2 54.5 457.7 49.6 458.2 55.6 459.7 62.5 469.4 61.9 470.1 61.7 469.1 43.6 464.8 20 464.5 14.1 457.6 15.3 453.9 14.9 444.4 12.9 443.2 5.1 445.2 0.9 435.8 1.3 430.7 0 427.5 1.4 423.3 5.3 423.1 6.5 418.7 11.6 415.3 11.7 411.1 15.5 406.6 12.8 401.2 14.8 395.3 20.1 390.8 19.7 385.1 22.6 382.3 20.5 374.8 23.4 371.6 22 369.8 22.1 365.8 24.9 364.8 26.8 360.5 23.9 356.6 18.5 355.5 18.2 353.4 27.9 353.3 29.1 350.2 28.5 348.3 21.2 347.4 21.3 343.2 22.9 340.5 20.1 331.5 22 329.8 17.8 327.2 17.3 319.7 18.4 318.1 17.7 314.6 22 311.5 20.1 305.4 19.7 292.1 22.7 285.2 21.2 282.7 23.1 280.3 22.4 274.4 24.6 273.9 26.2 263.6 31.6 260.6 32.9 257.6 31.4 256.1 29 245.6 28.6 238.5 29.6 235.6 28.7 231.4 30.4 226.5 34.1 224.5 34.4 222.8 38.2 219.4 38.1 211.1 36.4 206.9 38.4 205.3 42.5 192.3 44.9 191.1 45.3 176.7 42.1 175.4 42.8 170.5 39 159.6 40 156.3 37.7 154.5 36.1 150.3 36.4 146.4 36.9 143.8 39.4 141.9 41.1 132.1 43.6 131.6 45 128.8 43.6 127.3 42.8 115.7 45.2 112.3 47.3 101.7 53.1 94.2 57 82.3 60.1 82.1 63.4 79.6 60.1 71.8 62.2 67 60.1 55.7 62.6 50.6 60.5 45.3 64.2 39.8 75 34.3 79.2 18.4 76.9 15.7 82.8 6.4 86.9 4.8 88.7 0 94.1 4.6 103.5 4.7 108.1 6.6 111.5 15.8 116.4 3.5 129.5 3 132 7.5 137 12.5 140.4 19.3 151.2 30.1 165 35.3 173.5 42.5 189.9 51.3 192.9 57.4 186.4 67.4 185.5 74.3 180.3 82 180.5 84.8 185.8 84.2 198.5 87.2 204.6 87.2 206.6 88.5 209.9 84.9 215.3 86.4 218.8 80.1 222.3 78.9 226.1 74.6 227.8 69.3 228.6 58.1 230.7 58.8 234.1 57.2 237.3 59.5 240 69 239.4 78.2 238 81.8 232.1 86.5 226 88.4 222.7 93.3 215.2 98.5 215.7 101.2 213.2 101.1 200.6 119.9Z M59.4 508.5 59.6 474.7 64.3 481.3 62 480.9 61.3 484 65.3 484.7 67.1 488.7 75.7 496.2 88.5 503.6 94.4 505.5 101.2 505.8 97.7 509.5 85.2 511.3 77.7 509.3Z" },
    sp: { w: 300, h: 193.0, proj: [0.924281, -49.087993, 19.779194, 36.270237], d: "M0 102.5 3.7 98.4 20.8 88.5 24.6 84.4 27.1 78.4 35.4 68.7 34 63.9 35 62.6 38.3 62.5 41.6 57.1 41.4 49.2 44.3 48 46.5 43.4 49.8 42.2 49.4 35.4 50.8 31.3 59 21.2 66.9 18.3 71.9 9.2 82.2 4.6 85 1.3 88.4 0 92.4 3.1 100.8 3.4 103.8 5.3 109.1 6.1 119.3 4.6 122.9 7.3 128.9 6.6 129.5 8 127.8 8.6 127.4 11.8 130.1 19 132 19.3 135.5 13.6 137.3 13.6 138.7 15.5 138.8 22.3 141.1 24 142.2 22.5 141.6 17.7 143.6 13.9 149.6 14 157.7 12.1 163.2 13.1 163.2 9.1 167.5 13.2 170.6 12.3 172.1 9.3 174.7 12.5 176.2 7.6 181.2 7.3 183.5 9.8 189.1 6.6 190.1 9.8 196.2 14 197.1 15.9 194.8 20.6 195 24.2 199.6 26.8 201.6 31.4 201 33.6 198.6 34.5 196.8 40.1 200 43.6 200.9 51 202.8 51.9 204.9 56.9 204.4 59.6 207.5 59.7 212.7 57.3 214.7 58.9 216 57.4 217.7 60.3 221.3 61.3 221 66.5 219.4 68.9 217.5 68.8 217.4 72.1 215.2 74.6 217.8 80.7 214.1 83.3 218.3 85.5 215.8 86.9 214.1 91.7 216.6 96.1 224.7 100.1 223.8 101.4 225.2 104.6 222.3 105.9 227.1 108.1 225.5 112.1 226.4 113.2 233.5 111.7 233.7 114 241.3 110.1 242.1 112.3 243.7 110.8 245.7 111.6 246.6 109.3 247.9 110.1 248 108.4 247.4 106.8 244.4 106.3 248.6 104.2 247.2 102.6 247.8 101.5 249.8 101.6 249.6 104.1 252.5 102.4 252.3 104.2 253.8 104.2 256 101.9 258.5 104.2 262.6 102.9 266.8 98.9 278.3 95.2 280.8 96.3 284.1 102.6 288.3 103.8 292.5 101.3 293.4 102.8 293.9 101.9 297.8 102.5 300 105.1 296.2 110.7 289.8 112.6 288.8 111.2 278.8 116.2 277.7 122.7 272.4 125.1 271.5 127.9 269.4 127.8 269.6 129.4 267.2 129.9 265.9 132.8 260.4 136.7 255.5 137.6 251.7 140.5 249.5 139.3 245.2 141.6 243.5 140.2 240.5 142.2 234.9 143.5 234.1 142.7 230.2 144.9 231.3 146.3 230.5 147.9 232.4 149 234.2 148 232.3 152.7 230.1 152.8 228.7 154.7 227.6 152.2 225.5 152 225 154.3 221.6 154.5 208.3 162.3 206.6 158.2 204.6 157.7 202.5 160.1 203.8 161 203.5 165 200.8 166.3 202.2 169.1 182.9 182.8 175.1 191.3 174.1 189.9 175 188.1 180.2 183.4 178.7 183.8 177 180.5 175.8 182.1 173.2 180.9 174.2 183.4 172.8 183.4 172.7 184.9 169.6 183.4 170.1 188.1 166.6 188.8 164.2 187.8 160.1 191.9 160.4 190.7 157.5 188.6 153.6 193 151.2 189.7 152.7 182.3 154.5 179.9 151.8 177.4 149.1 178.7 148.6 177.4 145.2 178.3 143.5 176.8 139.2 177.9 137.5 176.1 135.7 177.9 127.5 177.5 127.2 173.2 131 165.6 128.3 164.2 125.8 160.9 126.5 158.1 123.4 156.3 120.6 150.4 117.3 147.7 118.9 146.5 119.4 142.3 117.1 140 116.7 135.4 118.8 132.3 117 131.2 118 130.7 116.4 129.5 115 122.8 113 120.4 107.2 118.7 107.6 116.8 105.2 115.3 104.7 113.1 104.4 114.3 102.6 113.2 96.3 115.1 92.8 114.9 91.5 113.4 87.3 114.8 82.2 113 79.4 115.4 77.2 114.6 77.7 113 74.5 109.4 65.5 107.8 61.8 104.7 55.8 104.2 52 105.8 49.7 104.4 46.7 104.8 45.5 102.9 41.4 103.3 39.2 101.1 33.5 99.3 32 103.9 29.7 105 28.8 102.9 20.4 103.5 17.5 101.1 13.7 103.3 4.6 101.2 0.7 104.4Z" },
  };
  const bandeira = (p) => BANDEIRAS[p.codigo] || "";
  // Contorno do destino com um alfinete nas coordenadas (ficha e mapa da ficha). Destino sem contorno: nada.
  function contornoComPino(coords) {
    const c = CONTORNOS[pais.codigo];
    if (!c) return "";
    let pino = "";
    if (Array.isArray(coords) && coords.length === 2) {
      const [k, x0, y0, e] = c.proj;
      const px = Math.max(16, Math.min(c.w - 16, (coords[1] * k - x0) * e));
      const py = Math.max(16, Math.min(c.h - 16, (-coords[0] - y0) * e));
      pino = `<circle class="halo" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="34"/><circle class="pino-mapa" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="15"/>`;
    }
    return `<svg viewBox="0 0 ${c.w} ${c.h}" aria-hidden="true" focusable="false"><path d="${c.d}"/>${pino}</svg>`;
  }
  const normal = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  // Índice de todas as frases, para busca e favoritos.
  const todas = [];
  pais.situacoes.forEach((s) => s.frases.forEach((f) => todas.push({ ...f, origem: s.titulo })));
  pais.lugares.forEach((c) => c.itens.forEach((l) => l.frases.forEach((f) => todas.push({ ...f, origem: l.nome }))));
  pais.comidas.forEach((c) => todas.push({ es: c.pedir, pt: c.nome + " — " + c.desc, pr: "", origem: "Comidas" }));
  const giriaFrase = (g) => ({ es: g.es, pr: g.pr, pt: g.pt, ex: g.ex, dica: g.ex ? "" : g.dica, regioes: g.regioes });
  const ditadoFrase = (d) => ({ es: d.es, pt: d.pt, pr: "", dica: d.uso });
  pais.girias.forEach((g) => todas.push({ ...giriaFrase(g), origem: "Gírias" }));
  pais.ditados.forEach((d) => todas.push({ ...ditadoFrase(d), origem: "Ditados" }));
  ((pais.futebol && pais.futebol.frases) || []).forEach((f) => todas.push({ ...f, origem: "Futebol" }));

  // Termo da busca em andamento; os cartões destacam onde ele aparece.
  let termoBusca = "";
  // Compara sem acento, mas marca o texto original: `mapa` liga cada letra normalizada à sua posição.
  function destacar(texto) {
    const s = String(texto);
    if (!termoBusca) return esc(s);
    let norm = "";
    const mapa = [];
    for (let i = 0; i < s.length; i++) {
      const n = normal(s[i]);
      for (let j = 0; j < n.length; j++) mapa.push(i);
      norm += n;
    }
    let html = "";
    let fim = 0;
    let achou = norm.indexOf(termoBusca);
    while (achou !== -1) {
      const ate = mapa[achou + termoBusca.length - 1] + 1;
      html += esc(s.slice(fim, mapa[achou])) + "<mark>" + esc(s.slice(mapa[achou], ate)) + "</mark>";
      fim = ate;
      achou = norm.indexOf(termoBusca, achou + termoBusca.length);
    }
    return html + esc(s.slice(fim));
  }

  // Voz: usa a melhor voz em espanhol disponível no aparelho.
  let voz = null;
  function escolherVoz() {
    const vozes = speechSynthesis.getVoices();
    for (const lang of pais.voz) {
      voz = vozes.find((v) => v.lang.replace("_", "-").toLowerCase().startsWith(lang.toLowerCase()));
      if (voz) return;
    }
  }
  if ("speechSynthesis" in window) {
    escolherVoz();
    speechSynthesis.onvoiceschanged = escolherVoz;
  }
  // Histórias do guia são lidas em português, um parágrafo por vez.
  function narrar(paragrafos, aoTerminar) {
    if (!("speechSynthesis" in window)) { avisar("Seu navegador não tem voz"); return false; }
    speechSynthesis.cancel();
    const vozPt = speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase().startsWith("pt"));
    paragrafos.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p);
      u.lang = vozPt ? vozPt.lang : "pt-BR";
      if (vozPt) u.voice = vozPt;
      if (aoTerminar && i === paragrafos.length - 1) u.onend = aoTerminar;
      speechSynthesis.speak(u);
    });
    return true;
  }
  // Respostas do GuIA no UY: os trechos em espanhol (entre *itálico* ou aspas, e que batem com uma frase do guia
  // ou têm ¿, ¡, ñ ou acento sem nenhuma letra só do português) vão para a voz em espanhol; o resto, em pt-BR.
  // A pronúncia do guia (DON-de KE-da) fica em português, como sempre foi lida.
  const normalFrase = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zñ0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  const frasesEsNormais = new Set(todas.map((f) => normalFrase(f.es)).filter(Boolean));
  const ehPronuncia = (t) => /-/.test(t) && /\b[A-ZÁÉÍÓÚÑ]{2,}\b/.test(t) && /^[\p{L}\s-]+[.,!?]?$/u.test(t.trim());
  const pareceEspanhol = (t) =>
    !ehPronuncia(t) && (frasesEsNormais.has(normalFrase(t)) || /[¿¡ñÑ]/.test(t) || (/[áéíóú]/i.test(t) && !/[ãõâêôçà]/i.test(t) && !/(^|[^\p{L}])é([^\p{L}]|$)/iu.test(t)));
  function trechosParaVoz(texto) {
    const limpo = String(texto).replace(/\*\*(.+?)\*\*/g, "$1").replace(/#/g, "");
    const partes = [];
    const junta = (t, es) => {
      if (!t.trim()) return;
      const ult = partes[partes.length - 1];
      if (ult && ult.es === es) ult.texto += t; else partes.push({ texto: t, es });
    };
    const marcado = /\*([^*\n]+?)\*|_([^_\n]+?)_|"([^"\n]+?)"|“([^”\n]+?)”/g;
    let resto = 0, m;
    if (!semTraducao) {
      while ((m = marcado.exec(limpo))) {
        const dentro = m[1] || m[2] || m[3] || m[4];
        junta(limpo.slice(resto, m.index), false);
        if (pareceEspanhol(dentro)) junta(dentro, true); else junta(dentro, false);
        resto = m.index + m[0].length;
      }
    }
    junta(limpo.slice(resto), false);
    return partes.map((x) => ({ texto: x.es ? x.texto.trim() : x.texto.replace(/[*_]/g, "").replace(/\s+/g, " ").trim(), es: x.es })).filter((x) => x.texto);
  }
  // Lê a resposta do GuIA: sem voz em espanhol no aparelho (ou no RS), tudo em pt-BR, como antes.
  function narrarGuia(texto) {
    const temVozEs = voz && /^es/i.test(voz.lang);
    if (semTraducao || !temVozEs) return narrar([String(texto).replace(/[*_#]/g, "")]);
    if (!("speechSynthesis" in window)) { avisar("Seu navegador não tem voz"); return false; }
    speechSynthesis.cancel();
    const vozPt = speechSynthesis.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase().startsWith("pt"));
    for (const t of trechosParaVoz(texto)) {
      const u = new SpeechSynthesisUtterance(t.es ? t.texto.replace(/[¿¡…]/g, "") : t.texto);
      const v = t.es ? voz : vozPt;
      u.lang = v ? v.lang : t.es ? pais.voz[0] : "pt-BR";
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    }
    return true;
  }
  // Ouvir (P07-C): com `botao`, a onda só anda depois que a voz começa de fato (onstart) e tocar de novo para.
  // "Voz lenta" fica só na memória e muda a fala de 0,85 para 0,6.
  let vozLenta = false;
  let falandoBtn = null;
  function pararOnda() {
    if (!falandoBtn) return;
    falandoBtn.classList.remove("falando");
    falandoBtn.setAttribute("aria-pressed", "false");
    const rot = falandoBtn.querySelector(".fl-rotulo");
    if (rot) rot.textContent = "Ouvir";
    falandoBtn = null;
  }
  function falar(texto, botao) {
    if (!("speechSynthesis" in window)) return avisar("Seu navegador não tem voz");
    const mesmo = botao && falandoBtn === botao;
    speechSynthesis.cancel();
    pararOnda();
    if (mesmo) return;
    const u = new SpeechSynthesisUtterance(texto.replace(/[¿¡…]/g, ""));
    u.lang = voz ? voz.lang : pais.voz[0];
    if (voz) u.voice = voz;
    u.rate = vozLenta ? 0.6 : 0.85;
    if (botao) {
      u.onstart = () => {
        pararOnda();
        falandoBtn = botao;
        botao.classList.add("falando");
        botao.setAttribute("aria-pressed", "true");
        const rot = botao.querySelector(".fl-rotulo");
        if (rot) rot.textContent = "Parar";
      };
      u.onend = u.onerror = () => { if (falandoBtn === botao) pararOnda(); };
    }
    speechSynthesis.speak(u);
  }

  let timerAviso;
  // Aviso curto no rodapé. Com `acao`, ganha um botão (Desfazer, por padrão) e fica 8 s; enquanto o foco estiver nele,
  // não some. Com `focar`, o botão recebe o foco e, quando o aviso fecha (tempo, botão ou Esc), o foco volta para `volta`.
  function avisar(msg, opc = {}) {
    const a = $("#aviso");
    $("#aviso-texto").textContent = msg;
    const velho = a.querySelector(".aviso-acao");
    if (velho) velho.remove();
    clearTimeout(timerAviso);
    let botao = null;
    const fechar = () => {
      clearTimeout(timerAviso);
      const tinhaFoco = a.contains(document.activeElement);
      a.classList.remove("visivel", "com-acao");
      if (botao) botao.remove();
      if (tinhaFoco && opc.volta) opc.volta.focus();
    };
    if (opc.acao) {
      botao = document.createElement("button");
      botao.type = "button";
      botao.className = "aviso-acao";
      botao.textContent = opc.rotulo || "Desfazer";
      botao.addEventListener("click", () => { fechar(); opc.acao(); });
      botao.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); fechar(); } });
      a.append(botao);
    }
    a.classList.add("visivel");
    a.classList.toggle("com-acao", Boolean(botao));
    const esperar = (ms) => { timerAviso = setTimeout(() => (botao && a.contains(document.activeElement) ? esperar(2000) : fechar()), ms); };
    esperar(opc.ms || (botao ? 8000 : 1800));
    if (botao && opc.focar) botao.focus();
  }

  // Mantém a tela acesa enquanto a frase está à mostra, onde o navegador permite.
  let travaTela = null;
  async function manterAcesa() {
    if (!("wakeLock" in navigator) || $("#mostrar").hidden || travaTela) return;
    try {
      travaTela = await navigator.wakeLock.request("screen");
      travaTela.addEventListener("release", () => {
        travaTela = null;
        $("#mostrar-acesa").hidden = true;
      });
      // Pode ter fechado enquanto o pedido estava em andamento.
      if ($("#mostrar").hidden) return soltarTela();
      $("#mostrar-acesa").hidden = false;
    } catch (e) {}
  }
  function soltarTela() {
    if (travaTela) travaTela.release().catch(() => {});
  }
  // O sistema solta a trava quando o app sai da tela; pede de novo na volta.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") manterAcesa();
  });

  let escala = 1;
  try {
    const salva = +localStorage.getItem(CHAVE_ESCALA);
    if (ESCALAS.includes(salva)) escala = salva;
  } catch (e) {}
  function mudarEscala(passo) {
    escala = ESCALAS[ESCALAS.indexOf(escala) + passo] || escala;
    try { localStorage.setItem(CHAVE_ESCALA, escala); } catch (e) {}
    aplicarEscala();
  }
  function aplicarEscala() {
    $("#mostrar").style.setProperty("--escala", escala);
    const i = ESCALAS.indexOf(escala);
    $("#mostrar-menos").disabled = i === 0;
    $("#mostrar-mais").disabled = i === ESCALAS.length - 1;
    encaixar();
  }
  function girar(on) {
    $("#mostrar").classList.toggle("girada", on);
    $("#mostrar-girar").setAttribute("aria-pressed", on);
    encaixar();
  }
  // Reduz a letra até a frase inteira caber, sem precisar rolar.
  function encaixar() {
    const caixa = $("#mostrar-texto");
    let ajuste = 1;
    do {
      $("#mostrar").style.setProperty("--ajuste", ajuste);
      ajuste -= 0.05;
    } while (caixa.scrollHeight > caixa.clientHeight && ajuste > 0.3);
  }
  window.addEventListener("resize", encaixar);

  let fraseAberta = null;
  let origemFoco = null;
  function mostrar(f, origem) {
    fraseAberta = f;
    origemFoco = origem;
    $("#mostrar-es").textContent = f.es;
    $("#mostrar-pr").textContent = f.pr || "";
    $("#mostrar-pt").textContent = f.pt;
    $("#mostrar-lenta").setAttribute("aria-pressed", String(vozLenta));
    $("#mostrar").hidden = false;
    aplicarEscala();
    $("#topo").inert = main.inert = $("#pular").inert = true;
    document.body.style.overflow = "hidden";
    $("#mostrar-fechar").focus();
    manterAcesa();
  }
  function fecharMostrar() {
    if ($("#mostrar").hidden) return;
    $("#mostrar").hidden = true;
    $("#topo").inert = main.inert = $("#pular").inert = false;
    document.body.style.overflow = "";
    girar(false);
    soltarTela();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    if (origemFoco && origemFoco.isConnected) origemFoco.focus();
  }

  // Frases renderizadas guardam seu índice em `vistas` para os botões acharem os dados.
  let vistas = [];
  const marcaFav = (on) => (on ? ico("estrela").replace('class="ico"', 'class="ico ico-cheio"') : ico("estrela"));
  // v2: frases soltas (Lugares, Comidas, Futebol e a ficha) na linha do Falar. Espanhol e tradução à esquerda,
  // Ouvir, Mostrar e Salvar como ícones à direita; pronúncia, dica e regiões logo abaixo, sempre à vista.
  function linhaFrase(f) {
    const i = vistas.push(f) - 1;
    const acoes = `${semTraducao ? "" : `${btnOuvirF(i, f, true)}<button class="fl-acao fl-icone" data-acao="mostrar" data-i="${i}" aria-label="Mostrar em tela cheia: ${esc(f.es)}">${ico("mostrar")}</button>`}${btnSalvarF(i, f, true)}`;
    const extras = `${f.pr && !semTraducao ? `<p class="fl-pr">${ico("pronuncia")}${esc(f.pr)}</p>` : ""}${extrasFrase(f)}`;
    return `<li class="fl-item fl-solta">
        <div class="fl-linha">
          <p class="fl-btn fl-fixa"><span class="fl-es" ${semTraducao ? "" : `lang="${LANG}"`}>${destacar(f.es)}</span><span class="fl-pt">${destacar(f.pt)}</span></p>
          <div class="fl-solta-acoes">${acoes}</div>
        </div>
        ${extras.trim() ? `<div class="fl-solta-extra">${extras}</div>` : ""}
      </li>`;
  }
  const lista = (frases) => `<ul class="fl-linhas fl-soltas">${frases.map(linhaFrase).join("")}</ul>`;

  // Os dois botões de cada lugar: "Quero ir" (roteiro) e "Já fui" (álbum).
  function botoesLugar(nome) {
    const quero = queroIr.includes(nome);
    const fui = Boolean(jaFui[nome]);
    return `<div class="frase-acoes lugar-acoes">
      <button class="btn ${quero ? "on" : ""}" data-acao="quero" data-lugar="${esc(nome)}" aria-pressed="${quero}">${ico(quero ? "marcado" : "quero")}Quero ir</button>
      <button class="btn ${fui ? "on-verde" : ""}" data-acao="fui" data-lugar="${esc(nome)}" aria-pressed="${fui}">${ico(fui ? "check" : "marcado")}Já fui</button>
    </div>`;
  }

  // Filtro de palavras, gírias e ditados. "Todas" mostra tudo; uma região mostra só o que é dela,
  // sem o que vale para o país todo. Região sem itens nesta lista conta como "Todas".
  function porRegiao(itens) {
    const regioes = pais.cidades.filter((c) => itens.some((x) => (x.regioes || []).includes(c)));
    const ativa = regioes.includes(filtroRegiao) ? filtroRegiao : "";
    const botoes = regioes.length ? `<div class="filtros" role="group" aria-label="Filtrar por região">${[["", "Todas"], ...regioes.map((c) => [c, c])].map(([v, r]) => `
      <button class="btn ${v === ativa ? "on" : ""}" data-acao="regiao" data-regiao="${esc(v)}" aria-pressed="${v === ativa}">${esc(r)}</button>`).join("")}
    </div>` : "";
    return { botoes, itens: ativa ? itens.filter((x) => (x.regioes || []).includes(ativa)) : itens };
  }

  // Chamada para o GuIA. Com `pergunta`, abre o GuIA já perguntando sobre aquilo.
  function chamadaGuia(titulo, texto, pergunta) {
    if (!temSecao.ia) return "";
    const conteudo = `<span class="chamada-icone" aria-hidden="true">${ico("guia")}</span>
      <span><strong>${titulo}</strong><small>${esc(texto)}</small></span>
      <span class="chamada-seta" aria-hidden="true">→</span>`;
    return pergunta
      ? `<button class="chamada-guia" data-acao="ia-atalho" data-pergunta="${esc(pergunta)}">${conteudo}</button>`
      : `<a class="chamada-guia" href="#/ia">${conteudo}</a>`;
  }

  // Atalho sem `ico` herda o ícone da situação de onde vem a frase.
  const situacaoDaFrase = new Map(pais.situacoes.flatMap((s) => s.frases.map((fr) => [fr.es, s.id])));
  function rapidas() {
    const botoes = RAPIDAS.map((r) => {
      const f = r.es ? todas.find((x) => x.es === r.es) : todas.find((x) => normal(x.es).includes(normal(r.chave)));
      if (!f) return "";
      return `<button class="rapida" data-acao="mostrar" data-i="${vistas.push(f) - 1}">
        ${ico(r.ico && ICONES[r.ico] ? r.ico : nomeIconeTema(situacaoDaFrase.get(f.es)))}
        <span>${esc(r.rotulo)}</span><span class="sr">: <span lang="${LANG}">${esc(f.es)}</span></span>
      </button>`;
    }).join("");
    if (!botoes) return "";
    return `<section class="rapidas" aria-label="Mostrar rápido"><div class="rapidas-grade">${botoes}</div></section>`;
  }

  // Falar (P07-C · Mostrar primeiro): linhas compactas. No celular, tocar na linha abre o cartão ali mesmo,
  // com Mostrar como botão principal; no PC (≥ 960 px), as situações ficam numa lista lateral e um clique
  // põe a frase no painel de alto contraste ao lado. No RS não há Ouvir, Mostrar nem pronúncia.
  const MQ_PAINEL = matchMedia("(min-width: 960px)");
  const usaPainel = () => MQ_PAINEL.matches && !semTraducao;
  let falarAberta = -1;
  let falarSel = 0;
  let ultimaSituacao = null;
  const ONDA = '<span class="onda" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
  const btnOuvirF = (i, f, icone, primaria) => icone
    ? `<button class="fl-acao fl-icone fl-ouvir" data-acao="falar" data-i="${i}" aria-pressed="false" aria-label="Ouvir: ${esc(f.es)}">${ico("ouvir")}${ONDA}</button>`
    : `<button class="fl-acao fl-ouvir ${primaria ? "primaria" : ""}" data-acao="falar" data-i="${i}" aria-pressed="false">${ico("ouvir")}${ONDA}<span class="fl-rotulo">Ouvir</span></button>`;
  const btnSalvarF = (i, f, icone) => {
    const on = favoritos.includes(f.es);
    return icone
      ? `<button class="fl-acao fl-icone fl-salvar ${on ? "on" : ""}" data-acao="fav" data-icone="1" data-i="${i}" aria-pressed="${on}" aria-label="Salvar: ${esc(f.es)}">${marcaFav(on)}</button>`
      : `<button class="fl-acao fl-salvar ${on ? "on" : ""}" data-acao="fav" data-i="${i}" aria-pressed="${on}">${marcaFav(on)} Salvar</button>`;
  };
  const extrasFrase = (f) => `${f.dica ? `<p class="fl-dica">${ico("dica")}<span>${destacar(f.dica)}</span></p>` : ""}
      ${f.ex ? `<p class="fl-dica">${ico("balao")}<span>Ex.: <span ${semTraducao ? "" : `lang="${LANG}"`}>${destacar(f.ex)}</span></span></p>` : ""}
      ${f.regioes ? `<p class="fl-regioes">${ico("alfinete")}${f.regioes.map(esc).join(" · ")}</p>` : ""}`;
  // Também serve a Gírias, Ditados e cada Conversa (P07-C): mesma lista, mesmo painel. `o.temas` troca o índice
  // (as conversas, na conversa aberta; [] para nenhum), `o.sub` é a linha sob o título e `o.depois` vem após a lista.
  function falarTela(s, o = {}) {
    const ehSituacao = o.temas === undefined;
    const listaTemas = ehSituacao ? pais.situacoes.map((x) => ({ id: x.id, href: `#/s/${x.id}`, titulo: x.titulo, qtd: x.frases.length, icone: x.icone })) : o.temas;
    const rotTemas = o.rotuloTemas || (semTraducao ? "Temas" : "Situações");
    const { botoes, itens } = porRegiao(s.frases);
    falarSel = Math.min(falarSel, Math.max(0, itens.length - 1));
    const palavra = semTraducao ? plural(itens.length, "palavra", "palavras") : plural(itens.length, "frase", "frases");
    const linha = (f, n) => {
      const i = vistas.push(f) - 1;
      const tem = !semTraducao || f.dica || f.ex || f.regioes;
      const aberta = falarAberta === n;
      const texto = `<span class="fl-es" ${semTraducao ? "" : `lang="${LANG}"`}>${destacar(f.es)}</span><span class="fl-pt">${destacar(f.pt)}</span>`;
      return `<li class="fl-item ${aberta ? "aberta" : ""}">
          <div class="fl-linha">
            ${tem ? `<button class="fl-btn" data-acao="fl-linha" data-n="${n}" aria-expanded="${aberta}" aria-controls="fl-det-${n}" ${semTraducao ? "" : `aria-current="${n === falarSel}"`}>${texto}${semTraducao ? ico("abrir") : ""}</button>` : `<p class="fl-btn fl-fixa">${texto}</p>`}
            ${semTraducao ? btnSalvarF(i, f, true) : btnOuvirF(i, f, true)}
          </div>
          ${tem ? `<div class="fl-det" id="fl-det-${n}" ${aberta ? "" : "hidden"}>
            ${f.pr && !semTraducao ? `<p class="fl-pr">${ico("pronuncia")}${esc(f.pr)}</p>` : ""}
            ${extrasFrase(f)}
            ${semTraducao ? "" : `<div class="fl-acoes"><button class="fl-acao primaria" data-acao="mostrar" data-i="${i}">${ico("mostrar")}Mostrar</button>${btnOuvirF(i, f)}${btnSalvarF(i, f)}</div>`}
          </div>` : ""}
        </li>`;
    };
    // Conversa: as frases em blocos por etapa, cada um com o seu título.
    let linhas;
    if (itens.some((f) => f.passo)) {
      const blocos = [];
      itens.forEach((f, n) => { const ult = blocos[blocos.length - 1]; if (!ult || ult.passo !== f.passo) blocos.push({ passo: f.passo, html: [] }); blocos[blocos.length - 1].html.push(linha(f, n)); });
      linhas = blocos.map((b) => `<h2 class="fl-passo">${esc(b.passo)}</h2><ul class="fl-linhas">${b.html.join("")}</ul>`).join("");
    } else linhas = `<ul class="fl-linhas">${itens.map(linha).join("")}</ul>`;
    const sel = itens[falarSel];
    const iSel = sel ? vistas.push(sel) - 1 : -1;
    const previa = !semTraducao && sel ? `<aside class="fl-previa" aria-label="Alto contraste">
        <p class="fl-previa-rot">Assim a pessoa vai ver</p>
        <p class="fl-previa-es" lang="${LANG}">${esc(sel.es)}</p>
        ${sel.pr ? `<p class="fl-pr">${ico("pronuncia")}${esc(sel.pr)}</p>` : ""}
        <p class="fl-previa-pt">${esc(sel.pt)}</p>
        ${sel.dica ? `<p class="fl-previa-rot">${esc(sel.dica)}</p>` : ""}
        <div class="fl-acoes">${btnOuvirF(iSel, sel, false, true)}<button class="fl-acao" data-acao="mostrar" data-i="${iSel}">${ico("mostrar")}Tela cheia</button>${btnSalvarF(iSel, sel)}</div>
      </aside>` : "";
    const conversor = moedaCfg ? `<a class="fl-conversor" href="#/conversor">${ico("moeda")}<span><strong>Conversor ${esc(moedaCfg.codigo)} e R$</strong> · sem internet${moedaCfg.gorjeta ? ` · gorjeta de ${moedaCfg.gorjeta}%` : ""}</span></a>` : "";
    const temas = listaTemas.map((x) => `<a class="fl-tema" href="${esc(x.href)}" ${x.id === s.id ? 'aria-current="true"' : ""}>${iconeTema(x.id, x.icone, "fl-tema-ico")}<span>${esc(x.titulo)}</span><span class="fl-qtd">${x.qtd}</span></a>`).join("");
    const comLado = listaTemas.length > 0;
    return `<div class="falar ${semTraducao ? "sem-trad" : ""}">
        ${semTraducao || !ehSituacao ? "" : rapidas()}
        ${o.voltar || ""}
        <div class="fl-grade ${comLado ? "" : "sem-lado"}">
          ${comLado ? `<aside class="fl-lado" aria-label="${ehSituacao && !semTraducao ? "Conversor e situações" : rotTemas}">
            ${semTraducao || !ehSituacao ? "" : conversor}
            <nav class="fl-indice" aria-label="${rotTemas}">${temas}</nav>
          </aside>` : ""}
          <section class="fl-lista" aria-labelledby="fl-titulo">
            ${comLado ? `<div class="fl-temas-cel"><nav class="fl-temas" aria-label="${rotTemas}">${temas}</nav></div>` : ""}
            <div class="fl-cab">
              <${o.tag || "h1"} class="fl-h" id="fl-titulo">${esc(s.titulo)}</${o.tag || "h1"}>
              <div class="fl-cab-dir"><p class="fl-total">${palavra}</p>${semTraducao ? "" : `<button class="fl-acao fl-leve" data-acao="voz-lenta" aria-pressed="${vozLenta}">${ico("relogio")}Voz lenta</button>`}</div>
            </div>
            ${o.sub ? `<p class="fl-sub">${esc(o.sub)}</p>` : ""}
            ${botoes}
            ${linhas}
          </section>
          ${previa}
        </div>
        ${o.depois || ""}
        ${ehSituacao ? `${temSecao.dicas !== false && (pais.pronuncia || []).length ? `<p class="fl-mais"><a href="#/dicas">${semTraducao ? "Jeito de falar daqui" : "Pronúncia sem sufoco"}</a></p>` : ""}${instalar()}` : ""}
      </div>`;
  }

  // Convite para instalar (P11-A): cartão calmo, nunca modal. Botão só onde o navegador oferece de verdade,
  // os 2 passos do Safari no iPhone e nada nos navegadores que não instalam. "Agora não" fica só na memória.
  let pedidoInstalar = null;
  let instalarDispensado = false;
  const instalado = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const MARCA_MINI = '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M15.5 25A8.5 8.5 0 0 1 32.5 25Z" fill="#F2C96B"/><g fill="none" stroke="#F2C96B" stroke-width="2.4" stroke-linecap="round"><path d="M24 10.5v3"/><path d="M13.2 14.4l2.1 2.1"/><path d="M34.8 14.4l-2.1 2.1"/></g><g fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"><path d="M5.5 26.5H42.5" stroke-width="2.6"/><path d="M20.8 26.5 12.5 42"/><path d="M27.2 26.5 35.5 42"/><path d="M24 30.5v2.6M24 36.2v4"/></g></svg>';
  function instalar() {
    if (instalado() || instalarDispensado) return "";
    const iphone = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (!pedidoInstalar && !iphone) return "";
    const cabeca = `<span class="marca-mini">${MARCA_MINI}</span><h2 id="instalar-titulo">Viajador na tela de início</h2>`;
    if (pedidoInstalar) return `<section class="instalar-card" id="instalar-card" aria-labelledby="instalar-titulo">${cabeca}
        <p>Abre como app e funciona sem internet depois da primeira visita.</p>
        <div class="vazio-acoes"><button class="btn-cta" data-acao="instalar">${ico("instalar")}<span>Instalar</span></button><button class="btn-link" data-acao="instalar-depois">Agora não</button></div></section>`;
    return `<section class="instalar-card" id="instalar-card" aria-labelledby="instalar-titulo">${cabeca}
        <p>No Safari, em dois toques:</p>
        <ol class="passos"><li>Toque em Compartilhar ${ico("compartilhar")}</li><li>Escolha Adicionar à Tela de Início ${ico("mais")}</li></ol>
        <div class="vazio-acoes"><button class="btn btn-sec" data-acao="instalar-depois">Agora não</button></div></section>`;
  }

  // Estados vazios (P11-A · A estrada te espera): estrada em traço sobre papel, com um detalhe por momento.
  function arteVazio(tipo) {
    const h = 70;
    const extra = {
      roteiro: `<path class="arte-traco pontos" d="M140 ${h - 8}V30"/><circle class="arte-pin" cx="140" cy="26" r="7"/>`,
      album: `<rect class="arte-traco tinta" x="176" y="22" width="54" height="40" rx="4" transform="rotate(6 203 42)"/><rect class="arte-traco fino pontos" x="56" y="26" width="46" height="34" rx="4" transform="rotate(-5 79 43)"/>`,
      busca: `<circle class="arte-traco tinta" cx="196" cy="38" r="13"/><path class="arte-traco tinta" d="m205 47 9 9"/>`,
    }[tipo] || "";
    return `<svg class="vazio-arte" viewBox="0 0 280 150" aria-hidden="true" focusable="false">
        <rect class="arte-papel" x="0" y="0" width="280" height="150" rx="18"/>${extra}
        <path class="arte-traco tinta" d="M16 ${h}H264"/>
        <path class="arte-traco" d="M128 ${h}L80 150M152 ${h}L200 150"/><path class="arte-traco fino" d="M140 ${h + 8}v10M140 ${h + 30}v14M140 ${h + 58}v16"/>
      </svg>`;
  }

  // Guia: a posição só é pedida ao tocar no botão, fica na memória e nunca sai do aparelho.
  const pontos = () => pais.guia || [];
  // Seções opcionais: sem conteúdo no país, a aba some e a rota volta ao início.
  const temSecao = {
    guia: pontos().length > 0,
    historia: (pais.historias || []).length > 0,
    origem: Boolean(pais.origem && pais.historias && pais.historias[0] && pais.historias[0].fundacao),
    futebol: Boolean(pais.futebol),
    quiz: (pais.quiz || []).length > 0,
    conversas: (pais.conversas || []).length > 0,
    preparar: (pais.checklist || []).length + (pais.etiqueta || []).length > 0 || Boolean(pais.moeda),
    conversor: Boolean(pais.moeda),
    dicas: pais.pronuncia.length > 0,
    roteiro: pais.lugares.some((c) => c.itens.some((l) => l.prioridade)),
    // O GuIA (supabase/functions/guia) escolhe a persona pelo código do país; só aparece onde o país tem `ia: true`.
    // O validar.py recusa `ia: true` em país sem persona no servidor (AR e SP esperam as personas do #146).
    ia: pais.ia === true,
  };
  // Pode perguntar ao servidor: país com persona e Supabase configurado. Mesmo molde de rankingOnline.
  const guiaOnline = () => supabaseOnline() && temSecao.ia;

  // Conversor de moeda offline: taxa editável salva no aparelho + cálculo rápido de gorjeta.
  const CHAVE_MOEDA = doPais("viajador:moeda");
  const moedaCfg = pais.moeda || null;
  let moedaEst = moedaCfg ? { taxa: moedaCfg.taxaPadrao, valor: String(moedaCfg.atalhos[2] || moedaCfg.atalhos[0] || 100), direcao: "local-brl", gorjeta: false } : null;
  if (moedaEst) {
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_MOEDA));
      if (salvo && typeof salvo.taxa === "number" && salvo.taxa > 0) moedaEst.taxa = salvo.taxa;
      if (salvo && (salvo.direcao === "local-brl" || salvo.direcao === "brl-local")) moedaEst.direcao = salvo.direcao;
    } catch (e) {}
  }
  const salvarMoeda = () => {
    if (!moedaEst) return;
    try { localStorage.setItem(CHAVE_MOEDA, JSON.stringify({ taxa: moedaEst.taxa, direcao: moedaEst.direcao })); } catch (e) {}
  };
  // Aceita o jeito brasileiro (1.250,50), sem milhar (1250,50) e com ponto decimal (1250.50).
  // Com ponto e vírgula juntos, o último é o decimal e o outro é milhar. Um só separador repetido é milhar.
  // Ponto único seguido de exatamente 3 dígitos (1.250) é milhar, como se escreve no Brasil.
  const lerNumero = (txt) => {
    let s = String(txt || "").trim().replace(/[\s ]+/g, "");
    if (!/^\d[\d.,]*$/.test(s)) return 0;
    const ponto = s.lastIndexOf("."), virgula = s.lastIndexOf(",");
    if (ponto >= 0 && virgula >= 0) {
      const dec = ponto > virgula ? "." : ",";
      const mil = dec === "." ? "," : ".";
      if (s.indexOf(dec) !== s.lastIndexOf(dec)) return 0;
      s = s.split(mil).join("").replace(",", ".");
    } else if (virgula >= 0) {
      s = s.indexOf(",") !== virgula ? s.split(",").join("") : s.replace(",", ".");
    } else if (ponto >= 0) {
      if (s.indexOf(".") !== ponto || /^[1-9]\d{0,2}\.\d{3}$/.test(s)) s = s.split(".").join("");
    }
    const n = Number(s);
    return Number.isFinite(n) && n >= 0 ? n : 0;
  };
  const fmtBrl = (n) => `R$ ${n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  // Arredonda aos centavos antes de decidir se mostra decimais: 100 × 7,4 × 1,1 dá 814,0000000001 e deve aparecer "814".
  const fmtLocal = (n) => {
    const v = Math.round(n * 100) / 100;
    return `${moedaCfg.simbolo} ${v.toLocaleString("pt-BR", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
  };
  // Recebe o estado do conversor (por padrão, o da tela) e não mexe em nada: é o que os testes chamam.
  function calcularMoeda(est = moedaEst) {
    if (!moedaCfg || !est) return { principal: "", detalhe: "" };
    const taxa = est.taxa > 0 ? est.taxa : moedaCfg.taxaPadrao;
    const base = lerNumero(est.valor);
    const pct = est.gorjeta && moedaCfg.gorjeta ? moedaCfg.gorjeta / 100 : 0;
    const localBase = est.direcao === "local-brl" ? base : base * taxa;
    const brlBase = est.direcao === "local-brl" ? base / taxa : base;
    const localTotal = localBase * (1 + pct);
    const brlTotal = brlBase * (1 + pct);
    const principal = est.direcao === "local-brl" ? fmtBrl(brlTotal) : fmtLocal(localTotal);
    const detalhe = pct
      ? `Conta: ${fmtLocal(localBase)} (${fmtBrl(brlBase)}) + ${moedaCfg.gorjeta}% propina: ${fmtLocal(localBase * pct)} (${fmtBrl(brlBase * pct)})`
      : `1 R$ = ${taxa.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${moedaCfg.codigo}`;
    return { principal, detalhe };
  }
  function atualizarConversorDom() {
    const p = $("#moeda-principal");
    const d = $("#moeda-detalhe");
    if (!p || !d) return;
    const res = calcularMoeda();
    p.textContent = res.principal;
    d.textContent = res.detalhe;
  }
  function conversorHtml() {
    if (!moedaCfg || !moedaEst) return "";
    const localParaBrl = moedaEst.direcao === "local-brl";
    const atalhos = localParaBrl ? moedaCfg.atalhos : [20, 50, 100, 200, 500];
    const res = calcularMoeda();
    return `<section class="conversor" aria-labelledby="moeda-titulo">
      <div class="conversor-topo">
        <strong id="moeda-titulo">${ico("moeda")}${esc(moedaCfg.codigo)} e real, sem internet</strong>
        <button class="btn" type="button" data-acao="moeda-inverter">${ico("trocar")}<span>${localParaBrl ? `De ${esc(moedaCfg.codigo)} para R$` : `De R$ para ${esc(moedaCfg.codigo)}`}</span></button>
      </div>
      <label class="conversor-entrada">
        <span class="conversor-prefixo">${esc(localParaBrl ? moedaCfg.simbolo : "R$")}</span>
        <span class="sr">Valor em ${esc(localParaBrl ? moedaCfg.nome : "Real")}</span>
        <input id="moeda-valor" type="text" inputmode="decimal" value="${esc(moedaEst.valor)}" placeholder="0" autocomplete="off">
      </label>
      <div class="conversor-atalhos">${atalhos.map((v) => `
        <button class="btn" type="button" data-acao="moeda-atalho" data-valor="${v}">${esc(localParaBrl ? moedaCfg.simbolo : "R$")} ${v.toLocaleString("pt-BR")}</button>`).join("")}
      </div>
      <div class="conversor-resultado" aria-live="polite">
        <p class="conversor-principal" id="moeda-principal">${esc(res.principal)}</p>
        <p class="conversor-detalhe" id="moeda-detalhe">${esc(res.detalhe)}</p>
      </div>
      <div class="conversor-opcoes">
        ${moedaCfg.gorjeta ? `<label class="conversor-check"><input type="checkbox" id="moeda-gorjeta" ${moedaEst.gorjeta ? "checked" : ""}> Somar +${moedaCfg.gorjeta}% propina (gorjeta)</label>` : ""}
        <div class="conversor-taxa">
          <label for="moeda-taxa">1 R$ =</label>
          <input id="moeda-taxa" type="text" inputmode="decimal" value="${esc(String(moedaEst.taxa).replace(".", ","))}" aria-label="Taxa de câmbio em ${esc(moedaCfg.codigo)} por real">
          <span>${esc(moedaCfg.codigo)}</span>
          <button class="btn" type="button" data-acao="moeda-reset">Padrão</button>
        </div>
      </div>
      <p class="conversor-nota">Funciona sem internet. Ajuste a taxa pela cotação da sua casa de câmbio ou cartão. Os valores são aproximados.</p>
    </section>`;
  }
  let posicao = null;
  let estadoGps = "";
  let filtroCidade = "";
  let filtroRegiao = "";
  // Explorar: cada seção mostra 4 lugares e cresce 8 a cada "Mostrar mais". Trocar a cidade volta tudo a 4.
  let secoesAbertas = {};
  // Depois de pedir o GPS pela pílula, cada redesenho devolve o foco a ela (até sair da tela).
  let focarPilulaGps = false;
  // Ficha do lugar: aba aberta (História, Repare, Frases ou Fontes). Volta a História ao mudar de tela.
  let abaFicha = "historia";
  // Ficha no celular: seções abertas do acordeão (História começa aberta) e o mapa recolhido. Voltam ao padrão ao mudar de tela.
  let abertosFicha = new Set(["historia"]);
  let mapaFicha = false;
  // Lugar cuja história está sendo lida em voz alta (o botão vira "Parar a leitura").
  let lendoId = null;
  // P09-A: segurar o carimbo "Já fui" por 600 ms tira do álbum. A dica some depois que a pessoa aprende (só nesta sessão).
  const SEGURAR_MS = 600;
  let aprendeuTirar = false;
  let segurando = null;
  let acabouDeSegurar = false;
  let marcadoEm = 0;
  // Acordeão até 767 px; acima, abas (P05-A).
  const MQ_ACORDEAO = window.matchMedia ? matchMedia("(max-width: 767px)") : { matches: false };
  const fichaAcordeao = () => MQ_ACORDEAO.matches;
  // Coordenadas em graus e minutos: 34°54′ S, 56°12′ O.
  const formatarCoords = (c) => {
    if (!Array.isArray(c) || c.length !== 2) return "";
    const gm = (v, pos, neg) => `${Math.floor(Math.abs(v))}°${String(Math.floor((Math.abs(v) % 1) * 60)).padStart(2, "0")}′ ${v >= 0 ? pos : neg}`;
    return `${gm(c[0], "N", "S")}, ${gm(c[1], "L", "O")}`;
  };
  const POR_SECAO = 4;
  const MAIS_POR_TOQUE = 8;
  const A_PE_KM = 2;
  const BATE_VOLTA_KM = 50;
  // Mais longe que isso do lugar mais perto, a pessoa ainda não chegou: sem "a pé" nem "bate-volta".
  const LONGE_DO_DESTINO_KM = 150;
  const minutosAPe = (km) => `${Math.max(1, Math.round((km * 1000) / 80))} min a pé`;
  function distanciaKm(a, b) {
    const rad = (g) => (g * Math.PI) / 180;
    const dLat = rad(b[0] - a[0]);
    const dLng = rad(b[1] - a[1]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
    return 6371 * 2 * Math.asin(Math.sqrt(h));
  }
  const formatarDist = (km) => (km < 1 ? `${Math.round(km * 100) * 10} m` : `${km < 10 ? km.toFixed(1).replace(".", ",") : Math.round(km)} km`);

  // Roteiro: o viajante escolhe cidades (ou regiões) e dias, e o app distribui os lugares em manhã, tarde e noite.
  // No dado, cada lugar pode ter `prioridade: "obrigatorio"` (o resto é recomendado), `minutos` (tempo sugerido no lugar),
  // `turno: "noite"` (só faz sentido à noite) e `alternativa` (nome de outro lugar, o plano B).
  const CHAVE_ROTEIRO = doPais("viajador:roteiro");
  const TURNOS = [["manha", "Manhã", 210], ["tarde", "Tarde", 270], ["noite", "Noite", 180]]; // minutos úteis de cada turno
  const MIN_PADRAO = 90;
  const DIA_INTEIRO = 270; // acima disso, o lugar ocupa manhã e tarde
  const BATE_VOLTA = 180; // estrada de até 3h cabe no mesmo dia de um passeio de dia inteiro
  const DIAS_MAX = 30; // o roteiro vai de 1 a 30 dias
  // Aviso de dia certo: só quando o dia da semana vem depois de uma preposição ("aos domingos", "às segundas",
  // "só domingo"). Assim "Igreja de São Domingos" ou "a segunda capital" não viram aviso.
  const DIAS_SEMANA = [["domingo", "num domingo"], ["sábado", "num sábado"], ["segunda", "numa segunda"], ["terça", "numa terça"],
    ["quarta", "numa quarta"], ["quinta", "numa quinta"], ["sexta", "numa sexta"]];
  const REGEX_DIAS = DIAS_SEMANA.map(([dia, frase]) => [new RegExp(`(^|[^\\p{L}])(aos|às|as|nos|nas|no|na|só|todo|toda)\\s+${dia}s?(-feiras?)?([^\\p{L}]|$)`, "iu"), frase]);
  function diaCerto(texto) {
    const achado = REGEX_DIAS.find(([re]) => re.test(texto || ""));
    return achado ? `Encaixe este ${achado[1]}.` : "";
  }
  // Dia da semana que a dica pede (0 = domingo … 6 = sábado), pela mesma regra do diaCerto; null se não pede.
  const NUM_DIA = { domingo: 0, segunda: 1, terça: 2, quarta: 3, quinta: 4, sexta: 5, sábado: 6 };
  const NOMES_DIA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const DIA_CURTO = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  function diaDaSemanaDe(texto) {
    const i = REGEX_DIAS.findIndex(([re]) => re.test(texto || ""));
    return i < 0 ? null : NUM_DIA[DIAS_SEMANA[i][0]];
  }
  // Data de chegada "AAAA-MM-DD" válida, ou null. A conta é em UTC: o fuso do aparelho não muda o dia da semana.
  function lerChegada(txt) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(txt || "");
    if (!m) return null;
    const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
    return d.getUTCMonth() === Number(m[2]) - 1 && d.getUTCDate() === Number(m[3]) ? d : null;
  }
  const dataMais = (d, n) => new Date(d.getTime() + n * 86400000);
  // "sáb 13/12"
  const rotuloData = (d) => `${DIA_CURTO[d.getUTCDay()]} ${String(d.getUTCDate()).padStart(2, "0")}/${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
  // #158: com a data de chegada, o lugar que só funciona num dia da semana vai para o dia da viagem que cai nele.
  // Troca dias inteiros, só entre dias da mesma cidade, seguidos e sem estrada, para o caminho continuar o mesmo.
  // O que não acha o dia certo vai para `semDia` ("sem-dia": a viagem não pega esse dia; "outra-cidade": pega,
  // mas a pessoa está em outra cidade). Cada dia da agenda ganha `data`.
  function alinharDias(agenda, chegada) {
    const d0 = lerChegada(chegada);
    if (!d0) return { agenda, semDia: [] };
    const ag = [...agenda];
    const semana = (i) => dataMais(d0, i).getUTCDay();
    const temEstrada = (dia) => dia.naEstrada || dia.some((tu) => tu.itens.some((y) => y.estrada || y.estradaSegue));
    const lugares = (dia) => dia.flatMap((tu) => tu.itens).filter((y) => y.l);
    const pedidos = [];
    ag.forEach((dia) => lugares(dia).forEach((x) => { const s = diaDaSemanaDe(x.l.dica); if (s !== null) pedidos.push([x, s]); }));
    const presos = new Set();
    const semDia = [];
    for (const [x, s] of pedidos) {
      const i = ag.findIndex((dia) => lugares(dia).includes(x));
      if (semana(i) === s) { presos.add(i); continue; }
      const juntos = (k) => {
        const [lo, hi] = i < k ? [i, k] : [k, i];
        for (let n = lo; n <= hi; n++) if (ag[n].cidade !== ag[i].cidade || temEstrada(ag[n])) return false;
        return true;
      };
      const j = presos.has(i) ? -1 : ag.findIndex((_, k) => semana(k) === s && !presos.has(k) && juntos(k));
      if (j < 0) {
        semDia.push({ x, dia: s, motivo: ag.some((_, k) => semana(k) === s) ? "outra-cidade" : "sem-dia" });
        continue;
      }
      [ag[i], ag[j]] = [ag[j], ag[i]];
      presos.add(j);
    }
    ag.forEach((dia, i) => { dia.data = dataMais(d0, i); });
    return { agenda: ag, semDia };
  }
  // `tirados`: lugares que a pessoa tirou do automático. `detalhes`: tudo aberto. `salvos`: Meus roteiros.
  // `trocas`: [{ de, para }] escolhidas pela pessoa no automático.
  let roteiro = { cidades: [], dias: 3, modo: "auto", tirados: [], trocas: [], detalhes: false, salvos: [] };
  // Blocos que a pessoa abriu (Ajustar, um lugar, uma troca): continuam abertos quando a tela se redesenha.
  const abertos = new Set();
  // Roteiro (P04-A), só na memória: a lista de cidades para somar aberta e o check que se desenha ao salvar.
  let rtMenuCidades = false;
  let rtRecemSalvo = false;
  // Foco depois de redesenhar: o primeiro elemento visível e ativo que casa com um dos seletores, na ordem.
  const focarVisivel = (...sels) => {
    for (const sel of sels) {
      const el = [...main.querySelectorAll(sel)].find((x) => !x.disabled && x.getClientRects().length);
      if (el) { el.focus({ preventScroll: true }); return el; }
    }
    return null;
  };
  const aberto = (chave) => (abertos.has(chave) ? "open" : "");
  main.addEventListener("toggle", (e) => {
    const d = e.target;
    if (!d.dataset || !d.dataset.chave) return;
    if (d.open) abertos.add(d.dataset.chave);
    else abertos.delete(d.dataset.chave);
  }, true);
  // "Do meu jeito" sem nenhum Quero ir mostra o automático; para tudo o mais, vale como o Automático.
  const modoMeu = () => roteiro.modo === "meu" && queroIr.some((n) => lugarPorNome(n));
  let nivelAlbum = "turista";
  // Três níveis do álbum, a partir da `prioridade` que o lugar já tem: nada de campo novo no dado.
  const NIVEIS_ALBUM = [
    ["turista", "Turista", "os obrigatórios", (l) => l.prioridade === "obrigatorio"],
    ["viajante", "Viajante", "os recomendados", (l) => l.prioridade !== "obrigatorio"],
    ["explorador", "Explorador", "todos os lugares", () => true],
  ];
  const contaAlbum = (itens, f) => {
    const alvo = itens.filter(f);
    const feitos = alvo.filter((l) => jaFui[l.nome]);
    return { feitos: feitos.length, total: alvo.length, pct: alvo.length ? Math.round((feitos.length / alvo.length) * 100) : 0, ultima: feitos.map((l) => jaFui[l.nome]).sort().pop() };
  };
  // Páginas completas, como "cidade|nível", para saber quando uma acabou de completar.
  const paginasCompletas = () => new Set(pais.lugares.flatMap((c) => NIVEIS_ALBUM
    .filter(([, , , f]) => { const k = contaAlbum(c.itens, f); return k.total && k.feitos === k.total; })
    .map(([id]) => `${c.cidade}|${id}`)));
  // Animações do álbum: valem só para a próxima tela desenhada.
  let recemColado = null; // figurinha que acabou de ser colada
  let comemorar = null; // "cidade|nível" que acabou de completar: carimbo e confete
  let direcaoPagina = ""; // "frente" ou "tras", para virar a página
  try { roteiro = { ...roteiro, ...JSON.parse(localStorage.getItem(CHAVE_ROTEIRO)) }; } catch (e) {}
  const salvarRoteiro = () => { try { localStorage.setItem(CHAVE_ROTEIRO, JSON.stringify(roteiro)); } catch (e) {} };
  // O que define um roteiro salvo: dois iguais nestes campos são o mesmo roteiro.
  // A data de chegada (#158) só entra quando existe: os roteiros salvos antes dela continuam iguais a si mesmos.
  const comChegada = (o) => (lerChegada(roteiro.chegada) ? { ...o, chegada: roteiro.chegada } : o);
  const escolhaRoteiro = () => comChegada(modoMeu()
    ? { modo: "meu", dias: roteiro.dias, limite: roteiro.limite === undefined ? 0.25 : roteiro.limite, lugares: [...queroIr].sort() }
    : { modo: "auto", dias: roteiro.dias, cidades: pais.cidades.filter((c) => roteiro.cidades.includes(c)), tirados: [...(roteiro.tirados || [])].sort(),
      trocas: [...(roteiro.trocas || [])].map((x) => `${x.de}>${x.para}`).sort() });
  const mesmaEscolha = (a, b) => JSON.stringify({ ...a, nome: 0, em: 0 }) === JSON.stringify({ ...b, nome: 0, em: 0 });

  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  const formatarTempo = (min) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)}h${min % 60 ? String(min % 60).padStart(2, "0") : ""}`);
  // Estrada: distância em linha reta x 1,3 (curvas da estrada), a 70 km/h de média, arredondada a 10 min.
  const estradaEntre = (a, b) => {
    if (!a || !b) return null;
    const km = distanciaKm(a, b) * 1.3;
    return { km: Math.round(km), min: Math.max(10, Math.round(km / 70 * 6) * 10) };
  };
  const lugarPorNome = (nome) => { for (const c of pais.lugares) for (const l of c.itens) if (l.nome === nome) return { l, cidade: c.cidade }; return null; };
  const coordsDoLugar = (l) => l.coords || (pontos().find((g) => g.lugar === l.nome) || {}).coords;

  function centroDe(itens) {
    const cs = itens.map((x) => x.coords).filter(Boolean);
    return cs.length ? [cs.reduce((s, c) => s + c[0], 0) / cs.length, cs.reduce((s, c) => s + c[1], 0) / cs.length] : null;
  }
  // Ordena pelo vizinho mais próximo, a partir do primeiro da lista.
  // Com `inicio`, o primeiro é o mais perto dali (de onde a pessoa está); sem ele, o primeiro da lista.
  function porProximidade(lista, coordsDe, inicio = null) {
    const resto = [...lista];
    const ordem = [];
    if (resto.length) {
      let i = 0;
      if (inicio) {
        let melhor = Infinity;
        resto.forEach((x, j) => { const c = coordsDe(x); const d = c ? distanciaKm(inicio, c) : Infinity; if (d < melhor) { melhor = d; i = j; } });
      }
      ordem.push(resto.splice(i, 1)[0]);
    }
    while (resto.length) {
      const atual = coordsDe(ordem[ordem.length - 1]);
      let i = 0;
      if (atual) {
        let melhor = Infinity;
        resto.forEach((x, j) => { const c = coordsDe(x); const d = c ? distanciaKm(atual, c) : Infinity; if (d < melhor) { melhor = d; i = j; } });
      }
      ordem.push(resto.splice(i, 1)[0]);
    }
    return ordem;
  }

  // `so`: só estes lugares (roteiro Do meu jeito). `sem`: lugares que ficam de fora (os que a pessoa já visitou).
  // `limiteEstrada`: fração máxima do tempo gasta em estrada (0.25 = 25%); null, sem limite.
  // `podeTirarObrig`: no "Do meu jeito", o limite tira pelo maior desvio, sem olhar a prioridade.
  // No automático, sai primeiro o recomendado; o obrigatório só sai se ainda passar do limite.
  // `forcar`: lugares que a pessoa escolheu numa troca; entram na frente, como os obrigatórios.
  // `chegada`: data "AAAA-MM-DD" do primeiro dia (#158); sem ela, o roteiro não tem datas.
  function montarRoteiro(cidades, dias, { so = null, sem = null, forcar = null, limiteEstrada = null, podeTirarObrig = false, chegada = null } = {}) {
    let grupos = pais.lugares.filter((c) => cidades.includes(c.cidade)).map((c) => ({
      cidade: c.cidade,
      itens: c.itens.filter((l) => (!so || so.has(l.nome)) && !(sem && sem.has(l.nome))).map((l) => ({
        l, cidade: c.cidade, obrig: l.prioridade === "obrigatorio" || Boolean(forcar && forcar.has(l.nome)), noite: l.turno === "noite",
        min: l.minutos || MIN_PADRAO, coords: coordsDoLugar(l),
      })),
    })).filter((g) => g.itens.length);
    grupos.forEach((g) => { g.centro = centroDe(g.itens); });
    grupos = porProximidade(grupos, (g) => g.centro);

    // Escolha: primeiro o obrigatório, depois o recomendado, um de cada cidade por vez, até o tempo acabar.
    // A estrada entre as cidades entra na conta; a de dentro da cidade, numa folga de 20%.
    const estradaGrupos = grupos.slice(1).reduce((s, g, i) => s + ((estradaEntre(grupos[i].centro, g.centro) || {}).min || 0), 0);
    const tempo = { dia: dias * (TURNOS[0][2] + TURNOS[1][2]) * 0.8 - estradaGrupos, noite: dias * TURNOS[2][2] };
    const escolhidos = new Set();
    const recomendados = []; // na ordem em que entraram, para tirar do fim se faltar espaço
    const caber = (x) => {
      const k = x.noite ? "noite" : "dia";
      if (x.min > tempo[k]) return false;
      escolhidos.add(x); tempo[k] -= x.min;
      if (!x.obrig) recomendados.push(x);
      return true;
    };
    const revezar = (filas) => {
      for (let i = 0; filas.some((f) => i < f.length); i++) filas.forEach((f) => { if (f[i]) caber(f[i]); });
    };
    const obrig = grupos.flatMap((g) => g.itens.filter((x) => x.obrig));
    revezar(grupos.map((g) => g.itens.filter((x) => x.obrig)));
    revezar(grupos.map((g) => g.itens.filter((x) => !x.obrig)));

    // Distribuição: cada dia tem três turnos com tempo útil; a estrada até o próximo lugar entra no turno dele.
    function agendar(conjunto, nDias) {
      const agenda = Array.from({ length: nDias }, () => TURNOS.map(([id, , cap]) => ({ id, cap, usado: 0, itens: [] })));
      let d = 0, t = 0, antes = null;
      const avancar = () => { t++; if (t > 1) { t = 0; d++; } };
      const noites = [];
      const fora = [];
      for (const g of grupos) {
        const meus = g.itens.filter((x) => conjunto.has(x));
        const deDia = meus.filter((x) => !x.noite).sort((a, b) => b.obrig - a.obrig);
        // Passeio de dia inteiro começa de manhã: o obrigatório vem antes dos curtos quando a cidade começa de manhã;
        // o recomendado de dia inteiro fica para o fim, depois do que é obrigatório. A ordem por proximidade vale só
        // para os curtos, a partir de onde a pessoa está: os de dia inteiro são bate-voltas e não entram no caminho.
        const longos = deDia.filter((x) => x.min > DIA_INTEIRO && x.obrig);
        const longosRec = deDia.filter((x) => x.min > DIA_INTEIRO && !x.obrig);
        const curtos = porProximidade(deDia.filter((x) => x.min <= DIA_INTEIRO), (x) => x.coords, antes);
        const fila = d < nDias && t === 0 && agenda[d][0].usado === 0
          ? [...longos, ...curtos, ...longosRec]
          : [...curtos.slice(0, 1), ...longos, ...curtos.slice(1), ...longosRec];
        for (const x of fila) {
          // A estrada vem antes do lugar. Até 1h30, vai inteira num turno; mais que isso, passa de um turno para o outro.
          // Passeio de dia inteiro é um bate-volta: o dia começa de manhã, já com a estrada até ele.
          const estrada = antes ? estradaEntre(antes, x.coords) : null;
          let resto = estrada && estrada.min >= 20 ? estrada.min : 0;
          if (x.min > DIA_INTEIRO && resto <= BATE_VOLTA && d < nDias && (t !== 0 || agenda[d][0].usado > 0)) { t = 0; d++; }
          if (x.min > DIA_INTEIRO && resto && resto <= BATE_VOLTA && d < nDias) { agenda[d][0].itens.push({ estrada, ate: x }); resto = 0; }
          // Estrada curta e lugar vão juntos: se os dois não cabem no turno, passam para o próximo.
          if (resto && resto <= 90 && x.min <= DIA_INTEIRO) {
            while (d < nDias && agenda[d][t].usado > 0 && agenda[d][t].usado + resto + x.min > agenda[d][t].cap) avancar();
          }
          let primeira = true;
          while (resto > 0 && d < nDias) {
            const tu = agenda[d][t];
            const livre = tu.cap - tu.usado;
            if (primeira && resto <= 90 && livre < resto && tu.usado > 0) { avancar(); continue; }
            const usa = Math.min(livre, resto);
            if (usa > 0) {
              tu.itens.push(primeira ? { estrada, ate: x } : { estradaSegue: x });
              tu.usado += usa;
              resto -= usa;
              primeira = false;
            }
            if (tu.usado >= tu.cap) avancar();
          }
          const dur = Math.min(x.min, DIA_INTEIRO);
          if (x.min > DIA_INTEIRO) {
            if (d < nDias && (t !== 0 || agenda[d][0].usado > 0) && !agenda[d][0].itens.some((y) => y.ate === x)) { t = 0; d++; }
          } else {
            while (d < nDias && agenda[d][t].usado + dur > agenda[d][t].cap && agenda[d][t].usado > 0) avancar();
          }
          if (d >= nDias) { fora.push(x); continue; }
          const turno = agenda[d][t];
          turno.itens.push(x);
          turno.usado += dur;
          if (t === 0 && x.min <= DIA_INTEIRO && turno.usado > turno.cap) {
            agenda[d][1].itens.push({ continua: x });
            agenda[d][1].usado += turno.usado - turno.cap;
            turno.usado = turno.cap;
          }
          if (x.min > DIA_INTEIRO) { agenda[d][1].itens.push({ continua: x }); agenda[d][1].usado = agenda[d][1].cap; t = 0; d++; }
          else if (turno.usado >= turno.cap) avancar();
          antes = x.coords || antes;
        }
        meus.filter((x) => x.noite).forEach((x) => noites.push(x));
      }
      // Noite: só nas noites em que o dia termina na cidade do lugar (é lá que o viajante dorme).
      const cidadeDaNoite = (dia) => {
        const deDia = [...dia[0].itens, ...dia[1].itens].map((y) => y.cidade || (y.continua && y.continua.cidade) || (y.ate && y.ate.cidade) || (y.estradaSegue && y.estradaSegue.cidade)).filter(Boolean);
        return deDia[deDia.length - 1];
      };
      agenda.forEach((dia, i) => { dia.cidade = cidadeDaNoite(dia) || (i ? agenda[i - 1].cidade : grupos[0] && grupos[0].cidade); });
      // Se a estrada continua no dia seguinte, a pessoa dorme no caminho: nada de passeio à noite.
      agenda.forEach((dia, i) => { dia.naEstrada = Boolean(agenda[i + 1] && agenda[i + 1][0].itens[0] && agenda[i + 1][0].itens[0].estradaSegue); });
      for (const x of noites) {
        const dia = agenda.find((dia) => !dia.naEstrada && dia.cidade === x.cidade && dia[2].usado + x.min <= dia[2].cap);
        if (!dia) { fora.push(x); continue; }
        dia[2].itens.push(x); dia[2].usado += x.min;
      }
      // A estrada até um lugar que ficou de fora também sai.
      agenda.forEach((dia) => dia.forEach((tu) => { tu.itens = tu.itens.filter((y) => !fora.includes(y.ate || y.estradaSegue)); }));
      return { agenda, fora };
    }

    // Se algum obrigatório não coube nos dias, sai o último recomendado que entrou, até ele caber.
    let r = agendar(escolhidos, dias);
    while (r.fora.some((x) => x.obrig) && recomendados.length) {
      escolhidos.delete(recomendados.pop());
      r = agendar(escolhidos, dias);
    }
    // Limite de estrada: enquanto a estrada passar do limite, sai o lugar a que se chega com mais estrada
    // (primeiro os recomendados; no "Do meu jeito", depois os obrigatórios escolhidos).
    const estradaDe = (agenda) => {
      let estrada = 0, visita = 0;
      agenda.forEach((dia) => dia.forEach((tu) => tu.itens.forEach((y) => {
        if (y.estrada) estrada += y.estrada.min;
        else if (y.l) visita += y.min;
      })));
      return { estrada, visita, fracao: estrada + visita ? estrada / (estrada + visita) : 0 };
    };
    const longe = [];
    let conta = estradaDe(r.agenda);
    while (limiteEstrada !== null && conta.fracao > limiteEstrada) {
      // Desvio de cada lugar no caminho: ir até ele e seguir, menos ir direto do anterior ao seguinte.
      // Sai o que mais encurta a estrada; um lugar isolado (mesmo o primeiro) sai antes de um grupo de vizinhos.
      const caminho = [];
      r.agenda.forEach((dia) => [dia[0], dia[1]].forEach((tu) => tu.itens.forEach((y) => { if (y.l && y.coords && !caminho.includes(y)) caminho.push(y); })));
      const min = (a, b) => (a && b ? (estradaEntre(a.coords, b.coords) || {}).min || 0 : 0);
      const desvio = (i) => min(caminho[i - 1], caminho[i]) + min(caminho[i], caminho[i + 1]) - min(caminho[i - 1], caminho[i + 1]);
      const candidatos = caminho.map((x, i) => [x, desvio(i)]).filter(([, d]) => d > 0)
        .sort((a, b) => (podeTirarObrig ? 0 : a[0].obrig - b[0].obrig) || (b[1] - a[1]));
      if (!candidatos.length) break;
      const [sai] = candidatos[0];
      escolhidos.delete(sai);
      longe.push(sai);
      r = agendar(escolhidos, dias);
      conta = estradaDe(r.agenda);
    }
    // Depois do corte, sobra tempo: entram os lugares mais perto dos que ficaram, enquanto couberem
    // nos dias e a estrada seguir dentro do limite. Assim o dia fica cheio sem ir longe.
    // Quem entra não pode diminuir os obrigatórios do roteiro: contar só o total de fora deixava um
    // recomendado tomar a vaga de um obrigatório. Um obrigatório que entra pode trocar de lugar com outro.
    if (limiteEstrada !== null && conta.fracao <= limiteEstrada) {
      const noPlano = () => [...escolhidos].filter((x) => x.coords);
      const perto = (x) => (x.coords ? Math.min(Infinity, ...noPlano().map((y) => (estradaEntre(x.coords, y.coords) || {}).min || 0)) : 0);
      const obrigFora = (plano) => plano.fora.filter((y) => y.obrig).length;
      const fila = grupos.flatMap((g) => g.itens).filter((x) => !escolhidos.has(x) && !r.fora.includes(x))
        .map((x) => [x, perto(x)]).sort((a, b) => b[0].obrig - a[0].obrig || a[1] - b[1]).map(([x]) => x);
      for (const x of fila) {
        escolhidos.add(x);
        const t = agendar(escolhidos, dias);
        const c = estradaDe(t.agenda);
        if (t.fora.length <= r.fora.length && obrigFora(t) <= obrigFora(r) + (x.obrig ? 1 : 0) && c.fracao <= limiteEstrada) { r = t; conta = c; if (longe.includes(x)) longe.splice(longe.indexOf(x), 1); }
        else escolhidos.delete(x);
      }
    }
    r.fora.forEach((x) => escolhidos.delete(x));
    const faltam = obrig.filter((x) => !escolhidos.has(x));
    const sobras = grupos.flatMap((g) => g.itens.filter((x) => !x.obrig && !escolhidos.has(x)));
    const alinhado = alinharDias(r.agenda, chegada);
    return { agenda: alinhado.agenda, semDia: alinhado.semDia, faltam, sobras, escolhidos, longe, estrada: conta };
  }
  // Para o aviso "Não cabe todo o obrigatório" do automático: refaz o roteiro com as mesmas escolhas e mais dias,
  // até DIAS_MAX, e diz com quantos dias os lugares avisados entram sem mentir um número menor que o escolhido.
  let ultimoAviso = { chave: null, valor: null };
  function diasParaIncluir(cidades, dias, opcoes, avisados) {
    const chave = JSON.stringify([pais.codigo, cidades, dias, [...(opcoes.sem || [])].sort(), [...(opcoes.forcar || [])].sort(), opcoes.limiteEstrada]);
    if (ultimoAviso.chave === chave) return ultimoAviso.valor;
    const tentativas = [];
    let valor = null;
    for (let d = dias + 1; d <= DIAS_MAX && !valor; d++) {
      const t = montarRoteiro(cidades, d, opcoes);
      const fora = new Set(t.faltam.map((y) => y.l));
      const semTempo = t.faltam.filter((y) => !t.longe.includes(y)).map((y) => y.l);
      tentativas.push({ d, fora, semTempo, longe: new Set(t.longe.map((y) => y.l)) });
      if (!avisados.some((x) => fora.has(x.l)) && !semTempo.length) valor = { dias: d, nunca: [], pelaEstrada: false };
    }
    if (!valor) {
      const nunca = avisados.map((x) => x.l).filter((l) => tentativas.every((k) => k.fora.has(l)));
      const resto = avisados.map((x) => x.l).filter((l) => !nunca.includes(l));
      const ok = resto.length && tentativas.find((k) => !resto.some((l) => k.fora.has(l)) && k.semTempo.every((l) => nunca.includes(l)));
      const ultima = tentativas[tentativas.length - 1];
      valor = { dias: ok ? ok.d : null, nunca, pelaEstrada: Boolean(ultima && nunca.length) && nunca.every((l) => ultima.longe.has(l)) };
    }
    ultimoAviso = { chave, valor };
    return valor;
  }
  // GPS (#157). A pessoa liga uma vez; depois a posição acompanha o deslocamento enquanto o app está na tela
  // (watchPosition) e a escolha fica salva em viajador:gps. Na abertura seguinte, se a permissão já está dada,
  // liga sozinho, sem diálogo. Só redesenha quando a pessoa andou o bastante e está numa tela que mostra distância.
  const CHAVE_GPS = "viajador:gps";
  const MOVEU_KM = 0.15;
  const OPCOES_GPS = { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 };
  let vigiaGps = null;
  const gpsSalvo = () => { try { return localStorage.getItem(CHAVE_GPS) === "1"; } catch (e) { return false; } };
  const salvarGps = (ligado) => { try { ligado ? localStorage.setItem(CHAVE_GPS, "1") : localStorage.removeItem(CHAVE_GPS); } catch (e) {} };
  const semPermissaoGps = () => {
    pararVigia();
    salvarGps(false);
    estadoGps = "Sem permissão de localização. Escolha um ponto na lista, ou libere nas configurações do navegador.";
  };
  // Redesenhar troca a tela inteira: só nas telas com distância e sem a pessoa digitando ou com diálogo aberto.
  function podeRedesenharGps() {
    const [, rota = ""] = location.hash.split("/");
    const ativo = document.activeElement;
    if (!["guia", "lugares"].includes(rota) || $("#busca").value.trim()) return false;
    if (ativo && /^(input|textarea|select)$/i.test(ativo.tagName)) return false;
    return !document.querySelector("dialog[open]");
  }
  function vigiarPosicao() {
    if (vigiaGps !== null || !("geolocation" in navigator) || document.visibilityState === "hidden") return;
    vigiaGps = navigator.geolocation.watchPosition(
      (p) => {
        const nova = [p.coords.latitude, p.coords.longitude];
        // Parado (ou o GPS oscilando poucos metros): não mexe nas distâncias nem na tela.
        if (posicao && !estadoGps && distanciaKm(posicao, nova) < MOVEU_KM) return;
        posicao = nova;
        estadoGps = "";
        if (podeRedesenharGps()) render();
      },
      (erro) => {
        if (erro.code !== 1) return; // sem sinal por um momento: fica a última posição
        semPermissaoGps();
        if (podeRedesenharGps()) render();
      },
      { ...OPCOES_GPS, maximumAge: 30000 }
    );
  }
  function pararVigia() {
    if (vigiaGps !== null && "geolocation" in navigator) navigator.geolocation.clearWatch(vigiaGps);
    vigiaGps = null;
  }
  function pedirPosicao() {
    if (!("geolocation" in navigator)) {
      estadoGps = "Este aparelho não informa a localização. Escolha um ponto na lista.";
      return render();
    }
    estadoGps = "Procurando sua localização…";
    render();
    navigator.geolocation.getCurrentPosition(
      (p) => {
        posicao = [p.coords.latitude, p.coords.longitude];
        estadoGps = "";
        salvarGps(true);
        vigiarPosicao();
        render();
      },
      (erro) => {
        if (erro.code === 1) semPermissaoGps();
        else estadoGps = "Não consegui achar sua localização agora. Escolha um ponto na lista.";
        render();
      },
      OPCOES_GPS
    );
  }
  // Volta a ligar sem perguntar nada: só com a escolha salva e a permissão já dada (onde dá para saber).
  function retomarGps() {
    if (!gpsSalvo() || !("geolocation" in navigator) || !(navigator.permissions && navigator.permissions.query)) return;
    navigator.permissions.query({ name: "geolocation" }).then((st) => {
      if (st.state === "granted") vigiarPosicao();
      else if (st.state === "denied") salvarGps(false);
    }).catch(() => {});
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") pararVigia();
    else if (posicao) vigiarPosicao();
  });
  const lugarDo = (g) => {
    for (const c of pais.lugares) {
      const l = c.itens.find((x) => x.nome === g.lugar);
      if (l) return { ...l, cidade: c.cidade };
    }
    return null;
  };

  // Quiz: perguntas e opções embaralhadas a cada rodada; o recorde fica no aparelho.
  let quizAtual = null;
  let rankingNivel = null; // nível cujo ranking aparece na lista de níveis
  let recordes = {};
  try { recordes = JSON.parse(localStorage.getItem(CHAVE_QUIZ)) || {}; } catch (e) {}
  // Perguntas já respondidas por nível: só voltam depois que o banco inteiro for visto.
  let vistasQuiz = {};
  try { vistasQuiz = JSON.parse(localStorage.getItem(CHAVE_QUIZ_VISTAS)) || {}; } catch (e) {}
  // O ranking fica sempre no aparelho e, se o Supabase estiver configurado, também online.
  const apiRanking = (consulta, opcoes = {}) =>
    fetch(`${SUPABASE.url}/rest/v1/ranking${consulta}`, {
      ...opcoes,
      headers: { apikey: SUPABASE.chave, "Content-Type": "application/json", ...opcoes.headers },
    }).then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r;
    });
  let placarOnline = {};
  let placarFalhou = {};
  function carregarPlacar(id) {
    if (!rankingOnline() || placarOnline[id] || placarFalhou[id] === "carregando") return;
    placarFalhou[id] = "carregando";
    apiRanking(`?select=nome,pontos,segundos&nivel=eq.${id}&order=pontos.desc,segundos.asc,criado.asc&limit=${TAM_RANKING}`)
      .then((r) => r.json())
      .then((lista) => {
        placarOnline[id] = lista;
        placarFalhou[id] = false;
      })
      .catch(() => { placarFalhou[id] = true; })
      .then(() => {
        // Troca só a tabela, para não apagar o nome que a pessoa está digitando.
        document.querySelectorAll(`.ranking-caixa[data-nivel="${id}"]`).forEach((c) => { c.innerHTML = conteudoRanking(id); });
      });
  }
  let ranking = {};
  try { ranking = JSON.parse(localStorage.getItem(CHAVE_RANKING)) || {}; } catch (e) {}
  let nomeJogador = "";
  try { nomeJogador = localStorage.getItem(CHAVE_NOME) || ""; } catch (e) {}
  function salvarNoRanking(nome) {
    const z = quizAtual;
    const segundos = Math.round((Date.now() - z.inicio) / 1000);
    const lista = [...(ranking[z.id] || []), { nome, pontos: z.acertos, segundos }];
    ranking[z.id] = lista.sort((a, b) => b.pontos - a.pontos || a.segundos - b.segundos).slice(0, TAM_RANKING);
    z.salvo = true;
    try {
      localStorage.setItem(CHAVE_RANKING, JSON.stringify(ranking));
      localStorage.setItem(CHAVE_NOME, nome);
    } catch (e) {}
    // O banco recusa rodadas rápidas demais; avisa em vez de parecer falha de conexão.
    if (rankingOnline() && segundos < 10) {
      avisar("Rodada muito rápida: salva só neste aparelho");
    } else if (rankingOnline()) {
      const id = z.id;
      apiRanking("", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ nivel: id, nome, pontos: z.acertos, segundos }),
      })
        .then(() => {
          delete placarOnline[id];
          placarFalhou[id] = false;
          carregarPlacar(id);
          avisar("Resultado enviado ao ranking");
        })
        .catch(() => avisar("Sem conexão: salvo só neste aparelho"));
    }
  }
  function conteudoRanking(id) {
    const online = rankingOnline() && !placarFalhou[id] && placarOnline[id];
    const lista = (online ? placarOnline[id] : ranking[id]) || [];
    const titulo = online ? "Ranking geral" : rankingOnline() && placarFalhou[id] === "carregando" ? "Carregando o ranking geral…" : rankingOnline() ? "Sem conexão: ranking deste aparelho" : "Ranking neste aparelho";
    const tabela = lista.length
      ? `<ol class="ranking">${lista.map((r) => `<li><strong>${esc(r.nome)}</strong> <span class="suave">${esc(r.pontos)} de ${RODADA} · ${esc(r.segundos)}s</span></li>`).join("")}</ol>`
      : `<p class="suave">Ninguém entrou neste ranking ainda.</p>`;
    return `<p class="gps-nota">${titulo}</p>${tabela}`;
  }
  const tabelaRanking = (id) => {
    carregarPlacar(id);
    return `<div class="ranking-caixa" data-nivel="${esc(id)}">${conteudoRanking(id)}</div>`;
  };
  const salvarVistasQuiz = () => { try { localStorage.setItem(CHAVE_QUIZ_VISTAS, JSON.stringify(vistasQuiz)); } catch (e) {} };
  const embaralhar = (lista) => {
    const a = [...lista];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  function responderQuiz(op) {
    const z = quizAtual;
    if (!z || z.escolhida !== null || z.i >= z.perguntas.length) return;
    const q = z.perguntas[z.i];
    if (!q.opcoes[op]) return;
    z.escolhida = op;
    z.respostas[z.i] = op;
    const acertou = q.opcoes[op] === q.certa;
    if (acertou) z.acertos++;
    z.seguidas = acertou ? z.seguidas + 1 : 0;
    const ja = vistasQuiz[z.id] || [];
    if (!ja.includes(q.pergunta)) vistasQuiz[z.id] = [...ja, q.pergunta];
    salvarVistasQuiz();
    render();
    // O resultado e o "Próxima" ficam à vista e o foco vai para o botão, para seguir com Enter ou um toque.
    const prox = $("#quiz-proxima");
    if (prox) {
      prox.focus({ preventScroll: true });
      prox.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
  }
  // Teclado: 1 a 4 (ou A a D) respondem a pergunta aberta.
  document.addEventListener("keydown", (e) => {
    if (!quizAtual || e.ctrlKey || e.metaKey || e.altKey || !/^#\/quiz\//.test(location.hash) || /input|textarea|select/i.test(e.target.tagName)) return;
    const op = "1234".indexOf(e.key) >= 0 ? "1234".indexOf(e.key) : "abcd".indexOf(e.key.toLowerCase());
    if (op >= 0 && e.key.length === 1 && quizAtual.escolhida === null) responderQuiz(op);
  });
  function iniciarQuiz(nivel) {
    const ja = vistasQuiz[nivel.id] || [];
    const novas = embaralhar(nivel.perguntas.filter((q) => !ja.includes(q.pergunta)));
    let escolhidas = novas.slice(0, RODADA);
    if (escolhidas.length < RODADA) {
      // Banco quase no fim: completa com perguntas antigas e recomeça a contagem.
      const antigas = embaralhar(nivel.perguntas.filter((q) => ja.includes(q.pergunta)));
      escolhidas = [...escolhidas, ...antigas.slice(0, RODADA - escolhidas.length)];
      vistasQuiz[nivel.id] = [];
      salvarVistasQuiz();
    }
    quizAtual = {
      id: nivel.id,
      inicio: Date.now(),
      i: 0,
      acertos: 0,
      escolhida: null,
      respostas: [], // índice escolhido em cada pergunta, para a barra e a revisão no fim
      seguidas: 0,
      perguntas: embaralhar(escolhidas).map((q) => ({ ...q, opcoes: embaralhar([q.certa, ...q.erradas]) })),
    };
  }

  // Imagens: cada foto traz crédito na tela de Créditos, e sem internet o texto continua lá.
  const imgs = pais.imagens || { lugares: {}, pessoas: {} };
  // Selos ilustrados só existem para os níveis de UY/RS (img/arte/nivel-<id>.svg); os outros países usam o emoji do nível.
  const SELOS = new Set(["turista", "viajante", "uruguaio", "extreme", "futebol"]);
  const selo = (n) => (SELOS.has(n.id) ? `<img class="selo" src="img/arte/nivel-${n.id}.svg" alt="">` : `<span class="selo selo-emoji" aria-hidden="true">${esc(n.icone)}</span>`);
  const fotoLugar = (id) => (imgs.lugares[id] ? `img/guia/${id}.jpg` : null);
  // Versões 1600x900 (WebP) do mesmo arquivo do Commons, com o mesmo crédito. Só nas fotos grandes (destaque e ficha);
  // o .jpg de 500 px continua como base. Estão em FOTOS no sw.js, então funcionam offline (#135).
  const FOTOS_HD = new Set(["casapueblo", "rambla", "itaimbezinho", "vale-dos-vinhedos"]);
  const srcsetHd = (id) => (FOTOS_HD.has(id) && imgs.lugares[id]
    ? ` srcset="img/guia/${id}.jpg 500w, img/guia/hd/${id}.webp 1600w" sizes="(min-width: 960px) 960px, 100vw"` : "");
  // Ícones de traço (1,75, pontas redondas) no lugar dos emojis estruturais; pintados com a cor do texto.
  const ICONES = {
    quero: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8.5v7M8.5 12h7"/>',
    marcado: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.2 2.4 2.4 4.6-4.8"/>',
    check: '<path d="m5.5 12.5 4 4 9-9.5"/>',
    estrela: '<path d="m12 3.8 2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z"/>',
    ouvir: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.5a7.5 7.5 0 0 1 0 11"/>',
    localizar: '<circle cx="12" cy="12" r="6.5"/><circle cx="12" cy="12" r="2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    abrir: '<path d="m6.5 9.5 5.5 5 5.5-5"/>',
    fechar: '<path d="m6.5 14.5 5.5-5 5.5 5"/>',
    xis: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    livro: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20"/>',
    bola: '<circle cx="12" cy="12" r="8.5"/><path d="m12 7.5 3.6 2.6-1.4 4.2H9.8l-1.4-4.2z"/><path d="M12 3.5v4M20.2 9.4l-4.6.7M17.2 19l-3-4.7M6.8 19l3-4.7M3.8 9.4l4.6.7"/>',
    trofeu: '<path d="M8 20.5h8M12 16.5v4"/><path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4.5a2.5 2.5 0 0 0 3 3.5M17 6h2.5a2.5 2.5 0 0 1-3 3.5"/>',
    voltar: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    proximo: '<path d="M9 5.5 15.5 12 9 18.5"/>',
    semFoto: '<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.5-2h6l1.5 2h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><path d="m9 10 6 6M15 10l-6 6"/>',
    tirar: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
    trocar: '<path d="M7 4v14m0 0-3-3m3 3 3-3"/><path d="M17 20V6m0 0-3 3m3-3 3 3"/>',
    carro: '<path d="M3.5 16v-3.2l2-5A1.5 1.5 0 0 1 6.9 7h10.2a1.5 1.5 0 0 1 1.4.8l2 5V16a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1z"/><path d="M3.5 12.5h17"/><path d="M7 17v2M17 17v2"/>',
    relogio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    talheres: '<path d="M7 3.5v17M4.5 3.5v4.5a2.5 2.5 0 0 0 5 0V3.5"/><path d="M17 20.5v-17c-2 1-3.5 3.5-3.5 7v3h3.5"/>',
    manha: '<circle cx="12" cy="12" r="4"/><path d="M12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1"/>',
    tarde: '<path d="M4 17h16"/><path d="M7 17a5 5 0 0 1 10 0"/><path d="M12 6v2.5M5.6 9.6l1.6 1.6M18.4 9.6l-1.6 1.6M3 13.5h1.5M19.5 13.5H21"/><path d="M8 20.5h8"/>',
    noite: '<path d="M19.5 14.5A7.5 7.5 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z"/>',
    lista: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    trilha: '<circle cx="6" cy="6" r="2.25"/><circle cx="18" cy="18" r="2.25"/><path d="M8.25 6H15a3 3 0 0 1 0 6H9a3 3 0 0 0 0 6h6.75"/>',
    marcador: '<path d="M7 3.5h10a1 1 0 0 1 1 1V21l-6-4-6 4V4.5a1 1 0 0 1 1-1z"/>',
    menos: '<path d="M5 12h14"/>',
    soma: '<path d="M12 5v14M5 12h14"/>',
    baixo: '<path d="m6 9 6 6 6-6"/>',
    lixo: '<path d="M4.5 6.5h15M9.5 6.5V4.5h5v2M6.5 6.5l1 13a1.5 1.5 0 0 0 1.5 1.4h6a1.5 1.5 0 0 0 1.5-1.4l1-13"/>',
    aviso: '<path d="M12 4.2 21 19.5H3z"/><path d="M12 10v4.2M12 17.2v.1"/>',
    dica: '<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.4 10.9c.5.4.9 1 .9 1.7v.4h5v-.4c0-.7.4-1.3.9-1.7A6 6 0 0 0 12 3z"/>',
    calendario: '<rect x="4" y="5.5" width="16" height="15" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    lapis: '<path d="M14.5 5.5l4 4L9 19H5v-4z"/><path d="m12.5 7.5 4 4"/>',
    segurar: '<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10"/><path d="M12 9.5a1.5 1.5 0 0 1 3 0v1.5"/><path d="M15 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.6-2.2L4.6 16a1.6 1.6 0 0 1 2.3-2.2L9 15.5"/>',
    alfinete: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    guia: '<path d="M11 3.5l1.9 5.1 5.1 1.9-5.1 1.9L11 17.5l-1.9-5.1L4 10.5l5.1-1.9z"/><path d="M18.5 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>',
    balao: '<path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-7.5L7 20v-3.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z"/>',
    mate: '<path d="M7 8h10l-1.2 10.5a2 2 0 0 1-2 1.5h-3.6a2 2 0 0 1-2-1.5z"/><path d="M14 8l3-5"/>',
    microfone: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v2.5"/>',
    enviar: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    explorar: '<circle cx="12" cy="12" r="9"/><path d="m15.6 8.4-2.3 4.9-4.9 2.3 2.3-4.9z"/>',
    aviao: '<path d="M21 15.5 13.5 11V5.5a1.5 1.5 0 0 0-3 0V11L3 15.5v2l7.5-2.5v4L8.5 20.5V22l3.5-1 3.5 1v-1.5l-2-1.5v-4l7.5 2.5z"/>',
    orelha: '<path d="M7 9a5 5 0 0 1 10 0c0 3-2.5 4-3.5 6s-1 4-3.5 4A2.5 2.5 0 0 1 7.5 17"/><path d="M10 9.5a2 2 0 0 1 4 0c0 1-1 1.5-1.5 2"/>',
    aceno: '<path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11"/><path d="M11 11V5a1.5 1.5 0 0 1 3 0v6"/><path d="M14 11V6.5a1.5 1.5 0 0 1 3 0V14a7 7 0 0 1-7 7h-.5a5 5 0 0 1-4-2l-2.8-3.8a1.5 1.5 0 0 1 2.3-1.9L8 15"/>',
    cardapio: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    xicara: '<path d="M4.5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M15.5 10.5H17a2.5 2.5 0 0 1 0 5h-1.8"/><path d="M8 3.5c0 1 1 1.5 1 2.5M11.5 3.5c0 1 1 1.5 1 2.5"/>',
    carrinho: '<path d="M3 4.5h2.5l2 10.5h10l2-7.5H6.5"/><circle cx="9.5" cy="19" r="1.5"/><circle cx="16.5" cy="19" r="1.5"/>',
    banheiro: '<circle cx="7" cy="5" r="1.8"/><circle cx="17" cy="5" r="1.8"/><path d="M5 9.5h4v5H8v6H6v-6H5z"/><path d="M15 9.5h4l1.5 6h-2v5h-3v-5h-2z"/><path d="M12 3.5v17"/>',
    camera: '<path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
    ingresso: '<path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4z"/><path d="M14 7v2M14 11v2M14 15v2"/>',
    sacola: '<path d="M5.5 8h13l-1 12.5h-11z"/><path d="M9 10V6.5a3 3 0 0 1 6 0V10"/>',
    onibus: '<rect x="5" y="3.5" width="14" height="14" rx="2.5"/><path d="M5 11h14M8 17.5V20M16 17.5V20"/><circle cx="8.5" cy="14.3" r=".8"/><circle cx="15.5" cy="14.3" r=".8"/>',
    cama: '<path d="M3 18.5V6M3 14h18v4.5M21 14v-2.5a3 3 0 0 0-3-3h-7V14"/><circle cx="7" cy="11" r="1.8"/>',
    bomba: '<path d="M5 20.5V5a1.5 1.5 0 0 1 1.5-1.5h6A1.5 1.5 0 0 1 14 5v15.5M3.5 20.5h12M5 10h9"/><path d="M14 8l3 3v6a1.5 1.5 0 0 0 3 0V9l-3-3"/>',
    wifi: '<path d="M3 9.5a13 13 0 0 1 18 0M6 13a8.5 8.5 0 0 1 12 0M9 16.5a4 4 0 0 1 6 0"/><circle cx="12" cy="19.5" r=".8"/>',
    guardasol: '<path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5h-17A8.5 8.5 0 0 1 12 3.5z"/><path d="M12 12v7.5a1.5 1.5 0 0 1-3 0M3.5 21h17"/>',
    sirene: '<path d="M6.5 18v-5a5.5 5.5 0 0 1 11 0v5"/><path d="M4.5 18h15v2.5h-15zM12 3v2M4.2 6.2l1.4 1.4M19.8 6.2l-1.4 1.4"/><path d="M10 13a2 2 0 0 1 2-2"/>',
    farmacia: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/>',
    numeros: '<path d="M4.5 9 6.5 7.5V16M9.5 9.5a2 2 0 0 1 4 .5c0 2-4 3.5-4 6h4M16.5 8h3l-2 3a2.5 2.5 0 1 1-2 3.5"/>',
    recibo: '<path d="M6 3.5h12v17l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5-2 1.5z"/><path d="M9 8h6M9 11.5h6M9 15h4"/>',
    pao: '<path d="M4 15c0-5 3.5-8 8-8s8 3 8 8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M9 10.5l1 2.5M12.5 9.5l.5 3M16 10.5l-.5 2.5"/>',
    semaforo: '<rect x="8" y="2.5" width="8" height="15" rx="2.5"/><circle cx="12" cy="6.5" r="1.3"/><circle cx="12" cy="10" r="1.3"/><circle cx="12" cy="13.5" r="1.3"/><path d="M12 17.5v4"/>',
    termometro: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7.5M17 6h2.5M17 9h2.5"/>',
    chapeu: '<path d="M3 15.5c2 1.5 5.5 2 9 2s7-.5 9-2"/><path d="M6.5 15c.3-4 1.5-8 5.5-8s5.2 4 5.5 8"/><path d="M7 12.5c3 1 7 1 10 0"/>',
    mostrar: '<path d="M4 9V4h5"/><path d="M20 9V4h-5"/><path d="M4 15v5h5"/><path d="M20 15v5h-5"/>',
    pronuncia: '<path d="M4 11v2M8 8v8M12 5v14M16 8v8M20 11v2"/>',
    moeda: '<circle cx="9" cy="9" r="5.5"/><path d="M15.2 8.2a5.5 5.5 0 1 1-7 7"/>',
    instalar: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M12 7.5v6m0 0-2.5-2.5M12 13.5l2.5-2.5M10.5 18h3"/>',
    compartilhar: '<path d="M12 3.5v11M8 7.5l4-4 4 4"/><path d="M7.5 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5h-1.5"/>',
    mais: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M12 8.5v7M8.5 12h7"/>',
  };
  const ico = (nome) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONES[nome]}</svg>`;
  // Situações, conversas e frases rápidas: ícone de traço por id (o emoji do dado só vale para um id novo, sem mapa).
  const ICONE_SITUACAO = {
    chegada: "aviao", aeroporto: "aviao", ouvir: "orelha", basico: "aceno", comer: "talheres", restaurante: "talheres",
    cardapio: "cardapio", cafe: "xicara", mercado: "carrinho", direcoes: "explorar", caminho: "explorar", banheiro: "banheiro",
    fotos: "camera", foto: "camera", passeios: "ingresso", compras: "sacola", loja: "sacola", dinheiro: "moeda", transporte: "onibus",
    hospedagem: "cama", posto: "bomba", carro: "carro", taxi: "carro", internet: "wifi", praia: "guardasol", emergencia: "sirene",
    farmacia: "farmacia", numeros: "numeros", comida: "pao", chimarrao: "mate", cidade: "semaforo", clima: "termometro", tradicao: "chapeu",
    // Argentina (situações e conversas)
    voseo: "aceno", ajuda: "balao", rodoviaria: "onibus", pagamento: "moeda", museu: "ingresso", parques: "trilha", fronteira: "lista", estadio: "bola",
    "comer-fora": "talheres", "embarcar-no-micro": "onibus", "pagar-sem-surpresa": "recibo", "fazer-check-in": "cama", "entrar-no-museu": "ingresso",
    "sair-para-a-trilha": "trilha", "perguntar-na-fronteira": "lista", "chegar-na-tribuna": "bola",
    // São Paulo (situações e conversas)
    "comer-no-balcao": "talheres", litoral: "guardasol", interior: "explorar", conversa: "balao", trilho: "onibus", balsa: "onibus", museus: "ingresso",
    balcao: "pao", "praia-trilha": "trilha", "circuito-interior": "explorar", convivencia: "aceno",
    "trocar-de-linha": "onibus", "atravessar-de-balsa": "onibus", "visitar-um-museu": "ingresso", "pedir-no-balcao": "pao",
    "planejar-trilha-curta": "trilha", "passear-no-interior": "explorar", "entrar-no-estadio": "bola", "combinar-com-grupo": "aceno",
  };
  // Tema sem ícone mapeado usa um ícone neutro de traço, nunca o emoji do dado (a UI não mistura os dois).
  const ICONE_NEUTRO = "balao";
  const nomeIconeTema = (id) => (ICONES[ICONE_SITUACAO[id]] ? ICONE_SITUACAO[id] : ICONE_NEUTRO);
  const iconeTema = (id, emoji, classe = "cat-icone") => `<span class="${classe}" aria-hidden="true">${ico(nomeIconeTema(id))}</span>`;
  const tituloTema = (id, emoji, titulo, tag = "h1") => `<${tag} class="titulo-com-icone">${iconeTema(id, emoji, "titulo-icone")}<span>${esc(titulo)}</span></${tag}>`;
  const fotoPessoa = (nome) => (imgs.pessoas[nome] ? `img/pessoas/${imgs.pessoas[nome].id}.jpg` : null);
  const creditoFoto = (c) => (c ? `<p class="credito">Foto: ${esc(c.autor || "Wikimedia Commons")} · <a href="${esc(c.pagina)}" target="_blank" rel="noopener">${esc(c.licenca)}</a></p>` : "");
  const heroi = (src, alt, credito) => (src ? `<figure class="heroi"><img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">${creditoFoto(credito)}</figure>` : "");
  const miniatura = (src) => (src ? `<img class="mini" src="${esc(src)}" alt="" loading="lazy">` : `<span class="mini mini-ico" aria-hidden="true">${ico("alfinete")}</span>`);
  const corDoIndice = (i) => `hsl(${Math.round((i * 137.5) % 360)} 68% 42%)`;
  // Cinco pilares da barra e as sub-abas de cada um. Toda rota pertence a um pilar (menos busca e créditos),
  // e cada sub-aba só aparece se o país tem aquela seção (temSecao).
  const PILARES = {
    explorar: [["guia", "Perto de você"], ["lugares", "Lugares e comidas"], ["historia", "História"], ["origem", "Origem"], ["futebol", "Futebol"], ["quiz", "Quiz"]],
    falar: [["", semTraducao ? "Palavras" : "Situações"], ["conversas", "Conversas"], ["girias", "Gírias"], ["ditados", "Ditados"], ["dicas", semTraducao ? "Jeito de falar" : "Pronúncia"], ["conversor", "Conversor"]],
    ia: [],
    roteiro: [],
    album: [["album", "Por onde andei"], ["favoritos", "Salvos"], ["preparar", "Preparar"]],
  };
  const ROTA_PILAR = { s: "falar" };
  Object.entries(PILARES).forEach(([p, abas]) => abas.forEach(([r]) => { ROTA_PILAR[r] = p; }));
  ROTA_PILAR.ia = "ia";
  ROTA_PILAR.roteiro = "roteiro";
  // Rota que não existe (ou que o país não tem) abre Frases, então conta como Falar; Créditos não é de pilar nenhum.
  const pilarDa = (rota) => {
    if (rota === "s") return "falar";
    if (telas[rota] && temSecao[rota] !== false) return ROTA_PILAR[rota] || null;
    return "falar";
  };
  function subabas(pilar, rota) {
    const abas = (PILARES[pilar] || []).filter(([r]) => r === "" || temSecao[r] !== false);
    if (abas.length < 2) return "";
    const atual = rota === "s" ? "" : rota;
    // Falar (P07-C): abas de texto sublinhado, só as 4 do protótipo. Pronúncia e Conversor ficam em links dentro da tela.
    if (pilar === "falar") {
      const fl = abas.filter(([r]) => r !== "dicas" && r !== "conversor");
      return `<nav class="fl-abas" aria-label="Seções ${semTraducao ? "do Vocabulário" : "do Falar"}">${fl.map(([r, nome]) => `
      <a href="#/${r}"${r === atual ? ' aria-current="page"' : ""}>${nome}</a>`).join("")}</nav>`;
    }
    return `<nav class="subabas" aria-label="Seções de ${pilar === "falar" ? (semTraducao ? "Vocabulário" : "Falar") : pilar === "explorar" ? "Explorar" : "Álbum"}">${abas.map(([r, nome]) => `
      <a class="subaba ${r === atual ? "ativa" : ""}" href="#/${r}"${r === atual ? ' aria-current="page"' : ""}>${nome}</a>`).join("")}</nav>`;
  }
  // v2: as páginas abrem com o mesmo cabeçalho editorial do Falar (Fraunces itálico leve) e, quando há, uma foto larga.
  // As ilustrações de capa da v1 (img/arte/*.svg) saíram do topo; continuam no cache para estados vazios e quiz.
  const cabecaV2 = ({ titulo, sub = "", foto = "", alt = "", credito = null, legenda = "", extra = "" }) => `<header class="ed-cabeca">
      ${foto ? `<figure class="ed-foto"><img src="${esc(foto)}" alt="${esc(alt)}">${credito ? creditoFoto(credito) : legenda ? `<figcaption class="credito">${esc(legenda)}</figcaption>` : ""}</figure>` : ""}
      <h1 class="ed-h">${titulo}</h1>${sub ? `<p class="ed-sub">${sub}</p>` : ""}${extra}
    </header>`;
  // Foto de um lugar com foto, de preferência obrigatório, numa cidade ou região (ou no destino todo).
  const fotoDeDestaque = (cidade) => {
    const grupos = pais.lugares.filter((c) => !cidade || c.cidade === cidade);
    const itens = (grupos.length ? grupos : pais.lugares).flatMap((c) => c.itens);
    const ordem = [...itens.filter((l) => l.prioridade === "obrigatorio"), ...itens];
    for (const l of ordem) {
      const g = pontos().find((x) => x.lugar === l.nome && fotoLugar(x.id));
      if (g) return { src: fotoLugar(g.id), alt: g.lugar, credito: imgs.lugares[g.id] };
    }
    return cidade ? fotoDeDestaque("") : null;
  };
  const comFoto = (f) => (f ? { foto: f.src, alt: f.alt, credito: f.credito } : {});
  // Travessão é só dos dados: na tela, o separador é "·" (contrato visual v2).
  const SEM_TRAVESSAO = /\s+—\s+/g;
  function trocarTravessoes(raiz) {
    if (!raiz || typeof document === "undefined" || !document.createTreeWalker) return;
    const w = document.createTreeWalker(raiz, 4);
    const nos = [];
    while (w.nextNode()) if (w.currentNode.nodeValue.includes("—")) nos.push(w.currentNode);
    nos.forEach((n) => { n.nodeValue = n.nodeValue.replace(SEM_TRAVESSAO, " · ").replace(/—/g, "·"); });
  }
  const momentos = (itens) => `<ol class="linha-tempo">${itens.map((m) => `
    <li><span class="linha-data">${esc(m.data)}</span><strong>${esc(m.titulo)}</strong><p class="suave">${esc(m.texto)}</p></li>`).join("")}</ol>`;
  const pessoas = (itens) => `<div class="tabela">${itens.map((p) => `
    <div class="item pessoa">${fotoPessoa(p.nome) ? `<img class="retrato" src="${fotoPessoa(p.nome)}" alt="${esc(p.nome)}" loading="lazy">` : ""}<div><h3>${esc(p.nome)}</h3><p class="ponto-dist">${p.area ? `${esc(p.area)} · ` : ""}${esc(p.origem)}</p><p class="suave">${esc(p.texto)}</p></div></div>`).join("")}</div>`;
  // Resultado do quiz: no RS o viajante já é brasileiro e a UI não tem espanhol (regra 6 do CLAUDE.md).
  // As frases com sotaque local vêm do país (`frasesQuiz`); sem elas, português neutro, que serve em qualquer destino.
  const FRASES_QUIZ_NEUTRAS = ["Perfeito. Acertou tudo.", "Mandou bem!", "Sem pressa: a seção de História ajuda."];
  const fraseDoQuizPara = (p, acertos, total) => {
    const f = p.frasesQuiz || FRASES_QUIZ_NEUTRAS;
    return acertos === total ? f[0] : acertos >= total / 2 ? f[1] : f[2];
  };
  const fraseDoQuiz = (acertos, total) => fraseDoQuizPara(pais, acertos, total);
  // nivel 2 quando os cartões vêm logo depois do h1 (ordem dos títulos); o visual é o mesmo do h3.
  const cartoes = (itens, nivel = 3) => `<div class="tabela">${itens.map((c) => `<div class="item"><h${nivel}>${esc(c.titulo)}</h${nivel}><p class="suave">${esc(c.texto)}</p></div>`).join("")}</div>`;
  const secao = (titulo, itens, html) => (itens.length ? `<h2>${titulo}</h2>${html(itens)}` : "");

  // GuIA Turístico: o app escolhe os trechos do guia que importam e a função do Supabase pergunta ao Gemini.
  const CHAVE_APARELHO = "viajador:aparelho";
  let aparelho = "";
  try { aparelho = localStorage.getItem(CHAVE_APARELHO) || ""; } catch (e) {}
  if (!aparelho) {
    aparelho = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now());
    try { localStorage.setItem(CHAVE_APARELHO, aparelho); } catch (e) {}
  }
  let conversa = [];
  let pensando = false;
  // Resultado da última chamada ao GuIA, só na memória: o cabeçalho mostra "Online" só depois de uma resposta boa.
  let estadoGuia = "ok";
  // ok (respondeu), rede (sem conexão ou tempo esgotado), fora (502/503/404 do servidor), limite (429 de cota).
  // null = não muda o estado (ex.: 400 por pergunta vazia).
  const resultadoDoGuia = ({ status, resposta, texto, falhaRede }) => {
    if (falhaRede) return "rede";
    if (resposta) return "ok";
    if (status === 429) return /limit|cota|hoje|aparelho|perguntas/i.test(texto || "") ? "limite" : "fora";
    if (status === 404 || status >= 500) return "fora";
    return null;
  };
  // Todo loading do Duck (abertura e GuIA) fica no mínimo isto na tela, para dar tempo de ver.
  const LOADING_MINIMO = 1000;
  // Perguntas feitas hoje neste aparelho (o servidor conta em UTC, até 30 por dia).
  const CHAVE_IA_HOJE = "viajador:ia-hoje";
  const LIMITE_IA = 30;
  const hojeUTC = () => new Date().toISOString().slice(0, 10);
  // Data do dia no fuso do aparelho (o "Já fui" de uma noite no Brasil não pode cair no dia seguinte, como no UTC).
  const hojeLocal = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  // Data de uma visita: AAAA-MM-DD real, de 2000 até hoje (nada no futuro).
  const dataDeVisita = (iso, hoje = hojeLocal()) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(iso || ""))) return "";
    const [a, m, d] = iso.split("-").map(Number);
    const dt = new Date(Date.UTC(a, m - 1, d));
    if (dt.getUTCFullYear() !== a || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return "";
    return iso >= "2000-01-01" && iso <= hoje ? iso : "";
  };
  // Data em que a foto foi tirada, lida do EXIF de um JPEG (DateTimeOriginal; senão a data da imagem), sem internet.
  // Recebe os bytes do arquivo original; devolve "AAAA-MM-DD" ou "" (sem EXIF, HEIC, PNG, print, foto do WhatsApp…).
  function dataDaFoto(bytes) {
    try {
      const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      if (b[0] !== 0xff || b[1] !== 0xd8) return "";
      let p = 2;
      while (p + 4 < b.length && b[p] === 0xff) {
        const marca = b[p + 1];
        const tam = (b[p + 2] << 8) | b[p + 3];
        if (marca === 0xda || marca === 0xd9) break;
        if (marca === 0xe1 && String.fromCharCode(b[p + 4], b[p + 5], b[p + 6], b[p + 7]) === "Exif") {
          const t = p + 10;
          const le = b[t] === 0x49;
          const u16 = (o) => (le ? b[t + o] | (b[t + o + 1] << 8) : (b[t + o] << 8) | b[t + o + 1]);
          const u32 = (o) => (le ? (b[t + o] | (b[t + o + 1] << 8) | (b[t + o + 2] << 16)) + b[t + o + 3] * 2 ** 24 : b[t + o] * 2 ** 24 + ((b[t + o + 1] << 16) | (b[t + o + 2] << 8) | b[t + o + 3]));
          const ler = (ifd) => {
            const out = {};
            const n = u16(ifd);
            for (let i = 0; i < n; i++) {
              const e = ifd + 2 + i * 12;
              if (t + e + 12 > b.length) break;
              out[u16(e)] = { tipo: u16(e + 2), n: u32(e + 4), v: u32(e + 8) };
            }
            return out;
          };
          const texto = (x) => (x && x.tipo === 2 && x.n >= 19 && t + x.v + 19 <= b.length ? String.fromCharCode(...b.subarray(t + x.v, t + x.v + 19)) : "");
          const ifd0 = ler(u32(4));
          const exif = ifd0[0x8769] ? ler(ifd0[0x8769].v) : {};
          const s = texto(exif[0x9003]) || texto(exif[0x9004]) || texto(ifd0[0x0132]);
          const m = /^(\d{4}):(\d{2}):(\d{2})/.exec(s);
          return m ? dataDeVisita(`${m[1]}-${m[2]}-${m[3]}`) : "";
        }
        p += 2 + tam;
      }
    } catch (e) {}
    return "";
  }
  const perguntasHoje = () => {
    try { const x = JSON.parse(localStorage.getItem(CHAVE_IA_HOJE)); return x && x.dia === hojeUTC() ? Math.min(LIMITE_IA, x.n) : 0; } catch (e) { return 0; }
  };
  const contarPerguntas = (n) => { try { localStorage.setItem(CHAVE_IA_HOJE, JSON.stringify({ dia: hojeUTC(), n })); } catch (e) {} };
  // Lugares do guia citados num texto, na ordem em que aparecem (no máximo 3), para virar cartões com foto.
  // Vale o nome inteiro ou a parte antes de "(", "&" ou "—", e "Mercado Público" por "Mercado Público de Porto Alegre".
  const soLetras = (t) => ` ${normal(t).replace(/[^a-z0-9ñ]+/g, " ").trim()} `;
  const apelidos = (nome) => {
    const lista = [nome, nome.split(" (")[0], nome.split(" & ")[0], nome.split(" — ")[0]];
    const antesDoDe = nome.split(" de ")[0];
    if (antesDoDe !== nome && antesDoDe.split(" ").filter((p) => p.length >= 3).length >= 2) lista.push(antesDoDe);
    return [...new Set(lista.map(soLetras))].filter((x) => x.trim().length >= 5);
  };
  function lugaresCitados(texto) {
    const t = soLetras(texto);
    return pontos()
      .map((g) => ({ id: g.id, pos: Math.min(...apelidos(g.lugar).map((a) => { const i = t.indexOf(a); return i < 0 ? Infinity : i; })) }))
      .filter((x) => x.pos < Infinity)
      .sort((a, b) => a.pos - b.pos)
      .slice(0, 3)
      .map((x) => x.id);
  }
  let lerEmVoz = false;
  const TAM_CONTEXTO = 12000;
  const palavras = (s) => normal(s).split(/[^a-z0-9ñ]+/).filter((p) => p.length >= 4);
  // `assunto` traz as mensagens anteriores, para perguntas como "e quem projetou?" manterem o tema.
  function montarContexto(pergunta, assunto = "") {
    const chave = new Set(palavras(`${pergunta} ${assunto}`));
    const pontua = (txt) => palavras(txt).reduce((n, p) => n + (chave.has(p) ? 1 : 0), 0);
    const partes = [`País: ${pais.nome}. ${pais.intro}`];
    const descreve = (g) => {
      const l = lugarDo(g);
      return `LUGAR: ${g.lugar} (${l.cidade})${posicao ? `, a ${formatarDist(distanciaKm(posicao, g.coords))} do viajante` : ""}\n${g.historia.join(" ")}\nO que reparar: ${g.reparar}\nDica: ${l.dica}\nFrases: ${l.frases.map((f) => `${f.es}${f.pr && !semTraducao ? ` (${f.pr})` : ""} = ${f.pt}`).join("; ")}`;
    };
    const escolhidos = new Map();
    if (posicao) [...pontos()].sort((a, b) => distanciaKm(posicao, a.coords) - distanciaKm(posicao, b.coords)).slice(0, 3).forEach((g) => escolhidos.set(g.id, g));
    pontos().map((g) => ({ g, n: pontua(`${g.lugar} ${g.resumo} ${g.historia.join(" ")}`) + (normal(`${pergunta} ${assunto}`).includes(normal(g.lugar.split(" (")[0])) ? 5 : 0) }))
      .filter((x) => x.n >= 2).sort((a, b) => b.n - a.n).slice(0, 3).forEach((x) => escolhidos.set(x.g.id, x.g));
    if (posicao) partes.push(`O viajante está perto destes lugares, em ordem de distância.`);
    escolhidos.forEach((g) => partes.push(descreve(g)));
    const hist = (pais.historias || []).flatMap((h) => [...(h.fundacao || []), ...h.momentos, ...h.costumes, ...h.pessoas, ...h.estrelas, ...h.datas]
      .map((x) => ({ x, h, n: pontua(`${x.titulo || x.nome} ${x.texto}`) })))
      .filter((y) => y.n >= 1).sort((a, b) => b.n - a.n).slice(0, 8);
    hist.forEach(({ x, h }) => partes.push(`HISTÓRIA (${h.titulo}): ${x.data ? x.data + " - " : ""}${x.titulo || x.nome}${x.origem ? ` (${x.origem})` : ""}: ${x.texto}`));
    const f = pais.futebol;
    if (f && pontua(["futebol futbol gol copa mundial peñarol penarol nacional celeste estadio clasico jogo partido", ...f.clubes.map((c) => c.titulo)].join(" ")) >= 1) {
      partes.push(`FUTEBOL: ${[...f.titulos, ...f.clubes, ...f.jogo].map((c) => `${c.titulo}: ${c.texto}`).join(" | ")}`);
    }
    // Gírias, ditados, comidas e falsos amigos: o guia precisa conhecer o vocabulário local, como o do RS.
    const vocab = [
      ...pais.girias.map((x) => ({ n: pontua(`${x.es} ${x.pt}`), t: `GÍRIA: ${x.es} = ${x.pt}${x.ex ? ` (ex.: ${x.ex})` : ""}${x.regioes ? ` [${x.regioes.join(", ")}]` : ""}` })),
      ...pais.ditados.map((x) => ({ n: pontua(`${x.es} ${x.pt} ${x.uso}`), t: `EXPRESSÃO: ${x.es} = ${x.pt}. ${x.uso}` })),
      ...pais.comidas.map((x) => ({ n: pontua(`${x.nome} ${x.desc}`), t: `COMIDA: ${x.nome}: ${x.desc}${x.regioes ? ` [${x.regioes.join(", ")}]` : ""}` })),
      ...pais.falsosAmigos.map((x) => ({ n: pontua(`${x.es} ${x.pt}`), t: `PALAVRA: ${x.es} = ${x.pt}. Não é: ${x.errado}` })),
    ].filter((x) => x.n >= 1).sort((a, b) => b.n - a.n).slice(0, 8);
    vocab.forEach((x) => partes.push(x.t));
    const frases = todas.map((fr) => ({ fr, n: pontua(`${fr.es} ${fr.pt}`) })).filter((y) => y.n >= 1).sort((a, b) => b.n - a.n).slice(0, 6);
    // No RS não há o que pronunciar: a pronúncia das frases (algumas têm, no dado) não vai para o guia.
    if (frases.length) partes.push(`${semTraducao ? "PALAVRAS E FRASES LOCAIS" : "FRASES ÚTEIS"}: ${frases.map(({ fr }) => `${fr.es}${fr.pr && !semTraducao ? ` (${fr.pr})` : ""} = ${fr.pt}`).join("; ")}`);
    if (escolhidos.size + hist.length === 0) partes.push(`LUGARES DO GUIA: ${pontos().map((g) => `${g.lugar} (${lugarDo(g).cidade}): ${g.resumo}`).join(" | ")}`);
    return partes.join("\n\n").slice(0, TAM_CONTEXTO);
  }
  // O guia não percebe sozinho que a conversa continua e cumprimenta toda vez; a orientação vai junto do contexto.
  const orientacaoDaConversa = (continua) =>
    (continua
      ? `ESTA CONVERSA JÁ ESTÁ EM ANDAMENTO: não cumprimente${semTraducao ? "" : " nem diga Hola, che ou Olá"}. Responda direto, continuando o assunto.`
      : "PRIMEIRA MENSAGEM DA CONVERSA: pode cumprimentar em poucas palavras.") +
    (semTraducao
      ? " Só explique uma palavra ou costume local quando tiver a ver com a pergunta, sem repetir os que já explicou e sem traduzir para outro idioma."
      : " Só ensine uma frase em espanhol quando ela tiver a ver com a pergunta, e não repita frases que já ensinou.");
  // O histórico que vai ao Gemini leva só as trocas que deram certo: os avisos de erro ("Sem conexão...",
  // "Limite...") não são falas do guia, e a pergunta que ficou sem resposta sai junto, para não ir "user" duas vezes seguidas.
  const historicoDaConversa = (lista) =>
    lista
      .filter((m, i) => m.quem === "guia" || (m.quem === "eu" && lista[i + 1] && lista[i + 1].quem === "guia"))
      .slice(-6)
      .map((m) => ({ papel: m.quem === "eu" ? "user" : "model", texto: m.texto }));
  async function perguntarAoGuia(pergunta) {
    // Defesa: país sem persona no servidor nunca chama a função (nem por atalho ou voz).
    if (!temSecao.ia) return;
    if (!guiaOnline()) return avisar("O GuIA Turístico ainda não foi configurado");
    if (!navigator.onLine) return avisar("O GuIA Turístico precisa de internet");
    pensando = true;
    const inicioEspera = Date.now();
    const historico = historicoDaConversa(conversa);
    conversa.push({ quem: "eu", texto: pergunta });
    render();
    let texto;
    try {
      const r = await fetch(`${SUPABASE.url}/functions/v1/guia`, {
        method: "POST",
        signal: AbortSignal.timeout ? AbortSignal.timeout(90000) : undefined,
        headers: { apikey: SUPABASE.chave, "Content-Type": "application/json" },
        body: JSON.stringify({ pergunta, contexto: `${orientacaoDaConversa(historico.length > 0)}

${montarContexto(pergunta, historico.slice(-4).map((m) => m.texto).join(" "))}`, historico, aparelho, pais: pais.codigo }),
      });
      const j = await r.json().catch(() => ({}));
      texto = j.resposta || j.erro || (r.status === 404 ? "O GuIA Turístico ainda não está ligado no servidor." : "Não consegui responder agora.");
      // A cota de verdade é do servidor; aqui só a contagem deste aparelho, para o anel ao lado do botão de perguntar.
      // 429 só zera o anel se o texto do servidor falar de limite/cota; senão é pico de uso e a mensagem basta.
      estadoGuia = resultadoDoGuia({ status: r.status, resposta: j.resposta, texto }) || estadoGuia;
      if (r.status === 429) { if (/limit|cota|hoje|aparelho|perguntas/i.test(texto)) contarPerguntas(LIMITE_IA); }
      else if (j.resposta) contarPerguntas(perguntasHoje() + 1);
      conversa.push(j.resposta ? { quem: "guia", texto, lugares: lugaresCitados(texto) } : { quem: "erro", texto });
    } catch (e) {
      texto = e && e.name === "TimeoutError" ? "O guia demorou demais para responder. Tente de novo." : "Sem conexão com o guia. Tente de novo.";
      estadoGuia = resultadoDoGuia({ falhaRede: true });
      conversa.push({ quem: "erro", texto });
    }
    // O Duck fica pelo menos 1 s na tela, mesmo quando a resposta chega antes.
    const falta = LOADING_MINIMO - (Date.now() - inicioEspera);
    if (falta > 0) await new Promise((ok) => setTimeout(ok, falta));
    pensando = false;
    if (location.hash.startsWith("#/ia")) {
      render();
      const blocos = main.querySelectorAll(".gu-bloco");
      const ultima = blocos[blocos.length - 1];
      if (ultima) ultima.scrollIntoView({ block: "start" });
      if (lerEmVoz && conversa[conversa.length - 1].quem === "guia") narrarGuia(texto);
    }
  }
  // O Gemini escreve com **negrito** e *itálico*; vira HTML depois de escapar o texto.
  const formatarResposta = (t) =>
    esc(t)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*(?!\s)([^*\n]+?)\*(?!\*)/g, "$1<em>$2</em>")
      .replace(/^\s*[-*]\s+/gm, "• ");
  // Pergunta que veio da busca sem resultado: entra no campo do GuIA com o foco, sem enviar sozinha.
  let perguntaPendente = null;
  function preencherPergunta() {
    const campo = perguntaPendente !== null && $("#pergunta-ia");
    if (!campo) return false;
    campo.value = perguntaPendente;
    perguntaPendente = null;
    campo.focus({ preventScroll: true });
    campo.setSelectionRange(campo.value.length, campo.value.length);
    return true;
  }
  const Reconhecimento = window.SpeechRecognition || window.webkitSpeechRecognition;
  function ouvirPergunta() {
    const rec = new Reconhecimento();
    rec.lang = "pt-BR";
    rec.interimResults = false;
    rec.onresult = (e) => {
      const falado = e.results[0][0].transcript;
      const campo = $("#pergunta-ia");
      if (campo) campo.value = falado;
      perguntarAoGuia(falado);
    };
    rec.onerror = () => avisar("Não entendi. Tente de novo ou escreva.");
    rec.start();
    avisar("Pode falar…");
  }

  // Falsos amigos, no fim de Ditados (o "⚠️" do dado vira o ícone de aviso).
  function falsosAmigos() {
    if (!(pais.falsosAmigos || []).length) return "";
    return `<section class="fl-falsos" aria-labelledby="falsos-h">
        <h2 class="fl-h fl-falsos-h" id="falsos-h">Cuidado: falsos amigos</h2>
        <p class="fl-sub">${semTraducao ? "Palavras que existem no resto do Brasil, mas aqui querem dizer outra coisa." : "Palavras parecidas com o português, mas com outro sentido."}</p>
        <div class="tabela">${pais.falsosAmigos.map((f) => `
          <div class="item">
            <h3 lang="${LANG}">${esc(f.es)}</h3>
            <p class="${f.pt.startsWith("⚠️") ? "alerta" : ""}">= ${f.pt.startsWith("⚠️") ? `<span class="falso-aviso">${ico("aviso")}</span>${esc(f.pt.replace(/^⚠️\s*/u, ""))}` : esc(f.pt)}</p>
            <p class="suave">Não é: ${esc(f.errado)}</p>
          </div>`).join("")}
        </div>
      </section>`;
  }

  const telas = {
    ia() {
      const sugestoes = pais.sugestoesIA || ["O que tem de interessante perto de mim?", "Como peço a conta?", "Que gírias eu preciso saber?", `Me conta como nasceu ${comArtigo}`];
      const feitas = new Set(conversa.filter((m) => m.quem === "eu").map((m) => m.texto));
      const restantes = sugestoes.filter((x) => !feitas.has(x));
      const livres = Math.max(0, LIMITE_IA - perguntasHoje());
      // Ícone de cada sugestão pelo assunto; se ela cita um lugar do guia, vai a foto dele.
      const iconeDe = (t) => {
        const n = normal(t);
        if (/perto|onde|aonde|fazer/.test(n)) return "alfinete";
        if (/chimarrao|mate|erva/.test(n)) return "mate";
        if (/chivito|comer|comida|peco|pedir|conta\b|restaurante/.test(n)) return "talheres";
        if (/significa|giria|falar|palavra|bah|capaz|diferenca/.test(n)) return "balao";
        if (/historia|nasceu|revolucao|oriental|conta a/.test(n)) return "livro";
        return "guia";
      };
      // P06-C · Pato viajante: o pato do loading é o rosto do GuIA; estado Online/Pensando/Sem internet no cabeçalho;
      // a conversa vira um caderno (cada pergunta é um título) e os lugares citados vêm em fotos. No PC (≥ 1024 px),
      // uma lateral com "Nova conversa" e as perguntas desta conversa.
      const estado = !navigator.onLine ? "offline" : pensando ? "pensando" : { ok: "online", rede: "sem-conexao", fora: "fora", limite: "limite" }[estadoGuia];
      const estadoTxt = { offline: "Sem internet", pensando: "Pensando", online: "Online", "sem-conexao": "Sem conexão", fora: "Guia fora do ar agora", limite: "Perguntas de hoje acabaram" }[estado];
      const pato = `<span class="gu-pato" aria-hidden="true"><img src="img/duck-loading.webp" alt=""></span>`;
      const fotoLugarCard = (id) => {
        const g = pontos().find((x) => x.id === id);
        if (!g) return "";
        const l = lugarDo(g);
        const foto = fotoLugar(id);
        const quero = queroIr.includes(g.lugar);
        return `<article class="gu-lugar">
            <div class="gu-lugar-foto">${foto ? `<img src="${esc(foto)}" alt="" loading="lazy">` : ico("alfinete")}</div>
            <strong lang="${LANG}">${esc(g.lugar)}</strong>
            <small>${esc(l.cidade || "")}</small>
            <div class="gu-lugar-acoes">
              <a class="btn" href="#/guia/${id}">${ico("livro")}Ver ficha</a>
              ${jaFui[g.lugar] ? `<span class="chat-fui">${ico("check")}Já fui</span>` : `<button class="btn ${quero ? "on" : ""}" data-acao="quero" data-lugar="${esc(g.lugar)}" aria-pressed="${quero}">${ico(quero ? "marcado" : "quero")}Quero ir</button>`}
            </div>
          </article>`;
      };
      // Caderno: cada pergunta com a resposta logo abaixo.
      const blocos = [];
      conversa.forEach((m, i) => {
        if (m.quem === "eu") blocos.push({ pergunta: m.texto, resp: null, ri: -1 });
        else if (blocos.length) Object.assign(blocos[blocos.length - 1], { resp: m, ri: i });
      });
      const respostaHtml = (x) => {
        if (!x.resp) return pensando ? duckLoading("O Duck está procurando no mapa…", true) : "";
        if (x.resp.quem !== "guia") return `<p class="gu-erro">${esc(x.resp.texto)}</p>`;
        const fotos = (x.resp.lugares || []).map(fotoLugarCard).join("");
        return `<div class="gu-resposta">
            <p>${formatarResposta(x.resp.texto)}</p>
            <button class="chat-ouvir" data-acao="ia-ouvir" data-i="${x.ri}">${ico("ouvir")}Ouvir</button>
          </div>${fotos ? `<div class="gu-fotos">${fotos}</div>` : ""}`;
      };
      const caderno = blocos.map((x, k) => `<article class="gu-bloco" id="gu-pergunta-${k}">
          <h2 class="gu-pergunta" tabindex="-1">${esc(x.pergunta)}</h2>
          ${respostaHtml(x)}
        </article>`).join("");
      // Sugestões por tema (sem conversa).
      const TEMAS_IA = [["alfinete", "Por perto"], ["talheres", "Comer e beber"], ["balao", "Jeito de falar"], ["livro", "História"], ["mate", "Costumes"], ["guia", "Outras"]];
      const grupos = TEMAS_IA.map(([ic, nome]) => [ic, nome, sugestoes.filter((x) => iconeDe(x) === ic)]).filter((g) => g[2].length);
      const temas = `<div class="gu-temas">${grupos.map(([ic, nome, itens]) => `<section class="gu-tema">
          <h2>${ico(ic)}${nome}</h2>
          <ul>${itens.map((x) => `<li><button data-acao="ia-sugestao" data-pergunta="${esc(x)}" ${pensando || estado === "offline" || !livres ? "disabled" : ""}><span>${esc(x)}</span>${ico("seta")}</button></li>`).join("")}</ul>
        </section>`).join("")}</div>`;
      const perguntas = blocos.map((x) => x.pergunta);
      const lado = `<nav class="gu-lado" aria-label="Conversas do GuIA">
          <button class="gu-nova" data-acao="ia-limpar" ${conversa.length && !pensando ? "" : "disabled"}>${ico("mais")}Nova conversa</button>
          <h2>Nesta conversa</h2>
          ${perguntas.length ? `<ol>${perguntas.map((x, k) => `<li><button data-acao="ia-ir" data-k="${k}">${esc(x)}</button></li>`).join("")}</ol>` : `<p>Suas perguntas aparecem aqui.</p>`}
        </nav>`;
      const raio = 15;
      const volta = 2 * Math.PI * raio;
      const anel = `<span class="chat-cota" role="img" aria-label="${livres} de ${LIMITE_IA} perguntas livres hoje neste aparelho">
          <svg viewBox="0 0 38 38" aria-hidden="true"><circle class="cota-fundo" cx="19" cy="19" r="${raio}"/><circle class="cota-valor" cx="19" cy="19" r="${raio}" stroke-dasharray="${((livres / LIMITE_IA) * volta).toFixed(1)} ${volta.toFixed(1)}"/></svg>
          <b aria-hidden="true">${livres}</b>
        </span>`;
      const aviso = estado === "offline"
        ? `<div class="gu-aviso" role="note" id="ia-sem-rede"><strong>${ico("aviso")}Sem internet agora</strong>
            <p>O GuIA precisa de rede para responder. ${semTraducao ? "Palavras" : "Frases"}, lugares, roteiro e álbum seguem funcionando sem internet.</p>
            <a class="btn" href="#/">Abrir ${semTraducao ? "Vocabulário" : "Falar"}</a></div>`
        : !livres ? `<div class="gu-aviso" role="note"><strong>Acabaram as perguntas de hoje</strong><p>São ${LIMITE_IA} por dia neste aparelho; amanhã libera de novo. O resto do app continua igual.</p></div>` : "";
      return `<div class="gu ${conversa.length ? "" : "vazia"}" data-estado="${estado}">
        ${lado}
        <div class="gu-col">
          <header class="gu-cab">
            ${pato}
            <div class="gu-cab-txt"><h1>Gu<span class="ia">IA</span> Turístico</h1><p class="gu-estado" aria-live="polite"><span class="gu-ponto" aria-hidden="true"></span>${estadoTxt}</p></div>
            <details class="selo-pro-info">
              <summary class="selo-pro" aria-label="Duck AI PRO, em breve">Duck AI PRO</summary>
              <p>Em breve. No futuro, o Duck AI PRO deve trazer GuIA sem limite de perguntas e sincronização dos roteiros e do álbum entre aparelhos. Sem data definida, e nada do que já é gratuito vai sair do app.</p>
            </details>
          </header>
          ${supabaseOnline() ? "" : `<p class="frase-dica">O GuIA Turístico ainda não foi configurado.</p>`}
          ${aviso}
          ${conversa.length ? `<section class="gu-caderno" aria-label="Conversa">${caderno}</section>` : `
            <p class="gu-saudacao" aria-hidden="true">Para onde vamos hoje?</p>
            <p class="lead gu-lead">Pergunte sobre os lugares, a história e ${semTraducao ? "o jeito de falar daqui" : "como falar"}. As respostas usam o conteúdo do Viajador.</p>
            ${temas}`}
          ${conversa.length && restantes.length && !pensando && estado !== "offline" && livres ? `<div class="chat-chips" role="group" aria-label="Outras perguntas">${restantes.map((x) => `
            <button class="chip-sugestao" data-acao="ia-sugestao" data-pergunta="${esc(x)}">${esc(x)}</button>`).join("")}</div>` : ""}
          <div class="chat-entrada">
            <label class="sr" for="pergunta-ia">Sua pergunta</label>
            <div class="chat-campo">
              <textarea id="pergunta-ia" rows="1" maxlength="500" placeholder="${estado === "offline" ? "Sem internet agora" : "Pergunte ao GuIA"}" ${pensando ? "disabled" : ""}></textarea>
              ${Reconhecimento ? `<button class="chat-icone" data-acao="ia-falar" aria-label="Falar a pergunta" ${pensando ? "disabled" : ""}>${ico("microfone")}</button>` : ""}
              ${anel}
              <button class="chat-enviar" data-acao="ia-enviar" aria-label="Perguntar" ${pensando || !livres ? "disabled" : ""}>${ico("enviar")}</button>
            </div>
            <p class="gu-nota">O GuIA pode errar. Confirme horários e preços no local.</p>
            <div class="chat-opcoes">
              <label class="chat-opcao"><input type="checkbox" data-acao="ia-voz" ${lerEmVoz ? "checked" : ""}> Ler as respostas em voz alta</label>
              <button class="link-btn" data-acao="gps">${posicao ? "Atualizar localização" : "Usar minha localização"}</button>
              ${conversa.length ? `<button class="link-btn gu-limpar" data-acao="ia-limpar" ${pensando ? "disabled" : ""}>Nova conversa</button>` : ""}
            </div>
          </div>
          <p class="gps-nota">${livres ? `Restam ${livres} de ${LIMITE_IA} perguntas hoje neste aparelho` : "Acabaram as perguntas de hoje neste aparelho; amanhã libera de novo"}, e elas passam pelo Google Gemini.</p>
        </div>
      </div>`;
    },
    creditos() {
      const linha = (nome, c) => `<li>${esc(nome)}: ${esc(c.autor || "autor não informado")} · <a href="${esc(c.pagina)}" target="_blank" rel="noopener">${esc(c.licenca)}</a></li>`;
      return `${cabecaV2({ titulo: "Créditos das imagens", sub: "Fotos do Wikimedia Commons, reduzidas para o app, com as licenças indicadas. Ilustrações feitas para o Viajador." })}
        <h2>Lugares</h2>
        <ul class="fontes">${pontos().filter((g) => imgs.lugares[g.id]).map((g) => linha(g.lugar, imgs.lugares[g.id])).join("")}</ul>
        <h2>Pessoas</h2>
        <ul class="fontes">${Object.entries(imgs.pessoas).map(([n, c]) => linha(n, c)).join("")}</ul>
        <h2>Origem do país</h2>
        <ul class="fontes">${imgs.origem && pais.origem ? linha(pais.origem.alt, imgs.origem) : ""}</ul>`;
    },
    origem() {
      const o = pais.origem;
      const h = pais.historias[0];
      const quiz = (pais.quiz || []).find((n) => n.id === o.quiz);
      // Ilustração da v1 (SVG) não abre mais a página: no lugar, a foto das Missões (ou de um lugar obrigatório).
      const capaOrigem = /\.svg$/.test(o.imagem) ? comFoto(fotoDeDestaque(pais.lugares.some((c) => c.cidade === "Missões") ? "Missões" : "")) : { foto: o.imagem, alt: o.alt, legenda: o.legenda };
      return `${cabecaV2({ titulo: `Como nasceu ${esc(comArtigo)}`, sub: esc(o.lead), ...capaOrigem })}
        ${cartoes(h.fundacao, 2)}
        ${secao("Linha do tempo", h.momentos.filter((m) => /^1[6-8]/.test(m.data)), momentos)}
        <a class="btn btn-gps ver-todos" href="#/historia/${h.id}">Ver a História completa</a>
        ${quiz ? `<a class="btn btn-gps ver-todos" href="#/quiz/${quiz.id}">Fazer o quiz ${esc(quiz.titulo)}</a>` : ""}
        <h2>Fontes</h2>
        <ul class="fontes">${h.fontes.map((f) => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.titulo)}</a></li>`).join("")}</ul>`;
    },
    futebol() {
      const f = pais.futebol;
      const estadios = f.estadios.map((e) => pontos().find((g) => g.lugar.includes(e.titulo)) && e).filter(Boolean);
      const fotoEstadio = f.estadios.map((e) => pontos().find((g) => g.lugar.includes(e.titulo) && fotoLugar(g.id))).find(Boolean);
      return `${cabecaV2({ titulo: `Futebol ${esc(doNome)}`, sub: esc(f.intro), ...(fotoEstadio ? { foto: fotoLugar(fotoEstadio.id), alt: fotoEstadio.lugar, credito: imgs.lugares[fotoEstadio.id] } : {}) })}
        ${secao("Títulos", f.titulos, cartoes)}
        ${secao("Momentos que marcaram", f.momentos, momentos)}
        ${secao("Clubes", f.clubes, cartoes)}
        ${secao("Estádios", f.estadios, cartoes)}
        ${estadios.map((e) => `<a class="btn btn-gps ver-todos" href="#/guia/${pontos().find((g) => g.lugar.includes(e.titulo)).id}">Ver a história do ${esc(e.titulo)}</a>`).join("")}
        ${secao("Ídolos", f.idolos, pessoas)}
        ${secao("Cultura do futebol", f.cultura, cartoes)}
        ${secao("Como ir a um jogo", f.jogo, cartoes)}
        <h2>Frases para o jogo</h2>
        ${lista(f.frases)}
        ${(pais.quiz || []).some((n) => n.id === "futebol") ? `<a class="btn btn-gps ver-todos" href="#/quiz/futebol">Fazer o quiz de futebol</a>` : ""}
        <h2>Fontes</h2>
        <ul class="fontes">${f.fontes.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.titulo)}</a></li>`).join("")}</ul>`;
    },
    historia(id) {
      const lista = pais.historias || [];
      const h = lista.find((x) => x.id === id) || lista[0];
      const base = lista.find((x) => x.id === h.base);
      return `${cabecaV2({ titulo: esc(h.titulo), sub: esc(h.intro), ...comFoto(fotoDeDestaque(h.titulo === pais.nome ? "" : h.titulo)) })}
        <div class="filtros" role="group" aria-label="Escolher país ou cidade">${lista.map((x) => `
          <a class="btn ${x.id === h.id ? "on" : ""}" href="#/historia/${x.id}"${x.id === h.id ? ' aria-current="page"' : ""}>${esc(x.titulo)}</a>`).join("")}
        </div>
        ${secao(`Como nasceu ${esc(comArtigo)}`, h.fundacao || [], cartoes)}
        ${secao("Momentos históricos", h.momentos, momentos)}
        ${secao("Costumes", h.costumes, cartoes)}
        ${secao("Pessoas históricas", h.pessoas, pessoas)}
        ${secao("Estrelas", h.estrelas, pessoas)}
        ${secao("Datas importantes", h.datas, momentos)}
        ${base ? `<h2>Vale para ${esc(base.titulo === pais.nome ? comArtigo : base.titulo)} todo</h2>
          <p class="lead">O que as regiões compartilham.</p>
          ${cartoes(base.costumes)}
          ${secao("Datas do estado todo", base.datas, momentos)}
          <a class="btn btn-gps ver-todos" href="#/historia/${base.id}">Ver a história de ${esc(base.titulo)}</a>` : ""}
        ${temSecao.quiz ? `<a class="btn btn-gps ver-todos" href="#/quiz">Testar o que aprendi no quiz</a>` : ""}
        <h2>Fontes</h2>
        <ul class="fontes">${h.fontes.map((f) => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.titulo)}</a></li>`).join("")}</ul>`;
    },
    quiz(id) {
      const niveis = pais.quiz || [];
      const nivel = niveis.find((x) => x.id === id);
      if (!nivel) {
        return `${cabecaV2({ titulo: `Quiz ${esc(doNome)}`, sub: `${niveis.length} ${niveis.length === 1 ? "nível" : "níveis"}. Cada rodada tem 10 perguntas, e elas só se repetem depois que você vir todas.` })}
          <div class="tabela">${niveis.map((n) => {
            const vistas = (vistasQuiz[n.id] || []).length;
            const rec = recordes[n.id];
            return `
            <a class="item ponto nivel nivel-${n.id}" href="#/quiz/${n.id}">
              ${selo(n)}
              <span class="ponto-texto">
                <strong>${esc(n.titulo)}</strong>
                <small class="suave">${esc(n.descricao)}</small>
                <span class="nivel-progresso" role="progressbar" aria-label="Perguntas vistas" aria-valuemin="0" aria-valuemax="${n.perguntas.length}" aria-valuenow="${vistas}"><span style="width:${(vistas / n.perguntas.length) * 100}%"></span></span>
                <small class="nivel-info">${vistas} de ${n.perguntas.length} vistas${rec === undefined ? "" : ` · <span class="recorde">Recorde ${rec}/${RODADA}</span>`}</small>
              </span>
            </a>`;
          }).join("")}
          </div>
          <h2>Ranking</h2>
          <p class="gps-nota">${rankingOnline() ? "Os melhores resultados de todo mundo." : "Fica só neste celular. Passe o aparelho para os amigos jogarem."}</p>
          ${niveis.length > 1 ? `<div class="filtros" role="group" aria-label="Nível do ranking">${niveis.map((n) => `
            <button class="btn ${n.id === (rankingNivel || niveis[0].id) ? "on" : ""}" data-acao="ranking-nivel" data-nivel="${n.id}" aria-pressed="${n.id === (rankingNivel || niveis[0].id)}">${esc(n.titulo)}</button>`).join("")}
          </div>` : ""}
          ${niveis.length ? tabelaRanking(rankingNivel || niveis[0].id) : ""}`;
      }
      if (!quizAtual || quizAtual.id !== nivel.id) iniciarQuiz(nivel);
      const z = quizAtual;
      // Barra em segmentos: verde para acerto, vermelho para erro, contorno na pergunta atual.
      const segmentos = () => `<ol class="quiz-segmentos" aria-label="${z.acertos} ${z.acertos === 1 ? "acerto" : "acertos"} em ${z.respostas.length} ${z.respostas.length === 1 ? "resposta" : "respostas"}">${z.perguntas.map((p, k) => {
          const r = z.respostas[k];
          const estado = r === undefined ? (k === z.i ? "atual" : "") : p.opcoes[r] === p.certa ? "certa" : "errada";
          return `<li class="${estado}"></li>`;
        }).join("")}</ol>`;
      // "Era: ¿Hablás portugués?." vira "Era: ¿Hablás portugués?": ponto só quando a resposta não termina em pontuação.
      const comPonto = (s) => (/[.!?…]$/.test(s) ? s : s + ".");
      // Explicações geradas a partir de frases trazem "a-KÁ?." : tira o ponto depois de ? ou !.
      const semPontoDuplo = (s) => s.replace(/([?!])\.(?=\s|$)/g, "$1");
      if (z.i >= z.perguntas.length) {
        const erros = z.perguntas.map((p, k) => ({ p, r: z.respostas[k] })).filter((x) => x.p.opcoes[x.r] !== x.p.certa);
        return `<a class="voltar fl-voltar" href="#/quiz">${ico("voltar")}Níveis</a>
          <div class="quiz-resultado">
            <img class="medalha" src="img/arte/${z.acertos >= 9 ? "medalha-ouro" : z.acertos >= 7 ? "medalha-prata" : z.acertos >= 5 ? "medalha-bronze" : "mate-consolo"}.svg" alt="">
            <h1>${z.acertos} de ${z.perguntas.length}</h1>
            <p class="lead">${fraseDoQuiz(z.acertos, z.perguntas.length)}</p>
            ${segmentos()}
            ${recordes[nivel.id] === z.acertos && z.acertos > 0 ? `<p><span class="recorde">Seu melhor resultado em ${esc(nivel.titulo)}</span></p>` : ""}
          </div>
          <button class="btn btn-principal ver-todos" data-acao="quiz-repetir">Jogar de novo, com novas perguntas</button>
          ${erros.length ? `<details class="item quiz-revisao" open>
            <summary>Revise ${erros.length === 1 ? "a que errou" : `as ${erros.length} que errou`}</summary>
            <ol>${erros.map(({ p, r }) => `<li>
              <strong>${esc(p.pergunta)}</strong>
              <p><span class="quiz-marca errada" aria-hidden="true">${ico("xis")}</span> <span class="sr">Sua resposta:</span> ${esc(p.opcoes[r])}</p>
              <p><span class="quiz-marca certa" aria-hidden="true">${ico("check")}</span> <span class="sr">Resposta certa:</span> ${esc(p.certa)}</p>
              ${p.explica ? `<p class="suave">${esc(semPontoDuplo(p.explica))}</p>` : ""}
            </li>`).join("")}</ol>
          </details>` : ""}
          <h2>Ranking de ${esc(nivel.titulo)}</h2>
          ${z.salvo ? "" : `<label class="ranking-nome">Seu nome no ranking${rankingOnline() ? " (fica visível para todos)" : ""}
            <input id="nome-ranking" type="text" maxlength="20" value="${esc(nomeJogador)}" autocomplete="off">
          </label>
          <button class="btn btn-gps ver-todos" data-acao="quiz-salvar">Salvar no ranking</button>`}
          ${tabelaRanking(nivel.id)}
          ${temSecao.historia ? `<a class="btn btn-gps ver-todos" href="#/historia">Rever a História</a>` : ""}`;
      }
      const q = z.perguntas[z.i];
      const respondida = z.escolhida !== null;
      // Depois da resposta, mostra a foto do lugar ou da pessoa citada.
      const citado = !respondida || q.imagem ? null : pontos().find((g) => fotoLugar(g.id) && (q.pergunta.includes(g.lugar) || q.pergunta.includes(g.resumo) || q.certa === g.lugar));
      const citada = !respondida || q.imagem || citado ? null : Object.keys(imgs.pessoas).find((n) => q.pergunta.includes(n) || q.certa === n);
      const revelada = citado ? `<img class="quiz-revela" src="${fotoLugar(citado.id)}" alt="${esc(citado.lugar)}">` : citada ? `<img class="quiz-revela quiz-revela-pessoa" src="${fotoPessoa(citada)}" alt="${esc(citada)}">` : "";
      return `<a class="voltar fl-voltar" href="#/quiz">${ico("voltar")}Níveis</a>
        <div class="quiz-topo nivel-${nivel.id}">
          ${selo(nivel)}
          <p><strong>${esc(nivel.titulo)}</strong><br><span class="suave">Pergunta ${z.i + 1} de ${z.perguntas.length}</span></p>
          <p class="quiz-placar"><span class="quiz-acertos">${z.acertos}</span> ${z.acertos === 1 ? "acerto" : "acertos"}${z.seguidas >= 3 ? `<br><span class="quiz-seguidas">${z.seguidas} seguidas</span>` : ""}</p>
        </div>
        ${segmentos()}
        <h1 class="quiz-pergunta">${esc(q.pergunta)}</h1>
        ${q.imagem ? `<img class="quiz-imagem" src="${esc(q.imagem)}" alt="Imagem da pergunta">` : ""}
        <div class="quiz-opcoes">${q.opcoes.map((o, i) => {
          const certa = o === q.certa;
          const classe = !respondida ? "" : certa ? "certa" : i === z.escolhida ? "errada" : "apagada";
          const marca = !respondida ? "" : certa ? `<span class="quiz-marca certa" aria-hidden="true">${ico("check")}</span><span class="sr"> (resposta certa)</span>` : i === z.escolhida ? `<span class="quiz-marca errada" aria-hidden="true">${ico("xis")}</span><span class="sr"> (sua resposta)</span>` : "";
          return `<button class="quiz-opcao ${classe}" data-acao="quiz-responder" data-op="${i}" ${respondida ? "disabled" : ""}><span class="quiz-letra" aria-hidden="true">${"ABCD"[i] || ""}</span><span class="quiz-texto">${esc(o)}</span>${marca}</button>`;
        }).join("")}</div>
        ${respondida ? `<div class="quiz-retorno ${q.opcoes[z.escolhida] === q.certa ? "certa" : "errada"}" role="status">
            <strong>${q.opcoes[z.escolhida] === q.certa ? `${ico("check")}Acertou!` : `${ico("xis")}Não foi dessa vez`}</strong>
            ${q.opcoes[z.escolhida] === q.certa ? "" : `<p>Resposta: <strong>${esc(comPonto(q.certa))}</strong></p>`}
            ${q.explica ? `<p>${esc(semPontoDuplo(q.explica))}</p>` : ""}
          </div>
          ${revelada}
          <button class="btn btn-principal ver-todos" id="quiz-proxima" data-acao="quiz-proxima">${z.i + 1 < z.perguntas.length ? `Próxima pergunta${ico("seta")}` : "Ver resultado"}</button>` : ""}`;
    },
    guia(id) {
      const g = pontos().find((x) => x.id === id);
      if (g) {
        // Ficha editorial (P05-A): foto 16:10 limpa com crédito, nome, cidade e coordenadas, resumo, Ouvir e Ver no mapa,
        // ficha técnica de bordo e o conteúdo em acordeão (celular) ou abas (PC). Quero ir e Já fui ficam fixos no pé;
        // anterior e próximo levam aos outros lugares da mesma cidade.
        const l = lugarDo(g);
        const foto = fotoLugar(g.id);
        const credito = imgs.lugares[g.id];
        const obrig = l.prioridade === "obrigatorio";
        const quero = queroIr.includes(g.lugar);
        const fui = jaFui[g.lugar];
        const coords = formatarCoords(g.coords);
        const lendo = lendoId === g.id;
        const abas = [["historia", "História"], ["repare", "Repare"], ["frases", semTraducao ? "Palavras" : "Frases"], ["fontes", "Fontes"]];
        const aba = abas.some(([x]) => x === abaFicha) ? abaFicha : "historia";
        const painel = (qual) => ({
          historia: `<div class="historia ficha-historia">${g.historia.map((p) => `<p>${esc(p)}</p>`).join("")}</div>
            ${temSecao.ia ? `<div class="guia-linha">
              <button class="ex-link" data-acao="ia-atalho" data-pergunta="${esc(`Me conta mais sobre ${g.lugar}: o que não posso perder e o que tem perto?`)}"><span>Pergunte ao Gu<span class="ia">IA</span> sobre este lugar</span>${ico("seta")}</button>
              <span class="status-rede ${navigator.onLine ? "" : "offline"}"><span class="status-ponto" aria-hidden="true"></span>${navigator.onLine ? "Online" : "Sem internet: o GuIA espera a rede"}</span>
            </div>` : ""}`,
          repare: `<blockquote class="ficha-citacao"><p>${esc(g.reparar)}</p></blockquote>
            ${l.dica ? `<p class="ficha-dica">${ico("dica")}<span><strong>Dica:</strong> ${esc(l.dica)}</span></p>` : ""}`,
          frases: l.frases.length ? lista(l.frases) : `<p class="rot-suave">Sem ${semTraducao ? "palavras" : "frases"} para este lugar.</p>`,
          fontes: `<ol class="ficha-notas">${g.fontes.map((f) => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.titulo)}</a></li>`).join("")}</ol>
            <p class="rot-suave num">Conferido em ${esc(g.revisado.split("-").reverse().join("/"))}. Horários e acesso podem mudar.</p>
            ${navigator.onLine ? "" : `<p class="aviso-rede">${ico("aviso")}<span>Sem internet agora: as fontes abrem quando a conexão voltar. A ficha continua aqui.</span></p>`}`,
        }[qual]);
        const conteudo = fichaAcordeao()
          ? `<div class="acordeao">${abas.map(([x, rot]) => `
              <div class="acc"><h2><button type="button" class="acc-btn" id="acc-btn-${x}" data-acao="ficha-acc" data-aba="${x}" aria-expanded="${abertosFicha.has(x)}" aria-controls="acc-${x}">${rot}${ico("abrir")}</button></h2>
                <div class="acc-painel" id="acc-${x}" role="region" aria-labelledby="acc-btn-${x}" ${abertosFicha.has(x) ? "" : "hidden"}>${painel(x)}</div></div>`).join("")}</div>`
          : `<div class="ficha-abas" role="tablist" aria-label="Sobre ${esc(g.lugar)}">${abas.map(([x, rot]) => `
              <button type="button" role="tab" id="aba-${x}" aria-controls="painel-ficha" aria-selected="${x === aba}" tabindex="${x === aba ? 0 : -1}" data-acao="ficha-aba" data-aba="${x}">${rot}</button>`).join("")}
            </div>
            <div class="ficha-painel" id="painel-ficha" role="tabpanel" aria-labelledby="aba-${aba}" tabindex="0">${painel(aba)}</div>`;
        // Anterior e próximo: os pontos do guia na mesma cidade, na ordem do guia.
        const daCidade = pontos().filter((p) => lugarDo(p).cidade === l.cidade);
        const i = daCidade.indexOf(g);
        const [ant, prox] = [daCidade[i - 1], daCidade[i + 1]];
        const vizinho = (p, rot, icone) => (p
          ? `<a class="btn-redondo" href="#/guia/${p.id}" data-direcao="${icone}" aria-label="${rot}: ${esc(p.lugar)}">${ico(icone)}</a>`
          : `<span class="btn-redondo" aria-hidden="true">${ico(icone)}</span>`);
        const vizinhos = daCidade.length > 1 ? `<nav class="nav-lugares" aria-label="Outros lugares em ${esc(l.cidade)}">
            ${vizinho(ant, "Anterior", "voltar")}<span class="pos num" aria-hidden="true">${i + 1} de ${daCidade.length}</span>${vizinho(prox, "Próximo", "seta")}
          </nav>` : "";
        return `<article class="ficha" aria-labelledby="ficha-titulo">
            <div class="ficha-barra-topo">
              <a class="btn-voltar" href="#/guia">${ico("voltar")}<span>Explorar</span></a>
              ${vizinhos}
            </div>
            <div class="ficha-grade">
              <div class="ficha-col-a">
                <figure class="ficha-foto ${foto ? "" : "sem-foto"}">
                  ${foto ? `<img src="${esc(foto)}"${srcsetHd(g.id)} alt="${esc(g.lugar)}">` : `<span class="foto-vazia">${contornoComPino(g.coords)}<span>Sem foto deste lugar no guia</span></span>`}
                </figure>
                ${creditoFoto(credito)}
                <dl class="bordo-fatos num">
                  ${l.minutos ? `<div class="bordo-fato"><dt>Tempo de visita</dt><dd>${formatarTempo(l.minutos)}</dd></div>` : ""}
                  <div class="bordo-fato"><dt>No roteiro</dt><dd>${obrig ? "Obrigatório" : "Recomendado"}</dd></div>
                  ${posicao ? `<div class="bordo-fato"><dt>Distância</dt><dd>a ${formatarDist(distanciaKm(posicao, g.coords))} de você</dd></div>` : ""}
                  <div class="bordo-fato"><dt>Conferido em</dt><dd>${esc(g.revisado.split("-").reverse().join("/"))}</dd></div>
                </dl>
              </div>
              <div class="ficha-col-b">
                <div class="ficha-cab">
                  <h1 class="ficha-h" id="ficha-titulo" lang="${LANG}">${esc(g.lugar)}</h1>
                  <p class="ficha-local num">${esc(l.cidade)}${coords ? ` · ${coords}` : ""}</p>
                </div>
                <p class="ficha-resumo">${esc(g.resumo)}</p>
                ${fui ? `<p class="ficha-marcado num">${ico("check")}Você marcou em ${esc(fui.split("-").reverse().join("/"))}</p>` : ""}
                <div class="acoes-util">
                  <button type="button" class="ex-link" data-acao="narrar" data-guia="${esc(g.id)}" aria-pressed="${lendo}">${lendo ? '<span class="onda" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Parar a leitura' : `${ico("ouvir")}Ouvir a história`}</button>
                  ${CONTORNOS[pais.codigo] ? `<button type="button" class="ex-link" data-acao="ficha-mapa" aria-expanded="${mapaFicha}" aria-controls="mapa-inline">${ico("alfinete")}${mapaFicha ? "Esconder o mapa" : "Ver no mapa"}</button>` : ""}
                </div>
                ${CONTORNOS[pais.codigo] ? `<div class="mapa-inline" id="mapa-inline" ${mapaFicha ? "" : "hidden"}>
                  ${contornoComPino(g.coords)}
                  <p class="num"><strong>${esc(l.cidade)}</strong>${coords}<br>Mapa do guia, funciona sem internet.</p>
                </div>` : ""}
                ${conteudo}
              </div>
            </div>
            <div class="ficha-pe">
              ${fui ? "" : `<button class="btn btn-sec ${quero ? "on" : ""}" data-acao="quero" data-lugar="${esc(g.lugar)}" aria-pressed="${quero}">${ico(quero ? "marcado" : "quero")}${quero ? "Na lista Quero ir" : "Quero ir"}</button>`}
              ${fui ? `<button type="button" class="btn-carimbo ${recemColado === g.lugar ? "batendo" : ""}" data-segurar data-lugar="${esc(g.lugar)}" aria-pressed="true" aria-label="Já fui em ${esc(fui.split("-").reverse().join("/"))}: ${esc(g.lugar)}. Segure o carimbo para tirar do álbum" title="Segure para tirar do álbum"><strong>Já fui</strong><span class="num">${esc(fui.split("-").reverse().join("/"))}</span><span class="segurar-fundo" aria-hidden="true"></span></button>
                <button type="button" class="btn btn-sec btn-data" data-acao="album-data" data-lugar="${esc(g.lugar)}" aria-label="Trocar a data de Já fui: ${esc(g.lugar)}">${ico("calendario")}Trocar data</button>
                ${aprendeuTirar ? "" : `<p class="carimbo-dica">${ico("segurar")}<span>Para tirar do álbum, <strong>segure o carimbo</strong>.</span></p>`}`
              : `<button class="btn btn-sec" data-acao="fui" data-lugar="${esc(g.lugar)}" aria-pressed="false">${ico("check")}Já fui</button>`}
            </div>
          </article>`;
      }
      // Explorar (P01 · Concierge de Bordo): título do destino, três capas grandes, abas de cidade com sublinhado,
      // seções em grade com "Mostrar mais", uma matéria da Revista de Bordo, o Caderno do destino, o GuIA e o álbum.
      const todosPertos = pontos().map((p, n) => ({ p, n, l: lugarDo(p), km: posicao ? distanciaKm(posicao, p.coords) : null }));
      if (posicao) todosPertos.sort((a, b) => a.km - b.km);
      const pertos = todosPertos.filter(({ l }) => !filtroCidade || l.cidade === filtroCidade);
      // Só cidades com algum ponto no guia: as outras dariam uma lista vazia.
      const filtros = [["", semTraducao ? "Todas" : "Todas"], ...pais.lugares.filter((c) => pontos().some((p) => lugarDo(p).cidade === c.cidade)).map((c) => [c.cidade, c.cidade])];
      const totalLugares = pais.lugares.reduce((s, c) => s + c.itens.length, 0);
      const totalObrig = pais.lugares.reduce((s, c) => s + c.itens.filter((l) => l.prioridade === "obrigatorio").length, 0);
      const fuiEm = pais.lugares.reduce((s, c) => s + c.itens.filter((l) => jaFui[l.nome]).length, 0);
      const nomeFiltro = semTraducao ? "região" : "cidade";
      const pilulaGps = `<button class="btn btn-gps-pilula ${posicao ? "ligado" : ""}" id="pilula-gps" data-acao="gps-pilula" aria-label="${posicao ? "GPS ligado: atualizar a localização" : "Usar o GPS para ordenar pelo que está mais perto"}">${posicao ? `<span class="gps-ponto" aria-hidden="true"></span>GPS ligado` : `${ico("localizar")}Usar GPS`}</button>`;
      const topoTela = `<header class="ex-topo">
          <div><h1 class="ex-h1">Descubra ${esc(comArtigo)}.</h1><p class="ex-sub">Lugares, rotas e histórias offline.</p></div>
          ${pilulaGps}
        </header>`;
      // Abas de cidade (ou região) com sublinhado: filtram as seções abaixo das capas.
      const abasCidade = `<div class="ex-cidades" role="group" aria-label="Filtrar por ${nomeFiltro}">${filtros.map(([v, r]) => `
          <button type="button" class="ex-cidade" data-acao="cidade" data-cidade="${esc(v)}" aria-pressed="${v === filtroCidade}">${esc(r)}</button>`).join("")}</div>`;
      // Caderno do destino: as outras seções do Explorar, em chips com ícone.
      const ICONE_SECAO = { lugares: "talheres", historia: "livro", origem: "chapeu", futebol: "bola", quiz: "trofeu" };
      const cadernoHtml = `<section class="ex-caderno" aria-labelledby="caderno-titulo">
          <h2 class="ex-h2" id="caderno-titulo">Caderno ${esc(doNome)}</h2>
          <nav class="ex-chips" aria-label="Mais do Explorar">${PILARES.explorar
            .filter(([r]) => r !== "guia" && temSecao[r] !== false)
            .map(([r, nome]) => `<a class="ex-chip" href="#/${r}">${ico(ICONE_SECAO[r] || "explorar")}${nome}</a>`).join("")}</nav>
        </section>`;
      const guiaHtml = temSecao.ia ? `<section class="ex-guia" aria-labelledby="ex-guia-titulo">
          <h2 id="ex-guia-titulo">Pergunte ao Gu<span class="ia">IA</span></h2>
          <p>Não sabe aonde ir? Ele sugere o que ver perto de você.</p>
          <p class="ex-guia-rede ${navigator.onLine ? "" : "fora"}"><span aria-hidden="true"></span>${navigator.onLine ? "Online" : "Sem internet: o resto do app segue funcionando"}</p>
          <button class="btn ex-guia-btn" data-acao="ia-atalho" data-pergunta="O que tem de interessante perto de mim agora?"><span>Abrir Gu<span class="ia">IA</span></span></button>
        </section>` : "";
      const albumHtml = `<section class="ex-album" aria-labelledby="ex-album-titulo">
          <h2 id="ex-album-titulo">${NOME_ALBUM}</h2>
          <p class="num">${fuiEm ? `${fuiEm} de ${totalLugares} lugares marcados` : `Marque onde já foi: são ${totalLugares} lugares ${esc(doNome)}.`}</p>
          <a class="ex-link" href="#/album">Abrir álbum${ico("seta")}</a>
        </section>`;

      // Longe do destino (ainda em casa, por exemplo), as distâncias aparecem, mas sem "a pé" nem "bate-volta".
      const maisPerto = posicao ? todosPertos[0] : null;
      const chegou = Boolean(maisPerto && maisPerto.km <= LONGE_DO_DESTINO_KM);
      const obrig = (x) => x.l.prioridade === "obrigatorio";
      const aPe = (x) => chegou && x.km <= A_PE_KM;
      // Capas: até 3 lugares para começar, com foto e onde a pessoa ainda não foi. Primeiro um obrigatório a pé,
      // depois os obrigatórios mais perto (ou na ordem do guia) e, faltando, qualquer um com foto.
      const comFoto = todosPertos.filter((x) => !jaFui[x.p.lugar] && fotoLugar(x.p.id));
      const capas = [];
      [comFoto.find((x) => aPe(x) && obrig(x)), ...comFoto.filter(aPe), ...comFoto.filter(obrig), ...comFoto].forEach((x) => { if (x && !capas.includes(x) && capas.length < 3) capas.push(x); });
      const naRegiao = (x) => x.km > A_PE_KM && x.km <= BATE_VOLTA_KM;
      const secoes = chegou
        ? [
            { id: "a-pe", titulo: "Dá pra ir a pé", sub: `até ${A_PE_KM} km`, itens: pertos.filter(aPe) },
            { id: "obrigatorios", titulo: "Obrigatórios na região", sub: `até ${BATE_VOLTA_KM} km`, itens: pertos.filter((x) => naRegiao(x) && obrig(x)) },
            { id: "regiao", titulo: "Também na região", sub: `até ${BATE_VOLTA_KM} km`, itens: pertos.filter((x) => naRegiao(x) && !obrig(x)) },
            // Bate-volta: obrigatórios primeiro, cada grupo do mais perto ao mais longe.
            { id: "bate-volta", titulo: "Bate-volta", sub: `mais de ${BATE_VOLTA_KM} km`, itens: [...pertos.filter((x) => x.km > BATE_VOLTA_KM && obrig(x)), ...pertos.filter((x) => x.km > BATE_VOLTA_KM && !obrig(x))] },
          ]
        : [
            { id: "obrigatorios", titulo: "Destinos imperdíveis", sub: "", itens: pertos.filter(obrig) },
            { id: "outros", titulo: "Mais lugares", sub: "", itens: pertos.filter((x) => !obrig(x)) },
          ];

      // Detalhe do cartão: cidade e o que ajuda a decidir (distância, minutos a pé ou tempo de visita). Nada escrito sobre a foto.
      const detalhe = (x) => [x.l.cidade, aPe(x) ? minutosAPe(x.km) : x.km !== null ? formatarDist(x.km) : x.l.minutos ? formatarTempo(x.l.minutos) : ""].filter(Boolean).join(" · ");
      const botaoQuero = (x, classe) => {
        const quero = queroIr.includes(x.p.lugar);
        return `<button class="${classe} ${quero ? "on" : ""}" data-acao="quero" data-lugar="${esc(x.p.lugar)}" aria-pressed="${quero}" aria-label="Quero ir: ${esc(x.p.lugar)}">${ico(quero ? "marcado" : "quero")}</button>`;
      };
      const cartao = (x) => {
        const foto = fotoLugar(x.p.id);
        const fui = jaFui[x.p.lugar];
        return `<article class="vitrine-item">
            <a class="vitrine-link" href="#/guia/${x.p.id}">
              <span class="vitrine-foto ${foto ? "" : "sem-foto"}">
                ${foto ? `<img src="${esc(foto)}" alt="" loading="lazy">` : `<span class="vitrine-pino" aria-hidden="true">${ico("alfinete")}</span>`}
              </span>
              <span class="vitrine-txt">
                <strong lang="${LANG}">${esc(x.p.lugar)}</strong>
                <small class="num">${esc(detalhe(x))}</small>
                ${fui ? `<small class="vitrine-fui">${ico("check")}Já fui</small>` : obrig(x) && chegou ? `<small class="vitrine-obrig">${ico("estrela")}Obrigatório</small>` : ""}
              </span>
            </a>
            ${fui ? "" : botaoQuero(x, "vitrine-quero")}
          </article>`;
      };
      const secaoHtml = (s) => {
        if (!s.itens.length) return "";
        const n = Math.min(s.itens.length, secoesAbertas[s.id] || POR_SECAO);
        const faltam = s.itens.length - n;
        const botao = faltam > 0
          ? `<button class="ex-link mostrar-mais" id="mais-${s.id}" data-acao="secao-mais" data-secao="${s.id}" aria-label="Mostrar mais em ${s.titulo}: faltam ${faltam}">Mostrar mais ${faltam}</button>`
          : s.itens.length > POR_SECAO ? `<button class="ex-link mostrar-mais" id="mais-${s.id}" data-acao="secao-menos" data-secao="${s.id}">Mostrar menos</button>` : "";
        return `<section class="secao-explorar" id="secao-${s.id}" aria-labelledby="secao-${s.id}-titulo">
            <div class="secao-topo"><h2 class="ex-h2" id="secao-${s.id}-titulo">${s.titulo}</h2><small class="num">${s.itens.length} ${s.itens.length === 1 ? "lugar" : "lugares"}${s.sub ? ` · ${s.sub}` : ""}</small></div>
            <div class="vitrine">${s.itens.slice(0, n).map(cartao).join("")}</div>
            ${botao}
          </section>`;
      };

      // Linha de estado só quando há algo a dizer: erro/espera do GPS ou "longe do destino".
      const estadoTexto = estadoGps || (posicao && !chegou ? `Você está a ${formatarDist(maisPerto.km)} do lugar mais perto ${doNome}. Quando chegar, aparece o que dá pra ir a pé.` : "");
      const gps = estadoTexto ? `<p class="explorar-estado" role="status">${esc(estadoTexto)}</p>` : "";
      const aqui = chegou && maisPerto.km < 0.3 && !jaFui[maisPerto.p.lugar] ? maisPerto : null;
      const capaHtml = (x, i) => {
        const olho = aqui === x ? `Você está aqui` : aPe(x) ? minutosAPe(x.km) : x.km !== null ? `a ${formatarDist(x.km)}` : x.l.cidade;
        return `<article class="ex-capa" aria-labelledby="capa-${x.p.id}">
            <img src="${esc(fotoLugar(x.p.id))}"${srcsetHd(x.p.id)} alt="" ${i ? 'loading="lazy"' : ""}>
            <div class="ex-capa-txt">
              <h2 id="capa-${x.p.id}" lang="${LANG}"><a href="#/guia/${x.p.id}">${esc(x.p.lugar)}</a></h2>
              <p class="num">${esc(olho)}</p>
            </div>
            <span class="ex-capa-seta" aria-hidden="true">${ico("seta")}</span>
          </article>`;
      };
      const capasHtml = capas.length ? `<section class="ex-capas" aria-label="Para começar">${capas.map(capaHtml).join("")}</section>` : "";

      // Revista de Bordo: uma matéria com foto, o resumo, os números do catálogo e onde fica no mapa.
      const naCapa = new Set(capas);
      const materia = comFoto.find((x) => !naCapa.has(x) && x.p.historia.length > 1) || null;
      const miniMapa = (x) => {
        const c = CONTORNOS[pais.codigo];
        if (!c) return "";
        const [k, x0, y0, e] = c.proj;
        const [px, py] = [(x.p.coords[1] * k - x0) * e, (-x.p.coords[0] - y0) * e];
        return `<svg class="ex-mini-mapa" viewBox="-12 -12 ${c.w + 24} ${c.h + 24}" aria-hidden="true" focusable="false"><path d="${c.d}"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="12"/></svg>`;
      };
      const materiaHtml = materia ? `<section class="ex-revista" aria-labelledby="revista-titulo">
          <img class="ex-revista-foto" src="${esc(fotoLugar(materia.p.id))}"${srcsetHd(materia.p.id)} alt="" loading="lazy">
          <div class="ex-revista-txt">
            <p class="ex-revista-rot">Revista de Bordo</p>
            <h2 class="ex-h2" id="revista-titulo" lang="${LANG}">${esc(materia.p.lugar)}</h2>
            <p>${esc(materia.p.resumo)}</p>
            <dl class="ex-fatos num">
              <div><dt>Catálogo</dt><dd>${totalObrig} obrigatórios · ${totalLugares} lugares</dd></div>
              <div><dt>Roteiro</dt><dd>${plural(filtros.length - 1, semTraducao ? "região" : "cidade", semTraducao ? "regiões" : "cidades")} com história</dd></div>
            </dl>
            <div class="ex-revista-pe">
              <a class="btn btn-principal" href="#/guia/${materia.p.id}">Abrir história${ico("seta")}</a>
              <span class="ex-revista-onde">${miniMapa(materia)}<span>${esc(materia.l.cidade)}</span></span>
            </div>
          </div>
        </section>` : "";

      const listaSecoes = secoes.map(secaoHtml).filter(Boolean);
      const vazio = `<p class="vazio">Nenhum lugar nesta ${nomeFiltro}.</p>`;
      const [primeira, ...outras] = listaSecoes;
      return `${topoTela}
        ${gps}
        ${aqui ? `<p class="ponto-perto"><span>Está agora em <strong lang="${LANG}">${esc(aqui.p.lugar)}</strong>?</span> <button class="btn" data-acao="fui" data-lugar="${esc(aqui.p.lugar)}">Marcar como visitado</button></p>` : ""}
        ${capasHtml}
        ${abasCidade}
        ${primeira || vazio}
        ${materiaHtml}
        ${outras.join("")}
        ${cadernoHtml}
        <div class="ex-par">${guiaHtml}${albumHtml}</div>`;
    },
    inicio() {
      // Abre direto na ferramenta (P07-C), na situação vista por último nesta sessão ou na primeira.
      return falarTela(pais.situacoes.find((x) => x.id === ultimaSituacao) || pais.situacoes[0]);
    },
    situacao(id) {
      const s = pais.situacoes.find((x) => x.id === id);
      if (!s) return telas.inicio();
      ultimaSituacao = s.id;
      return falarTela(s);
    },
    conversas(id) {
      const c = (pais.conversas || []).find((x) => x.id === id);
      // P07-C: o índice vira cartões com o ícone de traço; a conversa aberta usa a lista do Falar, em blocos por etapa.
      if (!c) {
        return `<div class="falar fl-conversas-tela">
          <h1 class="fl-h">Conversas prontas</h1>
          <p class="fl-sub">O que dizer e o que vão te responder, na ordem em que acontece.</p>
          <div class="fl-conversas">${(pais.conversas || []).map((x) => `
            <a class="fl-tema fl-conversa" href="#/conversas/${esc(x.id)}">${iconeTema(x.id, x.icone, "fl-tema-ico")}<span>${esc(x.titulo)}</span><span class="fl-qtd">${plural(x.passos.length, "etapa", "etapas")}</span></a>`).join("")}
          </div>
        </div>`;
      }
      const frases = [];
      c.passos.forEach((p) => p.es.forEach((es) => { const f = todas.find((x) => x.es === es); if (f) frases.push({ ...f, passo: p.titulo }); }));
      return falarTela({ id: c.id, titulo: c.titulo, frases }, {
        temas: (pais.conversas || []).map((x) => ({ id: x.id, href: `#/conversas/${x.id}`, titulo: x.titulo, qtd: x.passos.length, icone: x.icone })),
        rotuloTemas: "Conversas",
        voltar: `<a class="voltar fl-voltar" href="#/conversas">${ico("voltar")}Conversas</a>`,
      });
    },
    preparar() {
      return `${cabecaV2({ titulo: "Preparar a viagem", sub: "O que resolver antes de sair e como se comportar por lá." })}
        ${conversorHtml()}
        <h2>Checklist</h2>
        <div class="tabela">${(pais.checklist || []).map((c) => `
          <label class="item check">
            <input type="checkbox" data-check="${esc(c.id)}" ${marcados.includes(c.id) ? "checked" : ""}>
            <span><strong>${esc(c.texto)}</strong>${c.nota ? `<small class="suave">${esc(c.nota)}</small>` : ""}</span>
          </label>`).join("")}
        </div>
        <h2>Etiqueta</h2>
        <div class="tabela">${(pais.etiqueta || []).map((e) => `
          <div class="item">
            <h3>${esc(e.titulo)}</h3>
            <p class="suave">${esc(e.texto)}</p>
          </div>`).join("")}
        </div>`;
    },
    lugares() {
      return `${cabecaV2({ titulo: "Lugares", sub: semTraducao ? "Dicas para cada lugar." : "Dicas e frases para cada ponto turístico.", ...comFoto(fotoDeDestaque((pais.lugares[1] || pais.lugares[0]).cidade)) })}
        ${pais.lugares.map((c) => `
          <h2>${esc(c.cidade)}</h2>
          ${c.itens.map((l) => {
            // Com foto: selo de obrigatório, distância e Quero ir / Já fui sobre a foto. Sem foto, os botões ficam embaixo.
            const g = pontos().find((p) => p.lugar === l.nome && fotoLugar(p.id)) || pontos().find((p) => p.lugar === l.nome);
            const foto = g && fotoLugar(g.id);
            const obrig = l.prioridade === "obrigatorio";
            const quero = queroIr.includes(l.nome);
            const fui = jaFui[l.nome];
            const km = posicao && g ? distanciaKm(posicao, g.coords) : null;
            return `
            <section class="item lugar">
              ${foto ? `<div class="lugar-capa">
                  <img class="lugar-foto" src="${esc(foto)}" alt="${esc(l.nome)}" loading="lazy">
                  ${obrig ? `<span class="selo-foto">${ico("estrela")}Obrigatório</span>` : ""}
                  ${km !== null ? `<span class="dist-foto">${formatarDist(km)}</span>` : ""}
                  <div class="lugar-capa-acoes">
                    ${fui ? "" : `<button class="btn btn-foto ${quero ? "on" : ""}" data-acao="quero" data-lugar="${esc(l.nome)}" aria-pressed="${quero}">${ico(quero ? "marcado" : "quero")}Quero ir</button>`}
                    <button class="btn btn-foto ${fui ? "on-verde" : ""}" data-acao="fui" data-lugar="${esc(l.nome)}" aria-pressed="${Boolean(fui)}">${ico(fui ? "check" : "marcado")}Já fui</button>
                  </div>
                </div>` : ""}
              <div class="lugar-topo">${foto ? "" : `<span class="lugar-ico" aria-hidden="true">${ico("alfinete")}</span>`}<h3 lang="${LANG}">${esc(l.nome)}</h3></div>
              ${!foto && obrig ? `<p class="lugar-obrig">${ico("estrela")}Obrigatório</p>` : ""}
              <p class="suave">${esc(l.dica)}</p>
              ${pontos().filter((p) => p.lugar === l.nome).map((p) => `<a class="voltar" href="#/guia/${p.id}">Conhecer a história${ico("seta")}</a>`).join("")}
              ${foto ? "" : botoesLugar(l.nome)}
              ${lista(l.frases)}
            </section>`;
          }).join("")}`).join("")}
        <h2>Comidas típicas</h2>
        <div class="tabela">${pais.comidas.filter((c) => !filtroCidade || !c.regioes || c.regioes.includes(filtroCidade)).map((c) => `
          <div class="item">
            <h3 lang="${LANG}">${esc(c.nome)}</h3>
            <p class="suave">${esc(c.desc)}</p>
            ${lista([{ es: c.pedir, pt: "Como pedir", pr: "" }])}
          </div>`).join("")}
        </div>`;
    },
    // P07-C: Gírias e Ditados na mesma lista do Falar (linha que abre, Ouvir ao lado, painel no PC).
    girias() {
      return falarTela({ id: "girias", titulo: `Gírias ${doNome}`, frases: pais.girias.map(giriaFrase) }, { temas: [] });
    },
    ditados() {
      return falarTela({ id: "ditados", titulo: "Ditados e expressões", frases: pais.ditados.map(ditadoFrase) }, { temas: [], depois: falsosAmigos() });
    },
    dicas() {
      return `${cabecaV2({ titulo: semTraducao ? "Jeito de falar" : "Pronúncia sem sufoco", sub: semTraducao ? "Curiosidades do sotaque e do jeito de falar daqui." : "As regras que mais fazem diferença para quem fala português. A sílaba em MAIÚSCULA é a forte." })}
        ${pais.intro ? `<p class="lead">${esc(pais.intro)}</p>` : ""}
        <div class="tabela">${pais.pronuncia.map((p) => `
          <div class="item">
            <h2>${esc(p.regra)}</h2>
            <p class="pron-ex" lang="${LANG}">${esc(p.ex).replace(/\s*→\s*/g, `<span class="pron-seta"><span class="sr">soa como</span>${ico("seta")}</span>`)}</p>
            ${p.dica ? `<p class="suave frase-dica-icone">${ico("dica")}<span>${esc(p.dica)}</span></p>` : ""}
          </div>`).join("")}
        </div>`;
    },
    roteiro() {
      // Dois modos: "Automático" (o app escolhe nas cidades marcadas, sem os lugares onde a pessoa já foi)
      // e "Do meu jeito" (só os lugares marcados com Quero ir, em qualquer cidade).
      const meu = modoMeu();
      const meuVazio = roteiro.modo === "meu" && !meu;
      // Lugar marcado com "Cheguei" neste roteiro continua nele, como feito; os outros onde já foi ficam de fora.
      const chegou = new Set(roteiro.feitos || []);
      const fui = new Set(Object.keys(jaFui).filter((n) => !chegou.has(n)));
      const meus = new Set(queroIr.filter((n) => lugarPorNome(n)));
      const cidades = pais.cidades.filter((c) => roteiro.cidades.includes(c));
      const daqui = (n) => { const x = lugarPorNome(n); return x && cidades.includes(x.cidade); };
      const tirados = (roteiro.tirados || []).filter(daqui);
      const trocas = (roteiro.trocas || []).filter((x) => daqui(x.para));
      // Estrada: no automático, no máximo 25% do tempo; no "Do meu jeito", o limite que a pessoa escolher.
      const limite = meu ? (roteiro.limite === undefined ? 0.25 : roteiro.limite) : 0.25;
      const opcoesAuto = {
        sem: new Set([...fui, ...tirados, ...trocas.map((x) => x.de)]), forcar: new Set(trocas.map((x) => x.para)), limiteEstrada: limite,
      };
      const r = meu
        ? (meus.size ? montarRoteiro(pais.cidades, roteiro.dias, { so: meus, limiteEstrada: limite, podeTirarObrig: true, chegada: roteiro.chegada }) : null)
        : (cidades.length ? montarRoteiro(cidades, roteiro.dias, { ...opcoesAuto, chegada: roteiro.chegada }) : null);
      const visitados = meu ? 0 : pais.lugares.filter((c) => cidades.includes(c.cidade)).reduce((s, c) => s + c.itens.filter((l) => fui.has(l.nome)).length, 0);
      const naoCouberam = meu && r ? [...r.faltam, ...r.sobras] : [];
      let diasPrecisos = roteiro.dias;
      if (naoCouberam.length) {
        do diasPrecisos++;
        while (diasPrecisos < DIAS_MAX && (() => { const t = montarRoteiro(pais.cidades, diasPrecisos, { so: meus, limiteEstrada: limite, podeTirarObrig: true }); return t.faltam.length + t.sobras.length - t.longe.length; })());
      }
      // No automático, obrigatório que ficou de fora por falta de tempo (o que sai pela estrada tem aviso próprio).
      const semTempo = !meu && r ? r.faltam.filter((x) => !r.longe.includes(x)) : [];
      const aviso = semTempo.length ? diasParaIncluir(cidades, roteiro.dias, opcoesAuto, semTempo) : null;
      const nomesDe = (lista) => lista.map((x) => esc(x.l.nome)).join(", ");
      const nuncaEntram = aviso ? semTempo.filter((x) => aviso.nunca.includes(x.l)) : [];
      const entramComDias = semTempo.filter((x) => !nuncaEntram.includes(x));
      const comoIncluir = !aviso ? ""
        : !entramComDias.length
          ? (aviso.pelaEstrada ? "Mais dias não resolvem: a estrada até lá passaria do limite. Para incluir, use o Do meu jeito e escolha um limite maior." : `Nem com ${DIAS_MAX} dias cabe tudo.`)
          : !aviso.dias ? `Nem com ${DIAS_MAX} dias cabe tudo.`
            : !nuncaEntram.length ? `Para ver tudo, são uns ${aviso.dias} dias.`
              : `Com uns ${aviso.dias} dias, ${entramComDias.length === 1 ? "entra" : "entram"} ${nomesDe(entramComDias)}. ${nomesDe(nuncaEntram)}, nem com mais dias${aviso.pelaEstrada ? ": a estrada até lá passaria do limite" : ""}.`;
      const nome = semTraducao ? "regiões" : "cidades";
      // P11-A: antes da primeira parada, a estrada em traço e um começo pronto com as 2 primeiras cidades.
      const roteiroVazio = () => {
        const inicio = pais.cidades.slice(0, 2);
        const obrig = pais.lugares.filter((c) => inicio.includes(c.cidade)).flatMap((c) => c.itens).filter((l) => l.prioridade === "obrigatorio").length;
        const lista = inicio.map(esc).join(" e ");
        return `<div class="estado-vazio" id="roteiro-vazio">${arteVazio("roteiro")}
            <h2>A estrada te espera</h2>
            <p>Escolha acima por onde começar ou comece por ${lista}${obrig ? `: ${obrig === 1 ? "1 lugar" : `${obrig} lugares`} que ninguém deveria perder` : ""}.</p>
            <div class="vazio-acoes"><button class="btn-cta" data-acao="roteiro-comecar" aria-label="Montar meu primeiro roteiro por ${lista}">Montar meu primeiro roteiro</button></div>
          </div>`;
      };
      // Para o jantar, uma comida da região (ou do país), sem repetir entre as noites.
      const comidas = (cidade) => pais.comidas.filter((c) => !c.regioes || c.regioes.includes(cidade));
      let jantares = 0;
      // Plano B nunca é um lugar que já está no roteiro. Se a alternativa do dado já está, vale o lugar mais perto,
      // da mesma cidade e do mesmo turno, que ficou de fora, de preferência um que ainda não foi plano B de outro.
      const noPlano = new Set(r ? [...r.escolhidos].map((x) => x.l.nome) : []);
      const jaPlanoB = new Set();
      const escolherPlanoB = (l) => {
        if (l.alternativa && !noPlano.has(l.alternativa) && lugarPorNome(l.alternativa)) return lugarPorNome(l.alternativa);
        const grupo = pais.lugares.find((c) => c.itens.includes(l));
        if (!grupo) return null;
        const aqui = coordsDoLugar(l);
        const livres = grupo.itens.filter((o) => o !== l && !noPlano.has(o.nome) && (o.turno === "noite") === (l.turno === "noite"));
        const dist = (o) => { const c = coordsDoLugar(o); return aqui && c ? distanciaKm(aqui, c) : 9999; };
        const melhor = livres.sort((a, b) => jaPlanoB.has(a.nome) - jaPlanoB.has(b.nome) || dist(a) - dist(b))[0];
        return melhor ? { l: melhor, cidade: grupo.cidade } : null;
      };
      const planoB = (l) => {
        const alt = escolherPlanoB(l);
        if (!alt) return "";
        jaPlanoB.add(alt.l.nome);
        const g = pontos().find((p) => p.lugar === alt.l.nome);
        return `<p class="roteiro-b">${ico("trocar")}<span>Plano B: ${g ? `<a href="#/guia/${g.id}">${esc(alt.l.nome)}</a>` : esc(alt.l.nome)}${alt.l.minutos ? ` · ${formatarTempo(alt.l.minutos)}` : ""}</span></p>`;
      };
      const trocados = new Set(trocas.map((x) => x.para));
      const opcoesTroca = (x) => {
        const grupo = pais.lugares.find((c) => c.itens.includes(x.l));
        if (!grupo) return [];
        const aqui = coordsDoLugar(x.l);
        const dist = (o) => { const c = coordsDoLugar(o); return aqui && c ? distanciaKm(aqui, c) : null; };
        return grupo.itens
          .filter((o) => o !== x.l && !noPlano.has(o.nome) && !fui.has(o.nome) && !tirados.includes(o.nome)
            && (o.turno === "noite") === x.noite && (o.minutos || MIN_PADRAO) <= x.min + 60)
          .map((o) => ({ o, km: dist(o) }))
          .sort((a, b) => (a.km === null) - (b.km === null) || a.km - b.km)
          .slice(0, 6);
      };
      const trocar = (x) => {
        // Só para o que está no roteiro: nos que ficaram de fora não há o que trocar.
        const ops = noPlano.has(x.l.nome) ? opcoesTroca(x) : [];
        if (!ops.length) return "";
        return `<details class="roteiro-trocar" data-chave="t:${esc(x.l.nome)}" ${aberto(`t:${x.l.nome}`)}>
          <summary>${ico("trocar")}Trocar por outro lugar</summary>
          <p class="suave">Só o que cabe no tempo deste, ou passa no máximo 1h.</p>
          <ul class="roteiro-opcoes">${ops.map(({ o, km }) => {
            const dif = (o.minutos || MIN_PADRAO) - x.min;
            return `<li><button class="roteiro-opcao" data-acao="roteiro-trocar" data-de="${esc(x.l.nome)}" data-para="${esc(o.nome)}">
              <span><span aria-hidden="true">${o.icone}</span> <span lang="${LANG}">${esc(o.nome)}</span></span>
              <small>${formatarTempo(o.minutos || MIN_PADRAO)}${dif > 0 ? ` · ${formatarTempo(dif)} a mais` : dif < 0 ? ` · ${formatarTempo(-dif)} a menos` : ""}${km !== null ? ` · ${formatarDist(km)}` : ""}</small>
            </button></li>`;
          }).join("")}</ul>
        </details>`;
      };
      // P04-A · Linha do tempo. Cada dia em sequência (manhã, tarde e noite), com o número da parada, a distância da
      // anterior e um destaque com foto. No PC (≥ 960 px), uma lateral guarda os dias, o resumo e Meus roteiros; a partir
      // de 1280 px, a régua de dias fica à direita e acompanha a leitura. Tempos e estradas continuam estimativas.
      const largo = MQ_PAINEL.matches;
      const fichaDe = (l) => pontos().find((p) => p.lugar === l.nome);
      const fotoDoLugar = (l) => { const g = fichaDe(l); return g ? fotoLugar(g.id) : null; };
      const tempoDe = (min) => (min > DIA_INTEIRO ? "dia inteiro" : formatarTempo(min));
      // Dias prontos para desenhar: paradas numeradas, distância da anterior, estrada do dia e o jantar das noites vazias.
      const diasR = r ? r.agenda.map((dia, i) => {
        const onde = [...new Set(dia.flatMap((tu) => tu.itens.map((y) => y.cidade || (y.ate && y.ate.cidade) || (y.estradaSegue && y.estradaSegue.cidade) || (y.continua && y.continua.cidade))).filter(Boolean))];
        let anterior = null;
        let depoisDeEstrada = false;
        let n = 0;
        let minEstrada = 0;
        const paradas = [];
        const turnos = dia.map((tu, j) => {
          const itens = tu.itens.map((y) => {
            if (y.estrada) { minEstrada += y.estrada.min; anterior = null; depoisDeEstrada = true; return { tipo: "estrada", y }; }
            if (y.estradaSegue) { anterior = null; depoisDeEstrada = true; return { tipo: "estradaSegue", y }; }
            if (y.continua || !y.l) return { tipo: "continua", y };
            const c = coordsDoLugar(y.l);
            const p = { tipo: "lugar", y, n: ++n, km: anterior && c ? distanciaKm(anterior, c) : undefined, turno: tu.id, aposEstrada: depoisDeEstrada && paradas.length > 0 };
            anterior = c || null;
            depoisDeEstrada = false;
            paradas.push(p);
            return p;
          });
          let extra = null;
          if (!itens.length && tu.id === "noite" && onde.length) {
            const lista = comidas(onde[onde.length - 1]);
            extra = { tipo: "jantar", comida: lista.length ? lista[jantares++ % lista.length] : null };
          } else if (!itens.length) extra = { tipo: "livre" };
          return { id: tu.id, rotulo: TURNOS[j][1], itens, extra };
        });
        return { i, data: dia.data || null, onde, turnos, paradas, minEstrada, vazio: !onde.length && dia.every((tu) => !tu.itens.length) };
      }).filter((d) => !d.vazio) : [];
      // Trilha do dia, recolhida: as paradas desenhadas pelas coordenadas do guia (sem mapa externo, funciona offline).
      // Trechos depois de estrada ficam tracejados; o número de cada ponto é o mesmo da parada na linha do tempo.
      const trilhaDoDia = (dia) => {
        const ps = dia.paradas.map((p) => ({ p, c: coordsDoLugar(p.y.l) })).filter((x) => x.c);
        if (ps.length < 2) return "";
        const L = 340, A = 160, M = 20;
        const lats = ps.map((x) => x.c[0]);
        const lons = ps.map((x) => x.c[1]);
        const k = Math.cos((Math.min(...lats) * Math.PI) / 180);
        const larg = (Math.max(...lons) - Math.min(...lons)) * k;
        const alt = Math.max(...lats) - Math.min(...lats);
        const escala = Math.min((L - 2 * M) / (larg || 1e-6), (A - 2 * M) / (alt || 1e-6));
        const x0 = (L - larg * escala) / 2;
        const y0 = (A - alt * escala) / 2;
        const pts = ps.map(({ c: [la, lo] }) => [x0 + (lo - Math.min(...lons)) * k * escala, y0 + (Math.max(...lats) - la) * escala].map((v) => v.toFixed(1)));
        const linhas = pts.slice(1).map((q, i) => `<path class="trilha-linha ${ps[i + 1].p.aposEstrada ? "estrada" : ""}" d="M${pts[i][0]} ${pts[i][1]}L${q[0]} ${q[1]}"/>`).join("");
        const pinos = pts.map((q, i) => {
          const p = ps[i].p;
          return `<g class="trilha-ponto turno-${p.turno} ${p.y.l.prioridade === "obrigatorio" ? "obrig" : ""}"><circle cx="${q[0]}" cy="${q[1]}" r="11"/><text x="${q[0]}" y="${q[1]}">${p.n}</text></g>`;
        }).join("");
        const nomes = ps.map((x) => `${x.p.n}. ${x.p.y.l.nome}`).join(", ");
        return `<details class="rt-recolhido rt-trilha" data-chave="trilha:${dia.i}" ${aberto(`trilha:${dia.i}`)}>
            <summary>${ico("baixo")}Caminho do dia</summary>
            <figure class="trilha">
              <svg viewBox="0 0 ${L} ${A}" role="img" aria-label="Caminho do Dia ${dia.i + 1}: ${esc(nomes)}">${linhas}${pinos}</svg>
              <figcaption class="trilha-legenda"><span class="t-manha">Manhã</span><span class="t-tarde">Tarde</span><span class="t-noite">Noite</span><span class="t-obrig">Obrigatório</span><span class="t-estrada">Estrada</span></figcaption>
            </figure>
          </details>`;
      };
      // Aviso de dia da semana (#158). Sem data: "Encaixe este num domingo.". Com data: se caiu no dia certo ou não.
      const avisoDia = (y) => {
        const base = diaCerto(y.l.dica);
        if (!base || !r || !r.agenda.length || !r.agenda[0].data) return base;
        const falta = (r.semDia || []).find((z) => z.x === y);
        const nome = NOMES_DIA[diaDaSemanaDe(y.l.dica)];
        if (!falta) return `Dia certo: cai ${nome === "domingo" || nome === "sábado" ? "num" : "numa"} ${nome}.`;
        const b = y.l.alternativa ? ` Plano B: ${y.l.alternativa}.` : "";
        const masc = nome === "domingo" || nome === "sábado";
        return falta.motivo === "sem-dia" ? `Sua viagem não pega ${nome}.${b}` : `${masc ? "O" : "A"} ${nome} da viagem cai em outra ${semTraducao ? "região" : "cidade"}.${b}`;
      };
      const parada = (x, dia) => {
        const l = x.y.l;
        const id = `rtp-${dia.i}-${x.n}`;
        const open = abertos.has(`l:${l.nome}`);
        const foto = fotoDoLugar(l);
        const g = fichaDe(l);
        const obrig = l.prioridade === "obrigatorio";
        const certo = avisoDia(x.y);
        const feita = Boolean(jaFui[l.nome]);
        return `<li class="rt-parada ${obrig ? "obrig" : ""} ${feita ? "feita" : ""}">
            <span class="rt-num" aria-hidden="true">${feita ? ico("check") : x.n}</span>
            <button type="button" class="rt-abre" id="${id}" data-acao="rt-parada" data-lugar="${esc(l.nome)}" aria-expanded="${open}" aria-controls="${id}-mais">
              <span class="rt-foto">${foto ? `<img src="${esc(foto)}" alt="" loading="lazy">` : ico("alfinete")}</span>
              <span class="rt-texto">
                <span class="rt-nome"><span class="sr">Parada ${x.n}${feita ? ", já fui" : ""}: </span><span lang="${LANG}">${esc(l.nome)}</span>${trocados.has(l.nome) ? `<span class="rt-troca">, sua troca</span>` : ""}</span>
                <span class="rt-meta"><span>${tempoDe(x.y.min)}</span>${x.km !== undefined ? `<span>${x.km < 0.05 ? "ao lado da anterior" : `${formatarDist(x.km)} da anterior`}</span>` : ""}${obrig ? `<span class="rt-estrela">${ico("estrela")}Obrigatório</span>` : ""}</span>
                ${certo ? `<span class="rt-dia-certo">${ico("calendario")}${certo}</span>` : ""}
              </span>
              ${ico("baixo")}
            </button>
            <div class="rt-mais" id="${id}-mais" ${open ? "" : "hidden"}>
              <p class="rt-dica">${esc(l.dica)}</p>
              ${planoB(l)}
              ${trocar(x.y)}
              ${botoesLugar(l.nome)}
              <div class="rt-acoes">${g ? `<a class="btn" href="#/guia/${g.id}">${ico("livro")}Ver ficha</a>` : ""}<button type="button" class="btn" data-acao="roteiro-tirar" data-lugar="${esc(l.nome)}">${ico("tirar")}Tirar do roteiro</button></div>
            </div>
          </li>`;
      };
      const item = (it, dia) => {
        const y = it.y;
        if (it.tipo === "lugar") return parada(it, dia);
        if (it.tipo === "continua") return y.continua ? `<li class="rt-trecho">${ico("relogio")}<span>Continua: <strong lang="${LANG}">${esc(y.continua.l.nome)}</strong></span></li>` : "";
        if (it.tipo === "estradaSegue") return `<li class="rt-trecho rt-estrada">${ico("carro")}<span>Estrada até <strong lang="${LANG}">${esc(y.estradaSegue.l.nome)}</strong>, continua</span></li>`;
        return `<li class="rt-trecho rt-estrada">${ico("carro")}<span><strong>${formatarTempo(y.estrada.min)} de estrada</strong> até <span lang="${LANG}">${esc(y.ate.l.nome)}</span>, cerca de ${y.estrada.km} km</span></li>`;
      };
      const extra = (ex) => (!ex ? "" : ex.tipo === "jantar"
        ? `<li class="rt-trecho">${ico("talheres")}<span><strong>Jantar${ex.comida ? `: <span lang="${LANG}">${esc(ex.comida.nome)}</span>` : ""}</strong></span></li>`
        : `<li class="rt-trecho">${ico("relogio")}<span><strong>Tempo livre</strong></span></li>`);
      // Destaque de cada dia (P04, opção B "Em viagem"): a próxima parada que falta, com "Cheguei" para marcar Já fui.
      // Com o dia todo feito, o cartão vira "Dia completo" e leva ao dia seguinte.
      const estradaAntes = (dia, x) => {
        for (const tu of dia.turnos) for (const it of tu.itens) if (it.tipo === "estrada" && it.y.ate && it.y.ate.l.nome === x.y.l.nome) return it.y.estrada;
        return null;
      };
      const destaque = (dia) => {
        const ps = dia.paradas;
        if (!ps.length) return "";
        const prox = ps.find((q) => !jaFui[q.y.l.nome]);
        const feitas = ps.filter((q) => jaFui[q.y.l.nome]).length;
        const barra = `<div class="rt-segmentos" aria-hidden="true">${ps.map((q) => `<i class="${jaFui[q.y.l.nome] ? "feito" : q === prox ? "agora" : ""}"></i>`).join("")}</div>`;
        if (!prox) {
          const seguinte = diasR.find((d) => d.i === dia.i + 1);
          // P11 · Fim do dia: o que foi feito, onde, e por onde o dia seguinte começa.
          const ondeDia = dia.onde.length > 1 ? `${dia.onde.slice(0, -1).join(", ")} e ${dia.onde[dia.onde.length - 1]}` : dia.onde[0] || "";
          const amanha = seguinte && seguinte.paradas[0] ? `Amanhã começa em <span lang="${LANG}">${esc(seguinte.paradas[0].y.l.nome)}</span>.` : "Era o último dia do roteiro.";
          return `<div class="rt-dia-feito">${barra}<h3>Dia ${dia.i + 1} completo</h3><p>${plural(ps.length, "parada", "paradas")}${ondeDia ? ` em ${esc(ondeDia)}` : ""}. ${amanha}</p><p class="suave">${feitas === 1 ? "1 lugar foi" : `${feitas} lugares foram`} para ${NOME_ALBUM}.</p>${seguinte ? `<button type="button" class="btn-sec" data-acao="rt-ir-dia" data-dia="${seguinte.i}">Ir para o Dia ${seguinte.i + 1}${ico("seta")}</button>` : ""}</div>`;
        }
        const l = prox.y.l;
        const f = fotoDoLugar(l);
        const certo = avisoDia(prox.y);
        const rot = TURNOS.find((t) => t[0] === prox.turno);
        const antes = estradaAntes(dia, prox);
        return `<article class="rt-destaque" aria-labelledby="rt-dest-${dia.i}">
            <div class="rt-destaque-foto">${f ? `<img src="${esc(f)}" alt="" loading="lazy">` : ico("alfinete")}</div>
            <div class="rt-destaque-corpo">
              ${barra}
              <p class="rt-quando">${ico(prox.turno)}Próxima parada · ${rot ? rot[1] : ""} · ${prox.n} de ${ps.length}</p>
              <h3 id="rt-dest-${dia.i}" lang="${LANG}">${esc(l.nome)}</h3>
              <p class="rt-meta-dest">${tempoDe(prox.y.min)}${l.prioridade === "obrigatorio" ? ` · <span class="rt-estrela">${ico("estrela")}Obrigatório</span>` : ""}</p>
              ${antes ? `<p class="rt-antes">${ico("carro")}<span>Antes: ${formatarTempo(antes.min)} de estrada, cerca de ${antes.km} km.</span></p>` : ""}
              <p class="rt-dica">${esc(l.dica)}</p>
              ${certo ? `<p class="rt-dia-certo">${ico("calendario")}${certo}</p>` : ""}
              <button type="button" class="btn-capa rt-cheguei" data-acao="rt-cheguei" data-lugar="${esc(l.nome)}" data-dia="${dia.i}">${ico("check")}Cheguei: marcar Já fui</button>
            </div>
          </article>`;
      };
      const diaHtml = (dia) => `<section class="rt-dia" id="rt-dia-${dia.i}" aria-labelledby="rt-dia-${dia.i}-t">
          <div class="rt-dia-titulo"><h2 id="rt-dia-${dia.i}-t" tabindex="-1">Dia ${dia.i + 1}${dia.data ? ` · ${rotuloData(dia.data)}` : ""}</h2><span>${dia.onde.map(esc).join(" → ")}${dia.paradas.length ? ` · ${plural(dia.paradas.length, "parada", "paradas")}` : ""}${dia.minEstrada ? ` · ${formatarTempo(dia.minEstrada)} de estrada` : ""}</span></div>
          ${destaque(dia)}
          ${dia.turnos.map((tu) => `<div class="rt-turno"><h3>${ico(tu.id)}${tu.rotulo}</h3><ol class="rt-linha">${tu.itens.map((it) => item(it, dia)).join("")}${extra(tu.extra)}</ol></div>`).join("")}
          ${trilhaDoDia(dia)}
        </section>`;
      const diasNav = diasR.length > 1 ? `<nav class="rt-dias-nav" aria-label="Dias do roteiro"><ul>${diasR.map((dia, k) => `<li><button type="button" class="rt-dia-chip" data-acao="rt-ir-dia" data-dia="${dia.i}" ${k === 0 ? 'aria-current="true"' : ""}>
          <strong>Dia ${dia.i + 1}${dia.data ? ` · ${rotuloData(dia.data)}` : ""}${dia.paradas.some((x) => diaCerto(x.y.l.dica)) ? `${ico("calendario")}<span class="sr">, tem lugar que só abre em certo dia</span>` : ""}</strong><span>${esc(dia.onde[dia.onde.length - 1] || "")}</span>
        </button></li>`).join("")}</ul></nav>` : "";
      // Escolhas sempre à vista e discretas: o modo em abas de texto, os dias num passo e uma faixa com as cidades
      // (ou o limite de estrada). No PC, o passo de dias vai grande para a lateral.
      const diasTxt = `${roteiro.dias} ${roteiro.dias === 1 ? "dia" : "dias"}`;
      const passo = (grande) => `<div class="rt-passo ${grande ? "grande" : ""}" role="group" aria-label="Dias de viagem">
          <button type="button" data-acao="roteiro-dias" data-delta="-1" aria-label="Menos um dia" ${roteiro.dias <= 1 ? "disabled" : ""}>${ico("menos")}</button>
          <output aria-live="polite">${grande ? `<strong>${roteiro.dias}</strong> <span>${roteiro.dias === 1 ? "dia" : "dias"}</span>` : diasTxt}</output>
          <button type="button" data-acao="roteiro-dias" data-delta="1" aria-label="Mais um dia" ${roteiro.dias >= DIAS_MAX ? "disabled" : ""}>${ico("soma")}</button>
        </div>`;
      const outras = pais.cidades.filter((c) => !cidades.includes(c));
      const menuAberto = !meu && outras.length > 0 && (rtMenuCidades || !cidades.length);
      const umaCidade = semTraducao ? "Região" : "Cidade";
      const faixa = meu
        ? `<span class="rt-faixa-rot" id="rt-rot-limite">Estrada até</span><span class="rt-chips" role="group" aria-labelledby="rt-rot-limite">${[[0.15, "15%"], [0.25, "25%"], [0.4, "40%"], [null, "Sem limite"]].map(([v, rot]) => `<button type="button" class="rt-chip" data-acao="roteiro-limite" data-limite="${v === null ? "" : v}" aria-pressed="${limite === v}">${limite === v ? ico("check") : ""}${rot}</button>`).join("")}</span>`
        : `<span class="rt-chips" role="group" aria-label="${semTraducao ? "Regiões escolhidas" : "Cidades escolhidas"}">${cidades.map((c) => `<button type="button" class="rt-chip ativo" data-acao="roteiro-cidade" data-cidade="${esc(c)}" aria-label="Tirar ${esc(c)}">${esc(c)}${ico("tirar")}</button>`).join("")}</span>${outras.length ? `<button type="button" class="rt-chip rt-chip-mais" data-acao="rt-mais-cidade" aria-expanded="${menuAberto}" ${menuAberto ? 'aria-controls="rt-menu-cidades"' : ""}>${ico("soma")}${umaCidade}</button>` : ""}`;
      const menu = menuAberto ? `<div class="rt-menu-cidades" id="rt-menu-cidades" role="group" aria-label="${semTraducao ? "Somar região" : "Somar cidade"}">${outras.map((c) => `<button type="button" class="rt-chip" data-acao="roteiro-cidade" data-cidade="${esc(c)}">${ico("soma")}${esc(c)}</button>`).join("")}</div>` : "";
      const controles = `<div class="rt-controles">
          <div class="rt-linha-modos">
            <div class="rt-modos" role="group" aria-label="Como montar o roteiro">
              <button type="button" class="rt-modo" data-acao="roteiro-modo" data-modo="auto" aria-pressed="${roteiro.modo !== "meu"}">Automático</button>
              <button type="button" class="rt-modo" data-acao="roteiro-modo" data-modo="meu" aria-pressed="${roteiro.modo === "meu"}">Do meu jeito${meus.size ? ` · ${meus.size}` : ""}</button>
            </div>
            ${largo ? "" : passo(false)}
          </div>
          <div class="rt-faixa">${faixa}</div>
          ${menu}
          <div class="rt-chegada" role="group" aria-labelledby="rt-chegada-rot">
            <span class="rt-faixa-rot" id="rt-chegada-rot">Quando você chega?</span>
            <button type="button" class="rt-chip" data-acao="rt-sem-data" aria-pressed="${!lerChegada(roteiro.chegada)}">Ainda não sei</button>
            <label class="rt-data"><span class="sr">Data de chegada</span><input id="rt-chegada" type="date" value="${lerChegada(roteiro.chegada) ? esc(roteiro.chegada) : ""}"></label>
          </div>
          ${meuVazio ? `<p class="rt-nota">Nenhum lugar marcado com Quero ir. Enquanto isso, vale o automático. Marque em <a href="#/guia">Explorar</a>.</p>` : ""}
        </div>`;
      // Resumo no estilo Revista de Bordo: 4 números. O cálculo da estrada fica numa nota no fim da lista.
      let resumo = "";
      if (r) {
        const visita = [...r.escolhidos].reduce((s, x) => s + x.min, 0);
        const pct = Math.round(r.estrada.fracao * 100);
        const lim = limite === null ? null : Math.round(limite * 100);
        const jant = diasR.reduce((s, d) => s + d.turnos.filter((tu) => tu.extra && tu.extra.tipo === "jantar").length, 0);
        const passou = lim !== null && pct > lim;
        resumo = `<dl class="rt-resumo" aria-label="Resumo do roteiro">
            <div><dt>${r.escolhidos.size === 1 ? "parada" : "paradas"}</dt><dd>${r.escolhidos.size}${meu && r.escolhidos.size < meus.size ? `/${meus.size}` : ""}</dd></div>
            <div><dt>de visita</dt><dd>${formatarTempo(visita)}</dd></div>
            <div><dt>${jant === 1 ? "jantar" : "jantares"}</dt><dd>${jant}</dd></div>
            <div><dt>estrada</dt><dd class="${passou ? "passou" : ""}">${pct}%<span class="sr">${lim !== null ? `, limite de ${lim}%${passou ? ", passou do limite" : ""}` : ", sem limite"}</span></dd></div>
          </dl>`;
      }
      const salvos = roteiro.salvos || [];
      const atual = escolhaRoteiro();
      const salvo = salvos.some((s) => mesmaEscolha(s, atual));
      const recem = salvo && rtRecemSalvo ? "recem-salvo" : "";
      const salvarIco = r ? `<button type="button" class="rt-salvar-ico ${salvo ? "ativo" : ""} ${recem}" data-acao="roteiro-salvar" aria-pressed="${salvo}" aria-label="Salvar roteiro" title="${salvo ? "Salvo" : "Salvar roteiro"}">${ico(salvo ? "check" : "marcador")}</button>` : "";
      const salvarBtn = r ? `<button type="button" class="btn rt-salvar ${salvo ? "on" : ""} ${recem}" data-acao="roteiro-salvar" aria-pressed="${salvo}">${ico(salvo ? "check" : "marcador")}${salvo ? "Salvo" : "Salvar roteiro"}</button>` : "";
      // Apagar um roteiro salvo pede segurar a lixeira (P09-A); um toque curto oferece "Apagar agora".
      const meusHtml = salvos.length ? `<details class="rt-recolhido rt-meus" data-chave="salvos" ${aberto("salvos")}>
          <summary>${ico("baixo")}Meus roteiros (${salvos.length})</summary>
          <ul class="rt-salvos">${salvos.map((s, i) => `<li>
            <button type="button" class="rt-salvo-abrir" data-acao="roteiro-abrir" data-i="${i}"><strong>${esc(s.nome)}</strong><small>${s.modo === "meu" ? "Do meu jeito" : "Automático"}${mesmaEscolha(s, atual) ? " · aberto agora" : ""}</small></button>
            <button type="button" class="rt-salvo-apagar" data-segurar="roteiro" data-i="${i}" data-nome="${esc(s.nome)}" aria-label="Apagar o roteiro ${esc(s.nome)}. Segure para confirmar" title="Segure para apagar">${ico("lixo")}<span class="segurar-fundo" aria-hidden="true"></span></button>
          </li>`).join("")}</ul>
        </details>` : "";
      // Avisos: no topo só o que pede ação; o resto vai para o fim da lista.
      const topoAvisos = [];
      if (semTempo.length) {
        topoAvisos.push(`<div class="rt-aviso"><p><strong>Não cabe todo o obrigatório.</strong> ${semTempo.length === 1 ? "Ficou de fora" : "Ficaram de fora"}: ${nomesDe(semTempo)}.</p>${comoIncluir ? `<p>${comoIncluir}</p>` : ""}
          ${aviso && aviso.dias && entramComDias.length ? `<div class="rt-acoes"><button type="button" class="btn" data-acao="roteiro-usar-dias" data-dias="${aviso.dias}">Usar ${aviso.dias} dias</button></div>` : ""}</div>`);
      }
      if (meu && r && naoCouberam.length) {
        topoAvisos.push(`<div class="rt-aviso"><p><strong>Cabem ${r.escolhidos.size} de ${meus.size} lugares.</strong>${naoCouberam.length > r.longe.length ? ` Para todos, uns ${diasPrecisos} dias.` : " Aumente o limite de estrada para incluir."}</p>
          <details class="rt-recolhido" data-chave="fora" ${aberto("fora")}><summary>${ico("baixo")}${naoCouberam.length} ${naoCouberam.length === 1 ? "não coube" : "não couberam"}</summary>
            <ul class="rt-fora">${naoCouberam.map((x) => `<li><span lang="${LANG}">${esc(x.l.nome)}</span><span>${r.longe.includes(x) ? "longe demais para o limite" : "sem tempo nos dias"}</span></li>`).join("")}</ul>
          </details>
          ${roteiro.dias < DIAS_MAX && naoCouberam.length > r.longe.length ? `<div class="rt-acoes"><button type="button" class="btn" data-acao="roteiro-dias" data-delta="1">${ico("soma")}1 dia</button></div>` : ""}</div>`);
      }
      const longeObrig = !meu && r ? r.longe.filter((x) => x.l.prioridade === "obrigatorio") : [];
      if (longeObrig.length) topoAvisos.push(`<p class="rt-nota">Longe demais para 25% de estrada: ${longeObrig.map((x) => `<span lang="${LANG}">${esc(x.l.nome)}</span>`).join(", ")}. Para incluir, use o Do meu jeito com um limite maior.</p>`);
      const fimNotas = [];
      if (r && limite !== null && r.estrada.fracao > limite) fimNotas.push(`Mesmo com poucos lugares, a estrada passa do limite: as ${nome} escolhidas ficam longe umas das outras.`);
      if ((tirados.length || trocas.length) && !meu) fimNotas.push(`Você ${[tirados.length ? `tirou ${plural(tirados.length, "lugar", "lugares")}` : "", trocas.length ? `trocou ${trocas.length}` : ""].filter(Boolean).join(" e ")}. <button type="button" class="link-btn" data-acao="roteiro-devolver">Voltar ao que o app montou</button>`);
      if (visitados) fimNotas.push(`Sem ${visitados === 1 ? "o lugar" : `os ${visitados} lugares`} onde você já foi.`);
      if (r) fimNotas.push("Tempos e estradas são estimativas: a estrada é a linha reta vezes 1,3, a 70 km/h.");
      const sobras = !meu && r && r.sobras.length ? `<details class="rt-recolhido" data-chave="sobras" ${aberto("sobras")}>
          <summary>${ico("baixo")}Se sobrar tempo: mais ${plural(r.sobras.length, "lugar", "lugares")}</summary>
          <ul class="rt-fora">${r.sobras.map((x) => { const g = fichaDe(x.l); return `<li>${g ? `<a href="#/guia/${g.id}" lang="${LANG}">${esc(x.l.nome)}</a>` : `<span lang="${LANG}">${esc(x.l.nome)}</span>`}<span>${tempoDe(x.min)} · ${esc(x.cidade)}</span></li>`; }).join("")}</ul>
        </details>` : "";
      const lateral = largo
        ? `<div class="rt-lateral">${passo(true)}${resumo}${salvarBtn}${meusHtml}</div>`
        : (r ? `<div class="rt-resumo-linha">${resumo}${salvarIco}</div>` : "");
      const corpo = r
        ? `<div class="rt-dias-wrap">${diasNav}<div class="rt-dias">${topoAvisos.join("")}${diasR.map(diaHtml).join("")}${sobras}${fimNotas.map((t) => `<p class="rt-nota">${t}</p>`).join("")}${largo ? "" : meusHtml}</div></div>`
        : `${roteiroVazio()}${largo ? "" : meusHtml}`;
      return `<h1 class="sr">Roteiro ${prep(pais, "de")}</h1>
        <div class="rt ${largo ? "largo" : ""}">
          <div class="rt-topo">${controles}</div>
          ${lateral}
          ${corpo}
        </div>`;
    },
    // Álbum P03-A · Passaporte. Celular: capa (mapa, leque de postais, níveis, índice, compartilhar) e página por rota.
    // PC (>= 960 px): o passaporte aberto em duas folhas, lista à esquerda e a página à direita.
    album(param) {
      const largo = MQ_PAINEL.matches;
      const todos = todosDoAlbum();
      const coladas = todos.filter((l) => jaFui[l.nome]).length;
      const pct = todos.length ? Math.round((coladas / todos.length) * 100) : 0;
      const nivel = nivelDoAlbum();
      const nPag = pais.lugares.length;
      const pag = param === undefined ? (largo ? 0 : null) : Math.min(nPag - 1, Math.max(0, Math.floor(Number(param)) || 0));
      const perto = pertoDoAlbum(todos);
      const barra = (k, rot) => `<div class="barra"><span class="barra-rot">${rot}</span><span class="barra-num">${k.feitos} de ${k.total}</span>
          <span class="trilho" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${k.pct}" aria-label="${k.pct}%"><span style="transform:scaleX(${k.pct / 100})"></span></span></div>`;
      const niveisHtml = `<div class="niveis-wrap"><div class="niveis" role="group" aria-label="Nível do álbum">${NIVEIS_ALBUM.map(([id, rot]) => `<button type="button" class="nivel-tab" data-acao="album-nivel" data-nivel="${id}" aria-pressed="${id === nivel[0]}">${rot}</button>`).join("")}</div></div>`;
      const totalHtml = `<div class="barras">${barra(contaAlbum(todos, nivel[3]), `<strong>${nivel[1]}</strong> · ${nivel[2]}`)}
          <p class="sub">${coladas} de ${plural(todos.length, "lugar", "lugares")} ${esc(doNome)} no álbum. Fica só neste aparelho.</p></div>`;
      const compartilharHtml = coladas ? `<div class="acoes-linha"><button type="button" class="btn-sec" data-acao="album-compartilhar">${ico("compartilhar")}Compartilhar o álbum</button></div>` : "";
      // P11-A: antes do primeiro Já fui, o convite para o Explorar.
      const vazioHtml = coladas ? "" : `<div class="estado-vazio compacto" id="album-vazio">
          <h2>Seu álbum ainda não tem figurinhas</h2>
          <p>Quando visitar um lugar, toque em Já fui e ele vira figurinha. São ${plural(todos.length, "lugar", "lugares")} no álbum ${esc(doNome)}. Fica só neste aparelho.</p>
          <div class="vazio-acoes"><a class="btn-cta" href="#/guia">Ver o que está perto</a></div>
        </div>`;
      const pertoHtml = () => {
        if (!perto) return "";
        const n = pais.lugares.findIndex((c) => c.itens.includes(perto.l));
        return `<aside class="perto" aria-label="Sugestão do GPS">
            <span class="perto-ico">${ico("alfinete")}</span>
            <p><strong>Você está perto de <span lang="${LANG}">${esc(perto.l.nome)}</span></strong><span>A ${perto.m} m, segundo o GPS. Se você foi, cole a figurinha.</span></p>
            <div class="perto-acoes">
              <button type="button" class="btn-sec" data-acao="fui" data-lugar="${esc(perto.l.nome)}" aria-pressed="false">Colar: Já fui</button>
              ${n === pag ? "" : `<a class="btn-texto" href="#/album/${n}" data-virar="${pag === null || n > pag ? "frente" : "tras"}">Ver a página</a>`}
              <button type="button" class="btn-texto" data-acao="album-dispensar" data-lugar="${esc(perto.l.nome)}">Agora não</button>
            </div>
          </aside>`;
      };
      // Figurinha: colada com foto, faixa colorida, reflexo e holográfico; vaga só com o contorno em cinza. Nada escrito sobre a foto.
      const figA = (l) => {
        const n = todos.indexOf(l);
        const fui = jaFui[l.nome];
        const f = fotoDoAlbum(l);
        const esp = l.prioridade === "obrigatorio";
        const aqui = perto && perto.l === l;
        const cod = codigoFig(l, todos);
        const cartao = fui
          ? `<div class="fig-cartao"><span class="fig-arte">${f ? `<img src="${esc(f)}" alt="" loading="lazy">` : contornoMini(coordsDoAlbum(l))}</span>
              <span class="fig-faixa"><strong lang="${LANG}">${esc(l.nome)}</strong><small>${cod}${esp ? " · Especial" : ""}</small></span>
              <span class="fig-brilho" aria-hidden="true"></span></div>`
          : `<div class="fig-cartao"><span class="fig-cod">${cod}</span><span class="fig-silhueta" aria-hidden="true">${contornoMini(coordsDoAlbum(l))}</span><strong lang="${LANG}">${esc(l.nome)}</strong></div>`;
        const pe = fui ? `<button type="button" class="carimbo ${l.nome === recemColado ? "batendo" : ""}" data-acao="album-data" data-lugar="${esc(l.nome)}" aria-label="Já fui em ${dataBrAlbum(fui)}. Trocar a data: ${esc(l.nome)}" title="Trocar a data"><strong>Já fui</strong><span>${dataBrAlbum(fui)}${ico("lapis")}</span></button>`
          : aqui ? `<p class="perto-fig">${ico("alfinete")}Perto de você · ${perto.m} m</p>`
          : `<span class="fig-tipo">${esp ? `${ico("estrela")}Obrigatório` : "Recomendado"}</span>`;
        const foto = fui && temFotosProprias ? (fotosProprias.has(l.nome)
          ? `<button type="button" class="btn-ico" data-acao="album-foto-tirar" data-lugar="${esc(l.nome)}" aria-label="Voltar à foto do guia: ${esc(l.nome)}" title="Voltar à foto do guia">${ico("semFoto")}</button>`
          : `<button type="button" class="btn-ico" data-acao="album-foto" data-lugar="${esc(l.nome)}" aria-label="Pôr sua foto: ${esc(l.nome)}" title="Pôr sua foto">${ico("camera")}</button>`) : "";
        return `<li class="figurinha ${fui ? "colada" : "vaga"} ${fui && esp ? "especial" : ""} ${l.nome === recemColado ? "nova" : ""} ${l.nome === realceAlbum ? "realce" : ""} ${aqui && !fui ? "perto-aqui" : ""}" style="--cor:${corDoIndice(n)};--gira:${((n * 7) % 5) - 2}deg">
            ${cartao}
            <div class="fig-pe">${pe}
              <div class="fig-botoes">
                <button type="button" class="btn-sec ${fui ? "ativo-fui" : ""}" data-acao="fui" data-lugar="${esc(l.nome)}" aria-pressed="${Boolean(fui)}" aria-label="${fui ? "Desmarcar" : "Marcar"} Já fui: ${esc(l.nome)}">${fui ? `${ico("check")}Já fui` : "Colar: Já fui"}</button>
                ${foto}
              </div>
            </div>
          </li>`;
      };
      // Comemoração local (`parabens` no dado), sempre a mesma para a mesma página e nível.
      const giria = (cidade, n) => { const lista = pais.parabens || ["Parabéns"]; return lista[(pais.cidades.indexOf(cidade) + n) % lista.length]; };
      const paginaHtml = (i) => {
        const c = pais.lugares[i];
        const k = NIVEIS_ALBUM.map(([id, rot, desc, f], n) => ({ id, rot, desc, n, ...contaAlbum(c.itens, f) }));
        const feitos = c.itens.filter((l) => jaFui[l.nome]).length;
        const viz = (j, dir) => {
          const x = pais.lugares[j];
          return x ? `<a class="btn-sec" href="#/album/${j}" data-virar="${dir}" aria-label="${dir === "tras" ? "Página anterior" : "Próxima página"}: ${esc(x.cidade)}">${dir === "tras" ? ico("voltar") : ""}${esc(x.cidade)}${dir === "frente" ? ico("proximo") : ""}</a>` : "<span></span>";
        };
        const selos = k.filter((x) => x.total && x.feitos === x.total);
        const dica = (j, cls, nomeIco) => { const x = pais.lugares[j]; return x ? `<span class="folha-dica ${cls}" aria-hidden="true">${cls === "ant" ? ico(nomeIco) : ""}${esc(x.cidade)}${cls === "prox" ? ico(nomeIco) : ""}</span>` : ""; };
        return `<div class="folhear">${dica(i - 1, "ant", "voltar")}${dica(i + 1, "prox", "proximo")}<article class="pagina-album papel ${direcaoPagina ? `vira-${direcaoPagina}` : ""}" id="pagina-album" aria-labelledby="pag-t" data-swipe="${i}">
            <div class="pag-topo"><h2 id="pag-t" tabindex="-1">${esc(c.cidade)}</h2><span>Página ${i + 1} de ${nPag} · ${feitos} de ${c.itens.length}</span></div>
            <div class="barras">${k.map((x) => barra(x, `<strong>${x.rot}</strong> · ${x.desc}`)).join("")}</div>
            ${selos.length ? `<div class="selos">${selos.map((x) => `<p class="selo-pagina ${comemorar === `${c.cidade}|${x.id}` ? "batendo" : ""}" style="--gira:${-6 + x.n * 5}deg"><strong>${x.rot}</strong><span>${dataBrAlbum(x.ultima)}</span><span lang="${LANG}">${esc(giria(c.cidade, x.n))}</span></p>`).join("")}</div>` : ""}
            <ul class="album-figs" aria-label="Figurinhas de ${esc(c.cidade)}">${c.itens.map(figA).join("")}</ul>
            <nav class="pag-nav" aria-label="Páginas do álbum">${viz(i - 1, "tras")}${viz(i + 1, "frente")}</nav>
          </article></div>`;
      };
      const indiceHtml = `<ul class="indice" aria-label="Páginas">${pais.lugares.map((x, i) => {
          const k = contaAlbum(x.itens, nivel[3]);
          const completa = k.total && k.feitos === k.total;
          return `<li><a class="${completa ? "completa" : ""}" href="#/album/${i}" data-pag="${i}" data-virar="${pag === null || i > pag ? "frente" : "tras"}" ${pag === i ? 'aria-current="page"' : ""}>
              <strong>${esc(x.cidade)}</strong><span class="conta">${k.feitos} de ${k.total}</span>
              <span class="slots" aria-hidden="true">${x.itens.filter(nivel[3]).map((l) => `<i class="${jaFui[l.nome] ? "on" : ""}"></i>`).join("")}</span>
            </a></li>`;
        }).join("")}</ul>`;
      // Últimos postais em leque: os 5 últimos Já fui; tocar abre a página com a figurinha em destaque.
      const rec = recentesDoAlbum(todos, 5);
      const passo = largo ? 54 : 50;
      const lequeHtml = rec.length ? `<section class="leque-a" aria-labelledby="leque-t">
            <h2 id="leque-t" class="leque-tit">Últimos postais</h2>
            <div class="leque">${rec.map((l, i) => {
              const f = fotoDoAlbum(l);
              const m = i - (rec.length - 1) / 2;
              const p = pais.lugares.findIndex((x) => x.itens.includes(l));
              return `<a href="#/album/${p}" data-virar="frente" data-realce="${esc(l.nome)}" aria-label="${esc(l.nome)}, ${dataBrAlbum(jaFui[l.nome])}. Abrir a página" style="--r:${m * 8}deg;--dx:${m * passo}px;z-index:${i}">
                ${f ? `<img src="${esc(f)}" alt="" loading="lazy">` : `<span class="sem">${contornoMini(coordsDoAlbum(l))}</span>`}<span class="leque-nome" lang="${LANG}">${esc(l.nome)}</span></a>`;
            }).join("")}</div>
          </section>` : "";
      let html;
      if (largo) {
        html = `<div class="livro">
            <section class="folha folha-esq papel" aria-labelledby="titulo-album">
              <div class="esq-topo"><h1 id="titulo-album" class="titulo-album">${NOME_ALBUM}</h1><p class="sub">${esc(pais.nome)} · ${plural(nPag, "página", "páginas")}</p></div>
              <div class="esq-mapa">${mapaDoAlbum(pct, nivel[3])}<p class="capa-pct"><span><strong>${pct}%</strong> ${pct === 100 ? "do álbum completo" : "do mapa pintado"}</span><span>${coladas} de ${todos.length} figurinhas coladas</span></p></div>
              ${pertoHtml()}${lequeHtml}${niveisHtml}${totalHtml}${vazioHtml}${indiceHtml}${compartilharHtml}
            </section>
            <section class="folha folha-dir papel" aria-label="Página do álbum">${paginaHtml(pag)}</section>
          </div>`;
      } else if (pag !== null) {
        html = `<h1 class="sr">${NOME_ALBUM}</h1><a class="voltar" href="#/album" data-virar="tras" data-capa="${pag}">${ico("voltar")}Capa do álbum</a>${pertoHtml()}${paginaHtml(pag)}`;
      } else {
        // A capa abre na primeira página que ainda falta no nível escolhido.
        const proxima = Math.max(0, pais.lugares.findIndex((c) => { const k = contaAlbum(c.itens, nivel[3]); return k.feitos < k.total; }));
        html = `<section class="passaporte" aria-labelledby="titulo-album">
            ${mapaDoAlbum(pct, nivel[3])}
            <h1 id="titulo-album">${NOME_ALBUM}</h1>
            <p class="capa-sub">${esc(pais.nome)} · ${plural(nPag, "página", "páginas")}</p>
            <p class="capa-pct"><strong>${pct}%</strong> ${pct === 100 ? "do álbum completo" : "do mapa pintado com a bandeira"}</p>
            <a class="btn-capa" href="#/album/${proxima}" data-virar="frente">${coladas ? "Continuar o álbum" : "Abrir o álbum"}</a>
            <p class="selo-ouro" aria-label="${coladas} de ${todos.length} lugares"><strong>${coladas}</strong><span>de ${todos.length}</span></p>
          </section>
          ${pertoHtml()}${lequeHtml}${niveisHtml}${totalHtml}${vazioHtml}${indiceHtml}${compartilharHtml}`;
      }
      pctVistoAlbum = pct;
      return `<div class="al">${html}</div>`;
    },
    favoritos() {
      const fs = favoritos.map((es) => todas.find((f) => f.es === es)).filter(Boolean);
      // v2: a mesma lista do Falar (linha que abre, Ouvir ao lado, prévia no PC).
      if (fs.length) return falarTela({ id: "favoritos", titulo: "Salvos", frases: fs }, { temas: [], sub: "Suas frases favoritas ficam guardadas neste aparelho." });
      return `${cabecaV2({ titulo: "Salvos", sub: "Suas frases favoritas ficam guardadas neste aparelho." })}
        <p class="vazio">Nenhuma frase salva ainda. Toque em Salvar nas que você mais vai usar.</p>`;
    },
    // Conversor sozinho, dentro de Falar. #/preparar continua com conversor, checklist e etiqueta.
    conversor() {
      return `${cabecaV2({ titulo: "Conversor", sub: "Converta na hora da conta, mesmo sem internet." })}
        ${conversorHtml()}`;
    },
    busca(termo) {
      const t = normal(termo);
      const achou = todas.filter((f) => normal(f.es + " " + f.pt + " " + (f.dica || "") + " " + (f.ex || "")).includes(t));
      const naHistoria = (pais.historias || []).flatMap((h) =>
        [...h.momentos, ...h.costumes, ...h.pessoas, ...h.estrelas, ...h.datas]
          .filter((x) => normal([x.titulo, x.nome, x.texto].filter(Boolean).join(" ")).includes(t))
          .map((x) => ({ h, x })));
      const lugaresAchados = pontos().filter((g) => normal([g.lugar, g.resumo, ...g.historia].join(" ")).includes(t));
      // P11-A: sem resultado, o GuIA vem primeiro (já com a palavra buscada) e, sem internet, 3 situações reais.
      if (!achou.length && !lugaresAchados.length && !naHistoria.length) {
        const sugestoes = pais.situacoes.slice(0, 3);
        return `<div class="estado-vazio largo" id="sem-resultado">${arteVazio("busca")}
            <h1>Nada para “${esc(termo)}”</h1>
            ${temSecao.ia ? `<div class="vazio-acoes"><button class="btn-cta" data-acao="busca-guia" data-q="${esc(termo)}" aria-label="Perguntar ao GuIA sobre ${esc(termo)}">${ico("guia")}<span>Perguntar ao GuIA</span></button></div>
            <p>O GuIA responde com internet. Sem internet, comece por uma situação:</p>` : `<p>Tente outra palavra ou comece por uma situação:</p>`}
            <div class="sugestoes">${sugestoes.map((s) => `<button data-acao="busca-situacao" data-id="${esc(s.id)}">${esc(s.titulo)}</button>`).join("")}</div>
          </div>`;
      }
      return `${cabecaV2({ titulo: `Resultados para “${esc(termo)}”`, sub: [plural(achou.length, semTraducao ? "expressão" : "frase", semTraducao ? "expressões" : "frases"), plural(lugaresAchados.length, "lugar", "lugares"), `${naHistoria.length} na História`].join(" · ") })}
        ${lugaresAchados.length ? `<div class="tabela">${lugaresAchados.map((g) => `
          <a class="item ponto" href="#/guia/${g.id}">
            ${miniatura(fotoLugar(g.id))}
            <span class="ponto-texto"><strong lang="${LANG}">${destacar(g.lugar)}</strong><small class="suave">${destacar(g.resumo)}</small></span>
          </a>`).join("")}</div>` : ""}
        ${achou.length ? falarTela({ id: "busca", titulo: semTraducao ? "Expressões" : "Frases", frases: achou }, { temas: [], tag: "h2" }) : ""}
        ${naHistoria.length ? `<h2>Na História</h2><div class="tabela">${naHistoria.map(({ h, x }) => `
          <a class="item ponto" href="#/historia/${h.id}">
            <span class="ponto-texto"><strong>${destacar(x.titulo || x.nome)}</strong><small class="suave">${destacar(x.texto)}</small><small class="ponto-dist">${esc(h.titulo)}</small></span>
          </a>`).join("")}</div>` : ""}`;
    },
  };

  // Rodapé (F2 com as colunas do F3): o carimbo de passaporte da marca e o que vale saber sobre o app.
  const rodape = () => `<footer class="rodape" aria-label="Sobre o Viajador">
      <svg class="rodape-carimbo" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
        <defs><path id="rodape-arco" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0"/></defs>
        <circle cx="60" cy="60" r="56" class="rodape-aro"/><circle cx="60" cy="60" r="33" class="rodape-aro fino"/>
        <text><textPath href="#rodape-arco">Viajador · funciona sem internet · ${VERSAO_APP} ·</textPath></text>
        <g transform="translate(38 36) scale(.9167)"><path class="marca-sol" d="M15.5 25A8.5 8.5 0 0 1 32.5 25Z"/><g class="marca-raios"><path d="M24 10.5v3"/><path d="M13.2 14.4l2.1 2.1"/><path d="M34.8 14.4l-2.1 2.1"/></g><g class="rodape-estrada"><path d="M5.5 26.5H42.5"/><path d="M20.8 26.5 12.5 42"/><path d="M27.2 26.5 35.5 42"/><path d="M24 30.5v2.6M24 36.2v4"/></g></g>
      </svg>
      <div class="rodape-marca"><p class="rodape-nome">Viajador <span>por Duck AI</span></p><p>Guia de bolso para viajar ${esc(destinosDoRodape(Object.values(paises)))}. O que você marca fica neste aparelho.</p></div>
      <div class="rodape-col"><p class="rodape-tit">Neste aparelho</p><ul><li>Frases e áudio sem internet</li><li>Voz do próprio aparelho</li><li>Sem rastreadores</li></ul></div>
      <div class="rodape-col"><p class="rodape-tit">Sobre</p><ul><li><a href="#/creditos">Créditos das imagens</a></li><li><a href="privacidade.html">Privacidade</a></li><li>Duck AI Labs</li><li class="versao">Versão ${VERSAO_APP}</li></ul></div>
    </footer>`;

  function render() {
    vistas = [];
    const termo = $("#busca").value.trim();
    termoBusca = normal(termo);
    const [, rota = "", param] = location.hash.split("/");
    let html;
    if (termo) html = telas.busca(termo);
    else if (rota === "s") html = telas.situacao(param);
    else if (telas[rota] && temSecao[rota] !== false) html = telas[rota](param);
    else html = telas.inicio();
    const pilar = termo ? null : pilarDa(rota);
    // Sub-abas só nas telas principais; nas de detalhe (lugar, capítulo, situação…) a barra já marca o pilar e há o "voltar".
    // Explorar (P01) tem o próprio cabeçalho e o Caderno com as outras seções: sem fileira de sub-abas.
    main.dataset.tela = rota === "guia" && param ? "ficha" : termo ? "busca" : rota || "inicio";
    const comSubabas = (param === undefined || rota === "s" || (rota === "album" && MQ_PAINEL.matches)) && pilar && rota !== "guia";
    // Falar (topo T3): as abas e a busca com microfone ficam em #falar-cabeca, fora do <main>; buscando, nenhuma aba fica marcada.
    const cabecaFalar = termo || (comSubabas && pilar === "falar");
    $("#falar-cabeca").hidden = !cabecaFalar;
    $("#fl-abas-slot").innerHTML = cabecaFalar ? subabas("falar", termo ? "-" : rota) : "";
    main.innerHTML = `${comSubabas && pilar !== "falar" ? subabas(pilar, rota) : ""}${html}${rodape()}`;
    trocarTravessoes(main);
    if (comemorar && rota === "album") confete();
    recemColado = null;
    comemorar = null;
    direcaoPagina = "";
    if (focarPilulaGps) { const pil = $("#pilula-gps"); if (pil) pil.focus({ preventScroll: true }); }
    // Na fileira de sub-abas que rola no celular, a ativa fica à vista.
    const subAtiva = main.querySelector(".subaba.ativa");
    if (subAtiva) subAtiva.parentElement.scrollLeft = subAtiva.offsetLeft - subAtiva.parentElement.offsetLeft - 16;
    observarDiasRoteiro();
    const temaAtivo = main.querySelector(".fl-temas-cel [aria-current]");
    const trilhoTemas = temaAtivo && temaAtivo.closest(".fl-temas-cel");
    if (trilhoTemas) trilhoTemas.scrollLeft = temaAtivo.offsetLeft - trilhoTemas.offsetLeft - 16;
    document.querySelectorAll("#abas a").forEach((a) => {
      const ativa = a.dataset.pilar === pilar;
      a.classList.toggle("ativa", ativa);
      if (ativa) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  // P04-A: a régua de dias marca o dia que está sendo lido.
  let obsDias = null;
  function observarDiasRoteiro() {
    if (obsDias) { obsDias.disconnect(); obsDias = null; }
    if (typeof IntersectionObserver === "undefined" || !main.querySelectorAll) return;
    const secoes = main.querySelectorAll(".rt-dia");
    if (!secoes.length || !main.querySelector(".rt-dia-chip")) return;
    obsDias = new IntersectionObserver((ents) => {
      ents.filter((e) => e.isIntersecting).forEach((e) => {
        const i = e.target.id.replace("rt-dia-", "");
        main.querySelectorAll(".rt-dia-chip").forEach((b) => {
          if (b.dataset.dia === i) {
            b.setAttribute("aria-current", "true");
            const trilho = b.closest("ul");
            if (trilho && trilho.scrollWidth > trilho.clientWidth) trilho.scrollLeft = b.parentElement.offsetLeft - trilho.offsetLeft - 16;
          } else b.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    secoes.forEach((x) => obsDias.observe(x));
  }

  // ---------- Álbum P03-A: peças comuns ----------
  const todosDoAlbum = () => pais.lugares.flatMap((x) => x.itens);
  const nivelDoAlbum = () => NIVEIS_ALBUM.find((n) => n[0] === nivelAlbum) || NIVEIS_ALBUM[0];
  const guiaDoLugarAlbum = (l) => pontos().find((g) => g.lugar === l.nome);
  const coordsDoAlbum = (l) => { const g = guiaDoLugarAlbum(l); return g && g.coords; };
  const fotoDoGuiaAlbum = (l) => { const g = guiaDoLugarAlbum(l); return g ? fotoLugar(g.id) : null; };
  // A foto da própria pessoa vale só para figurinha colada; sem ela, a do guia.
  const fotoDoAlbum = (l) => (jaFui[l.nome] && fotosProprias.has(l.nome) ? fotosProprias.get(l.nome).url : fotoDoGuiaAlbum(l));
  const dataBrAlbum = (iso) => String(iso || "").split("-").reverse().join("/");
  // Como no álbum de papel: cada figurinha tem sigla e número, na ordem das páginas.
  const codigoFig = (l, todos) => `${pais.codigo.toUpperCase()} ${String(todos.indexOf(l) + 1).padStart(2, "0")}`;
  const recentesDoAlbum = (todos, n) => todos.filter((l) => jaFui[l.nome])
    .sort((a, b) => jaFui[b.nome].localeCompare(jaFui[a.nome]) || todos.indexOf(b) - todos.indexOf(a)).slice(0, n);
  let pctVistoAlbum = null; // o mapa só enche de novo quando a porcentagem muda
  let realceAlbum = null; // figurinha em destaque ao chegar pelo leque
  let focoAlbum = null; // quem recebe o foco depois de trocar de página
  const dispensadosAlbum = new Set(); // sugestões do GPS dispensadas nesta visita
  // Contorno do território com o ponto do lugar, para figurinha vaga e lugar sem foto.
  function contornoMini(coords) {
    const c = CONTORNOS[pais.codigo];
    if (!c) return "";
    let pin = "";
    if (Array.isArray(coords)) { const [k, x0, y0, e] = c.proj; pin = `<circle cx="${((coords[1] * k - x0) * e).toFixed(1)}" cy="${((-coords[0] - y0) * e).toFixed(1)}" r="20"/>`; }
    return `<svg viewBox="0 0 ${c.w} ${c.h}" aria-hidden="true" focusable="false"><path d="${c.d}"/>${pin}</svg>`;
  }
  // GPS só sugere, e só se a pessoa já ligou o GPS no app: o lugar sem figurinha mais perto, até 500 m.
  function pertoDoAlbum(todos) {
    if (!posicao) return null;
    const lista = todos.filter((l) => !jaFui[l.nome] && !dispensadosAlbum.has(l.nome) && Array.isArray(coordsDoAlbum(l)))
      .map((l) => ({ l, km: distanciaKm(posicao, coordsDoAlbum(l)) })).sort((a, b) => a.km - b.km);
    return lista[0] && lista[0].km <= 0.5 ? { l: lista[0].l, m: Math.max(10, Math.round((lista[0].km * 1000) / 10) * 10) } : null;
  }

  // Mapa do álbum: o contorno se enche com a bandeira, de baixo para cima, na proporção das figurinhas coladas; o resto
  // fica em cinza. Cada cidade ou região vira um alfinete na média dos seus pontos. Só anima quando a porcentagem muda.
  function mapaDoAlbum(pct, filtroNivel) {
    const c = CONTORNOS[pais.codigo];
    if (!c) return "";
    const [k, x0, y0, e] = c.proj;
    const ponto = ([lat, lon]) => [(lon * k - x0) * e, (-lat - y0) * e];
    const miolo = (BANDEIRAS[pais.codigo] || "").replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    const flag = `<svg width="${c.w}" height="${c.h}" viewBox="0 0 27 18" preserveAspectRatio="xMidYMid slice">${miolo}</svg>`;
    const altura = (c.h * pct) / 100;
    const enche = pctVistoAlbum !== pct && pct > 0;
    const de = pctVistoAlbum && pct ? Math.min(1, pctVistoAlbum / pct).toFixed(3) : 0;
    // Área de toque invisível de 44 px em volta de cada pino (o desenho do pino não muda). O mapa ocupa 200 px no
    // celular de 390 (menos em 360): o raio de 22 px, com folga, vai para as unidades do viewBox (c.w + 24 de largura).
    // As áreas ficam numa camada embaixo de todos os pinos: tocar no pino abre sempre a cidade dele, e o espaço em volta
    // abre a mais próxima desenhada por último. O índice de cidades abaixo do mapa é o controle equivalente pelo teclado.
    const raioToque = Math.max(9, Math.ceil((24 * (c.w + 24)) / 180));
    const toques = [];
    const pinos = pais.lugares.map((x, i) => {
      const cs = x.itens.map(coordsDoAlbum).filter(Array.isArray);
      if (!cs.length) return "";
      const [px, py] = ponto([cs.reduce((s, q) => s + q[0], 0) / cs.length, cs.reduce((s, q) => s + q[1], 0) / cs.length]);
      const p = contaAlbum(x.itens, filtroNivel).pct;
      toques.push(`<a href="#/album/${i}" data-virar="frente" tabindex="-1" aria-hidden="true" class="pino-toque"><circle class="alvo-toque" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${raioToque}"/></a>`);
      return `<a href="#/album/${i}" data-virar="frente" tabindex="-1" class="pino ${p === 100 ? "completo" : ""}" style="--p:${p}"><title>${esc(x.cidade)}: ${p}%</title>
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="9"/>${p === 100 ? `<path d="M${(px - 4).toFixed(1)} ${py.toFixed(1)}l3 3 5-6"/>` : ""}</a>`;
    }).join("");
    return `<svg class="mapa-album" viewBox="-12 -12 ${c.w + 24} ${c.h + 24}" role="img" aria-label="Mapa ${esc(doNome)}: ${pct}% pintado com a bandeira">
      <defs>
        <clipPath id="album-contorno"><path d="${c.d}"/></clipPath>
        <clipPath id="album-nivel"><rect class="mapa-nivel ${enche ? "enche" : ""}" style="--de:${de}" x="-12" y="${(c.h - altura).toFixed(1)}" width="${c.w + 24}" height="${(altura + 12).toFixed(1)}"/></clipPath>
        <filter id="album-cinza"><feColorMatrix type="saturate" values="0"/></filter>
      </defs>
      <path class="mapa-sombra" d="${c.d}"/>
      <g clip-path="url(#album-contorno)">
        <rect class="mapa-fundo" x="-12" y="-12" width="${c.w + 24}" height="${c.h + 24}"/>
        <g filter="url(#album-cinza)" opacity=".5">${flag}</g>
        ${pct > 0 ? `<g clip-path="url(#album-nivel)">${flag}</g>` : ""}
      </g>
      <path class="mapa-borda" d="${c.d}"/>
      ${toques.join("")}${pinos}
    </svg>`;
  }

  // Depois de trocar de página: destaque da figurinha vinda do leque, foco onde a pessoa estava ou no título da página.
  function posAlbum() {
    const [, rota, param] = location.hash.split("/");
    if (rota !== "album") return false;
    const titulo = $("#pag-t");
    if (realceAlbum) {
      realceAlbum = null;
      const fig = main.querySelector(".figurinha.realce");
      if (titulo) titulo.focus({ preventScroll: true });
      if (fig) fig.scrollIntoView({ block: "center", behavior: semMovimento() ? "auto" : "smooth" });
      setTimeout(() => main.querySelectorAll(".figurinha.realce").forEach((x) => x.classList.remove("realce")), 1800);
      return true;
    }
    if (focoAlbum) {
      const el = main.querySelector(focoAlbum);
      focoAlbum = null;
      if (el) { el.focus(); return true; }
    }
    if (param !== undefined && titulo) { titulo.focus({ preventScroll: true }); return true; }
    return false;
  }

  // ---------- Pôr sua foto: guardada só neste aparelho (IndexedDB), nunca enviada ----------
  const fotosProprias = new Map(); // nome do lugar -> { url, blob }
  const temFotosProprias = typeof indexedDB !== "undefined" && typeof URL !== "undefined" && typeof URL.createObjectURL === "function";
  let dbFotos = null;
  const chaveFoto = (nome) => `${pais.codigo}:${nome}`;
  function abrirFotos() {
    if (!temFotosProprias) return Promise.reject(new Error("sem IndexedDB"));
    if (!dbFotos) {
      dbFotos = new Promise((ok, falha) => {
        const r = indexedDB.open("viajador-fotos", 1);
        r.onupgradeneeded = () => r.result.createObjectStore("fotos");
        r.onsuccess = () => ok(r.result);
        r.onerror = () => falha(r.error);
      });
      dbFotos.catch(() => { dbFotos = null; });
    }
    return dbFotos;
  }
  async function lerFotosProprias() {
    try {
      const db = await abrirFotos();
      await new Promise((ok) => {
        const req = db.transaction("fotos").objectStore("fotos").openCursor();
        req.onsuccess = () => {
          const cur = req.result;
          if (!cur) return ok();
          const k = String(cur.key);
          if (k.startsWith(`${pais.codigo}:`) && cur.value instanceof Blob) fotosProprias.set(k.slice(pais.codigo.length + 1), { url: URL.createObjectURL(cur.value), blob: cur.value });
          cur.continue();
        };
        req.onerror = () => ok();
      });
      if (fotosProprias.size && main.dataset.tela === "album") render();
    } catch (e) { /* sem IndexedDB: o álbum segue com as fotos do guia */ }
  }
  async function gravarFoto(nome, blob) {
    const db = await abrirFotos();
    await new Promise((ok, falha) => {
      const tx = db.transaction("fotos", "readwrite");
      if (blob) tx.objectStore("fotos").put(blob, chaveFoto(nome));
      else tx.objectStore("fotos").delete(chaveFoto(nome));
      tx.oncomplete = ok;
      tx.onerror = () => falha(tx.error);
      tx.onabort = () => falha(tx.error);
    });
  }
  // A foto vira JPEG de até 1600 px: cabe no aparelho e perde os dados gravados nela (como a localização).
  async function prepararFoto(arq) {
    try {
      const bmp = await createImageBitmap(arq, { imageOrientation: "from-image" });
      const r = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const cv = document.createElement("canvas");
      cv.width = Math.round(bmp.width * r);
      cv.height = Math.round(bmp.height * r);
      cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
      if (bmp.close) bmp.close();
      return (await new Promise((ok) => cv.toBlob(ok, "image/jpeg", 0.86))) || arq;
    } catch (e) { return arq; }
  }
  let fotoAlvo = null;
  async function porFoto(nome, blob) {
    const velha = fotosProprias.get(nome);
    try { await gravarFoto(nome, blob); } catch (e) { avisar("Não deu para guardar a foto neste aparelho."); return false; }
    if (velha) URL.revokeObjectURL(velha.url);
    fotosProprias.set(nome, { url: URL.createObjectURL(blob), blob });
    return true;
  }
  async function tirarFoto(nome) {
    const velha = fotosProprias.get(nome);
    if (!velha) return null;
    try { await gravarFoto(nome, null); } catch (e) { avisar("Não deu para tirar a foto agora."); return null; }
    fotosProprias.delete(nome);
    URL.revokeObjectURL(velha.url);
    return velha.blob;
  }

  // ---------- Compartilhar o álbum: modelo + destino, imagem feita aqui mesmo ----------
  // A web não posta direto em nenhum app: abre o compartilhar do aparelho com a imagem pronta, ou baixa a imagem.
  // Onde vai postar: o tamanho certo de cada rede. Um mesmo modelo serve em vários destinos.
  const DESTINOS_ALBUM = {
    stories: { rot: "Stories do Instagram", W: 1080, H: 1920, prop: "9:16" },
    feed: { rot: "Feed do Instagram", W: 1080, H: 1350, prop: "4:5" },
    quadrado: { rot: "Post quadrado", W: 1080, H: 1080, prop: "1:1", sub: "Instagram ou Facebook" },
    carrossel: { rot: "Carrossel do Instagram", W: 1080, H: 1350, prop: "4:5", sub: "várias imagens", varias: true },
    status: { rot: "Status do WhatsApp", W: 1080, H: 1920, prop: "9:16" },
    figurinhas: { rot: "Figurinhas do WhatsApp", W: 512, H: 512, prop: "1:1", sub: "512 px, fundo transparente", varias: true },
    facebook: { rot: "Post do Facebook", W: 1080, H: 1350, prop: "4:5" },
    "facebook-largo": { rot: "Facebook deitado", W: 1200, H: 630, prop: "1,91:1" },
    x: { rot: "Post no X", W: 1600, H: 900, prop: "16:9" },
    pinterest: { rot: "Pin do Pinterest", W: 1000, H: 1500, prop: "2:3" },
  };
  const comp = { recorte: -1, nivel: null, formato: "stories", modelo: "passaporte", previa: null, pedido: 0, origem: null };
  const carregarImg = (src) => new Promise((ok) => { if (!src) return ok(null); const im = new Image(); im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
  const bandeiraImg = () => carregarImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 27 18" width="540" height="360">${(BANDEIRAS[pais.codigo] || "").replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</svg>`));
  async function desenharMapaAlbum(g, box, pct) {
    const c = CONTORNOS[pais.codigo];
    if (!c) return;
    const e = Math.min(box.w / c.w, box.h / c.h);
    const ox = box.x + (box.w - c.w * e) / 2, oy = box.y + (box.h - c.h * e) / 2;
    const contorno = new Path2D(c.d);
    const flag = await bandeiraImg();
    const cobrir = () => { if (!flag) return; const r = Math.max(c.w / 27, c.h / 18); g.drawImage(flag, (c.w - 27 * r) / 2, (c.h - 18 * r) / 2, 27 * r, 18 * r); };
    g.save(); g.translate(ox + 8, oy + 12); g.scale(e, e); g.fillStyle = "rgba(0,0,0,.35)"; g.fill(contorno); g.restore();
    g.save(); g.translate(ox, oy); g.scale(e, e); g.clip(contorno);
    g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(0, 0, c.w, c.h);
    g.filter = "grayscale(1)"; g.globalAlpha = 0.5; cobrir(); g.filter = "none"; g.globalAlpha = 1;
    const alt = (c.h * pct) / 100; g.beginPath(); g.rect(0, c.h - alt, c.w, alt); g.clip(); cobrir();
    g.restore();
    g.save(); g.translate(ox, oy); g.scale(e, e); g.strokeStyle = "#FFFFFF"; g.lineWidth = 6 / e; g.lineJoin = "round"; g.stroke(contorno); g.restore();
  }
  // Postal com borda branca, foto em "cover" e legenda em itálico.
  function postalCanvas(g, im, nome, x, y, w, giro) {
    const pad = w * 0.06, fw = w - pad * 2, fh = fw * 0.75, h = pad + fh + w * 0.2;
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate((giro * Math.PI) / 180);
    g.shadowColor = "rgba(0,0,0,.38)"; g.shadowBlur = 34; g.shadowOffsetY = 14;
    g.fillStyle = "#FFFFFF"; g.fillRect(-w / 2, -h / 2, w, h);
    g.shadowColor = "transparent";
    const px = -w / 2 + pad, py = -h / 2 + pad;
    if (im) {
      const r = Math.max(fw / im.naturalWidth, fh / im.naturalHeight), sw = fw / r, sh = fh / r;
      g.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, px, py, fw, fh);
    } else { g.fillStyle = "#DCE5F4"; g.fillRect(px, py, fw, fh); }
    g.fillStyle = "#162032"; g.font = `italic 400 ${Math.round(w * 0.075)}px Fraunces, Georgia, serif`;
    let t = nome; while (g.measureText(t).width > fw && t.length > 4) t = t.slice(0, -2);
    g.fillText(t === nome ? t : `${t.trim()}…`, px, py + fh + w * 0.12);
    g.restore();
  }
  function recorteAlbum() {
    const x = comp.recorte >= 0 ? pais.lugares[comp.recorte] : null;
    const niv = NIVEIS_ALBUM.find((n) => n[0] === (comp.nivel || nivelAlbum)) || NIVEIS_ALBUM[0];
    const itens = x ? x.itens : todosDoAlbum();
    return { x, niv, itens, k: contaAlbum(itens, niv[3]), nome: x ? x.cidade : pais.nome };
  }
  // Alfinete da página escolhida, na mesma projeção do mapa do álbum.
  function alfineteCanvas(g, box, x) {
    const c = CONTORNOS[pais.codigo];
    if (!c || !x) return;
    const cs = x.itens.map(coordsDoAlbum).filter(Array.isArray);
    if (!cs.length) return;
    const [kk, x0, y0, e0] = c.proj;
    const lat = cs.reduce((s, q) => s + q[0], 0) / cs.length, lon = cs.reduce((s, q) => s + q[1], 0) / cs.length;
    const e = Math.min(box.w / c.w, box.h / c.h);
    const ox = box.x + (box.w - c.w * e) / 2, oy = box.y + (box.h - c.h * e) / 2;
    const px = ox + (lon * kk - x0) * e0 * e, py = oy + (-lat - y0) * e0 * e;
    g.save();
    g.shadowColor = "rgba(0,0,0,.4)"; g.shadowBlur = 18;
    g.fillStyle = "#F2C96B"; g.beginPath(); g.arc(px, py, 26, 0, Math.PI * 2); g.fill();
    g.shadowColor = "transparent";
    g.strokeStyle = "#103269"; g.lineWidth = 8; g.beginPath(); g.arc(px, py, 26, 0, Math.PI * 2); g.stroke();
    g.restore();
  }
  // Modelo "Nível do álbum": o mapa enchendo e a porcentagem do nível.
  async function cartaoAlbum(W, H) {
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const g = cv.getContext("2d");
    try { await document.fonts.ready; } catch (e) { /* segue com a fonte do sistema */ }
    const fundo = g.createLinearGradient(0, 0, W * 0.7, H);
    fundo.addColorStop(0, "#18448C"); fundo.addColorStop(0.6, "#103269"); fundo.addColorStop(1, "#0B2350");
    g.fillStyle = fundo; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(0,0,0,.2)"; g.fillRect(0, 0, 26, H);
    const R = recorteAlbum();
    const pct = R.k.pct;
    const todos = todosDoAlbum();
    const rec = recentesDoAlbum(todos, todos.length).filter((l) => R.itens.includes(l) && R.niv[3](l) && fotoDoAlbum(l)).slice(0, 3);
    const fotos = await Promise.all(rec.map((l) => carregarImg(fotoDoAlbum(l))));
    const deitado = W > H, alto = H / W > 1.5;
    const L = deitado
      ? { mapa: { x: 70, y: 90, w: 600, h: 640 }, tx: 740, tit: 200, titPx: 92, sub: 262, post: { y: 320, w: 240, xs: [740, 1000, 1260] }, pct: 740, rod: 856 }
      : alto
        ? { mapa: { x: 140, y: 170, w: 800, h: 760 }, tx: 90, tit: 1080, titPx: 110, sub: 1150, post: { y: 1235, w: 300, xs: [90, 390, 690] }, pct: 1740, rod: 1856 }
        : rec.length
          ? { mapa: { x: 70, y: 80, w: 580, h: 640 }, tx: 90, tit: 900, titPx: 104, sub: 965, post: { w: 330, xs: [690, 690], ys: [100, 420] }, pct: 1170, rod: 1296 }
          : { mapa: { x: 150, y: 110, w: 780, h: 700 }, tx: 90, tit: 940, titPx: 104, sub: 1010, post: null, pct: 1190, rod: 1296 };
    await desenharMapaAlbum(g, L.mapa, pct);
    alfineteCanvas(g, L.mapa, R.x);
    if (L.post) rec.slice(0, L.post.xs.length).forEach((l, i) => postalCanvas(g, fotos[i], l.nome, L.post.xs[i], L.post.ys ? L.post.ys[i] : L.post.y + (i % 2) * 18, L.post.w, [-5, 3, -2][i]));
    g.fillStyle = "#F2C96B"; g.font = `italic 400 ${L.titPx}px Fraunces, Georgia, serif`;
    let tit = R.nome; while (g.measureText(tit).width > W - L.tx - 70 && tit.length > 4) tit = tit.slice(0, -2);
    g.fillText(tit === R.nome ? tit : `${tit.trim()}…`, L.tx, L.tit);
    g.fillStyle = "#DCE5F4"; g.font = "500 40px Inter, system-ui, sans-serif"; g.fillText(`${R.niv[1]} · ${R.k.feitos} de ${R.k.total} ${R.niv[2].replace(/^(os|todos os) /, "")}`, L.tx + 2, L.sub);
    g.fillStyle = "#F2C96B"; g.font = "600 150px Fraunces, Georgia, serif"; g.fillText(`${pct}%`, L.tx - 2, L.pct);
    const larg = g.measureText(`${pct}%`).width;
    g.fillStyle = "#DCE5F4"; g.font = "500 38px Inter, system-ui, sans-serif";
    g.fillText(`do nível ${R.niv[1]}`, L.tx + 20 + larg, L.pct - 50);
    g.fillText(pct === 100 ? "completo" : "concluído", L.tx + 20 + larg, L.pct - 2);
    g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(L.tx + 2, L.rod - 60, W - L.tx - 94, 2);
    g.fillStyle = "#F5F3EE"; g.font = "600 36px Inter, system-ui, sans-serif"; g.fillText("Viajador", L.tx + 2, L.rod);
    g.fillStyle = "#DCE5F4"; g.font = "italic 400 34px Fraunces, Georgia, serif"; g.textAlign = "right"; g.fillText(R.x ? `${NOME_ALBUM} · ${pais.nome}` : NOME_ALBUM, W - 92, L.rod);
    return cv;
  }
  // ---------- Modelos de post (C1 a C16): canvas puro, sem rede, com as fotos e datas do álbum ----------
  const PC = { azul: "#103269", azul2: "#1B4B99", noite: "#0C1F45", ouro: "#F2C96B", papel: "#FFFDF8", creme: "#F4EFE4", mural: "#EFE9DD", fundo: "#F8F6F1", tinta: "#162032", suave: "#4B5968", verm: "#B3261E", nevoa: "#C9D6EE", linha: "#E3DDD1", traco: "#C9C2B4" };
  const SERIF_C = "Fraunces, Georgia, serif", SANS_C = "Inter, system-ui, sans-serif";
  const MESES_C = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const EXTENSO_C = ["", "Um", "Dois", "Três", "Quatro", "Cinco", "Seis", "Sete", "Oito", "Nove", "Dez"];
  const formaC = (W, H) => { const r = H / W; return r > 1.4 ? "alto" : r > 1.1 ? "retrato" : r > 0.9 ? "quadrado" : "deitado"; };
  const listaC = (a) => (a.length < 2 ? a[0] || "" : `${a.slice(0, -1).join(", ")} e ${a[a.length - 1]}`);
  const espalharC = (a, n) => (a.length <= n ? a.slice() : Array.from({ length: n }, (_, i) => a[Math.round((i * (a.length - 1)) / (n - 1 || 1))]));
  function fonteC(g, px, o = {}) { g.font = `${o.it ? "italic " : ""}${o.p || (o.serif ? 400 : 500)} ${Math.max(1, Math.round(px))}px ${o.serif ? SERIF_C : SANS_C}`; }
  function cortarC(g, t, w) { t = String(t); if (!w || g.measureText(t).width <= w) return t; while (t.length > 1 && g.measureText(`${t}…`).width > w) t = t.slice(0, -1); return `${t.trim()}…`; }
  function linhasC(g, t, w, max = 99) {
    const pal = String(t).split(/\s+/).filter(Boolean), out = [];
    let cur = "";
    pal.forEach((p) => { const tent = cur ? `${cur} ${p}` : p; if (cur && g.measureText(tent).width > w) { out.push(cur); cur = p; } else cur = tent; });
    if (cur) out.push(cur);
    if (out.length > max) { out.length = max; out[max - 1] = cortarC(g, `${out[max - 1]}…`, w).replace(/……$/, "…"); }
    return out.map((l) => cortarC(g, l, w));
  }
  // Texto de uma linha, pelo topo. Devolve a largura desenhada.
  function txtC(g, t, x, y, px, o = {}) {
    fonteC(g, px, o);
    if (o.encolhe && o.w) { const min = px * (o.encolhe === true ? 0.7 : o.encolhe); while (g.measureText(String(t)).width > o.w && px > min) { px -= Math.max(0.5, px * 0.03); fonteC(g, px, o); } } g.fillStyle = o.cor || PC.tinta; g.textAlign = o.al || "left"; g.textBaseline = "top";
    const s = cortarC(g, t, o.w); g.fillText(s, x, y);
    const w = g.measureText(s).width; g.textAlign = "left"; g.textBaseline = "alphabetic"; return w;
  }
  // Parágrafo pelo topo; devolve a altura usada.
  function parC(g, t, x, y, px, w, o = {}) {
    fonteC(g, px, o); g.fillStyle = o.cor || PC.tinta; g.textAlign = o.al || "left"; g.textBaseline = "top";
    const lh = px * (o.lh || 1.3), ls = linhasC(g, t, w, o.max || 99);
    ls.forEach((l, i) => g.fillText(l, x, y + i * lh));
    g.textAlign = "left"; g.textBaseline = "alphabetic"; return ls.length * lh;
  }
  // Título que encolhe até caber em `max` linhas.
  function titC(g, t, x, y, px, w, o = {}) {
    if (o.umaLinha) { let q = px; fonteC(g, q, { serif: 1, ...o }); while (g.measureText(t).width > w && q > px * 0.72) { q -= px * 0.03; fonteC(g, q, { serif: 1, ...o }); } if (g.measureText(t).width <= w) return { h: parC(g, t, x, y, q, w, { serif: 1, lh: o.lh || 1.04, ...o }), px: q }; }
    let p = px; const min = o.min || px * 0.55;
    fonteC(g, p, { serif: 1, ...o });
    while ((linhasC(g, t, w).length > (o.max || 2) || palavraLongaC(g, t) > w) && p > min) { p -= Math.max(1, px * 0.04); fonteC(g, p, { serif: 1, ...o }); }
    return { h: parC(g, t, x, y, p, w, { serif: 1, lh: o.lh || 1.04, ...o }), px: p };
  }
  // Mede o título como titC, sem desenhar.
  function medirTitC(g, t, px, w, o = {}) {
    if (o.umaLinha) { let q = px; fonteC(g, q, { serif: 1, ...o }); while (g.measureText(t).width > w && q > px * 0.72) { q -= px * 0.03; fonteC(g, q, { serif: 1, ...o }); } if (g.measureText(t).width <= w) return q * (o.lh || 1.04); }
    let p = px; const min = o.min || px * 0.55;
    fonteC(g, p, { serif: 1, ...o });
    while ((linhasC(g, t, w).length > (o.max || 2) || palavraLongaC(g, t) > w) && p > min) { p -= Math.max(1, px * 0.04); fonteC(g, p, { serif: 1, ...o }); }
    return Math.min(o.max || 2, linhasC(g, t, w).length) * p * (o.lh || 1.04);
  }
  const palavraLongaC = (g, t) => Math.max(0, ...String(t).split(/\s+/).map((p) => g.measureText(p).width));
  function rrC(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
  function gradC(g, W, H, a, b) { const f = g.createLinearGradient(0, 0, W * 0.5, H); f.addColorStop(0, a); f.addColorStop(0.6, b); f.addColorStop(1, b); g.fillStyle = f; g.fillRect(0, 0, W, H); }
  function sombraC(g, blur, dy, a = 0.25) { g.shadowColor = `rgba(16,32,50,${a})`; g.shadowBlur = blur; g.shadowOffsetY = dy; }
  const semSombraC = (g) => { g.shadowColor = "transparent"; g.shadowBlur = 0; g.shadowOffsetY = 0; };
  // Foto em "cover"; sem foto, o contorno do território com o ponto do lugar.
  function cobrirC(g, im, x, y, w, h, r = 0, l = null) {
    g.save(); rrC(g, x, y, w, h, r); g.clip();
    if (im) { const k = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / k, sh = h / k; g.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, x, y, w, h); }
    else { gradC(g, w, h, PC.azul2, PC.azul); g.fillStyle = PC.azul; g.fillRect(x, y, w, h); mapaC(g, { x: x + w * 0.18, y: y + h * 0.18, w: w * 0.64, h: h * 0.64 }, l ? [l] : [], { fundo: "rgba(255,255,255,.12)", borda: "rgba(255,255,255,.55)", contorno: PC.azul }); }
    g.restore();
  }
  // Mapa do território com pinos nos lugares; `numeros` numera na ordem dada, `rota` liga os pontos.
  function mapaC(g, box, lugares, o = {}) {
    const c = CONTORNOS[pais.codigo];
    if (!c || box.w <= 0 || box.h <= 0) return [];
    const e = Math.min(box.w / c.w, box.h / c.h), ox = box.x + (box.w - c.w * e) / 2, oy = box.y + (box.h - c.h * e) / 2;
    const p = new Path2D(c.d);
    g.save(); g.translate(ox, oy); g.scale(e, e); g.fillStyle = o.fundo || PC.linha; g.fill(p);
    g.strokeStyle = o.borda || PC.tinta; g.lineWidth = (o.traco || Math.max(3, box.w * 0.008)) / e; g.lineJoin = "round"; g.stroke(p); g.restore();
    const [kk, x0, y0, e0] = c.proj;
    const pts = lugares.map((l) => coordsDoAlbum(l)).filter(Array.isArray).map(([lat, lon]) => [ox + (lon * kk - x0) * e0 * e, oy + (-lat - y0) * e0 * e]);
    const r = o.r || Math.max(7, box.w * 0.022);
    if (o.rota && pts.length > 1) {
      g.save(); g.strokeStyle = o.borda || PC.tinta; g.lineWidth = r * 0.35; g.setLineDash([r * 0.7, r * 0.6]); g.lineCap = "round";
      g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore();
    }
    pts.forEach(([x, y], i) => {
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = o.pino || PC.ouro; g.fill();
      g.lineWidth = r * 0.34; g.strokeStyle = o.contorno || o.borda || PC.tinta; g.stroke();
      if (o.numeros) { fonteC(g, r * 1.05, { p: 700 }); g.fillStyle = o.contorno || PC.tinta; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(i + 1), x, y + r * 0.05); g.textAlign = "left"; g.textBaseline = "alphabetic"; }
    });
    return pts;
  }
  function carimboC(g, cx, cy, r, cima, baixo, giro, cor) {
    g.save(); g.translate(cx, cy); g.rotate((giro * Math.PI) / 180); g.globalAlpha = 0.9; g.strokeStyle = cor; g.fillStyle = cor;
    g.lineWidth = r * 0.07; g.beginPath(); g.arc(0, 0, r * 0.95, 0, Math.PI * 2); g.stroke();
    g.lineWidth = r * 0.025; g.setLineDash([r * 0.05, r * 0.07]); g.beginPath(); g.arc(0, 0, r * 0.78, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    g.textAlign = "center"; g.textBaseline = "middle";
    let q = r * 0.24; fonteC(g, q, { p: 700 }); while (g.measureText(cima).width > r * 1.36 && q > r * 0.17) { q -= r * 0.01; fonteC(g, q, { p: 700 }); }
    let yb = r * 0.2;
    if (g.measureText(cima).width > r * 1.36 && String(cima).includes(" ")) {
      q = r * 0.19; fonteC(g, q, { p: 700 });
      while ((linhasC(g, cima, r * 1.38).length > 2 || palavraLongaC(g, cima) > r * 1.38) && q > r * 0.13) { q -= r * 0.005; fonteC(g, q, { p: 700 }); }
      const ls = linhasC(g, cima, r * 1.38, 2);
      ls.forEach((l, i) => g.fillText(l, 0, -r * 0.36 + i * q * 1.15)); yb = r * 0.26;
    } else g.fillText(cortarC(g, cima, r * 1.36), 0, -r * 0.2);
    fonteC(g, r * 0.4, { serif: 1, it: 1, p: 600 }); g.fillText(cortarC(g, baixo, r * 1.4), 0, yb);
    g.restore();
  }
  // O sol e a estrada do símbolo do Viajador.
  function solC(g, x, y, s, cor) {
    g.save(); g.translate(x, y); g.scale(s / 48, s / 48); g.lineCap = "round";
    g.fillStyle = PC.ouro; g.fill(new Path2D("M15.5 25A8.5 8.5 0 0 1 32.5 25Z"));
    g.strokeStyle = PC.ouro; g.lineWidth = 2.2; g.stroke(new Path2D("M24 10.5v3M13.2 14.4l2.1 2.1M34.8 14.4l-2.1 2.1"));
    g.strokeStyle = cor; g.lineWidth = 2.4; g.stroke(new Path2D("M5.5 26.5H42.5M20.8 26.5 12.5 42M27.2 26.5 35.5 42M24 30.5v2.6M24 36.2v4"));
    g.restore();
  }
  function marcaC(g, x, y, px, cor, al = "left") {
    fonteC(g, px, { p: 600 }); const tw = g.measureText("Viajador").width, s = px * 1.5, gap = px * 0.35;
    const x0 = al === "right" ? x - tw - s - gap : al === "center" ? x - (tw + s + gap) / 2 : x;
    solC(g, x0, y - px * 0.3, s, cor); txtC(g, "Viajador", x0 + s + gap, y, px, { p: 600, cor });
  }
  // Grade que cabe na área: devolve a largura do item e a posição de cada um, centralizado.
  function encaixarC(area, n, cols, asp, extra = 0, gap = 0, topo = false) {
    cols = Math.max(1, Math.min(cols, n)); const rows = Math.ceil(n / cols);
    const w = Math.max(10, Math.min((area.w - gap * (cols - 1)) / cols, ((area.h - gap * (rows - 1)) / rows - extra) / asp));
    const h = w * asp + extra, gw = cols * w + (cols - 1) * gap, gh = rows * h + (rows - 1) * gap;
    const x0 = area.x + (area.w - gw) / 2, y0 = topo ? area.y : area.y + (area.h - gh) / 2;
    return { w, h, pos: (i) => { const r = Math.floor(i / cols), noRow = Math.min(cols, n - r * cols), xr = area.x + (area.w - (noRow * w + (noRow - 1) * gap)) / 2; return { x: xr + (i % cols) * (w + gap), y: y0 + r * (h + gap) }; }, x0 };
  }
  // Figurinha de papel: foto, nome, número e data. `inclina` gira no centro.
  function cromoC(g, v, x, y, w, inclina = 0) {
    const pad = w * 0.06, fw = w - pad * 2, fh = fw * 1.25, h = pad + fh + w * 0.24;
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate((inclina * Math.PI) / 180); g.translate(-w / 2, -h / 2);
    sombraC(g, w * 0.08, w * 0.03, 0.2); g.fillStyle = "#FFFFFF"; rrC(g, 0, 0, w, h, w * 0.05); g.fill(); semSombraC(g);
    cobrirC(g, v.im, pad, pad, fw, fh, w * 0.03, v.l);
    txtC(g, v.curto, pad, pad + fh + w * 0.04, w * 0.085, { p: 600, w: fw, encolhe: 0.8 });
    txtC(g, `${v.cod} · ${v.br}`, pad, pad + fh + w * 0.14, w * 0.068, { cor: PC.suave, w: fw });
    g.restore(); return h;
  }
  const alturaCromoC = (w) => w * 0.06 + (w * 0.88) * 1.25 + w * 0.24;
  // Selo picotado, desenhado à parte para recortar o picote.
  function seloC(v, w) {
    const pad = w * 0.09, fw = w - pad * 2, fh = fw * 1.25, h = Math.round(pad + fh + w * 0.2 + pad * 0.6);
    const cv = document.createElement("canvas"); cv.width = Math.round(w); cv.height = h;
    const g = cv.getContext("2d");
    g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "destination-out";
    const d = w / Math.max(6, Math.round(w / (w * 0.085))), rr = d * 0.3;
    for (let x = d / 2; x < w; x += d) [0, h].forEach((y) => { g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); });
    for (let y = d / 2; y < h; y += d) [0, w].forEach((x) => { g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); });
    g.globalCompositeOperation = "source-over";
    cobrirC(g, v.im, pad, pad, fw, fh, 0, v.l);
    const ty = pad + fh + w * 0.05;
    fonteC(g, w * 0.07, { p: 700 }); const cw = g.measureText(v.cod).width;
    txtC(g, v.cod, w - pad, ty, w * 0.07, { p: 700, cor: PC.verm, al: "right" });
    txtC(g, v.curto, pad, ty, w * 0.075, { p: 600, cor: PC.azul, w: fw - cw - w * 0.04, encolhe: 0.72 });
    return cv;
  }
  function desenharSeloC(g, v, x, y, w, giro) {
    const s = seloC(v, w);
    g.save(); g.translate(x + w / 2, y + s.height / 2); g.rotate((giro * Math.PI) / 180);
    sombraC(g, w * 0.06, w * 0.025, 0.2); g.drawImage(s, -w / 2, -s.height / 2); g.restore();
    return s.height;
  }
  const alturaSeloC = (w) => Math.round(w * 0.09 + (w * 0.82) * 1.25 + w * 0.2 + w * 0.054);

  // O que a viagem tem para contar: lugares colados em ordem de data, dias, cidades.
  const fotosC = new Map();
  const curtoC = (nome) => nome.split(" & ")[0].split(" — ")[0].trim();
  // Com foto primeiro (as próprias antes), sem perder a ordem da viagem.
  const comFotoC = (vis, n) => { const a = vis.filter((v) => v.im), b = vis.filter((v) => !v.im); return a.length >= n ? espalharC(a, n) : [...a, ...b.slice(0, n - a.length)].sort((x, y) => vis.indexOf(x) - vis.indexOf(y)); };
  async function viagemAlbum() {
    const todos = todosDoAlbum();
    const R = recorteAlbum();
    const cidadeDe = (l) => (pais.lugares.find((x) => x.itens.includes(l)) || {}).cidade || "";
    const vis = R.itens.filter((l) => jaFui[l.nome])
      .sort((a, b) => jaFui[a.nome].localeCompare(jaFui[b.nome]) || todos.indexOf(a) - todos.indexOf(b))
      .map((l) => {
        const gd = guiaDoLugarAlbum(l);
        return { l, nome: l.nome, curto: curtoC(l.nome), cidade: cidadeDe(l), data: jaFui[l.nome], br: dataBrAlbum(jaFui[l.nome]).slice(0, 5),
          cod: codigoFig(l, todos), foto: fotoDoAlbum(l), propria: fotosProprias.has(l.nome), resumo: (gd && gd.resumo) || String(l.dica || "").split(/(?<=\.)\s/)[0] };
      });
    await Promise.all(vis.map(async (v) => {
      if (!v.foto) { v.im = null; return; }
      if (!fotosC.has(v.foto)) fotosC.set(v.foto, await carregarImg(v.foto));
      v.im = fotosC.get(v.foto);
    }));
    const datas = [...new Set(vis.map((v) => v.data))];
    const ms = (d) => Date.parse(`${d}T12:00:00Z`);
    const numerar = datas.length > 0 && (ms(datas[datas.length - 1]) - ms(datas[0])) / 864e5 <= 30;
    const dias = datas.map((d) => {
      const it = vis.filter((v) => v.data === d), n = Math.round((ms(d) - ms(datas[0])) / 864e5) + 1;
      const conta = {}; it.forEach((v) => { conta[v.cidade] = (conta[v.cidade] || 0) + 1; });
      return { data: d, br: dataBrAlbum(d).slice(0, 5), n, curto: numerar ? `Dia ${n}` : dataBrAlbum(d), rot: numerar ? `Dia ${n} · ${dataBrAlbum(d).slice(0, 5)}` : dataBrAlbum(d), itens: it, cidade: Object.keys(conta).sort((a, b) => conta[b] - conta[a])[0] };
    });
    const cidades = []; vis.forEach((v) => { if (!cidades.includes(v.cidade)) cidades.push(v.cidade); });
    const d0 = datas[0] || "", d1 = datas[datas.length - 1] || "";
    const periodo = !d0 ? "" : d0 === d1 ? dataBrAlbum(d0).slice(0, 5) : d0.slice(0, 7) === d1.slice(0, 7) ? `${d0.slice(8)} a ${dataBrAlbum(d1).slice(0, 5)}` : d0.slice(0, 4) === d1.slice(0, 4) ? `${dataBrAlbum(d0).slice(0, 5)} a ${dataBrAlbum(d1).slice(0, 5)}` : `${dataBrAlbum(d0)} a ${dataBrAlbum(d1)}`;
    const m0 = d0 ? MESES_C[Number(d0.slice(5, 7)) - 1] : "", m1 = d1 ? MESES_C[Number(d1.slice(5, 7)) - 1] : "";
    const mes = m0 === m1 ? m0 : `${m0} a ${m1}`;
    const em = R.x ? "em" : CONTRAI.em[pais.artigo] || "em";
    const rotulo = R.x ? R.x.cidade : pais.nome;
    const destaque = [...vis].reverse().find((v) => v.propria && v.im) || [...vis].reverse().find((v) => v.im) || vis[vis.length - 1];
    const grupo = pais.rotuloCidades || ["cidade", "cidades"];
    return { R, x: R.x, vis, dias, numerar, cidades, periodo, mes, rotulo, emRotulo: `${em} ${rotulo}`, destaque, total: R.itens.length, todos, grupo };
  }
  // Dia do lugar no texto curto ("Dia 2" ou a data).
  const diaDeC = (V, v) => { const d = V.dias.find((x) => x.data === v.data); return d ? d.curto : v.br; };
  const contagemC = (V) => `${plural(V.vis.length, "lugar", "lugares")} de ${V.total}`;

  // C1 · Passaporte carimbado
  function postPassaporte(g, W, H, V) {
    const u = W / 100, p = 8 * u, alto = formaC(W, H) === "alto";
    gradC(g, W, H, PC.azul2, PC.azul);
    txtC(g, `Viajador · ${V.rotulo}`, p, 8 * u, 4.4 * u, { p: 600, cor: PC.ouro, w: W - 2 * p });
    const yC = H - 8 * u - 4.6 * u;
    txtC(g, `${contagemC(V)}${V.periodo ? ` · ${V.periodo}` : ""}`, p, yC, 4.6 * u, { cor: "#FFFFFF", w: W - 2 * p });
    const tPx = 12 * u, yT = yC - 2.6 * u - tPx;
    txtC(g, NOME_ALBUM, p, yT, tPx, { serif: 1, it: 1, cor: "#FFFFFF", w: W - 2 * p });
    const st = (V.cidades.length > 1
      ? V.cidades.slice(-3).map((c) => ({ cima: c, baixo: V.vis.find((v) => v.cidade === c).br }))
      : V.vis.slice(-3).map((v) => ({ cima: v.curto, baixo: v.br })));
    const r = (alto ? 13 : 10.5) * u, yS = yT - 5 * u - r, tot = st.length * 2 * r + (st.length - 1) * 3 * u;
    st.forEach((s, i) => carimboC(g, (W - tot) / 2 + r + i * (2 * r + 3 * u), yS + [0, -1.5, 1][i] * u, r, s.cima, s.baixo, [-8, 6, -3][i], PC.ouro));
    const top = 8 * u + 4.4 * u + 5 * u;
    mapaC(g, { x: p, y: top, w: W - 2 * p, h: yS - r - 5 * u - top }, V.vis.map((v) => v.l), { fundo: "#2A4C86", borda: PC.ouro, contorno: PC.azul, r: 2.2 * u });
  }
  // C2 · Página do álbum
  function postPagina(g, W, H, V) {
    const u = W / 100, f = formaC(W, H);
    g.fillStyle = PC.papel; g.fillRect(0, 0, W, H);
    const pag = V.x || [...pais.lugares].sort((a, b) => b.itens.filter((l) => jaFui[l.nome]).length - a.itens.filter((l) => jaFui[l.nome]).length)[0];
    const itens = pag.itens, k = itens.filter((l) => jaFui[l.nome]).length;
    const kTxt = `${k} de ${itens.length}`;
    fonteC(g, 3.8 * u, { p: 600 }); const kw = g.measureText(kTxt).width;
    txtC(g, pag.cidade, 6 * u, 7 * u, 9 * u, { serif: 1, w: W - 12 * u - kw - 4 * u });
    txtC(g, kTxt, W - 6 * u, 10 * u, 3.8 * u, { p: 600, cor: PC.suave, al: "right" });
    const cols = f === "alto" ? 3 : 4, slots = cols * (f === "alto" ? 4 : f === "retrato" ? 3 : 2);
    const coladas = itens.filter((l) => jaFui[l.nome]), vagas = itens.filter((l) => !jaFui[l.nome]);
    const mostra = [...coladas, ...vagas].slice(0, slots);
    const area = { x: 6 * u, y: 7 * u + 9 * u * 1.25 + 4 * u, w: W - 12 * u, h: 0 };
    area.h = H - 7 * u - 3.4 * u - 4 * u - area.y;
    const G = encaixarC(area, mostra.length, cols, alturaCromoC(1), 0, 2.4 * u, true);
    mostra.forEach((l, i) => {
      const { x, y } = G.pos(i);
      const v = V.vis.find((q) => q.l === l) || (jaFui[l.nome] ? { l, curto: curtoC(l.nome), cod: codigoFig(l, V.todos), br: dataBrAlbum(jaFui[l.nome]).slice(0, 5), im: null } : null);
      if (v) { cromoC(g, v, x, y, G.w); return; }
      g.save(); g.strokeStyle = PC.traco; g.lineWidth = 0.5 * u; g.setLineDash([1.6 * u, 1.1 * u]); rrC(g, x, y, G.w, G.h, G.w * 0.05); g.stroke(); g.restore();
      txtC(g, codigoFig(l, V.todos), x + G.w / 2, y + G.h / 2 - G.w * 0.06, G.w * 0.11, { p: 600, cor: "#9AA3AF", al: "center" });
    });
    txtC(g, `Viajador · álbum ${prep(pais, "de")}`, 6 * u, H - 7 * u - 3.4 * u, 3.4 * u, { cor: PC.suave, w: W * 0.6 });
    txtC(g, k === itens.length ? "Página completa" : `Faltam ${itens.length - k}`, W - 6 * u, H - 7 * u - 3.4 * u, 3.4 * u, { cor: PC.suave, al: "right" });
  }
  // C3 · Carrossel da viagem: capa, uma lâmina por cidade (ou por lugar) e a lista.
  function postCarrossel(W, H, V) {
    const u = W / 100, novo = () => { const cv = document.createElement("canvas"); cv.width = W; cv.height = H; return cv; };
    const out = [];
    const grupos = V.cidades.length > 1
      ? V.cidades.map((c) => { const it = V.vis.filter((v) => v.cidade === c); return { tit: c, it, sub: listaC(it.map((v) => v.curto)) }; })
      : V.vis.map((v) => ({ tit: v.curto, it: [v], sub: v.cidade }));
    const laminas = grupos.slice(0, 6);
    let cv = novo(), g = cv.getContext("2d");
    gradC(g, W, H, PC.azul2, PC.azul);
    txtC(g, `Arraste · ${V.cidades.length > 1 ? plural(V.cidades.length, V.grupo[0], V.grupo[1]) : plural(V.vis.length, "lugar", "lugares")}`, 8 * u, H - 8 * u - 4.4 * u, 4.4 * u, { p: 600, cor: PC.ouro });
    const t = { h: medirTitC(g, V.rotulo, 11 * u, W - 16 * u, { it: 1, max: 2 }) };
    const yT = H - 8 * u - 4.4 * u - 2.4 * u - t.h;
    titC(g, V.rotulo, 8 * u, yT, 11 * u, W - 16 * u, { it: 1, cor: "#FFFFFF", max: 2 });
    marcaC(g, 8 * u, 8 * u, 3.6 * u, "#FFFFFF");
    mapaC(g, { x: 8 * u, y: 18 * u, w: W - 16 * u, h: yT - 24 * u }, V.vis.map((v) => v.l), { fundo: "#2A4C86", borda: PC.ouro, contorno: PC.azul, r: 2 * u, rota: true });
    out.push(cv);
    laminas.forEach((gr) => {
      cv = novo(); g = cv.getContext("2d");
      const v = gr.it.find((q) => q.propria && q.im) || gr.it.find((q) => q.im) || gr.it[0];
      cobrirC(g, v.im, 0, 0, W, H, 0, v.l);
      const f = g.createLinearGradient(0, H * 0.42, 0, H); f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(1, "rgba(0,0,0,.78)"); g.fillStyle = f; g.fillRect(0, 0, W, H);
      fonteC(g, 3.8 * u); const nSub = Math.min(2, linhasC(g, gr.sub, W - 16 * u).length), hSub = nSub * 3.8 * u * 1.35;
      parC(g, gr.sub, 8 * u, H - 8 * u - hSub, 3.8 * u, W - 16 * u, { cor: "#E8EEF8", max: 2, lh: 1.35 });
      const yTit = H - 8 * u - hSub - 2 * u - medirTitC(g, gr.tit, 10 * u, W - 16 * u, { max: 2 });
      titC(g, gr.tit, 8 * u, yTit, 10 * u, W - 16 * u, { cor: "#FFFFFF", max: 2 });
      txtC(g, diaDeC(V, gr.it[0]) === gr.it[0].br ? gr.it[0].br : `${diaDeC(V, gr.it[0])} · ${gr.it[0].br}`, 8 * u, yTit - 6 * u, 4 * u, { p: 600, cor: PC.ouro });
      out.push(cv);
    });
    cv = novo(); g = cv.getContext("2d");
    g.fillStyle = PC.papel; g.fillRect(0, 0, W, H);
    txtC(g, plural(V.vis.length, "lugar", "lugares"), 8 * u, 8 * u, 9 * u, { serif: 1 });
    const lh = 4.2 * u * 2, y0 = 8 * u + 9 * u * 1.3 + 4 * u, cabe = Math.floor((H - 12 * u - y0) / lh);
    const lista = V.vis.length > cabe ? V.vis.slice(0, cabe - 1) : V.vis;
    lista.forEach((v, i) => {
      const y = y0 + i * lh;
      fonteC(g, 4.2 * u); const dw = g.measureText(v.br).width;
      txtC(g, v.curto, 8 * u, y, 4.2 * u, { w: W - 16 * u - dw - 4 * u });
      txtC(g, v.br, W - 8 * u, y, 4.2 * u, { cor: PC.suave, al: "right" });
      g.fillStyle = PC.linha; g.fillRect(8 * u, y + 4.2 * u * 1.55, W - 16 * u, 2);
    });
    if (lista.length < V.vis.length) txtC(g, `e mais ${plural(V.vis.length - lista.length, "lugar", "lugares")}`, 8 * u, y0 + lista.length * lh, 4.2 * u, { cor: PC.suave });
    marcaC(g, 8 * u, H - 8 * u - 3.4 * u, 3.4 * u, PC.tinta);
    out.push(cv);
    return out;
  }
  // C4 · Figurinhas: uma imagem 512×512 por lugar, fundo transparente.
  function postFigurinhas(W, H, V) {
    return [...V.vis].reverse().slice(0, 12).map((v) => {
      const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      const g = cv.getContext("2d"), m = W * 0.06, w = W - 2 * m, pad = w * 0.06, nomePx = w * 0.085;
      fonteC(g, nomePx, { p: 700 }); const ls = linhasC(g, v.curto, w - 2 * pad, 2), nh = ls.length * nomePx * 1.15;
      sombraC(g, W * 0.04, W * 0.016, 0.28); g.fillStyle = "#FFFFFF"; rrC(g, m, m, w, w, w * 0.1); g.fill(); semSombraC(g);
      const fh = w - pad * 2 - nh - pad * 0.6;
      cobrirC(g, v.im, m + pad, m + pad, w - 2 * pad, fh, w * 0.06, v.l);
      parC(g, v.curto, W / 2, m + pad + fh + pad * 0.5, nomePx, w - 2 * pad, { p: 700, cor: PC.azul, al: "center", max: 2, lh: 1.15 });
      return cv;
    });
  }
  // C5 · Cheguei
  function postCheguei(g, W, H, V) {
    const u = W / 100, f = formaC(W, H), v = [...V.vis].reverse().find((q) => q.im) || V.vis[V.vis.length - 1], deitado = f === "deitado", s = deitado ? 0.5 : f === "quadrado" ? 0.8 : 1;
    g.fillStyle = PC.fundo; g.fillRect(0, 0, W, H);
    const kick = `Cheguei · ${v.br}`, linha = `Figurinha ${v.cod} colada no álbum. ${V.vis.length} de ${V.total}.`;
    if (deitado) {
      const fw = W * 0.55; cobrirC(g, v.im, 0, 0, fw, H, 0, v.l);
      const x = fw + 5 * u * s * 1.4, w = W - x - 5 * u;
      const mc = v.im ? 13 * u * s * 1.4 : 0;
      if (mc) { g.save(); sombraC(g, 2 * u, u * 0.6, 0.2); g.fillStyle = "#FFFFFF"; rrC(g, x, H * 0.12, mc, mc, mc * 0.1); g.fill(); g.restore(); mapaC(g, { x: x + mc * 0.1, y: H * 0.12 + mc * 0.1, w: mc * 0.8, h: mc * 0.8 }, [v.l], { r: mc * 0.07 }); }
      let y = H * 0.12 + mc + 4 * u * s;
      txtC(g, kick, x, y, 4.6 * u * s, { p: 600, cor: PC.azul2 }); y += 4.6 * u * s * 1.6;
      y += titC(g, v.curto, x, y, 11 * u * s, w, { max: 3 }).h + 2 * u * s;
      parC(g, linha, x, y, 4.2 * u * s, w, { cor: PC.suave, max: 2 });
      return;
    }
    const ph = H * (f === "alto" ? 0.58 : f === "retrato" ? 0.54 : 0.5);
    cobrirC(g, v.im, 0, 0, W, ph, 0, v.l);
    const mc = 26 * u * s, my = ph + 9 * u * s - mc;
    if (v.im) { g.save(); sombraC(g, 5 * u, 2 * u, 0.2); g.fillStyle = "#FFFFFF"; rrC(g, 7 * u, my, mc, mc, 3 * u); g.fill(); g.restore(); mapaC(g, { x: 7 * u + 2 * u, y: my + 2 * u, w: mc - 4 * u, h: mc - 4 * u }, [v.l], { r: 1.8 * u * s }); }
    let y = v.im ? ph + 9 * u * s + 5 * u * s : ph + 7 * u * s;
    txtC(g, kick, 8 * u, y, 4.6 * u * s, { p: 600, cor: PC.azul2 });
    marcaC(g, W - 8 * u, y + 0.6 * u * s, 3.4 * u * s, PC.tinta, "right"); y += 4.6 * u * s * 1.55;
    y += titC(g, v.curto, 8 * u, y, 11 * u * s, W - 16 * u, { max: f === "alto" ? 3 : 2 }).h + 2 * u * s;
    parC(g, linha, 8 * u, y, 4.2 * u * s, W - 16 * u, { cor: PC.suave, max: 2 });
  }
  // C6 · Placar da viagem (sem porcentagem: lugares, cidades e dias)
  function postPlacar(g, W, H, V) {
    const f = formaC(W, H), deitado = f === "deitado" || f === "quadrado", u = (W / 100) * (f === "quadrado" ? 1.2 : 1);
    g.fillStyle = PC.noite; g.fillRect(0, 0, W, H);
    const nums = V.x
      ? [[V.vis.length, V.vis.length === 1 ? "lugar" : "lugares"], [V.dias.length, V.dias.length === 1 ? "dia" : "dias"], [V.total - V.vis.length, "faltam"]]
      : [[V.vis.length, V.vis.length === 1 ? "lugar" : "lugares"], [V.cidades.length, V.cidades.length === 1 ? V.grupo[0] : V.grupo[1]], [V.dias.length, V.dias.length === 1 ? "dia" : "dias"]];
    const frase = `${listaC(V.vis.slice(-3).map((v) => v.curto))} já no álbum.`;
    const mapa = (box) => mapaC(g, box, V.vis.map((v) => v.l), { fundo: "#22386A", borda: PC.ouro, contorno: PC.noite, r: Math.max(8, box.w * 0.03) });
    const placar = (x, y, w, np, lp) => {
      const cw = w / 3;
      nums.forEach(([n, r], i) => { txtC(g, String(n), x + i * cw, y, np, { serif: 1, cor: "#FFFFFF", w: cw - 2.5 * u, encolhe: 0.55 }); txtC(g, r, x + i * cw, y + np * 1.08, lp, { cor: PC.nevoa, w: cw - u }); });
      return np * 1.08 + lp * 1.4;
    };
    if (deitado) {
      const x = 6 * u, w = W * 0.52;
      let y = H * 0.16;
      txtC(g, `Viajador · ${V.rotulo}`, x, y, 2.2 * u, { p: 600, cor: PC.ouro, w }); y += 2.2 * u * 2.2;
      y += placar(x, y, w, 8.5 * u, 1.9 * u) + 3 * u;
      parC(g, frase, x, y, 2.2 * u, w, { cor: PC.nevoa, max: 3, lh: 1.4 });
      mapa({ x: W * 0.62, y: H * 0.08, w: W * 0.33, h: H * 0.84 });
      return;
    }
    const p = 8 * u;
    txtC(g, `Viajador · ${V.rotulo}`, p, p, 4.2 * u, { p: 600, cor: PC.ouro, w: W - 2 * p });
    fonteC(g, 4.2 * u); const nf = Math.min(3, linhasC(g, frase, W - 2 * p).length);
    const hFr = nf * 4.2 * u * 1.4, hPl = 17 * u * 1.08 + 3.8 * u * 1.4;
    const yF = H - p - hFr, yP = yF - 4 * u - hPl;
    placar(p, yP, W - 2 * p, 17 * u, 3.8 * u);
    parC(g, frase, p, yF, 4.2 * u, W - 2 * p, { cor: PC.nevoa, max: 3, lh: 1.4 });
    mapa({ x: p, y: p + 4.2 * u + 6 * u, w: W - 2 * p, h: yP - 6 * u - (p + 10.2 * u) });
  }
  // C7 · Diário de bordo: um dia, uma foto.
  function postDiario(g, W, H, V) {
    const u = W / 100, f = formaC(W, H), deitado = f === "deitado", s = deitado ? 0.45 : 1;
    g.fillStyle = PC.papel; g.fillRect(0, 0, W, H);
    const p = (deitado ? 4.5 : 7) * u;
    fonteC(g, 3.6 * u * s, { p: 500 });
    const mw = 3.6 * u * s * 6;
    titC(g, `Diário de bordo · ${V.rotulo}`, p, p, (deitado ? 4.6 : 8) * u, W - 2 * p - mw - 2 * u, { max: 1 });
    marcaC(g, W - p, p + u * s, 3.6 * u * s * (deitado ? 1.6 : 1), PC.tinta, "right");
    const n = 4, cols = deitado ? 4 : 2;
    const dias = espalharC(V.dias, n);
    const pill = (deitado ? 1.7 : 3.4) * u, pillH = pill * 2;
    const top = p + (deitado ? 4.6 : 8) * u * 1.3 + 3 * u * s * 2;
    const G = encaixarC({ x: p, y: top, w: W - 2 * p, h: H - p - top }, dias.length, cols, alturaCromoC(1), pillH + 1.4 * u, (deitado ? 2.4 : 4) * u);
    if (deitado && dias.length > 1) { g.save(); g.strokeStyle = PC.traco; g.lineWidth = 0.3 * u; g.setLineDash([u, 0.8 * u]); const y = G.pos(0).y + pillH / 2; g.beginPath(); g.moveTo(p, y); g.lineTo(W - p, y); g.stroke(); g.restore(); }
    dias.forEach((d, i) => {
      const { x, y } = G.pos(i);
      let pp = pill; fonteC(g, pp, { p: 600 }); while (g.measureText(d.rot).width + pp * 1.6 > G.w && pp > pill * 0.6) { pp -= pill * 0.04; fonteC(g, pp, { p: 600 }); }
      const tw = Math.min(g.measureText(d.rot).width + pp * 1.6, G.w);
      g.fillStyle = PC.azul; rrC(g, x, y, tw, pillH, pillH / 2); g.fill();
      txtC(g, d.rot, x + pp * 0.8, y + (pillH - pp) / 2, pp, { p: 600, cor: "#FFFFFF", w: tw - pp * 1.6 + 2 });
      const v = d.itens.find((q) => q.propria && q.im) || d.itens.find((q) => q.im) || d.itens[0];
      cromoC(g, v, x, y + pillH + 1.4 * u, G.w, [-2, 1.5, -1, 2, -1.5, 1][i]);
    });
  }
  // C8 · Mapa-pôster
  function postPoster(g, W, H, V) {
    const u = W / 100, p = 7 * u;
    g.fillStyle = PC.creme; g.fillRect(0, 0, W, H);
    txtC(g, `${V.rotulo}${V.mes ? ` · ${V.mes}` : ""}`, p, 8 * u, 3.6 * u, { p: 600, cor: PC.verm, w: W - 2 * p });
    txtC(g, NOME_ALBUM, p, 8 * u + 3.6 * u * 1.5, 10 * u, { serif: 1, it: 1, w: W - 2 * p });
    const lh = 3.1 * u * 1.7, maxN = Math.max(2, Math.floor((H * 0.3) / lh) * 2);
    const lista = V.vis.length > maxN ? V.vis.slice(0, maxN - 1) : V.vis, resto = V.vis.length - lista.length;
    const linhas = Math.ceil((lista.length + (resto ? 1 : 0)) / 2), yL = H - 8 * u - linhas * lh;
    const cw = (W - 2 * p - 4 * u) / 2;
    lista.forEach((v, i) => {
      const x = p + (i >= linhas ? cw + 4 * u : 0), y = yL + (i % linhas) * lh;
      const nw = txtC(g, String(i + 1), x, y, 3.1 * u, { p: 700, cor: PC.verm });
      txtC(g, v.curto, x + Math.max(nw, 3.6 * u) + 1.4 * u, y, 3.1 * u, { w: cw - 6 * u });
    });
    if (resto) { const i = lista.length; txtC(g, `e mais ${resto}`, p + (i >= linhas ? cw + 4 * u : 0), yL + (i % linhas) * lh, 3.1 * u, { cor: PC.suave }); }
    const top = 8 * u + 3.6 * u * 1.5 + 10 * u * 1.3 + 3 * u;
    mapaC(g, { x: p, y: top, w: W - 2 * p, h: yL - 4 * u - top }, V.vis.map((v) => v.l), V.vis.length <= 12 ? { fundo: PC.linha, r: 2.3 * u, numeros: true } : { fundo: PC.linha, r: 1.3 * u, pino: PC.verm, contorno: "#FFFFFF" });
  }
  // C9 · Cartão-postal
  function postPostal(g, W, H, V) {
    const u = W / 100, v = V.destaque, deitado = formaC(W, H) === "deitado";
    g.fillStyle = PC.papel; g.fillRect(0, 0, W, H);
    const selo = (x, y, w) => {
      g.save(); g.translate(x + w / 2, y + w * 0.625); g.rotate((4 * Math.PI) / 180);
      sombraC(g, w * 0.12, w * 0.06, 0.25); g.fillStyle = "#FFFFFF"; g.fillRect(-w / 2, -w * 0.625, w, w * 1.25); semSombraC(g);
      g.fillStyle = PC.azul; g.fillRect(-w / 2 + w * 0.08, -w * 0.625 + w * 0.08, w * 0.84, w * 1.09);
      solC(g, -w * 0.4, -w * 0.4, w * 0.8, "#FFFFFF"); g.restore();
    };
    if (deitado) {
      const p = 3 * u, fw = W * 0.6;
      cobrirC(g, v.im, p, p, fw, H - 2 * p, u * 0.6, v.l); selo(p + fw - 11 * u, p + 2 * u, 9 * u);
      const x = p + fw + 4 * u, w = W - x - p;
      let y = H * 0.2;
      txtC(g, v.cidade, x, y, 2 * u, { p: 600, cor: PC.suave, w }); y += 2 * u * 1.6;
      titC(g, v.curto, x, y, 5.4 * u, w, { it: 1, max: 3 });
      carimboC(g, W - p - 9 * u, H - p - 10 * u, 8.5 * u, v.cidade.split(" ")[0], v.br, -12, PC.azul2);
      return;
    }
    const p = 5 * u, base = 30 * u, ph = H - 2 * p - 4 * u - base;
    cobrirC(g, v.im, p, p, W - 2 * p, ph, u, v.l); selo(W - p - 20 * u, p + 3 * u, 17 * u);
    const r = 14 * u, w = W - 2 * p - 2 * r - 3 * u;
    carimboC(g, W - p - r, H - p - r - u, r, v.cidade.split(" ")[0], v.br, -12, PC.azul2);
    const yT = H - p - u - medirTitC(g, v.curto, 10.5 * u, w, { it: 1, max: 2 });
    titC(g, v.curto, p, yT, 10.5 * u, w, { it: 1, max: 2 });
    txtC(g, v.cidade, p, yT - 3.6 * u * 1.6, 3.6 * u, { p: 600, cor: PC.suave, w });
  }
  // C10 · Bilhete de viagem
  function postBilhete(g, W, H, V) {
    const f = formaC(W, H), deitado = f === "deitado", u = (W / 100) * (deitado ? 0.55 : 1), p = 5 * u;
    g.fillStyle = PC.ouro; g.fillRect(0, 0, W, H);
    txtC(g, "Bilhete de viagem", p, 6 * u, 9 * u, { serif: 1, cor: PC.azul, w: W - 2 * p });
    let ty = 6 * u + 9 * u * 1.15 + 4 * u, th = H - ty - 6 * u;
    if (f === "alto") { th = Math.min(th - 8 * u, (W - 2 * p) * 1.2); ty += (H - ty - 8 * u - th) / 2; marcaC(g, W / 2, H - 6 * u - 3.4 * u, 3.4 * u, PC.azul, "center"); }
    const tw = W - 2 * p, k = Math.min(tw, th * 1.2), stub = tw * 0.34;
    g.save(); sombraC(g, 4 * u, 2 * u, 0.3); g.fillStyle = PC.azul; rrC(g, p, ty, tw, th, k * 0.033); g.fill(); g.restore();
    const v = V.destaque;
    g.save(); rrC(g, p, ty, tw, th, k * 0.033); g.clip(); cobrirC(g, v.im, p + tw - stub, ty, stub, th, 0, v.l); g.restore();
    const xd = p + tw - stub;
    g.save(); g.strokeStyle = PC.ouro; g.lineWidth = k * 0.006; g.setLineDash([k * 0.016, k * 0.012]); g.beginPath(); g.moveTo(xd, ty + k * 0.03); g.lineTo(xd, ty + th - k * 0.03); g.stroke(); g.restore();
    g.fillStyle = PC.ouro; [ty, ty + th].forEach((y) => { g.beginPath(); g.arc(xd, y, k * 0.025, 0, Math.PI * 2); g.fill(); });
    const rota = (V.cidades.length > 1 ? V.cidades : V.vis.map((v2) => v2.curto));
    const paradas = rota.length > 4 ? [...rota.slice(0, 3), `e mais ${rota.length - 3}`] : rota;
    const x = p + k * 0.055, w = tw - stub - k * 0.11;
    const cp = k * 0.072, kh = k * 0.038, sp = k * 0.056, rowH = cp * 1.2;
    const bloco = kh * 1.2 + k * 0.04 + paradas.length * rowH + k * 0.045 + sp * 1.1 + kh * 1.3;
    let y = ty + (th - bloco) / 2;
    txtC(g, `Viajador · ${pais.nome}`, x, y, kh, { p: 600, cor: PC.ouro, w }); y += kh * 1.2 + k * 0.04;
    paradas.forEach((c, i) => {
      const rr = k * 0.014, cx = x + rr + k * 0.004, cy = y + rowH * 0.5;
      g.beginPath(); g.arc(cx, cy, rr, 0, Math.PI * 2); g.lineWidth = k * 0.006; g.strokeStyle = PC.ouro; g.stroke();
      if (i === paradas.length - 1) { g.fillStyle = PC.ouro; g.fill(); }
      txtC(g, c, x + rr * 2 + k * 0.022, y + rowH * 0.08, cp, { serif: 1, cor: "#FFFFFF", w: w - rr * 2 - k * 0.022, encolhe: 0.68 });
      y += rowH;
    });
    y += k * 0.045;
    const stats = [[V.periodo, "datas"], [String(V.vis.length), V.vis.length === 1 ? "lugar" : "lugares"]];
    let sx = x;
    stats.forEach(([a, b]) => {
      const aw = txtC(g, a, sx, y, sp, { p: 600, cor: "#FFFFFF", w: w * 0.62 });
      txtC(g, b, sx, y + sp * 1.1, kh, { cor: PC.nevoa });
      sx += Math.max(aw, k * 0.12) + k * 0.06;
    });
  }
  // Polaroide com fita: foto quadrada e legenda "Lugar, dd/mm".
  function polaroideC(g, v, x, y, w, giro) {
    const h = w * 1.138;
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate((giro * Math.PI) / 180); g.translate(-w / 2, -h / 2);
    sombraC(g, w * 0.07, w * 0.03, 0.22); g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, w, h); semSombraC(g);
    cobrirC(g, v.im, w * 0.062, w * 0.062, w * 0.876, w * 0.876, 0, v.l);
    txtC(g, `${v.curto}, ${v.br}`, w * 0.062, w * 0.062 + w * 0.876 + w * 0.05, w * 0.105, { serif: 1, it: 1, w: w * 0.876, encolhe: 0.62 });
    g.save(); g.translate(w / 2, 0); g.rotate((-giro * 1.4 * Math.PI) / 180); g.fillStyle = "rgba(242,201,107,.78)"; g.fillRect(-w * 0.19, -w * 0.05, w * 0.38, w * 0.11); g.restore();
    g.restore();
    return h;
  }
  // C11 · Polaroides
  function postPolaroides(g, W, H, V) {
    const u = W / 100, f = formaC(W, H), p = 6 * u;
    g.fillStyle = PC.mural; g.fillRect(0, 0, W, H);
    const SL = {
      retrato: { w: 42 * u, s: [[0, 0, -7], [1, 0.15, 5], [0.42, 1, -3]] },
      quadrado: { w: 37 * u, s: [[0, 0, -6], [1, 0.1, 5], [0.45, 1, -3]] },
      alto: { w: 44 * u, s: [[0, 0, -6], [1, 0.33, 5], [0.02, 0.67, 4], [0.98, 1, -4]] },
      deitado: { w: Math.min(W * 0.27, (H - 2 * p) / 1.3), s: [[0, 0.15, -5], [0.5, 0.85, 4], [1, 0.25, -2]] },
    }[f];
    const fotos = comFotoC(V.vis, SL.s.length);
    const w = SL.w, h = w * 0.062 + w * 0.876 + w * 0.2;
    const rodape = f === "alto" ? 12 * u : 0;
    fotos.forEach((v, i) => {
      const [fx, fy, giro] = SL.s[i];
      polaroideC(g, v, p + fx * (W - 2 * p - w), p + fy * (H - 2 * p - h - rodape), w, giro);
    });
    if (f === "alto") txtC(g, `${V.rotulo}${V.mes ? ` · ${V.mes}` : ""}`, W / 2, H - p - 6 * u, 6 * u, { serif: 1, it: 1, al: "center", w: W - 2 * p });
    marcaC(g, W - p * (f === "deitado" ? 0.5 : 1), H - p * (f === "deitado" ? 0.5 : 0.6) - 2.6 * u * (f === "deitado" ? 0.6 : 1), 2.6 * u * (f === "deitado" ? 0.6 : 1), PC.suave, "right");
  }
  // C12 · Grade da viagem: o nome no meio (no quadrado) ou numa faixa embaixo (no retrato).
  function postGrade(g, W, H, V) {
    const u = W / 100, faixa = formaC(W, H) !== "quadrado", gap = u, pad = u;
    g.fillStyle = "#FFFFFF"; g.fillRect(0, 0, W, H);
    const t = (W - 2 * pad - 2 * gap) / 3, meio = faixa ? -1 : 4;
    const fotos = comFotoC(V.vis, faixa ? 9 : 8);
    let k = 0;
    for (let i = 0; i < 9; i++) {
      const x = pad + (i % 3) * (t + gap), y = pad + Math.floor(i / 3) * (t + gap);
      if (i === meio) {
        g.fillStyle = PC.azul; g.fillRect(x, y, t, t);
        const hTot = 7 * u + 3 * u * 1.6;
        txtC(g, V.rotulo, x + t / 2, y + (t - hTot) / 2, 7 * u, { serif: 1, it: 1, cor: "#FFFFFF", al: "center", w: t * 0.86, encolhe: 0.6 });
        txtC(g, V.mes || "Viajador", x + t / 2, y + (t - hTot) / 2 + 7 * u * 1.2, 3 * u, { p: 600, cor: PC.ouro, al: "center", w: t * 0.86 });
        continue;
      }
      const v = fotos[k++];
      if (v) cobrirC(g, v.im, x, y, t, t, 0, v.l);
      else { g.fillStyle = PC.creme; g.fillRect(x, y, t, t); solC(g, x + t * 0.3, y + t / 2 - t * 0.24, t * 0.4, PC.traco); }
    }
    if (faixa) {
      const y = W - pad + gap, h = H - y - pad;
      g.fillStyle = PC.azul; g.fillRect(pad, y, W - 2 * pad, h);
      const tp = Math.min(9 * u, h * 0.42);
      txtC(g, V.rotulo, 6 * u, y + (h - tp * 1.1 - 3.4 * u * 1.5) / 2, tp, { serif: 1, it: 1, cor: "#FFFFFF", w: W * 0.6, encolhe: 0.6 });
      txtC(g, [V.mes, V.periodo].filter(Boolean).join(" · "), 6 * u, y + (h - tp * 1.1 - 3.4 * u * 1.5) / 2 + tp * 1.15, 3.4 * u, { p: 600, cor: PC.ouro, w: W * 0.6 });
      marcaC(g, W - 6 * u, y + h / 2 - 1.8 * u, 3.6 * u, "#FFFFFF", "right");
    }
  }
  // C13 · Rota da viagem
  function postRota(g, W, H, V) {
    const u = W / 100, f = formaC(W, H), deitado = f === "deitado", s = deitado ? 0.5 : 1, p = 7 * u * (deitado ? 0.6 : 1);
    g.fillStyle = PC.papel; g.fillRect(0, 0, W, H);
    const tit = V.x ? `${V.rotulo}, dia a dia` : V.cidades.length > 2 ? `${V.rotulo}, de ponta a ponta` : `${V.rotulo}, dia a dia`;
    const t = titC(g, tit, p, p, 9 * u * s * (deitado ? 1.1 : 1), W - 2 * p, { max: 2, umaLinha: true });
    const top = p + t.h + 5 * u * s, mw = deitado ? W * 0.32 : 30 * u;
    const mapX = deitado ? p : W - p - mw, lx = deitado ? p + mw + 5 * u * s + 5 * u * s : p + 5 * u, lw = (deitado ? W - p - lx : W - p - mw - 4 * u - lx);
    mapaC(g, { x: mapX, y: top, w: mw, h: deitado ? H - p - top : Math.min(mw * 1.2, H - p - top) }, V.vis.map((v) => v.l), { fundo: PC.linha, r: (deitado ? 1.1 : 2) * u, rota: true });
    const kp = 3 * u * s, cp = 5.6 * u * s, sp = 3.2 * u * s, gap = 4.4 * u * s;
    const altura = (d) => { fonteC(g, sp); return kp * 1.35 + cp * 1.15 + Math.min(2, linhasC(g, listaC(d.itens.map((v) => v.curto)), lw).length) * sp * 1.35; };
    const disp = H - p - top - 6 * u * s, mostra = [];
    let tot = 0;
    for (const d of V.dias) { const a = altura(d) + gap; if (tot + a > disp && mostra.length) break; mostra.push(d); tot += a; }
    const resto = V.dias.length - mostra.length;
    if (resto && mostra.length > 1 && tot + 4 * u * s > disp) mostra.pop();
    let y = top;
    const ys = [];
    mostra.forEach((d) => {
      ys.push(y + kp * 0.6);
      txtC(g, d.rot, lx, y, kp, { p: 600, cor: PC.azul2, w: lw }); let yy = y + kp * 1.35;
      txtC(g, d.cidade, lx, yy, cp, { serif: 1, w: lw }); yy += cp * 1.15;
      yy += parC(g, listaC(d.itens.map((v) => v.curto)), lx, yy, sp, lw, { cor: PC.suave, max: 2, lh: 1.35 });
      y = yy + gap;
    });
    const sobra = V.dias.length - mostra.length;
    if (sobra) { ys.push(y + kp * 0.6); txtC(g, `e mais ${plural(sobra, "dia", "dias")}`, lx, y, sp, { cor: PC.suave }); }
    const lxl = lx - 3 * u * s;
    if (ys.length) { g.fillStyle = PC.azul; g.fillRect(lxl - 0.3 * u * s, ys[0], 0.6 * u * s, ys[ys.length - 1] - ys[0]); }
    ys.forEach((yy) => { g.beginPath(); g.arc(lxl, yy, 1.8 * u * s, 0, Math.PI * 2); g.fillStyle = PC.ouro; g.fill(); g.lineWidth = 0.6 * u * s; g.strokeStyle = PC.azul; g.stroke(); });
    marcaC(g, W - p, H - p * 0.8 - 3 * u * s, 3 * u * s, PC.suave, "right");
  }
  // C14 · Lugar do dia
  function postLugar(g, W, H, V) {
    const u = W / 100, f = formaC(W, H), v = V.destaque, deitado = f === "deitado", s = deitado ? 0.5 : f === "quadrado" ? 0.85 : 1;
    g.fillStyle = PC.azul; g.fillRect(0, 0, W, H);
    const kick = `${diaDeC(V, v)} · ${v.cidade}`;
    let x, y, w, fim;
    if (deitado) { const fw = W * 0.55; cobrirC(g, v.im, 0, 0, fw, H, 0, v.l); x = fw + 4 * u; w = W - x - 4 * u; y = H * 0.14; fim = H - 4 * u - 2.6 * u; }
    else { const ph = H * (f === "alto" ? 0.6 : f === "retrato" ? 0.56 : 0.5); cobrirC(g, v.im, 0, 0, W, ph, 0, v.l); x = 7 * u; w = W - 14 * u; y = ph + 6 * u * s; fim = H - 6 * u - 3.2 * u; }
    txtC(g, kick, x, y, 3.4 * u * s, { p: 600, cor: PC.ouro, w }); y += 3.4 * u * s * 1.7;
    y += titC(g, v.curto, x, y, 11 * u * s, w, { cor: "#FFFFFF", max: 2 }).h + 2.4 * u * s;
    const lp = 3.8 * u * s, lh = lp * 1.4, max = Math.floor((fim - y - 2 * u * s) / lh);
    if (max > 0) parC(g, v.resumo, x, y, lp, w, { cor: "#DDE6F5", max, lh: 1.4 });
    marcaC(g, deitado ? x : 7 * u, deitado ? H - 4 * u - 2.6 * u * s : H - 6 * u - 3.2 * u * s, (deitado ? 2.6 : 3.2) * u * s, "#FFFFFF");
  }
  // C15 · Capa de revista
  function postCapa(g, W, H, V) {
    const u = W / 100, v = V.destaque, p = 6 * u;
    cobrirC(g, v.im, 0, 0, W, H, 0, v.l);
    let f = g.createLinearGradient(0, 0, 0, H * 0.32); f.addColorStop(0, "rgba(0,0,0,.42)"); f.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = f; g.fillRect(0, 0, W, H * 0.32);
    f = g.createLinearGradient(0, H * 0.5, 0, H); f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(1, "rgba(0,0,0,.75)"); g.fillStyle = f; g.fillRect(0, H * 0.5, W, H * 0.5);
    const mesCap = V.mes ? V.mes[0].toUpperCase() + V.mes.slice(1) : "";
    fonteC(g, 2.8 * u, { p: 600 }); const rw = Math.max(g.measureText(mesCap).width, g.measureText(V.rotulo).width);
    const rcol = Math.min(rw, W * 0.24);
    txtC(g, "Viajador", p, 5 * u, 16 * u, { serif: 1, p: 600, cor: "#FFFFFF", w: W - 2 * p - rcol - 3 * u, encolhe: 0.55 });
    txtC(g, mesCap, W - p, 7 * u, 2.8 * u, { p: 600, cor: "#FFFFFF", al: "right", w: rcol, encolhe: 0.75 });
    txtC(g, V.rotulo, W - p, 7 * u + 2.8 * u * 1.3, 2.8 * u, { p: 600, cor: "#FFFFFF", al: "right", w: rcol, encolhe: 0.75 });
    const nd = V.dias.length;
    const manchete = V.numerar && nd ? `${EXTENSO_C[nd] || nd} ${nd === 1 ? "dia" : "dias"} ${V.emRotulo}` : `${plural(V.vis.length, "lugar", "lugares")} ${V.emRotulo}`;
    const linha = (V.cidades.length > 1 ? V.cidades : V.vis.slice(-3).map((q) => q.curto)).join(" · ");
    const yL = H - p - 3.6 * u;
    txtC(g, linha, p, yL, 3.6 * u, { cor: PC.ouro, w: W - 2 * p });
    titC(g, manchete, p, yL - 2.4 * u - medirTitC(g, manchete, 9 * u, W - 2 * p, { it: 1, max: 2 }), 9 * u, W - 2 * p, { it: 1, cor: "#FFFFFF", max: 2 });
  }
  // C16 · Selos da coleção
  function postSelos(g, W, H, V) {
    const u = W / 100, f = formaC(W, H), p = 6 * u;
    g.fillStyle = PC.creme; g.fillRect(0, 0, W, H);
    fonteC(g, 3 * u, { p: 600 }); const mw = g.measureText("Viajador").width + 6 * u;
    txtC(g, `Coleção ${V.rotulo}`, p, p, 7.6 * u, { serif: 1, w: W - 2 * p - mw });
    marcaC(g, W - p, p + 2.6 * u, 3 * u, PC.suave, "right");
    const slots = f === "alto" ? 12 : f === "retrato" ? 9 : 6;
    const n = V.vis.length > 3 ? Math.min(slots, V.vis.length - (V.vis.length % 3)) : V.vis.length;
    const sel = comFotoC(V.vis, n), top = p + 7.6 * u * 1.3 + 4 * u;
    const G = encaixarC({ x: p, y: top, w: W - 2 * p, h: H - p - top }, sel.length, 3, alturaSeloC(100) / 100, 0, 3.4 * u);
    sel.forEach((v, i) => { const { x, y } = G.pos(i); desenharSeloC(g, v, x, y, G.w, [-3, 2, -1, 3, -2, 1][i % 6]); });
  }
  function postSelosFigurinha(W, H, V) {
    return [...V.vis].reverse().slice(0, 12).map((v) => {
      const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
      const g = cv.getContext("2d"), h0 = alturaSeloC(100) / 100, w = Math.min(W * 0.86, (H * 0.9) / h0);
      desenharSeloC(g, v, (W - w) / 2, (H - w * h0) / 2, w, 0);
      return cv;
    });
  }
  // ---------- Mais carrosséis (4:5, uma imagem por lâmina) ----------
  const laminaC = (W, H, f) => { const cv = document.createElement("canvas"); cv.width = W; cv.height = H; f(cv.getContext("2d")); return cv; };
  const comoDestaqueC = (V, v) => ({ ...V, destaque: v });
  function arrasteC(g, W, H, cor) {
    const u = W / 100, t = "Arraste para ver";
    fonteC(g, 3.4 * u, { p: 600 }); const tw = g.measureText(t).width;
    txtC(g, t, W - 7 * u - 4 * u - tw, H - 6 * u - 3.4 * u, 3.4 * u, { p: 600, cor });
    g.save(); g.strokeStyle = cor; g.lineWidth = 0.5 * u; g.lineCap = "round"; g.lineJoin = "round"; const y = H - 6 * u - 1.6 * u, x = W - 7 * u;
    g.beginPath(); g.moveTo(x - 3 * u, y); g.lineTo(x, y); g.moveTo(x - 1.2 * u, y - 1.2 * u); g.lineTo(x, y); g.lineTo(x - 1.2 * u, y + 1.2 * u); g.stroke(); g.restore();
  }
  // Dia a dia: capa, uma lâmina por dia e a rota no fim.
  function postCarDias(W, H, V) {
    const u = W / 100, out = [];
    out.push(laminaC(W, H, (g) => {
      gradC(g, W, H, PC.azul2, PC.azul);
      txtC(g, `Viajador · ${V.periodo}`, 8 * u, 8 * u, 4 * u, { p: 600, cor: PC.ouro, w: W - 16 * u });
      const nd = V.dias.length, tit = V.numerar ? `${EXTENSO_C[nd] || nd} ${nd === 1 ? "dia" : "dias"} ${V.emRotulo}` : `${plural(V.vis.length, "lugar", "lugares")} ${V.emRotulo}`;
      const th = titC(g, tit, 8 * u, 15 * u, 12 * u, W - 16 * u, { it: 1, cor: "#FFFFFF", max: 3 }).h;
      mapaC(g, { x: 8 * u, y: 15 * u + th + 6 * u, w: W - 16 * u, h: H - 15 * u - th - 22 * u }, V.vis.map((v) => v.l), { fundo: "#2A4C86", borda: PC.ouro, contorno: PC.azul, r: 2 * u, rota: true });
      arrasteC(g, W, H, PC.ouro);
    }));
    V.dias.slice(0, 8).forEach((d) => out.push(laminaC(W, H, (g) => {
      const p = 7 * u;
      g.fillStyle = PC.papel; g.fillRect(0, 0, W, H);
      fonteC(g, 3.6 * u, { p: 600 }); const pw = g.measureText(d.rot).width + 3.6 * u * 1.8;
      g.fillStyle = PC.azul; rrC(g, p, p, pw, 3.6 * u * 2.1, 3.6 * u * 1.05); g.fill();
      txtC(g, d.rot, p + 3.6 * u * 0.9, p + 3.6 * u * 0.55, 3.6 * u, { p: 600, cor: "#FFFFFF" });
      txtC(g, d.cidade, p, p + 3.6 * u * 2.1 + 2.4 * u, 9 * u, { serif: 1, w: W - 2 * p, encolhe: 0.6 });
      const linhas = d.itens.length > 4 ? [...d.itens.slice(0, 3).map((v) => v.curto), `e mais ${plural(d.itens.length - 3, "lugar", "lugares")}`] : d.itens.map((v) => v.curto);
      const lh = 4 * u * 1.75, yL = H - 8 * u - linhas.length * lh;
      linhas.forEach((t, i) => {
        const y = yL + i * lh;
        g.beginPath(); g.arc(p + 1.2 * u, y + 2.2 * u, 1.1 * u, 0, Math.PI * 2); g.fillStyle = PC.ouro; g.fill(); g.lineWidth = 0.4 * u; g.strokeStyle = PC.azul; g.stroke();
        txtC(g, t, p + 4 * u, y, 4 * u, { w: W - 2 * p - 4 * u, cor: i === 3 && d.itens.length > 4 ? PC.suave : PC.tinta });
      });
      const top = p + 3.6 * u * 2.1 + 2.4 * u + 9 * u * 1.25 + 3 * u;
      const v = d.itens.find((q) => q.propria && q.im) || d.itens.find((q) => q.im) || d.itens[0];
      cobrirC(g, v.im, p, top, W - 2 * p, yL - 4 * u - top, 2 * u, v.l);
    })));
    out.push(laminaC(W, H, (g) => postRota(g, W, H, V)));
    return out;
  }
  // Postais: o passaporte na capa e um cartão-postal por lugar.
  function postCarPostais(W, H, V) {
    return [laminaC(W, H, (g) => postPassaporte(g, W, H, V)), ...comFotoC(V.vis, Math.min(9, V.vis.length)).map((v) => laminaC(W, H, (g) => postPostal(g, W, H, comoDestaqueC(V, v))))];
  }
  // Um lugar por lâmina: capa de revista e o "Lugar do dia" de cada parada.
  function postCarLugares(W, H, V) {
    return [laminaC(W, H, (g) => postCapa(g, W, H, V)), ...comFotoC(V.vis, Math.min(9, V.vis.length)).map((v) => laminaC(W, H, (g) => postLugar(g, W, H, comoDestaqueC(V, v))))];
  }
  // Páginas do álbum: os selos na capa, uma página por cidade e o placar.
  function postCarPaginas(W, H, V) {
    const pags = (V.x ? [V.x] : pais.lugares.filter((c) => c.itens.some((l) => jaFui[l.nome]))).slice(0, 8);
    return [laminaC(W, H, (g) => postSelos(g, W, H, V)), ...pags.map((c) => laminaC(W, H, (g) => postPagina(g, W, H, { ...V, x: c }))), laminaC(W, H, (g) => postPlacar(g, W, H, V))];
  }
  // Mural contínuo: um painel largo cortado em lâminas; as fotos passam de uma para a outra.
  function postCarMural(W, H, V) {
    const u = W / 100, fotos = comFotoC(V.vis, Math.min(10, V.vis.length)), c = fotos.length;
    const n = Math.max(2, Math.min(6, Math.ceil((c + 1) / 2))), TW = n * W;
    const big = document.createElement("canvas"); big.width = TW; big.height = H;
    const g = big.getContext("2d");
    g.fillStyle = PC.mural; g.fillRect(0, 0, TW, H);
    txtC(g, `Viajador · ${V.periodo}`, 8 * u, 10 * u, 3.8 * u, { p: 600, cor: PC.suave, w: W * 0.5 });
    titC(g, V.rotulo, 8 * u, 16 * u, 13 * u, W * 0.5, { it: 1, max: 3 });
    parC(g, `${plural(V.vis.length, "lugar", "lugares")}, ${plural(V.dias.length, "dia", "dias")}. Arraste para seguir o mural.`, 8 * u, H - 22 * u, 3.8 * u, W * 0.48, { cor: PC.suave, max: 3, lh: 1.4 });
    const w = 0.44 * W, x0 = W * 0.6, passo = c > 1 ? (TW - 0.06 * W - w - x0) / (c - 1) : 0;
    const pos = fotos.map((v, i) => ({ v, x: x0 + i * passo, y: i % 2 ? H * 0.47 : H * 0.12, giro: [-5, 4, -3, 5, -4, 3][i % 6] }));
    g.save(); g.strokeStyle = "#8B6F47"; g.lineWidth = 0.35 * u; g.beginPath();
    pos.forEach((q, i) => { const px = q.x + w / 2, py = q.y + 0.01 * W; if (!i) g.moveTo(px - passo * 0.6, py - 4 * u); const prev = i ? pos[i - 1] : null; if (prev) g.quadraticCurveTo((prev.x + q.x) / 2 + w / 2, Math.max(prev.y, q.y) + 9 * u, px, py); else g.lineTo(px, py); });
    g.stroke(); g.restore();
    pos.forEach((q) => polaroideC(g, q.v, q.x, q.y, w, q.giro));
    marcaC(g, TW - 6 * u, H - 6 * u - 3 * u, 3 * u, PC.suave, "right");
    return Array.from({ length: n }, (_, i) => laminaC(W, H, (gg) => gg.drawImage(big, i * W, 0, W, H, 0, 0, W, H)));
  }
  // Carimbos: uma figurinha redonda por lugar, com a data.
  function postCarimbosFig(W, H, V) {
    return [...V.vis].reverse().slice(0, 12).map((v, i) => laminaC(W, H, (g) => {
      const r = W * 0.44, cor = i % 2 ? PC.verm : PC.azul2;
      sombraC(g, W * 0.03, W * 0.012, 0.25); g.fillStyle = "#FFFFFF"; g.beginPath(); g.arc(W / 2, H / 2, r, 0, Math.PI * 2); g.fill(); semSombraC(g);
      carimboC(g, W / 2, H / 2, r * 0.88, v.curto.replace(/\s*\(.*\)$/, ""), v.br, [-8, 6, -4][i % 3], cor);
    }));
  }
  // Catálogo: cada modelo diz em que destinos cabe. `varios` devolve várias imagens.
  const MODELOS_POST = [
    { id: "passaporte", rot: "Passaporte carimbado", dest: ["stories", "status", "pinterest", "feed", "facebook"], fazer: postPassaporte },
    { id: "pagina", rot: "Página do álbum", dest: ["feed", "facebook", "quadrado", "stories", "status", "pinterest"], fazer: postPagina },
    { id: "carrossel", rot: "Carrossel da viagem", dest: ["carrossel"], varios: postCarrossel },
    { id: "car-dias", rot: "Dia a dia", dest: ["carrossel"], varios: postCarDias },
    { id: "car-mural", rot: "Mural contínuo", dest: ["carrossel"], varios: postCarMural },
    { id: "car-postais", rot: "Postais", dest: ["carrossel"], varios: postCarPostais },
    { id: "car-lugares", rot: "Um lugar por lâmina", dest: ["carrossel"], varios: postCarLugares },
    { id: "car-paginas", rot: "Páginas do álbum", dest: ["carrossel"], varios: postCarPaginas },
    { id: "figurinhas", rot: "Figurinhas", dest: ["figurinhas"], varios: postFigurinhas },
    { id: "carimbos", rot: "Carimbos", dest: ["figurinhas"], varios: postCarimbosFig },
    { id: "cheguei", rot: "Cheguei", dest: ["status", "stories", "feed", "facebook", "quadrado", "pinterest", "x", "facebook-largo"], fazer: postCheguei },
    { id: "placar", rot: "Placar da viagem", dest: ["x", "facebook-largo", "quadrado", "feed", "facebook", "stories", "status"], fazer: postPlacar },
    { id: "diario", rot: "Diário de bordo", dest: ["facebook-largo", "x", "feed", "facebook", "quadrado", "stories", "status", "pinterest"], fazer: postDiario },
    { id: "poster", rot: "Mapa-pôster", dest: ["pinterest", "stories", "status", "feed", "facebook"], fazer: postPoster },
    { id: "postal", rot: "Cartão-postal", dest: ["feed", "facebook", "quadrado", "stories", "status", "pinterest", "x", "facebook-largo"], fazer: postPostal },
    { id: "bilhete", rot: "Bilhete de viagem", dest: ["quadrado", "feed", "facebook", "x", "facebook-largo", "stories", "status", "pinterest"], fazer: postBilhete },
    { id: "polaroides", rot: "Polaroides", dest: ["feed", "facebook", "quadrado", "stories", "status", "pinterest", "x", "facebook-largo"], fazer: postPolaroides },
    { id: "grade", rot: "Grade da viagem", dest: ["quadrado", "feed", "facebook"], fazer: postGrade },
    { id: "rota", rot: "Rota da viagem", dest: ["feed", "facebook", "quadrado", "stories", "status", "pinterest", "x", "facebook-largo"], fazer: postRota },
    { id: "lugar", rot: "Lugar do dia", dest: ["feed", "facebook", "quadrado", "stories", "status", "pinterest", "x", "facebook-largo"], fazer: postLugar },
    { id: "capa", rot: "Capa de revista", dest: ["feed", "facebook", "stories", "status", "pinterest"], fazer: postCapa },
    { id: "selos", rot: "Selos da coleção", dest: ["quadrado", "feed", "facebook", "stories", "status", "pinterest", "figurinhas"], fazer: postSelos, varios: (W, H, V, d) => (d.varias ? postSelosFigurinha(W, H, V) : null) },
    { id: "nivel", rot: "Nível do álbum", dest: ["stories", "status", "feed", "facebook", "x"], nivel: true },
  ];
  const modelosDoDestino = (k) => MODELOS_POST.filter((m) => m.dest.includes(k));
  // Desenha o modelo no destino; devolve sempre uma lista de canvas (1 ou várias imagens).
  async function fazerPost(idModelo, k) {
    const D = DESTINOS_ALBUM[k] || DESTINOS_ALBUM.stories;
    const M = MODELOS_POST.find((m) => m.id === idModelo) || MODELOS_POST[0];
    if (M.nivel) return [await cartaoAlbum(D.W, D.H)];
    const V = await viagemAlbum();
    if (!V.vis.length) return [];
    try { await document.fonts.ready; } catch (e) { /* segue com a fonte do sistema */ }
    if (M.varios) { const lista = M.varios(D.W, D.H, V, D); if (lista) return lista; }
    const cv = document.createElement("canvas"); cv.width = D.W; cv.height = D.H;
    M.fazer(cv.getContext("2d"), D.W, D.H, V);
    return [cv];
  }
  const modeloAtual = () => MODELOS_POST.find((m) => m.id === comp.modelo) || MODELOS_POST[0];
  function desenharModelos() {
    const lista = modelosDoDestino(comp.formato);
    if (!lista.some((m) => m.id === comp.modelo)) comp.modelo = lista[0].id;
    const D = DESTINOS_ALBUM[comp.formato];
    $("#comp-modelos-t").textContent = `Modelo · ${plural(lista.length, "opção", "opções")} para ${D.rot}`;
    $("#comp-modelos").innerHTML = lista.map((m) => `<label class="comp-modelo"><input type="radio" name="modelo" value="${m.id}" ${m.id === comp.modelo ? "checked" : ""}><span>${esc(m.rot)}</span></label>`).join("");
    $("#comp-nivel-campo").hidden = !modeloAtual().nivel;
    $("#comp-nota").textContent = comp.formato === "figurinhas"
      ? (webpNoNavegador()
        ? "Uma figurinha por lugar, no padrão do WhatsApp: 512 × 512, fundo transparente e até 100 KB. Salve as imagens; no WhatsApp, abra as figurinhas, toque em Criar e escolha a imagem."
        : "Uma figurinha por lugar, 512 × 512 com fundo transparente. Salve as imagens; no WhatsApp, abra as figurinhas, toque em Criar e escolha a imagem.")
      : D.varias ? "Várias imagens de uma vez, na ordem certa. Nada sai daqui sem você mandar." : "Abre o compartilhar do aparelho com a imagem no tamanho certo. Nada sai daqui sem você mandar.";
    const sel = $("#comp-modelos input:checked");
    if (sel) sel.closest(".comp-modelo").scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  async function atualizarPrevia() {
    const caixa = $("#comp-previa");
    const pedido = ++comp.pedido;
    comp.previa = null;
    caixa.setAttribute("aria-busy", "true");
    const lista = await fazerPost(comp.modelo, comp.formato);
    if (pedido !== comp.pedido) return;
    const M = modeloAtual(), D = DESTINOS_ALBUM[comp.formato];
    ["btn-comp-enviar", "btn-comp-baixar"].forEach((id) => { $(`#${id}`).disabled = !lista.length; });
    caixa.classList.toggle("varias", lista.length > 1);
    caixa.classList.toggle("transparente", comp.formato === "figurinhas");
    if (!lista.length) {
      const p = document.createElement("p"); p.className = "comp-vazio";
      p.textContent = `Cole um lugar ${comp.recorte >= 0 ? "desta página" : "no álbum"} para montar o post.`;
      caixa.replaceChildren(p); caixa.removeAttribute("aria-busy"); return;
    }
    comp.previa = lista;
    lista.forEach((cv, i) => { cv.setAttribute("role", "img"); cv.setAttribute("aria-label", `Prévia: ${M.rot}, ${D.rot}, ${cv.width} por ${cv.height}${lista.length > 1 ? `. Imagem ${i + 1} de ${lista.length}` : ""}`); });
    caixa.replaceChildren(...lista);
    caixa.scrollLeft = 0;
    caixa.removeAttribute("aria-busy");
  }
  function abrirCompartilhar(btn) {
    const dlg = $("#dlg-compartilhar");
    if (!dlg || typeof dlg.showModal !== "function") return;
    comp.origem = btn;
    if (!comp.nivel) comp.nivel = nivelAlbum;
    $("#comp-recorte").innerHTML = `<option value="-1">${esc(pais.nome)} inteiro</option>${pais.lugares.map((x, i) => `<option value="${i}">${esc(x.cidade)}</option>`).join("")}`;
    $("#comp-recorte").value = String(comp.recorte);
    $("#comp-nivel").innerHTML = NIVEIS_ALBUM.map((n) => `<option value="${n[0]}">${n[1]}</option>`).join("");
    $("#comp-nivel").value = comp.nivel;
    $("#comp-destinos").innerHTML = Object.entries(DESTINOS_ALBUM).map(([k, f]) => `<label class="comp-destino"><input type="radio" name="formato" value="${k}" ${k === comp.formato ? "checked" : ""}><span class="comp-forma" style="aspect-ratio:${f.W}/${f.H}" aria-hidden="true"></span><span class="comp-destino-txt">${f.rot}<small>${f.sub ? `${f.sub} · ` : `${f.prop} · `}${plural(modelosDoDestino(k).length, "modelo", "modelos")}</small></span></label>`).join("");
    desenharModelos();
    dlg.showModal();
    const marcado = dlg.querySelector("input[name=modelo]:checked");
    if (marcado) marcado.focus();
    atualizarPrevia();
  }
  // Figurinha do WhatsApp: WebP 512×512 com até 100 KB. Sem WebP no navegador (Safari), vai em PNG.
  const LIMITE_FIGURINHA = 100 * 1024;
  const webpNoNavegador = () => { try { const c = document.createElement("canvas"); c.width = c.height = 2; return c.toDataURL("image/webp").startsWith("data:image/webp"); } catch (e) { return false; } };
  async function blobFigurinha(cv) {
    const tb = (tipo, q) => new Promise((ok) => cv.toBlob(ok, tipo, q));
    if (!webpNoNavegador()) return tb("image/png");
    let b = null;
    for (const q of [0.92, 0.85, 0.75, 0.65, 0.5, 0.35]) { b = await tb("image/webp", q); if (b && b.size <= LIMITE_FIGURINHA) return b; }
    return b;
  }
  async function enviarAlbum(soBaixar) {
    const lista = comp.previa || (await fazerPost(comp.modelo, comp.formato));
    if (!lista.length) return;
    const blobs = await Promise.all(lista.map((cv) => (comp.formato === "figurinhas" ? blobFigurinha(cv) : new Promise((ok) => cv.toBlob(ok, "image/png")))));
    if (blobs.some((b) => !b)) return;
    const V = recorteAlbum(), M = modeloAtual();
    const slug = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const base = `viajador-${pais.codigo}${V.x ? `-${slug(V.x.cidade)}` : ""}-${M.id}${M.nivel ? `-${V.niv[0]}` : ""}-${comp.formato}`;
    const ext = (b) => (b.type === "image/webp" ? "webp" : "png");
    const nomes = blobs.map((b, i) => (blobs.length > 1 ? `${base}-${String(i + 1).padStart(2, "0")}.${ext(b)}` : `${base}.${ext(b)}`));
    const arqs = typeof File === "function" ? blobs.map((b, i) => new File([b], nomes[i], { type: b.type })) : null;
    const dlg = $("#dlg-compartilhar");
    if (!soBaixar && arqs && navigator.canShare && navigator.canShare({ files: arqs })) {
      await navigator.share({ files: arqs, title: NOME_ALBUM, text: `${NOME_ALBUM} · ${V.nome} · Viajador` }).catch(() => {});
      dlg.close();
      return;
    }
    for (let i = 0; i < blobs.length; i++) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blobs[i]); a.download = nomes[i]; a.hidden = true;
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      if (i < blobs.length - 1) await new Promise((ok) => setTimeout(ok, 250));
    }
    dlg.close();
    const qtas = blobs.length > 1 ? `${blobs.length} imagens salvas` : "Imagem salva";
    avisar(soBaixar ? `${qtas}.` : `${qtas}. Poste pelo app.`);
  }
  const dlgComp = $("#dlg-compartilhar");
  if (dlgComp) {
    $("#comp-recorte").addEventListener("change", (e) => { comp.recorte = Number(e.target.value); atualizarPrevia(); });
    $("#comp-nivel").addEventListener("change", (e) => { comp.nivel = e.target.value; atualizarPrevia(); });
    $("#comp-destinos").addEventListener("change", (e) => { if (e.target.name === "formato") { comp.formato = e.target.value; desenharModelos(); atualizarPrevia(); } });
    $("#comp-modelos").addEventListener("change", (e) => { if (e.target.name === "modelo") { comp.modelo = e.target.value; $("#comp-nivel-campo").hidden = !modeloAtual().nivel; atualizarPrevia(); } });
    $("#btn-comp-fechar").addEventListener("click", () => dlgComp.close());
    ["btn-comp-enviar", "btn-comp-baixar"].forEach((id) => $(`#${id}`).addEventListener("click", (e) => {
      const b = e.currentTarget;
      b.setAttribute("aria-busy", "true"); b.disabled = true;
      enviarAlbum(id === "btn-comp-baixar").finally(() => { b.removeAttribute("aria-busy"); b.disabled = false; });
    }));
    dlgComp.addEventListener("close", () => {
      const b = comp.origem && document.contains(comp.origem) ? comp.origem : main.querySelector('[data-acao="album-compartilhar"]');
      if (b) b.focus();
    });
  }
  // Data do Já fui: hoje, automático; a pessoa troca pelo carimbo (álbum) ou por "Trocar data" (ficha). Sempre com Desfazer.
  let dataOrigem = null;
  function focarData(nome) {
    const sel = `[data-acao="album-data"][data-lugar="${CSS.escape(nome)}"]`;
    const el = main.querySelector(sel) || (dataOrigem && document.contains(dataOrigem) ? dataOrigem : null);
    if (el) el.focus({ preventScroll: true });
    return el;
  }
  function trocarDataFui(nome, nova) {
    const antes = jaFui[nome];
    if (!antes || !dataDeVisita(nova) || nova === antes) return;
    jaFui[nome] = nova;
    salvarMarcas();
    render();
    const el = focarData(nome);
    avisar(`${nome}: Já fui em ${dataBrAlbum(nova)}.`, {
      acao: () => { jaFui[nome] = antes; salvarMarcas(); render(); focarData(nome); avisar("Desfeito."); },
      volta: el,
    });
  }
  function abrirDataFui(nome, origem) {
    const dlg = $("#dlg-data");
    if (!dlg || !jaFui[nome] || typeof dlg.showModal !== "function") return;
    dataOrigem = origem;
    dlg.dataset.lugar = nome;
    $("#dlg-data-lugar").textContent = nome;
    $("#dlg-data-lugar").lang = LANG;
    const campo = $("#data-fui");
    campo.max = hojeLocal();
    campo.min = "2000-01-01";
    campo.value = jaFui[nome];
    $("#dlg-data-erro").hidden = true;
    dlg.showModal();
    campo.focus();
  }
  const dlgData = $("#dlg-data");
  if (dlgData) {
    $("#dlg-data-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = dlgData.dataset.lugar;
      const nova = dataDeVisita($("#data-fui").value);
      if (!nova) { $("#dlg-data-erro").hidden = false; $("#data-fui").focus(); return; }
      dlgData.dataset.salvou = "1";
      dlgData.close();
      trocarDataFui(nome, nova);
    });
    $("#dlg-data-cancelar").addEventListener("click", () => dlgData.close());
    dlgData.addEventListener("close", () => {
      if (dlgData.dataset.salvou) { delete dlgData.dataset.salvou; return; }
      focarData(dlgData.dataset.lugar);
    });
  }
  const arquivoFoto = $("#arquivo-foto");
  if (arquivoFoto) arquivoFoto.addEventListener("change", async (e) => {
    const arq = e.target.files && e.target.files[0];
    const nome = fotoAlvo;
    fotoAlvo = null;
    if (!arq || !nome) return;
    if (!/^image\//.test(arq.type)) { avisar("Escolha uma imagem."); return; }
    // A data sai do arquivo original, antes de virar JPEG limpo (prepararFoto apaga os dados gravados na foto).
    let daFoto = "";
    try { daFoto = dataDaFoto(new Uint8Array(await arq.slice(0, 256 * 1024).arrayBuffer())); } catch (err) {}
    if (!(await porFoto(nome, await prepararFoto(arq)))) return;
    render();
    const b = main.querySelector(`[data-acao="album-foto-tirar"][data-lugar="${CSS.escape(nome)}"]`);
    if (b) b.focus({ preventScroll: true });
    // A foto sugere a data, nunca troca sozinha.
    if (daFoto && jaFui[nome] && daFoto !== jaFui[nome]) {
      avisar(`Sua foto entrou no álbum. Ela é de ${dataBrAlbum(daFoto)}: usar essa data?`, { acao: () => trocarDataFui(nome, daFoto), rotulo: `Usar ${dataBrAlbum(daFoto).slice(0, 5)}`, volta: b });
    } else avisar("Sua foto entrou no álbum. Fica só neste aparelho.");
  });

  // Confete de página completa, nas cores do território.
  const semMovimento = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  // Loading com o Duck procurando a próxima viagem no mapa.
  // `compacto` (pequeno, dentro de telas como o GuIA): sempre a imagem parada.
  // Grande: o vídeo, com o 1º quadro dele como pôster (sem salto ao começar); sem movimento, a imagem parada.
  function duckLoading(mensagem, compacto = false) {
    const midia = compacto || semMovimento()
      ? `<img class="duck-img" src="img/duck-loading.webp" alt="" aria-hidden="true">`
      : `<video autoplay loop muted playsinline disablepictureinpicture poster="img/duck-loading-poster.webp" aria-hidden="true">
          <source src="img/duck-loading.webm" type="video/webm"><source src="img/duck-loading.mp4" type="video/mp4"></video>`;
    return `<div class="duck-loading ${compacto ? "compacto" : ""}" role="status"><div class="duck-quadro">${midia}</div><p>${esc(mensagem)}</p></div>`;
  }
  // Confete nas cores de cada bandeira, com o dourado da marca. Nada de branco: some no papel claro.
  // Destino sem paleta própria: o ouro e o azul da marca, sem cor de bandeira.
  const CORES_CONFETE_NEUTRAS = ["#F2C96B", "#103269", "#E59A00", "#87BFE0", "#2F6E96", "#C9D3E0"];
  const CORES_CONFETE = {
    uy: ["#F2C96B", "#103269", "#0B5ED7", "#E59A00", "#87BFE0", "#2F6E96"],
    rs: ["#F2C96B", "#2E5D40", "#C81E2B", "#E59A00", "#7BC99A", "#103269"],
    ar: ["#F2C96B", "#74ACDF", "#F6B40E", "#85340A", "#2B7BBF", "#103269"],
    sp: ["#F2C96B", "#212125", "#C40008", "#294292", "#FFEC00", "#B0101C"],
  };
  function confete() {
    if (semMovimento()) return;
    const cores = CORES_CONFETE[pais.codigo] || CORES_CONFETE_NEUTRAS;
    const caixa = document.createElement("div");
    caixa.className = "confete";
    caixa.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 40; i++) {
      const p = document.createElement("i");
      p.style.cssText = `--x:${Math.random() * 100}vw;--deriva:${Math.random() * 120 - 60}px;--giro:${Math.random() * 720 - 360}deg;--atraso:${Math.random() * 0.4}s;--cor:${cores[i % cores.length]}`;
      caixa.append(p);
    }
    document.body.append(caixa);
    setTimeout(() => caixa.remove(), 2800);
  }

  // Álbum: links de página dizem para que lado a folha vira; o do leque destaca a figurinha. Mesma página: só redesenha.
  let engolirClique = false;
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[data-virar]");
    if (!a) return;
    if (engolirClique && a.closest("[data-swipe]")) { e.preventDefault(); return; }
    direcaoPagina = a.dataset.virar;
    realceAlbum = a.dataset.realce || null;
    focoAlbum = a.dataset.capa !== undefined ? `.indice a[data-pag="${a.dataset.capa}"]`
      : a.closest(".indice") && MQ_PAINEL.matches ? `.indice a[data-pag="${a.dataset.pag}"]` : null;
    if (a.getAttribute("href") === location.hash) { e.preventDefault(); render(); posAlbum(); }
  });
  // Folhear deslizando o dedo: a página acompanha o dedo e, passando de 60 px, vira para a vizinha.
  let arrasto = null;
  main.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    const pg = e.target.closest("[data-swipe]");
    arrasto = pg ? { x: e.clientX, y: e.clientY, dx: 0, pg, i: Number(pg.dataset.swipe), on: false, id: e.pointerId } : null;
  });
  main.addEventListener("pointermove", (e) => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y;
    if (!arrasto.on) {
      if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { arrasto = null; return; }
      if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      arrasto.on = true;
    }
    const tem = pais.lugares[arrasto.i + (dx < 0 ? 1 : -1)];
    const dd = tem ? dx : dx * 0.25;
    arrasto.dx = dx;
    if (!semMovimento()) arrasto.pg.style.transform = `translateX(${dd.toFixed(0)}px) rotate(${(dd / 60).toFixed(2)}deg)`;
    const dica = arrasto.pg.parentElement.querySelector(dx < 0 ? ".folha-dica.prox" : ".folha-dica.ant");
    arrasto.pg.parentElement.querySelectorAll(".folha-dica").forEach((x) => { x.style.opacity = x === dica && tem ? Math.min(1, Math.abs(dx) / 80).toFixed(2) : 0; });
  });
  function soltarFolha(e, cancelou) {
    if (!arrasto || (e && e.pointerId !== arrasto.id)) return;
    const { on, dx, pg, i } = arrasto;
    arrasto = null;
    if (!on) return;
    engolirClique = true;
    setTimeout(() => { engolirClique = false; }, 350);
    const j = i + (dx < 0 ? 1 : -1);
    if (!cancelou && Math.abs(dx) >= 60 && pais.lugares[j]) { direcaoPagina = dx < 0 ? "frente" : "tras"; location.hash = `#/album/${j}`; return; }
    pg.classList.add("solta");
    pg.style.transform = "";
    pg.parentElement.querySelectorAll(".folha-dica").forEach((x) => { x.style.opacity = 0; });
    setTimeout(() => pg.classList.remove("solta"), 220);
  }
  document.addEventListener("pointerup", (e) => soltarFolha(e, false));
  document.addEventListener("pointercancel", (e) => soltarFolha(e, true));
  // Setas do teclado folheiam quando o foco não está num botão, link ou campo.
  document.addEventListener("keydown", (e) => {
    if ((e.key !== "ArrowLeft" && e.key !== "ArrowRight") || e.altKey || e.ctrlKey || e.metaKey) return;
    const [, rota, param] = location.hash.split("/");
    if (rota !== "album" || document.querySelector("dialog[open]") || !$("#mostrar").hidden) return;
    if (e.target.closest && e.target.closest("button, input, textarea, select, a, summary")) return;
    const atual = param !== undefined ? Number(param) : MQ_PAINEL.matches ? 0 : null;
    if (atual === null) return;
    const j = atual + (e.key === "ArrowRight" ? 1 : -1);
    if (!pais.lugares[j]) return;
    e.preventDefault();
    direcaoPagina = e.key === "ArrowRight" ? "frente" : "tras";
    location.hash = `#/album/${j}`;
  });
  // Figurinha colada inclina na direção do mouse, com o reflexo acompanhando (só com mouse).
  main.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || semMovimento()) return;
    const cartao = e.target.closest(".figurinha.colada .fig-cartao");
    if (!cartao) return;
    const r = cartao.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    cartao.style.setProperty("--ry", `${(x - 0.5) * 18}deg`);
    cartao.style.setProperty("--rx", `${(0.5 - y) * 18}deg`);
    cartao.style.setProperty("--mx", `${x * 100}%`);
    cartao.style.setProperty("--my", `${y * 100}%`);
    cartao.classList.add("inclinada");
  });
  main.addEventListener("pointerout", (e) => {
    const cartao = e.target.closest(".fig-cartao.inclinada");
    if (cartao && !cartao.contains(e.relatedTarget)) {
      cartao.classList.remove("inclinada");
      cartao.style.removeProperty("--rx");
      cartao.style.removeProperty("--ry");
    }
  });

  main.addEventListener("click", (e) => {
    const b = e.target.closest("[data-acao]");
    if (!b) return;
    if (b.dataset.acao === "instalar") {
      pedidoInstalar.prompt();
      pedidoInstalar = null;
      render();
      return;
    }
    // "Agora não": some até a próxima abertura do app, sem gravar nada. O foco vai para o título da tela.
    if (b.dataset.acao === "instalar-depois") {
      instalarDispensado = true;
      render();
      const h = main.querySelector("h1");
      if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
      return avisar("Tudo bem. O convite volta quando você abrir o Viajador de novo.");
    }
    // Busca sem resultado (P11-A): o GuIA abre com a palavra no campo; a pessoa revisa e envia.
    if (b.dataset.acao === "busca-guia") {
      if (!temSecao.ia) return;
      const q = b.dataset.q;
      fecharBusca();
      perguntaPendente = q;
      if (location.hash === "#/ia") { render(); preencherPergunta(); } else location.hash = "#/ia";
      return;
    }
    if (b.dataset.acao === "busca-situacao") {
      fecharBusca();
      const alvo = `#/s/${b.dataset.id}`;
      if (location.hash === alvo) { render(); main.focus({ preventScroll: true }); } else location.hash = alvo;
      return;
    }
    // Roteiro vazio (P11-A): começa pelas 2 primeiras cidades, o mesmo que tocar nelas acima.
    if (b.dataset.acao === "roteiro-comecar") {
      roteiro.cidades = pais.cidades.slice(0, 2);
      salvarRoteiro();
      render();
      focarVisivel("#rt-dia-0-t", ".rt-modo");
      return;
    }
    if (b.dataset.acao === "quiz-responder") {
      if (quizAtual.escolhida !== null) return;
      return responderQuiz(+b.dataset.op);
    }
    if (b.dataset.acao === "ranking-nivel") {
      rankingNivel = b.dataset.nivel;
      return render();
    }
    if (b.dataset.acao === "quiz-proxima") {
      quizAtual.i++;
      quizAtual.escolhida = null;
      if (quizAtual.i >= quizAtual.perguntas.length) {
        recordes[quizAtual.id] = Math.max(recordes[quizAtual.id] || 0, quizAtual.acertos);
        try { localStorage.setItem(CHAVE_QUIZ, JSON.stringify(recordes)); } catch (err) {}
        // Quem já deu o nome entra no ranking sem precisar de outro toque.
        if (nomeJogador) salvarNoRanking(nomeJogador);
      }
      render();
      return window.scrollTo(0, 0);
    }
    if (b.dataset.acao === "ia-enviar") {
      const p = $("#pergunta-ia").value.trim();
      if (p && !pensando) perguntarAoGuia(p);
      return;
    }
    if (b.dataset.acao === "ia-sugestao") return perguntarAoGuia(b.dataset.pergunta || b.textContent.trim());
    if (b.dataset.acao === "ia-atalho") {
      if (!temSecao.ia) return;
      location.hash = "#/ia";
      return perguntarAoGuia(b.dataset.pergunta);
    }
    if (b.dataset.acao === "ia-falar") return ouvirPergunta();
    if (b.dataset.acao === "ia-ouvir") return narrarGuia(conversa[+b.dataset.i].texto);
    if (b.dataset.acao === "ia-limpar") {
      conversa = [];
      render();
      const campo = $("#pergunta-ia");
      if (campo) campo.focus({ preventScroll: true });
      return;
    }
    // Lateral do GuIA no PC: leva à pergunta no caderno, com o foco no título dela.
    if (b.dataset.acao === "ia-ir") {
      const h = main.querySelector(`#gu-pergunta-${+b.dataset.k} .gu-pergunta`);
      if (h) { h.scrollIntoView({ block: "start", behavior: semMovimento() ? "auto" : "smooth" }); h.focus({ preventScroll: true }); }
      return;
    }
    if (b.dataset.acao === "ia-voz") {
      lerEmVoz = b.checked;
      return;
    }
    if (b.dataset.acao === "quiz-salvar") {
      const nome = $("#nome-ranking").value.trim().slice(0, 20);
      if (!nome) return avisar("Escreva um nome");
      nomeJogador = nome;
      salvarNoRanking(nome);
      if (!rankingOnline()) avisar("Salvo no ranking");
      return render();
    }
    if (b.dataset.acao === "quiz-repetir") {
      quizAtual = null;
      return render();
    }
    if (b.dataset.acao === "gps") return pedirPosicao();
    // Pílula do Explorar: com GPS ligado, atualiza; com permissão já dada, liga direto; senão explica antes de pedir.
    if (b.dataset.acao === "gps-pilula") {
      focarPilulaGps = true;
      // Quem já ligou o GPS antes não vê o diálogo de novo; se o sistema voltar a perguntar, é o pedido dele.
      if (posicao || gpsSalvo()) return pedirPosicao();
      const abrirDialogo = () => {
        const d = $("#dialogo-gps");
        if (d && d.showModal) d.showModal();
        else pedirPosicao();
      };
      if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: "geolocation" }).then((st) => (st.state === "granted" ? pedirPosicao() : abrirDialogo())).catch(abrirDialogo);
      } else abrirDialogo();
      return;
    }
    // Mostrar mais: o foco vai para o primeiro lugar que apareceu. Mostrar menos: volta ao topo da seção.
    if (b.dataset.acao === "secao-mais") {
      const id = b.dataset.secao;
      const antes = secoesAbertas[id] || POR_SECAO;
      secoesAbertas[id] = antes + MAIS_POR_TOQUE;
      render();
      const novo = main.querySelector(`#secao-${id} .vitrine-item:nth-child(${antes + 1}) a`);
      if (novo) novo.focus();
      return;
    }
    if (b.dataset.acao === "secao-menos") {
      const id = b.dataset.secao;
      delete secoesAbertas[id];
      render();
      const secao = $(`#secao-${id}`);
      if (secao) {
        secao.scrollIntoView({ block: "start" });
        const botao = $(`#mais-${id}`);
        if (botao) botao.focus({ preventScroll: true });
      }
      return;
    }
    // Abas de cidade do Explorar: filtram as seções; o foco fica na aba escolhida.
    if (b.dataset.acao === "cidade") {
      filtroCidade = b.dataset.cidade;
      secoesAbertas = {};
      render();
      const aba = main.querySelector(`.ex-cidade[data-cidade="${CSS.escape(filtroCidade)}"]`);
      if (aba) aba.focus({ preventScroll: true });
      return;
    }
    if (b.dataset.acao === "regiao") {
      filtroRegiao = b.dataset.regiao;
      return render();
    }
    if (b.dataset.acao === "roteiro-cidade") {
      // Somar põe o foco na cidade nova, já na faixa; tirar põe na seguinte (ou no "+ Cidade").
      const c = b.dataset.cidade;
      const tirar = roteiro.cidades.includes(c);
      const vizinha = tirar ? [...main.querySelectorAll(".rt-chips [data-acao='roteiro-cidade']")].map((x) => x.dataset.cidade).filter((x) => x !== c)[0] : null;
      roteiro.cidades = tirar ? roteiro.cidades.filter((x) => x !== c) : [...roteiro.cidades, c];
      salvarRoteiro();
      render();
      if (tirar) focarVisivel(vizinha ? `.rt-chips [data-cidade="${CSS.escape(vizinha)}"]` : ".rt-chip-mais", ".rt-chip-mais", ".rt-modo");
      else focarVisivel(`.rt-chips [data-cidade="${CSS.escape(c)}"]`, ".rt-modo");
      return;
    }
    if (b.dataset.acao === "rt-sem-data") {
      delete roteiro.chegada;
      salvarRoteiro();
      render();
      focarVisivel("[data-acao='rt-sem-data']");
      return;
    }
    if (b.dataset.acao === "roteiro-dias") {
      const delta = b.dataset.delta;
      const doPasso = Boolean(b.closest(".rt-passo"));
      roteiro.dias = Math.min(DIAS_MAX, Math.max(1, roteiro.dias + Number(delta)));
      salvarRoteiro();
      render();
      if (doPasso) focarVisivel(`.rt-passo [data-delta="${delta}"]`, ".rt-passo [data-acao='roteiro-dias']");
      else focarVisivel(".rt-dias h2", ".rt-modo");
      return;
    }
    if (b.dataset.acao === "roteiro-usar-dias") {
      roteiro.dias = Math.min(DIAS_MAX, Math.max(1, Number(b.dataset.dias)));
      salvarRoteiro();
      render();
      focarVisivel("#rt-dia-0-t", ".rt-modo");
      return avisar(`Roteiro com ${roteiro.dias} dias.`);
    }
    // P04-A: a parada abre ali mesmo, sem redesenhar a tela; Esc fecha e devolve o foco.
    if (b.dataset.acao === "rt-parada") {
      const mais = document.getElementById(b.getAttribute("aria-controls"));
      const abrir = b.getAttribute("aria-expanded") !== "true";
      b.setAttribute("aria-expanded", String(abrir));
      if (mais) mais.hidden = !abrir;
      if (abrir) abertos.add(`l:${b.dataset.lugar}`);
      else abertos.delete(`l:${b.dataset.lugar}`);
      return;
    }
    if (b.dataset.acao === "rt-cheguei") {
      // Cheguei: cola a figurinha (Já fui) e o foco vai para o próximo "Cheguei" do mesmo dia, ou para o fim do dia.
      const nome = b.dataset.lugar;
      const dia = b.dataset.dia;
      if (jaFui[nome]) return;
      const quero0 = queroIr;
      const antes = paginasCompletas();
      jaFui[nome] = hojeLocal();
      queroIr = queroIr.filter((x) => x !== nome);
      marcadoEm = Date.now();
      salvarMarcas();
      const feitos0 = roteiro.feitos;
      roteiro.feitos = [...new Set([...(roteiro.feitos || []), nome])];
      salvarRoteiro();
      recemColado = nome;
      const completou = [...paginasCompletas()].find((x) => !antes.has(x));
      render();
      const alvoDia = () => main.querySelector(`#rt-dia-${dia} .rt-cheguei`) || main.querySelector(`#rt-dia-${dia} .rt-dia-feito .btn-sec`) || main.querySelector(`#rt-dia-${dia}-t`);
      const el = alvoDia();
      if (el) el.focus({ preventScroll: true });
      const desfazer = () => {
        delete jaFui[nome];
        queroIr = quero0;
        salvarMarcas();
        roteiro.feitos = feitos0;
        salvarRoteiro();
        render();
        const v = main.querySelector(`.rt-cheguei[data-lugar="${CSS.escape(nome)}"]`) || alvoDia();
        if (v) v.focus({ preventScroll: true });
        avisar("Desfeito.");
      };
      avisar(completou ? `${nome}: Já fui. Uma página do álbum ficou completa.` : `${nome}: Já fui, foi para ${NOME_ALBUM}.`, { acao: desfazer, volta: el });
      return;
    }
    if (b.dataset.acao === "rt-ir-dia") {
      const alvo = document.getElementById(`rt-dia-${b.dataset.dia}`);
      if (!alvo) return;
      main.querySelectorAll(".rt-dia-chip").forEach((x) => (x === b ? x.setAttribute("aria-current", "true") : x.removeAttribute("aria-current")));
      alvo.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      const h = alvo.querySelector("h2");
      if (h) h.focus({ preventScroll: true });
      return;
    }
    if (b.dataset.acao === "rt-mais-cidade") {
      rtMenuCidades = b.getAttribute("aria-expanded") !== "true";
      render();
      focarVisivel(rtMenuCidades ? "#rt-menu-cidades .rt-chip" : ".rt-chip-mais", ".rt-chip-mais");
      return;
    }
    // Ouvir a história: o mesmo botão para a leitura. Ao terminar, volta a "Ouvir" sem tirar o foco de quem usa teclado.
    if (b.dataset.acao === "narrar") {
      const id = b.dataset.guia;
      const redesenhar = () => {
        const tinhaFoco = document.activeElement && document.activeElement.dataset.acao === "narrar";
        render();
        const novo = main.querySelector('[data-acao="narrar"]');
        if (tinhaFoco && novo) novo.focus({ preventScroll: true });
      };
      if (lendoId === id) { lendoId = null; speechSynthesis.cancel(); return redesenhar(); }
      const comecou = narrar(pontos().find((g) => g.id === id).historia, () => { if (lendoId === id) { lendoId = null; redesenhar(); } });
      if (comecou && main.querySelector(`[data-acao="narrar"][aria-pressed]`)) { lendoId = id; redesenhar(); }
      return;
    }
    if (b.dataset.acao === "ficha-mapa") {
      mapaFicha = !mapaFicha;
      render();
      const botao = main.querySelector('[data-acao="ficha-mapa"]');
      if (botao) botao.focus({ preventScroll: true });
      return;
    }
    if (b.dataset.acao === "ficha-acc") {
      const qual = b.dataset.aba;
      if (abertosFicha.has(qual)) abertosFicha.delete(qual);
      else abertosFicha.add(qual);
      render();
      const botao = $(`#acc-btn-${qual}`);
      if (botao) botao.focus({ preventScroll: true });
      return;
    }
    if (b.dataset.acao === "quero") {
      const nome = b.dataset.lugar;
      const on = !queroIr.includes(nome);
      queroIr = on ? [...queroIr, nome] : queroIr.filter((x) => x !== nome);
      salvarMarcas();
      avisar(on ? `${nome} no roteiro Do meu jeito` : "Tirado do roteiro Do meu jeito");
      // A tela é redesenhada: o foco volta ao mesmo botão para quem usa teclado não perder o lugar.
      const tinhaFoco = document.activeElement === b;
      render();
      const mesmo = main.querySelector(`[data-acao="quero"][data-lugar="${CSS.escape(nome)}"]`);
      if (tinhaFoco && mesmo) mesmo.focus({ preventScroll: true });
      return;
    }
    if (b.dataset.acao === "fui") {
      // Já fui tira o lugar do "Quero ir": não faz sentido ir de novo no mesmo roteiro.
      const nome = b.dataset.lugar;
      const on = !jaFui[nome];
      const antes = paginasCompletas();
      const quero0 = queroIr;
      const data0 = jaFui[nome];
      if (on) { jaFui[nome] = hojeLocal(); queroIr = queroIr.filter((x) => x !== nome); marcadoEm = Date.now(); }
      else delete jaFui[nome];
      salvarMarcas();
      if (on) {
        recemColado = nome;
        comemorar = [...paginasCompletas()].find((x) => !antes.has(x)) || null;
      }
      const tinhaFoco = document.activeElement === b;
      const comemorou = comemorar;
      render();
      const sel = `[data-acao="fui"][data-lugar="${CSS.escape(nome)}"]`;
      // No álbum (P03-A), o foco fica no Já fui da figurinha (também quando veio da sugestão do GPS), com Desfazer.
      if (main.dataset.tela === "album") {
        const el = main.querySelector(`.pagina-album ${sel}`) || main.querySelector(sel) || $("#pag-t") || $("#titulo-album");
        if (el) el.focus({ preventScroll: true });
        const desfazer = () => {
          if (on) { delete jaFui[nome]; queroIr = quero0; } else jaFui[nome] = data0;
          salvarMarcas();
          render();
          focarVisivel(`.pagina-album ${sel}`, sel, "#pag-t", "#titulo-album");
          avisar("Desfeito.");
        };
        const [cid, niv] = (comemorou || "|").split("|");
        const nivelRot = (NIVEIS_ALBUM.find((x) => x[0] === niv) || [])[1];
        avisar(on ? (comemorou ? `Página completa: ${nivelRot} em ${cid}.` : `${nome} colado no álbum.`) : `${nome} saiu do álbum.`, { acao: desfazer, volta: el });
        return;
      }
      avisar(on ? `Figurinha colada em ${NOME_ALBUM}` : `Tirado de ${NOME_ALBUM}`);
      const mesmo = main.querySelector(`${sel}, [data-segurar][data-lugar="${CSS.escape(nome)}"]`);
      if (tinhaFoco && mesmo) mesmo.focus({ preventScroll: true });
      return;
    }
    if (b.dataset.acao === "album-compartilhar") { abrirCompartilhar(b); return; }
    if (b.dataset.acao === "album-data") { abrirDataFui(b.dataset.lugar, b); return; }
    if (b.dataset.acao === "album-dispensar") {
      dispensadosAlbum.add(b.dataset.lugar);
      render();
      avisar("Sugestão do GPS dispensada.");
      focarVisivel("#pag-t", "#titulo-album");
      return;
    }
    if (b.dataset.acao === "album-foto") {
      const inp = $("#arquivo-foto");
      if (!inp) return;
      fotoAlvo = b.dataset.lugar;
      inp.value = "";
      inp.click();
      return;
    }
    if (b.dataset.acao === "album-foto-tirar") {
      const nome = b.dataset.lugar;
      tirarFoto(nome).then((blob) => {
        if (!blob) return;
        render();
        const volta = main.querySelector(`[data-acao="album-foto"][data-lugar="${CSS.escape(nome)}"]`);
        if (volta) volta.focus({ preventScroll: true });
        avisar("Voltou a foto do guia.", {
          acao: () => porFoto(nome, blob).then((ok) => {
            if (!ok) return;
            render();
            const el = main.querySelector(`[data-acao="album-foto-tirar"][data-lugar="${CSS.escape(nome)}"]`);
            if (el) el.focus({ preventScroll: true });
            avisar("Desfeito.");
          }),
          volta,
        });
      });
      return;
    }
    if (b.dataset.acao === "ficha-aba") {
      abaFicha = b.dataset.aba;
      render();
      const aba = $(`#aba-${abaFicha}`);
      if (aba) aba.focus({ preventScroll: true });
      return;
    }
    if (b.dataset.acao === "roteiro-limite") {
      roteiro.limite = b.dataset.limite === "" ? null : Number(b.dataset.limite);
      salvarRoteiro();
      render();
      focarVisivel(`.rt-chips [data-limite="${b.dataset.limite}"]`);
      return;
    }
    if (b.dataset.acao === "roteiro-tirar") {
      // No Do meu jeito, tirar é desmarcar o Quero ir; no automático, o lugar fica de fora até Devolver.
      const nome = b.dataset.lugar;
      const antes = { quero: [...queroIr], tirados: [...(roteiro.tirados || [])], trocas: [...(roteiro.trocas || [])] };
      const dia = b.closest(".rt-dia");
      const idDia = dia ? dia.id : "";
      if (modoMeu()) {
        queroIr = queroIr.filter((x) => x !== nome);
        salvarMarcas();
      } else {
        // Tirar um lugar que veio de uma troca desfaz a troca, e o original continua de fora.
        const t = (roteiro.trocas || []).find((x) => x.para === nome);
        roteiro.trocas = (roteiro.trocas || []).filter((x) => x !== t);
        roteiro.tirados = [...new Set([...(roteiro.tirados || []), t ? t.de : nome])];
        salvarRoteiro();
      }
      abertos.delete(`l:${nome}`);
      render();
      const volta = focarVisivel(idDia ? `#${idDia} h2` : ".rt-dias h2", ".rt-dias h2", ".rt-modo");
      avisar(`${nome} saiu do roteiro.`, {
        acao: () => {
          queroIr = antes.quero;
          roteiro.tirados = antes.tirados;
          roteiro.trocas = antes.trocas;
          salvarMarcas();
          salvarRoteiro();
          abertos.add(`l:${nome}`);
          render();
          focarVisivel(`.rt-abre[data-lugar="${CSS.escape(nome)}"]`, ".rt-dias h2");
          avisar("Desfeito.");
        },
        volta,
      });
      return;
    }
    if (b.dataset.acao === "roteiro-trocar") {
      const { de, para } = b.dataset;
      if (modoMeu()) {
        queroIr = [...queroIr.filter((x) => x !== de), para];
        salvarMarcas();
      } else {
        // Trocar de novo um lugar que já veio de troca mantém o original; voltar ao original desfaz a troca.
        const antiga = (roteiro.trocas || []).find((x) => x.para === de);
        const original = antiga ? antiga.de : de;
        roteiro.trocas = (roteiro.trocas || []).filter((x) => x !== antiga);
        if (para !== original) roteiro.trocas.push({ de: original, para });
        salvarRoteiro();
      }
      abertos.delete(`t:${de}`);
      abertos.add(`l:${para}`);
      avisar(`${de} trocado por ${para}`);
      return render();
    }
    if (b.dataset.acao === "roteiro-devolver") {
      const daqui = (n) => { const x = lugarPorNome(n); return x && roteiro.cidades.includes(x.cidade); };
      roteiro.tirados = (roteiro.tirados || []).filter((n) => !daqui(n));
      roteiro.trocas = (roteiro.trocas || []).filter((x) => !daqui(x.para));
      salvarRoteiro();
      avisar("Roteiro como o app montou");
      return render();
    }
    if (b.dataset.acao === "roteiro-salvar") {
      // Tocar de novo em "Salvo" tira de Meus roteiros.
      const atual = escolhaRoteiro();
      roteiro.salvos = roteiro.salvos || [];
      const i = roteiro.salvos.findIndex((s) => mesmaEscolha(s, atual));
      if (i >= 0) {
        roteiro.salvos.splice(i, 1);
        avisar("Tirado de Meus roteiros");
      } else {
        const dias = `${atual.dias} ${atual.dias === 1 ? "dia" : "dias"}`;
        const nome = atual.modo === "meu" ? `Do meu jeito: ${atual.lugares.length} lugares, ${dias}` : `${atual.cidades.join(", ")}: ${dias}`;
        roteiro.salvos.unshift({ ...atual, nome, em: hojeLocal() });
        rtRecemSalvo = true;
        avisar("Roteiro salvo neste aparelho");
      }
      salvarRoteiro();
      render();
      rtRecemSalvo = false;
      focarVisivel('[data-acao="roteiro-salvar"]');
      return;
    }
    if (b.dataset.acao === "roteiro-abrir") {
      const s = roteiro.salvos[+b.dataset.i];
      roteiro.modo = s.modo;
      roteiro.dias = s.dias;
      if (s.chegada) roteiro.chegada = s.chegada;
      else delete roteiro.chegada;
      if (s.modo === "meu") {
        roteiro.limite = s.limite;
        queroIr = s.lugares.filter((n) => lugarPorNome(n));
        salvarMarcas();
      } else {
        // Os tirados de outras regiões continuam; os destas voltam a ser os do roteiro salvo.
        roteiro.cidades = s.cidades;
        const fora = (n) => { const x = lugarPorNome(n); return x && !s.cidades.includes(x.cidade); };
        roteiro.tirados = [...(roteiro.tirados || []).filter(fora), ...s.tirados];
        roteiro.trocas = [...(roteiro.trocas || []).filter((x) => fora(x.para)), ...(s.trocas || []).map((x) => { const [de, para] = x.split(">"); return { de, para }; })];
      }
      salvarRoteiro();
      avisar(`Aberto: ${s.nome}`);
      render();
      window.scrollTo(0, 0);
      focarVisivel("#rt-dia-0-t", ".rt-modo");
      return;
    }
    if (b.dataset.acao === "roteiro-modo") {
      roteiro.modo = b.dataset.modo;
      salvarRoteiro();
      render();
      focarVisivel(`.rt-modo[data-modo="${b.dataset.modo}"]`);
      return;
    }
    if (b.dataset.acao === "album-nivel") {
      nivelAlbum = b.dataset.nivel;
      render();
      focarVisivel(`.nivel-tab[data-nivel="${b.dataset.nivel}"]`);
      return;
    }
    if (b.dataset.acao === "moeda-inverter" && moedaEst) {
      moedaEst.direcao = moedaEst.direcao === "local-brl" ? "brl-local" : "local-brl";
      salvarMoeda();
      return render();
    }
    if (b.dataset.acao === "moeda-atalho" && moedaEst) {
      moedaEst.valor = b.dataset.valor || "0";
      const inp = $("#moeda-valor");
      if (inp) inp.value = moedaEst.valor;
      return atualizarConversorDom();
    }
    if (b.dataset.acao === "moeda-reset" && moedaEst && moedaCfg) {
      moedaEst.taxa = moedaCfg.taxaPadrao;
      salvarMoeda();
      const inp = $("#moeda-taxa");
      if (inp) inp.value = String(moedaEst.taxa).replace(".", ",");
      atualizarConversorDom();
      return avisar("Taxa restaurada");
    }
    // Falar (P07-C): no PC a linha escolhe a frase do painel; no celular (e no RS) abre ou fecha o cartão na linha.
    if (b.dataset.acao === "fl-linha") {
      const n = +b.dataset.n;
      if (usaPainel()) falarSel = n;
      else falarAberta = falarAberta === n ? -1 : n;
      render();
      const linha = main.querySelector(`.fl-btn[data-n="${n}"]`);
      if (linha) {
        linha.focus({ preventScroll: true });
        if (!usaPainel() && falarAberta === n) linha.closest(".fl-item").scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
      return;
    }
    if (b.dataset.acao === "voz-lenta") {
      vozLenta = !vozLenta;
      main.querySelectorAll('[data-acao="voz-lenta"]').forEach((x) => x.setAttribute("aria-pressed", vozLenta));
      $("#mostrar-lenta").setAttribute("aria-pressed", String(vozLenta));
      return avisar(vozLenta ? "Voz lenta ligada" : "Voz lenta desligada");
    }
    const f = vistas[+b.dataset.i];
    if (b.dataset.acao === "falar") falar(f.es, b.classList.contains("fl-ouvir") ? b : null);
    if (b.dataset.acao === "mostrar") mostrar(f, b);
    if (b.dataset.acao === "fav") {
      const on = !favoritos.includes(f.es);
      favoritos = on ? [...favoritos, f.es] : favoritos.filter((x) => x !== f.es);
      salvarFav();
      // A mesma frase pode estar na linha, no cartão aberto e no painel: todos os Salvar acompanham.
      main.querySelectorAll('[data-acao="fav"]').forEach((x) => {
        const g = vistas[+x.dataset.i];
        if (x !== b && (!g || g.es !== f.es)) return;
        x.classList.toggle("on", on);
        x.setAttribute("aria-pressed", on);
        x.innerHTML = x.dataset.icone ? marcaFav(on) : marcaFav(on) + " Salvar";
      });
      avisar(on ? "Frase salva" : "Removida dos salvos");
    }
  });

  // Data de chegada do roteiro (#158): vazia volta para "Ainda não sei".
  main.addEventListener("change", (e) => {
    if (e.target.id !== "rt-chegada") return;
    if (lerChegada(e.target.value)) roteiro.chegada = e.target.value;
    else delete roteiro.chegada;
    salvarRoteiro();
    render();
    focarVisivel("#rt-chegada");
  });

  main.addEventListener("input", (e) => {
    if (!moedaEst) return;
    if (e.target.id === "moeda-valor") {
      moedaEst.valor = e.target.value;
      atualizarConversorDom();
    } else if (e.target.id === "moeda-taxa") {
      const nova = lerNumero(e.target.value);
      if (nova > 0) {
        moedaEst.taxa = nova;
        salvarMoeda();
      }
      atualizarConversorDom();
    }
  });

  main.addEventListener("keydown", (e) => {
    if (e.target.id === "pergunta-ia" && e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const p = e.target.value.trim();
      if (p && !pensando) perguntarAoGuia(p);
    }
  });

  main.addEventListener("change", (e) => {
    if (e.target.id === "moeda-gorjeta" && moedaEst) {
      moedaEst.gorjeta = e.target.checked;
      return atualizarConversorDom();
    }
    const id = e.target.dataset.check;
    if (!id) return;
    marcados = e.target.checked ? [...marcados, id] : marcados.filter((x) => x !== id);
    try { localStorage.setItem(CHAVE_CHECK, JSON.stringify(marcados)); } catch (err) {}
  });

  $("#mostrar-fechar").addEventListener("click", fecharMostrar);
  $("#mostrar-menos").addEventListener("click", () => mudarEscala(-1));
  $("#mostrar-mais").addEventListener("click", () => mudarEscala(1));
  $("#mostrar-girar").addEventListener("click", () => girar(!$("#mostrar").classList.contains("girada")));
  $("#mostrar-ouvir").addEventListener("click", () => falar(fraseAberta.es));
  // Voz lenta também na tela cheia (P07-C): o mesmo ajuste da lista, que vale até fechar o app.
  $("#mostrar-lenta").addEventListener("click", () => {
    vozLenta = !vozLenta;
    $("#mostrar-lenta").setAttribute("aria-pressed", String(vozLenta));
    main.querySelectorAll('[data-acao="voz-lenta"]').forEach((x) => x.setAttribute("aria-pressed", vozLenta));
  });
  $("#mostrar").addEventListener("click", (e) => { if (e.target.id === "mostrar") fecharMostrar(); });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    // Esc fecha o cartão aberto do Falar (quando o Mostrar não está na tela) e devolve o foco à linha.
    if ($("#mostrar").hidden && falarAberta >= 0 && main.querySelector(".fl-item.aberta") && !document.querySelector("dialog[open]")) {
      const n = falarAberta;
      falarAberta = -1;
      render();
      const linha = main.querySelector(`.fl-btn[data-n="${n}"]`);
      if (linha) linha.focus({ preventScroll: true });
      return;
    }
    // Roteiro (P04-A): Esc fecha a parada aberta ou a lista de cidades e devolve o foco a quem abriu.
    const ativo = document.activeElement;
    if ($("#mostrar").hidden && ativo && main.contains(ativo) && !document.querySelector("dialog[open]")) {
      const mais = ativo.closest(".rt-mais") || (ativo.matches(".rt-abre[aria-expanded='true']") ? document.getElementById(ativo.getAttribute("aria-controls")) : null);
      if (mais) {
        const botao = main.querySelector(`[aria-controls="${mais.id}"]`);
        if (botao) { botao.click(); botao.focus({ preventScroll: true }); }
        return;
      }
      // Álbum no celular (P03-A): Esc fecha a página e volta à capa, com o foco no item do índice.
      const [, rotaEsc, pagEsc] = location.hash.split("/");
      if (rotaEsc === "album" && pagEsc !== undefined && !MQ_PAINEL.matches && !ativo.closest("#aviso")) {
        focoAlbum = `.indice a[data-pag="${Number(pagEsc)}"]`;
        direcaoPagina = "tras";
        location.hash = "#/album";
        return;
      }
      if (rtMenuCidades && (ativo.closest("#rt-menu-cidades") || ativo.matches(".rt-chip-mais"))) {
        rtMenuCidades = false;
        render();
        focarVisivel(".rt-chip-mais");
        return;
      }
    }
    fecharMostrar();
  });
  // Ao cruzar 960 px, o Falar troca entre cartão na linha e painel ao lado.
  MQ_PAINEL.addEventListener("change", () => {
    if (main.querySelector(".falar") && !$("#busca").value) { falarAberta = -1; render(); }
    // O Roteiro troca entre a lateral do PC e o resumo em linha do celular.
    else if ((main.dataset.tela === "roteiro" || main.dataset.tela === "album") && !$("#busca").value) render();
  });

  main.addEventListener("keydown", (e) => {
    const aba = e.target.closest(".ficha-abas [role=tab]");
    if (!aba || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const todas = [...main.querySelectorAll(".ficha-abas [role=tab]")];
    const i = todas.indexOf(aba);
    const j = e.key === "Home" ? 0 : e.key === "End" ? todas.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + todas.length) % todas.length;
    abaFicha = todas[j].dataset.aba;
    render();
    $(`#aba-${abaFicha}`).focus();
  });

  $("#busca").addEventListener("input", render);
  // Busca por voz (P07-C): só onde há reconhecimento de fala; o que for ouvido entra no campo e busca na hora.
  const btnVoz = $("#btn-voz");
  let ouvindoBusca = null;
  let dicaBusca = "";
  function marcarOuvindo(on) {
    btnVoz.setAttribute("aria-pressed", String(on));
    btnVoz.setAttribute("aria-label", on ? "Parar de ouvir" : "Buscar falando");
    if (on) { dicaBusca = $("#busca").placeholder; $("#busca").placeholder = "Ouvindo… fale a palavra"; }
    else if (dicaBusca) $("#busca").placeholder = dicaBusca;
  }
  if (btnVoz && Reconhecimento) {
    btnVoz.hidden = false;
    btnVoz.addEventListener("click", () => {
      if (ouvindoBusca) { ouvindoBusca.stop(); return; }
      if ("speechSynthesis" in window) speechSynthesis.cancel();
      const r = new Reconhecimento();
      r.lang = "pt-BR";
      r.interimResults = false;
      r.maxAlternatives = 1;
      ouvindoBusca = r;
      marcarOuvindo(true);
      r.onresult = (e) => {
        const txt = (e.results[0] && e.results[0][0] ? e.results[0][0].transcript : "").trim();
        if (!txt) return;
        $("#busca").value = txt;
        render();
        $("#busca").focus({ preventScroll: true });
      };
      r.onerror = (e) => avisar(e.error === "not-allowed" ? "Sem permissão para o microfone. Digite a busca." : e.error === "network" ? "A busca por voz precisa de internet. Digite a busca." : "Não deu para ouvir. Tente de novo ou digite.");
      r.onend = () => { ouvindoBusca = null; marcarOuvindo(false); };
      try { r.start(); } catch (e) { ouvindoBusca = null; marcarOuvindo(false); }
    });
  }
  // Sair da busca: para de ouvir e limpa o termo. Devolve o termo que havia, para saber se precisa redesenhar.
  function fecharBusca() {
    if (ouvindoBusca) { try { ouvindoBusca.abort(); } catch (e) {} }
    const tinha = $("#busca").value;
    $("#busca").value = "";
    return tinha;
  }
  // Esc no campo limpa a busca e o foco continua nele.
  $("#busca").addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !$("#busca").value) return;
    e.preventDefault();
    e.stopPropagation();
    if (fecharBusca()) render();
  });
  // O topo (T3) rola com a página: as colunas fixas usam --topo-h = 0, definido no CSS.
  window.addEventListener("hashchange", () => {
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    pararOnda();
    quizAtual = null;
    focarPilulaGps = false;
    abaFicha = "historia";
    abertosFicha = new Set(["historia"]);
    mapaFicha = false;
    falarAberta = -1;
    falarSel = 0;
    lendoId = null;
    placarOnline = {};
    placarFalhou = {};
    fecharBusca();
    render();
    window.scrollTo(0, 0);
    if (posAlbum()) return;
    if (!preencherPergunta()) main.focus({ preventScroll: true });
  });
  $("#pular").addEventListener("click", (e) => {
    e.preventDefault();
    main.focus();
  });
  // Tocar na aba da rota atual (no topo ou nas abas do Falar) não muda o hash, mas deve sair da busca.
  const sairDaBuscaNaAba = (e) => {
    const a = e.target.closest("a");
    if (a && $("#busca").value && a.getAttribute("href") === (location.hash || "#/")) {
      fecharBusca();
      render();
    }
  };
  $("#topo").addEventListener("click", sairDaBuscaNaAba);
  $("#falar-cabeca").addEventListener("click", sairDaBuscaNaAba);

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    pedidoInstalar = e;
    if (!$("#busca").value) render();
  });
  window.addEventListener("appinstalled", () => {
    pedidoInstalar = null;
    avisar("App instalado");
  });

  // Offline: só em http(s), para o site continuar abrindo direto do arquivo.
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    const primeiraVez = !navigator.serviceWorker.controller;
    // Versão nova assumiu: recarrega uma vez para não misturar arquivos antigos e novos.
    let recarregou = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (primeiraVez || recarregou) return;
      recarregou = true;
      location.reload();
    });
    navigator.serviceWorker.register("sw.js").catch(() => {});
    if (primeiraVez) navigator.serviceWorker.ready.then(() => avisar("Pronto para usar sem internet"));
  }

  // Atlas (P02-A): o botão do destino abre um mapa com os contornos reais lado a lado e a lista de destinos (rádios nativos).
  // Tocar num destino troca na hora: grava viajador:pais e recarrega, porque quase todo o estado acima depende do destino.
  // O destino anterior fica na sessionStorage só até a nova página abrir e oferecer "Desfazer".
  const CHAVE_DESFAZER = "viajador:destino-anterior";
  const PINO_NEUTRO = '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path d="M24 43s-13-12.4-13-22.5a13 13 0 0 1 26 0C37 30.6 24 43 24 43Z"/><circle cx="24" cy="20.5" r="4.5"/></svg>';
  function resumoDestino(p) {
    const semTrad = /^pt/i.test((p.voz && p.voz[0]) || "");
    const cidadeDe = new Map();
    p.lugares.forEach((c) => c.itens.forEach((l) => cidadeDe.set(l.nome, c.cidade)));
    const guia = p.guia || [];
    const cidades = p.lugares.filter((c) => guia.some((g) => cidadeDe.get(g.lugar) === c.cidade)).map((c) => c.cidade);
    let fui = {}, quero = [];
    // Só lê as marcas de cada destino (nunca grava aqui).
    try { fui = JSON.parse(localStorage.getItem(`viajador:ja-fui:${p.codigo}`)) || {}; } catch (e) {}
    try { quero = JSON.parse(localStorage.getItem(`viajador:quero-ir:${p.codigo}`)) || []; } catch (e) {}
    const lingua = semTrad ? "Vocabulário local em português" : /^es/i.test(p.voz[0]) ? "Frases em espanhol com pronúncia" : "Frases no idioma local com pronúncia";
    return {
      p, guia: guia.filter((g) => Array.isArray(g.coords) && g.coords.length === 2),
      fatos: `${plural(guia.length, "lugar com história", "lugares com história")} · ${plural(cidades.length, semTrad ? "região" : "cidade", semTrad ? "regiões" : "cidades")}`,
      detalhe: `${lingua}. ${cidades.join(", ")}.`,
      fui: new Set(Object.keys(fui)), quero: new Set(Array.isArray(quero) ? quero : []),
    };
  }
  const marcasTxt = (r) => [r.fui.size ? `<span><i class="marca-fui" aria-hidden="true"></i>${r.fui.size} já fui</span>` : "",
    r.quero.size ? `<span><i class="marca-quero" aria-hidden="true"></i>${r.quero.size} quero ir</span>` : ""].filter(Boolean).join("");
  // Os contornos ficam num mesmo plano (equirretangular na latitude média), para os destinos aparecerem onde estão de verdade.
  function planoDoAtlas() {
    const KC = Math.cos((31 * Math.PI) / 180);
    const geo = {};
    DESTINOS.filter((p) => CONTORNOS[p.codigo]).forEach((p) => {
      const c = CONTORNOS[p.codigo];
      const [k, x0, y0, e] = c.proj;
      // Cada "M…Z" é um anel (a Argentina tem o continente e a Terra do Fogo).
      geo[p.codigo] = c.d.split("M").filter((t) => t.trim()).map((anel) => {
        const n = anel.replace(/Z/g, " ").trim().split(/\s+/).map(Number);
        const pts = [];
        for (let i = 0; i + 1 < n.length; i += 2) pts.push([-(n[i + 1] / e + y0), (n[i] / e + x0) / k]);
        return pts;
      });
    });
    const todos = Object.values(geo).flat(2);
    if (!todos.length) return null;
    const lons = todos.map((q) => q[1]), lats = todos.map((q) => q[0]);
    const minLon = Math.min(...lons), maxLon = Math.max(...lons), maxLat = Math.max(...lats), minLat = Math.min(...lats);
    const W = 400, PAD = 18;
    const esc2 = (W - PAD * 2) / ((maxLon - minLon) * KC || 1);
    const H = Math.round((maxLat - minLat) * esc2 + PAD * 2);
    const proj = ([lat, lon]) => [PAD + (lon - minLon) * KC * esc2, PAD + (maxLat - lat) * esc2];
    return { geo, W, H, proj };
  }
  let plano;
  function atlasMapa(escolhido) {
    plano = plano === undefined ? planoDoAtlas() : plano;
    const legenda = (cod) => { const r = resumoDestino(paises[cod]); return `<strong>${esc(r.p.nome)}</strong> · ${r.fatos}`; };
    const marcas = (cod) => marcasTxt(resumoDestino(paises[cod]));
    // Destino sem contorno: sem desenho, só a legenda, para o mapa não mostrar um lugar que não está nele.
    if (!plano || !plano.geo[escolhido]) return `<p class="atlas-legenda num" id="atlas-legenda">${legenda(escolhido)}</p><p class="atlas-marcas num" id="atlas-marcas">${marcas(escolhido)}</p>`;
    const { geo, W, H, proj } = plano;
    const grupos = Object.keys(geo).map((cod) => {
      const r = resumoDestino(paises[cod]);
      const ordem = (g) => (r.fui.has(g.lugar) ? 2 : r.quero.has(g.lugar) ? 1 : 0);
      const pts = [...r.guia].sort((a, b) => ordem(a) - ordem(b)).map((g) => {
        const [x, y] = proj(g.coords);
        const cls = r.fui.has(g.lugar) ? "pt pt-fui" : r.quero.has(g.lugar) ? "pt pt-quero" : "pt";
        return `<circle class="${cls}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${cls === "pt" ? 2.2 : 3.6}"/>`;
      }).join("");
      const d = geo[cod].map((anel) => "M" + anel.map((q) => proj(q).map((v) => v.toFixed(1)).join(" ")).join(" ") + "Z").join("");
      return `<g class="terr ${cod === escolhido ? "escolhido" : ""}" data-cod="${esc(cod)}" data-terr="${esc(cod)}"><path d="${d}"/>${pts}</g>`;
    }).join("");
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="atlas-mapa-legenda">${grupos}</svg>
      <p class="atlas-legenda num" id="atlas-legenda" aria-hidden="true">${legenda(escolhido)}</p>
      <p class="atlas-marcas num" id="atlas-marcas">${marcas(escolhido)}</p>
      <figcaption id="atlas-mapa-legenda" class="sr">Contornos reais. Cada ponto é um lugar com história no guia; verdes são os que você já foi, com anel dourado os que quer ir. Toque num destino para trocar.</figcaption>`;
  }
  function atlasLista(escolhido) {
    return `<legend>Destinos disponíveis</legend>${DESTINOS.map((p) => {
      const r = resumoDestino(p);
      const c = CONTORNOS[p.codigo];
      const id = esc(p.codigo);
      return `<label class="destino" data-cod="${id}">
          <input type="radio" name="destino" value="${id}" ${p.codigo === escolhido ? "checked" : ""} aria-describedby="destino-${id}-fatos">
          <span class="destino-contorno">${c ? `<svg viewBox="0 0 ${c.w} ${c.h}" aria-hidden="true" focusable="false"><path d="${c.d}"/></svg>` : PINO_NEUTRO}</span>
          <span class="destino-txt">
            <span class="destino-nome"><strong>${esc(p.nome)}</strong>${p.codigo === pais.codigo ? `<span class="destino-estado">${ico("check")}Destino atual</span>` : ""}</span>
            <span class="destino-fatos num" id="destino-${id}-fatos">${r.fatos}</span>
            ${marcasTxt(r) ? `<span class="destino-marcas num">${marcasTxt(r)}</span>` : ""}
            <span class="destino-detalhe">${esc(r.detalhe)}</span>
          </span>
          <span class="destino-marca" aria-hidden="true">${ico("check")}</span>
        </label>`;
    }).join("")}`;
  }
  function atlasNota() {
    const n = $("#atlas-nota");
    n.classList.toggle("offline", !navigator.onLine);
    const quantos = DESTINOS.length === 2 ? "Os dois destinos abrem" : `Os ${DESTINOS.length} destinos abrem`;
    n.innerHTML = navigator.onLine
      ? `${ico("trocar")}<span>Toque num destino no mapa ou na lista para trocar; dá para desfazer. Funciona sem internet.</span>`
      : `${ico("aviso")}<span>Sem internet agora. ${quantos} do aparelho; só o Gu<span class="ia">IA</span> espera a rede.</span>`;
  }
  const atlas = $("#atlas");
  const btnDestino = $("#btn-destino");
  let atlasTeclado = false;
  // Pré-visualiza (setas do teclado mudam o rádio): realça o destino no mapa e atualiza a legenda.
  function atlasRealcar(cod) {
    atlas.querySelectorAll(".terr").forEach((g) => g.classList.toggle("escolhido", g.dataset.terr === cod));
    if (Boolean(plano && plano.geo[cod]) !== Boolean(atlas.querySelector(".atlas-mapa svg"))) $("#atlas-mapa").innerHTML = atlasMapa(cod);
    const r = resumoDestino(paises[cod]);
    const leg = $("#atlas-legenda");
    if (leg) leg.innerHTML = `<strong>${esc(r.p.nome)}</strong> · ${r.fatos}`;
    const mar = $("#atlas-marcas");
    if (mar) mar.innerHTML = marcasTxt(r);
  }
  function trocarDestino(cod, teclado) {
    if (!paises[cod]) return;
    if (cod === pais.codigo) { atlas.close(); return; }
    try {
      localStorage.setItem(CHAVE_PAIS, cod);
      sessionStorage.setItem(CHAVE_DESFAZER, JSON.stringify({ de: pais.codigo, teclado: Boolean(teclado) }));
    } catch (e) {}
    // Sem hash, o app abre no Explorar do novo destino.
    history.replaceState(null, "", location.pathname + location.search);
    location.reload();
  }
  function abrirAtlas() {
    $("#atlas-mapa").innerHTML = atlasMapa(pais.codigo);
    $("#atlas-lista").innerHTML = atlasLista(pais.codigo);
    atlasNota();
    atlas.showModal();
    const marcado = atlas.querySelector('input[name="destino"]:checked');
    if (marcado) marcado.focus();
  }
  $("#pais-bandeira").innerHTML = bandeira(pais);
  // Bandeira do destino no canto do ícone de Explorar (só se vê na barra do celular), com o destino para leitor de tela.
  $("#aba-bandeira").innerHTML = bandeira(pais);
  $("#aba-destino").textContent = `, destino ${pais.nome}`;
  $("#pais-nome").textContent = pais.nome;
  // Em tela estreita, só a sigla (sai do código: "UY", "RS"), para a marca e o destino caberem na mesma linha.
  $("#pais-sigla").textContent = pais.codigo.toUpperCase();
  $("#pais-sr").textContent = DESTINOS.length > 1 ? `Destino: ${pais.nome}. Trocar destino` : `Destino: ${pais.nome}`;
  if (DESTINOS.length > 1 && atlas && atlas.showModal) {
    btnDestino.addEventListener("click", abrirAtlas);
    $("#atlas-fechar").addEventListener("click", () => atlas.close());
    atlas.addEventListener("click", (e) => {
      if (e.target === atlas) return atlas.close();
      const terr = e.target.closest("[data-terr]");
      if (terr) return trocarDestino(terr.dataset.terr, false);
      // Toque (ou clique) numa linha troca; pelo teclado, as setas só pré-visualizam e Enter (ou Espaço) troca.
      const linha = e.target.closest(".destino");
      if (linha && e.detail > 0 && e.target.tagName !== "INPUT") { e.preventDefault(); trocarDestino(linha.dataset.cod, false); }
      else if (linha && e.target.tagName === "INPUT" && e.detail > 0) trocarDestino(e.target.value, false);
    });
    atlas.addEventListener("keydown", (e) => {
      if ((e.key === "Enter" || e.key === " ") && e.target.name === "destino") { e.preventDefault(); trocarDestino(e.target.value, true); }
    });
    atlas.addEventListener("change", (e) => { if (e.target.name === "destino") atlasRealcar(e.target.value); });
    atlas.addEventListener("close", () => btnDestino.focus());
    // A rede mudou: a nota do Atlas e o aviso do GuIA acompanham (sem redesenhar enquanto a pessoa escreve).
    const redeMudou = () => {
      if (atlas.open) atlasNota();
      const campo = $("#pergunta-ia");
      if (location.hash !== "#/ia" || $("#busca").value || !campo || campo.value) return;
      const tinhaFoco = document.activeElement === campo;
      render();
      const novo = $("#pergunta-ia");
      if (tinhaFoco && novo) novo.focus({ preventScroll: true });
    };
    window.addEventListener("online", redeMudou);
    window.addEventListener("offline", redeMudou);
  } else {
    btnDestino.classList.add("so-um");
    btnDestino.setAttribute("aria-haspopup", "false");
  }
  // Acabou de trocar: oferece voltar para o destino anterior.
  let trocaRecente = null;
  try { trocaRecente = JSON.parse(sessionStorage.getItem(CHAVE_DESFAZER)); sessionStorage.removeItem(CHAVE_DESFAZER); } catch (e) {}
  // Pilares que o país não tem somem da barra; sem Perto de você, Explorar abre em Lugares.
  $('#abas [data-pilar="ia"]').hidden = !temSecao.ia;
  $('#abas [data-pilar="roteiro"]').hidden = !temSecao.roteiro;
  if (!temSecao.guia) $('#abas [data-pilar="explorar"]').setAttribute("href", "#/lugares");
  if (semTraducao) $("#aba-falar-nome").textContent = "Vocabulário";
  document.title = `Viajador · ${pais.nome}`;
  $("#mostrar-es").lang = LANG;
  // Atlas Vivo: o app abre no Explorar (Perto de você ou, sem guia, Lugares); a marca leva para lá também.
  // "#/" continua sendo o Falar. Destino em português é turismo, não comunicação: lá até "#/" abre no Explorar.
  const rotaAbertura = temSecao.guia ? "#/guia" : "#/lugares";
  if (["", "#"].includes(location.hash) || (semTraducao && location.hash === "#/")) history.replaceState(null, "", rotaAbertura);
  $(".marca").setAttribute("href", rotaAbertura);
  $(".marca").setAttribute("aria-label", "Viajador, Explorar");
  if (semTraducao) {
    $("#busca").placeholder = "Buscar palavra ou expressão";
  }
  // Diálogo do GPS (index.html): Ativar pede a localização; ao fechar, o foco volta para a pílula.
  const dialogoGps = $("#dialogo-gps");
  if (dialogoGps) {
    $("#gps-ativar").addEventListener("click", () => { focarPilulaGps = true; dialogoGps.close(); pedirPosicao(); });
    $("#gps-agora-nao").addEventListener("click", () => dialogoGps.close());
    dialogoGps.addEventListener("close", () => { const p = $("#pilula-gps"); if (p) p.focus(); });
  }
  // Carimbo da ficha (P09-A). Segurar (dedo, mouse, Espaço ou Enter) enche o carimbo em 600 ms e tira do álbum, com Desfazer.
  // Toque curto não apaga nada: explica e oferece "Tirar do álbum" (alternativa para quem não consegue segurar).
  const focarNaFicha = (sel) => { const el = main.querySelector(sel); if (el) el.focus({ preventScroll: true }); };
  function tirarDoAlbum(nome, teclado) {
    const data = jaFui[nome];
    if (!data) return;
    delete jaFui[nome];
    salvarMarcas();
    aprendeuTirar = true;
    render();
    focarNaFicha('.ficha-pe [data-acao="fui"]');
    avisar(`${nome} saiu do álbum.`, {
      acao: () => { jaFui[nome] = data; salvarMarcas(); render(); focarNaFicha("[data-segurar]"); avisar("Desfeito."); },
      focar: teclado,
      volta: main.querySelector('.ficha-pe [data-acao="fui"]'),
    });
  }
  // Roteiro salvo (P04-A): segurar a lixeira apaga, com Desfazer; toque curto oferece "Apagar agora".
  function apagarRoteiro(i, teclado) {
    roteiro.salvos = roteiro.salvos || [];
    const [s] = roteiro.salvos.splice(i, 1);
    if (!s) return;
    salvarRoteiro();
    abertos.add("salvos");
    render();
    const volta = focarVisivel(".rt-meus summary", '[data-acao="roteiro-salvar"]', ".rt-modo");
    avisar(`Apagado: ${s.nome}.`, {
      acao: () => {
        roteiro.salvos.splice(i, 0, s);
        salvarRoteiro();
        abertos.add("salvos");
        render();
        focarVisivel(`.rt-salvo-abrir[data-i="${i}"]`, ".rt-meus summary");
        avisar("Desfeito.");
      },
      focar: teclado,
      volta,
    });
  }
  function oferecerTirar(btn, teclado) {
    if (btn.dataset.segurar === "roteiro") {
      if (acabouDeSegurar) return;
      avisar("Para apagar, segure a lixeira.", { acao: () => apagarRoteiro(Number(btn.dataset.i), teclado), rotulo: "Apagar agora", focar: teclado, volta: btn });
      // O aviso não pode cobrir a lixeira que ele manda segurar.
      const aviso = $("#aviso").getBoundingClientRect();
      const r = btn.getBoundingClientRect();
      if (r.bottom > aviso.top - 8 && r.top < aviso.bottom) window.scrollBy(0, r.bottom - aviso.top + 16);
      return;
    }
    if (acabouDeSegurar || Date.now() - marcadoEm < 700) return;
    avisar("Para tirar do álbum, segure o carimbo.", { acao: () => tirarDoAlbum(btn.dataset.lugar, teclado), rotulo: "Tirar do álbum", focar: teclado, volta: btn });
  }
  function comecarSegurar(btn, teclado) {
    if (segurando) return;
    btn.style.setProperty("--seg", `${SEGURAR_MS}ms`);
    btn.classList.add("segurando");
    segurando = { btn, teclado, t: setTimeout(() => concluirSegurar(btn, teclado), SEGURAR_MS) };
  }
  function cancelarSegurar() {
    if (!segurando) return false;
    clearTimeout(segurando.t);
    segurando.btn.classList.remove("segurando");
    segurando = null;
    return true;
  }
  function concluirSegurar(btn, teclado) {
    segurando = null;
    acabouDeSegurar = true;
    setTimeout(() => { acabouDeSegurar = false; }, 400);
    btn.classList.remove("segurando");
    try { if (navigator.vibrate) navigator.vibrate(30); } catch (e) {}
    if (btn.dataset.segurar === "roteiro") apagarRoteiro(Number(btn.dataset.i), teclado);
    else tirarDoAlbum(btn.dataset.lugar, teclado);
  }
  main.addEventListener("pointerdown", (e) => {
    const b = e.target.closest("[data-segurar]");
    if (!b || e.button > 0) return;
    e.preventDefault();
    b.focus({ preventScroll: true });
    comecarSegurar(b, false);
  });
  ["pointerup", "pointercancel"].forEach((ev) => document.addEventListener(ev, () => cancelarSegurar()));
  main.addEventListener("pointerout", (e) => {
    if (segurando && e.target.closest("[data-segurar]") === segurando.btn && !segurando.btn.contains(e.relatedTarget)) cancelarSegurar();
  });
  main.addEventListener("click", (e) => {
    const b = e.target.closest("[data-segurar]");
    if (b && e.detail > 0) oferecerTirar(b, false);
  });
  main.addEventListener("keydown", (e) => {
    const b = e.target.closest("[data-segurar]");
    if (b && (e.key === " " || e.key === "Enter")) { e.preventDefault(); if (!e.repeat) comecarSegurar(b, true); }
  });
  main.addEventListener("keyup", (e) => {
    if (e.key !== " " && e.key !== "Enter") return;
    const b = e.target.closest("[data-segurar]");
    if (b && cancelarSegurar() && !acabouDeSegurar) oferecerTirar(b, true);
  });
  // Ficha aberta e a janela cruzou 768 px: troca acordeão por abas (ou o contrário).
  if (MQ_ACORDEAO.addEventListener) MQ_ACORDEAO.addEventListener("change", () => { if (main.dataset.tela === "ficha") render(); });
  retomarGps();
  // Funções puras para os testes (tests/logica.test.mjs). Não muda nada no navegador.
  window.VIAJADOR_INTERNO = { CONTORNOS, BANDEIRAS, CORES_CONFETE, planoDoAtlas, destinosDoRodape, temGuia: () => temSecao.ia, secoes: () => ({ ...temSecao }), subabas, PILARES, rankingOnline, prep, nomeIconeTema, ICONE_SITUACAO, ICONES, dataDaFoto, dataDeVisita, montarRoteiro, alinharDias, lerChegada, rotuloData, diaCerto, diasParaIncluir, lugaresCitados, calcularMoeda, lerNumero, montarContexto, orientacaoDaConversa, historicoDaConversa, resultadoDoGuia, trechosParaVoz, fraseDoQuiz, fraseDoQuizPara };
  render();
  lerFotosProprias();
  if (trocaRecente && paises[trocaRecente.de] && trocaRecente.de !== pais.codigo) {
    const anterior = paises[trocaRecente.de];
    avisar(`Agora ${prep(pais, "em")}.`, {
      acao: () => {
        try { localStorage.setItem(CHAVE_PAIS, anterior.codigo); } catch (e) {}
        history.replaceState(null, "", location.pathname + location.search);
        location.reload();
      },
      rotulo: "Desfazer",
      focar: trocaRecente.teclado,
      volta: btnDestino,
    });
  }
  // Abertura do Duck: sempre fica pelo menos 1 s no ar (contado desde que a página começou), com ou sem cache.
  const abertura = $("#abertura");
  if (abertura && abertura.classList) {
    const agora = window.performance && performance.now ? performance.now() : 0;
    setTimeout(() => {
      abertura.classList.add("saindo");
      setTimeout(() => abertura.remove(), 450);
    }, Math.max(0, LOADING_MINIMO - agora));
  }
})();
