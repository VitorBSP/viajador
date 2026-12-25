#!/usr/bin/env python3
"""Valida os arquivos de país do Viajador (formato em data/SCHEMA.md).

Uso:
  python scripts/validar.py                 valida data/*.js (ignora os que começam com _)
  python scripts/validar.py data/uy.js      valida só os arquivos indicados

Saída: 0 = sem erros (avisos não reprovam) · 1 = há erros.
"""
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent

# Campos de cada tipo de item: True = obrigatório, False = opcional.
FRASE = {"es": True, "pt": True, "pr": True, "dica": False, "regioes": False}
SITUACAO = {"id": True, "icone": True, "titulo": True, "frases": True}
GIRIA = {"es": True, "pt": True, "pr": True, "ex": False, "dica": False, "regioes": False}
DITADO = {"es": True, "pt": True, "uso": True, "regioes": False}
FALSO_AMIGO = {"es": True, "pt": True, "errado": True}
REGRA = {"regra": True, "ex": True, "dica": False}
COMIDA = {"nome": True, "desc": True, "pedir": True, "regioes": False}
CIDADE = {"cidade": True, "itens": True}
LUGAR = {"nome": True, "icone": True, "dica": True, "frases": True, "prioridade": False, "minutos": False, "turno": False, "alternativa": False, "coords": False}
PAIS = {
    "codigo": True, "nome": True, "bandeira": True, "voz": True, "cidades": True, "intro": True,
    "situacoes": True, "girias": True, "ditados": True, "falsosAmigos": True,
    "pronuncia": True, "comidas": True, "lugares": True,
    "conversas": False, "etiqueta": False, "checklist": False, "guia": False,
    "historias": False, "quiz": False, "futebol": False, "imagens": False,
    "artigo": False, "ia": False, "origem": False, "sugestoesIA": False, "rapidas": False, "capas": False, "mapa": False, "parabens": False, "moeda": False,
    "ranking": False, "frasesQuiz": False, "rotuloCidades": False,
}
# O que o servidor aceita hoje. `ia: true` só vale para país com persona em supabase/functions/guia/index.ts,
# e `ranking: true` só para um país cujos níveis caibam na tabela de supabase/ranking.sql (que não tem coluna de país).
PERSONAS_GUIA = {"uy", "rs"}
PAISES_COM_RANKING = []
FOTOS_POR_PAIS = []  # (arquivo, código, gerado pelo sync?, ids de foto do guia), para checar_colisoes()
MOEDA = {"codigo": True, "simbolo": True, "nome": True, "taxaPadrao": True, "atalhos": True, "gorjeta": False}
RAPIDA = {"rotulo": True, "icone": True, "es": True}
CAPAS = {"inicio", "guia", "historia", "futebol", "quiz", "conversas", "lugares", "girias", "ditados", "dicas", "preparar", "favoritos", "ia"}
ORIGEM = {"lead": True, "imagem": True, "alt": True, "legenda": True, "quiz": False}
FUTEBOL = {"intro": True, "titulos": True, "momentos": True, "clubes": True, "estadios": True, "idolos": True,
           "cultura": True, "jogo": True, "frases": True, "fontes": True}
HISTORIA = {"id": True, "titulo": True, "icone": True, "intro": True, "base": False, "fundacao": False, "momentos": True, "costumes": True,
            "pessoas": True, "estrelas": True, "datas": True, "fontes": True}
MOMENTO = {"data": True, "titulo": True, "texto": True}
COSTUME = {"titulo": True, "texto": True}
PESSOA = {"nome": True, "origem": True, "texto": True}
ESTRELA = {"nome": True, "area": True, "origem": True, "texto": True}
NIVEL = {"id": True, "titulo": True, "icone": True, "descricao": True, "perguntas": True}
PERGUNTA = {"pergunta": True, "imagem": False, "certa": True, "erradas": True, "explica": True}
GUIA = {"id": True, "lugar": True, "coords": True, "revisado": True, "resumo": True, "historia": True, "reparar": True, "fontes": True}
FONTE = {"titulo": True, "url": True}
CONVERSA = {"id": True, "icone": True, "titulo": True, "passos": True}
PASSO = {"titulo": True, "es": True}
ETIQUETA = {"titulo": True, "texto": True}
CHECK = {"id": True, "texto": True, "nota": False}


class ErroDeLeitura(Exception):
    pass


class Obj(dict):
    linha = 0


def linha_de(texto, pos):
    return texto.count("\n", 0, pos) + 1


def sem_comentarios(texto):
    """Troca comentários por espaços, mantendo as posições e as quebras de linha."""
    saida = list(texto)
    i, n = 0, len(texto)
    while i < n:
        c = texto[i]
        if c in "\"'`":
            i += 1
            while i < n and texto[i] != c:
                i += 2 if texto[i] == "\\" else 1
            i += 1
        elif texto.startswith("//", i) or texto.startswith("/*", i):
            fim_txt = "\n" if texto[i + 1] == "/" else "*/"
            fim = texto.find(fim_txt, i + 2)
            fim = n if fim < 0 else fim + (0 if fim_txt == "\n" else 2)
            for j in range(i, fim):
                if saida[j] != "\n":
                    saida[j] = " "
            i = fim
        else:
            i += 1
    return "".join(saida)


