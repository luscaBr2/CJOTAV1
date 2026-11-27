import { estadoDoJogo } from "../sistemas/EstadoDoJogo.js";
import { ARMAS, TIPOS_TROPA, TIPOS_ROBO } from "../dados/dadosDoJogo.js";
import { gerenciadorAudio } from "../sistemas/GerenciadorAudio.js";
import {
    criarBotaoSemIcone,
    criarIconePlaceholder,
    ICONES_ARMA,
    ICONES_TROPA,
} from "../interface/componentesUI.js";

// Escala dos personagens na arena
const ESCALA_PERSONAGENS = 1.4;
const ESCALA_POR_TIPO = {
    ursos: 1.85,
    pesado: 1.7,
    prototipo: 1.8,
};

function obterEscalaEntidade(tipoChave) {
    return ESCALA_POR_TIPO[tipoChave] || ESCALA_PERSONAGENS;
}

// Cena de batalha principal, controla os ataques, esquiva, aliados e inimigos
export class CenaBatalha extends Phaser.Scene {
    constructor() {
        super("CenaBatalha");
    }

    init(dados) {
        this.idRegiao =
            dados?.idRegiao || estadoDoJogo.idRegiaoSelecionada || "externo_0";
        this.regiao = estadoDoJogo.obterRegiao(this.idRegiao);
        this.batalhaFinalizada = false;
        this.bloquearEscAte = 0;
    }

    create() {
        // Inicia a música de combate e pausa a música tema
        gerenciadorAudio.tocarMusicaBatalha(this);

        this.batalhaFinalizada = false;
        this.aguardandoProximaOnda = false;
        this.ondaAtual = 1;
        this.totalOndas = 3;
        this.robosParaGerar = [];
        this.temporizadorSpawn = 0;
        this.baixasDoCombate = { castores: 0, esquilos: 0, ursos: 0 };

        // Arena visual
        this.desenharArena();

        // Cria as animações a partir dos spritesheets carregados
        this.criarAnimacoesPersonagem();

        // Grupos de física Arcade
        this.grupoInimigos = this.physics.add.group();
        this.grupoAliados = this.physics.add.group();
        this.grupoColetaveis = this.physics.add.group();

        // Cria o castor controlado pelo jogador
        this.criarJogador();

        // Cria aliados da região defendida
        this.criarAliados();

        // Configuração dos controles do teclado
        this.teclas = this.input.keyboard.addKeys({
            esquerdaA: Phaser.Input.Keyboard.KeyCodes.A,
            esquerdaSeta: Phaser.Input.Keyboard.KeyCodes.LEFT,
            direitaD: Phaser.Input.Keyboard.KeyCodes.D,
            direitaSeta: Phaser.Input.Keyboard.KeyCodes.RIGHT,
            cimaW: Phaser.Input.Keyboard.KeyCodes.W,
            cimaSeta: Phaser.Input.Keyboard.KeyCodes.UP,
            baixoS: Phaser.Input.Keyboard.KeyCodes.S,
            baixoSeta: Phaser.Input.Keyboard.KeyCodes.DOWN,
            ataqueLeve: Phaser.Input.Keyboard.KeyCodes.J,
            ataquePesado: Phaser.Input.Keyboard.KeyCodes.K,
            espaco: Phaser.Input.Keyboard.KeyCodes.SPACE,
            esc: Phaser.Input.Keyboard.KeyCodes.ESC,
        });

        // Colisões e sobreposições
        this.physics.add.collider(this.grupoInimigos, this.grupoInimigos);
        this.physics.add.overlap(
            this.jogador,
            this.grupoColetaveis,
            (jogador, coletavel) => this.coletarItem(coletavel),
            null,
            this,
        );

        // Interface (HUD) da batalha
        this.criarInterfaceBatalha();

        // Inicia a primeira onda de robôs
        this.iniciarOnda(1);
    }

    // Fundo da arena com chão aleatório
    desenharArena() {
        const opcoesChao = ["chao_batalha_1", "chao_batalha_2", "chao_batalha_3"];
        const chaoEscolhido =
            opcoesChao[Math.floor(Math.random() * opcoesChao.length)];

        // Imagem de chão ocupando toda a arena da batalha (1152 x 720)
        const fundoChao = this.add.image(576, 360, chaoEscolhido);
        fundoChao.setDisplaySize(1152, 720);
        fundoChao.setDepth(0);

        // Bordas sutis com leve escurecimento para delimitar a arena de combate
        const bordas = this.add.graphics();
        bordas.setDepth(1);
        bordas.fillStyle(0x0e1710, 0.35);
        bordas.fillRect(0, 0, 1152, 40); // Borda superior
        bordas.fillRect(0, 680, 1152, 40); // Borda inferior
        bordas.fillRect(0, 0, 30, 720); // Borda esquerda
        bordas.fillRect(1122, 0, 30, 720); // Borda direita
    }

