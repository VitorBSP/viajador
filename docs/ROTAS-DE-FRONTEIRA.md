# Rotas de fronteira e roteiros combinados (proposta)

Status: **proposta, nada implementado**. Nenhum dado, tela ou chave de `localStorage` muda com este documento. O validador ainda recusa o campo `fronteiras` (campo desconhecido gera aviso), até a proposta ser aprovada.

## O problema

Cada destino é um arquivo `data/<código>.js` independente, e o roteiro (`montarRoteiro`) só enxerga o destino ativo. Viagens reais cruzam destinos:

| Par | Exemplo de passagem (conferir com fonte antes de virar dado) |
|---|---|
| RS ↔ UY | Chuí e Chuy; Santana do Livramento e Rivera; Jaguarão e Río Branco |
| UY ↔ AR | Colonia del Sacramento e Buenos Aires (barco); Fray Bentos e Gualeguaychú (ponte) |
| RS ↔ SC | Torres e Passo de Torres (divisa estadual, sem controle de fronteira) |
| PR ↔ PY | Foz do Iguaçu e Ciudad del Este (Ponte da Amizade) |
| PR ↔ AR | Foz do Iguaçu e Puerto Iguazú |

A tabela só dá exemplos para desenhar o formato. Os pontos de passagem, horários, documentos e regras de aduana entram nos dados só com fonte oficial, pelo Atlas, como o resto do conteúdo.

## O que já ajuda

- **Todos os destinos já estão no aparelho.** O `index.html` carrega todos os `data/*.js` e o `sw.js` guarda todos no `NUCLEO`. Uma rota que cruza destinos não precisa de rede.
- **As fotos não colidem.** O `validar.py` agora recusa id repetido entre destinos e prefixo de outro destino gerado.
- **Distância e estrada** (`distanciaKm`, `estradaEntre`) só precisam de coordenadas, que todo ponto do guia já tem.

## Proposta em duas fases

### Fase 1: "Do outro lado" (só dados e uma tela de leitura)

Campo opcional novo no destino:

```js
fronteiras: [
  {
    id: "chui-chuy",            // único no destino; só a-z, 0-9 e -
    para: "uy",                 // código do outro destino; precisa existir em window.VIAJADOR.paises
    daqui: "Litoral Sul e Zona Sul", // nome exato de uma entrada de `cidades` deste destino
    dali: "Costa de Rocha",     // nome exato de uma entrada de `cidades` do outro destino
    passagem: "Chuí e Chuy",    // nome da passagem, como o viajante procura
    coords: [-33.7, -53.5],     // [latitude, longitude] da passagem; valor só de exemplo, o real vem da fonte
    tipo: "terra",              // "terra", "ponte" ou "barco"
    controle: true,             // tem aduana ou migração; false em divisa estadual (RS ↔ SC)
    dica: "...",                // uma ou duas frases, sem valor nem horário (Dicas que envelhecem, TOM-DE-VOZ.md)
    revisado: "2027-01",
    fontes: [{ titulo: "...", url: "..." }],
  },
],
```

Regras para o `validar.py`, quando a fase for aprovada:

1. `para` existe entre os destinos carregados, e `daqui` e `dali` estão nas `cidades` de cada lado.
2. A passagem aparece **nos dois destinos** com o mesmo `id`, `coords` e `tipo`. Assim, quem está do outro lado também vê a passagem. O sync do Atlas gera os dois lados juntos.
3. `fontes` tem pelo menos uma entrada. `dica` passa pelas mesmas regras de texto (sem travessão).
4. Nada de preço, horário de funcionamento ou valor de franquia: isso muda e fica "confirme na hora".

Na tela, só leitura: na ficha da cidade `daqui`, um cartão "Do outro lado: Costa de Rocha, no Uruguai", com a passagem, a dica e o botão para trocar de destino. Ninguém perde dado ao trocar, porque favoritos, "Quero ir", "Já fui" e roteiro já são guardados por destino (`viajador:quero-ir:<código>`, `viajador:ja-fui:<código>`, `viajador:roteiro:<código>`).

### Fase 2: roteiro combinado (depois da fase 1 e com decisão do dono)

O `montarRoteiro` passa a aceitar uma lista de destinos. Os pontos novos de desenho:

- **Identidade do lugar:** dentro do roteiro, o lugar vira `<código>:<nome>`, porque o `nome` só é único dentro de um destino. As chaves de `localStorage` antigas continuam como estão.
- **Onde salvar:** um roteiro combinado fica numa chave nova, `viajador:roteiro-combinado`, sem mexer nas de cada destino. Assim um aparelho que volte a uma versão antiga não quebra nada.
- **Travessia como trecho de estrada:** a passagem entra no caminho como um ponto obrigatório entre o último lugar de um lado e o primeiro do outro, e o tempo de aduana fica como um campo `minutos` opcional na fronteira, com aviso de estimativa.
- **Idioma por parada:** frases e "Ouvir" seguem o destino de cada parada. No lado em português (RS, SC, PR), nada de espanhol, como hoje (regra 6 do CLAUDE.md).
- **Moeda:** o conversor mostra a moeda do destino da parada aberta.

## Custo e risco

- Fase 1: um campo opcional, uma regra nova no validador e um cartão de leitura. Não muda schema existente, chave salva nem `sw.js`.
- Fase 2: mexe no núcleo do roteiro e cria uma chave nova. Precisa de testes de ida e volta (UY → AR → UY) e de um ensaio de atualização do service worker com roteiros salvos.

## O que fica para decisão

1. Aprovar a fase 1 e qual par entra primeiro (o RS ↔ UY usa só destinos que já existem).
2. Se o Atlas gera as fronteiras dentro dos pacotes ou num pacote próprio de "pares".
3. Se a fase 2 entra antes ou depois de SC, PR, PY e CL.
