#!/usr/bin/env python3
"""Gera data/<código>.js a partir dos pacotes territoriais do Atlas (VitorBSP/duckai-viajador-packs).

O repositório de pacotes é só lido: o script nunca escreve, faz commit ou roda git nele.
Antes de gerar qualquer arquivo, confere:

  1. manifest.json (versão do schema, repositório consumidor, campos de cada território);
  2. o SHA-256 e o tamanho de cada pacote contra o manifesto;
  3. a coerência do pacote (código, source_commit, schema) e das mídias citadas
     (id com prefixo do território, licença em assets/licencas.json, destino em img/);
  4. que toda chave de primeiro nível (do pacote e de cada seção) tem destino conhecido (ESTRUTURA);
  5. que o gerado bate com as contagens do manifesto (frases = situações + lugares).

Se qualquer conferência falhar, nada é escrito.

Uso:
  python3 scripts/sync_acervo.py --fonte ../duckai-viajador-packs              confere e mostra o plano (não escreve)
  python3 scripts/sync_acervo.py --fonte ../duckai-viajador-packs --gerar      confere e escreve data/ar.js, data/sp.js e as imagens
  python3 scripts/sync_acervo.py --fonte ... --territorios ar                  só a Argentina

Depois de --gerar, rode python3 scripts/validar.py. Incluir os países em index.html e no sw.js
(NUCLEO/FOTOS) e subir a versão continua sendo um passo manual, revisado no PR.
"""
import argparse
import hashlib
import json
import re
import sys
from pathlib import Path, PurePosixPath

RAIZ = Path(__file__).resolve().parent.parent

# Territórios que o Viajador consome hoje. uy e rs já têm data/*.js editados à mão e ficam de fora.
TERRITORIOS_PADRAO = ("ar", "sp")
SCHEMA_SUPORTADO = 1  # major de schema_version aceito
REPO_CONSUMIDOR = "VitorBSP/viajador"
PASTAS_MIDIA = ("img/arte/", "img/guia/", "img/pessoas/")

# Decisões de apresentação do lado do Viajador (não são conteúdo do Atlas).
# As ilustrações de capa "inicio", "girias", "ditados" etc. são do Uruguai (bandeira, "¡TA!"):
# os territórios novos usam só as neutras, como o RS.
AJUSTES = {
    "ar": {"capas": ["lugares", "dicas", "favoritos"]},
    "sp": {"capas": ["lugares", "dicas", "favoritos"]},
}

# Campos aceitos em cada item, na ordem em que vão para o arquivo (espelho de scripts/validar.py).
# O que vier a mais no pacote é descartado e listado no relatório, para nada sumir em silêncio.
CAMPOS = {
    "frase": ("es", "pt", "pr", "dica", "regioes"),
    "situacao": ("id", "icone", "titulo", "frases"),
    "giria": ("es", "pt", "pr", "ex", "dica", "regioes"),
    "ditado": ("es", "pt", "uso", "regioes"),
    "falsoAmigo": ("es", "pt", "errado"),
    "regra": ("regra", "ex", "dica"),
    "comida": ("nome", "desc", "pedir", "regioes"),
    "conversa": ("id", "icone", "titulo", "passos"),
    "passo": ("titulo", "es"),
    "historia": ("id", "titulo", "icone", "intro", "base", "fundacao", "momentos", "costumes", "pessoas", "estrelas", "datas", "fontes"),
    "momento": ("data", "titulo", "texto"),
    "costume": ("titulo", "texto"),
    "pessoa": ("nome", "origem", "texto"),
    "estrela": ("nome", "area", "origem", "texto"),
    "fonte": ("titulo", "url"),
    "nivel": ("id", "titulo", "icone", "descricao", "perguntas"),
    "pergunta": ("pergunta", "imagem", "certa", "erradas", "explica"),
    "origem": ("lead", "imagem", "alt", "legenda", "quiz"),
    "moeda": ("codigo", "simbolo", "nome", "taxaPadrao", "atalhos", "gorjeta"),
    "rapida": ("rotulo", "icone", "es"),
    "cidade": ("cidade", "itens"),
    "lugar": ("nome", "icone", "dica", "prioridade", "minutos", "turno", "alternativa", "coords", "frases"),
    "guia": ("id", "lugar", "coords", "revisado", "resumo", "historia", "reparar", "fontes"),
    "etiqueta": ("titulo", "texto"),
    "check": ("id", "texto", "nota"),
    "futebol": ("intro", "titulos", "momentos", "clubes", "estadios", "idolos", "cultura", "jogo", "frases", "fontes"),
}

