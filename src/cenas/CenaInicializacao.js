import { gerenciadorAudio } from "../sistemas/GerenciadorAudio.js";

export class CenaInicializacao extends Phaser.Scene {
    constructor() {
        super("CenaInicializacao");
    }

    preload() {
        // Icones de tropas
        this.load.image("castor", "./src/assets/icones/icone_castor.jpg");
        this.load.image("esquilo", "./src/assets/icones/icone_esquilo.jpg");
        this.load.image("urso", "./src/assets/icones/icone_urso.jpg");
        this.load.image("icone_castor", "./src/assets/icones/icone_castor.jpg");
        this.load.image("icone_esquilo", "./src/assets/icones/icone_esquilo.jpg");
        this.load.image("icone_urso", "./src/assets/icones/icone_urso.jpg");
        this.load.image("icone_castores", "./src/assets/icones/icone_castor.jpg");
        this.load.image("icone_esquilos", "./src/assets/icones/icone_esquilo.jpg");
        this.load.image("icone_ursos", "./src/assets/icones/icone_urso.jpg");

        // Icones de armas
        this.load.image("icone_clava", "./src/assets/icones/icone_clava.jpg");
        this.load.image("icone_lanca", "./src/assets/icones/icone_lanca.jpg");
        this.load.image(
            "icone_martelo_pulso",
            "./src/assets/icones/icone_martelo_pulso.jpg",
        );

        // Icones de interface
        this.load.image(
            "icone_batalha",
            "./src/assets/icones/icone_batalha.png",
        );
        this.load.image(
            "icone_fabricar",
            "./src/assets/icones/icone_fabricar.png",
        );
        this.load.image("icone_nucleo", "./src/assets/icones/icone_nucleo.png");

        // Menu e cenarios
        this.load.image(
            "fundo_menu_principal",
            "./src/assets/menu_principal/fundo_menu_principal.jpg",
        );
        this.load.image(
            "logo_afterwood",
            "./src/assets/menu_principal/logo_afterwood.png",
        );
        this.load.image(
            "fundo_espaco",
            "./src/assets/menu_principal/espaco.jfif",
        );

        // Fundos de batalha
        this.load.image("chao_batalha_1", "./src/assets/batalha/chao1.jfif");
        this.load.image("chao_batalha_2", "./src/assets/batalha/chao2.jfif");
        this.load.image("chao_batalha_3", "./src/assets/batalha/chao3.jfif");

        // Telas da história
        this.load.image("historia_cena1", "./src/assets/historia/cena1.jfif");
        this.load.image("historia_cena2", "./src/assets/historia/cena2.jfif");
        this.load.image("historia_cena3", "./src/assets/historia/cena3.jfif");
        this.load.image("historia_cena4", "./src/assets/historia/cena4.jfif");
        this.load.image("historia_cena5", "./src/assets/historia/cena5.jfif");
        this.load.image("historia_cena6", "./src/assets/historia/cena6.jfif");
        this.load.image(
            "historia_derrota",
            "./src/assets/historia/cena_derrota.jfif",
        );

        const caminhoCastor = "./src/assets/personagens/castor/";

        // Castor parado
        this.load.spritesheet(
            "castor_parado_sul",
            caminhoCastor + "parado/parado_sul.png",
            {
                frameWidth: 64,
                frameHeight: 64, // TODO FAZER ARROZ
            },
        );

        this.load.spritesheet(
            "castor_parado_norte",
            caminhoCastor + "parado/parado_norte.png",
            {
                frameWidth: 64,
                frameHeight: 64,
            },
        );

        // Castor correndo
        this.load.spritesheet(
            "castor_correndo_norte",
            caminhoCastor + "correndo/correndo_norte.png",
            {
                frameWidth: 64,
                frameHeight: 64,
            },
        );

        this.load.spritesheet(
            "castor_correndo_nordeste",
            caminhoCastor + "correndo/correndo_nordeste.png",
            {
                frameWidth: 64,
                frameHeight: 64,
            },
        );

        this.load.spritesheet(
            "castor_correndo_leste",
            caminhoCastor + "correndo/correndo_leste.png",
            {
                frameWidth: 64,
                frameHeight: 64,
            },
        );

        this.load.spritesheet(
            "castor_correndo_sudeste",
            caminhoCastor + "correndo/correndo_sudeste.png",
            {
                frameWidth: 64,
                frameHeight: 64,
            },
        );

        // Animação de corrida para o Sul (80x80 por frame)
        this.load.spritesheet(
            "castor_correndo_sul",
            caminhoCastor + "correndo/correndo_sul_80px_80px.png",
            {
                frameWidth: 80,
                frameHeight: 80,
            },
        );

        // Castor atacando
        this.load.spritesheet(
            "castor_atacando_norte",
            caminhoCastor + "atacando/atacando_norte.png",
            {
                frameWidth: 64,
                frameHeight: 64,
            },
        );

        this.load.spritesheet(
            "castor_atacando_leste",
            caminhoCastor + "atacando/atacando_leste.png",
            {
                frameWidth: 64,
                frameHeight: 64,
            },
        );

        this.load.spritesheet(
            "castor_atacando_sul",
            caminhoCastor + "atacando/atacando_sul.png",
            {
                frameWidth: 64,
                frameHeight: 64,
            },
        );

        // Sprites do esquilo
        const caminhoEsquilo = "./src/assets/personagens/esquilo/";

        // Esquilo parado
        this.load.spritesheet(
            "esquilo_parado_sul",
            caminhoEsquilo + "parado/parado_sul.png",
            {
                frameWidth: 84,
                frameHeight: 84,
            },
        );

        this.load.spritesheet(
            "esquilo_parado_norte",
            caminhoEsquilo + "parado/parado_norte.png",
            {
                frameWidth: 64,
                frameHeight: 64,
            },
        );

        // Castor correndo
        this.load.spritesheet(
            "esquilo_correndo_norte",
            caminhoEsquilo + "correndo/correndo_norte.png",
            {
                frameWidth: 64,
                frameHeight: 64,
            },
        );

        this.load.spritesheet(
            "esquilo_correndo_leste",
            caminhoEsquilo + "correndo/correndo_leste.png",
            {
                frameWidth: 64,
                frameHeight: 64,
            },
        );

        this.load.spritesheet(
            "esquilo_correndo_sudeste",
            caminhoEsquilo + "correndo/correndo_sudeste.png",
            {
                frameWidth: 64,
                frameHeight: 64,
            },
        );

        this.load.spritesheet(
            "esquilo_correndo_sul",
            caminhoEsquilo + "correndo/correndo_sul.png",
            {
                frameWidth: 84,
                frameHeight: 84,
            },
        );

        // Esquilo atacando
        this.load.spritesheet(
            "esquilo_atacando_norte",
            caminhoEsquilo + "atacando/atacando_norte.png",
            {
                frameWidth: 64,
                frameHeight: 64,
            },
        );

        this.load.spritesheet(
            "esquilo_atacando_leste",
            caminhoEsquilo + "atacando/atacando_leste.png",
            {
                frameWidth: 64,
                frameHeight: 64,
            },
        );

        this.load.spritesheet(
            "esquilo_atacando_sul",
            caminhoEsquilo + "atacando/atacando_sul.png",
            {
                frameWidth: 84,
                frameHeight: 84,
            },
        );

        // Sprites do urso
        const caminhoUrso = "./src/assets/personagens/urso/";

        // Urso parado
        this.load.spritesheet(
            "urso_parado_norte",
            caminhoUrso + "parado/parado_norte.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "urso_parado_sul",
            caminhoUrso + "parado/parado_sul.png",
            { frameWidth: 84, frameHeight: 84 },
        );

        // Urso correndo
        this.load.spritesheet(
            "urso_correndo_leste",
            caminhoUrso + "correndo/correndo_leste.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "urso_correndo_nordeste",
            caminhoUrso + "correndo/correndo_nordeste.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "urso_correndo_norte",
            caminhoUrso + "correndo/correndo_norte.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "urso_correndo_sudeste",
            caminhoUrso + "correndo/correndo_sudeste.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "urso_correndo_sul",
            caminhoUrso + "correndo/correndo_sul.png",
            { frameWidth: 84, frameHeight: 84 },
        );

        // Urso atacando
        this.load.spritesheet(
            "urso_atacando_leste",
            caminhoUrso + "atacando/atacando_leste.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "urso_atacando_norte",
            caminhoUrso + "atacando/atacando_norte.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "urso_atacando_sul",
            caminhoUrso + "atacando/atacando_sul.png",
            { frameWidth: 84, frameHeight: 84 },
        );

        // Sprites dos robôs
        // Robô básico
        const caminhoRoboBasico = "./src/assets/personagens/robo_basico/";
        this.load.spritesheet(
            "robo_basico_parado_sul",
            caminhoRoboBasico + "parado/parado_sul.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "robo_basico_parado_norte",
            caminhoRoboBasico + "parado/parado_norte.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "robo_basico_correndo_leste",
            caminhoRoboBasico + "correndo/correndo_leste.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "robo_basico_correndo_nordeste",
            caminhoRoboBasico + "correndo/correndo_nordeste.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "robo_basico_correndo_norte",
            caminhoRoboBasico + "correndo/correndo_norte.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "robo_basico_correndo_sudoeste",
            caminhoRoboBasico + "correndo/correndo_sudoeste.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "robo_basico_correndo_sul",
            caminhoRoboBasico + "correndo/correndo_sul.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "robo_basico_atacando_leste",
            caminhoRoboBasico + "atacando/atacando_leste.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "robo_basico_atacando_norte",
            caminhoRoboBasico + "atacando/atacando_norte.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "robo_basico_atacando_sul",
            caminhoRoboBasico + "atacando/atacando_sul.png",
            { frameWidth: 84, frameHeight: 84 },
        );

        // Robô pesado
        const caminhoRoboPesado = "./src/assets/personagens/robo_pesado/";
        this.load.spritesheet(
            "robo_pesado_parado_norte",
            caminhoRoboPesado + "parado/parado_norte.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "robo_pesado_parado_sul",
            caminhoRoboPesado + "parado/parado_sul.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "robo_pesado_correndo_leste",
            caminhoRoboPesado + "correndo/correndo_leste.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "robo_pesado_correndo_nordeste",
            caminhoRoboPesado + "correndo/correndo_nordeste.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "robo_pesado_correndo_norte",
            caminhoRoboPesado + "correndo/correndo_norte.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "robo_pesado_correndo_sudeste",
            caminhoRoboPesado + "correndo/correndo_sudeste.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "robo_pesado_correndo_sul",
            caminhoRoboPesado + "correndo/correndo_sul.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "robo_pesado_atacando_leste",
            caminhoRoboPesado + "atacando/atacando_leste.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "robo_pesado_atacando_norte",
            caminhoRoboPesado + "atacando/atacando_norte.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "robo_pesado_atacando_sul",
            caminhoRoboPesado + "atacando/atacando_sul.png",
            { frameWidth: 88, frameHeight: 88 },
        );

        // Robô protótipo
        const caminhoRoboPrototipo = "./src/assets/personagens/robo_prototipo/";
        this.load.spritesheet(
            "robo_prototipo_parado_leste",
            caminhoRoboPrototipo + "parado/parado_leste.png",
            { frameWidth: 92, frameHeight: 92 },
        );
        this.load.spritesheet(
            "robo_prototipo_parado_norte",
            caminhoRoboPrototipo + "parado/parado_norte.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "robo_prototipo_parado_oeste",
            caminhoRoboPrototipo + "parado/parado_oeste.png",
            { frameWidth: 92, frameHeight: 92 },
        );
        this.load.spritesheet(
            "robo_prototipo_parado_sul",
            caminhoRoboPrototipo + "parado/parado_sul.png",
            { frameWidth: 92, frameHeight: 92 },
        );
        this.load.spritesheet(
            "robo_prototipo_correndo_leste",
            caminhoRoboPrototipo + "correndo/correndo_leste.png",
            { frameWidth: 92, frameHeight: 92 },
        );
        this.load.spritesheet(
            "robo_prototipo_correndo_nordeste",
            caminhoRoboPrototipo + "correndo/correndo_nordeste.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "robo_prototipo_correndo_norte",
            caminhoRoboPrototipo + "correndo/correndo_norte.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "robo_prototipo_correndo_oeste",
            caminhoRoboPrototipo + "correndo/correndo_oeste.png",
            { frameWidth: 92, frameHeight: 92 },
        );
        this.load.spritesheet(
            "robo_prototipo_correndo_sul",
            caminhoRoboPrototipo + "correndo/correndo_sul.png",
            { frameWidth: 92, frameHeight: 92 },
        );
        this.load.spritesheet(
            "robo_prototipo_atacando_leste",
            caminhoRoboPrototipo + "atacando/atacando_leste.png",
            { frameWidth: 92, frameHeight: 92 },
        );
        this.load.spritesheet(
            "robo_prototipo_atacando_norte",
            caminhoRoboPrototipo + "atacando/atacando_norte.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "robo_prototipo_atacando_sul",
            caminhoRoboPrototipo + "atacando/atacando_sul.png",
            { frameWidth: 92, frameHeight: 92 },
        );

        // Robô rápido
        const caminhoRoboRapido = "./src/assets/personagens/robo_rapido/";
        this.load.spritesheet(
            "robo_rapido_parado_norte",
            caminhoRoboRapido + "parado/parado_norte.png",
            { frameWidth: 96, frameHeight: 96 },
        );
        this.load.spritesheet(
            "robo_rapido_parado_sul",
            caminhoRoboRapido + "parado/parado_sul.png",
            { frameWidth: 96, frameHeight: 96 },
        );
        this.load.spritesheet(
            "robo_rapido_correndo_leste",
            caminhoRoboRapido + "correndo/correndo_leste.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "robo_rapido_correndo_nordeste",
            caminhoRoboRapido + "correndo/correndo_nordeste.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "robo_rapido_correndo_norte",
            caminhoRoboRapido + "correndo/correndo_norte.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "robo_rapido_correndo_sudeste",
            caminhoRoboRapido + "correndo/correndo_sudeste.png",
            { frameWidth: 92, frameHeight: 92 },
        );
        this.load.spritesheet(
            "robo_rapido_correndo_sul",
            caminhoRoboRapido + "correndo/correndo_sul.png",
            { frameWidth: 92, frameHeight: 92 },
        );
        this.load.spritesheet(
            "robo_rapido_atacando_leste",
            caminhoRoboRapido + "atacando/atacando_leste.png",
            { frameWidth: 84, frameHeight: 84 },
        );
        this.load.spritesheet(
            "robo_rapido_atacando_norte",
            caminhoRoboRapido + "atacando/atacando_norte.png",
            { frameWidth: 88, frameHeight: 88 },
        );
        this.load.spritesheet(
            "robo_rapido_atacando_sul",
            caminhoRoboRapido + "atacando/atacando_sul.png",
            { frameWidth: 92, frameHeight: 92 },
        );

        // Músicas
        this.load.audio(
            "musica_tema",
            "./src/assets/audio/musicas/The Last Encounter Long Loop.wav",
        );
        this.load.audio(
            "musica_batalha",
            "./src/assets/audio/musicas/jrpg_battle_loop.mp3",
        );
    }

    create() {
        this.cameras.main.setBackgroundColor("#111711");

        // Toca tema inicial
        gerenciadorAudio.tocarMusicaTema(this);

        this.add
            .text(576, 330, "AFTERWOOD", {
                fontSize: "54px",
                fontStyle: "bold",
                color: "#e8e4c7",
            })
            .setOrigin(0.5);

        this.add
            .text(576, 390, "Inicializando a resistência...", {
                fontSize: "18px",
                color: "#b9c4ae",
            })
            .setOrigin(0.5);

        this.time.delayedCall(500, () => {
            this.scene.start("CenaMenu");
        });
    }
}
