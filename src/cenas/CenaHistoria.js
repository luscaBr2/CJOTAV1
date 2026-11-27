import { criarBotaoSemIcone } from "../interface/componentesUI.js";
import { gerenciadorAudio } from "../sistemas/GerenciadorAudio.js";

// Cenas narrativas da história
export const CENAS_HISTORIA = [
    {
        numero: 1,
        chave: "historia_cena1",
        texto: "Após esgotar os recursos da Terra, a humanidade abandonou o planeta em ruínas, deixando os animais à própria sorte.",
    },
    {
        numero: 2,
        chave: "historia_cena2",
        texto: "Ao longo de gerações, a natureza reconquistou seu espaço, engolindo as antigas cidades sob florestas vibrantes.",
    },
    {
        numero: 3,
        chave: "historia_cena3",
        texto: "Os animais evoluíram, erguendo uma civilização engenhosa feita de madeira, cordas, engrenagens e sucata reaproveitada.",
    },
    {
        numero: 4,
        chave: "historia_cena4",
        texto: "Como um castor inventor e combatente, você aprendeu a unir ferramentas arcaicas e tecnologia perdida para preparar seu povo.",
    },
    {
        numero: 5,
        chave: "historia_cena5",
        texto: "Mas a paz acabou quando os humanos enviaram exércitos de robôs para tomar à força o mundo que abandonaram.",
    },
    {
        numero: 6,
        chave: "historia_cena6",
        texto: "Agora, cabe a você liderar as tropas na linha de frente e defender seu território a qualquer custo!",
    },
];

const CENA_DERROTA = {
    numero: 1,
    chave: "historia_derrota",
    texto: "Sem defesas restantes, a Grande Represa caiu diante do avanço dos robôs, e a resistência dos animais foi vencida.",
};

// Cena da história com slides e textos
export class CenaHistoria extends Phaser.Scene {
    constructor() {
        super("CenaHistoria");
    }

    init(dados) {
        this.modo = dados?.modo || "historia";
        this.fimDeJogo = !!dados?.fimDeJogo;
        this.ehDerrota = this.modo === "derrota";
        this.cenas = this.ehDerrota ? [CENA_DERROTA] : CENAS_HISTORIA;
        this.indiceCena = 0;
        this.emTransicao = false;
        this.botoesNavegacao = [];
    }