# Chaves de primeiro nível do pacote e de cada seção. "usar" vai para data/<código>.js; "ignorar" é
# metadado ou fonte geral sem lugar no schema do Viajador (sai no relatório). Qualquer outra chave
# faz o sync FALHAR: conteúdo novo do Atlas nunca some em silêncio.
ESTRUTURA = {
    "pacote": {"usar": {"meta", "historia", "lingua", "quiz", "lugares_guia"},
               "ignorar": {"schema_version", "exported_at", "source_repo", "source_commit"}},
    "meta": {"usar": {"codigo", "nome", "artigo", "bandeira", "idioma_voz", "cidades", "mapa", "moeda", "rapidas",
                      "parabens", "sugestoesIA"},
             "ignorar": {"revisado", "slug", "fontes"}},
    "historia": {"usar": {"origem", "historias"}, "ignorar": {"revisado"}},
    "lingua": {"usar": {"intro", "situacoes", "girias", "ditados", "falsosAmigos", "pronuncia", "comidas", "conversas",
                        "etiqueta", "checklist"},
               "ignorar": {"revisado", "fontes"}},
    "quiz": {"usar": {"quiz"}, "ignorar": {"revisado"}},
    "lugares_guia": {"usar": {"lugares", "guia", "futebol"}, "ignorar": {"revisado"}},
}
OBRIGATORIAS = ("meta", "historia", "lingua", "quiz")

# Contagens do manifesto conferidas contra o que foi gerado. "frases" soma situações e lugares.
CONTAGENS = {
    "situacoes": lambda p: len(p["situacoes"]),
    "frases": lambda p: sum(len(s["frases"]) for s in p["situacoes"]) + sum(len(l["frases"]) for c in p["lugares"] for l in c["itens"]),
    "girias": lambda p: len(p["girias"]),
    "ditados": lambda p: len(p["ditados"]),
    "falsosAmigos": lambda p: len(p["falsosAmigos"]),
    "comidas": lambda p: len(p["comidas"]),
    "historias": lambda p: len(p.get("historias", [])),
    "quiz_perguntas": lambda p: sum(len(n["perguntas"]) for n in p.get("quiz", [])),
    "lugares": lambda p: sum(len(c["itens"]) for c in p["lugares"]),
    "guia": lambda p: len(p.get("guia", [])),
}


class FalhaAcervo(Exception):
    """Conferência que impede a geração. Nada é escrito quando ela acontece."""


# ---------------------------------------------------------------- leitura (só leitura) ---

def sha256(caminho):
    h = hashlib.sha256()
    with open(caminho, "rb") as f:
        for bloco in iter(lambda: f.read(65536), b""):
            h.update(bloco)
    return h.hexdigest()


def ler_json(caminho):
    try:
        with open(caminho, "rb") as f:
            return json.loads(f.read().decode("utf-8"))
    except FileNotFoundError:
        raise FalhaAcervo(f"arquivo não encontrado: {caminho}")
    except (UnicodeDecodeError, json.JSONDecodeError) as e:
        raise FalhaAcervo(f"JSON inválido em {caminho}: {e}")