class Leitor:
    """Lê um literal de objeto JS: só dados, sem expressões nem código."""

    ESCAPES = {"n": "\n", "t": "\t", "r": "\r", "b": "\b", "f": "\f", "v": "\v", "0": "\0"}

    def __init__(self, texto, pos):
        self.t = texto
        self.i = pos

    def falha(self, msg):
        raise ErroDeLeitura(f"linha {linha_de(self.t, self.i)}: {msg}")

    def pula(self):
        while self.i < len(self.t) and self.t[self.i].isspace():
            self.i += 1

    def atual(self):
        self.pula()
        return self.t[self.i] if self.i < len(self.t) else ""

    def valor(self):
        c = self.atual()
        if c == "{":
            return self.objeto()
        if c == "[":
            return self.lista()
        if c in ("'", '"'):
            return self.texto()
        m = re.compile(r"-?\d+(\.\d+)?|true\b|false\b|null\b").match(self.t, self.i)
        if m:
            self.i = m.end()
            return json.loads(m.group())
        self.falha(f"valor não permitido (só literais de dados): {self.t[self.i:self.i + 20]!r}")

    def objeto(self):
        o = Obj()
        o.linha = linha_de(self.t, self.i)
        self.i += 1
        while self.atual() != "}":
            if self.atual() in ("'", '"'):
                chave = self.texto()
            else:
                m = re.compile(r"[A-Za-z_$][\w$]*").match(self.t, self.i)
                if not m:
                    self.falha("esperava o nome de um campo")
                chave = m.group()
                self.i = m.end()
            if chave in o:
                self.falha(f'campo "{chave}" repetido no mesmo objeto')
            if self.atual() != ":":
                self.falha(f'esperava ":" depois de "{chave}"')
            self.i += 1
            o[chave] = self.valor()
            if self.atual() == ",":
                self.i += 1
            elif self.atual() != "}":
                self.falha('esperava "," ou "}"')
        self.i += 1
        return o

    def lista(self):
        itens = []
        self.i += 1
        while self.atual() != "]":
            itens.append(self.valor())
            if self.atual() == ",":
                self.i += 1
            elif self.atual() != "]":
                self.falha('esperava "," ou "]"')
        self.i += 1
        return itens

    def texto(self):
        aspas = self.t[self.i]
        self.i += 1
        partes = []
        while True:
            if self.i >= len(self.t) or self.t[self.i] == "\n":
                self.falha("texto sem aspas de fechamento")
            c = self.t[self.i]
            self.i += 1
            if c == aspas:
                return "".join(partes)
            if c != "\\":
                partes.append(c)
                continue
            e = self.t[self.i]
            self.i += 1
            if e == "u":
                m = re.compile(r"\{([0-9a-fA-F]+)\}|([0-9a-fA-F]{4})").match(self.t, self.i)
                if not m:
                    self.falha("escape \\u inválido")
                partes.append(chr(int(m.group(1) or m.group(2), 16)))
                self.i = m.end()
            else:
                partes.append(self.ESCAPES.get(e, e))


def carregar(caminho):
    """Devolve [(chave, objeto)] com cada país registrado no arquivo."""
    texto = sem_comentarios(caminho.read_text(encoding="utf-8-sig"))
    achados = re.finditer(r"window\.VIAJADOR\.paises(?:\.(\w+)|\[[\"'](\w+)[\"']\])\s*=\s*", texto)
    paises = []
    for m in achados:
        leitor = Leitor(texto, m.end())
        if leitor.atual() != "{":
            leitor.falha("o país precisa ser um objeto { ... }")
        paises.append((m.group(1) or m.group(2), leitor.valor()))
    return paises


class Relatorio:
    def __init__(self, nome):
        self.nome = nome
        self.erros = []
        self.avisos = []

    def erro(self, linha, onde, msg):
        self.erros.append((linha, onde, msg))

    def aviso(self, linha, onde, msg):
        self.avisos.append((linha, onde, msg))

    def imprimir(self):
        for rotulo, itens in (("ERRO", self.erros), ("AVISO", self.avisos)):
            for linha, onde, msg in sorted(itens, key=lambda x: x[0]):
                print(f"{self.nome}:{linha}: {rotulo} {onde}: {msg}")


def checar_campos(r, obj, spec, onde, linha_pai=0):
    """Confere tipos e campos de um item; devolve False se nem objeto ele é."""
    if not isinstance(obj, Obj):
        r.erro(linha_pai, onde, "deveria ser um objeto { ... }")
        return False
    for campo, obrigatorio in spec.items():
        if campo not in obj:
            if obrigatorio:
                r.erro(obj.linha, onde, f'falta o campo obrigatório "{campo}"')
        elif not isinstance(obj[campo], (str, list, dict, bool, int, float)):
            r.erro(obj.linha, onde, f'"{campo}" tem tipo errado')
        elif isinstance(obj[campo], str) and not obj[campo].strip():
            r.erro(obj.linha, onde, f'"{campo}" está vazio')
    for campo in obj:
        if campo not in spec:
            r.aviso(obj.linha, onde, f'campo desconhecido "{campo}" (o app ignora; erro de digitação?)')
    return True


