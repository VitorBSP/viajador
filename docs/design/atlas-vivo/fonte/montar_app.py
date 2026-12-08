# Uso: python3 docs/design/atlas-vivo/fonte/montar_app.py [pasta-de-saida]  (precisa de Pillow)
# Gera o arquivo único (fora do repo, na pasta de saída) e o app.html leve ao lado dos protótipos.
# App único do Atlas Vivo: abre no Explorar (P02-A) e a barra inferior troca entre os protótipos aprovados.
import base64, io, json, re, subprocess, sys
from pathlib import Path
from PIL import Image
AQUI = Path(__file__).resolve().parent; A = AQUI.parent; R = A.parents[2]
SAIDA = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('.')
def js(o): return json.dumps(o, ensure_ascii=False).replace('</', '<\\/')
ids = set(json.loads(subprocess.check_output(['node', '-e', 'global.window={};require(process.argv[1]+"/data/uy.js");require(process.argv[1]+"/data/rs.js");const o=[];for(const p of Object.values(window.VIAJADOR.paises)){for(const g of p.guia){if(p.imagens.lugares[g.id])o.push(g.id)}}console.log(JSON.stringify(o))', str(R)])))
fotos = {}
for jpg in sorted((R / 'img/guia').glob('*.jpg')):
    if jpg.stem not in ids: continue
    im = Image.open(jpg).convert('RGB')
    if im.width > 640: im = im.resize((640, round(im.height * 640 / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=58, method=6)
    fotos[jpg.stem] = 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
duck = 'data:image/webp;base64,' + base64.b64encode((R / 'img/duck-loading.webp').read_bytes()).decode()
fontes = (A / 'fontes/fontes.css').read_text()
for w in re.findall(r'url\(\./([\w.-]+\.woff2)\)', fontes):
    fontes = fontes.replace(f'url(./{w})', 'url(data:font/woff2;base64,' + base64.b64encode((A / 'fontes' / w).read_bytes()).decode() + ')')
modelos = {}
for cod, src in [('p02', 'P02_atlas-interativo'), ('p03', 'P03_album-passaporte'), ('p04', 'P04_roteiro-cartografico'), ('p05', 'P05_detalhes-editoriais'), ('p06', 'P06_guia-identidade'), ('p07', 'P07_falar-na-rua')]:
    s = (A / src / 'prototipo.html').read_text()
    s = s.replace('<script src="../../../../data/uy.js"></script>', '<!--DADOS-->').replace('<script src="../../../../data/rs.js"></script>', '')
    s = s.replace('<link rel="stylesheet" href="../fontes/fontes.css">', '<!--FONTES-->')
    assert s.count('<!--DADOS-->') == 1 and s.count('<!--FONTES-->') == 1, cod
    s = re.sub(r'`\.\./\.\./\.\./\.\./img/guia/\$\{([\w.]+)\}\.jpg`', r'(window.FOTOS[\1] || "")', s)
    s = s.replace('"../../../../img/duck-loading.webp"', 'window.DUCK')
    assert '../../../../' not in s, (cod, re.findall(r'\.\./\.\./\.\./\.\./\S{0,40}', s))
    modelos[cod] = s
dados = {d: (R / f'data/{d}.js').read_text() for d in ('uy', 'rs')}
pagina = (AQUI / 'casca-app.html').read_text()
pagina = (pagina.replace('/*MODELOS*/', js(modelos)).replace('/*DADOS*/', js(dados))
          .replace('/*FOTOS*/', js(fotos)).replace('/*EXTRAS*/', js({'duck': duck, 'fontes': fontes})))
(SAIDA / 'viajador-atlas-vivo-app.html').write_text(pagina)
print(round(len(pagina) / 1e6, 2), 'MB')
# Versão do repositório: mesma casca, sem nada embutido; carrega cada prototipo.html ao lado
leve = (AQUI / 'casca-app.html').read_text()
for k in ('/*MODELOS*/', '/*DADOS*/', '/*FOTOS*/', '/*EXTRAS*/'): leve = leve.replace(k, 'null')
(A / 'app.html').write_text(leve)
print('app.html', len(leve), 'bytes')