def caminho_seguro(fonte, relativo, onde):
    """Resolve um caminho do manifesto dentro da fonte, recusando absolutos e '..'."""
    if not isinstance(relativo, str) or not relativo:
        raise FalhaAcervo(f"{onde}: caminho ausente")
    p = PurePosixPath(relativo)
    if p.is_absolute() or ".." in p.parts or "\\" in relativo:
        raise FalhaAcervo(f"{onde}: caminho fora do repositório de pacotes: {relativo!r}")
    final = (fonte / Path(*p.parts)).resolve()
    if fonte.resolve() not in final.parents:
        raise FalhaAcervo(f"{onde}: caminho fora do repositório de pacotes: {relativo!r}")
    return final


# ---------------------------------------------------------------- conferências ---

def conferir_manifesto(manifesto):
    if not isinstance(manifesto, dict):
        raise FalhaAcervo("manifest.json deveria ser um objeto")
    versao = str(manifesto.get("schema_version", ""))
    if not re.fullmatch(r"\d+\.\d+\.\d+", versao):
        raise FalhaAcervo(f"manifest.json: schema_version inválido: {versao!r}")
    if int(versao.split(".")[0]) != SCHEMA_SUPORTADO:
        raise FalhaAcervo(f"manifest.json: schema {versao} não suportado (aceito {SCHEMA_SUPORTADO}.x)")
    if manifesto.get("consumer_repo") != REPO_CONSUMIDOR:
        raise FalhaAcervo(f"manifest.json: consumer_repo deveria ser {REPO_CONSUMIDOR}, veio {manifesto.get('consumer_repo')!r}")
    territorios = manifesto.get("territorios")
    if not isinstance(territorios, dict) or not territorios:
        raise FalhaAcervo("manifest.json: 'territorios' ausente ou vazio")
    for chave, t in territorios.items():
        onde = f"manifest.json:territorios.{chave}"
        if not isinstance(t, dict):
            raise FalhaAcervo(f"{onde}: deveria ser um objeto")
        for campo in ("codigo", "arquivo", "sha256", "bytes", "source_commit", "idioma_voz"):
            if campo not in t:
                raise FalhaAcervo(f"{onde}: falta o campo {campo!r}")
        if t["codigo"] != chave or not re.fullmatch(r"[a-z]{2}", chave):
            raise FalhaAcervo(f"{onde}: codigo {t['codigo']!r} não bate com a chave")
        if not re.fullmatch(r"[0-9a-f]{64}", str(t["sha256"])):
            raise FalhaAcervo(f"{onde}: sha256 inválido")
        if not isinstance(t["bytes"], int) or t["bytes"] <= 0:
            raise FalhaAcervo(f"{onde}: bytes inválido")
    return territorios


def conferir_pacote(fonte, codigo, entrada):
    """Confere tamanho e SHA-256 do pacote contra o manifesto e devolve o JSON lido."""
    onde = f"pacote {codigo}"
    arq = caminho_seguro(fonte, entrada["arquivo"], onde)
    if not arq.is_file():
        raise FalhaAcervo(f"{onde}: arquivo não encontrado: {entrada['arquivo']}")
    tamanho = arq.stat().st_size
    if tamanho != entrada["bytes"]:
        raise FalhaAcervo(f"{onde}: tamanho {tamanho} difere do manifesto ({entrada['bytes']})")
    obtido = sha256(arq)
    if obtido != entrada["sha256"]:
        raise FalhaAcervo(f"{onde}: SHA-256 não confere (manifesto {entrada['sha256']}, arquivo {obtido})")
    pacote = ler_json(arq)
    meta = pacote.get("meta") or {}
    if meta.get("codigo") != codigo:
        raise FalhaAcervo(f"{onde}: meta.codigo {meta.get('codigo')!r} difere de {codigo!r}")
    if pacote.get("source_commit") != entrada["source_commit"]:
        raise FalhaAcervo(f"{onde}: source_commit {pacote.get('source_commit')!r} difere do manifesto")
    if str(pacote.get("schema_version", "")).split(".")[0] != str(SCHEMA_SUPORTADO):
        raise FalhaAcervo(f"{onde}: schema_version {pacote.get('schema_version')!r} não suportado")
    if meta.get("idioma_voz") != entrada["idioma_voz"]:
        raise FalhaAcervo(f"{onde}: idioma_voz difere do manifesto")
    conferir_estrutura(pacote, onde)
    return pacote, obtido


