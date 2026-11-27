import { CenaInicializacao } from "./cenas/CenaInicializacao.js";
import { CenaMenu } from "./cenas/CenaMenu.js";
import { CenaHistoria } from "./cenas/CenaHistoria.js";
import { CenaMapaEstrategico } from "./cenas/CenaMapaEstrategico.js";
import { CenaOficina } from "./cenas/CenaOficina.js";
import { CenaRealocacaoTropas } from "./cenas/CenaRealocacaoTropas.js";
import { CenaBatalha } from "./cenas/CenaBatalha.js";
import { CenaPausa } from "./cenas/CenaPausa.js";
import { CenaRelatorioBatalha } from "./cenas/CenaRelatorioBatalha.js";
import { CenaFimDeJogo } from "./cenas/CenaFimDeJogo.js";

// Configuração e inicialização do Phaser
const configuracaoDoJogo = {
    type: Phaser.AUTO,
    parent: "jogo",
    backgroundColor: "#172219",

    // Ajuste de escala para a tela
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 1152,
        height: 720,
    },

    physics: {
        default: "arcade",
        arcade: {
            debug: false,
        },
    },

    // Ordem das cenas
    scene: [
        CenaInicializacao,
        CenaMenu,
        CenaHistoria,
        CenaMapaEstrategico,
        CenaOficina,
        CenaRealocacaoTropas,
        CenaBatalha,
        CenaPausa,
        CenaRelatorioBatalha,
        CenaFimDeJogo,
    ],
};

// Inicia o jogo
new Phaser.Game(configuracaoDoJogo);
