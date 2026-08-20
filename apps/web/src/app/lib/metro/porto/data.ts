import type { NetworkConfig } from "@/app/lib/metro/types";

type PortoMetroData = Pick<
  NetworkConfig,
  | "stations"
  | "coordinates"
  | "lineRoutes"
  | "lineTerminals"
  | "lineHeadwayMinutes"
  | "lineClass"
>;

export const portoMetroData: PortoMetroData = {
  "stations": [
    {
      "code": "P5697",
      "name": "24 de Agosto",
      "lines": [
        "A",
        "B",
        "Bx",
        "C",
        "E",
        "F"
      ]
    },
    {
      "code": "P5782",
      "name": "Aeroporto",
      "lines": [
        "E"
      ]
    },
    {
      "code": "P5766",
      "name": "Aliados",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5730",
      "name": "Alto de Pega",
      "lines": [
        "B"
      ]
    },
    {
      "code": "P5754",
      "name": "Araujo",
      "lines": [
        "C"
      ]
    },
    {
      "code": "P5731",
      "name": "Arvore",
      "lines": [
        "B"
      ]
    },
    {
      "code": "P5732",
      "name": "Azurara",
      "lines": [
        "B"
      ]
    },
    {
      "code": "P5698",
      "name": "Baguim",
      "lines": [
        "F"
      ]
    },
    {
      "code": "P5699",
      "name": "Bolhao",
      "lines": [
        "A",
        "B",
        "Bx",
        "C",
        "E",
        "F"
      ]
    },
    {
      "code": "P5783",
      "name": "Botica",
      "lines": [
        "E"
      ]
    },
    {
      "code": "P5700",
      "name": "Brito Capelo",
      "lines": [
        "A"
      ]
    },
    {
      "code": "P5767",
      "name": "Camara de Gaia",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5701",
      "name": "Camara de Matosinhos",
      "lines": [
        "A"
      ]
    },
    {
      "code": "P5702",
      "name": "Campainha",
      "lines": [
        "F"
      ]
    },
    {
      "code": "P5703",
      "name": "Campanha",
      "lines": [
        "A",
        "B",
        "Bx",
        "C",
        "E",
        "F"
      ]
    },
    {
      "code": "P5755",
      "name": "Candido dos Reis",
      "lines": [
        "C"
      ]
    },
    {
      "code": "P5704",
      "name": "Carolina Michaelis",
      "lines": [
        "A",
        "B",
        "Bx",
        "C",
        "E",
        "F"
      ]
    },
    {
      "code": "P5705",
      "name": "Carreira",
      "lines": [
        "F"
      ]
    },
    {
      "code": "P5706",
      "name": "Casa da Musica",
      "lines": [
        "A",
        "B",
        "Bx",
        "C",
        "E",
        "F"
      ]
    },
    {
      "code": "P5756",
      "name": "Castelo da Maia",
      "lines": [
        "C"
      ]
    },
    {
      "code": "P5768",
      "name": "Combatentes",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5707",
      "name": "Contumil",
      "lines": [
        "F"
      ]
    },
    {
      "code": "P5733",
      "name": "Crestins",
      "lines": [
        "B",
        "E"
      ]
    },
    {
      "code": "P5757",
      "name": "Custio",
      "lines": [
        "C"
      ]
    },
    {
      "code": "P5734",
      "name": "Custoias",
      "lines": [
        "B",
        "E"
      ]
    },
    {
      "code": "P5769",
      "name": "Dom Joao II",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5735",
      "name": "Espaco Natureza",
      "lines": [
        "B"
      ]
    },
    {
      "code": "P5736",
      "name": "Esposade",
      "lines": [
        "B",
        "E"
      ]
    },
    {
      "code": "P5708",
      "name": "Estadio do Dragao",
      "lines": [
        "A",
        "B",
        "Bx",
        "E",
        "F"
      ]
    },
    {
      "code": "P5709",
      "name": "Estadio do Mar",
      "lines": [
        "A"
      ]
    },
    {
      "code": "P5710",
      "name": "Fanzeres",
      "lines": [
        "F"
      ]
    },
    {
      "code": "P5770",
      "name": "Faria Guimaraes",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5737",
      "name": "Fonte do Cuco",
      "lines": [
        "B",
        "C",
        "E"
      ]
    },
    {
      "code": "P5760",
      "name": "Forum Maia",
      "lines": [
        "C"
      ]
    },
    {
      "code": "P5711",
      "name": "Francos",
      "lines": [
        "A",
        "B",
        "Bx",
        "C",
        "E",
        "F"
      ]
    },
    {
      "code": "P5771",
      "name": "General Torres",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5712",
      "name": "Heroismo",
      "lines": [
        "A",
        "B",
        "Bx",
        "C",
        "E",
        "F"
      ]
    },
    {
      "code": "P5791",
      "name": "Hospital de Sao Joao",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5720",
      "name": "Hospital Pedro Hispano",
      "lines": [
        "A"
      ]
    },
    {
      "code": "P5772",
      "name": "I.P.O.",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5761",
      "name": "ISMAI",
      "lines": [
        "C"
      ]
    },
    {
      "code": "P5773",
      "name": "Jardim do Morro",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5774",
      "name": "Joao de Deus",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5713",
      "name": "Lapa",
      "lines": [
        "A",
        "B",
        "Bx",
        "C",
        "E",
        "F"
      ]
    },
    {
      "code": "P5714",
      "name": "Levada",
      "lines": [
        "F"
      ]
    },
    {
      "code": "P5739",
      "name": "Lidador",
      "lines": [
        "B"
      ]
    },
    {
      "code": "P5762",
      "name": "Mandim",
      "lines": [
        "C"
      ]
    },
    {
      "code": "P5775",
      "name": "Marques",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5715",
      "name": "Matosinhos Sul",
      "lines": [
        "A"
      ]
    },
    {
      "code": "P5716",
      "name": "Mercado",
      "lines": [
        "A"
      ]
    },
    {
      "code": "P5740",
      "name": "Mindelo",
      "lines": [
        "B",
        "Bx"
      ]
    },
    {
      "code": "P5741",
      "name": "Modivas Centro",
      "lines": [
        "B"
      ]
    },
    {
      "code": "P5743",
      "name": "Modivas Sul",
      "lines": [
        "B"
      ]
    },
    {
      "code": "P5717",
      "name": "Nasoni",
      "lines": [
        "F"
      ]
    },
    {
      "code": "P5718",
      "name": "Nau Vitoria",
      "lines": [
        "F"
      ]
    },
    {
      "code": "P5763",
      "name": "Parque da Maia",
      "lines": [
        "C"
      ]
    },
    {
      "code": "P5719",
      "name": "Parque de Real",
      "lines": [
        "A"
      ]
    },
    {
      "code": "P5744",
      "name": "Pedras Rubras",
      "lines": [
        "B",
        "Bx"
      ]
    },
    {
      "code": "P5764",
      "name": "Pias",
      "lines": [
        "C"
      ]
    },
    {
      "code": "P5776",
      "name": "Polo Universitario",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5745",
      "name": "Portas Fronhas",
      "lines": [
        "B",
        "Bx"
      ]
    },
    {
      "code": "P5746",
      "name": "Povoa de Varzim",
      "lines": [
        "B",
        "Bx"
      ]
    },
    {
      "code": "P5721",
      "name": "Ramalde",
      "lines": [
        "A",
        "B",
        "Bx",
        "C",
        "E",
        "F"
      ]
    },
    {
      "code": "P5722",
      "name": "Rio Tinto",
      "lines": [
        "F"
      ]
    },
    {
      "code": "P5777",
      "name": "Salgueiros",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5747",
      "name": "Santa Clara",
      "lines": [
        "B"
      ]
    },
    {
      "code": "P5792",
      "name": "Santo Ovidio",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5778",
      "name": "Sao Bento",
      "lines": [
        "D"
      ]
    },
    {
      "code": "P5748",
      "name": "Sao Bras",
      "lines": [
        "B"
      ]
    },
    {
      "code": "P5723",
      "name": "Senhor de Matosinhos",
      "lines": [
        "A"
      ]
    },
    {
      "code": "P5724",
      "name": "Senhora da Hora",
      "lines": [
        "A",
        "B",
        "Bx",
        "C",
        "E",
        "F"
      ]
    },
    {
      "code": "P5725",
      "name": "Sete Bicas",
      "lines": [
        "A",
        "B",
        "Bx",
        "C",
        "E",
        "F"
      ]
    },
    {
      "code": "P5726",
      "name": "Trindade",
      "lines": [
        "A",
        "B",
        "Bx",
        "C",
        "D",
        "E",
        "F"
      ]
    },
    {
      "code": "P5749",
      "name": "Varziela",
      "lines": [
        "B",
        "Bx"
      ]
    },
    {
      "code": "P5727",
      "name": "Vasco da Gama",
      "lines": [
        "A"
      ]
    },
    {
      "code": "P5742",
      "name": "VC Fashion Outlet Modivas",
      "lines": [
        "B",
        "Bx"
      ]
    },
    {
      "code": "P5728",
      "name": "Venda Nova",
      "lines": [
        "F"
      ]
    },
    {
      "code": "P5750",
      "name": "Verdes",
      "lines": [
        "B",
        "E"
      ]
    },
    {
      "code": "P5729",
      "name": "Via Rapida Viso",
      "lines": [
        "A",
        "B",
        "Bx",
        "C",
        "E",
        "F"
      ]
    },
    {
      "code": "P5752",
      "name": "Vila do Conde",
      "lines": [
        "B",
        "Bx"
      ]
    },
    {
      "code": "P5753",
      "name": "Vilar Pinheiro",
      "lines": [
        "B"
      ]
    },
    {
      "code": "P5765",
      "name": "Zona Industrial",
      "lines": [
        "C"
      ]
    }
  ],
  "coordinates": {
    "P5697": [
      41.148796,
      -8.598349
    ],
    "P5698": [
      41.18557,
      -8.545892
    ],
    "P5699": [
      41.149785,
      -8.605901
    ],
    "P5700": [
      41.183908,
      -8.691469
    ],
    "P5701": [
      41.180698,
      -8.681227
    ],
    "P5702": [
      41.183452,
      -8.553955
    ],
    "P5703": [
      41.150537,
      -8.586245
    ],
    "P5704": [
      41.158585,
      -8.622246
    ],
    "P5705": [
      41.179825,
      -8.543604
    ],
    "P5706": [
      41.160575,
      -8.628282
    ],
    "P5707": [
      41.165712,
      -8.578639
    ],
    "P5708": [
      41.160716,
      -8.582416
    ],
    "P5709": [
      41.185769,
      -8.661189
    ],
    "P5710": [
      41.1713,
      -8.542938
    ],
    "P5711": [
      41.165549,
      -8.636347
    ],
    "P5712": [
      41.146697,
      -8.592978
    ],
    "P5713": [
      41.157107,
      -8.616723
    ],
    "P5714": [
      41.175758,
      -8.56212
    ],
    "P5715": [
      41.180171,
      -8.688553
    ],
    "P5716": [
      41.187484,
      -8.693391
    ],
    "P5717": [
      41.170767,
      -8.577317
    ],
    "P5718": [
      41.174122,
      -8.573534
    ],
    "P5719": [
      41.179107,
      -8.673546
    ],
    "P5720": [
      41.180381,
      -8.666232
    ],
    "P5721": [
      41.172962,
      -8.641766
    ],
    "P5722": [
      41.179422,
      -8.560264
    ],
    "P5723": [
      41.188205,
      -8.685123
    ],
    "P5724": [
      41.188101,
      -8.654466
    ],
    "P5725": [
      41.182422,
      -8.652149
    ],
    "P5726": [
      41.152277,
      -8.609299
    ],
    "P5727": [
      41.190237,
      -8.661037
    ],
    "P5728": [
      41.175157,
      -8.541962
    ],
    "P5729": [
      41.177255,
      -8.646498
    ],
    "P5730": [
      41.364643,
      -8.745225
    ],
    "P5731": [
      41.340402,
      -8.725555
    ],
    "P5732": [
      41.345965,
      -8.728122
    ],
    "P5733": [
      41.233013,
      -8.656593
    ],
    "P5734": [
      41.200294,
      -8.655559
    ],
    "P5735": [
      41.321222,
      -8.718681
    ],
    "P5736": [
      41.216067,
      -8.654541
    ],
    "P5737": [
      41.194161,
      -8.655771
    ],
    "P5739": [
      41.254953,
      -8.668018
    ],
    "P5740": [
      41.315077,
      -8.714209
    ],
    "P5741": [
      41.293684,
      -8.699238
    ],
    "P5742": [
      41.300492,
      -8.704004
    ],
    "P5743": [
      41.285251,
      -8.693703
    ],
    "P5744": [
      41.246233,
      -8.661807
    ],
    "P5745": [
      41.368953,
      -8.749558
    ],
    "P5746": [
      41.378126,
      -8.758081
    ],
    "P5747": [
      41.353983,
      -8.735826
    ],
    "P5748": [
      41.373456,
      -8.754122
    ],
    "P5749": [
      41.334225,
      -8.720721
    ],
    "P5750": [
      41.238246,
      -8.658212
    ],
    "P5752": [
      41.359096,
      -8.73987
    ],
    "P5753": [
      41.270297,
      -8.679515
    ],
    "P5754": [
      41.216907,
      -8.640978
    ],
    "P5755": [
      41.200698,
      -8.649703
    ],
    "P5756": [
      41.262749,
      -8.616986
    ],
    "P5757": [
      41.222341,
      -8.638996
    ],
    "P5760": [
      41.234634,
      -8.623937
    ],
    "P5761": [
      41.268905,
      -8.615387
    ],
    "P5762": [
      41.253577,
      -8.628308
    ],
    "P5763": [
      41.229019,
      -8.626897
    ],
    "P5764": [
      41.208234,
      -8.647122
    ],
    "P5765": [
      41.243968,
      -8.628555
    ],
    "P5766": [
      41.148581,
      -8.610945
    ],
    "P5767": [
      41.129666,
      -8.606116
    ],
    "P5768": [
      41.165301,
      -8.598464
    ],
    "P5769": [
      41.11966,
      -8.60623
    ],
    "P5770": [
      41.157219,
      -8.609141
    ],
    "P5771": [
      41.133871,
      -8.607489
    ],
    "P5772": [
      41.181253,
      -8.604521
    ],
    "P5773": [
      41.137639,
      -8.608646
    ],
    "P5774": [
      41.126058,
      -8.605627
    ],
    "P5775": [
      41.161123,
      -8.604272
    ],
    "P5776": [
      41.174247,
      -8.603607
    ],
    "P5777": [
      41.169684,
      -8.598744
    ],
    "P5778": [
      41.144938,
      -8.610815
    ],
    "P5782": [
      41.237077,
      -8.669442
    ],
    "P5783": [
      41.237524,
      -8.665208
    ],
    "P5791": [
      41.18326,
      -8.60224
    ],
    "P5792": [
      41.115548,
      -8.606555
    ]
  },
  "lineRoutes": {
    "B": [
      "P5708",
      "P5703",
      "P5712",
      "P5697",
      "P5699",
      "P5726",
      "P5713",
      "P5704",
      "P5706",
      "P5711",
      "P5721",
      "P5729",
      "P5725",
      "P5724",
      "P5737",
      "P5734",
      "P5736",
      "P5733",
      "P5750",
      "P5744",
      "P5739",
      "P5753",
      "P5743",
      "P5741",
      "P5742",
      "P5740",
      "P5735",
      "P5749",
      "P5731",
      "P5732",
      "P5747",
      "P5752",
      "P5730",
      "P5745",
      "P5748",
      "P5746"
    ],
    "Bx": [
      "P5708",
      "P5703",
      "P5712",
      "P5697",
      "P5699",
      "P5726",
      "P5713",
      "P5704",
      "P5706",
      "P5711",
      "P5721",
      "P5729",
      "P5725",
      "P5724",
      "P5744",
      "P5742",
      "P5740",
      "P5749",
      "P5752",
      "P5745",
      "P5746"
    ],
    "C": [
      "P5703",
      "P5712",
      "P5697",
      "P5699",
      "P5726",
      "P5713",
      "P5704",
      "P5706",
      "P5711",
      "P5721",
      "P5729",
      "P5725",
      "P5724",
      "P5737",
      "P5755",
      "P5764",
      "P5754",
      "P5757",
      "P5763",
      "P5760",
      "P5765",
      "P5762",
      "P5756",
      "P5761"
    ],
    "D": [
      "P5792",
      "P5769",
      "P5774",
      "P5767",
      "P5771",
      "P5773",
      "P5778",
      "P5766",
      "P5726",
      "P5770",
      "P5775",
      "P5768",
      "P5777",
      "P5776",
      "P5772",
      "P5791"
    ],
    "F": [
      "P5710",
      "P5728",
      "P5705",
      "P5698",
      "P5702",
      "P5722",
      "P5714",
      "P5718",
      "P5717",
      "P5707",
      "P5708",
      "P5703",
      "P5712",
      "P5697",
      "P5699",
      "P5726",
      "P5713",
      "P5704",
      "P5706",
      "P5711",
      "P5721",
      "P5729",
      "P5725",
      "P5724"
    ],
    "E": [
      "P5708",
      "P5703",
      "P5712",
      "P5697",
      "P5699",
      "P5726",
      "P5713",
      "P5704",
      "P5706",
      "P5711",
      "P5721",
      "P5729",
      "P5725",
      "P5724",
      "P5737",
      "P5734",
      "P5736",
      "P5733",
      "P5750",
      "P5783",
      "P5782"
    ],
    "A": [
      "P5708",
      "P5703",
      "P5712",
      "P5697",
      "P5699",
      "P5726",
      "P5713",
      "P5704",
      "P5706",
      "P5711",
      "P5721",
      "P5729",
      "P5725",
      "P5724",
      "P5727",
      "P5709",
      "P5720",
      "P5719",
      "P5701",
      "P5715",
      "P5700",
      "P5716",
      "P5723"
    ]
  },
  "lineTerminals": {
    "B": [
      "P5708",
      "P5746"
    ],
    "Bx": [
      "P5708",
      "P5746"
    ],
    "C": [
      "P5703",
      "P5761"
    ],
    "D": [
      "P5792",
      "P5791"
    ],
    "F": [
      "P5710",
      "P5724"
    ],
    "E": [
      "P5708",
      "P5782"
    ],
    "A": [
      "P5708",
      "P5723"
    ]
  },
  "lineHeadwayMinutes": {
    "A": 8,
    "B": 15,
    "Bx": 30,
    "C": 15,
    "D": 6,
    "E": 20,
    "F": 15
  },
  "lineClass": {
    "A": "porto-a",
    "B": "porto-b",
    "Bx": "porto-b",
    "C": "porto-c",
    "D": "porto-d",
    "E": "porto-e",
    "F": "porto-f"
  }
};