def lista_de(r, pai, campo, onde, minimo=0):
    """Devolve o campo como lista, avisando se estiver vazio ou com tipo errado."""
    valor = pai.get(campo)
    if campo not in pai:
        return []
    if not isinstance(valor, list):
        r.erro(pai.linha, onde, f'"{campo}" deveria ser uma lista [ ... ]')
        return []
    if len(valor) < minimo:
        r.erro(pai.linha, onde, f'"{campo}" precisa de pelo menos {minimo} item(ns)')
    return valor


def checar_unicos(r, itens, campo, onde):
    vistos = {}
    for item in itens:
        if not isinstance(item, Obj) or not isinstance(item.get(campo), str):
            continue
        valor = item[campo]
        if valor in vistos:
            r.erro(item.linha, onde, f'{campo} repetido "{valor}" (já aparece na linha {vistos[valor]})')
        else:
            vistos[valor] = item.linha


def checar_pronuncia(r, item, onde):
    es, pr = item.get("es"), item.get("pr")
    if not (isinstance(es, str) and isinstance(pr, str) and pr.strip()):
        return
    if pr == pr.lower():
        r.aviso(item.linha, onde, f'pronúncia sem sílaba tônica em MAIÚSCULA: "{pr}"')
    if es.count("/") != pr.count("/"):
        r.aviso(item.linha, onde, f'"es" e "pr" têm número diferente de opções com "/": "{es}" x "{pr}"')
    elif not re.search(r"\d", es):
        palavras_es = [p for p in es.split() if re.search(r"\w", p)]
        palavras_pr = [p for p in pr.split() if re.search(r"\w", p)]
        if len(palavras_es) != len(palavras_pr):
            r.aviso(item.linha, onde, f'"es" e "pr" têm número diferente de palavras: "{es}" x "{pr}"')


def checar_frases(r, dono, onde, spec=FRASE):
    frases = lista_de(r, dono, "frases", onde, minimo=1)
    for n, f in enumerate(frases):
        lugar = f"{onde}.frases[{n}]"
        if checar_campos(r, f, spec, lugar, dono.linha):
            checar_pronuncia(r, f, lugar)
    return [f for f in frases if isinstance(f, Obj)]


def todas_as_frases(p):
    """Frases de situações e lugares, as que `rapidas` pode citar."""
    for s in p.get("situacoes") or []:
        for f in (s.get("frases") or []) if isinstance(s, Obj) else []:
            if isinstance(f, Obj):
                yield f
    for c in p.get("lugares") or []:
        for l in (c.get("itens") or []) if isinstance(c, Obj) else []:
            for f in (l.get("frases") or []) if isinstance(l, Obj) else []:
                if isinstance(f, Obj):
                    yield f