def conferir_estrutura(pacote, onde):
    """Recusa chave de primeiro nível (do pacote ou de uma seção) que o sync não sabe para onde levar."""
    def checar(obj, regra, rotulo):
        desconhecidas = sorted(set(obj) - ESTRUTURA[regra]["usar"] - ESTRUTURA[regra]["ignorar"])
        if desconhecidas:
            raise FalhaAcervo(f"{onde}: {rotulo} tem chave(s) que o sync não mapeia: {', '.join(desconhecidas)}."
                              " Mapeie em scripts/sync_acervo.py (ESTRUTURA) antes de gerar, para nada sumir.")
    checar(pacote, "pacote", "o pacote")
    for parte in OBRIGATORIAS:
        if not isinstance(pacote.get(parte), dict):
            raise FalhaAcervo(f"{onde}: falta a seção {parte!r}")
    for parte in ESTRUTURA["pacote"]["usar"]:
        if parte in pacote:
            if not isinstance(pacote[parte], dict):
                raise FalhaAcervo(f"{onde}: a seção {parte!r} deveria ser um objeto")
            checar(pacote[parte], parte, f"a seção {parte!r}")


def conferir_midia(fonte, codigo, slug, licencas, imagem_id, imagem):
    """Confere uma mídia citada pelo pacote e devolve (licença, origem, destino)."""
    onde = f"mídia {imagem_id!r} ({codigo})"
    if not isinstance(imagem_id, str) or not imagem_id.startswith(f"{codigo}-"):
        raise FalhaAcervo(f"{onde}: id precisa do prefixo '{codigo}-'")
    itens = [i for i in licencas.get("items", []) if i.get("id") == imagem_id]
    if len(itens) != 1:
        raise FalhaAcervo(f"{onde}: {'ausente' if not itens else 'repetida'} em assets/licencas.json")
    lic = itens[0]
    if lic.get("territorio") not in (codigo, slug):
        raise FalhaAcervo(f"{onde}: território {lic.get('territorio')!r} na licença não é {codigo!r}")
    for campo in ("pagina_fonte", "licenca", "arquivo_destino"):
        if not lic.get(campo):
            raise FalhaAcervo(f"{onde}: licença sem {campo!r}")
    destino = lic["arquivo_destino"]
    if destino != imagem:
        raise FalhaAcervo(f"{onde}: pacote aponta {imagem!r}, licença aponta {destino!r}")
    p = PurePosixPath(destino)
    if not destino.startswith(PASTAS_MIDIA) or ".." in p.parts or not p.name.startswith(f"{codigo}-"):
        raise FalhaAcervo(f"{onde}: destino {destino!r} precisa estar em img/(arte|guia|pessoas)/ com prefixo '{codigo}-'")
    origem = caminho_seguro(fonte, destino, onde)
    if not origem.is_file():
        raise FalhaAcervo(f"{onde}: arquivo de mídia ausente no repositório de pacotes: {destino}")
    return lic, origem, destino


# ---------------------------------------------------------------- conversão ---

class Descartes:
    """Campos do pacote que o schema do Viajador não tem. Vão para o relatório."""

    def __init__(self):
        self.campos = {}

    def anotar(self, tipo, campo):
        self.campos.setdefault(tipo, {}).setdefault(campo, 0)
        self.campos[tipo][campo] += 1