    create() {
        // Mantém a música tema tocando durante a narrativa
        gerenciadorAudio.tocarMusicaTema(this);

        this.cameras.main.setBackgroundColor("#0c130e");

        // Botão PULAR apenas na introdução da história
        if (!this.ehDerrota) {
            criarBotaoSemIcone(this, {
                x: 1060,
                y: 28,
                texto: "PULAR",
                largura: 110,
                altura: 34,
                tamanhoFonte: 13,
                cor: 0x223528,
                corHover: 0x314e3b,
                corBorda: 0x5a7c64,
                aoClicar: () => this.voltarAoMenu(),
            });
        }

        // Moldura externa da imagem
        this.quadroImagem = this.add
            .rectangle(576, 260, 836, 474, 0x121c16)
            .setStrokeStyle(2, 0x4f7055, 0.9);

        // Imagem da cena atual
        this.spriteImagem = this.add
            .image(576, 260, this.cenas[0].chave)
            .setDisplaySize(820, 458);

        // Caixa da legenda narrativa na parte inferior da imagem
        this.fundoLegenda = this.add
            .rectangle(576, 560, 836, 102, 0x142118, 0.96)
            .setStrokeStyle(2, 0x47644c, 0.9);

        // Frase da história
        this.textoLegenda = this.add
            .text(576, 560, "", {
                fontSize: "17px",
                fontStyle: "bold",
                color: "#fff7dd",
                align: "center",
                wordWrap: { width: 790 },
                lineSpacing: 5,
            })
            .setOrigin(0.5);

        // Atalhos de teclado para navegação intuitiva
        this.teclaAvancarEspaco = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.SPACE,
        );
        this.teclaAvancarEnter = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.ENTER,
        );
        this.teclaAvancarDireita = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.RIGHT,
        );
        this.teclaVoltarEsquerda = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.LEFT,
        );
        this.teclaEsc = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.ESC,
        );

        // Exibe o primeiro slide
        this.exibirCena(0, false);
    }

    update() {
        if (this.emTransicao) return;

        if (
            Phaser.Input.Keyboard.JustDown(this.teclaAvancarEspaco) ||
            Phaser.Input.Keyboard.JustDown(this.teclaAvancarEnter) ||
            Phaser.Input.Keyboard.JustDown(this.teclaAvancarDireita)
        ) {
            this.avancarCena();
        } else if (Phaser.Input.Keyboard.JustDown(this.teclaVoltarEsquerda)) {
            this.voltarCena();
        } else if (
            !this.ehDerrota &&
            Phaser.Input.Keyboard.JustDown(this.teclaEsc)
        ) {
            this.voltarAoMenu();
        }
    }

    // Exibe a cena com ou sem transição
    exibirCena(indice, comTransicao = false) {
        const dadosCena = this.cenas[indice];
        if (!dadosCena) return;

        if (comTransicao) {
            this.emTransicao = true;
            this.tweens.add({
                targets: [this.spriteImagem, this.textoLegenda],
                alpha: 0,
                duration: 110,
                onComplete: () => {
                    this.spriteImagem.setTexture(dadosCena.chave);
                    this.spriteImagem.setDisplaySize(820, 458);
                    this.textoLegenda.setText(dadosCena.texto);

                    this.tweens.add({
                        targets: [this.spriteImagem, this.textoLegenda],
                        alpha: 1,
                        duration: 150,
                        onComplete: () => {
                            this.emTransicao = false;
                        },
                    });
                },
            });
        } else {
            this.spriteImagem.setTexture(dadosCena.chave);
            this.spriteImagem.setDisplaySize(820, 458);
            this.textoLegenda.setText(dadosCena.texto);
            this.spriteImagem.setAlpha(1);
            this.textoLegenda.setAlpha(1);
            this.emTransicao = false;
        }

        this.atualizarBotoesNavegacao();
    }

    // Atualiza botões de avançar/voltar
    atualizarBotoesNavegacao() {
        // Limpa os botões anteriores
        this.botoesNavegacao.forEach((b) => b?.destroy());
        this.botoesNavegacao = [];

        if (this.ehDerrota) {
            const btnResultados = criarBotaoSemIcone(this, {
                x: 576,
                y: 668,
                texto: "VER RESULTADOS",
                largura: 240,
                altura: 46,
                tamanhoFonte: 16,
                cor: 0x4a322e,
                corHover: 0x65433d,
                corBorda: 0x9e6a60,
                aoClicar: () => this.avancarCena(),
            });
            this.botoesNavegacao.push(btnResultados);
            return;
        }

        const ehPrimeira = this.indiceCena === 0;
        const ehUltima = this.indiceCena === this.cenas.length - 1;

        if (ehPrimeira) {
            // Apenas o botão de avançar centralizado
            const btnAvancar = criarBotaoSemIcone(this, {
                x: 576,
                y: 668,
                texto: "AVANÇAR",
                largura: 220,
                altura: 46,
                tamanhoFonte: 16,
                cor: 0x2e4a3b,
                corHover: 0x3d634e,
                corBorda: 0x6e9b82,
                aoClicar: () => this.avancarCena(),
            });
            this.botoesNavegacao.push(btnAvancar);
        } else {
            // Botão ANTERIOR na esquerda
            const btnAnterior = criarBotaoSemIcone(this, {
                x: 470,
                y: 668,
                texto: "ANTERIOR",
                largura: 180,
                altura: 46,
                tamanhoFonte: 15,
                cor: 0x233328,
                corHover: 0x324939,
                corBorda: 0x52735a,
                aoClicar: () => this.voltarCena(),
            });

            // Botão AVANÇAR ou CONCLUIR na direita
            const btnAvancar = criarBotaoSemIcone(this, {
                x: 682,
                y: 668,
                texto: ehUltima ? "CONCLUIR" : "AVANÇAR",
                largura: 180,
                altura: 46,
                tamanhoFonte: 15,
                cor: ehUltima ? 0x4a322e : 0x2e4a3b,
                corHover: ehUltima ? 0x65433d : 0x3d634e,
                corBorda: ehUltima ? 0x9e6a60 : 0x6e9b82,
                aoClicar: () => this.avancarCena(),
            });

            this.botoesNavegacao.push(btnAnterior, btnAvancar);
        }
    }

    // Avança para a próxima cena
    avancarCena() {
        if (this.emTransicao) return;

        if (this.ehDerrota) {
            this.scene.start("CenaRelatorioBatalha", {
                fimDeJogo: this.fimDeJogo,
            });
            return;
        }

        if (this.indiceCena < this.cenas.length - 1) {
            this.indiceCena++;
            this.exibirCena(this.indiceCena, true);
        } else {
            // Última cena: fecha a história e retorna à tela inicial
            this.voltarAoMenu();
        }
    }

    // Volta para a cena anterior
    voltarCena() {
        if (this.emTransicao || this.indiceCena <= 0) return;

        this.indiceCena--;
        this.exibirCena(this.indiceCena, true);
    }

    // Volta ao menu
    voltarAoMenu() {
        this.scene.start("CenaMenu");
    }
}