def checar_pais(r, chave, p, esperado):
    if not isinstance(p, Obj):
        r.erro(0, "país", "deveria ser um objeto")
        return
    checar_campos(r, p, PAIS, "país")

    codigo = p.get("codigo")
    if not (isinstance(codigo, str) and re.fullmatch(r"[a-z]{2}", codigo)):
        r.erro(p.linha, "codigo", f"deveria ter 2 letras minúsculas (ISO 3166), veio {codigo!r}")
    if chave != codigo:
        r.erro(p.linha, "codigo", f'registrado como paises.{chave}, mas codigo é "{codigo}"')
    if chave != esperado:
        r.erro(p.linha, "codigo", f'o arquivo deveria se chamar data/{chave}.js')
    if not lista_de(r, p, "voz", "voz", minimo=1) or any(not isinstance(v, str) for v in p.get("voz", [])):
        r.erro(p.linha, "voz", "deveria listar códigos de idioma (texto), do mais específico ao geral")

    # Lugar que já fala português (voz pt-*): não há pronúncia a ensinar, então `pr` e `pronuncia` são opcionais.
    voz = p.get("voz")
    em_portugues = isinstance(voz, list) and bool(voz) and isinstance(voz[0], str) and voz[0].lower().startswith("pt")
    frase_spec = {**FRASE, "pr": False} if em_portugues else FRASE
    giria_spec = {**GIRIA, "pr": False} if em_portugues else GIRIA

    situacoes = lista_de(r, p, "situacoes", "situacoes", minimo=1)
    checar_unicos(r, situacoes, "id", "situacoes")
    frases = []
    for n, s in enumerate(situacoes):
        rotulo = s.get("id", n) if isinstance(s, Obj) else n
        onde = f"situacoes[{rotulo}]"
        if checar_campos(r, s, SITUACAO, onde, p.linha):
            if isinstance(s.get("id"), str) and not re.fullmatch(r"[a-z0-9-]+", s["id"]):
                r.erro(s.linha, onde, 'id só pode ter a-z, 0-9 e "-" (vai na URL)')
            frases += checar_frases(r, s, onde, frase_spec)

    secoes = (("girias", giria_spec, "es"), ("ditados", DITADO, "es"), ("falsosAmigos", FALSO_AMIGO, "es"),
              ("pronuncia", REGRA, "regra"), ("comidas", COMIDA, "nome"))
    for nome, spec, chave_unica in secoes:
        itens = lista_de(r, p, nome, nome)
        if nome in p and not itens and not (em_portugues and nome == "pronuncia"):
            r.aviso(p.linha, nome, "seção vazia: a tela correspondente fica em branco")
        checar_unicos(r, itens, chave_unica, nome)
        for n, item in enumerate(itens):
            onde = f"{nome}[{n}]"
            if checar_campos(r, item, spec, onde, p.linha) and nome == "girias":
                checar_pronuncia(r, item, onde)
                if not item.get("ex") and not item.get("dica"):
                    r.aviso(item.linha, onde, 'sem "ex" nem "dica": o cartão fica sem exemplo')

    cidades = lista_de(r, p, "lugares", "lugares")
    if "lugares" in p and not cidades:
        r.aviso(p.linha, "lugares", "seção vazia: a tela correspondente fica em branco")
    checar_unicos(r, cidades, "cidade", "lugares")
    for n, c in enumerate(cidades):
        rotulo = c.get("cidade", n) if isinstance(c, Obj) else n
        onde = f"lugares[{rotulo}]"
        if not checar_campos(r, c, CIDADE, onde, p.linha):
            continue
        itens = lista_de(r, c, "itens", onde, minimo=1)
        checar_unicos(r, itens, "nome", onde)
        for m, lugar in enumerate(itens):
            lugar_onde = f"{onde}.itens[{m}]"
            if checar_campos(r, lugar, LUGAR, lugar_onde, c.linha):
                # Roteiro: prioridade, tempo sugerido no lugar (minutos), turno e o plano B (`alternativa`, conferido abaixo).
                if lugar.get("prioridade", "recomendado") not in ("obrigatorio", "recomendado"):
                    r.erro(lugar.linha, lugar_onde, f'prioridade deveria ser "obrigatorio" ou "recomendado", veio {lugar["prioridade"]!r}')
                minutos = lugar.get("minutos", 60)
                if not isinstance(minutos, int) or isinstance(minutos, bool) or not 10 <= minutos <= 600:
                    r.erro(lugar.linha, lugar_onde, f'minutos deveria ser um número inteiro de 10 a 600, veio {minutos!r}')
                if lugar.get("turno", "dia") not in ("dia", "noite"):
                    r.erro(lugar.linha, lugar_onde, f'turno deveria ser "dia" ou "noite", veio {lugar["turno"]!r}')
                if "coords" in lugar and not (isinstance(lugar["coords"], list) and len(lugar["coords"]) == 2):
                    r.erro(lugar.linha, lugar_onde, "coords deveria ser [latitude, longitude]")
                frases += checar_frases(r, lugar, lugar_onde, frase_spec)

    nomes_lugares = {l.get("nome") for c in cidades if isinstance(c, Obj) for l in (c.get("itens") or []) if isinstance(l, Obj)}
    for c in cidades:
        for l in (c.get("itens") or []) if isinstance(c, Obj) else []:
            if isinstance(l, Obj) and "alternativa" in l:
                if l["alternativa"] not in nomes_lugares:
                    r.erro(l.linha, f'lugares[{c.get("cidade")}]', f'alternativa não é um lugar do país: "{l["alternativa"]}"')
                elif l["alternativa"] == l.get("nome"):
                    r.erro(l.linha, f'lugares[{c.get("cidade")}]', f'alternativa aponta para o próprio lugar: "{l["alternativa"]}"')

    # Mapa do álbum: cada chave é uma cidade, com [coluna, linha] e, opcional, [largura, altura].
    if isinstance(p.get("mapa"), Obj):
        for chave, pos in p["mapa"].items():
            if chave == "linha":
                continue
            if chave not in (p.get("cidades") or []):
                r.erro(p.linha, "mapa", f'cidade que não está em "cidades": "{chave}"')
            elif not (isinstance(pos, list) and len(pos) in (2, 4) and all(isinstance(n, int) and n >= 1 for n in pos)):
                r.erro(p.linha, "mapa", f'posição de "{chave}" deveria ser [coluna, linha] ou [coluna, linha, largura, altura]')

    declaradas = {c for c in lista_de(r, p, "cidades", "cidades") if isinstance(c, str)}
    com_lugares = {c["cidade"] for c in cidades if isinstance(c, Obj) and isinstance(c.get("cidade"), str)}
    for nome in sorted(declaradas ^ com_lugares):
        lado = '"cidades"' if nome in declaradas else '"lugares"'
        r.aviso(p.linha, "cidades", f'"{nome}" aparece só em {lado}')

    # Os favoritos guardam o texto em espanhol: frases iguais viram um favorito só.
    vistas = {}
    pedidos = [c for c in p.get("comidas", []) if isinstance(c, Obj)] if isinstance(p.get("comidas"), list) else []
    for linha, es in [(f.linha, f.get("es")) for f in frases] + [(c.linha, c.get("pedir")) for c in pedidos]:
        if not isinstance(es, str):
            continue
        if es in vistas:
            r.aviso(linha, "frases", f'"{es}" repetida (linha {vistas[es]}): favoritar uma marca as duas')
        else:
            vistas[es] = linha

    # Conversas citam frases pelo texto de `es`: uma citação errada sumiria da tela.
    conversas = lista_de(r, p, "conversas", "conversas")
    checar_unicos(r, conversas, "id", "conversas")
    for n, c in enumerate(conversas):
        onde = f"conversas[{n}]"
        if not checar_campos(r, c, CONVERSA, onde, p.linha):
            continue
        for m, passo in enumerate(lista_de(r, c, "passos", onde, minimo=1)):
            lugar = f"{onde}.passos[{m}]"
            if checar_campos(r, passo, PASSO, lugar, c.linha):
                for es in lista_de(r, passo, "es", lugar, minimo=1):
                    if es not in vistas:
                        r.erro(passo.linha, lugar, f'frase citada não existe: "{es}"')
    # Guia: cada ponto aponta para um lugar existente e precisa de fonte para a história.
    guia = lista_de(r, p, "guia", "guia")
    checar_unicos(r, guia, "id", "guia")
    nomes = {l.get("nome") for c in lista_de(r, p, "lugares", "lugares") if isinstance(c, Obj)
             for l in lista_de(r, c, "itens", "lugares") if isinstance(l, Obj)}
    for n, g in enumerate(guia):
        onde = f"guia[{n}]"
        if not checar_campos(r, g, GUIA, onde, p.linha):
            continue
        if g.get("lugar") not in nomes:
            r.erro(g.linha, onde, f'lugar não existe em "lugares": "{g.get("lugar")}"')
        xy = g.get("coords")
        if not (isinstance(xy, list) and len(xy) == 2 and -90 <= xy[0] <= 90 and -180 <= xy[1] <= 180):
            r.erro(g.linha, onde, "coords deveria ser [latitude, longitude]")
        lista_de(r, g, "historia", onde, minimo=1)
        for m, f in enumerate(lista_de(r, g, "fontes", onde, minimo=1)):
            if checar_campos(r, f, FONTE, f"{onde}.fontes[{m}]", g.linha) and not str(f.get("url")).startswith("https://"):
                r.erro(f.linha, f"{onde}.fontes[{m}]", "url deveria começar com https://")
    futebol = p.get("futebol")
    if futebol is not None and checar_campos(r, futebol, FUTEBOL, "futebol", p.linha):
        for campo in ("titulos", "clubes", "estadios", "cultura", "jogo"):
            for m, item in enumerate(lista_de(r, futebol, campo, "futebol")):
                checar_campos(r, item, COSTUME, f"futebol.{campo}[{m}]", futebol.linha)
        for m, item in enumerate(lista_de(r, futebol, "momentos", "futebol")):
            checar_campos(r, item, MOMENTO, f"futebol.momentos[{m}]", futebol.linha)
        for m, item in enumerate(lista_de(r, futebol, "idolos", "futebol")):
            checar_campos(r, item, PESSOA, f"futebol.idolos[{m}]", futebol.linha)
        checar_frases(r, futebol, "futebol")
        for m, f in enumerate(lista_de(r, futebol, "fontes", "futebol", minimo=1)):
            if checar_campos(r, f, FONTE, f"futebol.fontes[{m}]", futebol.linha) and not str(f.get("url")).startswith("https://"):
                r.erro(f.linha, f"futebol.fontes[{m}]", "url deveria começar com https://")
    historias = lista_de(r, p, "historias", "historias")
    checar_unicos(r, historias, "id", "historias")
    for n, h in enumerate(historias):
        onde = f"historias[{n}]"
        if not checar_campos(r, h, HISTORIA, onde, p.linha):
            continue
        if "base" in h and h.get("base") not in [x.get("id") for x in historias if isinstance(x, Obj)]:
            r.erro(h.linha, onde, f'base "{h.get("base")}" não é o id de nenhuma história')
        for campo, spec in (("fundacao", COSTUME), ("momentos", MOMENTO), ("costumes", COSTUME), ("pessoas", PESSOA), ("estrelas", ESTRELA), ("datas", MOMENTO)):
            for m, item in enumerate(lista_de(r, h, campo, onde)):
                checar_campos(r, item, spec, f"{onde}.{campo}[{m}]", h.linha)
        for m, f in enumerate(lista_de(r, h, "fontes", onde, minimo=1)):
            if checar_campos(r, f, FONTE, f"{onde}.fontes[{m}]", h.linha) and not str(f.get("url")).startswith("https://"):
                r.erro(f.linha, f"{onde}.fontes[{m}]", "url deveria começar com https://")
    niveis = lista_de(r, p, "quiz", "quiz")
    checar_unicos(r, niveis, "id", "quiz")
    for n, nivel in enumerate(niveis):
        onde = f"quiz[{n}]"
        if not checar_campos(r, nivel, NIVEL, onde, p.linha):
            continue
        for m, q in enumerate(lista_de(r, nivel, "perguntas", onde, minimo=1)):
            lugar = f"{onde}.perguntas[{m}]"
            if checar_campos(r, q, PERGUNTA, lugar, nivel.linha):
                erradas = lista_de(r, q, "erradas", lugar, minimo=3)
                if q.get("imagem") and not Path(q["imagem"]).exists():
                    r.erro(q.linha, lugar, f'imagem não existe: {q["imagem"]}')
                if q.get("certa") in erradas or len(set(erradas)) != len(erradas):
                    r.erro(q.linha, lugar, "opções repetidas na pergunta")
    cidades = p.get("cidades") if isinstance(p.get("cidades"), list) else []
    palavras = [f for s in (p.get("situacoes") or []) if isinstance(s, Obj) for f in (s.get("frases") or [])]
    for secao, lista_secao in (("girias", p.get("girias")), ("ditados", p.get("ditados")), ("comidas", p.get("comidas")), ("situacoes.frases", palavras)):
        for n, g in enumerate(lista_secao or []):
            if isinstance(g, Obj) and "regioes" in g:
                for reg in lista_de(r, g, "regioes", f"{secao}[{n}]", minimo=1):
                    if reg not in cidades:
                        r.erro(g.linha, f"{secao}[{n}]", f'região não está em "cidades": "{reg}"')
    frases_es = {f.get("es") for f in todas_as_frases(p)}
    for n, q in enumerate(lista_de(r, p, "rapidas", "rapidas", minimo=1)):
        if checar_campos(r, q, RAPIDA, f"rapidas[{n}]", p.linha) and q.get("es") not in frases_es:
            r.erro(q.linha, f"rapidas[{n}]", f'frase não existe no país: "{q.get("es")}"')
    for n, c in enumerate(lista_de(r, p, "capas", "capas")):
        if c not in CAPAS:
            r.erro(p.linha, f"capas[{n}]", f'ilustração desconhecida: {c!r} (use {", ".join(sorted(CAPAS))})')
    if "ia" in p:
        if not isinstance(p["ia"], bool):
            r.erro(p.linha, "ia", "deveria ser true ou false")
        elif p["ia"] and p.get("codigo") not in PERSONAS_GUIA:
            r.erro(p.linha, "ia", f'o GuIA ainda não tem persona para "{p.get("codigo")}" em supabase/functions/guia (hoje: {", ".join(sorted(PERSONAS_GUIA))})')
    if "ranking" in p:
        if not isinstance(p["ranking"], bool):
            r.erro(p.linha, "ranking", "deveria ser true ou false")
        elif p["ranking"]:
            PAISES_COM_RANKING.append(p.get("codigo"))
            aceitos = niveis_do_ranking()
            for n in p.get("quiz") or []:
                if isinstance(n, Obj) and n.get("id") not in aceitos:
                    r.erro(p.linha, "ranking", f'o nível "{n.get("id")}" não cabe em supabase/ranking.sql')
    for campo, qtd in (("frasesQuiz", 3), ("rotuloCidades", 2)):
        if campo in p:
            v = p[campo]
            if not (isinstance(v, list) and len(v) == qtd and all(isinstance(t, str) and t.strip() for t in v)):
                r.erro(p.linha, campo, f"deveria ser uma lista com {qtd} textos não vazios")
    if "artigo" in p and p["artigo"] not in ("o", "a", "os", "as"):
        r.erro(p.linha, "artigo", f'deveria ser "o", "a", "os" ou "as", veio {p["artigo"]!r}')
    for n, s in enumerate(lista_de(r, p, "sugestoesIA", "sugestoesIA", minimo=1)):
        if not (isinstance(s, str) and s.strip()):
            r.erro(p.linha, f"sugestoesIA[{n}]", "deveria ser um texto não vazio")
    origem = p.get("origem")
    if origem is not None and checar_campos(r, origem, ORIGEM, "origem", p.linha):
        if not (historias and isinstance(historias[0], Obj) and historias[0].get("fundacao")):
            r.erro(origem.linha, "origem", 'precisa de "fundacao" na primeira história')
        if isinstance(origem.get("imagem"), str) and not (RAIZ / origem["imagem"]).exists():
            r.erro(origem.linha, "origem", f'imagem não existe: {origem["imagem"]}')
        if "quiz" in origem and origem["quiz"] not in [n.get("id") for n in niveis if isinstance(n, Obj)]:
            r.erro(origem.linha, "origem", f'quiz não existe: "{origem["quiz"]}"')
    for n, e in enumerate(lista_de(r, p, "etiqueta", "etiqueta")):
        checar_campos(r, e, ETIQUETA, f"etiqueta[{n}]", p.linha)
    itens = lista_de(r, p, "checklist", "checklist")
    checar_unicos(r, itens, "id", "checklist")
    for n, i in enumerate(itens):
        checar_campos(r, i, CHECK, f"checklist[{n}]", p.linha)


    moeda = p.get("moeda")
    if moeda is not None and checar_campos(r, moeda, MOEDA, "moeda", p.linha):
        taxa = moeda.get("taxaPadrao")
        if not isinstance(taxa, (int, float)) or isinstance(taxa, bool) or taxa <= 0:
            r.erro(moeda.linha, "moeda.taxaPadrao", "deveria ser um número maior que zero")
        atalhos = lista_de(r, moeda, "atalhos", "moeda", minimo=1)
        if any(not isinstance(v, (int, float)) or isinstance(v, bool) or v <= 0 for v in atalhos):
            r.erro(moeda.linha, "moeda.atalhos", "deveria conter apenas números positivos")
        gorj = moeda.get("gorjeta")
        if gorj is not None and (not isinstance(gorj, (int, float)) or isinstance(gorj, bool) or not 0 <= gorj <= 50):
            r.erro(moeda.linha, "moeda.gorjeta", "deveria ser um número entre 0 e 50")
    imagens = p.get("imagens")
    if isinstance(imagens, Obj):
        lugares_img = imagens.get("lugares")
        if isinstance(lugares_img, Obj):
            for img_id in lugares_img:
                arq = RAIZ / "img" / "guia" / f"{img_id}.jpg"
                if not arq.exists():
                    r.erro(lugares_img.linha, f"imagens.lugares[{img_id}]", f"imagem não existe: img/guia/{img_id}.jpg")
        pessoas_img = imagens.get("pessoas")
        if isinstance(pessoas_img, Obj):
            for nome_p, info in pessoas_img.items():
                if isinstance(info, Obj) and isinstance(info.get("id"), str):
                    arq = RAIZ / "img" / "pessoas" / f"{info['id']}.jpg"
                    if not arq.exists():
                        r.erro(info.linha, f"imagens.pessoas[{nome_p}]", f"imagem não existe: img/pessoas/{info['id']}.jpg")