def filtrar(item, tipo, descartes, filhos=None):
    """Mantém só os campos aceitos (na ordem do schema) e converte as listas filhas."""
    filhos = filhos or {}
    saida = {}
    for campo in item:
        if campo not in CAMPOS[tipo]:
            descartes.anotar(tipo, campo)
    for campo in CAMPOS[tipo]:
        if campo not in item:
            continue
        valor = item[campo]
        if campo in filhos:
            valor = [filtrar(x, filhos[campo], descartes) for x in valor]
        saida[campo] = valor
    return saida


def converter(pacote, ajustes, creditos, descartes):
    meta, historia, lingua, quiz = pacote["meta"], pacote["historia"], pacote["lingua"], pacote["quiz"]
    lg = pacote.get("lugares_guia") or {}
    p = {"codigo": meta["codigo"], "nome": meta["nome"]}
    if meta.get("artigo"):
        p["artigo"] = meta["artigo"]
    p["bandeira"] = meta["bandeira"]
    p["voz"] = list(meta["idioma_voz"])
    if ajustes.get("capas"):
        p["capas"] = list(ajustes["capas"])
    p["cidades"] = list(meta["cidades"])
    if meta.get("mapa"):
        p["mapa"] = meta["mapa"]
    if meta.get("parabens"):
        p["parabens"] = list(meta["parabens"])
    if meta.get("moeda"):
        p["moeda"] = filtrar(meta["moeda"], "moeda", descartes)
    if meta.get("rapidas"):
        p["rapidas"] = [filtrar(r, "rapida", descartes) for r in meta["rapidas"]]
    if meta.get("sugestoesIA"):
        p["sugestoesIA"] = list(meta["sugestoesIA"])
    p["intro"] = lingua["intro"]
    p["situacoes"] = [filtrar(s, "situacao", descartes, {"frases": "frase"}) for s in lingua.get("situacoes", [])]
    p["girias"] = [filtrar(g, "giria", descartes) for g in lingua.get("girias", [])]
    p["ditados"] = [filtrar(d, "ditado", descartes) for d in lingua.get("ditados", [])]
    p["falsosAmigos"] = [filtrar(f, "falsoAmigo", descartes) for f in lingua.get("falsosAmigos", [])]
    p["pronuncia"] = [filtrar(r, "regra", descartes) for r in lingua.get("pronuncia", [])]
    p["comidas"] = [filtrar(c, "comida", descartes) for c in lingua.get("comidas", [])]
    # Pacotes 0.1.0 não trazem lugares_guia: a lista fica vazia (aviso no validador).
    p["lugares"] = [filtrar(c, "cidade", descartes) | {"itens": [filtrar(l, "lugar", descartes, {"frases": "frase"}) for l in c.get("itens", [])]}
                    for c in lg.get("lugares", [])]
    if lingua.get("conversas"):
        p["conversas"] = [filtrar(c, "conversa", descartes, {"passos": "passo"}) for c in lingua["conversas"]]
    if lingua.get("etiqueta"):
        p["etiqueta"] = [filtrar(e, "etiqueta", descartes) for e in lingua["etiqueta"]]
    if lingua.get("checklist"):
        p["checklist"] = [filtrar(c, "check", descartes) for c in lingua["checklist"]]
    if lg.get("guia"):
        p["guia"] = [filtrar(g, "guia", descartes, {"fontes": "fonte"}) for g in lg["guia"]]
    historias = historia.get("historias", [])
    if historias:
        filhos = {"fundacao": "costume", "momentos": "momento", "costumes": "costume", "pessoas": "pessoa",
                  "estrelas": "estrela", "datas": "momento", "fontes": "fonte"}
        p["historias"] = [filtrar(h, "historia", descartes, filhos) for h in historias]
    if historia.get("origem"):
        p["origem"] = filtrar(historia["origem"], "origem", descartes)
    if creditos["origem"] or creditos["lugares"]:
        p["imagens"] = {"lugares": creditos["lugares"], "pessoas": {}}
        if creditos["origem"]:
            p["imagens"]["origem"] = creditos["origem"]
    if lg.get("futebol"):
        filhos = {"titulos": "costume", "momentos": "momento", "clubes": "costume", "estadios": "costume",
                  "idolos": "pessoa", "cultura": "costume", "jogo": "costume", "frases": "frase", "fontes": "fonte"}
        p["futebol"] = filtrar(lg["futebol"], "futebol", descartes, filhos)
    niveis = quiz.get("quiz", [])
    if niveis:
        p["quiz"] = [filtrar(n, "nivel", descartes, {"perguntas": "pergunta"}) for n in niveis]
    for secao, regra in (("pacote", "pacote"), *((s, s) for s in ESTRUTURA["pacote"]["usar"])):
        obj = pacote if secao == "pacote" else pacote.get(secao) or {}
        for chave in sorted(ESTRUTURA[regra]["ignorar"] - {"revisado", "schema_version", "exported_at", "source_repo", "source_commit", "slug"}):
            if obj.get(chave):
                descartes.anotar("seção", f"{secao}.{chave}")
    return p


