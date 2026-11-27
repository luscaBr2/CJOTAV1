import { estadoDoJogo } from "../sistemas/EstadoDoJogo.js";
import { GerenciadorDeRecordes } from "../sistemas/GerenciadorDeRecordes.js";
import { criarBotaoSemIcone } from "../interface/componentesUI.js";
import { gerenciadorAudio } from "../sistemas/GerenciadorAudio.js";

// Tela de fim de jogo e ranking
export class CenaFimDeJogo extends Phaser.Scene {
    constructor() {
        super("CenaFimDeJogo");
    }

    create() {
        gerenciadorAudio.tocarMusicaTema(this);

        this.cameras.main.setBackgroundColor("#2a1616");

        const diasSobrevividos = Math.max(1, estadoDoJogo.dia);
        const estatisticas = estadoDoJogo.estatisticas;
        const nome = estadoDoJogo.nomeJogador || "Castor";

        // Salva o recorde de sobrevivência no arquivo de texto / localStorage
        GerenciadorDeRecordes.salvarRecorde(
            nome,
            diasSobrevividos,
            estatisticas.robosDestruidos,
        );

        this.add
            .text(576, 95, "A GRANDE REPRESA CAIU", {
                fontSize: "44px",
                fontStyle: "bold",
                color: "#f2d7ca",
            })
            .setOrigin(0.5);

        this.add
            .text(576, 145, `Jogador: ${nome}`, {
                fontSize: "22px",
                fontStyle: "bold",
                color: "#e4d6a7",
            })
            .setOrigin(0.5);

        this.add
            .text(
                576,
                340,
                [
                    `Dias/Rounds sobrevividos: ${diasSobrevividos}`,
                    `Robôs destruídos: ${estatisticas.robosDestruidos}`,
                    `Regiões defendidas: ${estatisticas.regioesDefendidas}`,
                    `Defesas sem o jogador: ${estatisticas.regioesDefendidasSemJogador}`,
                    `Regiões perdidas: ${estatisticas.regioesPerdidas}`,
                    `Aliados perdidos: ${estatisticas.aliadosPerdidos}`,
                    `Madeira coletada: ${estatisticas.madeiraColetada}`,
                    `Sucata coletada: ${estatisticas.sucataColetada}`,
                    `Núcleos encontrados: ${estatisticas.nucleosColetados}`,
                ].join("\n"),
                {
                    fontSize: "18px",
                    lineSpacing: 6,
                    color: "#eadfd6",
                    align: "center",
                },
            )
            .setOrigin(0.5);

        // Botão Jogar Novamente
        criarBotaoSemIcone(this, {
            x: 390,
            y: 590,
            texto: "JOGAR NOVAMENTE",
            largura: 230,
            altura: 48,
            cor: 0x6b3e34,
            corHover: 0x875046,
            corBorda: 0xc28d7d,
            tamanhoFonte: 15,
            aoClicar: () => {
                estadoDoJogo.reiniciarPartida();
                this.scene.start("CenaMapaEstrategico");
            },
        });

        // Botão Menu Principal
        criarBotaoSemIcone(this, {
            x: 640,
            y: 590,
            texto: "MENU PRINCIPAL",
            largura: 210,
            altura: 48,
            tamanhoFonte: 15,
            aoClicar: () => {
                this.scene.start("CenaMenu");
            },
        });
    }
}