    // Animações do castor
    criarAnimacoesPersonagem() {
        // 1. Animações Parado (Idle - 4 frames de 64x64)
        if (!this.anims.exists("anim_castor_parado_sul")) {
            this.anims.create({
                key: "anim_castor_parado_sul",
                frames: this.anims.generateFrameNumbers("castor_parado_sul", {
                    start: 0,
                    end: 3,
                }),
                frameRate: 4,
                repeat: -1,
            });
        }

        if (!this.anims.exists("anim_castor_parado_norte")) {
            this.anims.create({
                key: "anim_castor_parado_norte",
                frames: this.anims.generateFrameNumbers("castor_parado_norte", {
                    start: 0,
                    end: 3,
                }),
                frameRate: 4,
                repeat: -1,
            });
        }

        // 2. Animações Correndo (Running - 8 frames cada)
        if (!this.anims.exists("anim_castor_correndo_norte")) {
            this.anims.create({
                key: "anim_castor_correndo_norte",
                frames: this.anims.generateFrameNumbers(
                    "castor_correndo_norte",
                    { start: 0, end: 7 },
                ),
                frameRate: 12,
                repeat: -1,
            });
        }

        if (!this.anims.exists("anim_castor_correndo_nordeste")) {
            this.anims.create({
                key: "anim_castor_correndo_nordeste",
                frames: this.anims.generateFrameNumbers(
                    "castor_correndo_nordeste",
                    { start: 0, end: 7 },
                ),
                frameRate: 12,
                repeat: -1,
            });
        }

        if (!this.anims.exists("anim_castor_correndo_leste")) {
            this.anims.create({
                key: "anim_castor_correndo_leste",
                frames: this.anims.generateFrameNumbers(
                    "castor_correndo_leste",
                    { start: 0, end: 7 },
                ),
                frameRate: 12,
                repeat: -1,
            });
        }

        if (!this.anims.exists("anim_castor_correndo_sudeste")) {
            this.anims.create({
                key: "anim_castor_correndo_sudeste",
                frames: this.anims.generateFrameNumbers(
                    "castor_correndo_sudeste",
                    { start: 0, end: 7 },
                ),
                frameRate: 12,
                repeat: -1,
            });
        }

        if (!this.anims.exists("anim_castor_correndo_sul")) {
            this.anims.create({
                key: "anim_castor_correndo_sul",
                frames: this.anims.generateFrameNumbers("castor_correndo_sul", {
                    start: 0,
                    end: 7,
                }),
                frameRate: 12,
                repeat: -1,
            });
        }

        // 3. Animações Atacando (Cross Punch - 6 frames úteis de 64x64)
        if (!this.anims.exists("anim_castor_atacando_norte")) {
            this.anims.create({
                key: "anim_castor_atacando_norte",
                frames: this.anims.generateFrameNumbers(
                    "castor_atacando_norte",
                    { start: 0, end: 5 },
                ),
                frameRate: 16,
                repeat: 0,
            });
        }

        if (!this.anims.exists("anim_castor_atacando_leste")) {
            this.anims.create({
                key: "anim_castor_atacando_leste",
                frames: this.anims.generateFrameNumbers(
                    "castor_atacando_leste",
                    { start: 0, end: 5 },
                ),
                frameRate: 16,
                repeat: 0,
            });
        }

        if (!this.anims.exists("anim_castor_atacando_sul")) {
            this.anims.create({
                key: "anim_castor_atacando_sul",
                frames: this.anims.generateFrameNumbers("castor_atacando_sul", {
                    start: 0,
                    end: 5,
                }),
                frameRate: 16,
                repeat: 0,
            });
        }

        // Animações do esquilo
        if (!this.anims.exists("anim_esquilo_parado_sul")) {
            this.anims.create({
                key: "anim_esquilo_parado_sul",
                frames: this.anims.generateFrameNumbers("esquilo_parado_sul", {
                    start: 0,
                    end: 3,
                }),
                frameRate: 4,
                repeat: -1,
            });
        }

        if (!this.anims.exists("anim_esquilo_parado_norte")) {
            this.anims.create({
                key: "anim_esquilo_parado_norte",
                frames: this.anims.generateFrameNumbers(
                    "esquilo_parado_norte",
                    {
                        start: 0,
                        end: 3,
                    },
                ),
                frameRate: 4,
                repeat: -1,
            });
        }

        // 2. Estados Correndo (Running - 8 frames cada)
        if (!this.anims.exists("anim_esquilo_correndo_norte")) {
            this.anims.create({
                key: "anim_esquilo_correndo_norte",
                frames: this.anims.generateFrameNumbers(
                    "esquilo_correndo_norte",
                    { start: 0, end: 7 },
                ),
                frameRate: 12,
                repeat: -1,
            });
        }

        if (!this.anims.exists("anim_esquilo_correndo_leste")) {
            this.anims.create({
                key: "anim_esquilo_correndo_leste",
                frames: this.anims.generateFrameNumbers(
                    "esquilo_correndo_leste",
                    { start: 0, end: 7 },
                ),
                frameRate: 12,
                repeat: -1,
            });
        }

        if (!this.anims.exists("anim_esquilo_correndo_sudeste")) {
            this.anims.create({
                key: "anim_esquilo_correndo_sudeste",
                frames: this.anims.generateFrameNumbers(
                    "esquilo_correndo_sudeste",
                    { start: 0, end: 7 },
                ),
                frameRate: 12,
                repeat: -1,
            });
        }

        if (!this.anims.exists("anim_esquilo_correndo_sul")) {
            this.anims.create({
                key: "anim_esquilo_correndo_sul",
                frames: this.anims.generateFrameNumbers(
                    "esquilo_correndo_sul",
                    { start: 0, end: 7 },
                ),
                frameRate: 12,
                repeat: -1,
            });
        }

        // 3. Estados Atacando (Attack - 4 frames cada)
        if (!this.anims.exists("anim_esquilo_atacando_norte")) {
            this.anims.create({
                key: "anim_esquilo_atacando_norte",
                frames: this.anims.generateFrameNumbers(
                    "esquilo_atacando_norte",
                    { start: 0, end: 3 },
                ),
                frameRate: 12,
                repeat: 0,
            });
        }

        if (!this.anims.exists("anim_esquilo_atacando_leste")) {
            this.anims.create({
                key: "anim_esquilo_atacando_leste",
                frames: this.anims.generateFrameNumbers(
                    "esquilo_atacando_leste",
                    { start: 0, end: 3 },
                ),
                frameRate: 12,
                repeat: 0,
            });
        }

        if (!this.anims.exists("anim_esquilo_atacando_sul")) {
            this.anims.create({
                key: "anim_esquilo_atacando_sul",
                frames: this.anims.generateFrameNumbers(
                    "esquilo_atacando_sul",
                    { start: 0, end: 3 },
                ),
                frameRate: 12,
                repeat: 0,
            });
        }

        // Animações do urso
        const criarAnimUrso = (chave, textura, frameFinal, fps, repeticoes = -1) => {
            if (!this.anims.exists(chave)) {
                this.anims.create({
                    key: chave,
                    frames: this.anims.generateFrameNumbers(textura, {
                        start: 0,
                        end: frameFinal,
                    }),
                    frameRate: fps,
                    repeat: repeticoes,
                });
            }
        };

        // 1. Estados Parado (Idle - 8 frames cada)
        criarAnimUrso("anim_urso_parado_norte", "urso_parado_norte", 7, 6, -1);
        criarAnimUrso("anim_urso_parado_sul", "urso_parado_sul", 7, 6, -1);

        // 2. Estados Correndo (Running - 8 frames cada)
        criarAnimUrso("anim_urso_correndo_norte", "urso_correndo_norte", 7, 10, -1);
        criarAnimUrso("anim_urso_correndo_nordeste", "urso_correndo_nordeste", 7, 10, -1);
        criarAnimUrso("anim_urso_correndo_leste", "urso_correndo_leste", 7, 10, -1);
        criarAnimUrso("anim_urso_correndo_sudeste", "urso_correndo_sudeste", 7, 10, -1);
        criarAnimUrso("anim_urso_correndo_sul", "urso_correndo_sul", 7, 10, -1);

        // 3. Estados Atacando (Attack - 8 frames cada)
        criarAnimUrso("anim_urso_atacando_norte", "urso_atacando_norte", 7, 10, 0);
        criarAnimUrso("anim_urso_atacando_leste", "urso_atacando_leste", 7, 10, 0);
        criarAnimUrso("anim_urso_atacando_sul", "urso_atacando_sul", 7, 10, 0);

        // Animações dos robôs
        const criarAnimRobo = (chave, textura, frameFinal, fps, repeticoes = -1) => {
            if (!this.anims.exists(chave)) {
                this.anims.create({
                    key: chave,
                    frames: this.anims.generateFrameNumbers(textura, {
                        start: 0,
                        end: frameFinal,
                    }),
                    frameRate: fps,
                    repeat: repeticoes,
                });
            }
        };

        // 1. Robô Básico
        criarAnimRobo("anim_robo_basico_parado_sul", "robo_basico_parado_sul", 7, 6, -1);
        criarAnimRobo("anim_robo_basico_parado_norte", "robo_basico_parado_norte", 7, 6, -1);
        criarAnimRobo("anim_robo_basico_correndo_leste", "robo_basico_correndo_leste", 7, 12, -1);
        criarAnimRobo("anim_robo_basico_correndo_nordeste", "robo_basico_correndo_nordeste", 7, 12, -1);
        criarAnimRobo("anim_robo_basico_correndo_norte", "robo_basico_correndo_norte", 7, 12, -1);
        criarAnimRobo("anim_robo_basico_correndo_sudoeste", "robo_basico_correndo_sudoeste", 7, 12, -1);
        criarAnimRobo("anim_robo_basico_correndo_sul", "robo_basico_correndo_sul", 7, 12, -1);
        criarAnimRobo("anim_robo_basico_atacando_leste", "robo_basico_atacando_leste", 7, 12, 0);
        criarAnimRobo("anim_robo_basico_atacando_norte", "robo_basico_atacando_norte", 7, 12, 0);
        criarAnimRobo("anim_robo_basico_atacando_sul", "robo_basico_atacando_sul", 7, 12, 0);

        // 2. Robô Pesado
        criarAnimRobo("anim_robo_pesado_parado_norte", "robo_pesado_parado_norte", 7, 6, -1);
        criarAnimRobo("anim_robo_pesado_parado_sul", "robo_pesado_parado_sul", 7, 6, -1);
        criarAnimRobo("anim_robo_pesado_correndo_leste", "robo_pesado_correndo_leste", 7, 10, -1);
        criarAnimRobo("anim_robo_pesado_correndo_nordeste", "robo_pesado_correndo_nordeste", 7, 10, -1);
        criarAnimRobo("anim_robo_pesado_correndo_norte", "robo_pesado_correndo_norte", 7, 10, -1);
        criarAnimRobo("anim_robo_pesado_correndo_sudeste", "robo_pesado_correndo_sudeste", 7, 10, -1);
        criarAnimRobo("anim_robo_pesado_correndo_sul", "robo_pesado_correndo_sul", 7, 10, -1);
        criarAnimRobo("anim_robo_pesado_atacando_leste", "robo_pesado_atacando_leste", 7, 10, 0);
        criarAnimRobo("anim_robo_pesado_atacando_norte", "robo_pesado_atacando_norte", 7, 10, 0);
        criarAnimRobo("anim_robo_pesado_atacando_sul", "robo_pesado_atacando_sul", 7, 10, 0);

        // 3. Robô Protótipo
        criarAnimRobo("anim_robo_prototipo_parado_leste", "robo_prototipo_parado_leste", 7, 6, -1);
        criarAnimRobo("anim_robo_prototipo_parado_norte", "robo_prototipo_parado_norte", 7, 6, -1);
        criarAnimRobo("anim_robo_prototipo_parado_oeste", "robo_prototipo_parado_oeste", 7, 6, -1);
        criarAnimRobo("anim_robo_prototipo_parado_sul", "robo_prototipo_parado_sul", 7, 6, -1);
        criarAnimRobo("anim_robo_prototipo_correndo_leste", "robo_prototipo_correndo_leste", 7, 12, -1);
        criarAnimRobo("anim_robo_prototipo_correndo_nordeste", "robo_prototipo_correndo_nordeste", 7, 12, -1);
        criarAnimRobo("anim_robo_prototipo_correndo_norte", "robo_prototipo_correndo_norte", 7, 12, -1);
        criarAnimRobo("anim_robo_prototipo_correndo_oeste", "robo_prototipo_correndo_oeste", 7, 12, -1);
        criarAnimRobo("anim_robo_prototipo_correndo_sul", "robo_prototipo_correndo_sul", 7, 12, -1);
        criarAnimRobo("anim_robo_prototipo_atacando_leste", "robo_prototipo_atacando_leste", 7, 12, 0);
        criarAnimRobo("anim_robo_prototipo_atacando_norte", "robo_prototipo_atacando_norte", 7, 12, 0);
        criarAnimRobo("anim_robo_prototipo_atacando_sul", "robo_prototipo_atacando_sul", 7, 12, 0);

        // 4. Robô Rápido
        criarAnimRobo("anim_robo_rapido_parado_norte", "robo_rapido_parado_norte", 3, 6, -1);
        criarAnimRobo("anim_robo_rapido_parado_sul", "robo_rapido_parado_sul", 3, 6, -1);
        criarAnimRobo("anim_robo_rapido_correndo_leste", "robo_rapido_correndo_leste", 7, 14, -1);
        criarAnimRobo("anim_robo_rapido_correndo_nordeste", "robo_rapido_correndo_nordeste", 7, 14, -1);
        criarAnimRobo("anim_robo_rapido_correndo_norte", "robo_rapido_correndo_norte", 7, 14, -1);
        criarAnimRobo("anim_robo_rapido_correndo_sudeste", "robo_rapido_correndo_sudeste", 7, 14, -1);
        criarAnimRobo("anim_robo_rapido_correndo_sul", "robo_rapido_correndo_sul", 7, 14, -1);
        criarAnimRobo("anim_robo_rapido_atacando_leste", "robo_rapido_atacando_leste", 15, 16, 0);
        criarAnimRobo("anim_robo_rapido_atacando_norte", "robo_rapido_atacando_norte", 15, 16, 0);
        criarAnimRobo("anim_robo_rapido_atacando_sul", "robo_rapido_atacando_sul", 15, 16, 0);
    }

    // Cria o jogador
    criarJogador() {
        this.jogador = this.physics.add.sprite(576, 440, "castor_parado_sul");
        this.jogador.setScale(ESCALA_PERSONAGENS);
        this.jogador.body.setCollideWorldBounds(true);
        this.jogador.body.setSize(34, 40);
        this.jogador.body.setOffset(15, 20);
        this.jogador.setDepth(10);
        this.jogador.raio = Math.round(20 * ESCALA_PERSONAGENS);

        // Atributos do protagonista
        this.jogador.vida = 120;
        this.jogador.vidaMaxima = 120;
        this.jogador.velocidade = 175;
        this.jogador.direcaoOlhar = "sul"; // sul, norte, leste, oeste, nordeste, sudeste, noroeste, sudoeste
        this.jogador.estaAtacando = false;
        this.jogador.estaEsquivando = false;
        this.jogador.invulneravel = false;
        this.jogador.recargaAtaqueAte = 0;
        this.jogador.cooldownEsquivaAte = 0;

        // Inicia na animação de repouso
        this.jogador.anims.play("anim_castor_parado_sul", true);
    }

