# Uso: python3 docs/design/atlas-vivo/fonte/montar.py (de qualquer pasta).
# Monta os protótipos da Onda 2 a partir dos modelos + trechos comuns do P05 (tokens, topo, rodapé, barra inferior).
import re, sys
from pathlib import Path
AQUI = Path(__file__).resolve().parent
A = AQUI.parent  # docs/design/atlas-vivo
import subprocess
# Faixas de linhas valem para o P05 da Onda 1 (commit 3f0089f); os ajustes do P05-A vieram depois
p05 = subprocess.run(['git','-C',str(A),'show','3f0089f:docs/design/atlas-vivo/P05_detalhes-editoriais/prototipo.html'],capture_output=True,text=True,check=True).stdout.split('\n')
def linhas(i, j): return '\n'.join(p05[i - 1:j])
css_base = linhas(16, 185) + '\n' + linhas(211, 226) + '\n' + linhas(312, 326) + '\n' + linhas(482, 507)
s05 = '\n'.join(p05)
nav = re.search(r'  <nav class="v-bottom-nav".*?</nav>', s05, re.S).group(0)
consts = re.search(r'      const CONTORNOS = \{.*?\n      \};\n      const BANDEIRAS = \{.*?\n      \};', s05, re.S).group(0)
norm = re.search(r'  <script>\n    // Travessão vira hífen.*?</script>', s05, re.S).group(0)
sys.path.insert(0, str(AQUI))
import motor
for nome, destino in [('p11.html', 'P11_ctas-e-estados-vazios/prototipo.html'), ('p09.html', 'P09_microinteracoes/prototipo.html'), ('p07.html', 'P07_falar-na-rua/prototipo.html'), ('p06.html', 'P06_guia-identidade/prototipo.html'), ('p04.html', 'P04_roteiro-cartografico/prototipo.html'), ('p03.html', 'P03_album-passaporte/prototipo.html')]:
    if not (AQUI / 'modelos' / nome).exists(): continue
    s = (AQUI / 'modelos' / nome).read_text()
    s = s.replace('/*CSS_BASE*/', css_base).replace('<!--BARRA_INFERIOR-->', nav).replace('/*CONTORNOS_BANDEIRAS*/', consts).replace('<!--NORMALIZA-->', norm).replace('/*MOTOR_ROTEIRO*/', motor.motor_roteiro()).replace('/*MOTOR_ALBUM*/', motor.motor_album())
    assert '/*CSS_BASE*/' not in s and 'BARRA_INFERIOR' not in s and '/*MOTOR_' not in s
    (A / destino).write_text(s)
    print('ok', destino, len(s.split('\n')), 'linhas')