def extrair_lista_js(texto, nome):
    m = re.search(rf"const\s+{nome}\s*=\s*\[(.*?)\];", texto, re.S)
    return re.findall(r'"([^"]+)"', m.group(1)) if m else []


def checar_pwa(arquivos):
    """Confere sincronia entre app.js, sw.js, index.html, manifest.webmanifest e imagens."""
    r = Relatorio("pwa")
    app_txt = (RAIZ / "app.js").read_text(encoding="utf-8")
    sw_txt = (RAIZ / "sw.js").read_text(encoding="utf-8")
    html_txt = (RAIZ / "index.html").read_text(encoding="utf-8")

    m_app = re.search(r'const\s+VERSAO_APP\s*=\s*"([^"]+)"', app_txt)
    m_sw = re.search(r'const\s+VERSAO\s*=\s*"viajador-([^"]+)"', sw_txt)
    if not m_app or not m_sw:
        r.erro(0, "versao", "não foi possível ler VERSAO_APP em app.js ou VERSAO em sw.js")
    elif m_app.group(1) != m_sw.group(1):
        r.erro(0, "versao", f'VERSAO_APP ({m_app.group(1)}) difere de sw.js (viajador-{m_sw.group(1)})')

    nucleo = extrair_lista_js(sw_txt, "NUCLEO")
    fotos = extrair_lista_js(sw_txt, "FOTOS")
    em_cache = set(nucleo) | set(fotos)

    for lista_nome, itens in (("NUCLEO", nucleo), ("FOTOS", fotos)):
        vistos = set()
        for item in itens:
            if item in vistos:
                r.aviso(0, f"sw.js.{lista_nome}", f'caminho repetido: "{item}"')
            vistos.add(item)
            caminho, _, consulta = item.partition("?")
            if consulta and m_app and consulta != f"v={m_app.group(1)}":
                r.erro(0, f"sw.js.{lista_nome}", f'"{item}" deveria terminar em ?v={m_app.group(1)} (VERSAO_APP)')
            if item != "./" and not (RAIZ / caminho).exists():
                r.erro(0, f"sw.js.{lista_nome}", f'arquivo no cache não existe no disco: "{item}"')

    # app.js, styles.css e data/*.js entram com ?v=<VERSAO_APP> no index.html e no NUCLEO, para que um
    # service worker antigo nunca sirva o JS velho com o HTML novo durante a atualização.
    ver = f"?v={m_app.group(1)}" if m_app else ""
    versionados = ["app.js", "styles.css"] + [arq.resolve().relative_to(RAIZ).as_posix() for arq in arquivos]
    for rel in versionados:
        attr = "href" if rel.endswith(".css") else "src"
        if f'{attr}="{rel}{ver}"' not in html_txt:
            achado = re.search(rf'{attr}="{re.escape(rel)}(\?[^"]*)?"', html_txt)
            if achado:
                r.erro(0, "index.html", f'"{rel}" deveria ter {attr}="{rel}{ver}" (está {achado.group(0)})')
            else:
                r.erro(0, "index.html", f'arquivo ausente em index.html: "{rel}"')
        if f"{rel}{ver}" not in nucleo:
            r.erro(0, "sw.js", f'"{rel}{ver}" ausente em NUCLEO')

    for pasta in ("img/arte", "img/guia", "img/pessoas"):
        for arq in sorted((RAIZ / pasta).glob("*")):
            if arq.is_file():
                rel = arq.relative_to(RAIZ).as_posix()
                if rel not in em_cache:
                    r.erro(0, "sw.js", f'imagem fora do cache offline (NUCLEO/FOTOS): "{rel}"')

    manifest_path = RAIZ / "manifest.webmanifest"
    try:
        manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
        for icon in manifest.get("icons") or []:
            src = icon.get("src")
            if src and not (RAIZ / src).exists():
                r.erro(0, "manifest", f'ícone não existe: "{src}"')
    except (OSError, json.JSONDecodeError) as e:
        r.erro(0, "manifest", f"manifest.webmanifest inválido: {e}")

    return r