    // Spawna aliados na arena
    criarAliados() {
        if (!this.regiao || !this.regiao.tropas) return;

        const tropas = this.regiao.tropas;
        const posicoesIniciais = [
            { x: 500, y: 410 },
            { x: 652, y: 410 },
            { x: 440, y: 470 },
            { x: 712, y: 470 },
            { x: 576, y: 530 },
        ];

        let indicePosicao = 0;

        // Cria até 5 aliados visuais representativos
        for (const [tipoChave, quantidade] of Object.entries(tropas)) {
            if (quantidade <= 0) continue;
            const limiteVisual = Math.min(2, Math.ceil(quantidade / 3));

            for (
                let i = 0;
                i < limiteVisual && indicePosicao < posicoesIniciais.length;
                i++
            ) {
                const dadosTipo = TIPOS_TROPA[tipoChave];
                const pos = posicoesIniciais[indicePosicao++];
                this.criarAliado(tipoChave, dadosTipo, pos.x, pos.y);
            }
        }
    }

    criarAliado(tipoChave, dadosTipo, x, y) {
        let aliado;

        if (tipoChave === "esquilos") {
            // Sprite animado do esquilo
            aliado = this.physics.add.sprite(x, y, "esquilo_parado_sul");
            aliado.setScale(ESCALA_PERSONAGENS);
            aliado.body.setCollideWorldBounds(true);
            aliado.body.setSize(24, 28);
            aliado.body.setOffset(30, 28);
            aliado.setDepth(8);
            aliado.direcaoOlhar = "sul";
            aliado.estaAtacando = false;
            aliado.raio = Math.round(16 * ESCALA_PERSONAGENS);
            aliado.anims.play("anim_esquilo_parado_sul", true);
        } else if (tipoChave === "castores") {
            // Sprite animado do castor combatente
            aliado = this.physics.add.sprite(x, y, "castor_parado_sul");
            aliado.setScale(ESCALA_PERSONAGENS);
            aliado.body.setCollideWorldBounds(true);
            aliado.body.setSize(30, 36);
            aliado.body.setOffset(17, 20);
            aliado.setDepth(8);
            aliado.direcaoOlhar = "sul";
            aliado.estaAtacando = false;
            aliado.raio = Math.round(18 * ESCALA_PERSONAGENS);
            aliado.anims.play("anim_castor_parado_sul", true);
        } else if (tipoChave === "ursos") {
            // Sprite animado do urso guerreiro
            const escalaUrso = obterEscalaEntidade(tipoChave);
            aliado = this.physics.add.sprite(x, y, "urso_parado_sul");
            aliado.setScale(escalaUrso);
            aliado.body.setCollideWorldBounds(true);
            aliado.body.setSize(40, 42);
            this.ajustarOffsetColisaoEntidade(aliado);
            aliado.setDepth(8);
            aliado.direcaoOlhar = "sul";
            aliado.estaAtacando = false;
            aliado.raio = Math.round(28 * escalaUrso);
            aliado.anims.play("anim_urso_parado_sul", true);
        } else {
            // Tropas sem spritesheet dedicado (como ursos) usam representação geométrica
            const raioTropa = Math.round(dadosTipo.raio * ESCALA_PERSONAGENS);
            aliado = this.physics.add.sprite(x, y, null);
            aliado.body.setCollideWorldBounds(true);
            aliado.body.setSize(raioTropa * 2, raioTropa * 2);
            aliado.setDepth(8);
            aliado.raio = raioTropa;

            const grafico = this.add.graphics();
            grafico.fillStyle(dadosTipo.cor, 1);
            grafico.fillCircle(0, 0, raioTropa);
            grafico.lineStyle(2, 0xebf2e4, 0.8);
            grafico.strokeCircle(0, 0, raioTropa);
            aliado.grafico = grafico;
        }

        // Barra de vida do aliado (fundo preto, barra azul acima da cabeça)
        const barraVida = this.add.graphics();

        aliado.barraVida = barraVida;
        aliado.tipoChave = tipoChave;
        aliado.tipo = dadosTipo;
        aliado.vida = dadosTipo.vidaBatalha;
        aliado.vidaMaxima = dadosTipo.vidaBatalha;
        aliado.proximoAtaqueAte = 0;
        aliado.tempoStunAte = 0;

        this.grupoAliados.add(aliado);
        this.atualizarBarraVidaEntidade(aliado, 0x3d8eff);
    }

    // Controle de ondas de robôs
    iniciarOnda(numero) {
        this.ondaAtual = numero;
        this.atualizarTextoOnda();

        // Banner anunciando a onda
        const banner = this.add
            .text(576, 260, `ONDA ${numero} / ${this.totalOndas}`, {
                fontSize: "36px",
                fontStyle: "bold",
                color: "#ffe596",
                backgroundColor: "#0c150fee",
                padding: { x: 20, y: 10 },
            })
            .setOrigin(0.5)
            .setDepth(50);

        this.tweens.add({
            targets: banner,
            alpha: 0,
            scaleX: 1.1,
            scaleY: 1.1,
            delay: 1100,
            duration: 400,
            onComplete: () => banner.destroy(),
        });

        // Fila de robôs a serem criados na onda (escala progressiva por dia: 20 no dia 1, +5 a cada dia)
        const dia = estadoDoJogo.dia;
        const totalRobosBatalha = 20 + Math.max(0, dia - 1) * 5;
        const qtdOnda1 = Math.round(totalRobosBatalha * 0.25);
        const qtdOnda2 = Math.round(totalRobosBatalha * 0.35);
        const qtdOnda3 = totalRobosBatalha - qtdOnda1 - qtdOnda2;

        const fila = [];

        if (numero === 1) {
            // Onda 1 (25% do total): Dia 1 apenas básicos; Dia 2+ introduz rápidos esporádicos
            const total = qtdOnda1;
            for (let i = 0; i < total; i++) {
                if (dia >= 2 && i % 4 === 0) {
                    fila.push("rapido");
                } else {
                    fila.push("basico");
                }
            }
        } else if (numero === 2) {
            // Onda 2 (35% do total): Mistura de básicos e rápidos; Dia 2+ adiciona 1 pesado
            const total = qtdOnda2;
            const temPesado = dia >= 2;
            for (let i = 0; i < total; i++) {
                if (temPesado && i === total - 1) {
                    fila.push("pesado");
                } else if (i % 3 === 0) {
                    fila.push("rapido");
                } else {
                    fila.push("basico");
                }
            }
        } else {
            // Onda 3 (restante do total): Clímax da batalha
            const total = qtdOnda3;
            if (dia === 1) {
                // Dia 1: básicos, rápidos e exatamente 1 robô pesado como chefe da batalha (sem protótipos)
                for (let i = 0; i < total - 1; i++) {
                    fila.push(i % 2 === 0 ? "rapido" : "basico");
                }
                fila.push("pesado");
            } else if (dia <= 3) {
                // Dias 2 e 3: básicos, rápidos e 2 robôs pesados
                for (let i = 0; i < total - 2; i++) {
                    fila.push(i % 2 === 0 ? "rapido" : "basico");
                }
                fila.push("pesado");
                fila.push("pesado");
            } else {
                // Dia 4+: introduz protótipo de elite e robôs pesados
                for (let i = 0; i < total - 3; i++) {
                    fila.push(i % 2 === 0 ? "rapido" : "basico");
                }
                fila.push("pesado");
                fila.push("pesado");
                fila.push("prototipo");
            }
        }

        Phaser.Utils.Array.Shuffle(fila);
        this.aguardandoProximaOnda = false;
        this.robosParaGerar = fila;
        this.totalRobosOnda = fila.length;
    }

    gerarProximoRobo() {
        if (this.robosParaGerar.length === 0) return;

        const tipoChave = this.robosParaGerar.shift();
        const dadosTipo = TIPOS_ROBO[tipoChave];

        if (!dadosTipo) return;

        // Ponto de spawn nas bordas da arena
        const borda = Phaser.Math.Between(0, 3);
        let x, y;

        if (borda === 0) {
            // Topo
            x = Phaser.Math.Between(80, 1072);
            y = 70;
        } else if (borda === 1) {
            // Base
            x = Phaser.Math.Between(80, 1072);
            y = 650;
        } else if (borda === 2) {
            // Esquerda
            x = 50;
            y = Phaser.Math.Between(90, 630);
        } else {
            // Direita
            x = 1100;
            y = Phaser.Math.Between(90, 630);
        }

        this.criarRobo(tipoChave, dadosTipo, x, y);
        this.atualizarContadoresHUD();
    }

    criarRobo(tipoChave, dadosTipo, x, y) {
        if (!dadosTipo) return;

        // Cria o sprite físico com a textura do robô
        const escalaRobo = obterEscalaEntidade(tipoChave);
        const texturaInicial = `robo_${tipoChave}_parado_sul`;
        const robo = this.physics.add.sprite(x, y, texturaInicial);
        robo.setScale(escalaRobo);
        robo.body.setCollideWorldBounds(true);

        // Dimensões do corpo físico e raio para posicionar a barra de vida
        let bodyW = 36;
        let bodyH = 36;
        let raio = 24;

        if (tipoChave === "pesado") {
            bodyW = 44;
            bodyH = 44;
            raio = 30;
        } else if (tipoChave === "prototipo") {
            bodyW = 46;
            bodyH = 46;
            raio = 32;
        } else if (tipoChave === "rapido") {
            bodyW = 34;
            bodyH = 34;
            raio = 22;
        }

        robo.body.setSize(bodyW, bodyH);
        robo.setDepth(7);

        // Centraliza o offset do corpo de colisão no frame do sprite
        this.ajustarOffsetColisaoRobo(robo);

        const barraVida = this.add.graphics();

        robo.barraVida = barraVida;
        robo.tipoChave = tipoChave;
        robo.tipo = dadosTipo;
        robo.raio = Math.round(raio * escalaRobo);
        robo.vida = dadosTipo.vida;
        robo.vidaMaxima = dadosTipo.vida;
        robo.proximoAtaqueAte = 0;
        robo.tempoStunAte = 0;
        robo.estaAtacando = false;
        robo.direcaoOlhar = "sul";

        // Inicia na animação de repouso
        this.tocarAnimacaoParadoRobo(robo);

        this.grupoInimigos.add(robo);
        this.atualizarBarraVidaEntidade(robo, 0xe84141);
    }