def conferir_contagens(codigo, pais, entrada):
    """O que foi gerado precisa bater com as contagens do manifesto (frases = situações + lugares)."""
    esperado = entrada.get("contagens") or {}
    diferencas = [f"{k}: manifesto {esperado[k]}, gerado {f(pais)}" for k, f in CONTAGENS.items()
                  if k in esperado and esperado[k] != f(pais)]
    if diferencas:
        raise FalhaAcervo(f"pacote {codigo}: contagens não batem com o manifesto ({'; '.join(diferencas)})")


def credito_de(lic, destino):
    return {"arq": lic.get("arq") or PurePosixPath(destino).name, "pagina": lic["pagina_fonte"],
            "autor": lic.get("autor") or "autor não informado", "licenca": lic["licenca"]}


def montar_js(codigo, pais, entrada, sha):
    corpo = json.dumps(pais, ensure_ascii=False, indent=2)
    cabecalho = (
        f"// GERADO por scripts/sync_acervo.py a partir de VitorBSP/duckai-viajador-packs. Não edite à mão:\n"
        f"// corrija no acervo do Atlas e rode o sync de novo.\n"
        f"// Pacote {entrada['arquivo']} v{entrada.get('versao', '?')} (revisado {entrada.get('revisado', '?')}),"
        f" source_commit {entrada['source_commit']}, sha256 {sha}\n"
    )
    return (
        cabecalho
        + "window.VIAJADOR = window.VIAJADOR || { paises: {} };\n\n"
        + f"window.VIAJADOR.paises.{codigo} = {corpo};\n"
    )


# ---------------------------------------------------------------- orquestração ---

def preparar(fonte, territorios):
    """Faz todas as conferências e devolve o plano de escrita, sem tocar no disco."""
    fonte = Path(fonte)
    if not fonte.is_dir():
        raise FalhaAcervo(f"repositório de pacotes não encontrado: {fonte}")
    manifesto = ler_json(fonte / "manifest.json")
    entradas = conferir_manifesto(manifesto)
    licencas = ler_json(fonte / "assets" / "licencas.json")
    plano = []
    for codigo in territorios:
        if codigo not in entradas:
            raise FalhaAcervo(f"território {codigo!r} não está no manifest.json")
        entrada = entradas[codigo]
        pacote, sha = conferir_pacote(fonte, codigo, entrada)
        slug = entrada.get("slug") or pacote["meta"].get("slug") or codigo
        midias = []
        creditos = {"origem": None, "lugares": {}}
        origem = pacote["historia"].get("origem")
        if origem:
            lic, arq, destino = conferir_midia(fonte, codigo, slug, licencas, origem.get("imagem_id"), origem.get("imagem"))
            midias.append((arq, destino))
            creditos["origem"] = credito_de(lic, destino)
        # Fotos do guia: o app procura img/guia/<id do ponto>.jpg e o crédito em imagens.lugares[<id>].
        fotos_guia = {i["id"] for i in licencas.get("items", [])
                      if i.get("tipo") == "guia" and i.get("territorio") in (codigo, slug)}
        ids_guia = {g.get("id") for g in (pacote.get("lugares_guia") or {}).get("guia", [])}
        orfas = sorted(fotos_guia - ids_guia)
        if orfas:
            raise FalhaAcervo(f"pacote {codigo}: foto(s) de guia sem ponto no pacote: {', '.join(orfas)}")
        for gid in sorted(ids_guia & fotos_guia):
            lic, arq, destino = conferir_midia(fonte, codigo, slug, licencas, gid, f"img/guia/{gid}.jpg")
            midias.append((arq, destino))
            creditos["lugares"][gid] = credito_de(lic, destino)
        descartes = Descartes()
        pais = converter(pacote, AJUSTES.get(codigo, {}), creditos, descartes)
        conferir_contagens(codigo, pais, entrada)
        sem_foto = sorted(ids_guia - fotos_guia)
        plano.append({
            "codigo": codigo,
            "arquivo": f"data/{codigo}.js",
            "conteudo": montar_js(codigo, pais, entrada, sha),
            "midias": midias,
            "sha256": sha,
            "descartes": descartes.campos,
            "sem_foto": sem_foto,
            "pais": pais,
        })
    return plano


