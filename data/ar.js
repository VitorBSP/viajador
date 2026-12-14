// GERADO por scripts/sync_acervo.py a partir de VitorBSP/duckai-viajador-packs. Não edite à mão:
// corrija no acervo do Atlas e rode o sync de novo.
// Pacote territorios/ar.pack.json v0.2.0 (revisado 2026-12), source_commit 89049df, sha256 433895e27bc9bc45cf546d7ca2850970137c0ca33091ff0a9e2e0857c7f573d2
window.VIAJADOR = window.VIAJADOR || { paises: {} };

window.VIAJADOR.paises.ar = {
  "codigo": "ar",
  "nome": "Argentina",
  "artigo": "a",
  "bandeira": "🇦🇷",
  "voz": [
    "es-AR",
    "es-419"
  ],
  "capas": [
    "lugares",
    "dicas",
    "favoritos"
  ],
  "cidades": [
    "Buenos Aires",
    "Bariloche e Lagos",
    "El Calafate e Ushuaia",
    "Mendoza",
    "Salta e Jujuy",
    "Córdoba e Puerto Iguazú"
  ],
  "mapa": {
    "Buenos Aires": [
      3,
      2
    ],
    "Bariloche e Lagos": [
      1,
      3
    ],
    "El Calafate e Ushuaia": [
      2,
      4
    ],
    "Mendoza": [
      1,
      2
    ],
    "Salta e Jujuy": [
      2,
      1
    ],
    "Córdoba e Puerto Iguazú": [
      3,
      1
    ]
  },
  "parabens": [
    "¡Bárbaro!",
    "¡Genial!",
    "¡Bien ahí!",
    "¡De una!"
  ],
  "moeda": {
    "codigo": "ARS",
    "simbolo": "$",
    "nome": "Peso argentino",
    "taxaPadrao": 285.041059,
    "atalhos": [
      1000,
      5000,
      10000,
      20000
    ],
    "gorjeta": 10
  },
  "rapidas": [
    {
      "rotulo": "Pedir ajuda",
      "icone": "🤝",
      "es": "¿Me podés ayudar?"
    },
    {
      "rotulo": "Até o terminal",
      "icone": "🚌",
      "es": "¿Cómo llego a la terminal?"
    },
    {
      "rotulo": "Pedir a conta",
      "icone": "🧾",
      "es": "La cuenta, por favor."
    }
  ],
  "sugestoesIA": [
    "O que tem de interessante perto de mim?",
    "Como funciona o voseo na Argentina?",
    "Qual a diferença entre choripán e milanesa?",
    "Como funcionam os parques nacionais da Patagônia?"
  ],
  "intro": "Espanhol rioplatense para situações de viagem, com atenção ao voseo e a usos comuns em Buenos Aires. As pronúncias são aproximações para falantes de português. As sílabas tônicas aparecem em maiúsculas e os sotaques variam pelo país.",
  "situacoes": [
    {
      "id": "voseo",
      "icone": "👋",
      "titulo": "Primeiros contatos com vos",
      "frases": [
        {
          "es": "¿Cómo andás?",
          "pt": "Como vai?",
          "pr": "KO-mo an-DAS?",
          "dica": "Cumprimento informal."
        },
        {
          "es": "¿De dónde sos?",
          "pt": "De onde você é?",
          "pr": "de DON-de SOS?"
        },
        {
          "es": "Vení por acá.",
          "pt": "Venha por aqui.",
          "pr": "be-NI por a-KA.",
          "dica": "Imperativo afirmativo com vos."
        }
      ]
    },
    {
      "id": "transporte",
      "icone": "🚌",
      "titulo": "Na rua e no transporte",
      "frases": [
        {
          "es": "¿Dónde tomo el colectivo?",
          "pt": "Onde pego o ônibus?",
          "pr": "DON-de TO-mo el ko-lek-TI-bo?"
        },
        {
          "es": "¿Cómo llego a la terminal?",
          "pt": "Como chego ao terminal?",
          "pr": "KO-mo SHE-go a la ter-mi-NAL?"
        },
        {
          "es": "¿Me avisás cuando lleguemos?",
          "pt": "Você me avisa quando chegarmos?",
          "pr": "me a-bi-SAS KUAN-do she-GE-mos?"
        }
      ]
    },
    {
      "id": "restaurante",
      "icone": "🍽️",
      "titulo": "No café e no restaurante",
      "frases": [
        {
          "es": "¿Tenés empanadas de carne?",
          "pt": "Você tem empanadas de carne?",
          "pr": "te-NES em-pa-NA-das de KAR-ne?"
        },
        {
          "es": "¿Me traés un café?",
          "pt": "Você me traz um café?",
          "pr": "me tra-ES un ka-FE?"
        },
        {
          "es": "La cuenta, por favor.",
          "pt": "A conta, por favor.",
          "pr": "la KUEN-ta, por fa-BOR."
        }
      ]
    },
    {
      "id": "ajuda",
      "icone": "🤝",
      "titulo": "Pedindo ajuda",
      "frases": [
        {
          "es": "¿Me podés ayudar?",
          "pt": "Você pode me ajudar?",
          "pr": "me po-DES a-shu-DAR?"
        },
        {
          "es": "¿Podés hablar más despacio?",
          "pt": "Você pode falar mais devagar?",
          "pr": "po-DES a-BLAR MAS des-PA-sio?"
        },
        {
          "es": "¿Me decís dónde queda?",
          "pt": "Você me diz onde fica?",
          "pr": "me de-SIS DON-de KE-da?"
        }
      ]
    },
    {
      "id": "rodoviaria",
      "icone": "🚌",
      "titulo": "Rodoviária e embarque",
      "frases": [
        {
          "es": "¿De qué andén sale el micro?",
          "pt": "De qual plataforma sai o ônibus intermunicipal?",
          "pr": "de KE an-DÊN SA-le el MI-kro?"
        },
        {
          "es": "¿Me guardás este asiento?",
          "pt": "Você guarda este assento para mim?",
          "pr": "me guar-DÁS ÊS-te a-SIÊN-to?"
        },
        {
          "es": "¿Este pasaje incluye equipaje?",
          "pt": "Esta passagem inclui bagagem?",
          "pr": "ÊS-te pa-SA-he in-KLU-she e-ki-PA-he?"
        },
        {
          "es": "¿Hay un servicio directo a Salta?",
          "pt": "Tem um ônibus direto para Salta?",
          "pr": "ai un ser-BI-sio di-RÊK-to a SAL-ta?"
        },
        {
          "es": "¿Cuándo abre la boletería?",
          "pt": "Quando abre a bilheteria?",
          "pr": "KUAN-do A-bre la bo-le-te-RÍ-a?"
        },
        {
          "es": "¿Dónde despacho la valija?",
          "pt": "Onde despacho a mala?",
          "pr": "DON-de des-PA-tcho la ba-LI-ha?"
        },
        {
          "es": "¿Tengo que cambiar de micro?",
          "pt": "Preciso trocar de ônibus?",
          "pr": "TÊN-go ke kam-BIAR de MI-kro?"
        },
        {
          "es": "¿A qué hora llega a la terminal?",
          "pt": "A que horas chega à rodoviária?",
          "pr": "a KE Ô-ra SHÊ-ga a la ter-mi-NAL?"
        }
      ]
    },
    {
      "id": "pagamento",
      "icone": "💳",
      "titulo": "Pagamento e compras",
      "frases": [
        {
          "es": "¿Aceptás tarjeta de débito?",
          "pt": "Você aceita cartão de débito?",
          "pr": "a-sep-TÁS tar-HÊ-ta de DÊ-bi-to?"
        },
        {
          "es": "¿Cuánto sale en efectivo?",
          "pt": "Quanto custa em dinheiro vivo?",
          "pr": "KUAN-to SA-le en e-fek-TI-bo?"
        },
        {
          "es": "¿Tenés cambio para este billete?",
          "pt": "Você tem troco para esta nota?",
          "pr": "te-NÊS KAM-bio PA-ra ÊS-te bi-SHÊ-te?"
        },
        {
          "es": "¿Me das el comprobante?",
          "pt": "Você me dá o comprovante?",
          "pr": "me DAS el kom-pro-BAN-te?"
        },
        {
          "es": "¿El precio está en pesos?",
          "pt": "O preço está em pesos?",
          "pr": "el PRÊ-sio es-TÁ en PÊ-sos?"
        },
        {
          "es": "¿Puedo pagar por separado?",
          "pt": "Posso pagar separadamente?",
          "pr": "PUÊ-do pa-GAR por se-pa-RA-do?"
        },
        {
          "es": "¿Dónde hay un cajero cerca?",
          "pt": "Onde tem um caixa eletrônico perto?",
          "pr": "DON-de ai un ka-HÊ-ro SÊR-ka?"
        },
        {
          "es": "¿Podés revisar el importe?",
          "pt": "Você pode conferir o valor?",
          "pr": "po-DÊS rre-bi-SAR el im-POR-te?"
        }
      ]
    },
    {
      "id": "hospedagem",
      "icone": "🔑",
      "titulo": "Chegada e hospedagem",
      "frases": [
        {
          "es": "Tengo una reserva a mi nombre.",
          "pt": "Tenho uma reserva no meu nome.",
          "pr": "TÊN-go U-na rre-SÊR-ba a mi NOM-bre."
        },
        {
          "es": "¿A qué hora puedo entrar?",
          "pt": "A que horas posso entrar?",
          "pr": "a KE Ô-ra PUÊ-do en-TRAR?"
        },
        {
          "es": "¿Podés guardar mi equipaje?",
          "pt": "Você pode guardar minha bagagem?",
          "pr": "po-DÊS guar-DAR mi e-ki-PA-he?"
        },
        {
          "es": "¿El desayuno está incluido?",
          "pt": "O café da manhã está incluído?",
          "pr": "el de-sa-SHU-no es-TÁ in-klu-Í-do?"
        },
        {
          "es": "¿Dónde devuelvo la llave?",
          "pt": "Onde devolvo a chave?",
          "pr": "DON-de de-BUÊL-bo la SHA-be?"
        },
        {
          "es": "¿Hay calefacción en la habitación?",
          "pt": "Tem aquecimento no quarto?",
          "pr": "ai ka-le-fak-SIÓN en la a-bi-ta-SIÓN?"
        },
        {
          "es": "¿Me pasás la clave del wifi?",
          "pt": "Você me passa a senha do Wi-Fi?",
          "pr": "me pa-SÁS la KLA-be del UI-fi?"
        },
        {
          "es": "¿Puedo dejar la mochila acá?",
          "pt": "Posso deixar a mochila aqui?",
          "pr": "PUÊ-do de-HAR la mo-TCHI-la a-KÁ?"
        }
      ]
    },
    {
      "id": "mercado",
      "icone": "🧺",
      "titulo": "Feira e balcão",
      "frases": [
        {
          "es": "¿A cuánto está el kilo de tomates?",
          "pt": "Quanto está o quilo do tomate?",
          "pr": "a KUAN-to es-TÁ el KI-lo de to-MA-tes?"
        },
        {
          "es": "Dame medio kilo de queso.",
          "pt": "Me dê meio quilo de queijo.",
          "pr": "DA-me MÊ-dio KI-lo de KÊ-so."
        },
        {
          "es": "¿Qué lleva este relleno?",
          "pt": "O que vai neste recheio?",
          "pr": "KE SHÊ-ba ÊS-te rre-SHÊ-no?"
        },
        {
          "es": "¿Tenés algo sin carne?",
          "pt": "Você tem algo sem carne?",
          "pr": "te-NÊS AL-go sin KAR-ne?"
        },
        {
          "es": "¿Esto se come frío o caliente?",
          "pt": "Isso se come frio ou quente?",
          "pr": "ÊS-to se KÔ-me FRÍ-o o ka-LIÊN-te?"
        },
        {
          "es": "¿Puedo probar un pedacito?",
          "pt": "Posso provar um pedacinho?",
          "pr": "PUÊ-do pro-BAR un pe-da-SI-to?"
        },
        {
          "es": "¿Me lo envolvés para llevar?",
          "pt": "Você embrulha para eu levar?",
          "pr": "me lo en-bol-BÊS PA-ra she-BAR?"
        },
        {
          "es": "¿Hasta qué hora está abierta la feria?",
          "pt": "Até que horas a feira está aberta?",
          "pr": "AS-ta KE Ô-ra es-TÁ a-BIÊR-ta la FÊ-ria?"
        }
      ]
    },
    {
      "id": "museu",
      "icone": "🏛️",
      "titulo": "Praças, museus e visita guiada",
      "frases": [
        {
          "es": "¿Dónde se compran las entradas?",
          "pt": "Onde se compram os ingressos?",
          "pr": "DON-de se KOM-pran las en-TRA-das?"
        },
        {
          "es": "¿Hay una visita guiada en castellano?",
          "pt": "Tem visita guiada em espanhol?",
          "pr": "ai U-na vi-SI-ta gui-Á-da en kas-te-SHA-no?"
        },
        {
          "es": "¿Puedo entrar con esta mochila?",
          "pt": "Posso entrar com esta mochila?",
          "pr": "PUÊ-do en-TRAR kon ÊS-ta mo-TCHI-la?"
        },
        {
          "es": "¿Qué incluye la entrada general?",
          "pt": "O que o ingresso inteiro inclui?",
          "pr": "KE in-KLU-she la en-TRA-da he-ne-RAL?"
        },
        {
          "es": "¿Dónde empieza la exposición?",
          "pt": "Onde começa a exposição?",
          "pr": "DON-de em-PIÊ-sa la eks-po-si-SIÓN?"
        },
        {
          "es": "¿Hay acceso sin escaleras?",
          "pt": "Tem acesso sem escadas?",
          "pr": "ai ak-SÊ-so sin es-ka-LÊ-ras?"
        },
        {
          "es": "¿Dónde puedo leer sobre el edificio?",
          "pt": "Onde posso ler sobre o prédio?",
          "pr": "DON-de PUÊ-do le-ÊR SÔ-bre el e-di-FI-sio?"
        }
      ]
    },
    {
      "id": "parques",
      "icone": "🌿",
      "titulo": "Geleiras, lagos e trilhas",
      "frases": [
        {
          "es": "¿Qué sendero está habilitado?",
          "pt": "Qual trilha está liberada?",
          "pr": "KE sen-DÊ-ro es-TÁ a-bi-li-TA-do?"
        },
        {
          "es": "¿Cuánto falta para el mirador?",
          "pt": "Quanto falta para o mirante?",
          "pr": "KUAN-to FAL-ta PA-ra el mi-ra-DOR?"
        },
        {
          "es": "¿Dónde se registra el ingreso?",
          "pt": "Onde se registra a entrada?",
          "pr": "DON-de se rre-HIS-tra el in-GRÊ-so?"
        },
        {
          "es": "¿Tengo señal en el recorrido?",
          "pt": "Tem sinal de celular durante o percurso?",
          "pr": "TÊN-go se-NHAL en el rre-ko-RRI-do?"
        },
        {
          "es": "¿A qué hora sale el último traslado?",
          "pt": "A que horas sai o último traslado?",
          "pr": "a KE Ô-ra SA-le el ÚL-ti-mo tras-LA-do?"
        },
        {
          "es": "Vamos a mirar el mapa del parque.",
          "pt": "Vamos olhar o mapa do parque.",
          "pr": "BA-mos a mi-RAR el MA-pa del PAR-ke."
        },
        {
          "es": "¿Hay un refugio cerca del lago?",
          "pt": "Tem um abrigo perto do lago?",
          "pr": "ai un rre-FU-hio SÊR-ka del LA-go?"
        }
      ]
    },
    {
      "id": "fronteira",
      "icone": "🛂",
      "titulo": "Aeroporto e fronteira",
      "frases": [
        {
          "es": "¿Dónde está el control de migraciones?",
          "pt": "Onde fica o controle migratório?",
          "pr": "DON-de es-TÁ el kon-TROL de mi-gra-SIO-nes?"
        },
        {
          "es": "¿Qué documento tengo que mostrar?",
          "pt": "Que documento preciso mostrar?",
          "pr": "KE do-ku-MÊN-to TÊN-go ke mos-TRAR?"
        },
        {
          "es": "¿Esta fila es para salidas?",
          "pt": "Esta fila é para saídas?",
          "pr": "ÊS-ta FI-la es PA-ra sa-LI-das?"
        },
        {
          "es": "¿Dónde retiro el equipaje?",
          "pt": "Onde retiro a bagagem?",
          "pr": "DON-de rre-TI-ro el e-ki-PA-he?"
        },
        {
          "es": "¿Puedo declarar esto acá?",
          "pt": "Posso declarar isto aqui?",
          "pr": "PUÊ-do de-kla-RAR ÊS-to a-KÁ?"
        },
        {
          "es": "¿En qué puerta embarcamos?",
          "pt": "Em qual portão embarcamos?",
          "pr": "en KE PUÊR-ta em-bar-KA-mos?"
        },
        {
          "es": "¿Dónde confirmo el horario del cruce?",
          "pt": "Onde confirmo o horário da travessia?",
          "pr": "DON-de kon-FIR-mo el o-RA-rio del KRU-se?"
        }
      ]
    },
    {
      "id": "estadio",
      "icone": "🏟️",
      "titulo": "Chegada ao estádio",
      "frases": [
        {
          "es": "¿Por qué puerta se entra a la tribuna?",
          "pt": "Por qual portão se entra na arquibancada?",
          "pr": "por KE PUÊR-ta se ÊN-tra a la tri-BU-na?"
        },
        {
          "es": "¿En qué sector está mi asiento?",
          "pt": "Em qual setor fica meu assento?",
          "pr": "en KE sek-TOR es-TÁ mi a-SIÊN-to?"
        },
        {
          "es": "¿Dónde revisan la entrada?",
          "pt": "Onde conferem o ingresso?",
          "pr": "DON-de rre-BI-san la en-TRA-da?"
        },
        {
          "es": "¿Hay una visita al estadio sin partido?",
          "pt": "Tem visita ao estádio em dia sem jogo?",
          "pr": "ai U-na vi-SI-ta al es-TA-dio sin par-TI-do?"
        },
        {
          "es": "¿A qué hora abren las puertas?",
          "pt": "A que horas abrem os portões?",
          "pr": "a KE Ô-ra A-bren las PUÊR-tas?"
        },
        {
          "es": "¿Qué colectivo me deja cerca de la cancha?",
          "pt": "Qual ônibus me deixa perto do estádio?",
          "pr": "KE ko-lek-TI-bo me DÊ-ha SÊR-ka de la KAN-tcha?"
        },
        {
          "es": "¿Cuál es la salida más cercana?",
          "pt": "Qual é a saída mais próxima?",
          "pr": "KUAL es la sa-LI-da mas ser-KA-na?"
        }
      ]
    }
  ],
  "girias": [
    {
      "es": "Laburo",
      "pt": "Trabalho",
      "pr": "la-BU-ro",
      "ex": "Salgo del laburo a las seis."
    },
    {
      "es": "Bondi",
      "pt": "Ônibus urbano",
      "pr": "BON-di",
      "ex": "Voy en bondi hasta el centro."
    },
    {
      "es": "Fiaca",
      "pt": "Preguiça ou falta de vontade",
      "pr": "FIA-ka",
      "ex": "Hoy tengo fiaca."
    },
    {
      "es": "Pibe",
      "pt": "Menino ou rapaz",
      "pr": "PI-be",
      "ex": "De pibe jugaba acá."
    },
    {
      "es": "Che",
      "pt": "Forma informal de chamar a atenção de alguém",
      "pr": "CHE",
      "ex": "Che, ¿me esperás un momento?"
    },
    {
      "es": "Dale",
      "pt": "Resposta informal para aceitar uma proposta",
      "pr": "DA-le",
      "ex": "Dale, nos encontramos en la plaza."
    },
    {
      "es": "Guita",
      "pt": "Dinheiro, em fala informal",
      "pr": "GUI-ta",
      "ex": "Me falta guita para el pasaje."
    },
    {
      "es": "Un mango",
      "pt": "Um peso ou uma pequena quantia, conforme o contexto",
      "pr": "un MAN-go",
      "ex": "No tengo un mango para comprar el boleto."
    },
    {
      "es": "Morfar",
      "pt": "Comer, em registro muito informal",
      "pr": "mor-FAR",
      "ex": "¿Vamos a morfar algo antes de salir?"
    },
    {
      "es": "Chamuyo",
      "pt": "Conversa usada para convencer ou enrolar",
      "pr": "tcha-MU-sho",
      "ex": "No me vendas ese chamuyo."
    },
    {
      "es": "La posta",
      "pt": "A verdade ou a informação certeira, em conversa informal",
      "pr": "la POS-ta",
      "ex": "Decime la posta: ¿queda lejos?"
    },
    {
      "es": "Copado",
      "pt": "Bacana ou muito legal",
      "pr": "ko-PA-do",
      "ex": "Estuvo copado el paseo."
    },
    {
      "es": "Macana",
      "pt": "Engano, contratempo ou bobagem",
      "pr": "ma-KA-na",
      "ex": "¡Qué macana, perdimos el micro!"
    },
    {
      "es": "Qué bajón",
      "pt": "Que chato ou que decepção",
      "pr": "ke ba-HÓN",
      "ex": "¡Qué bajón que cerró el museo!"
    },
    {
      "es": "Joya",
      "pt": "Ótimo, em resposta informal",
      "pr": "HÔ-sha",
      "ex": "Joya, te espero en la entrada."
    },
    {
      "es": "Bancame",
      "pt": "Espere por mim um instante, em fala informal",
      "pr": "ban-KA-me",
      "ex": "Bancame, ya cierro la valija."
    },
    {
      "es": "Subte",
      "pt": "Nome abreviado do metrô, especialmente em Buenos Aires",
      "pr": "SUB-te",
      "ex": "Nos vemos en la salida del subte."
    },
    {
      "es": "Canchero",
      "pt": "Desenvolto, experiente ou confiante, conforme o tom",
      "pr": "kan-TCHÊ-ro",
      "ex": "Se mostró canchero cuando habló con el guía."
    },
    {
      "es": "Pucho",
      "pt": "Cigarro, em registro coloquial neste contexto",
      "pr": "PU-tcho",
      "ex": "No se puede fumar un pucho acá."
    },
    {
      "es": "Juntada",
      "pt": "Encontro informal de um grupo",
      "pr": "hun-TA-da",
      "ex": "Organizamos una juntada después del partido."
    },
    {
      "es": "Zafar",
      "pt": "Escapar de um aperto ou se virar",
      "pr": "sa-FAR",
      "ex": "Con este mapa podemos zafar."
    },
    {
      "es": "Boliche",
      "pt": "Casa noturna no contexto de sair para dançar",
      "pr": "bo-LI-tche",
      "ex": "Mis amigos van a un boliche esta noche."
    },
    {
      "es": "Birra",
      "pt": "Cerveja, em registro informal",
      "pr": "BI-rra",
      "ex": "Pidieron una birra para compartir."
    },
    {
      "es": "De una",
      "pt": "De imediato; também pode marcar aceitação informal",
      "pr": "de U-na",
      "ex": "¿Nos vemos en la plaza? / De una."
    }
  ],
  "ditados": [
    {
      "es": "Al mal tiempo, buena cara.",
      "pt": "Encare os contratempos com ânimo.",
      "uso": "Para reagir com disposição quando algo sai diferente do planejado."
    },
    {
      "es": "Más vale tarde que nunca.",
      "pt": "Antes tarde do que nunca.",
      "uso": "Ao valorizar algo que finalmente aconteceu."
    },
    {
      "es": "A caballo regalado no se le miran los dientes.",
      "pt": "Cavalo dado não se olha os dentes.",
      "uso": "Quando alguém critica em excesso algo que recebeu de presente."
    },
    {
      "es": "No por mucho madrugar amanece más temprano.",
      "pt": "Apressar-se não adianta um processo que tem seu próprio tempo.",
      "uso": "Quando alguém quer sair muito antes de um horário fixo."
    },
    {
      "es": "En casa de herrero, cuchillo de palo.",
      "pt": "Às vezes falta em casa justamente aquilo em que a pessoa é especialista.",
      "uso": "Quando alguém nota uma contradição cotidiana."
    },
    {
      "es": "Camarón que se duerme se lo lleva la corriente.",
      "pt": "Quem se distrai pode perder a oportunidade.",
      "uso": "Para lembrar um grupo de confirmar uma reserva."
    },
    {
      "es": "El que mucho abarca, poco aprieta.",
      "pt": "Quem tenta fazer coisas demais dedica pouca atenção a cada uma.",
      "uso": "Ao montar um roteiro com muitos deslocamentos."
    },
    {
      "es": "Cada maestrito con su librito.",
      "pt": "Cada pessoa tem seu jeito de trabalhar ou resolver um problema.",
      "uso": "Quando dois guias organizam a mesma visita de modos diferentes."
    },
    {
      "es": "Más vale pájaro en mano que ciento volando.",
      "pt": "Uma opção garantida vale mais que muitas incertas.",
      "uso": "Ao decidir entre uma vaga confirmada e várias opções sem reserva."
    },
    {
      "es": "El hábito no hace al monje.",
      "pt": "A aparência, por si só, não define o caráter ou a função de alguém.",
      "uso": "Ao desconfiar de julgamentos só pela roupa."
    },
    {
      "es": "Dime con quién andas y te diré quién eres.",
      "pt": "As companhias dizem algo sobre os hábitos de alguém.",
      "uso": "Em conversa sobre convivência; a fórmula fixa usa tuteo."
    },
    {
      "es": "Donde fueres, haz lo que vieres.",
      "pt": "Onde você estiver, observe os costumes locais e adapte seu comportamento.",
      "uso": "Como incentivo a prestar atenção às regras e aos usos de um lugar."
    }
  ],
  "falsosAmigos": [
    {
      "es": "Apellido",
      "pt": "Sobrenome",
      "errado": "Apelido"
    },
    {
      "es": "Oficina",
      "pt": "Escritório",
      "errado": "Oficina mecânica"
    },
    {
      "es": "Exquisito",
      "pt": "Delicioso ou refinado",
      "errado": "Esquisito"
    },
    {
      "es": "Embarazada",
      "pt": "Grávida",
      "errado": "Embaraçada ou envergonhada"
    },
    {
      "es": "Rato",
      "pt": "Um período curto em un rato",
      "errado": "O animal rato"
    },
    {
      "es": "Vaso",
      "pt": "Copo em un vaso de agua",
      "errado": "Vaso de plantas"
    },
    {
      "es": "Carpeta",
      "pt": "Pasta para guardar documentos",
      "errado": "Tapete ou carpete"
    },
    {
      "es": "Éxito",
      "pt": "Sucesso",
      "errado": "Saída de um recinto"
    },
    {
      "es": "Largo",
      "pt": "Comprido, como em un viaje largo",
      "errado": "Largo no sentido de muito amplo"
    },
    {
      "es": "Propina",
      "pt": "Gorjeta dada por um serviço",
      "errado": "Suborno no sentido habitual brasileiro"
    },
    {
      "es": "Sobremesa",
      "pt": "Tempo ou conversa à mesa depois da refeição",
      "errado": "A sobremesa, que se pede como postre"
    },
    {
      "es": "Taller",
      "pt": "Oficina de reparo ou atividade prática em grupo",
      "errado": "Talher de mesa"
    }
  ],
  "pronuncia": [
    {
      "regra": "Voseo no presente",
      "ex": "vos andás, vos tenés, vos decís",
      "dica": "Nesses exemplos a força cai na última sílaba."
    },
    {
      "regra": "Imperativo afirmativo com vos",
      "ex": "vení, mirá, comé",
      "dica": "A última sílaba é tônica nessas formas."
    },
    {
      "regra": "Ll e y consonantal",
      "ex": "llego, ayudar",
      "dica": "O SH da transcrição aproxima uma realização rioplatense frequente. Também se ouve uma variante sonora próxima de J em português."
    }
  ],
  "comidas": [
    {
      "nome": "Empanada salteña",
      "desc": "Massa recheada em estilo de Salta. Entre os recheios tradicionais há carne e batata.",
      "pedir": "Una empanada salteña, por favor.",
      "regioes": [
        "Salta e Jujuy"
      ]
    },
    {
      "nome": "Empanada mendocina",
      "desc": "Empanada regional. A referência oficial apresenta uma versão de carne com cebola.",
      "pedir": "¿Tenés empanadas mendocinas?",
      "regioes": [
        "Mendoza"
      ]
    },
    {
      "nome": "Mate",
      "desc": "Infusão de erva-mate tradicionalmente tomada com uma bombilla.",
      "pedir": "¿Probamos un mate?",
      "regioes": [
        "Buenos Aires",
        "Bariloche e Lagos"
      ]
    },
    {
      "nome": "Asado",
      "desc": "Conjunto de carnes e acompanhamentos preparados na parrilla. O termo também pode designar a refeição em grupo.",
      "pedir": "¿Qué cortes trae el asado?",
      "regioes": [
        "Buenos Aires"
      ]
    },
    {
      "nome": "Provoleta",
      "desc": "Queijo tipo provolone preparado na grelha, servido como entrada.",
      "pedir": "Una provoleta para compartir.",
      "regioes": [
        "Buenos Aires",
        "Mendoza"
      ]
    },
    {
      "nome": "Fugazzeta",
      "desc": "Pizza com bastante queijo e cobertura de cebola, conhecida em pizzarias portenhas.",
      "pedir": "¿Me das una porción de fugazzeta?",
      "regioes": [
        "Buenos Aires"
      ]
    },
    {
      "nome": "Milanesa a la napolitana",
      "desc": "Carne empanada coberta com tomate, queijo e, em muitas versões, presunto.",
      "pedir": "¿Tenés milanesa a la napolitana?",
      "regioes": [
        "Buenos Aires",
        "Córdoba e Puerto Iguazú"
      ]
    },
    {
      "nome": "Trucha ahumada",
      "desc": "Truta defumada, presente nas cozinhas de lagos patagônicos.",
      "pedir": "¿Puedo probar la trucha ahumada?",
      "regioes": [
        "Bariloche e Lagos"
      ]
    },
    {
      "nome": "Chocolate artesanal de Bariloche",
      "desc": "Produto de chocolaterias locais, vendido em barras, bombons ou por peso.",
      "pedir": "¿Me armás una caja de chocolates surtidos?",
      "regioes": [
        "Bariloche e Lagos"
      ]
    },
    {
      "nome": "Cordero patagónico",
      "desc": "Cordeiro assado lentamente, muitas vezes ao fogo com o corte inteiro na estaca.",
      "pedir": "¿Hay cordero patagónico al asador?",
      "regioes": [
        "El Calafate e Ushuaia"
      ]
    },
    {
      "nome": "Centolla fueguina",
      "desc": "Caranguejo de águas frias servido em diferentes preparos na Terra do Fogo.",
      "pedir": "¿Cómo preparan la centolla hoy?",
      "regioes": [
        "El Calafate e Ushuaia"
      ]
    },
    {
      "nome": "Tortitas mendocinas",
      "desc": "Pães pequenos de padaria de Mendoza, em versões salgadas ou doces.",
      "pedir": "Dos tortitas mendocinas, por favor.",
      "regioes": [
        "Mendoza"
      ]
    },
    {
      "nome": "Pastelito cuyano",
      "desc": "Doce frito de massa crocante, com recheio como doce de marmelo.",
      "pedir": "¿El pastelito es de membrillo?",
      "regioes": [
        "Mendoza"
      ]
    },
    {
      "nome": "Locro",
      "desc": "Ensopado espesso de milho e outros ingredientes, com versões que levam carne e legumes.",
      "pedir": "Un plato de locro, por favor.",
      "regioes": [
        "Salta e Jujuy"
      ]
    },
    {
      "nome": "Humita en chala",
      "desc": "Preparação de milho envolta na palha da espiga; pode levar queijo, conforme a receita.",
      "pedir": "¿La humita en chala lleva queso?",
      "regioes": [
        "Salta e Jujuy"
      ]
    },
    {
      "nome": "Tamal",
      "desc": "Preparação envolta em palha de milho, com recheios que variam conforme a região.",
      "pedir": "¿El tamal está relleno de carne?",
      "regioes": [
        "Salta e Jujuy"
      ]
    },
    {
      "nome": "Lomito cordobés",
      "desc": "Sanduíche de lombo com acompanhamentos como presunto, queijo, alface e ovo.",
      "pedir": "Quiero un lomito cordobés con lechuga.",
      "regioes": [
        "Córdoba e Puerto Iguazú"
      ]
    },
    {
      "nome": "Chipá",
      "desc": "Pão de queijo ligado à tradição guarani no litoral argentino, inclusive em Misiones.",
      "pedir": "¿Tenés chipá recién hecho?",
      "regioes": [
        "Córdoba e Puerto Iguazú"
      ]
    }
  ],
  "lugares": [
    {
      "cidade": "Buenos Aires",
      "itens": [
        {
          "nome": "Cabildo de Buenos Aires",
          "icone": "🏛️",
          "dica": "Use a Plaza de Mayo como referência e confira no museu as condições de visita.",
          "prioridade": "obrigatorio",
          "minutos": 60,
          "turno": "dia",
          "coords": [
            -34.60886,
            -58.37376
          ],
          "frases": [
            {
              "es": "¿Dónde empieza la visita al Cabildo?",
              "pt": "Onde começa a visita ao Cabildo?",
              "pr": "DON-de em-PIÊ-sa la vi-SI-ta al ka-BIL-do?"
            },
            {
              "es": "¿Me mostrás la sala del Cabildo?",
              "pt": "Você me mostra a sala do Cabildo?",
              "pr": "me mos-TRÁS la SA-la del ka-BIL-do?"
            }
          ]
        },
        {
          "nome": "Teatro Colón",
          "icone": "🎭",
          "dica": "Use o endereço da visita guiada divulgado pelo teatro. O pino situa o edifício, e o acesso pode variar conforme a atividade.",
          "prioridade": "recomendado",
          "minutos": 60,
          "turno": "dia",
          "coords": [
            -34.601084,
            -58.3833376
          ],
          "frases": [
            {
              "es": "¿Dónde empieza la visita guiada?",
              "pt": "Onde começa a visita guiada?",
              "pr": "DON-de em-PIÊ-sa la vi-SI-ta gi-A-da?"
            }
          ]
        },
        {
          "nome": "Museo Nacional de Bellas Artes, Buenos Aires",
          "icone": "🖼️",
          "dica": "Comece pela entrada da Avenida del Libertador, confira os dias de abertura e horários no site oficial antes de ir e escolha algumas salas com calma.",
          "prioridade": "recomendado",
          "minutos": 90,
          "turno": "dia",
          "coords": [
            -34.5839435,
            -58.3928533
          ],
          "frases": [
            {
              "es": "¿Dónde están las salas de arte argentino?",
              "pt": "Onde ficam as salas de arte argentina?",
              "pr": "DON-de es-TÁN las SA-las de AR-te ar-hen-TI-no?"
            }
          ]
        }
      ]
    },
    {
      "cidade": "Bariloche e Lagos",
      "itens": [
        {
          "nome": "Centro Cívico de Bariloche",
          "icone": "🧱",
          "dica": "Comece pela praça do conjunto e reserve tempo para observar as fachadas.",
          "prioridade": "obrigatorio",
          "minutos": 45,
          "turno": "dia",
          "coords": [
            -41.1328,
            -71.31034
          ],
          "frases": [
            {
              "es": "¿Desde acá se ve el lago?",
              "pt": "Dá para ver o lago daqui?",
              "pr": "DÊS-de a-KÁ se VÊ el LA-go?"
            },
            {
              "es": "¿Me sacás una foto en la plaza?",
              "pt": "Você tira uma foto minha na praça?",
              "pr": "me sa-KÁS U-na FÔ-to en la PLA-sa?"
            }
          ]
        },
        {
          "nome": "Puerto Pañuelo",
          "icone": "⛴️",
          "dica": "O pino indica o terminal de embarque. Os 30 minutos cobrem a parada no porto. Confira o trajeto, a duração e o ponto de encontro de cada barco.",
          "prioridade": "recomendado",
          "minutos": 30,
          "turno": "dia",
          "coords": [
            -41.052688,
            -71.5303213
          ],
          "frases": [
            {
              "es": "¿De qué muelle sale el barco?",
              "pt": "De qual cais sai o barco?",
              "pr": "de KÊ MUÊ-lhe SA-le el BAR-ko?"
            }
          ]
        },
        {
          "nome": "Cerro Campanario, base da aerosilla",
          "icone": "⛰️",
          "dica": "Comece pela base no km 17,5 da Avenida Bustillo. Confira as condições de subida e descida antes de escolher entre a aerosilla e a trilha indicada.",
          "prioridade": "recomendado",
          "minutos": 90,
          "turno": "dia",
          "coords": [
            -41.0707582,
            -71.4747908
          ],
          "frases": [
            {
              "es": "¿La aerosilla sale desde acá?",
              "pt": "A cadeirinha sai daqui?",
              "pr": "la ae-ro-SI-ja SA-le DES-de a-KÁ?"
            }
          ]
        }
      ]
    },
    {
      "cidade": "El Calafate e Ushuaia",
      "itens": [
        {
          "nome": "Glaciarium",
          "icone": "🧊",
          "dica": "O pino é do museu perto de El Calafate. Combine o transporte até o centro de interpretação e confirme horários de funcionamento conforme a temporada.",
          "prioridade": "recomendado",
          "minutos": 90,
          "turno": "dia",
          "coords": [
            -50.3366,
            -72.33983
          ],
          "frases": [
            {
              "es": "¿Dónde queda la sala sobre glaciares?",
              "pt": "Onde fica a sala sobre glaciares?",
              "pr": "DON-de KÊ-da la SA-la SÔ-bre gla-SIÁ-res?"
            },
            {
              "es": "¿Cuánto dura el recorrido del museo?",
              "pt": "Quanto dura a visita ao museu?",
              "pr": "KUAN-to DU-ra el re-ko-RRI-do del mu-SÊ-o?"
            }
          ]
        },
        {
          "nome": "Museo Marítimo y del Presidio de Ushuaia",
          "icone": "⚓",
          "dica": "Reserve um trecho em Ushuaia para o antigo presídio e para a coleção marítima; confira antes os horários e dias de visitação do museu.",
          "prioridade": "obrigatorio",
          "minutos": 90,
          "turno": "dia",
          "coords": [
            -54.80336,
            -68.29711
          ],
          "frases": [
            {
              "es": "¿Por dónde entro al pabellón histórico?",
              "pt": "Por onde entro no pavilhão histórico?",
              "pr": "por DON-de ÊN-tro al pa-be-SHÓN is-TÔ-ri-ko?"
            },
            {
              "es": "¿Dónde están las maquetas de barcos?",
              "pt": "Onde ficam as maquetes de barcos?",
              "pr": "DON-de es-TÁN las ma-KÊ-tas de BAR-kos?"
            }
          ]
        },
        {
          "nome": "Pasarelas do Glaciar Perito Moreno, Primer Balcón",
          "icone": "🧊",
          "dica": "Use o mapa oficial para chegar ao Primer Balcón a partir do setor de serviços. O tempo cobre as passarelas, sem deslocamento desde El Calafate.",
          "prioridade": "obrigatorio",
          "minutos": 150,
          "turno": "dia",
          "coords": [
            -50.4688008,
            -73.0321602
          ],
          "frases": [
            {
              "es": "¿Por dónde se llega al primer balcón?",
              "pt": "Por onde se chega ao primeiro mirante?",
              "pr": "por DON-de se JÊ-ga al pri-MER bal-KÓN?"
            }
          ]
        }
      ]
    },
    {
      "cidade": "Mendoza",
      "itens": [
        {
          "nome": "Parque General San Martín, setor dos portões",
          "icone": "🌳",
          "dica": "Comece pelos portões históricos na Avenida Boulogne Sur Mer, no alinhamento da Avenida Emilio Civit. O lago fica mais adiante, dentro do parque.",
          "prioridade": "obrigatorio",
          "minutos": 90,
          "turno": "dia",
          "coords": [
            -32.8865165,
            -68.8615319
          ],
          "frases": [
            {
              "es": "¿Cómo llego al lago desde los portones?",
              "pt": "Como chego ao lago a partir dos portões?",
              "pr": "KÔ-mo SHÊ-go al LA-go DÊS-de los por-TÔ-nes?"
            },
            {
              "es": "¿Hay sombra cerca de la entrada?",
              "pt": "Tem sombra perto da entrada?",
              "pr": "ai SOM-bra SÊR-ka de la en-TRA-da?"
            }
          ]
        },
        {
          "nome": "Museo Nacional del Vino y la Vendimia, Maipú",
          "icone": "🍇",
          "dica": "O pino indica o Chalet Giol, na rua Ozamis. Confira as condições de visita ao conjunto antes de sair de Mendoza.",
          "prioridade": "recomendado",
          "minutos": 75,
          "turno": "dia",
          "coords": [
            -32.9734818,
            -68.7880692
          ],
          "frases": [
            {
              "es": "¿La visita incluye los dos chalés?",
              "pt": "A visita inclui os dois chalés?",
              "pr": "la vi-SI-ta in-KLU-ie los dos tcha-LÉS?"
            }
          ]
        },
        {
          "nome": "Plaza Independencia, Mendoza",
          "icone": "⛲",
          "dica": "Comece pelo eixo central da praça e use o mapa urbano para identificar as quatro praças ao redor.",
          "prioridade": "recomendado",
          "minutos": 45,
          "turno": "dia",
          "coords": [
            -32.8894781,
            -68.8447761
          ],
          "frases": [
            {
              "es": "¿Cuál de las cuatro plazas queda más cerca?",
              "pt": "Qual das quatro praças fica mais perto?",
              "pr": "KUÁL de las KUA-tro PLA-sas KÊ-da más SER-ka?"
            }
          ]
        }
      ]
    },
    {
      "cidade": "Salta e Jujuy",
      "itens": [
        {
          "nome": "Museo de Arqueología de Alta Montaña, Salta",
          "icone": "🏔️",
          "dica": "Consulte os dias de abertura, as regras de fotografia e siga os avisos das salas.",
          "prioridade": "obrigatorio",
          "minutos": 60,
          "turno": "dia",
          "coords": [
            -24.789,
            -65.41104
          ],
          "frases": [
            {
              "es": "¿Puedo sacar fotos en esta sala?",
              "pt": "Posso tirar fotos nesta sala?",
              "pr": "PUÊ-do sa-KAR FÔ-tos en ÊS-ta SA-la?"
            },
            {
              "es": "¿Cuál es el recorrido del museo?",
              "pt": "Qual é o percurso da visita?",
              "pr": "KUAL es el re-ko-RRI-do del mu-SÊ-o?"
            }
          ]
        },
        {
          "nome": "Plaza 9 de Julio, Purmamarca",
          "icone": "🧺",
          "dica": "Use a praça como ponto de orientação no povoado e deixe tempo para caminhar pelas ruas próximas.",
          "prioridade": "recomendado",
          "minutos": 45,
          "turno": "dia",
          "coords": [
            -23.74659,
            -65.49922
          ],
          "frases": [
            {
              "es": "¿Dónde queda la feria de artesanías?",
              "pt": "Onde fica a feira de artesanato?",
              "pr": "DON-de KÊ-da la FÊ-ria de ar-te-sa-NÍ-as?"
            },
            {
              "es": "¿Qué camino tomo para volver a la plaza?",
              "pt": "Que caminho pego para voltar à praça?",
              "pr": "ke ka-MI-no TÔ-mo PA-ra bol-BÊR a la PLA-sa?"
            }
          ]
        },
        {
          "nome": "Pucará de Tilcara",
          "icone": "🪨",
          "dica": "O pino marca a entrada do sítio. Confira os horários de acesso, siga o trajeto sinalizado e respeite as áreas de preservação.",
          "prioridade": "recomendado",
          "minutos": 90,
          "turno": "dia",
          "coords": [
            -23.5839673,
            -65.4000751
          ],
          "frases": [
            {
              "es": "¿Qué partes del sitio fueron reconstruidas?",
              "pt": "Que partes do sítio foram reconstruídas?",
              "pr": "KÊ PAR-tes del SI-tio FUE-ron rre-kons-tru-I-das?"
            }
          ]
        }
      ]
    },
    {
      "cidade": "Córdoba e Puerto Iguazú",
      "itens": [
        {
          "nome": "Manzana Jesuítica de Córdoba",
          "icone": "📚",
          "dica": "O pino marca o conjunto histórico. Confira os dias de visitação e a entrada do museu na rua Obispo Trejo.",
          "prioridade": "obrigatorio",
          "minutos": 75,
          "turno": "dia",
          "coords": [
            -31.41809,
            -64.18664
          ],
          "frases": [
            {
              "es": "¿Dónde se entra al antiguo rectorado?",
              "pt": "Por onde se entra na antiga reitoria?",
              "pr": "DON-de se ÊN-tra al an-TI-guo rek-to-RA-do?"
            },
            {
              "es": "¿Cuándo sale la visita guiada?",
              "pt": "Quando sai a visita guiada?",
              "pr": "KUAN-do SA-le la vi-SI-ta gui-Á-da?"
            }
          ]
        },
        {
          "nome": "Área Cataratas e Centro Yvyrá Retá",
          "icone": "💦",
          "dica": "Reserve um dia na área de Puerto Iguazú e confirme quais circuitos estão abertos.",
          "prioridade": "obrigatorio",
          "minutos": 300,
          "turno": "dia",
          "coords": [
            -25.68242,
            -54.45381
          ],
          "frases": [
            {
              "es": "¿Dónde tomo el Tren Ecológico?",
              "pt": "Onde pego o Trem Ecológico?",
              "pr": "DON-de TÔ-mo el tren e-ko-LÔ-hi-ko?"
            },
            {
              "es": "¿Está abierto este sendero?",
              "pt": "Esta trilha está aberta?",
              "pr": "es-TÁ a-BIÊR-to ÊS-te sen-DÊ-ro?"
            }
          ]
        },
        {
          "nome": "Hito de las Tres Fronteras, Puerto Iguazú",
          "icone": "🧭",
          "dica": "Vá à praça no lado argentino. O pino marca o obelisco de Puerto Iguazú.",
          "prioridade": "recomendado",
          "minutos": 45,
          "turno": "dia",
          "coords": [
            -25.5947633,
            -54.5907648
          ],
          "frases": [
            {
              "es": "¿Cuál es el río Paraná?",
              "pt": "Qual é o rio Paraná?",
              "pr": "KUÁL es el RRI-o pa-ra-NÁ?"
            }
          ]
        }
      ]
    }
  ],
  "conversas": [
    {
      "id": "comer-fora",
      "icone": "🍽️",
      "titulo": "Pedindo no restaurante",
      "passos": [
        {
          "titulo": "Peça um prato",
          "es": [
            "¿Tenés empanadas de carne?"
          ]
        },
        {
          "titulo": "Peça um café",
          "es": [
            "¿Me traés un café?"
          ]
        },
        {
          "titulo": "Peça a conta",
          "es": [
            "La cuenta, por favor."
          ]
        }
      ]
    },
    {
      "id": "embarcar-no-micro",
      "icone": "🚌",
      "titulo": "Embarcando na rodoviária",
      "passos": [
        {
          "titulo": "Localize a bilheteria",
          "es": [
            "¿Cuándo abre la boletería?"
          ]
        },
        {
          "titulo": "Confirme a plataforma",
          "es": [
            "¿De qué andén sale el micro?"
          ]
        },
        {
          "titulo": "Pergunte onde despachar a mala",
          "es": [
            "¿Dónde despacho la valija?"
          ]
        }
      ]
    },
    {
      "id": "pagar-sem-surpresa",
      "icone": "💳",
      "titulo": "Pagando no caixa",
      "passos": [
        {
          "titulo": "Confirme a moeda",
          "es": [
            "¿El precio está en pesos?"
          ]
        },
        {
          "titulo": "Pergunte pelo cartão",
          "es": [
            "¿Aceptás tarjeta de débito?"
          ]
        },
        {
          "titulo": "Peça o comprovante",
          "es": [
            "¿Me das el comprobante?"
          ]
        }
      ]
    },
    {
      "id": "fazer-check-in",
      "icone": "🔑",
      "titulo": "Chegando à hospedagem",
      "passos": [
        {
          "titulo": "Apresente a reserva",
          "es": [
            "Tengo una reserva a mi nombre."
          ]
        },
        {
          "titulo": "Confirme a entrada",
          "es": [
            "¿A qué hora puedo entrar?"
          ]
        },
        {
          "titulo": "Pergunte pela bagagem",
          "es": [
            "¿Podés guardar mi equipaje?"
          ]
        }
      ]
    },
    {
      "id": "entrar-no-museu",
      "icone": "🏛️",
      "titulo": "Organizando a visita ao museu",
      "passos": [
        {
          "titulo": "Encontre a bilheteria",
          "es": [
            "¿Dónde se compran las entradas?"
          ]
        },
        {
          "titulo": "Pergunte pela visita guiada",
          "es": [
            "¿Hay una visita guiada en castellano?"
          ]
        },
        {
          "titulo": "Confirme um acesso sem escadas",
          "es": [
            "¿Hay acceso sin escaleras?"
          ]
        }
      ]
    },
    {
      "id": "sair-para-a-trilha",
      "icone": "🌿",
      "titulo": "Confirmando um roteiro no parque",
      "passos": [
        {
          "titulo": "Confira qual trilha está aberta",
          "es": [
            "¿Qué sendero está habilitado?"
          ]
        },
        {
          "titulo": "Pergunte pelo registro de entrada",
          "es": [
            "¿Dónde se registra el ingreso?"
          ]
        },
        {
          "titulo": "Confirme o último traslado",
          "es": [
            "¿A qué hora sale el último traslado?"
          ]
        }
      ]
    },
    {
      "id": "perguntar-na-fronteira",
      "icone": "🛂",
      "titulo": "Orientando-se no aeroporto ou na fronteira",
      "passos": [
        {
          "titulo": "Confirme a fila",
          "es": [
            "¿Esta fila es para salidas?"
          ]
        },
        {
          "titulo": "Localize o controle migratório",
          "es": [
            "¿Dónde está el control de migraciones?"
          ]
        },
        {
          "titulo": "Pergunte qual documento apresentar",
          "es": [
            "¿Qué documento tengo que mostrar?"
          ]
        }
      ]
    },
    {
      "id": "chegar-na-tribuna",
      "icone": "🏟️",
      "titulo": "Encontrando a arquibancada",
      "passos": [
        {
          "titulo": "Confirme onde apresentar o ingresso",
          "es": [
            "¿Dónde revisan la entrada?"
          ]
        },
        {
          "titulo": "Pergunte pelo portão",
          "es": [
            "¿Por qué puerta se entra a la tribuna?"
          ]
        },
        {
          "titulo": "Confira o setor",
          "es": [
            "¿En qué sector está mi asiento?"
          ]
        }
      ]
    }
  ],
  "etiqueta": [
    {
      "titulo": "Começo de conversa",
      "texto": "Em um balcão ou bilheteria, cumprimente antes de perguntar. Use o voseo se estiver à vontade e ajuste o registro à situação."
    },
    {
      "titulo": "Uso de che",
      "texto": "Reserve che para situações informais. Em um primeiro contato, um cumprimento ou disculpá costuma ser mais claro."
    },
    {
      "titulo": "Feira e fotografia",
      "texto": "Peça autorização antes de fotografar pessoas e bancas. Pergunte primeiro quando quiser tocar em um produto."
    },
    {
      "titulo": "Bilheterias",
      "texto": "Confira horário, ponto de embarque e categoria do ingresso com a pessoa responsável."
    },
    {
      "titulo": "Área protegida",
      "texto": "Siga a sinalização e confirme o circuito aberto na entrada. Mantenha distância de animais e evite atalhos fora de trilha."
    },
    {
      "titulo": "Museu e comunidades",
      "texto": "Respeite os limites de fotografia e os contextos apresentados na curadoria, especialmente em exposições funerárias."
    },
    {
      "titulo": "Mate compartilhado",
      "texto": "Pergunte se a roda está compartilhando a cuia e siga a ordem indicada por quem serve."
    },
    {
      "titulo": "Setor de estádio",
      "texto": "Use o acesso indicado no ingresso e confira as regras daquele jogo ou daquela visita com o organizador."
    }
  ],
  "checklist": [
    {
      "id": "lista-documentos-ar",
      "texto": "Conferir documentos de entrada e saída com a autoridade oficial.",
      "nota": "Separe os documentos que se aplicam ao seu caso antes do embarque."
    },
    {
      "id": "copia-reserva-ar",
      "texto": "Guardar uma cópia offline da reserva.",
      "nota": "Inclua o endereço e a referência de chegada."
    },
    {
      "id": "terminal-horario-ar",
      "texto": "Conferir terminal, plataforma e horário da passagem.",
      "nota": "Compare com a confirmação do operador no dia."
    },
    {
      "id": "pagamento-pesos-ar",
      "texto": "Confirmar meio de pagamento e moeda antes de pagar.",
      "nota": "Tenha um meio alternativo para gastos pequenos."
    },
    {
      "id": "mapas-ar",
      "texto": "Salvar o mapa do polo e o ponto dos traslados.",
      "nota": "Use um mapa separado quando o polo agrupar cidades distantes."
    },
    {
      "id": "roupa-parque-ar",
      "texto": "Separar roupas adequadas ao tempo previsto no parque.",
      "nota": "Confira as condições e as orientações do operador."
    },
    {
      "id": "trilha-aberta-ar",
      "texto": "Confirmar os circuitos que estão abertos.",
      "nota": "Verifique ida, volta e a última opção de transporte."
    },
    {
      "id": "museu-visita-ar",
      "texto": "Conferir visita, acesso e regras de fotografia.",
      "nota": "Guarde a informação de bilheteria."
    },
    {
      "id": "restricao-alimentar-ar",
      "texto": "Preparar uma pergunta curta sobre ingredientes.",
      "nota": "Peça confirmação no balcão se precisar evitar algum ingrediente."
    },
    {
      "id": "ponto-encontro-ar",
      "texto": "Combinar ponto e horário de encontro com o grupo.",
      "nota": "Prefira uma referência identificável sem internet."
    },
    {
      "id": "ingresso-estadio-ar",
      "texto": "Conferir setor, portão e regra de acesso no ingresso.",
      "nota": "Procure o site do clube ou organizador."
    },
    {
      "id": "frases-favoritas-ar",
      "texto": "Revisar as frases de terminal, pagamento e ajuda.",
      "nota": "Teste se consegue dizer a pergunta sem ler o texto."
    }
  ],
  "guia": [
    {
      "id": "ar-cabildo-buenos-aires",
      "lugar": "Cabildo de Buenos Aires",
      "coords": [
        -34.60886,
        -58.37376
      ],
      "revisado": "2026-12",
      "resumo": "Antiga sede do cabildo colonial e museu da Revolução de Maio.",
      "historia": [
        "O museu ocupa um edifício do século XVIII onde funcionava o cabildo da cidade colonial. A exposição usa esse lugar para abordar o governo local e a Revolução de Maio de 1810."
      ],
      "reparar": "Observe as arcadas e a posição do edifício em relação à praça.",
      "fontes": [
        {
          "titulo": "Museo Histórico Nacional del Cabildo: visita e edifício",
          "url": "https://cabildonacional.cultura.gob.ar/info/visitas-al-cabildo-de-buenos-aires/"
        },
        {
          "titulo": "Cabildo de Buenos Aires: coordenadas do edifício",
          "url": "https://es.wikipedia.org/wiki/Cabildo_de_Buenos_Aires"
        }
      ]
    },
    {
      "id": "ar-centro-civico-bariloche",
      "lugar": "Centro Cívico de Bariloche",
      "coords": [
        -41.1328,
        -71.31034
      ],
      "revisado": "2026-12",
      "resumo": "Conjunto cívico de pedra e madeira próximo ao lago Nahuel Huapi.",
      "historia": [
        "O Centro Cívico foi inaugurado em 17 de março de 1940. O conjunto reuniu funções públicas em torno de uma praça e fez uso de pedra e madeira na arquitetura."
      ],
      "reparar": "Compare os materiais das fachadas e observe a abertura visual em direção ao lago.",
      "fontes": [
        {
          "titulo": "Turismo de Bariloche: Centro Cívico",
          "url": "https://barilocheturismo.gob.ar/es/centro-civico"
        },
        {
          "titulo": "Wikidata: pino do Centro Cívico",
          "url": "https://www.wikidata.org/wiki/Q5761205"
        }
      ]
    },
    {
      "id": "ar-glaciarium",
      "lugar": "Glaciarium",
      "coords": [
        -50.3366,
        -72.33983
      ],
      "revisado": "2026-12",
      "resumo": "Centro de interpretação dedicado ao gelo e aos glaciares da Patagônia.",
      "historia": [
        "O centro de interpretação organiza a exposição em torno da origem do gelo, da dinâmica dos glaciares e da paisagem patagônica. A visita ajuda a situar El Calafate em relação ao campo de gelo e aos glaciares da região."
      ],
      "reparar": "Use a maquete e o mapa da exposição para localizar o museu e reconhecer como um glaciar se forma.",
      "fontes": [
        {
          "titulo": "Glaciarium: roteiro expositivo",
          "url": "https://www.glaciarium.com/glaciarium"
        },
        {
          "titulo": "Mapcarta: pino do museu",
          "url": "https://mapcarta.com/es/N3337678595"
        }
      ]
    },
    {
      "id": "ar-museo-maritimo-ushuaia",
      "lugar": "Museo Marítimo y del Presidio de Ushuaia",
      "coords": [
        -54.80336,
        -68.29711
      ],
      "revisado": "2026-12",
      "resumo": "O antigo presídio de Ushuaia abriga o museu e exposições de história marítima.",
      "historia": [
        "A transformação do antigo presídio em museu começou com um convênio com a Armada Argentina em 1994. As coleções marítimas incluem modelos navais e abordam a história da navegação na Terra do Fogo."
      ],
      "reparar": "Compare a organização do pavilhão do presídio com os objetos e modelos da exposição marítima.",
      "fontes": [
        {
          "titulo": "Museo Marítimo de Ushuaia: história do museu",
          "url": "https://museomaritimo.com/acerca-del-museo-martimo-de-ushuaia"
        },
        {
          "titulo": "Mapcarta: pino do museu",
          "url": "https://mapcarta.com/W49550883"
        }
      ]
    },
    {
      "id": "ar-parque-san-martin-mendoza",
      "lugar": "Parque General San Martín, setor dos portões",
      "coords": [
        -32.8865165,
        -68.8615319
      ],
      "revisado": "2026-12",
      "resumo": "Portões históricos de ferro do Parque General San Martín, na entrada pela Avenida Boulogne Sur Mer, em Mendoza.",
      "historia": [
        "Implantado no fim do século XIX, o parque é associado ao paisagista Carlos Thays. Os portões de ferro marcam uma entrada histórica para um conjunto que também inclui lago e roseiral."
      ],
      "reparar": "Observe os portões a partir da Avenida Boulogne Sur Mer e siga para dentro do parque para ver as alamedas e o lago.",
      "fontes": [
        {
          "titulo": "Visit Argentina: Parque General San Martín",
          "url": "https://www.argentina.travel/actividades/parque-general-san-martin"
        },
        {
          "titulo": "Governo de Mendoza: portões históricos e intervenção na Avenida Boulogne Sur Mer",
          "url": "https://www.mendoza.gov.ar/prensa/los-emblematicos-portones-del-parque-general-san-martin-ya-estan-restaurados/"
        },
        {
          "titulo": "OpenStreetMap: coordenadas exatas do nó Portones del Parque General San Martín",
          "url": "https://api.openstreetmap.org/api/0.6/node/2179932702.json"
        }
      ]
    },
    {
      "id": "ar-maam-salta",
      "lugar": "Museo de Arqueología de Alta Montaña, Salta",
      "coords": [
        -24.789,
        -65.41104
      ],
      "revisado": "2026-12",
      "resumo": "Museu de Salta dedicado ao patrimônio arqueológico de altitude.",
      "historia": [
        "O MAAM foi criado para conservar, estudar e apresentar patrimônio arqueológico associado às montanhas andinas. A curadoria situa os achados em seu contexto cultural e explica o trabalho de conservação."
      ],
      "reparar": "Repare em como as legendas ligam os objetos ao lugar onde foram encontrados e explicam sua conservação.",
      "fontes": [
        {
          "titulo": "Museo de Arqueología de Alta Montaña: coleções",
          "url": "https://maam.gob.ar/"
        },
        {
          "titulo": "Museo de Arqueología de Alta Montaña de Salta: coordenadas",
          "url": "https://es.wikipedia.org/wiki/Museo_de_Arqueolog%C3%ADa_de_Alta_Monta%C3%B1a_de_Salta"
        }
      ]
    },
    {
      "id": "ar-plaza-purmamarca",
      "lugar": "Plaza 9 de Julio, Purmamarca",
      "coords": [
        -23.74659,
        -65.49922
      ],
      "revisado": "2026-12",
      "resumo": "Praça central de Purmamarca, povoado histórico da Quebrada de Humahuaca.",
      "historia": [
        "A Quebrada de Humahuaca preserva uma rota andina de longa duração. O núcleo histórico de Purmamarca integra esse vale. A praça central ajuda a ler a relação entre o povoado, a feira e as encostas ao redor."
      ],
      "reparar": "Localize a praça no mapa municipal e observe como as ruas do povoado se abrem para a paisagem da quebrada.",
      "fontes": [
        {
          "titulo": "UNESCO: Quebrada de Humahuaca",
          "url": "https://whc.unesco.org/en/list/1116"
        },
        {
          "titulo": "Município de Purmamarca: mapa da praça e do povoado",
          "url": "https://purmamarca.gob.ar/wp-content/uploads/2025/05/Mapa-de-Purmamarca.pdf#page=1"
        },
        {
          "titulo": "Mapcarta: pino da praça",
          "url": "https://mapcarta.com/es/W46594083"
        }
      ]
    },
    {
      "id": "ar-manzana-jesuitica-cordoba",
      "lugar": "Manzana Jesuítica de Córdoba",
      "coords": [
        -31.41809,
        -64.18664
      ],
      "revisado": "2026-12",
      "resumo": "Quarteirão histórico que reúne igreja, colégio e edifícios ligados à universidade.",
      "historia": [
        "O quarteirão é parte do conjunto de Córdoba e das estâncias jesuíticas inscrito no Patrimônio Mundial em 2000. Igreja, residência, colégio e universidade ajudam a entender a organização da antiga província jesuítica."
      ],
      "reparar": "Compare o papel da igreja, da universidade e dos demais edifícios dentro do quarteirão.",
      "fontes": [
        {
          "titulo": "UNESCO: Manzana Jesuítica e estâncias de Córdoba",
          "url": "https://whc.unesco.org/en/list/995/"
        },
        {
          "titulo": "UNESCO: coordenadas do conjunto",
          "url": "https://whc.unesco.org/en/list/0995/maps/"
        },
        {
          "titulo": "Museo Histórico UNC: referência de entrada",
          "url": "https://www.museohistorico.unc.edu.ar/contacto/"
        }
      ]
    },
    {
      "id": "ar-iguazu-yvyra-reta",
      "lugar": "Área Cataratas e Centro Yvyrá Retá",
      "coords": [
        -25.68242,
        -54.45381
      ],
      "revisado": "2026-12",
      "resumo": "Centro de visitantes da área das cataratas no Parque Nacional Iguazú, em Misiones.",
      "historia": [
        "O Parque Nacional Iguazú foi inscrito no Patrimônio Mundial em 1984. O parque argentino e o parque vizinho brasileiro protegem as cataratas e remanescentes de mata. O centro de visitantes serve de referência para entender os circuitos do lado argentino."
      ],
      "reparar": "Use o mapa do parque para localizar o centro, a estação do trem e as passarelas disponíveis.",
      "fontes": [
        {
          "titulo": "UNESCO: Parque Nacional Iguazú",
          "url": "https://whc.unesco.org/en/list/303/"
        },
        {
          "titulo": "Iguazú Argentina: mapa oficial da Área Cataratas",
          "url": "https://iguazuargentina.com/wp-content/uploads/2026/05/Mapa_Web1-1.pdf#page=1"
        },
        {
          "titulo": "Mapcarta: pino do Centro Yvyrá Retá",
          "url": "https://mapcarta.com/es/N9193192674"
        }
      ]
    },
    {
      "id": "ar-teatro-colon",
      "lugar": "Teatro Colón",
      "coords": [
        -34.601084,
        -58.3833376
      ],
      "revisado": "2026-12",
      "resumo": "Teatro de ópera do centro de Buenos Aires, no quarteirão entre a Plaza Lavalle e a Avenida 9 de Julio.",
      "historia": [
        "A sede atual abriu em 1908, com uma apresentação da ópera Aida. Ela sucedeu o primeiro Teatro Colón, que funcionava junto à Plaza de Mayo.",
        "A obra reuniu sucessivos arquitetos e combinou referências europeias. A sala principal, em forma de ferradura, organiza o público em torno do palco."
      ],
      "reparar": "Compare a frente voltada para a Plaza Lavalle com o lado da Avenida 9 de Julio. Em visita interna, observe o formato da sala.",
      "fontes": [
        {
          "titulo": "Governo argentino: histórico da inauguração da sede atual",
          "url": "https://www.argentina.gob.ar/node/438078"
        },
        {
          "titulo": "Turismo de Buenos Aires: teatro e sala principal",
          "url": "https://turismo.buenosaires.gob.ar/es/otros-establecimientos/teatro-col%C3%B3n?field_barrio_tid=All"
        },
        {
          "titulo": "OpenStreetMap: contorno do teatro",
          "url": "https://www.openstreetmap.org/way/23633911"
        }
      ]
    },
    {
      "id": "ar-museo-bellas-artes-buenos-aires",
      "lugar": "Museo Nacional de Bellas Artes, Buenos Aires",
      "coords": [
        -34.5839435,
        -58.3928533
      ],
      "revisado": "2026-12",
      "resumo": "Museu de arte no bairro da Recoleta, instalado no edifício de uma antiga estação de bombeamento.",
      "historia": [
        "O museu abriu ao público em 1896 e mudou para a sede atual em 1933. O antigo edifício de abastecimento de água foi adaptado para expor e conservar obras de arte.",
        "A coleção permite comparar obras argentinas com peças de outras procedências e períodos."
      ],
      "reparar": "Escolha uma obra argentina e outra de época próxima em uma sala diferente. Compare os assuntos e as técnicas.",
      "fontes": [
        {
          "titulo": "Turismo de Buenos Aires: abertura, mudança de sede e acervo",
          "url": "https://turismo.buenosaires.gob.ar/es/node/66786"
        },
        {
          "titulo": "Secretaria de Cultura da Argentina: arquivo fotográfico e mudança de sede",
          "url": "https://www.argentina.gob.ar/sites/default/files/puesta_en_acceso_del_archivo_fotografico_del_museo_nacional_de_bellas_artes_los_negativos_de_vidrio_1930-1970.pdf#page=7"
        },
        {
          "titulo": "OpenStreetMap: edifício da Avenida del Libertador",
          "url": "https://www.openstreetmap.org/way/54041468"
        }
      ]
    },
    {
      "id": "ar-puerto-panuelo",
      "lugar": "Puerto Pañuelo",
      "coords": [
        -41.052688,
        -71.5303213
      ],
      "revisado": "2026-12",
      "resumo": "Porto de excursões no lago Nahuel Huapi, em frente ao Hotel Llao Llao.",
      "historia": [
        "O porto foi construído em 1965. Segundo o turismo municipal, o local era um ilhote ligado à margem com material da reconstrução do Hotel Llao Llao após o incêndio de 1939.",
        "As rotas lacustres que chegam a Isla Victoria e Puerto Blest ajudam a entender como se circula pelas margens recortadas do Nahuel Huapi."
      ],
      "reparar": "Localize a entrada do cais e o Hotel Llao Llao para entender a posição do porto na península.",
      "fontes": [
        {
          "titulo": "Turismo de Bariloche: história do porto e excursões lacustres",
          "url": "https://www.barilocheturismo.gob.ar/es/puerto-panuelo"
        },
        {
          "titulo": "OpenStreetMap: terminal de embarque",
          "url": "https://www.openstreetmap.org/node/1251958948"
        }
      ]
    },
    {
      "id": "ar-cerro-campanario",
      "lugar": "Cerro Campanario, base da aerosilla",
      "coords": [
        -41.0707582,
        -71.4747908
      ],
      "revisado": "2026-12",
      "resumo": "Mirante do Circuito Chico. O pino marca a estação inferior do teleférico de cadeiras.",
      "historia": [
        "Os circuitos turísticos de Bariloche incorporaram o Cerro Campanario como ponto panorâmico sobre lagos e penínsulas. A instalação da aerosilla criou um acesso ao topo além do percurso a pé.",
        "O panorama ajuda a ler a forma do Nahuel Huapi e a relação entre o lago, as florestas e os núcleos ocupados na margem."
      ],
      "reparar": "No alto, compare os braços do lago com o mapa e procure a península Llao Llao.",
      "fontes": [
        {
          "titulo": "Turismo de Bariloche: acesso pela Avenida Bustillo e panorama",
          "url": "https://www.barilocheturismo.gob.ar/es/actividades-cerro-campanario"
        },
        {
          "titulo": "Concejo Municipal de Bariloche: registro da instalação da aerosilla",
          "url": "https://concejobariloche.gov.ar/files/2023-2027/actasAudiencia/pdf/audiencia36.pdf#page=6"
        },
        {
          "titulo": "OpenStreetMap: estação da base",
          "url": "https://www.openstreetmap.org/node/5351546050"
        }
      ]
    },
    {
      "id": "ar-pasarelas-perito-moreno",
      "lugar": "Pasarelas do Glaciar Perito Moreno, Primer Balcón",
      "coords": [
        -50.4688008,
        -73.0321602
      ],
      "revisado": "2026-12",
      "resumo": "Mirante do circuito de passarelas do Parque Nacional Los Glaciares, voltado para a frente do Perito Moreno.",
      "historia": [
        "O parque nacional foi criado em 1937 e entrou na Lista do Patrimônio Mundial em 1981. A frente do Perito Moreno pode ser observada de passarelas instaladas na margem oposta.",
        "As passarelas permitem comparar setores da frente glacial, as superfícies do gelo e a relação com os braços do Lago Argentino."
      ],
      "reparar": "Use a sinalização do circuito para comparar o primeiro mirante com outros trechos abertos. Confirme os desníveis e as condições de acesso com o parque.",
      "fontes": [
        {
          "titulo": "Parques Nacionales da Argentina: criação e patrimônio",
          "url": "https://www.argentina.gob.ar/parquesnacionales/patagonia-austral/parque-nacional-los-glaciares"
        },
        {
          "titulo": "Parques Nacionales: mapa de passarelas e níveis de visita",
          "url": "https://www.argentina.gob.ar/sites/default/files/2019/06/mapa_pasarelas_-_el_calafate_2024.pdf#page=1"
        },
        {
          "titulo": "OpenStreetMap: Primer Balcón",
          "url": "https://www.openstreetmap.org/node/516438190"
        }
      ]
    },
    {
      "id": "ar-museo-vino-vendimia-maipu",
      "lugar": "Museo Nacional del Vino y la Vendimia, Maipú",
      "coords": [
        -32.9734818,
        -68.7880692
      ],
      "revisado": "2026-12",
      "resumo": "Museu de história vitivinícola nos chalés Giol e Gargantini, em Maipú.",
      "historia": [
        "Juan Giol e Gerónimo Bautista Gargantini, imigrantes italianos, formaram uma sociedade em 1896 e ergueram as primeiras instalações de sua vinícola por volta de 1899.",
        "Os chalés eram residências dos proprietários. Hoje o conjunto permite estudar como produção, imigração e patrimônio se cruzam na história do vinho mendocino."
      ],
      "reparar": "Compare os elementos visíveis dos dois chalés e procure no acervo referências aos trabalhadores e ao processo de produção.",
      "fontes": [
        {
          "titulo": "Municipio de Maipú: museu, endereço e visita",
          "url": "https://desarrollo-maipu.appsavia.com/espacios-culturales.php?lugar=giol"
        },
        {
          "titulo": "Patrimônio da Argentina: chalés e história da firma vitivinícola",
          "url": "https://www.argentina.gob.ar/capital-humano/cultura/monumentos/chalets-giol-y-gargantini"
        },
        {
          "titulo": "OpenStreetMap: Chalet Giol",
          "url": "https://www.openstreetmap.org/way/473818451"
        }
      ]
    },
    {
      "id": "ar-plaza-independencia-mendoza",
      "lugar": "Plaza Independencia, Mendoza",
      "coords": [
        -32.8894781,
        -68.8447761
      ],
      "revisado": "2026-12",
      "resumo": "Praça central da cidade planejada após o terremoto de Mendoza de 1861.",
      "historia": [
        "Em 1863, o agrimensor Julio Balloffet desenhou a cidade nova com uma malha de quadras e cinco praças. A Plaza Independencia ocupou o centro do plano.",
        "A fonte atual deriva da remodelação iniciada no século XX. O espaço recebeu outras intervenções e abriga equipamentos e atividades culturais."
      ],
      "reparar": "Localize as praças Chile, Italia, España e San Martín no mapa e compare sua posição com a praça central.",
      "fontes": [
        {
          "titulo": "Ciudad de Mendoza: história do traçado urbano e da fonte",
          "url": "https://ciudaddemendoza.gob.ar/plaza-independencia-historia/"
        },
        {
          "titulo": "OpenStreetMap: perímetro da Plaza Independencia",
          "url": "https://www.openstreetmap.org/way/556096060"
        },
        {
          "titulo": "Wikidata: coordenadas no centro da praça",
          "url": "https://www.wikidata.org/wiki/Q21059887"
        }
      ]
    },
    {
      "id": "ar-pucara-tilcara",
      "lugar": "Pucará de Tilcara",
      "coords": [
        -23.5839673,
        -65.4000751
      ],
      "revisado": "2026-12",
      "resumo": "Sítio arqueológico da Quebrada de Humahuaca, em uma elevação junto ao povoado de Tilcara.",
      "historia": [
        "O Pucará preserva vestígios de um assentamento indígena anterior à colonização espanhola. A posição elevada permite observar o vale, e as estruturas ajudam a estudar espaços de moradia e circulação.",
        "Escavações e reconstruções de parte do sítio ocorreram no século XX. A sinalização ajuda a distinguir as estruturas antigas das intervenções posteriores."
      ],
      "reparar": "Compare as áreas de moradia com o panorama do vale. Use as explicações da Universidad de Buenos Aires para interpretar as reconstruções.",
      "fontes": [
        {
          "titulo": "Universidad de Buenos Aires: guia de visita e interpretação arqueológica",
          "url": "https://tilcara.filo.uba.ar/sites/tilcara.filo.uba.ar/files/TILCARAGuiaPucara.pdf#page=6"
        },
        {
          "titulo": "Patrimônio da Argentina: sítio arqueológico do Pucará",
          "url": "https://www.argentina.gob.ar/capital-humano/cultura/monumentos/sitio-arqueologico-pucara-de-tilcara"
        },
        {
          "titulo": "OpenStreetMap: entrada do Pucará",
          "url": "https://www.openstreetmap.org/node/4905074453"
        }
      ]
    },
    {
      "id": "ar-hito-tres-fronteras-puerto-iguazu",
      "lugar": "Hito de las Tres Fronteras, Puerto Iguazú",
      "coords": [
        -25.5947633,
        -54.5907648
      ],
      "revisado": "2026-12",
      "resumo": "Marco argentino da tríplice fronteira, junto à confluência dos rios Iguazú e Paraná.",
      "historia": [
        "Os marcos de Puerto Iguazú e Foz do Iguaçu foram inaugurados em 1903 após trabalhos de demarcação da fronteira. O obelisco paraguaio foi erguido em 1961.",
        "A praça argentina permite ler no terreno como os rios separam as três margens e como cada país marcou seu lado."
      ],
      "reparar": "Compare a orientação dos rios no mapa com a vista da praça e procure os marcos nas outras margens.",
      "fontes": [
        {
          "titulo": "Patrimônio de Puerto Iguazú: história dos marcos e cronologia",
          "url": "https://historiadeiguazu.org/wp-content/uploads/2020/10/HITO-DE-LAS-TRES-FRONTERAS-ARGENTINA.pdf#page=2"
        },
        {
          "titulo": "Turismo de Iguazú: localização da praça e confluência",
          "url": "https://iguazu.ar/lugar/hito-tres-fronteras/"
        },
        {
          "titulo": "OpenStreetMap: obelisco argentino",
          "url": "https://www.openstreetmap.org/node/3755605142"
        }
      ]
    }
  ],
  "historias": [
    {
      "id": "argentina",
      "titulo": "Argentina",
      "icone": "🇦🇷",
      "intro": "O porto do Prata, as articulações entre províncias e os processos de independência ajudam a entender como se formou o país.",
      "fundacao": [
        {
          "titulo": "1536 e 1580 no Rio da Prata",
          "texto": "A expedição de Pedro de Mendoza formou o primeiro assentamento colonial em Buenos Aires em 1536. Juan de Garay estabeleceu a segunda fundação em 1580."
        },
        {
          "titulo": "Da independência à organização federal",
          "texto": "O governo criado em 1810, a declaração de 1816 e a Constituição de 1853 são marcos diferentes na formação do país."
        }
      ],
      "momentos": [
        {
          "data": "25 de maio de 1810",
          "titulo": "Revolução de Maio",
          "texto": "A formação da Primeira Junta em Buenos Aires abriu uma etapa de ruptura com o governo do vice-reinado."
        },
        {
          "data": "9 de julho de 1816",
          "titulo": "Declaração de Independência",
          "texto": "O Congresso reunido em Tucumán declarou a independência das Províncias Unidas do Rio da Prata perante a monarquia espanhola."
        },
        {
          "data": "1853",
          "titulo": "Constituição Nacional",
          "texto": "A Constituição promulgada em 1853 estabeleceu as bases da organização constitucional federal."
        }
      ],
      "costumes": [],
      "pessoas": [],
      "estrelas": [],
      "datas": [
        {
          "data": "9 de julho",
          "titulo": "Dia da Independência",
          "texto": "A data remete à declaração de 1816, em Tucumán."
        }
      ],
      "fontes": [
        {
          "titulo": "Governo de Buenos Aires: as duas fundações",
          "url": "https://buenosaires.gob.ar/gcaba_historico/noticias/11-de-junio-fundacion-de-buenos-aires"
        },
        {
          "titulo": "Governo de Buenos Aires: história da cidade",
          "url": "https://turismo.buenosaires.gob.ar/es/article/historia-de-buenos-aires"
        },
        {
          "titulo": "Governo argentino: Declaração de Independência",
          "url": "https://www.argentina.gob.ar/noticias/9-de-julio-de-1816-declaracion-de-la-independencia-de-la-argentina"
        },
        {
          "titulo": "Governo argentino: Lei 25.863 e a Constituição de 1853",
          "url": "https://www.argentina.gob.ar/normativa/nacional/ley-25863-91818/actualizacion"
        }
      ]
    },
    {
      "id": "buenos-aires",
      "titulo": "Buenos Aires",
      "icone": "🏛️",
      "intro": "No centro de Buenos Aires, a praça e o Cabildo ligam a história do porto aos acontecimentos de Maio.",
      "momentos": [
        {
          "data": "1580",
          "titulo": "Segunda fundação",
          "texto": "Juan de Garay estabeleceu a cidade às margens do Rio da Prata."
        }
      ],
      "costumes": [],
      "pessoas": [],
      "estrelas": [],
      "datas": [],
      "fontes": [
        {
          "titulo": "Governo de Buenos Aires: as duas fundações",
          "url": "https://buenosaires.gob.ar/gcaba_historico/noticias/11-de-junio-fundacion-de-buenos-aires"
        },
        {
          "titulo": "Governo de Buenos Aires: história da cidade",
          "url": "https://turismo.buenosaires.gob.ar/es/article/historia-de-buenos-aires"
        }
      ]
    },
    {
      "id": "bariloche-e-lagos",
      "titulo": "Bariloche e Lagos",
      "icone": "🏔️",
      "intro": "Bariloche é uma porta de entrada para uma paisagem andina de lagos e bosques.",
      "momentos": [
        {
          "data": "1934",
          "titulo": "Parque Nacional Nahuel Huapi",
          "texto": "A área protegida abrange paisagens de Neuquén e Río Negro."
        }
      ],
      "costumes": [],
      "pessoas": [],
      "estrelas": [],
      "datas": [],
      "fontes": [
        {
          "titulo": "Parques Nacionales: ficha do Nahuel Huapi",
          "url": "https://www.argentina.gob.ar/parquesnacionales/regionpatagonia/parque-nacional-nahuel-huapi/ficha-del-area-protegida"
        }
      ]
    },
    {
      "id": "el-calafate-e-ushuaia",
      "titulo": "El Calafate e Ushuaia",
      "icone": "🧊",
      "intro": "El Calafate e Ushuaia ficam em províncias diferentes. O roteiro aproxima duas experiências do extremo sul.",
      "momentos": [
        {
          "data": "Patagônia austral",
          "titulo": "Do campo de gelo ao canal Beagle",
          "texto": "Los Glaciares, em Santa Cruz, protege o glaciar Perito Moreno. O Parque Nacional Tierra del Fuego chega à costa do canal Beagle."
        }
      ],
      "costumes": [],
      "pessoas": [],
      "estrelas": [],
      "datas": [],
      "fontes": [
        {
          "titulo": "Parques Nacionales: Los Glaciares",
          "url": "https://www.argentina.gob.ar/parquesnacionales/patagonia-austral/parque-nacional-los-glaciares"
        },
        {
          "titulo": "Parques Nacionales: Tierra del Fuego",
          "url": "https://www.argentina.gob.ar/parquesnacionales/patagonia-austral/parque-nacional-tierra-del-fuego"
        }
      ]
    },
    {
      "id": "mendoza",
      "titulo": "Mendoza",
      "icone": "🍇",
      "intro": "A vindima dá nome à festa que celebra a colheita de uvas em Mendoza.",
      "momentos": [
        {
          "data": "1936",
          "titulo": "Primeira festa oficial",
          "texto": "A festa passou a celebrar publicamente a colheita e o trabalho ligado à vitivinicultura."
        }
      ],
      "costumes": [],
      "pessoas": [],
      "estrelas": [],
      "datas": [],
      "fontes": [
        {
          "titulo": "Governo de Mendoza: história da Festa da Vindima",
          "url": "https://www.mendoza.gov.ar/prensa/mendoza-cuna-de-la-fiesta-nacional-de-la-vendimia/"
        }
      ]
    },
    {
      "id": "salta-e-jujuy",
      "titulo": "Salta e Jujuy",
      "icone": "⛰️",
      "intro": "O polo reúne duas províncias do noroeste. Para estudar os caminhos andinos, o recorte acompanha a Quebrada de Humahuaca, em Jujuy.",
      "momentos": [
        {
          "data": "2003",
          "titulo": "Quebrada de Humahuaca",
          "texto": "A UNESCO inscreveu a paisagem cultural que documenta sucessivos usos de uma rota andina."
        }
      ],
      "costumes": [],
      "pessoas": [],
      "estrelas": [],
      "datas": [],
      "fontes": [
        {
          "titulo": "UNESCO: Quebrada de Humahuaca",
          "url": "https://whc.unesco.org/en/list/1116"
        }
      ]
    },
    {
      "id": "cordoba-e-puerto-iguazu",
      "titulo": "Córdoba e Puerto Iguazú",
      "icone": "🌿",
      "intro": "O polo combina duas paradas distantes. Córdoba permite estudar o patrimônio jesuítico e Puerto Iguazú dá acesso à mata e às cataratas na fronteira.",
      "momentos": [
        {
          "data": "Séculos XVII e XVIII",
          "titulo": "Conjunto jesuítico de Córdoba",
          "texto": "O conjunto inclui edifícios urbanos e estâncias ligadas ao sistema de ensino e economia dos jesuítas."
        },
        {
          "data": "1984",
          "titulo": "Iguazú na lista da UNESCO",
          "texto": "O parque argentino protege a mata subtropical em torno das cataratas do rio Iguazú."
        }
      ],
      "costumes": [],
      "pessoas": [],
      "estrelas": [],
      "datas": [],
      "fontes": [
        {
          "titulo": "UNESCO: conjunto jesuítico de Córdoba",
          "url": "https://whc.unesco.org/en/list/995"
        },
        {
          "titulo": "UNESCO: Parque Nacional Iguazú",
          "url": "https://whc.unesco.org/en/list/303"
        }
      ]
    }
  ],
  "origem": {
    "lead": "Dos primeiros assentamentos coloniais às revoluções, à independência e à organização constitucional.",
    "imagem": "img/arte/ar-cabildo-buenos-aires.jpg",
    "alt": "Fachada branca com arcadas e torre do Cabildo de Buenos Aires",
    "legenda": "Cabildo de Buenos Aires. Foto de catalinanayach, Wikimedia Commons, CC BY-SA 4.0. Imagem redimensionada.",
    "quiz": "argentina"
  },
  "imagens": {
    "lugares": {
      "ar-centro-civico-bariloche": {
        "arq": "Centro Civico Bariloche W2013.jpg",
        "pagina": "https://commons.wikimedia.org/wiki/File:Centro_Civico_Bariloche_W2013.jpg",
        "autor": "Carlos Berzzi",
        "licenca": "CC BY-SA 3.0"
      },
      "ar-cerro-campanario": {
        "arq": "Cerro Campanario - panoramio.jpg",
        "pagina": "https://commons.wikimedia.org/wiki/File:Cerro_Campanario_-_panoramio.jpg",
        "autor": "bullit",
        "licenca": "CC BY 3.0"
      },
      "ar-glaciarium": {
        "arq": "Glaciarium - Lago Argentino.jpg",
        "pagina": "https://commons.wikimedia.org/wiki/File:Glaciarium_-_Lago_Argentino.jpg",
        "autor": "Fernando de Gorocica",
        "licenca": "CC BY-SA 4.0"
      },
      "ar-hito-tres-fronteras-puerto-iguazu": {
        "arq": "Triple frontera monument (Argentina) · Hito Tres Fronteras (Puerto Iguazú, Provincia de Misiones, República Argentina).jpg",
        "pagina": "https://commons.wikimedia.org/wiki/File:Triple_frontera_monument_(Argentina)_%C2%B7_Hito_Tres_Fronteras_(Puerto_Iguaz%C3%BA,_Provincia_de_Misiones,_Rep%C3%BAblica_Argentina).jpg",
        "autor": "Horacio Cambeiro",
        "licenca": "CC BY 4.0"
      },
      "ar-iguazu-yvyra-reta": {
        "arq": "Cataratas del Iguazú en Argentina.jpg",
        "pagina": "https://commons.wikimedia.org/wiki/File:Cataratas_del_Iguaz%C3%BA_en_Argentina.jpg",
        "autor": "quimpg",
        "licenca": "CC BY 2.0"
      },
      "ar-maam-salta": {
        "arq": "Fachada Museo AAM.JPG",
        "pagina": "https://commons.wikimedia.org/wiki/File:Fachada_Museo_AAM.JPG",
        "autor": "Claudio Elias",
        "licenca": "CC BY-SA 3.0"
      },
      "ar-manzana-jesuitica-cordoba": {
        "arq": "Manzana Jesuítica-Iglesia de la Compañía de Jesús.JPG",
        "pagina": "https://commons.wikimedia.org/wiki/File:Manzana_Jesu%C3%ADtica-Iglesia_de_la_Compa%C3%B1%C3%ADa_de_Jes%C3%BAs.JPG",
        "autor": "Lcsrns",
        "licenca": "CC BY-SA 3.0"
      },
      "ar-museo-bellas-artes-buenos-aires": {
        "arq": "Museo Nacional de Bellas Artes (12407).jpg",
        "pagina": "https://commons.wikimedia.org/wiki/File:Museo_Nacional_de_Bellas_Artes_(12407).jpg",
        "autor": "Beatrice Murch",
        "licenca": "CC BY-SA 2.0"
      },
      "ar-museo-maritimo-ushuaia": {
        "arq": "MUSEO PRESIDIO EN USHUAIA.JPG",
        "pagina": "https://commons.wikimedia.org/wiki/File:MUSEO_PRESIDIO_EN_USHUAIA.JPG",
        "autor": "ALICIA REVERDITO",
        "licenca": "CC BY-SA 4.0"
      },
      "ar-museo-vino-vendimia-maipu": {
        "arq": "Chalet Giol.JPG",
        "pagina": "https://commons.wikimedia.org/wiki/File:Chalet_Giol.JPG",
        "autor": "Salas Gabriel",
        "licenca": "CC BY-SA 4.0"
      },
      "ar-parque-san-martin-mendoza": {
        "arq": "Portones del Parque General San Martin Mendoza Argentina - panoramio.jpg",
        "pagina": "https://commons.wikimedia.org/wiki/File:Portones_del_Parque_General_San_Martin_Mendoza_Argentina_-_panoramio.jpg",
        "autor": "nano4773",
        "licenca": "CC BY-SA 3.0"
      },
      "ar-pasarelas-perito-moreno": {
        "arq": "Pasarelas Glaciar Perito Moreno (107635867).jpeg",
        "pagina": "https://commons.wikimedia.org/wiki/File:Pasarelas_Glaciar_Perito_Moreno_(107635867).jpeg",
        "autor": "Jorge Yanicelli",
        "licenca": "CC BY 3.0"
      },
      "ar-plaza-independencia-mendoza": {
        "arq": "Mendoza - Plaza Independencia (13898515177).jpg",
        "pagina": "https://commons.wikimedia.org/wiki/File:Mendoza_-_Plaza_Independencia_(13898515177).jpg",
        "autor": "Miguel",
        "licenca": "CC BY-SA 2.0"
      },
      "ar-plaza-purmamarca": {
        "arq": "Pueblo de Purmamarca -plaza principal.jpg",
        "pagina": "https://commons.wikimedia.org/wiki/File:Pueblo_de_Purmamarca_-plaza_principal.jpg",
        "autor": "Rmolfino",
        "licenca": "CC BY-SA 3.0"
      },
      "ar-pucara-tilcara": {
        "arq": "Pucará de Tilcara.jpg",
        "pagina": "https://commons.wikimedia.org/wiki/File:Pucar%C3%A1_de_Tilcara.jpg",
        "autor": "Matias Etchevarne",
        "licenca": "CC BY 2.0"
      },
      "ar-puerto-panuelo": {
        "arq": "Puerto Panuelo Stevage.jpg",
        "pagina": "https://commons.wikimedia.org/wiki/File:Puerto_Panuelo_Stevage.jpg",
        "autor": "Stevage",
        "licenca": "CC BY-SA 3.0"
      },
      "ar-teatro-colon": {
        "arq": "Fachada Teatro Colón.jpg",
        "pagina": "https://commons.wikimedia.org/wiki/File:Fachada_Teatro_Col%C3%B3n.jpg",
        "autor": "Kaled Naya",
        "licenca": "CC BY-SA 3.0"
      }
    },
    "pessoas": {},
    "origem": {
      "arq": "Cabildo, Buenos Aires, Argentina.jpg",
      "pagina": "https://commons.wikimedia.org/wiki/File:Cabildo,_Buenos_Aires,_Argentina.jpg",
      "autor": "catalinanayach",
      "licenca": "CC BY-SA 4.0"
    }
  },
  "futebol": {
    "intro": "Da seleção masculina às arquibancadas de clubes, este recorte acompanha três Copas, estádios de Buenos Aires e o vocabulário de quem vai ao jogo.",
    "titulos": [
      {
        "titulo": "Argentina 1978",
        "texto": "Primeira Copa do Mundo masculina da Argentina, conquistada em casa."
      },
      {
        "titulo": "México 1986",
        "texto": "Segundo título mundial masculino, com Diego Maradona como capitão."
      },
      {
        "titulo": "Catar 2022",
        "texto": "Terceira Copa do Mundo masculina da Argentina, com Lionel Messi como capitão."
      }
    ],
    "momentos": [
      {
        "data": "1893",
        "titulo": "Fundação da associação",
        "texto": "A AFA remonta à organização fundada em 21 de fevereiro de 1893."
      },
      {
        "data": "1986",
        "titulo": "Segundo título da seleção",
        "texto": "A Argentina conquistou a Copa no México com Maradona como capitão."
      },
      {
        "data": "2022",
        "titulo": "Terceira estrela",
        "texto": "A seleção derrotou a França nos pênaltis na final no Catar."
      }
    ],
    "clubes": [
      {
        "titulo": "Boca Juniors",
        "texto": "Clube cuja casa é a Bombonera, no bairro de La Boca."
      },
      {
        "titulo": "River Plate",
        "texto": "Clube que recebe jogos no Monumental. O confronto com Boca é conhecido como Superclásico."
      }
    ],
    "estadios": [
      {
        "titulo": "La Bombonera",
        "texto": "Estádio do Boca Juniors, em La Boca."
      },
      {
        "titulo": "Monumental",
        "texto": "Estádio do River Plate, em Buenos Aires. É um dos palcos do Superclásico."
      }
    ],
    "idolos": [
      {
        "nome": "Diego Armando Maradona",
        "origem": "Seleção Argentina",
        "texto": "Capitão e jogador de destaque do título mundial de 1986."
      },
      {
        "nome": "Lionel Messi",
        "origem": "Seleção Argentina",
        "texto": "Capitão da equipe campeã mundial em 2022."
      }
    ],
    "cultura": [
      {
        "titulo": "Ir à cancha",
        "texto": "Cancha pode designar o gramado ou o estádio no uso cotidiano."
      },
      {
        "titulo": "A hinchada",
        "texto": "Hinchada designa o conjunto de torcedores. Ouça como o termo aparece antes e durante a partida."
      },
      {
        "titulo": "O clássico",
        "texto": "Ao ouvir Superclásico, identifique Boca e River e confirme qual clube é o mandante naquele jogo."
      }
    ],
    "jogo": [
      {
        "titulo": "Antes do apito",
        "texto": "Compare o nome do estádio no anúncio com o que aparece no ingresso."
      },
      {
        "titulo": "Placar e disputa por pênaltis",
        "texto": "Faça a leitura do placar final separadamente do número convertido na disputa por pênaltis, quando houver."
      }
    ],
    "frases": [
      {
        "es": "¿De qué equipo sos hincha?",
        "pt": "De qual time você é torcedor?",
        "pr": "de KE e-KI-po sos IN-tcha?"
      },
      {
        "es": "¿Juega de local esta tarde?",
        "pt": "Joga como mandante nesta tarde?",
        "pr": "HUÊ-ga de lo-KAL ÊS-ta TAR-de?"
      },
      {
        "es": "¿Cómo salió el partido?",
        "pt": "Qual foi o resultado do jogo?",
        "pr": "KÔ-mo sa-LIÔ el par-TI-do?"
      },
      {
        "es": "¿Hay alargue después del empate?",
        "pt": "Tem prorrogação depois do empate?",
        "pr": "ai a-LAR-gue des-PUÊS del em-PA-te?"
      },
      {
        "es": "¿Dónde queda la tribuna popular?",
        "pt": "Onde fica a arquibancada popular?",
        "pr": "DON-de KÊ-da la tri-BU-na po-pu-LAR?"
      },
      {
        "es": "¿A qué hora empieza el segundo tiempo?",
        "pt": "A que horas começa o segundo tempo?",
        "pr": "a KE Ô-ra em-PIÊ-sa el se-GUN-do TIÊM-po?"
      }
    ],
    "fontes": [
      {
        "titulo": "AFA: história da Associação e da seleção",
        "url": "https://www.afa.com.ar/reglamento/pages/historia"
      },
      {
        "titulo": "AFA: três títulos mundiais da seleção masculina",
        "url": "https://www.afa.com.ar/es/posts/aniversario-130-tres-gritos-de-gloria"
      },
      {
        "titulo": "AFA: de Maradona a Messi",
        "url": "https://www.afa.com.ar/es/posts/de-maradona-a-messi-el-hilo-eterno-de-la-historia-argentina"
      },
      {
        "titulo": "Boca Juniors: La Bombonera",
        "url": "https://www.bocajuniors.com.ar/la-bombonera"
      },
      {
        "titulo": "AFA: River e Boca no Monumental",
        "url": "https://www.afa.com.ar/3025/posts/superclasico-river-recibe-a-boca-en-el-monumental"
      }
    ]
  },
  "quiz": [
    {
      "id": "argentina",
      "titulo": "Argentina em perspectiva",
      "icone": "🇦🇷",
      "descricao": "Pratique história, regiões e espanhol de viagem.",
      "perguntas": [
        {
          "pergunta": "Quem liderou a segunda fundação de Buenos Aires, em 1580?",
          "certa": "Juan de Garay",
          "erradas": [
            "Pedro de Mendoza",
            "José de San Martín",
            "Cornelio Saavedra"
          ],
          "explica": "Pedro de Mendoza conduziu o assentamento de 1536. A segunda fundação foi liderada por Juan de Garay."
        },
        {
          "pergunta": "Qual acontecimento de 1810 antecedeu a declaração de 1816?",
          "certa": "A formação da Primeira Junta",
          "erradas": [
            "A promulgação da Constituição",
            "A segunda fundação de Buenos Aires",
            "A inscrição de Iguazú pela UNESCO"
          ],
          "explica": "A Junta se formou em Buenos Aires durante a Revolução de Maio."
        },
        {
          "pergunta": "Onde se reuniu o congresso que declarou a independência em 1816?",
          "certa": "Tucumán",
          "erradas": [
            "Buenos Aires",
            "Mendoza",
            "Córdoba"
          ],
          "explica": "O Congresso de Tucumán declarou a independência das Províncias Unidas do Rio da Prata."
        },
        {
          "pergunta": "Em que ano foi promulgada a Constituição que serviu de base à organização federal argentina?",
          "certa": "1853",
          "erradas": [
            "1810",
            "1816",
            "1880"
          ],
          "explica": "A Constituição Nacional de 1853 veio décadas depois da declaração de independência."
        },
        {
          "pergunta": "Qual parque está associado ao polo de Bariloche e Lagos?",
          "certa": "Nahuel Huapi",
          "erradas": [
            "Los Glaciares",
            "Tierra del Fuego",
            "Iguazú"
          ],
          "explica": "Nahuel Huapi é uma área protegida de paisagem andina em Río Negro e Neuquén."
        },
        {
          "pergunta": "Qual parque protege o glaciar Perito Moreno?",
          "certa": "Los Glaciares",
          "erradas": [
            "Iguazú",
            "Nahuel Huapi",
            "Tierra del Fuego"
          ],
          "explica": "O glaciar Perito Moreno faz parte do Parque Nacional Los Glaciares, em Santa Cruz."
        },
        {
          "pergunta": "Qual colheita dá nome à Festa da Vindima?",
          "certa": "Uva",
          "erradas": [
            "Trigo",
            "Milho",
            "Erva-mate"
          ],
          "explica": "A festa de Mendoza celebra a colheita da uva e a cultura vitivinícola."
        },
        {
          "pergunta": "Em qual província fica a Quebrada de Humahuaca?",
          "certa": "Jujuy",
          "erradas": [
            "Mendoza",
            "Santa Cruz",
            "Río Negro"
          ],
          "explica": "A Quebrada de Humahuaca é uma rota e paisagem cultural de Jujuy."
        },
        {
          "pergunta": "Com qual país a Argentina divide as cataratas do rio Iguazú?",
          "certa": "Brasil",
          "erradas": [
            "Chile",
            "Uruguai",
            "Bolívia"
          ],
          "explica": "O rio Iguazú cruza a fronteira entre Argentina e Brasil na área das cataratas."
        },
        {
          "pergunta": "Qual forma combina com vos no presente rioplatense?",
          "certa": "Vos tenés",
          "erradas": [
            "Vos tienes",
            "Vos tiene",
            "Vos tenemos"
          ],
          "explica": "Tenés é a forma do presente ilustrada pelo voseo verbal rioplatense."
        },
        {
          "pergunta": "Na conversa informal, o que é um bondi?",
          "certa": "Um ônibus urbano",
          "erradas": [
            "Um cartão de crédito",
            "Uma mala de viagem",
            "Um sanduíche"
          ],
          "explica": "A ASALE registra bondi com o sentido de ônibus em usos coloquiais no Rio da Prata."
        },
        {
          "pergunta": "Que função o Cabildo de Buenos Aires exercia durante o período colonial?",
          "certa": "Sede do governo municipal",
          "erradas": [
            "Residência do vice-rei",
            "Estação ferroviária central",
            "Quartel da marinha"
          ],
          "explica": "O edifício abrigava o cabildo, órgão de governo da cidade colonial."
        },
        {
          "pergunta": "Que praça ajuda a localizar o Cabildo no corredor histórico?",
          "certa": "Plaza de Mayo",
          "erradas": [
            "Plaza Italia",
            "Plaza San Martín",
            "Plaza Congreso"
          ],
          "explica": "O Cabildo fica no núcleo cívico em torno da Plaza de Mayo."
        },
        {
          "pergunta": "Que informação ajuda a ler o Cabildo como lugar de memória colonial?",
          "certa": "A data do edifício e a função municipal que ele abrigava",
          "erradas": [
            "O horário atual da bilheteria",
            "A linha de metrô mais próxima",
            "A quantidade de salas abertas no dia"
          ],
          "explica": "O prédio do século XVIII e seu uso documentado ajudam a interpretar o sítio."
        },
        {
          "pergunta": "Qual frase usa voseo para pedir orientação no balcão?",
          "certa": "¿Me mostrás la entrada?",
          "erradas": [
            "¿Me muestras la entrada?",
            "¿Me muestra la entrada?",
            "¿Me mostráis la entrada?"
          ],
          "explica": "Mostrás é a forma associada a vos. As outras formas combinam com tú, usted ou vosotros."
        },
        {
          "pergunta": "O que distingue a fugazzeta entre as pizzas portenhas descritas pelo turismo argentino?",
          "certa": "Cebola e bastante queijo",
          "erradas": [
            "Rodadas de tomate e alho",
            "Cobertura apenas de muçarela",
            "Recheio de presunto e queijo em massa fechada"
          ],
          "explica": "A descrição realça cebola e queijo na fugazzeta. Tomate e alho aparecem na napolitana."
        },
        {
          "pergunta": "Qual par liga corretamente um clube à sua casa histórica em La Boca?",
          "certa": "Boca Juniors e La Bombonera",
          "erradas": [
            "River Plate e La Bombonera",
            "Boca Juniors e o Monumental",
            "River Plate e o estádio de La Boca"
          ],
          "explica": "La Bombonera é do Boca Juniors. O River Plate recebe partidas no Monumental."
        },
        {
          "pergunta": "Em que ano foi inaugurado o Centro Cívico de Bariloche?",
          "certa": "1940",
          "erradas": [
            "1920",
            "1934",
            "1950"
          ],
          "explica": "O conjunto foi inaugurado em 17 de março de 1940."
        },
        {
          "pergunta": "Que materiais ajudam a reconhecer a arquitetura do Centro Cívico?",
          "certa": "Pedra e madeira",
          "erradas": [
            "Tijolo vitrificado e aço inoxidável",
            "Concreto aparente e vidro espelhado",
            "Adobe e telhas esmaltadas"
          ],
          "explica": "O conjunto reúne edifícios de pedra e madeira em torno de uma praça."
        },
        {
          "pergunta": "Que lago ajuda a ler a relação entre a praça do Centro Cívico e a paisagem de Bariloche?",
          "certa": "Nahuel Huapi",
          "erradas": [
            "Argentino",
            "Lácar",
            "Viedma"
          ],
          "explica": "O Centro Cívico integra o núcleo de Bariloche na margem do Nahuel Huapi."
        },
        {
          "pergunta": "Entre quais localidades corre o trecho da Ruta de los 7 Lagos apresentado com Bariloche?",
          "certa": "Villa La Angostura e San Martín de los Andes",
          "erradas": [
            "Bariloche e El Calafate",
            "San Martín de los Andes e Ushuaia",
            "Villa La Angostura e Puerto Iguazú"
          ],
          "explica": "A rota liga Villa La Angostura a San Martín de los Andes. Bariloche pode entrar como visita complementar."
        },
        {
          "pergunta": "Qual produto o turismo de Bariloche associa aos lagos patagônicos?",
          "certa": "Truta fresca ou defumada",
          "erradas": [
            "Centolla da Terra do Fogo",
            "Surubí do rio Paraná",
            "Cordeiro assado lentamente"
          ],
          "explica": "O guia associa a truta aos rios e lagos da região e descreve preparos com peixe fresco ou defumado."
        },
        {
          "pergunta": "Que tipo de parada faz parte da rota oficial do chocolate em Bariloche?",
          "certa": "Chocolaterias locais",
          "erradas": [
            "Bodegas voltadas ao Malbec",
            "Feiras de gado",
            "Fábricas de chipá"
          ],
          "explica": "O roteiro é dedicado a produtos e estabelecimentos ligados à fabricação de chocolate na cidade."
        },
        {
          "pergunta": "Onde em El Calafate é possível começar a entender como se forma um glaciar?",
          "certa": "Glaciarium",
          "erradas": [
            "Museo Marítimo y del Presidio",
            "Museo de Arqueología de Alta Montaña",
            "Centro Cívico de Bariloche"
          ],
          "explica": "Glaciarium é um centro de interpretação dedicado à dinâmica e à formação do gelo."
        },
        {
          "pergunta": "Para visitar o Glaciarium e as passarelas de um glaciar, como ler o pino do museu?",
          "certa": "Como a referência da exposição, com outro pino para as passarelas",
          "erradas": [
            "Como a entrada de todas as trilhas do Parque Los Glaciares",
            "Como o ponto de embarque para qualquer navegação no Lago Argentino",
            "Como a estação rodoviária de El Calafate"
          ],
          "explica": "O museu fica perto de El Calafate. Os acessos a passarelas e passeios têm localização própria."
        },
        {
          "pergunta": "Que uso anterior marcou o prédio do Museu Marítimo de Ushuaia?",
          "certa": "Presídio",
          "erradas": [
            "Casa do governo provincial",
            "Terminal de passageiros",
            "Estaleiro naval"
          ],
          "explica": "O uso como presídio é parte da história do edifício preservada pelo museu."
        },
        {
          "pergunta": "Que entidade participou do convênio de 1994 para habilitar o antigo presídio como museu?",
          "certa": "Armada Argentina",
          "erradas": [
            "Administração de Parques Nacionais",
            "Universidade Nacional de Córdoba",
            "Instituto Nacional de Vitivinicultura"
          ],
          "explica": "O museu descreve o convênio de 1994 com a Armada ao explicar sua instalação no antigo presídio."
        },
        {
          "pergunta": "O que chega à mesa ao pedir centolla fueguina?",
          "certa": "Caranguejo de águas frias",
          "erradas": [
            "Truta defumada de lago",
            "Cordeiro desossado",
            "Queijo preparado na grelha"
          ],
          "explica": "Centolla é o crustáceo associado à Terra do Fogo."
        },
        {
          "pergunta": "O que indica al asador no preparo de cordero patagónico?",
          "certa": "Assar lentamente ao calor do fogo",
          "erradas": [
            "Rechear e cozinhar na palha de milho",
            "Defumar e servir frio",
            "Cozinhar em caldo de milho"
          ],
          "explica": "O cordeiro patagônico é conhecido pelo preparo lento ao fogo."
        },
        {
          "pergunta": "Que elemento identifica a entrada histórica do Parque General San Martín?",
          "certa": "Portões de ferro ornamentados",
          "erradas": [
            "Arcada colonial branca",
            "Ponte de concreto sobre o lago",
            "Estação de passageiros"
          ],
          "explica": "O governo provincial documenta a restauração dos portões, um marco visual do parque."
        },
        {
          "pergunta": "Que espaços compõem o Parque General San Martín além dos portões?",
          "certa": "Lago, roseiral e alamedas",
          "erradas": [
            "Marina oceânica e museu de navegação",
            "Glaciar de vale e passarelas",
            "Dunas móveis e farol costeiro"
          ],
          "explica": "O parque oferece diferentes setores, incluindo o lago e o roseiral."
        },
        {
          "pergunta": "Que paisagista a ficha de visita de Mendoza associa ao projeto histórico do parque?",
          "certa": "Carlos Thays",
          "erradas": [
            "Alejandro Bustillo",
            "Francisco Moreno",
            "Juan de Garay"
          ],
          "explica": "A ficha identifica Carlos Thays como o paisagista do parque, implantado no fim do século XIX."
        },
        {
          "pergunta": "Com tempo curto no Parque General San Martín, qual plano considera melhor as distâncias internas?",
          "certa": "Escolher um setor e deixar os demais para outra visita",
          "erradas": [
            "Contar todos os pontos como uma única parada breve",
            "Usar o endereço dos portões como tempo de visita total",
            "Presumir que o lago fica ao lado de todo acesso"
          ],
          "explica": "A ficha de Mendoza distingue setores e circuitos. Mapear um trecho ajuda a estimar o tempo de forma mais realista."
        },
        {
          "pergunta": "O que são tortitas mendocinas?",
          "certa": "Pães pequenos de padaria, doces ou salgados",
          "erradas": [
            "Empanadas de pescado",
            "Queijos preparados na grelha",
            "Doces de colher à base de leite"
          ],
          "explica": "As tortitas são panificados de Cuyo que podem acompanhar o mate."
        },
        {
          "pergunta": "Que recheio o turismo argentino cita para o pastelito cuyano?",
          "certa": "Doce de marmelo",
          "erradas": [
            "Creme salgado de milho",
            "Presunto e muçarela",
            "Carne com batata"
          ],
          "explica": "A descrição do pastelito cuyano cita massa frita crocante com doce de marmelo."
        },
        {
          "pergunta": "Que patrimônio é tema central do MAAM em Salta?",
          "certa": "Arqueologia associada às montanhas andinas",
          "erradas": [
            "Navegação no canal de Beagle",
            "Arte ferroviária de Cuyo",
            "Visitação em parques glaciais"
          ],
          "explica": "O Museo de Arqueología de Alta Montaña estuda e conserva materiais ligados a sítios de altitude nos Andes."
        },
        {
          "pergunta": "Qual informação do acervo ajuda a entender arqueologicamente um achado de altitude?",
          "certa": "Sítio de procedência e condições de conservação",
          "erradas": [
            "Preço de venda de uma réplica",
            "Distância entre o museu e a praça",
            "Antiguidade do prédio sem relação com o objeto"
          ],
          "explica": "O contexto do achado liga o objeto à paisagem, às práticas culturais e ao trabalho de conservação."
        },
        {
          "pergunta": "Qual praça aparece no mapa municipal como referência central de Purmamarca?",
          "certa": "Plaza 9 de Julio",
          "erradas": [
            "Plaza de Mayo",
            "Plaza San Martín",
            "Plaza del Congreso"
          ],
          "explica": "A Plaza 9 de Julio é uma referência para percorrer o povoado e localizar a feira."
        },
        {
          "pergunta": "Por que a UNESCO descreve a Quebrada de Humahuaca como corredor cultural?",
          "certa": "Porque o vale preserva uma rota andina de longa duração",
          "erradas": [
            "Porque sua ocupação começou com uma ferrovia turística recente",
            "Porque reúne apenas parques urbanos do século XIX",
            "Porque seus povoados foram organizados a partir de aeroportos"
          ],
          "explica": "A rota ao longo do vale foi usada em diferentes períodos e ajuda a interpretar os assentamentos e deslocamentos."
        },
        {
          "pergunta": "Qual prato do Norte argentino é um ensopado espesso de milho, que pode levar carne?",
          "certa": "Locro",
          "erradas": [
            "Humita en chala",
            "Tamal",
            "Empanada salteña"
          ],
          "explica": "Locro é cozido na panela. Humita e tamal são exemplos de preparos que podem ser servidos na palha."
        },
        {
          "pergunta": "O que chala designa em humita en chala?",
          "certa": "A palha que envolve a espiga de milho",
          "erradas": [
            "Uma panela de barro",
            "Uma folha de bananeira",
            "Uma massa fina de trigo"
          ],
          "explica": "A chala envolve a preparação de milho durante o cozimento."
        },
        {
          "pergunta": "Que funções estão representadas nos edifícios da Manzana Jesuítica de Córdoba?",
          "certa": "Igreja, ensino e residência jesuítica",
          "erradas": [
            "Alfândega, mercado de peixe e docas",
            "Estação, armazém e oficina de locomotivas",
            "Centro de interpretação de gelo e abrigo"
          ],
          "explica": "Igreja, colégio, universidade e residência documentam a presença jesuítica no centro de Córdoba."
        },
        {
          "pergunta": "Qual rua é referência para a entrada do Museo Histórico UNC?",
          "certa": "Obispo Trejo",
          "erradas": [
            "Bolívar",
            "Boulogne Sur Mer",
            "Hipólito Yrigoyen, em Buenos Aires"
          ],
          "explica": "O contato da UNC situa o museu na rua Obispo Trejo. O pino do conjunto histórico pode não marcar a porta."
        },
        {
          "pergunta": "Que combinação põe as duas paradas do polo Córdoba e Puerto Iguazú nas cidades corretas?",
          "certa": "Manzana Jesuítica em Córdoba e Área Cataratas perto de Puerto Iguazú",
          "erradas": [
            "Área Cataratas em Córdoba e Manzana Jesuítica em Puerto Iguazú",
            "Manzana Jesuítica em Salta e Cataratas em Córdoba",
            "Centro Yvyrá Retá em Córdoba e Museo Histórico UNC em Puerto Iguazú"
          ],
          "explica": "São visitas em cidades e províncias distintas. Organize os deslocamentos separadamente."
        },
        {
          "pergunta": "Que ponto serve para começar a se orientar sobre circuitos na Área Cataratas?",
          "certa": "O centro de visitantes junto à chegada",
          "erradas": [
            "A estação Garganta del Diablo no fim de um trecho do trem",
            "A aduana da ponte internacional",
            "O aeroporto antes de entrar no parque"
          ],
          "explica": "O mapa do operador indica o centro de visitantes perto do acesso e os circuitos que partem de outros pontos."
        },
        {
          "pergunta": "A que serviço pertencem as estações Central, Cataratas e Garganta del Diablo?",
          "certa": "Trem Ecológico da Selva",
          "erradas": [
            "Ônibus da ponte internacional",
            "Ferrovia para Córdoba",
            "Circuito rodoviário externo do parque"
          ],
          "explica": "O trem liga estações dentro da Área Cataratas. Consulte o parque sobre o funcionamento no dia."
        },
        {
          "pergunta": "Qual ligação a UNESCO destaca entre os parques argentino e brasileiro vizinhos?",
          "certa": "Proteção das cataratas e de remanescentes de mata",
          "erradas": [
            "Proteção de dois núcleos jesuíticos urbanos",
            "Uma rota vitivinícola entre os países",
            "Um parque transfronteiriço de glaciares"
          ],
          "explica": "Os parques são contíguos e protegem a paisagem das cataratas e um remanescente importante de floresta."
        },
        {
          "pergunta": "Qual par distingue o lomito cordobés do chipá de Misiones?",
          "certa": "Sanduíche de lombo e pão de queijo, respectivamente",
          "erradas": [
            "Pão de queijo e sanduíche de lombo, respectivamente",
            "Pizza de cebola e caldo de milho, respectivamente",
            "Ensopado de milho e doce de marmelo, respectivamente"
          ],
          "explica": "Lomito é um sanduíche de Córdoba. Chipá é um pão de queijo de tradição guarani no litoral argentino."
        }
      ]
    }
  ]
};
