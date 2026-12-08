"""Testes do scripts/sync_acervo.py com um repositório de pacotes falso (fixture em diretório temporário).

Rodar: python3 -m unittest discover -s tests -p 'test_*.py'
Só biblioteca padrão. Não precisa do repositório privado VitorBSP/duckai-viajador-packs.
"""
import copy
import hashlib
import io
import json
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "scripts"))
import sync_acervo  # noqa: E402
import validar  # noqa: E402

JPEG = b"\xff\xd8\xff\xe0" + b"fixture" * 10 + b"\xff\xd9"

PACOTE_XX = {
    "schema_version": "1.0.0",
    "source_repo": "VitorBSP/duckai-atlas-acervo",
    "source_commit": "abc1234",
    "meta": {
        "codigo": "xx", "slug": "xx", "nome": "Terra Falsa", "artigo": "a", "bandeira": "🏳️",
        "idioma_voz": ["es-AR", "es"], "cidades": ["Capital"], "mapa": {"Capital": [1, 1]},
        "moeda": {"codigo": "XXX", "simbolo": "$", "nome": "Peso falso", "taxaPadrao": 10, "atalhos": [100, 500]},
        "rapidas": [{"rotulo": "Conta", "icone": "🧾", "es": "La cuenta, por favor."}],
        "fontes": [{"titulo": "Fonte", "url": "https://exemplo.org"}],
    },
    "historia": {
        "origem": {"lead": "Lead.", "imagem_id": "xx-praca", "imagem": "img/arte/xx-praca.jpg", "alt": "Praça",
                   "legenda": "Foto de alguém, CC BY 4.0.", "quiz": "terra"},
        "historias": [
            {"id": "terra", "titulo": "Terra", "icone": "🏳️", "intro": "Intro.",
             "momentos": [{"data": "1810", "titulo": "Marco", "texto": "Texto."}],
             "costumes": [], "pessoas": [], "estrelas": [], "datas": [],
             "fontes": [{"titulo": "Fonte", "url": "https://exemplo.org/h"}],
             "fundacao": [{"titulo": "Fundação", "texto": "Texto."}]},
            {"id": "capital", "titulo": "Capital", "icone": "🏛️", "intro": "Intro.", "base": "terra",
             "momentos": [], "costumes": [], "pessoas": [], "estrelas": [], "datas": [],
             "fontes": [{"titulo": "Fonte", "url": "https://exemplo.org/c"}]},
        ],
    },
    "lingua": {
        "intro": "Espanhol de teste.",
        "situacoes": [{"id": "comer", "icone": "🍽️", "titulo": "Comer",
                       "frases": [{"es": "La cuenta, por favor.", "pt": "A conta, por favor.", "pr": "la KUEN-ta, por fa-BOR."}]}],
        "girias": [{"es": "Pibe", "pt": "Rapaz", "pr": "PI-be", "ex": "Un pibe."}],
        "ditados": [{"es": "Más vale tarde que nunca.", "pt": "Antes tarde do que nunca.", "uso": "Quando chega."}],
        "falsosAmigos": [{"es": "Oficina", "pt": "Escritório", "errado": "Oficina mecânica"}],
        "pronuncia": [{"regra": "Voseo", "ex": "vos tenés"}],
        "comidas": [{"nome": "Empanada", "desc": "Massa recheada.", "pedir": "Una empanada."}],
        "conversas": [{"id": "pedir", "icone": "🍽️", "titulo": "Pedir",
                       "passos": [{"titulo": "Conta", "es": ["La cuenta, por favor."]}]}],
        "fontes": [{"titulo": "RAE", "url": "https://rae.es"}],
    },
    "quiz": {"quiz": [{"id": "terra", "titulo": "Terra", "icone": "🏳️", "descricao": "Teste.",
                       "perguntas": [{"id": "q1", "topico_id": "t", "dificuldade": "essencial",
                                      "pergunta": "Ano?", "certa": "1810", "erradas": ["1816", "1853", "1880"],
                                      "explica": "Porque sim.", "fontes": [{"titulo": "F", "url": "https://x.org"}]}]}]},
}

LICENCAS = {"schema_version": "1.0.0", "items": [
    {"id": "xx-praca", "territorio": "xx", "tipo": "origem", "arq": "Praca.jpg",
     "arquivo_destino": "img/arte/xx-praca.jpg", "pagina_fonte": "https://commons.wikimedia.org/wiki/File:Praca.jpg",
     "autor": "Alguém", "licenca": "CC BY 4.0", "revisado": "2026-12"},
]}