    // Drop de núcleo tecnológico (10% de chance)
    verificarDropDeNucleo(x, y) {
        // Exatamente 10% de chance de derrubar um núcleo
        const chance = Phaser.Math.Between(1, 100);
        if (chance > 10) return;

        if (this.textures && this.textures.exists("icone_nucleo")) {
            // Cria o sprite físico utilizando a textura real do núcleo
            const coletavel = this.physics.add.sprite(x, y, "icone_nucleo");
            coletavel.setDisplaySize(28, 28);
            coletavel.body.setSize(28, 28);
            coletavel.setDepth(6);

            // Salto físico visual ao sair do inimigo destruído
            this.tweens.add({
                targets: coletavel,
                y: y - 24,
                duration: 180,
                yoyo: true,
                ease: "Quad.easeOut",
            });

            this.grupoColetaveis.add(coletavel);
        } else {
            // Fallback para o placeholder gráfico caso o asset não esteja carregado
            const coletavel = this.physics.add.sprite(x, y, null);
            coletavel.body.setSize(22, 22);
            coletavel.setDepth(6);

            const grafico = this.add.graphics();
            grafico.fillStyle(0x9b42f5, 1);
            grafico.fillRect(-10, -10, 20, 20);
            grafico.lineStyle(2, 0xffd966, 1);
            grafico.strokeRect(-10, -10, 20, 20);

            const textoN = this.add
                .text(x, y, "N", {
                    fontSize: "12px",
                    fontStyle: "bold",
                    color: "#ffffff",
                })
                .setOrigin(0.5)
                .setDepth(7);

            coletavel.grafico = grafico;
            coletavel.textoN = textoN;

            this.tweens.add({
                targets: [coletavel, grafico, textoN],
                y: y - 24,
                duration: 180,
                yoyo: true,
                ease: "Quad.easeOut",
            });

            this.grupoColetaveis.add(coletavel);
        }
    }

    coletarItem(coletavel) {
        if (!coletavel.active) return;

        // Atualiza os recursos e estatísticas globais
        estadoDoJogo.recursos.nucleos += 1;
        estadoDoJogo.estatisticas.nucleosColetados += 1;

        coletavel.grafico?.destroy();
        coletavel.textoN?.destroy();
        coletavel.destroy();

        this.mostrarNotificacaoNucleo();
    }

    mostrarNotificacaoNucleo() {
        const notificacao = this.add
            .text(1120, 680, "Núcleo tecnológico coletado!", {
                fontSize: "15px",
                fontStyle: "bold",
                color: "#f6e4ff",
                backgroundColor: "#6c22a6ee",
                padding: { x: 12, y: 7 },
            })
            .setOrigin(1, 1)
            .setDepth(90);

        this.tweens.add({
            targets: notificacao,
            alpha: 0,
            y: 650,
            delay: 1300,
            duration: 400,
            onComplete: () => notificacao.destroy(),
        });
    }

    // Loop principal de atualização
    update(time, delta) {
        // Verifica tecla de pausa
        if (
            Phaser.Input.Keyboard.JustDown(this.teclas.esc) &&
            time > this.bloquearEscAte &&
            !this.batalhaFinalizada
        ) {
            this.pausarJogo();
            return;
        }

        if (this.batalhaFinalizada) return;

        // Spawna robôs a cada 1,5 segundos
        if (this.robosParaGerar.length > 0) {
            this.temporizadorSpawn += delta;
            if (this.temporizadorSpawn >= 1500) {
                this.temporizadorSpawn = 0;
                this.gerarProximoRobo();
            }
        }

        this.processarJogador(time);
        this.processarRobos(time);
        this.processarAliados(time);
        this.atualizarElementosVisuais();
        this.verificarProgressoBatalha(time);
    }

    processarJogador(time) {
        if (!this.jogador || this.jogador.vida <= 0) return;

        // Processa esquiva (Espaço)
        if (
            Phaser.Input.Keyboard.JustDown(this.teclas.espaco) &&
            !this.jogador.estaEsquivando &&
            !this.jogador.estaAtacando &&
            time > this.jogador.cooldownEsquivaAte
        ) {
            this.executarEsquiva(time);
            return;
        }

        // Se estiver no meio de um ataque ou esquiva, não aceita novo movimento
        if (this.jogador.estaAtacando || this.jogador.estaEsquivando) {
            return;
        }

        let dx = 0;
        let dy = 0;

        if (this.teclas.esquerdaA.isDown || this.teclas.esquerdaSeta.isDown)
            dx -= 1;
        if (this.teclas.direitaD.isDown || this.teclas.direitaSeta.isDown)
            dx += 1;
        if (this.teclas.cimaW.isDown || this.teclas.cimaSeta.isDown) dy -= 1;
        if (this.teclas.baixoS.isDown || this.teclas.baixoSeta.isDown) dy += 1;

        const emMovimento = dx !== 0 || dy !== 0;

        if (emMovimento) {
            // Normalização do vetor de velocidade
            const vetor = new Phaser.Math.Vector2(dx, dy)
                .normalize()
                .scale(this.jogador.velocidade);
            this.jogador.body.setVelocity(vetor.x, vetor.y);

            // Determina a direção de 8 eixos
            this.atualizarDirecaoJogador(dx, dy);

            // Toca a animação correspondente
            this.tocarAnimacaoCorrida();
        } else {
            this.jogador.body.setVelocity(0, 0);
            this.tocarAnimacaoParado();
        }

        // Processa ataques (J = leve, K = pesado)
        if (time > this.jogador.recargaAtaqueAte) {
            if (Phaser.Input.Keyboard.JustDown(this.teclas.ataqueLeve)) {
                this.executarAtaque(time, false);
            } else if (
                Phaser.Input.Keyboard.JustDown(this.teclas.ataquePesado)
            ) {
                this.executarAtaque(time, true);
            }
        }
    }

    atualizarDirecaoJogador(dx, dy) {
        if (dx > 0 && dy < 0) this.jogador.direcaoOlhar = "nordeste";
        else if (dx > 0 && dy > 0) this.jogador.direcaoOlhar = "sudeste";
        else if (dx < 0 && dy < 0) this.jogador.direcaoOlhar = "noroeste";
        else if (dx < 0 && dy > 0) this.jogador.direcaoOlhar = "sudoeste";
        else if (dx > 0) this.jogador.direcaoOlhar = "leste";
        else if (dx < 0) this.jogador.direcaoOlhar = "oeste";
        else if (dy < 0) this.jogador.direcaoOlhar = "norte";
        else if (dy > 0) this.jogador.direcaoOlhar = "sul";
    }

    tocarAnimacaoCorrida() {
        const dir = this.jogador.direcaoOlhar;

        if (dir === "oeste") {
            this.jogador.setFlipX(true);
            this.jogador.anims.play("anim_castor_correndo_leste", true);
        } else if (dir === "noroeste") {
            this.jogador.setFlipX(true);
            this.jogador.anims.play("anim_castor_correndo_nordeste", true);
        } else if (dir === "sudoeste") {
            this.jogador.setFlipX(true);
            this.jogador.anims.play("anim_castor_correndo_sudeste", true);
        } else if (dir === "leste") {
            this.jogador.setFlipX(false);
            this.jogador.anims.play("anim_castor_correndo_leste", true);
        } else if (dir === "nordeste") {
            this.jogador.setFlipX(false);
            this.jogador.anims.play("anim_castor_correndo_nordeste", true);
        } else if (dir === "sudeste") {
            this.jogador.setFlipX(false);
            this.jogador.anims.play("anim_castor_correndo_sudeste", true);
        } else if (dir === "norte") {
            this.jogador.setFlipX(false);
            this.jogador.anims.play("anim_castor_correndo_norte", true);
        } else if (dir === "sul") {
            this.jogador.setFlipX(false);
            this.jogador.anims.play("anim_castor_correndo_sul", true);
        }
    }

    tocarAnimacaoParado() {
        const dir = this.jogador.direcaoOlhar;

        if (dir === "norte" || dir === "nordeste" || dir === "noroeste") {
            this.jogador.anims.play("anim_castor_parado_norte", true);
        } else {
            this.jogador.anims.play("anim_castor_parado_sul", true);
        }
    }

    executarEsquiva(time) {
        this.jogador.estaEsquivando = true;
        this.jogador.invulneravel = true;
        this.jogador.setAlpha(0.6);
        this.jogador.cooldownEsquivaAte = time + 650;

        // Impulso na direção atual de movimento ou olhar
        const direcoes = {
            norte: { x: 0, y: -1 },
            sul: { x: 0, y: 1 },
            leste: { x: 1, y: 0 },
            oeste: { x: -1, y: 0 },
            nordeste: { x: 0.7, y: -0.7 },
            noroeste: { x: -0.7, y: -0.7 },
            sudeste: { x: 0.7, y: 0.7 },
            sudoeste: { x: -0.7, y: 0.7 },
        };

        const dirVetor = direcoes[this.jogador.direcaoOlhar] || direcoes.sul;
        this.jogador.body.setVelocity(dirVetor.x * 320, dirVetor.y * 320);

        this.time.delayedCall(280, () => {
            if (!this.jogador) return;
            this.jogador.estaEsquivando = false;
            this.jogador.invulneravel = false;
            this.jogador.setAlpha(1);
        });
    }

