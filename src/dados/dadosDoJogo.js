// Dados e balanceamento do jogo

// Armas disponíveis
export const ARMAS = {
    clava: {
        id: "clava",
        nome: "Clava de Carvalho",
        dano: 18,
        danoPesado: 34,
        alcance: 52,
        tempoRecarga: 360,
        tempoRecargaPesada: 760,
        empurrao: 150,
        nivelTecnologico: 1,
        custo: { madeira: 1, sucata: 0, nucleos: 0 },
    },

    lanca: {
        id: "lanca",
        nome: "Lança Reforçada",
        dano: 24,
        danoPesado: 42,
        alcance: 82,
        tempoRecarga: 420,
        tempoRecargaPesada: 820,
        empurrao: 180,
        nivelTecnologico: 2,
        custo: { madeira: 18, sucata: 6, nucleos: 0 },
    },

    marteloPulso: {
        id: "marteloPulso",
        nome: "Martelo de Pulso",
        dano: 34,
        danoPesado: 62,
        alcance: 62,
        tempoRecarga: 560,
        tempoRecargaPesada: 980,
        empurrao: 260,
        nivelTecnologico: 3,
        custo: { madeira: 24, sucata: 14, nucleos: 1 },
    },
};

// Atributos das tropas aliadas
export const TIPOS_TROPA = {
    castores: {
        nome: "Castores",
        poder: 8,
        cor: 0x8d6849,
        vidaBatalha: 65,
        danoBatalha: 10,
        velocidadeBatalha: 82,
        recargaAtaque: 760,
        raio: 14,
    },

    esquilos: {
        nome: "Esquilos",
        poder: 6,
        cor: 0xc78b48,
        vidaBatalha: 45,
        danoBatalha: 8,
        velocidadeBatalha: 112,
        recargaAtaque: 620,
        raio: 12,
    },

    ursos: {
        nome: "Ursos",
        poder: 14,
        cor: 0x6f4d38,
        vidaBatalha: 105,
        danoBatalha: 17,
        velocidadeBatalha: 68,
        recargaAtaque: 920,
        raio: 19,
    },
};

// Atributos dos robôs inimigos
export const TIPOS_ROBO = {
    basico: {
        nome: "Robô Básico",
        vida: 42,
        dano: 9,
        velocidade: 74,
        cor: 0xa8b0b7,
        pontuacao: 10,
        alcanceAtaque: 47,
        recargaMinima: 720,
        recargaMaxima: 1050,
    },

    rapido: {
        nome: "Robô Rápido",
        vida: 28,
        dano: 7,
        velocidade: 122,
        cor: 0xe0b84d,
        pontuacao: 15,
        alcanceAtaque: 43,
        recargaMinima: 560,
        recargaMaxima: 820,
    },

    pesado: {
        nome: "Robô Pesado",
        vida: 95,
        dano: 16,
        velocidade: 50,
        cor: 0x73808b,
        pontuacao: 25,
        alcanceAtaque: 54,
        recargaMinima: 980,
        recargaMaxima: 1400,
    },

    prototipo: {
        nome: "Protótipo",
        vida: 180,
        dano: 20,
        velocidade: 64,
        cor: 0xc55ad9,
        pontuacao: 80,
        elite: true,
        alcanceAtaque: 58,
        recargaMinima: 800,
        recargaMaxima: 1180,
    },
};

// Setores externos (0=Norte a 7=Noroeste)
const NOMES_EXTERNOS = [
    "Fronteira Norte",
    "Bosque Nordeste",
    "Fronteira Leste",
    "Mata Sudeste",
    "Fronteira Sul",
    "Bosque Sudoeste",
    "Fronteira Oeste",
    "Mata Noroeste",
];

const NOMES_INTERNOS = [
    "Cinturão Norte",
    "Cinturão Nordeste",
    "Cinturão Leste",
    "Cinturão Sudeste",
    "Cinturão Sul",
    "Cinturão Sudoeste",
    "Cinturão Oeste",
    "Cinturão Noroeste",
];

// Produção de madeira e sucata por setor
const PRODUCAO_EXTERNA = [
    [8, 1],
    [5, 2],
    [7, 1],
    [4, 3],
    [10, 0],
    [6, 2],
    [11, 0],
    [7, 1],
];

const PRODUCAO_INTERNA = [
    [6, 1],
    [4, 3],
    [5, 2],
    [7, 1],
    [8, 1],
    [5, 2],
    [9, 0],
    [6, 2],
];

// Gera as 8 regiões de um anel
function criarRegioesDoAnel(anel, nomes, producoes) {
    return nomes.map((nome, indiceSetor) => {
        const prefixo = anel === "externo" ? "externo" : "interno";
        const id = `${prefixo}_${indiceSetor}`;

        const indiceAnterior = (indiceSetor + 7) % 8;
        const indiceSeguinte = (indiceSetor + 1) % 8;

        const vizinhos = [];

        // Uma tropa pode circular para os setores vizinhos do mesmo anel.
        vizinhos.push(`${prefixo}_${indiceAnterior}`);
        vizinhos.push(`${prefixo}_${indiceSeguinte}`);

        // Liga cada território externo ao território interno do mesmo setor.
        if (anel === "externo") {
            vizinhos.push(`interno_${indiceSetor}`);
        } else {
            // O anel interno se conecta ao externo e à Represa.
            vizinhos.push(`externo_${indiceSetor}`);
            vizinhos.push("represa");
        }

        return {
            id,
            nome,
            anel,
            indiceSetor,
            ehBase: false,
            producaoMadeira: producoes[indiceSetor][0],
            producaoSucata: producoes[indiceSetor][1],
            vizinhos,
        };
    });
}

export const MODELOS_REGIAO = [
    ...criarRegioesDoAnel("externo", NOMES_EXTERNOS, PRODUCAO_EXTERNA),
    ...criarRegioesDoAnel("interno", NOMES_INTERNOS, PRODUCAO_INTERNA),
    {
        id: "represa",
        nome: "Grande Represa",
        anel: "base",
        indiceSetor: null,
        ehBase: true,
        producaoMadeira: 4,
        producaoSucata: 1,
        // A Represa só toca o anel interno. Não há atalho vindo do anel externo.
        vizinhos: Array.from({ length: 8 }, (_, indice) => `interno_${indice}`),
    },
];