def montar_fonte(raiz, pacote=None, licencas=None, ajuste_manifesto=None):
    """Escreve um repositório de pacotes falso, com manifesto e SHA-256 corretos."""
    raiz = Path(raiz)
    pacote = pacote if pacote is not None else PACOTE_XX
    (raiz / "territorios").mkdir(parents=True)
    (raiz / "assets").mkdir()
    (raiz / "img" / "arte").mkdir(parents=True)
    dados = json.dumps(pacote, ensure_ascii=False, indent=2).encode("utf-8")
    (raiz / "territorios" / "xx.pack.json").write_bytes(dados)
    (raiz / "img" / "arte" / "xx-praca.jpg").write_bytes(JPEG)
    (raiz / "assets" / "licencas.json").write_text(json.dumps(licencas or LICENCAS), encoding="utf-8")
    entrada = {"codigo": "xx", "slug": "xx", "nome": "Terra Falsa", "versao": "0.1.0", "revisado": "2026-12",
               "arquivo": "territorios/xx.pack.json", "sha256": hashlib.sha256(dados).hexdigest(),
               "bytes": len(dados), "source_commit": "abc1234", "idioma_voz": ["es-AR", "es"]}
    manifesto = {"schema_version": "1.0.0", "source_repo": "VitorBSP/duckai-atlas-acervo",
                 "consumer_repo": "VitorBSP/viajador", "territorios": {"xx": entrada}}
    if ajuste_manifesto:
        ajuste_manifesto(manifesto)
    (raiz / "manifest.json").write_text(json.dumps(manifesto), encoding="utf-8")
    return raiz


def foto_da_arvore(raiz):
    return {p.relative_to(raiz).as_posix(): hashlib.sha256(p.read_bytes()).hexdigest()
            for p in sorted(Path(raiz).rglob("*")) if p.is_file()}


