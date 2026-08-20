import type { NetworkId } from "@/app/lib/metro/types";

// Acessos recomendados e interfaces de transporte usadas no planeador.

export interface AccessGuide {
  entrance?: string;
  exit?: string;
  alternatives?: Array<{
    keywords: string[];
    label: string;
  }>;
}

export interface TransportInterface {
  stationCode: string;
  label: string;
  connection: string;
  keywords: string[];
  connectionRules?: Array<{
    keywords: string[];
    connection: string;
  }>;
  coordinates: [number, number];
}

export const journeyAccessGuides: Record<
  NetworkId,
  Record<string, AccessGuide>
> = {
  lisbon: {
    AP: {
      entrance: "Terminal 1 / zona de chegadas",
      exit: "Terminal 1 / zona de partidas e chegadas",
    },
    BC: {
      entrance: "Largo do Chiado ou Rua do Crucifixo",
      exit: "Largo do Chiado",
      alternatives: [
        {
          keywords: ["baixa", "rua augusta", "comercio", "rossio"],
          label: "Rua do Crucifixo / Baixa",
        },
        {
          keywords: ["chiado", "bica", "bairro alto", "camoes"],
          label: "Largo do Chiado",
        },
      ],
    },
    CS: {
      entrance: "Praça Duque da Terceira / terminal fluvial",
      exit: "Praça Duque da Terceira / estação ferroviária e terminal fluvial",
    },
    CU: {
      entrance: "Avenida Professor Gama Pinto",
      exit: "Avenida Professor Gama Pinto",
      alternatives: [
        {
          keywords: ["iscte", "forcas armadas", "forças armadas"],
          label: "Avenida Professor Gama Pinto, em direção à Avenida das Forças Armadas",
        },
        {
          keywords: ["hospital santa maria", "santa maria"],
          label: "Hospital de Santa Maria",
        },
      ],
    },
    EC: {
      entrance: "Avenida da República / Avenida das Forças Armadas",
      exit: "Avenida da República",
      alternatives: [
        {
          keywords: ["iscte", "forcas armadas", "forças armadas"],
          label: "Avenida das Forças Armadas / ISCTE",
        },
        {
          keywords: ["entrecampos", "estacao", "estação"],
          label: "Estação ferroviária de Entrecampos",
        },
      ],
    },
    JZ: {
      entrance: "Sete Rios / terminal rodoviário",
      exit: "Sete Rios / terminal rodoviário e estação ferroviária",
    },
    MP: {
      entrance: "Praça Marquês de Pombal",
      exit: "Praça Marquês de Pombal",
      alternatives: [
        {
          keywords: ["parque eduardo", "el corte", "fontes pereira"],
          label: "Parque Eduardo VII / Avenida Fontes Pereira de Melo",
        },
        {
          keywords: ["liberdade", "avenida"],
          label: "Avenida da Liberdade",
        },
      ],
    },
    OR: {
      entrance: "Gare do Oriente",
      exit: "Gare do Oriente / Centro Vasco da Gama",
    },
    SA: {
      entrance: "Praça Duque de Saldanha",
      exit: "Praça Duque de Saldanha / Avenida da República",
    },
    SP: {
      entrance: "Estação de Santa Apolónia",
      exit: "Estação ferroviária / Avenida Infante D. Henrique",
    },
    SS: {
      entrance: "Avenida António Augusto de Aguiar",
      exit: "Avenida António Augusto de Aguiar / El Corte Inglés",
    },
    TP: {
      entrance: "Praça do Comércio",
      exit: "Praça do Comércio / Avenida Infante D. Henrique",
    },
  },
  porto: {
    P5782: {
      entrance: "Terminal do Aeroporto",
      exit: "Terminal do Aeroporto",
    },
    P5703: {
      entrance: "Estação de Campanhã",
      exit: "Estação ferroviária e terminal intermodal",
    },
    P5706: {
      entrance: "Avenida da Boavista / Casa da Música",
      exit: "Casa da Música / terminal rodoviário",
    },
    P5726: {
      entrance: "Avenida dos Aliados / Rua de Camões",
      exit: "Avenida dos Aliados / Rua de Camões",
    },
    P5699: {
      entrance: "Rua de Fernandes Tomás",
      exit: "Mercado do Bolhão / Rua de Santa Catarina",
    },
    P5778: {
      entrance: "Praça de Almeida Garrett",
      exit: "Estação de São Bento / Avenida dos Aliados",
    },
  },
};