    executarAtaque(time, ehPesado) {
        const arma = ARMAS[estadoDoJogo.armaEquipada] || ARMAS.clava;
        this.jogador.estaAtacando = true;
        this.jogador.body.setVelocity(0, 0);

        const tempoRecarga = ehPesado
            ? arma.tempoRecargaPesada
            : arma.tempoRecarga;
        this.jogador.recargaAtaqueAte = time + tempoRecarga;

        const dir = this.jogador.direcaoOlhar;

        // Define animação de ataque
        if (dir === "norte" || dir === "nordeste" || dir === "noroeste") {
            this.jogador.setFlipX(dir === "noroeste");
            this.jogador.anims.play("anim_castor_atacando_norte", true);
        } else if (dir === "sul" || dir === "sudeste" || dir === "sudoeste") {
            this.jogador.setFlipX(dir === "sudoeste");
            this.jogador.anims.play("anim_castor_atacando_sul", true);
        } else {
            this.jogador.setFlipX(dir === "oeste");
            this.jogador.anims.play("anim_castor_atacando_leste", true);
        }

        // Calcula acertos nos inimigos
        const danoBase = ehPesado ? arma.danoPesado : arma.dano;
        const alcance = Math.round(
            (arma.alcance + (ehPesado ? 15 : 0)) * ESCALA_PERSONAGENS,
        );
        const empurrao = arma.empurrao * (ehPesado ? 1.4 : 1);

        this.time.delayedCall(120, () => {
            if (!this.jogador || this.jogador.vida <= 0) return;
            this.aplicarDanoEmArea(danoBase, alcance, empurrao);
        });

        this.jogador.once("animationcomplete", () => {
            if (!this.jogador) return;
            this.jogador.estaAtacando = false;
            this.tocarAnimacaoParado();
        });
    }

    aplicarDanoEmArea(danoBase, alcance, empurrao) {
        const posJogador = new Phaser.Math.Vector2(
            this.jogador.x,
            this.jogador.y,
        );
        const inimigos = this.grupoInimigos.getChildren();

        inimigos.forEach((robo) => {
            if (!robo.active || robo.vida <= 0) return;

            const dist = Phaser.Math.Distance.Between(
                posJogador.x,
                posJogador.y,
                robo.x,
                robo.y,
            );
            if (dist <= alcance) {
                // Dano com leve variação
                const danoFinal = danoBase + Phaser.Math.Between(-2, 4);
                robo.vida -= danoFinal;

                // Efeito visual de empurrão (knockback) e atordoamento
                const angulo = Phaser.Math.Angle.Between(
                    posJogador.x,
                    posJogador.y,
                    robo.x,
                    robo.y,
                );
                robo.body.setVelocity(
                    Math.cos(angulo) * empurrao,
                    Math.sin(angulo) * empurrao,
                );
                robo.tempoStunAte = this.time.now + 260;
                robo.estaAtacando = false;

                // Flash visual de dano
                this.tweens.add({
                    targets: robo,
                    alpha: 0.3,
                    yoyo: true,
                    duration: 70,
                });

                this.atualizarBarraVidaEntidade(robo, 0xe84141);

                if (robo.vida <= 0) {
                    this.derrotarRobo(robo);
                }
            }
        });
    }

    derrotarRobo(robo) {
        estadoDoJogo.estatisticas.robosDestruidos++;
        this.verificarDropDeNucleo(robo.x, robo.y);

        robo.grafico?.destroy();
        robo.barraVida?.destroy();
        robo.destroy();

        this.atualizarContadoresHUD();
    }

    // IA dos robôs: persegue e ataca o alvo mais próximo
    processarRobos(time) {
        const robos = this.grupoInimigos.getChildren();

        robos.forEach((robo) => {
            if (!robo.active || robo.vida <= 0) return;

            // Se estiver atordoado, não executa IA no momento
            if (time < robo.tempoStunAte) return;

            // Se estiver executando um ataque, aguarda a animação terminar
            if (robo.estaAtacando) return;

            // Encontra o alvo mais próximo
            const alvo = this.encontrarAlvoMaisProximo(robo);
            if (!alvo) {
                robo.body.setVelocity(0, 0);
                this.tocarAnimacaoParadoRobo(robo);
                return;
            }

            const dist = Phaser.Math.Distance.Between(
                robo.x,
                robo.y,
                alvo.x,
                alvo.y,
            );

            const alcanceAtaque = Math.round(
                robo.tipo.alcanceAtaque * ESCALA_PERSONAGENS,
            );
            if (dist <= alcanceAtaque) {
                robo.body.setVelocity(0, 0);

                // Olha na direção do alvo
                const dx = alvo.x - robo.x;
                const dy = alvo.y - robo.y;
                this.atualizarDirecaoEntidade(robo, dx, dy);

                if (time > robo.proximoAtaqueAte) {
                    robo.proximoAtaqueAte =
                        time +
                        Phaser.Math.Between(
                            robo.tipo.recargaMinima,
                            robo.tipo.recargaMaxima,
                        );
                    this.executarAtaqueRobo(robo, alvo);
                } else {
                    this.tocarAnimacaoParadoRobo(robo);
                }
            } else {
                // Movimenta-se em direção ao alvo
                const angulo = Phaser.Math.Angle.Between(
                    robo.x,
                    robo.y,
                    alvo.x,
                    alvo.y,
                );
                const vx = Math.cos(angulo) * robo.tipo.velocidade;
                const vy = Math.sin(angulo) * robo.tipo.velocidade;
                robo.body.setVelocity(vx, vy);

                this.atualizarDirecaoEntidade(robo, vx, vy);
                this.tocarAnimacaoCorridaRobo(robo);
            }
        });
    }

    encontrarAlvoMaisProximo(origem) {
        let menorDistancia = Infinity;
        let alvoEscolhido = null;

        // Avalia o jogador
        if (this.jogador && this.jogador.vida > 0) {
            const distJogador = Phaser.Math.Distance.Between(
                origem.x,
                origem.y,
                this.jogador.x,
                this.jogador.y,
            );
            menorDistancia = distJogador;
            alvoEscolhido = this.jogador;
        }

        // Avalia os aliados
        const aliados = this.grupoAliados.getChildren();
        aliados.forEach((aliado) => {
            if (!aliado.active || aliado.vida <= 0) return;
            const dist = Phaser.Math.Distance.Between(
                origem.x,
                origem.y,
                aliado.x,
                aliado.y,
            );
            if (dist < menorDistancia) {
                menorDistancia = dist;
                alvoEscolhido = aliado;
            }
        });

        return alvoEscolhido;
    }

    executarAtaqueRobo(robo, alvo) {
        if (!robo.active || robo.vida <= 0) return;

        robo.estaAtacando = true;
        robo.body.setVelocity(0, 0);

        // Olha na direção do alvo
        const dx = alvo.x - robo.x;
        const dy = alvo.y - robo.y;
        this.atualizarDirecaoEntidade(robo, dx, dy);
        this.tocarAnimacaoAtaqueRobo(robo);

        // Dispara o dano em momento sincronizado com a animação do golpe
        this.time.delayedCall(160, () => {
            if (!robo.active || robo.vida <= 0 || !alvo.active || alvo.vida <= 0) return;
            if (alvo.invulneravel) return;

            alvo.vida -= robo.tipo.dano;

            // Flash de dano
            this.tweens.add({
                targets: alvo,
                alpha: 0.4,
                yoyo: true,
                duration: 80,
            });

            if (alvo === this.jogador) {
                this.atualizarHUDJogador();
                if (this.jogador.vida <= 0) {
                    this.derrotarJogador();
                }
            } else {
                this.atualizarBarraVidaEntidade(alvo, 0x3d8eff);
                if (alvo.vida <= 0) {
                    this.derrotarAliado(alvo);
                }
            }
        });

        // Ao terminar a animação de ataque, volta ao estado normal
        robo.once("animationcomplete", () => {
            if (!robo.active) return;
            robo.estaAtacando = false;
            this.tocarAnimacaoParadoRobo(robo);
        });
    }

    derrotarAliado(aliado) {
        if (!this.baixasDoCombate) {
            this.baixasDoCombate = { castores: 0, esquilos: 0, ursos: 0 };
        }
        if (
            aliado.tipoChave &&
            this.baixasDoCombate[aliado.tipoChave] !== undefined
        ) {
            this.baixasDoCombate[aliado.tipoChave]++;
        }

        // Registra baixa oficial nas tropas reais da região
        estadoDoJogo.registrarBaixaAliada(this.idRegiao, aliado.tipoChave);

        aliado.grafico?.destroy();
        aliado.barraVida?.destroy();
        aliado.destroy();

        this.atualizarContadoresHUD();
    }

    // IA dos aliados: persegue e ataca robôs
    processarAliados(time) {
        const aliados = this.grupoAliados.getChildren();

        aliados.forEach((aliado) => {
            if (!aliado.active || aliado.vida <= 0) return;
            if (time < aliado.tempoStunAte) return;

            const robos = this.grupoInimigos
                .getChildren()
                .filter((r) => r.active && r.vida > 0);
            if (robos.length === 0) {
                aliado.body.setVelocity(0, 0);
                this.atualizarAnimacaoAliado(aliado, false);
                return;
            }

            // Encontra o robô mais próximo
            let roboMaisProximo = null;
            let menorDist = Infinity;

            robos.forEach((r) => {
                const dist = Phaser.Math.Distance.Between(
                    aliado.x,
                    aliado.y,
                    r.x,
                    r.y,
                );
                if (dist < menorDist) {
                    menorDist = dist;
                    roboMaisProximo = r;
                }
            });

            if (!roboMaisProximo) return;

            const alcanceAliado = Math.round(42 * ESCALA_PERSONAGENS);
            if (menorDist <= alcanceAliado) {
                aliado.body.setVelocity(0, 0);

                // Olha na direção do robô alvo
                const dx = roboMaisProximo.x - aliado.x;
                const dy = roboMaisProximo.y - aliado.y;
                this.atualizarDirecaoEntidade(aliado, dx, dy);

                if (time > aliado.proximoAtaqueAte) {
                    aliado.proximoAtaqueAte = time + aliado.tipo.recargaAtaque;
                    roboMaisProximo.vida -= aliado.tipo.danoBatalha;
                    this.atualizarBarraVidaEntidade(roboMaisProximo, 0xe84141);

                    this.tocarAtaqueAliado(aliado);

                    if (roboMaisProximo.vida <= 0) {
                        this.derrotarRobo(roboMaisProximo);
                    }
                } else if (!aliado.estaAtacando) {
                    this.atualizarAnimacaoAliado(aliado, false);
                }
            } else {
                const angulo = Phaser.Math.Angle.Between(
                    aliado.x,
                    aliado.y,
                    roboMaisProximo.x,
                    roboMaisProximo.y,
                );
                const vx = Math.cos(angulo) * aliado.tipo.velocidadeBatalha;
                const vy = Math.sin(angulo) * aliado.tipo.velocidadeBatalha;
                aliado.body.setVelocity(vx, vy);

                this.atualizarDirecaoEntidade(aliado, vx, vy);
                this.atualizarAnimacaoAliado(aliado, true);
            }
        });
    }