class SyncAcervoTest(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        base = Path(self._tmp.name)
        self.fonte_dir = base / "packs"
        self.destino = base / "viajador"
        self.destino.mkdir()

    def tearDown(self):
        self._tmp.cleanup()

    def rodar(self, *extra):
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            codigo = sync_acervo.main(["--fonte", str(self.fonte_dir), "--territorios", "xx",
                                       "--destino", str(self.destino), *extra])
        return codigo, out.getvalue(), err.getvalue()

    def assertNadaEscrito(self):
        self.assertEqual(list(self.destino.rglob("*")), [], "o destino deveria continuar vazio")

    # ------------------------------------------------------------ caminho feliz ---

    def test_gera_arquivo_valido_e_copia_midia(self):
        montar_fonte(self.fonte_dir)
        codigo, out, _ = self.rodar("--gerar")
        self.assertEqual(codigo, 0, out)
        js = self.destino / "data" / "xx.js"
        self.assertTrue(js.is_file())
        self.assertEqual((self.destino / "img/arte/xx-praca.jpg").read_bytes(), JPEG)
        # O arquivo gerado passa no validador real do Viajador, sem erros.
        paises = validar.carregar(js)
        self.assertEqual([c for c, _ in paises], ["xx"])
        r = validar.Relatorio("xx")
        validar.checar_pais(r, "xx", paises[0][1], "xx")
        erros = [e for e in r.erros if "imagem não existe" not in e[2]]  # a imagem vai para o destino temporário
        self.assertEqual(erros, [])
        self.assertFalse([a for a in r.avisos if "campo desconhecido" in a[2]], r.avisos)

    def test_sem_gerar_so_confere(self):
        montar_fonte(self.fonte_dir)
        codigo, out, _ = self.rodar()
        self.assertEqual(codigo, 0)
        self.assertIn("Nada foi escrito", out)
        self.assertNadaEscrito()

    def test_fonte_nao_e_modificada(self):
        montar_fonte(self.fonte_dir)
        antes = foto_da_arvore(self.fonte_dir)
        self.assertEqual(self.rodar("--gerar")[0], 0)
        self.assertEqual(foto_da_arvore(self.fonte_dir), antes)

    def test_saida_e_deterministica(self):
        montar_fonte(self.fonte_dir)
        self.rodar("--gerar")
        primeira = (self.destino / "data/xx.js").read_bytes()
        self.rodar("--gerar")
        self.assertEqual((self.destino / "data/xx.js").read_bytes(), primeira)

    def test_descarta_campos_fora_do_schema_e_relata(self):
        montar_fonte(self.fonte_dir)
        codigo, out, _ = self.rodar()
        self.assertEqual(codigo, 0)
        self.assertIn("topico_id", out)
        plano = sync_acervo.preparar(self.fonte_dir, ["xx"])
        pais = plano[0]["pais"]
        self.assertEqual(set(pais["quiz"][0]["perguntas"][0]), {"pergunta", "certa", "erradas", "explica"})
        self.assertNotIn("imagem_id", pais["origem"])
        self.assertEqual(pais["imagens"]["origem"]["licenca"], "CC BY 4.0")
        self.assertEqual(pais["voz"], ["es-AR", "es"])
        self.assertEqual(pais["historias"][1]["base"], "terra")

    # ------------------------------------------------------------ integridade ---

    def test_sha256_divergente_bloqueia(self):
        montar_fonte(self.fonte_dir, ajuste_manifesto=lambda m: m["territorios"]["xx"].update(sha256="0" * 64))
        codigo, _, err = self.rodar("--gerar")
        self.assertEqual(codigo, 1)
        self.assertIn("SHA-256 não confere", err)
        self.assertNadaEscrito()

    def test_pacote_adulterado_depois_do_manifesto_bloqueia(self):
        montar_fonte(self.fonte_dir)
        arq = self.fonte_dir / "territorios/xx.pack.json"
        dados = bytearray(arq.read_bytes())
        i = dados.index(b"Terra Falsa")
        dados[i:i + 5] = b"Terrb"  # mesmo tamanho, conteúdo diferente
        arq.write_bytes(bytes(dados))
        codigo, _, err = self.rodar("--gerar")
        self.assertEqual(codigo, 1)
        self.assertIn("SHA-256", err)
        self.assertNadaEscrito()

    def test_tamanho_divergente_bloqueia(self):
        montar_fonte(self.fonte_dir, ajuste_manifesto=lambda m: m["territorios"]["xx"].update(bytes=1))
        codigo, _, err = self.rodar("--gerar")
        self.assertEqual(codigo, 1)
        self.assertIn("tamanho", err)
        self.assertNadaEscrito()

    def test_manifesto_de_outro_consumidor_bloqueia(self):
        montar_fonte(self.fonte_dir, ajuste_manifesto=lambda m: m.update(consumer_repo="VitorBSP/outro"))
        codigo, _, err = self.rodar("--gerar")
        self.assertEqual(codigo, 1)
        self.assertIn("consumer_repo", err)
        self.assertNadaEscrito()

    def test_schema_major_nao_suportado_bloqueia(self):
        montar_fonte(self.fonte_dir, ajuste_manifesto=lambda m: m.update(schema_version="2.0.0"))
        self.assertEqual(self.rodar("--gerar")[0], 1)
        self.assertNadaEscrito()

    def test_caminho_fora_do_repositorio_bloqueia(self):
        montar_fonte(self.fonte_dir, ajuste_manifesto=lambda m: m["territorios"]["xx"].update(arquivo="../segredo.json"))
        codigo, _, err = self.rodar("--gerar")
        self.assertEqual(codigo, 1)
        self.assertIn("fora do repositório", err)
        self.assertNadaEscrito()

    def test_territorio_ausente_no_manifesto_bloqueia(self):
        montar_fonte(self.fonte_dir)
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            codigo = sync_acervo.main(["--fonte", str(self.fonte_dir), "--territorios", "zz", "--destino", str(self.destino), "--gerar"])
        self.assertEqual(codigo, 1)
        self.assertIn("não está no manifest.json", err.getvalue())
        self.assertNadaEscrito()

    def test_source_commit_divergente_bloqueia(self):
        pacote = copy.deepcopy(PACOTE_XX)
        pacote["source_commit"] = "fff0000"
        montar_fonte(self.fonte_dir, pacote=pacote)
        codigo, _, err = self.rodar("--gerar")
        self.assertEqual(codigo, 1)
        self.assertIn("source_commit", err)

    # ------------------------------------------------------------ mídias ---

    def test_midia_sem_prefixo_do_territorio_bloqueia(self):
        pacote = copy.deepcopy(PACOTE_XX)
        pacote["historia"]["origem"]["imagem_id"] = "praca"
        montar_fonte(self.fonte_dir, pacote=pacote)
        codigo, _, err = self.rodar("--gerar")
        self.assertEqual(codigo, 1)
        self.assertIn("prefixo 'xx-'", err)
        self.assertNadaEscrito()

    def test_midia_sem_licenca_bloqueia(self):
        montar_fonte(self.fonte_dir, licencas={"items": []})
        codigo, _, err = self.rodar("--gerar")
        self.assertEqual(codigo, 1)
        self.assertIn("licencas.json", err)
        self.assertNadaEscrito()

    def test_midia_de_outro_territorio_bloqueia(self):
        lic = copy.deepcopy(LICENCAS)
        lic["items"][0]["territorio"] = "uy"
        montar_fonte(self.fonte_dir, licencas=lic)
        self.assertEqual(self.rodar("--gerar")[0], 1)
        self.assertNadaEscrito()

    def test_destino_de_midia_fora_de_img_bloqueia(self):
        lic = copy.deepcopy(LICENCAS)
        pacote = copy.deepcopy(PACOTE_XX)
        lic["items"][0]["arquivo_destino"] = pacote["historia"]["origem"]["imagem"] = "data/xx-praca.jpg"
        montar_fonte(self.fonte_dir, pacote=pacote, licencas=lic)
        codigo, _, err = self.rodar("--gerar")
        self.assertEqual(codigo, 1)
        self.assertIn("img/(arte|guia|pessoas)", err)
        self.assertNadaEscrito()


if __name__ == "__main__":
    unittest.main()