def niveis_do_ranking():
    sql = (RAIZ / "supabase" / "ranking.sql").read_text(encoding="utf-8")
    m = re.search(r"nivel in \(([^)]*)\)", sql)
    return set(re.findall(r"'([^']+)'", m.group(1))) if m else set()


def validar(caminho):
    try:
        nome = caminho.resolve().relative_to(RAIZ).as_posix()
    except ValueError:
        nome = str(caminho)
    r = Relatorio(nome)
    try:
        paises = carregar(caminho)
    except (ErroDeLeitura, OSError, UnicodeDecodeError) as e:
        r.erro(0, "leitura", str(e))
        return r
    if not paises:
        r.erro(0, "leitura", "nenhum window.VIAJADOR.paises.<código> = { ... } encontrado")
    gerado = caminho.read_text(encoding="utf-8").startswith("// GERADO por scripts/sync_acervo.py")
    for chave, obj in paises:
        checar_pais(r, chave, obj, caminho.stem)
        if isinstance(obj, Obj):
            ids = [g.get("id") for g in obj.get("guia") or [] if isinstance(g, Obj)]
            ids += list((obj.get("imagens") or {}).get("lugares") or {})
            FOTOS_POR_PAIS.append((nome, obj.get("codigo"), gerado, set(i for i in ids if isinstance(i, str))))
    return r