def escrever(plano, destino_raiz):
    destino_raiz = Path(destino_raiz)
    escritos = []
    for item in plano:
        alvo = destino_raiz / item["arquivo"]
        alvo.parent.mkdir(parents=True, exist_ok=True)
        alvo.write_text(item["conteudo"], encoding="utf-8", newline="\n")
        escritos.append(item["arquivo"])
        for origem, destino in item["midias"]:
            alvo_m = destino_raiz / destino
            alvo_m.parent.mkdir(parents=True, exist_ok=True)
            alvo_m.write_bytes(origem.read_bytes())
            if sha256(alvo_m) != sha256(origem):
                raise FalhaAcervo(f"cópia de {destino} não confere com a origem")
            escritos.append(destino)
    return escritos


def relatorio(plano):
    linhas = []
    for item in plano:
        p = item["pais"]
        contagens = ", ".join(f"{k} {f(p)}" for k, f in CONTAGENS.items())
        linhas.append(f"{item['codigo']}: sha256 OK ({item['sha256']}) → {item['arquivo']}, {len(item['midias'])} mídia(s)")
        linhas.append(f"  gerado (confere com o manifesto): {contagens}")
        if item["sem_foto"]:
            linhas.append(f"  pontos do guia sem foto no pacote: {', '.join(item['sem_foto'])}")
        for tipo, campos in sorted(item["descartes"].items()):
            lista = ", ".join(f"{c} ×{n}" for c, n in sorted(campos.items()))
            linhas.append(f"  descartado (fora do schema do Viajador) em {tipo}: {lista}")
    return "\n".join(linhas)


def main(argv=None):
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--fonte", required=True, help="checkout local (fixado) de VitorBSP/duckai-viajador-packs; só leitura")
    ap.add_argument("--territorios", default=",".join(TERRITORIOS_PADRAO), help="códigos separados por vírgula (padrão: ar,sp)")
    ap.add_argument("--gerar", action="store_true", help="escreve os arquivos (sem isto, só confere)")
    ap.add_argument("--destino", default=str(RAIZ), help=argparse.SUPPRESS)
    args = ap.parse_args(argv)
    territorios = [t.strip() for t in args.territorios.split(",") if t.strip()]
    try:
        plano = preparar(args.fonte, territorios)
        print(relatorio(plano))
        if not args.gerar:
            print("Conferência OK. Nada foi escrito (use --gerar).")
            return 0
        for arq in escrever(plano, args.destino):
            print(f"escrito: {arq}")
        print("Agora rode: python3 scripts/validar.py")
        return 0
    except FalhaAcervo as e:
        print(f"ERRO: {e}\nNada foi escrito.", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