    // Direção em 8 eixos
    atualizarDirecaoEntidade(entidade, vx, vy) {
        if (vx === 0 && vy === 0) return;

        const angulo = Math.atan2(vy, vx);
        const graus = Phaser.Math.RadToDeg(angulo);

        if (graus >= -22.5 && graus < 22.5) {
            entidade.direcaoOlhar = "leste";
        } else if (graus >= 22.5 && graus < 67.5) {
            entidade.direcaoOlhar = "sudeste";
        } else if (graus >= 67.5 && graus < 112.5) {
            entidade.direcaoOlhar = "sul";
        } else if (graus >= 112.5 && graus < 157.5) {
            entidade.direcaoOlhar = "sudoeste";
        } else if (graus >= 157.5 || graus < -157.5) {
            entidade.direcaoOlhar = "oeste";
        } else if (graus >= -157.5 && graus < -112.5) {
            entidade.direcaoOlhar = "noroeste";
        } else if (graus >= -112.5 && graus < -67.5) {
            entidade.direcaoOlhar = "norte";
        } else if (graus >= -67.5 && graus < -22.5) {
            entidade.direcaoOlhar = "nordeste";
        }
    }

    // Animações dos aliados
    atualizarAnimacaoAliado(aliado, emMovimento) {
        if (emMovimento) {
            aliado.estaAtacando = false;
        } else if (aliado.estaAtacando) {
            return;
        }

        if (aliado.tipoChave === "esquilos") {
            if (emMovimento) {
                this.tocarAnimacaoCorridaEsquilo(aliado);
            } else {
                this.tocarAnimacaoParadoEsquilo(aliado);
            }
        } else if (aliado.tipoChave === "castores") {
            if (emMovimento) {
                this.tocarAnimacaoCorridaCastor(aliado);
            } else {
                this.tocarAnimacaoParadoCastor(aliado);
            }
        } else if (aliado.tipoChave === "ursos") {
            if (emMovimento) {
                this.tocarAnimacaoCorridaUrso(aliado);
            } else {
                this.tocarAnimacaoParadoUrso(aliado);
            }
        }
    }

    // Corrida do esquilo com espelhamento
    tocarAnimacaoCorridaEsquilo(esquilo) {
        const dir = esquilo.direcaoOlhar;

        if (dir === "norte") {
            esquilo.setFlipX(false);
            esquilo.anims.play("anim_esquilo_correndo_norte", true);
        } else if (dir === "nordeste") {
            esquilo.setFlipX(false);
            esquilo.anims.play("anim_esquilo_correndo_norte", true);
        } else if (dir === "noroeste") {
            esquilo.setFlipX(true);
            esquilo.anims.play("anim_esquilo_correndo_norte", true);
        } else if (dir === "sudeste") {
            esquilo.setFlipX(false);
            esquilo.anims.play("anim_esquilo_correndo_sudeste", true);
        } else if (dir === "sudoeste") {
            esquilo.setFlipX(true);
            esquilo.anims.play("anim_esquilo_correndo_sudeste", true);
        } else if (dir === "sul") {
            esquilo.setFlipX(false);
            esquilo.anims.play("anim_esquilo_correndo_sul", true);
        } else if (dir === "leste") {
            esquilo.setFlipX(false);
            esquilo.anims.play("anim_esquilo_correndo_leste", true);
        } else if (dir === "oeste") {
            esquilo.setFlipX(true);
            esquilo.anims.play("anim_esquilo_correndo_leste", true);
        }

        const ehFrameGrande = esquilo.frame && esquilo.frame.width > 70;
        esquilo.body.setOffset(
            ehFrameGrande ? 30 : 20,
            ehFrameGrande ? 28 : 18,
        );
    }

    tocarAnimacaoParadoEsquilo(esquilo) {
        const dir = esquilo.direcaoOlhar;

        if (dir === "norte" || dir === "nordeste" || dir === "noroeste") {
            esquilo.setFlipX(dir === "noroeste");
            esquilo.anims.play("anim_esquilo_parado_norte", true);
        } else {
            esquilo.setFlipX(dir === "oeste" || dir === "sudoeste");
            esquilo.anims.play("anim_esquilo_parado_sul", true);
        }

        const ehFrameGrande = esquilo.frame && esquilo.frame.width > 70;
        esquilo.body.setOffset(
            ehFrameGrande ? 30 : 20,
            ehFrameGrande ? 28 : 18,
        );
    }

    tocarAnimacaoCorridaCastor(castor) {
        const dir = castor.direcaoOlhar;

        if (dir === "oeste") {
            castor.setFlipX(true);
            castor.anims.play("anim_castor_correndo_leste", true);
        } else if (dir === "noroeste") {
            castor.setFlipX(true);
            castor.anims.play("anim_castor_correndo_nordeste", true);
        } else if (dir === "sudoeste") {
            castor.setFlipX(true);
            castor.anims.play("anim_castor_correndo_sudeste", true);
        } else if (dir === "leste") {
            castor.setFlipX(false);
            castor.anims.play("anim_castor_correndo_leste", true);
        } else if (dir === "nordeste") {
            castor.setFlipX(false);
            castor.anims.play("anim_castor_correndo_nordeste", true);
        } else if (dir === "sudeste") {
            castor.setFlipX(false);
            castor.anims.play("anim_castor_correndo_sudeste", true);
        } else if (dir === "norte") {
            castor.setFlipX(false);
            castor.anims.play("anim_castor_correndo_norte", true);
        } else if (dir === "sul") {
            castor.setFlipX(false);
            castor.anims.play("anim_castor_correndo_sul", true);
        }
    }

    tocarAnimacaoParadoCastor(castor) {
        const dir = castor.direcaoOlhar;

        if (dir === "norte" || dir === "nordeste" || dir === "noroeste") {
            castor.anims.play("anim_castor_parado_norte", true);
        } else {
            castor.anims.play("anim_castor_parado_sul", true);
        }
    }

    tocarAtaqueAliado(aliado) {
        if (!aliado.anims) return;
        aliado.estaAtacando = true;

        if (aliado.tipoChave === "esquilos") {
            const dir = aliado.direcaoOlhar;
            if (dir === "norte" || dir === "nordeste" || dir === "noroeste") {
                aliado.setFlipX(dir === "noroeste");
                aliado.anims.play("anim_esquilo_atacando_norte", true);
            } else if (dir === "sul") {
                aliado.setFlipX(false);
                aliado.anims.play("anim_esquilo_atacando_sul", true);
            } else {
                aliado.setFlipX(dir === "oeste" || dir === "sudoeste");
                aliado.anims.play("anim_esquilo_atacando_leste", true);
            }

            const ehFrameGrande = aliado.frame && aliado.frame.width > 70;
            aliado.body.setOffset(
                ehFrameGrande ? 30 : 20,
                ehFrameGrande ? 28 : 18,
            );

            aliado.once("animationcomplete", () => {
                if (!aliado.active) return;
                aliado.estaAtacando = false;
                this.atualizarAnimacaoAliado(aliado, false);
            });
        } else if (aliado.tipoChave === "castores") {
            const dir = aliado.direcaoOlhar;
            if (dir === "norte" || dir === "nordeste" || dir === "noroeste") {
                aliado.setFlipX(dir === "noroeste");
                aliado.anims.play("anim_castor_atacando_norte", true);
            } else if (
                dir === "sul" ||
                dir === "sudeste" ||
                dir === "sudoeste"
            ) {
                aliado.setFlipX(dir === "sudoeste");
                aliado.anims.play("anim_castor_atacando_sul", true);
            } else {
                aliado.setFlipX(dir === "oeste");
                aliado.anims.play("anim_castor_atacando_leste", true);
            }

            aliado.once("animationcomplete", () => {
                if (!aliado.active) return;
                aliado.estaAtacando = false;
                this.atualizarAnimacaoAliado(aliado, false);
            });
        } else if (aliado.tipoChave === "ursos") {
            const dir = aliado.direcaoOlhar;
            if (dir === "norte" || dir === "nordeste" || dir === "noroeste") {
                aliado.setFlipX(dir === "noroeste");
                aliado.anims.play("anim_urso_atacando_norte", true);
            } else if (
                dir === "sul" ||
                dir === "sudeste" ||
                dir === "sudoeste"
            ) {
                aliado.setFlipX(dir === "sudoeste");
                aliado.anims.play("anim_urso_atacando_sul", true);
            } else {
                aliado.setFlipX(dir === "oeste");
                aliado.anims.play("anim_urso_atacando_leste", true);
            }

            this.ajustarOffsetColisaoEntidade(aliado);

            aliado.once("animationcomplete", () => {
                if (!aliado.active) return;
                aliado.estaAtacando = false;
                this.atualizarAnimacaoAliado(aliado, false);
            });
        }
    }

