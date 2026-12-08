# Extrai do app.js, sem reescrever, o motor do roteiro e os níveis do álbum.
import re
from pathlib import Path
APP = (Path(__file__).resolve().parents[4] / 'app.js').read_text()
def pega(ini, fim):
    i = APP.index(ini); j = APP.index(fim, i) + len(fim)
    return APP[i:j]
def motor_roteiro():
    partes = [
        pega('  function distanciaKm(a, b) {', '\n  }\n'),
        pega('  const formatarDist =', ';\n'),
        pega('  const TURNOS =', '\n  const DIAS_MAX'), pega('= 30;', '\n')[0:0],
    ]
    # constantes TURNOS..DIAS_MAX (linha a linha)
    i = APP.index('  const TURNOS ='); j = APP.index('\n', APP.index('  const DIAS_MAX', i)) + 1
    partes[2] = APP[i:j]
    partes.append(pega('  const formatarTempo =', '    return { agenda: r.agenda, faltam, sobras, escolhidos, longe, estrada: conta };\n  }\n'))
    partes.append(pega('  let ultimoAviso = { chave: null, valor: null };', '    ultimoAviso = { chave, valor };\n    return valor;\n  }\n') if '    ultimoAviso = { chave, valor };\n    return valor;\n  }\n' in APP else '')
    corpo = ''.join(partes)
    return ('      // Motor do roteiro copiado literalmente de app.js (montarRoteiro, diasParaIncluir e auxiliares) pelo montar.py\n'
            '      function motorRoteiro(pais) {\n        const pontos = () => pais.guia || [];\n' + corpo +
            '        return { montarRoteiro, diasParaIncluir, formatarTempo, formatarDist, estradaEntre, lugarPorNome, coordsDoLugar, distanciaKm, TURNOS, MIN_PADRAO, DIA_INTEIRO, DIAS_MAX };\n      }\n')
def motor_album():
    i = APP.index('  const NIVEIS_ALBUM = ['); j = APP.index('  };\n', APP.index('  const contaAlbum', i)) + 5
    return ('      // Níveis do álbum copiados literalmente de app.js (NIVEIS_ALBUM, contaAlbum) pelo montar.py\n'
            '      function motorAlbum(jaFui) {\n' + APP[i:j] + '        return { NIVEIS_ALBUM, contaAlbum };\n      }\n')
if __name__ == '__main__':
    m = motor_roteiro(); print(len(m.split('\n')), 'linhas motor'); print('ultimoAviso' in m, m[-300:])
    print(motor_album())