def checar_colisoes():
    """As fotos do guia ficam todas em img/guia/<id>.jpg, sem pasta por destino: um id não pode repetir entre
    destinos. E um destino escrito à mão (uy, rs) não pode usar o prefixo de um destino gerado pelo sync
    (ar-, sp-...), para um pacote novo nunca sobrescrever uma foto antiga."""
    r = Relatorio("territorios")
    gerados = {c for _, c, g, _ in FOTOS_POR_PAIS if g}
    dono = {}
    for nome, codigo, gerado, ids in FOTOS_POR_PAIS:
        for i in sorted(ids):
            if i in dono and dono[i] != codigo:
                r.erro(0, nome, f'id "{i}" também existe em {dono[i]}: as fotos de img/guia/ iriam colidir')
            dono.setdefault(i, codigo)
            if gerado and not i.startswith(f"{codigo}-"):
                r.erro(0, nome, f'id "{i}" de destino gerado precisa do prefixo "{codigo}-"')
            if not gerado:
                for g in gerados - {codigo}:
                    if i.startswith(f"{g}-"):
                        r.erro(0, nome, f'id "{i}" usa o prefixo "{g}-", reservado ao destino gerado pelo sync')
    return r


def main(args):
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    arquivos = [Path(a) for a in args] or sorted(
        a for a in (RAIZ / "data").glob("*.js") if not a.name.startswith("_")
    )
    if not arquivos:
        print("Nenhum arquivo de país encontrado.")
        return 1
    total_erros = 0
    for arquivo in arquivos:
        r = validar(arquivo)
        r.imprimir()
        print(f"{r.nome}: {len(r.erros)} erro(s), {len(r.avisos)} aviso(s)")
        total_erros += len(r.erros)
    if len(arquivos) > 1:
        rc = checar_colisoes()
        rc.imprimir()
        print(f"{rc.nome}: {len(rc.erros)} erro(s), {len(rc.avisos)} aviso(s)")
        total_erros += len(rc.erros)
    if len(PAISES_COM_RANKING) > 1:
        print(f"ranking: mais de um país com ranking: true ({', '.join(PAISES_COM_RANKING)}); a tabela não separa países")
        total_erros += 1
    if not args:
        rp = checar_pwa(arquivos)
        rp.imprimir()
        print(f"{rp.nome}: {len(rp.erros)} erro(s), {len(rp.avisos)} aviso(s)")
        total_erros += len(rp.erros)
    return 1 if total_erros else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