    // Corrida do urso em 8 direções
    tocarAnimacaoCorridaUrso(urso) {
        const dir = urso.direcaoOlhar;

        if (dir === "norte") {
            urso.setFlipX(false);
            urso.anims.play("anim_urso_correndo_norte", true);
        } else if (dir === "nordeste") {
            urso.setFlipX(false);
            urso.anims.play("anim_urso_correndo_nordeste", true);
        } else if (dir === "noroeste") {
            urso.setFlipX(true);
            urso.anims.play("anim_urso_correndo_nordeste", true);
        } else if (dir === "leste") {
            urso.setFlipX(false);
            urso.anims.play("anim_urso_correndo_leste", true);
        } else if (dir === "oeste") {
            urso.setFlipX(true);
            urso.anims.play("anim_urso_correndo_leste", true);
        } else if (dir === "sudeste") {
            urso.setFlipX(false);
            urso.anims.play("anim_urso_correndo_sudeste", true);
        } else if (dir === "sudoeste") {
            urso.setFlipX(true);
            urso.anims.play("anim_urso_correndo_sudeste", true);
        } else if (dir === "sul") {
            urso.setFlipX(false);
            urso.anims.play("anim_urso_correndo_sul", true);
        }

        this.ajustarOffsetColisaoEntidade(urso);
    }

    // Parado do urso
    tocarAnimacaoParadoUrso(urso) {
        const dir = urso.direcaoOlhar;

        if (dir === "norte" || dir === "nordeste" || dir === "noroeste") {
            urso.setFlipX(dir === "noroeste");
            urso.anims.play("anim_urso_parado_norte", true);
        } else {
            urso.setFlipX(dir === "oeste" || dir === "sudoeste");
            urso.anims.play("anim_urso_parado_sul", true);
        }

        this.ajustarOffsetColisaoEntidade(urso);
    }

    // Centraliza colisão no centro do frame
    ajustarOffsetColisaoEntidade(entidade) {
        if (!entidade.frame || !entidade.body) return;
        const fw = entidade.frame.width;
        const fh = entidade.frame.height;
        const bw = entidade.body.sourceWidth || entidade.body.width;
        const bh = entidade.body.sourceHeight || entidade.body.height;
        entidade.body.setOffset(
            Math.round((fw - bw) / 2),
            Math.round((fh - bh) / 2),
        );
    }

    // Centraliza colisão do robô
    ajustarOffsetColisaoRobo(robo) {
        this.ajustarOffsetColisaoEntidade(robo);
    }

