import { criarBotaoSemIcone } from "../interface/componentesUI.js";

// Menu de pausa sobre a batalha
export class CenaPausa extends Phaser.Scene {
    constructor() {
        super("CenaPausa");
    }

    init(dados) {
        this.cenaParaRetomar = dados.cenaParaRetomar || "CenaBatalha";
    }

    create() {
        this.podeFecharComEsc = false;

        this.add.rectangle(576, 360, 1152, 720, 0x000000, 0.7).setInteractive();

        this.add
            .rectangle(576, 360, 430, 300, 0x202b22, 0.98)
            .setStrokeStyle(3, 0x8a9c82);

        this.add
            .text(576, 280, "JOGO PAUSADO", {
                fontSize: "36px",
                fontStyle: "bold",
                color: "#f4efd8",
            })
            .setOrigin(0.5);

        this.add
            .text(576, 325, "ESC ou o botão abaixo para continuar", {
                fontSize: "15px",
                color: "#bdc9b8",
            })
            .setOrigin(0.5);

        criarBotaoSemIcone(this, {
            x: 576,
            y: 410,
            texto: "CONTINUAR",
            largura: 230,
            altura: 50,
            aoClicar: () => this.retomarBatalha(),
        });

        this.time.delayedCall(180, () => {
            this.podeFecharComEsc = true;
        });

        this.teclaEsc = this.input.keyboard.addKey(
            Phaser.Input.Keyboard.KeyCodes.ESC,
        );
    }

    update() {
        if (
            this.podeFecharComEsc &&
            Phaser.Input.Keyboard.JustDown(this.teclaEsc)
        ) {
            this.retomarBatalha();
        }
    }

    retomarBatalha() {
        const cenaBatalha = this.scene.get(this.cenaParaRetomar);

        // Impede que o ESC que fechou o menu reabra a pausa no primeiro frame.
        if (cenaBatalha?.time) {
            cenaBatalha.bloquearEscAte = cenaBatalha.time.now + 300;
        }

        this.scene.resume(this.cenaParaRetomar);
        this.scene.stop();
    }
}