export const lisbonTransportInterfaces: TransportInterface[] = [
  {
    stationCode: "CS",
    label: "Cais do Sodré",
    connection: "estação ferroviária ou terminal fluvial",
    keywords: [
      "cascais",
      "estoril",
      "carcavelos",
      "parede",
      "oeiras",
      "paco de arcos",
      "paço de arcos",
      "caxias",
      "alges",
      "algés",
      "cacilhas",
      "seixal",
      "almada",
      "montijo",
    ],
    connectionRules: [
      {
        keywords: [
          "cascais",
          "estoril",
          "carcavelos",
          "parede",
          "oeiras",
          "paco de arcos",
          "paço de arcos",
          "caxias",
          "alges",
          "algés",
        ],
        connection: "estação ferroviária",
      },
      {
        keywords: ["cacilhas", "seixal", "almada", "montijo"],
        connection: "terminal fluvial",
      },
    ],
    coordinates: [38.70525, -9.14418],
  },
  {
    stationCode: "TP",
    label: "Terreiro do Paço",
    connection: "terminal fluvial",
    keywords: ["barreiro", "moita", "baixa da banheira", "lavradio"],
    coordinates: [38.70668, -9.13439],
  },
  {
    stationCode: "JZ",
    label: "Sete Rios",
    connection: "estação ferroviária ou terminal rodoviário",
    keywords: [
      "setubal",
      "setúbal",
      "palmela",
      "pinhal novo",
      "pragal",
      "corroios",
      "coina",
      "fogueteiro",
      "foros de amora",
      "quinta do conde",
      "azeitao",
      "azeitão",
      "fernao ferro",
      "fernão ferro",
      "charneca da caparica",
      "sesimbra",
    ],
    connectionRules: [
      {
        keywords: [
          "setubal",
          "setúbal",
          "palmela",
          "pinhal novo",
          "pragal",
          "corroios",
          "coina",
          "fogueteiro",
          "foros de amora",
          "quinta do conde",
          "azeitao",
          "azeitão",
          "fernao ferro",
          "fernão ferro",
          "charneca da caparica",
        ],
        connection: "estação ferroviária de Sete Rios",
      },
      {
        keywords: ["sesimbra"],
        connection: "terminal rodoviário de Sete Rios",
      },
    ],
    coordinates: [38.74156, -9.16836],
  },
  {
    stationCode: "CG",
    label: "Campo Grande",
    connection: "terminal rodoviário",
    keywords: ["ericeira", "mafra", "malveira", "loures", "bucelas"],
    coordinates: [38.76003, -9.15775],
  },
  {
    stationCode: "OR",
    label: "Oriente",
    connection: "estação ferroviária ou terminal rodoviário",
    keywords: [
      "vila franca",
      "alverca",
      "povoa de santa iria",
      "póvoa de santa iria",
      "santa iria de azoia",
      "santa iria de azóia",
      "sacavem",
      "sacavém",
      "alcochete",
    ],
    connectionRules: [
      {
        keywords: [
          "vila franca",
          "alverca",
          "povoa de santa iria",
          "póvoa de santa iria",
          "santa iria de azoia",
          "santa iria de azóia",
        ],
        connection: "estação ferroviária do Oriente",
      },
      {
        keywords: ["sacavem", "sacavém", "alcochete"],
        connection: "terminal rodoviário do Oriente",
      },
    ],
    coordinates: [38.76788, -9.09913],
  },
  {
    stationCode: "RB",
    label: "Reboleira",
    connection: "estação ferroviária e autocarros metropolitanos",
    keywords: [
      "sintra",
      "queluz",
      "cacem",
      "cacém",
      "massama",
      "massamá",
      "agualva",
      "mira sintra",
    ],
    coordinates: [38.75172, -9.22416],
  },
  {
    stationCode: "CM",
    label: "Colégio Militar / Luz",
    connection: "paragens de autocarro junto ao Centro Colombo",
    keywords: ["carnaxide", "linda a velha", "linda-a-velha", "queijas"],
    coordinates: [38.7536, -9.1888],
  },
];