    // Movimento dos robôs em 8 direções
    tocarAnimacaoCorridaRobo(robo) {
        const tipo = robo.tipoChave; // 'basico', 'pesado', 'prototipo', 'rapido'
        const dir = robo.direcaoOlhar || "sul";

        if (tipo === "basico") {
            // Possui: leste, nordeste, norte, sudoeste, sul
            // Espelhamento:
            // oeste <- leste (flipX: true)
            // noroeste <- nordeste (flipX: true)
            // sudeste <- sudoeste (flipX: true)
            if (dir === "norte") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_basico_correndo_norte", true);
            } else if (dir === "sul") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_basico_correndo_sul", true);
            } else if (dir === "leste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_basico_correndo_leste", true);
            } else if (dir === "oeste") {
                robo.setFlipX(true);
                robo.anims.play("anim_robo_basico_correndo_leste", true);
            } else if (dir === "nordeste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_basico_correndo_nordeste", true);
            } else if (dir === "noroeste") {
                robo.setFlipX(true);
                robo.anims.play("anim_robo_basico_correndo_nordeste", true);
            } else if (dir === "sudoeste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_basico_correndo_sudoeste", true);
            } else if (dir === "sudeste") {
                robo.setFlipX(true);
                robo.anims.play("anim_robo_basico_correndo_sudoeste", true);
            }
        } else if (tipo === "pesado") {
            // Possui: leste, nordeste, norte, sudeste, sul
            // Espelhamento:
            // oeste <- leste (flipX: true)
            // noroeste <- nordeste (flipX: true)
            // sudoeste <- sudeste (flipX: true)
            if (dir === "norte") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_pesado_correndo_norte", true);
            } else if (dir === "sul") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_pesado_correndo_sul", true);
            } else if (dir === "leste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_pesado_correndo_leste", true);
            } else if (dir === "oeste") {
                robo.setFlipX(true);
                robo.anims.play("anim_robo_pesado_correndo_leste", true);
            } else if (dir === "nordeste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_pesado_correndo_nordeste", true);
            } else if (dir === "noroeste") {
                robo.setFlipX(true);
                robo.anims.play("anim_robo_pesado_correndo_nordeste", true);
            } else if (dir === "sudeste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_pesado_correndo_sudeste", true);
            } else if (dir === "sudoeste") {
                robo.setFlipX(true);
                robo.anims.play("anim_robo_pesado_correndo_sudeste", true);
            }
        } else if (tipo === "prototipo") {
            // Possui: leste, nordeste, norte, oeste, sul
            // Espelhamento:
            // noroeste <- nordeste (flipX: true)
            // sudeste <- leste (flipX: false)
            // sudoeste <- oeste (flipX: false)
            if (dir === "norte") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_prototipo_correndo_norte", true);
            } else if (dir === "sul") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_prototipo_correndo_sul", true);
            } else if (dir === "leste" || dir === "sudeste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_prototipo_correndo_leste", true);
            } else if (dir === "oeste" || dir === "sudoeste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_prototipo_correndo_oeste", true);
            } else if (dir === "nordeste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_prototipo_correndo_nordeste", true);
            } else if (dir === "noroeste") {
                robo.setFlipX(true);
                robo.anims.play("anim_robo_prototipo_correndo_nordeste", true);
            }
        } else if (tipo === "rapido") {
            // Possui: leste, nordeste, norte, sudeste, sul
            // Espelhamento:
            // oeste <- leste (flipX: true)
            // noroeste <- nordeste (flipX: true)
            // sudoeste <- sudeste (flipX: true)
            if (dir === "norte") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_rapido_correndo_norte", true);
            } else if (dir === "sul") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_rapido_correndo_sul", true);
            } else if (dir === "leste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_rapido_correndo_leste", true);
            } else if (dir === "oeste") {
                robo.setFlipX(true);
                robo.anims.play("anim_robo_rapido_correndo_leste", true);
            } else if (dir === "nordeste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_rapido_correndo_nordeste", true);
            } else if (dir === "noroeste") {
                robo.setFlipX(true);
                robo.anims.play("anim_robo_rapido_correndo_nordeste", true);
            } else if (dir === "sudeste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_rapido_correndo_sudeste", true);
            } else if (dir === "sudoeste") {
                robo.setFlipX(true);
                robo.anims.play("anim_robo_rapido_correndo_sudeste", true);
            }
        }

        this.ajustarOffsetColisaoRobo(robo);
    }

    // Parado dos robôs
    tocarAnimacaoParadoRobo(robo) {
        const tipo = robo.tipoChave;
        const dir = robo.direcaoOlhar || "sul";

        if (tipo === "prototipo") {
            // Protótipo possui idle em 4 direções: leste, norte, oeste, sul
            if (dir === "norte") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_prototipo_parado_norte", true);
            } else if (dir === "nordeste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_prototipo_parado_norte", true);
            } else if (dir === "noroeste") {
                robo.setFlipX(true);
                robo.anims.play("anim_robo_prototipo_parado_norte", true);
            } else if (dir === "oeste" || dir === "sudoeste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_prototipo_parado_oeste", true);
            } else if (dir === "leste" || dir === "sudeste") {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_prototipo_parado_leste", true);
            } else {
                robo.setFlipX(false);
                robo.anims.play("anim_robo_prototipo_parado_sul", true);
            }
        } else {
            // Robôs basico, pesado e rapido possuem: norte e sul
            if (dir === "norte" || dir === "nordeste" || dir === "noroeste") {
                robo.setFlipX(dir === "noroeste");
                robo.anims.play(`anim_robo_${tipo}_parado_norte`, true);
            } else {
                robo.setFlipX(dir === "oeste" || dir === "sudoeste");
                robo.anims.play(`anim_robo_${tipo}_parado_sul`, true);
            }
        }

        this.ajustarOffsetColisaoRobo(robo);
    }

    // Ataque dos robôs
    tocarAnimacaoAtaqueRobo(robo) {
        const tipo = robo.tipoChave;
        const dir = robo.direcaoOlhar || "sul";

        if (dir === "norte" || dir === "nordeste" || dir === "noroeste") {
            robo.setFlipX(dir === "noroeste");
            robo.anims.play(`anim_robo_${tipo}_atacando_norte`, true);
        } else if (dir === "sul" || dir === "sudeste" || dir === "sudoeste") {
            robo.setFlipX(dir === "sudoeste");
            robo.anims.play(`anim_robo_${tipo}_atacando_sul`, true);
        } else if (dir === "oeste") {
            robo.setFlipX(true);
            robo.anims.play(`anim_robo_${tipo}_atacando_leste`, true);
        } else {
            robo.setFlipX(false);
            robo.anims.play(`anim_robo_${tipo}_atacando_leste`, true);
        }

        this.ajustarOffsetColisaoRobo(robo);
    }

    // Atualiza barras de vida e gráficos
    atualizarElementosVisuais() {
        // Atualiza aliados
        this.grupoAliados.getChildren().forEach((aliado) => {
            if (aliado.grafico) {
                aliado.grafico.x = aliado.x;
                aliado.grafico.y = aliado.y;
            }
            if (aliado.barraVida) {
                this.desenharBarraVidaAcima(aliado, 0x3d8eff);
            }
        });

        // Atualiza robôs
        this.grupoInimigos.getChildren().forEach((robo) => {
            if (robo.grafico) {
                robo.grafico.x = robo.x;
                robo.grafico.y = robo.y;
            }
            if (robo.barraVida) {
                this.desenharBarraVidaAcima(robo, 0xe84141);
            }
        });

        // Atualiza coletáveis
        this.grupoColetaveis.getChildren().forEach((item) => {
            if (item.grafico) {
                item.grafico.x = item.x;
                item.grafico.y = item.y;
            }
            if (item.textoN) {
                item.textoN.x = item.x;
                item.textoN.y = item.y;
            }
        });
    }

    atualizarBarraVidaEntidade(entidade, corPreenchimento) {
        this.desenharBarraVidaAcima(entidade, corPreenchimento);
    }

    desenharBarraVidaAcima(entidade, corPreenchimento) {
        if (!entidade.barraVida || !entidade.active) return;

        const g = entidade.barraVida;
        g.clear();

        const largura = 38;
        const altura = 4;
        const x = entidade.x - largura / 2;
        const y = entidade.y - (entidade.raio || 28) - 10;

        const proporcao = Phaser.Math.Clamp(
            entidade.vida / entidade.vidaMaxima,
            0,
            1,
        );

        // Fundo preto
        g.fillStyle(0x000000, 0.85);
        g.fillRect(x, y, largura, altura);

        // Preenchimento colorido
        g.fillStyle(corPreenchimento, 1);
        g.fillRect(x, y, largura * proporcao, altura);
    }

    verificarProgressoBatalha(time) {
        if (this.aguardandoProximaOnda || this.batalhaFinalizada) return;

        const robosVivos = this.grupoInimigos.countActive(true);

        if (this.robosParaGerar.length === 0 && robosVivos === 0) {
            if (this.ondaAtual < this.totalOndas) {
                // Marca que está aguardando a próxima onda para não disparar novamente
                this.aguardandoProximaOnda = true;

                // Recupera vida do jogador entre as ondas (+25 HP)
                if (this.jogador && this.jogador.vida > 0) {
                    const cura = 25;
                    this.jogador.vida = Math.min(
                        this.jogador.vidaMaxima,
                        this.jogador.vida + cura,
                    );
                    this.atualizarHUDJogador();

                    const textoCura = this.add
                        .text(
                            this.jogador.x,
                            this.jogador.y - 30,
                            `+${cura} Vida!`,
                            {
                                fontSize: "18px",
                                fontStyle: "bold",
                                color: "#6bee8f",
                                stroke: "#000000",
                                strokeThickness: 3,
                            },
                        )
                        .setOrigin(0.5)
                        .setDepth(20);

                    this.tweens.add({
                        targets: textoCura,
                        y: textoCura.y - 25,
                        alpha: 0,
                        duration: 1200,
                        onComplete: () => textoCura.destroy(),
                    });
                }

                this.time.delayedCall(1600, () => {
                    if (!this.batalhaFinalizada) {
                        this.iniciarOnda(this.ondaAtual + 1);
                    }
                });
            } else {
                // Vitória completa da batalha
                this.vencerBatalha();
            }
        }
    }

    // Vitória da batalha
    vencerBatalha() {
        this.batalhaFinalizada = true;
        this.jogador?.body?.setVelocity(0, 0);

        const banner = this.add
            .text(576, 360, "TERRITÓRIO DEFENDIDO!", {
                fontSize: "46px",
                fontStyle: "bold",
                color: "#b7f0ad",
                backgroundColor: "#132817ee",
                padding: { x: 30, y: 16 },
            })
            .setOrigin(0.5)
            .setDepth(100);

        this.time.delayedCall(1800, () => {
            const resultado = estadoDoJogo.concluirBatalha(
                this.idRegiao,
                true,
                this.baixasDoCombate,
            );
            this.abrirFluxoPosBatalha(resultado);
        });
    }

    abrirFluxoPosBatalha(resultado) {
        if (resultado.fimDeJogo) {
            this.scene.start("CenaHistoria", {
                modo: "derrota",
                fimDeJogo: true,
            });
            return;
        }

        this.scene.start("CenaRelatorioBatalha", {
            fimDeJogo: false,
        });
    }

    // Derrota do jogador e recuo
    derrotarJogador() {
        this.batalhaFinalizada = true;
        this.jogador.body.setVelocity(0, 0);

        // Para todos os robôs e aliados
        this.grupoInimigos
            .getChildren()
            .forEach((r) => r.body?.setVelocity(0, 0));
        this.grupoAliados
            .getChildren()
            .forEach((a) => a.body?.setVelocity(0, 0));

        // Conclui batalha com derrota (distribuindo tropas sobreviventes)
        const resultado = estadoDoJogo.concluirBatalha(
            this.idRegiao,
            false,
            this.baixasDoCombate,
        );

        // Escurecimento gradual da arena através de overlay gráfico
        const cortinaPreta = this.add
            .rectangle(576, 360, 1152, 720, 0x000000, 0)
            .setDepth(120);

        this.tweens.add({
            targets: cortinaPreta,
            fillAlpha: 1,
            duration: 1000,
            ease: "Power2",
            onComplete: () => {
                this.exibirTelaDerrota(resultado);
            },
        });
    }

    exibirTelaDerrota(resultado) {
        this.add
            .text(576, 250, "DEFESA COMPROMETIDA", {
                fontSize: "46px",
                fontStyle: "bold",
                color: "#ff4444",
            })
            .setOrigin(0.5)
            .setDepth(121);

        this.add
            .text(
                576,
                330,
                "As tropas sobreviventes recuaram e se dividiram entre as áreas atacadas",
                {
                    fontSize: "18px",
                    color: "#ffffff",
                    align: "center",
                },
            )
            .setOrigin(0.5)
            .setDepth(121);

        criarBotaoSemIcone(this, {
            x: 576,
            y: 400,
            texto: "VISUALIZAR RELATÓRIO",
            largura: 280,
            altura: 52,
            tamanhoFonte: 15,
            profundidade: 122,
            aoClicar: () => {
                this.abrirFluxoPosBatalha(resultado);
            },
        });
    }

    pausarJogo() {
        this.scene.pause("CenaBatalha");
        this.scene.launch("CenaPausa", {
            cenaParaRetomar: "CenaBatalha",
        });
    }

    // HUD da batalha
    criarInterfaceBatalha() {
        const arma = ARMAS[estadoDoJogo.armaEquipada] || ARMAS.clava;

        // Fundo do painel de status superior esquerdo
        this.add
            .rectangle(175, 48, 320, 76, 0x141f16, 0.88)
            .setStrokeStyle(1, 0x566d54)
            .setDepth(30);

        // Ícone do protagonista
        criarIconePlaceholder(this, 38, 48, "C", 44, {
            chaveAsset: "castor",
            profundidade: 31,
        });

        this.textoNomeJogador = this.add
            .text(70, 24, "Castor Engenheiro", {
                fontSize: "14px",
                fontStyle: "bold",
                color: "#f0edd6",
            })
            .setDepth(31);

        this.barraVidaJogadorFundo = this.add
            .rectangle(170, 48, 180, 14, 0x222222)
            .setDepth(31);

        this.barraVidaJogadorPreenchimento = this.add
            .rectangle(170, 48, 180, 14, 0x3ac457)
            .setDepth(32);

        this.textoVidaJogador = this.add
            .text(170, 48, "120 / 120", {
                fontSize: "11px",
                fontStyle: "bold",
                color: "#ffffff",
            })
            .setOrigin(0.5)
            .setDepth(33);

        // Linha de contadores: Aliados e Robôs
        this.textoAliados = this.add
            .text(70, 68, "Aliados: 0", {
                fontSize: "12px",
                color: "#8ec7ff",
            })
            .setDepth(31);

        this.textoRobos = this.add
            .text(175, 68, " Robôs: 0", {
                fontSize: "12px",
                color: "#ff9494",
            })
            .setDepth(31);

        // Painel Central Superior: Região, Onda e Arma
        this.add
            .rectangle(576, 42, 340, 64, 0x141f16, 0.88)
            .setStrokeStyle(1, 0x566d54)
            .setDepth(30);

        this.textoRegiao = this.add
            .text(576, 24, this.regiao?.nome || "Região Defendida", {
                fontSize: "15px",
                fontStyle: "bold",
                color: "#f3edd5",
            })
            .setOrigin(0.5)
            .setDepth(31);

        this.textoOnda = this.add
            .text(500, 50, "ONDA 1/3", {
                fontSize: "12px",
                fontStyle: "bold",
                color: "#ffd875",
            })
            .setOrigin(0.5)
            .setDepth(31);

        this.textoArma = this.add
            .text(630, 50, `⚔ ${arma.nome}`, {
                fontSize: "12px",
                color: "#d0dac8",
            })
            .setOrigin(0.5)
            .setDepth(31);

        // Botão de Pausa no canto superior direito
        criarBotaoSemIcone(this, {
            x: 1060,
            y: 40,
            texto: "PAUSA",
            largura: 130,
            altura: 38,
            profundidade: 31,
            aoClicar: () => this.pausarJogo(),
        });

        this.atualizarContadoresHUD();
    }

    atualizarHUDJogador() {
        if (!this.jogador) return;

        const vida = Math.max(0, this.jogador.vida);
        const proporcao = Phaser.Math.Clamp(
            vida / this.jogador.vidaMaxima,
            0,
            1,
        );

        this.barraVidaJogadorPreenchimento.width = 180 * proporcao;
        this.textoVidaJogador.setText(`${vida} / ${this.jogador.vidaMaxima}`);

        if (proporcao <= 0.3) {
            this.barraVidaJogadorPreenchimento.setFillStyle(0xe84141);
        } else {
            this.barraVidaJogadorPreenchimento.setFillStyle(0x3ac457);
        }
    }

    atualizarTextoOnda() {
        this.textoOnda?.setText(`ONDA ${this.ondaAtual}/${this.totalOndas}`);
    }

    atualizarContadoresHUD() {
        const aliadosVivos = this.grupoAliados?.countActive(true) || 0;
        const robosVivos = this.grupoInimigos?.countActive(true) || 0;
        const robosRestantes = robosVivos + (this.robosParaGerar?.length || 0);

        this.textoAliados?.setText(`Aliados: ${aliadosVivos}`);
        this.textoRobos?.setText(`Robôs: ${robosRestantes}`);
    }
}
