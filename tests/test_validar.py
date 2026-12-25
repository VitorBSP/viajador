"""Testes das regras do scripts/validar.py que olham para o servidor e para mais de um destino (#147, #145).

Rodar: python3 -m unittest discover -s tests -p 'test_*.py'
Só biblioteca padrão. Cada caso copia um data/*.js real para uma pasta temporária e muda um detalhe.
"""
import io
import re
import sys
import tempfile
import unittest
from contextlib import redirect_stdout
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "scripts"))
import validar  # noqa: E402


def rodar(arquivos):
    """Roda o validar.main com os arquivos dados e devolve (código de saída, saída)."""
    validar.PAISES_COM_RANKING.clear()
    validar.FOTOS_POR_PAIS.clear()
    saida = io.StringIO()
    with redirect_stdout(saida):
        codigo = validar.main([str(a) for a in arquivos])
    return codigo, saida.getvalue()


class RegrasDoServidorEColisoes(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.data = Path(self.tmp.name) / "data"
        self.data.mkdir()

    def tearDown(self):
        self.tmp.cleanup()

    def copia(self, codigo, troca=None):
        texto = (RAIZ / "data" / f"{codigo}.js").read_text(encoding="utf-8")
        if troca:
            antes, depois = troca
            self.assertIn(antes, texto)
            texto = texto.replace(antes, depois, 1)
        destino = self.data / f"{codigo}.js"
        destino.write_text(texto, encoding="utf-8")
        return destino

    def test_dados_reais_passam(self):
        codigo, saida = rodar([RAIZ / "data" / f"{c}.js" for c in ("uy", "rs", "ar", "sp")])
        self.assertEqual(codigo, 0, saida)
        self.assertIn("territorios: 0 erro(s)", saida)

    def test_ia_sem_persona_no_servidor(self):
        sp = self.copia("sp", ('"codigo": "sp",', '"codigo": "sp", "ia": true,'))
        codigo, saida = rodar([sp])
        self.assertEqual(codigo, 1)
        self.assertIn('o GuIA ainda não tem persona para "sp"', saida)

    def test_ranking_com_nivel_fora_da_tabela_e_em_dois_paises(self):
        sp = self.copia("sp", ('"codigo": "sp",', '"codigo": "sp", "ranking": true,'))
        codigo, saida = rodar([sp, RAIZ / "data" / "uy.js"])
        self.assertEqual(codigo, 1)
        self.assertRegex(saida, r'o nível "[^"]+" não cabe em supabase/ranking\.sql')
        self.assertIn("mais de um país com ranking: true", saida)

    def test_prefixo_reservado_ao_destino_gerado(self):
        uy = self.copia("uy", ('id: "arboretum-lussich"', 'id: "ar-arboretum-lussich"'))
        codigo, saida = rodar([uy, RAIZ / "data" / "ar.js"])
        self.assertEqual(codigo, 1)
        self.assertIn('usa o prefixo "ar-", reservado ao destino gerado pelo sync', saida)

    def test_id_repetido_entre_destinos(self):
        texto = (RAIZ / "data" / "rs.js").read_text(encoding="utf-8")
        id_rs = re.search(r'\n      id: "([a-z0-9-]+)",\n      lugar:', texto).group(1)
        uy = self.copia("uy", ('id: "arboretum-lussich"', f'id: "{id_rs}"'))
        codigo, saida = rodar([uy, RAIZ / "data" / "rs.js"])
        self.assertEqual(codigo, 1)
        self.assertIn(f'id "{id_rs}" também existe em', saida)

    def test_frases_quiz_precisam_de_3_textos(self):
        rs = self.copia("rs", ('frasesQuiz: ["Perfeito. Já pode tomar chimarrão na roda.", ', 'frasesQuiz: ['))
        codigo, saida = rodar([rs])
        self.assertEqual(codigo, 1)
        self.assertIn("frasesQuiz: deveria ser uma lista com 3 textos não vazios", saida)


if __name__ == "__main__":
    unittest.main()
