import { estadoDoJogo } from "../sistemas/EstadoDoJogo.js";
import { GerenciadorDeRecordes } from "../sistemas/GerenciadorDeRecordes.js";
import { criarBotaoSemIcone } from "../interface/componentesUI.js";
import { gerenciadorAudio } from "../sistemas/GerenciadorAudio.js";

export class CenaMenu extends Phaser.Scene {
    constructor() {
        super("CenaMenu");
    }

    create() {
        // Assegura que a música tema esteja tocando no menu
        gerenciadorAudio.tocarMusicaTema(this);

        this.cameras.main.setBackgroundColor("#18271b");

        // Imagem de fundo
        if (this.textures.exists("fundo_menu_principal")) {
            this.add
                .image(576, 360, "fundo_menu_principal")
                .setDisplaySize(1152, 720);
        } else {
            this.add.rectangle(576, 360, 1152, 720, 0x18271b);
        }

        // Camada escura apenas sobre a imagem de fundo
        this.add.rectangle(576, 360, 1152, 720, 0x000000, 0.4);

        // Logo do jogo, fica por cima da camada escura
        if (this.textures.exists("logo_afterwood")) {
            this.add.image(576, 175, "logo_afterwood").setDisplaySize(560, 313);
        } else {
            this.add
                .text(576, 160, "AFTERWOOD", {
                    fontSize: "76px",
                    fontStyle: "bold",
                    color: "#ede9cf",
                })
                .setOrigin(0.5);
        }

        if (estadoDoJogo.existePartidaSalva()) {
            // Botão CONTINUAR (partida salva disponível)
            criarBotaoSemIcone(this, {
                x: 576,
                y: 375,
                texto: "CONTINUAR",
                largura: 320,
                altura: 48,
                tamanhoFonte: 19,
                cor: 0x2e4a3b,
                corHover: 0x3d634e,
                corBorda: 0x6e9b82,
                aoClicar: () => {
                    const carregou = estadoDoJogo.carregarPartida();
                    if (carregou) {
                        this.scene.start("CenaMapaEstrategico");
                    } else {
                        this.abrirModalNomeJogador();
                    }
                },
            });

            // Botão NOVO JOGO
            criarBotaoSemIcone(this, {
                x: 576,
                y: 433,
                texto: "NOVO JOGO",
                largura: 320,
                altura: 48,
                tamanhoFonte: 19,
                aoClicar: () => {
                    estadoDoJogo.reiniciarPartida();
                    this.abrirModalNomeJogador();
                },
            });

            // Botão HISTÓRIA
            criarBotaoSemIcone(this, {
                x: 576,
                y: 491,
                texto: "HISTÓRIA",
                largura: 320,
                altura: 48,
                tamanhoFonte: 19,
                cor: 0x344b3c,
                corHover: 0x466551,
                corBorda: 0x769b82,
                aoClicar: () => {
                    this.scene.start("CenaHistoria");
                },
            });

            // Botão RECORDES
            criarBotaoSemIcone(this, {
                x: 576,
                y: 549,
                texto: "RECORDES",
                largura: 320,
                altura: 48,
                tamanhoFonte: 19,
                aoClicar: () => this.abrirModalRecordes(),
            });
        } else {
            // Botão INICIAR
            criarBotaoSemIcone(this, {
                x: 576,
                y: 405,
                texto: "INICIAR",
                largura: 320,
                altura: 52,
                tamanhoFonte: 21,
                aoClicar: () => {
                    estadoDoJogo.reiniciarPartida();
                    this.abrirModalNomeJogador();
                },
            });

            // Botão HISTÓRIA
            criarBotaoSemIcone(this, {
                x: 576,
                y: 472,
                texto: "HISTÓRIA",
                largura: 320,
                altura: 52,
                tamanhoFonte: 20,
                cor: 0x344b3c,
                corHover: 0x466551,
                corBorda: 0x769b82,
                aoClicar: () => {
                    this.scene.start("CenaHistoria");
                },
            });

            // Botão RECORDES
            criarBotaoSemIcone(this, {
                x: 576,
                y: 539,
                texto: "RECORDES",
                largura: 320,
                altura: 52,
                tamanhoFonte: 20,
                aoClicar: () => this.abrirModalRecordes(),
            });
        }
    }

    // Modal de identificação do jogador
    abrirModalNomeJogador() {
        const elementosModal = [];

        // Fundo escurecido
        const sombra = this.add
            .rectangle(576, 360, 1152, 720, 0x000000, 0.75)
            .setInteractive()
            .setDepth(50);
        elementosModal.push(sombra);

        // Painel central
        const painel = this.add
            .rectangle(576, 360, 560, 310, 0x1e2b20, 0.98)
            .setStrokeStyle(2, 0x829a7d)
            .setDepth(51);
        elementosModal.push(painel);

        const titulo = this.add
            .text(576, 245, "IDENTIFICAÇÃO DO JOGADOR", {
                fontSize: "24px",
                fontStyle: "bold",
                color: "#f4eed9",
            })
            .setOrigin(0.5)
            .setDepth(52);
        elementosModal.push(titulo);

        const subtitulo = this.add
            .text(
                576,
                280,
                "Digite seu nome para liderar a resistência e registrar seus recordes:",
                {
                    fontSize: "14px",
                    color: "#b9c7b0",
                    align: "center",
                    wordWrap: { width: 500 },
                },
            )
            .setOrigin(0.5)
            .setDepth(52);
        elementosModal.push(subtitulo);

        // Cria o campo HTML de entrada de texto posicionado sobre o canvas
        const canvasRect = this.game.canvas.getBoundingClientRect();
        const escalaX = canvasRect.width / 1152;
        const escalaY = canvasRect.height / 720;

        const inputNome = document.createElement("input");
        inputNome.type = "text";
        inputNome.maxLength = 22;
        inputNome.value = estadoDoJogo.nomeJogador || "Castor";
        inputNome.style.position = "absolute";
        inputNome.style.left = `${canvasRect.left + canvasRect.width * 0.5 - 150 * escalaX}px`;
        inputNome.style.top = `${canvasRect.top + canvasRect.height * (340 / 720) - 22 * escalaY}px`;
        inputNome.style.width = `${300 * escalaX}px`;
        inputNome.style.height = `${42 * escalaY}px`;
        inputNome.style.fontSize = `${18 * escalaY}px`;
        inputNome.style.textAlign = "center";
        inputNome.style.fontWeight = "bold";
        inputNome.style.backgroundColor = "#141f16";
        inputNome.style.color = "#fff6db";
        inputNome.style.border = "2px solid #728c6e";
        inputNome.style.borderRadius = "6px";
        inputNome.style.outline = "none";
        inputNome.style.boxShadow = "0 0 12px rgba(0,0,0,0.6)";
        inputNome.style.zIndex = "10000";

        document.body.appendChild(inputNome);
        inputNome.focus();
        inputNome.select();

        const fecharModal = () => {
            if (document.body.contains(inputNome)) {
                inputNome.remove();
            }
            elementosModal.forEach((obj) => obj.destroy());
        };

        const confirmarEIniciar = () => {
            const nomeDigitado = inputNome.value.trim() || "Castor";
            fecharModal();
            estadoDoJogo.nomeJogador = nomeDigitado;
            estadoDoJogo.reiniciarPartida();
            this.scene.start("CenaMapaEstrategico");
        };

        // Permite pressionar Enter para confirmar
        inputNome.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                confirmarEIniciar();
            } else if (e.key === "Escape") {
                fecharModal();
            }
        });

        // Botão Cancelar
        const botaoCancelar = criarBotaoSemIcone(this, {
            x: 460,
            y: 450,
            texto: "CANCELAR",
            largura: 170,
            altura: 44,
            profundidade: 53,
            cor: 0x5a3733,
            corHover: 0x764741,
            corBorda: 0xa86f68,
            aoClicar: () => fecharModal(),
        });
        elementosModal.push(botaoCancelar);

        // Botão Confirmar e Iniciar
        const botaoConfirmar = criarBotaoSemIcone(this, {
            x: 670,
            y: 450,
            texto: "INICIAR JOGO",
            largura: 200,
            altura: 44,
            profundidade: 53,
            aoClicar: () => confirmarEIniciar(),
        });
        elementosModal.push(botaoConfirmar);

        // Garante a remoção do input caso a cena seja interrompida
        this.events.once("shutdown", () => {
            if (document.body.contains(inputNome)) {
                inputNome.remove();
            }
        });
    }

    abrirModalRecordes() {
        const elementosModal = [];

        // Fundo escurecido bloqueante
        const sombra = this.add
            .rectangle(576, 360, 1152, 720, 0x000000, 0.75)
            .setInteractive()
            .setDepth(50);
        elementosModal.push(sombra);

        // Painel do ranking
        const painel = this.add
            .rectangle(576, 360, 860, 520, 0x1e2b20, 0.98)
            .setStrokeStyle(2, 0x829a7d)
            .setDepth(51);
        elementosModal.push(painel);

        const titulo = this.add
            .text(576, 140, "TABELA DE RECORDES", {
                fontSize: "28px",
                fontStyle: "bold",
                color: "#f4eed9",
            })
            .setOrigin(0.5)
            .setDepth(52);
        elementosModal.push(titulo);

        const fecharModal = () => {
            elementosModal.forEach((obj) => obj.destroy());
        };

        // Carrega os recordes ordenados numericamente (1º, 2º, 3º...)
        const listaRecordes = GerenciadorDeRecordes.obterListaRecordes();

        if (listaRecordes.length === 0) {
            const textoVazio = this.add
                .text(
                    576,
                    330,
                    "Nenhum recorde registrado ainda.\nSobreviva à campanha para entrar no ranking!",
                    {
                        fontSize: "17px",
                        color: "#ced6c8",
                        align: "center",
                        lineSpacing: 8,
                    },
                )
                .setOrigin(0.5)
                .setDepth(52);
            elementosModal.push(textoVazio);
        } else {
            // Cabeçalho da tabela de recordes
            const cabecalho = this.add
                .text(
                    576,
                    220,
                    "POSIÇÃO        JOGADOR                  DIAS / ROUNDS        ROBÔS DERROTADOS        DATA",
                    {
                        fontSize: "13px",
                        fontStyle: "bold",
                        color: "#eedc97",
                    },
                )
                .setOrigin(0.5)
                .setDepth(52);
            elementosModal.push(cabecalho);

            const linhaDivisoria = this.add
                .rectangle(576, 235, 780, 2, 0x5a7056)
                .setDepth(52);
            elementosModal.push(linhaDivisoria);

            // Exibe até as 7 melhores posições
            let yLinha = 265;
            const topRecordes = listaRecordes.slice(0, 7);

            topRecordes.forEach((item, index) => {
                // Cores especiais de destaque para o pódio
                let corPosicao = "#ffffff";
                let corFundoLinha = index % 2 === 0 ? 0x243627 : 0x1c2b1f;

                if (index === 0)
                    corPosicao = "#ffd700"; // 1º Ouro
                else if (index === 1)
                    corPosicao = "#e0e0e0"; // 2º Prata
                else if (index === 2) corPosicao = "#cd7f32"; // 3º Bronze

                // Fundo da linha da tabela
                const fundoLinha = this.add
                    .rectangle(576, yLinha, 780, 32, corFundoLinha, 0.9)
                    .setDepth(52);
                elementosModal.push(fundoLinha);

                // Posição (1º, 2º, 3º...)
                const txtPos = this.add
                    .text(210, yLinha, item.posicao, {
                        fontSize: "15px",
                        fontStyle: "bold",
                        color: corPosicao,
                    })
                    .setOrigin(0, 0.5)
                    .setDepth(53);
                elementosModal.push(txtPos);

                // Nome do Jogador
                const txtNome = this.add
                    .text(310, yLinha, item.nome, {
                        fontSize: "15px",
                        fontStyle: "bold",
                        color: "#f2ecdb",
                    })
                    .setOrigin(0, 0.5)
                    .setDepth(53);
                elementosModal.push(txtNome);

                // Dias Sobrevividos
                const txtDias = this.add
                    .text(540, yLinha, `${item.dias} dias`, {
                        fontSize: "15px",
                        color: "#b4e89f",
                    })
                    .setOrigin(0, 0.5)
                    .setDepth(53);
                elementosModal.push(txtDias);

                // Robôs Destruídos
                const txtRobos = this.add
                    .text(720, yLinha, `${item.robos} robôs`, {
                        fontSize: "14px",
                        color: "#d4decb",
                    })
                    .setOrigin(0, 0.5)
                    .setDepth(53);
                elementosModal.push(txtRobos);

                // Data
                const txtData = this.add
                    .text(880, yLinha, item.data, {
                        fontSize: "13px",
                        color: "#9db09a",
                    })
                    .setOrigin(0, 0.5)
                    .setDepth(53);
                elementosModal.push(txtData);

                yLinha += 38;
            });
        }

        // Botão Voltar centralizado e sem ícone
        const botaoVoltar = criarBotaoSemIcone(this, {
            x: 576,
            y: 565,
            texto: "VOLTAR",
            largura: 220,
            altura: 46,
            profundidade: 53,
            tamanhoFonte: 15,
            aoClicar: () => fecharModal(),
        });
        elementosModal.push(botaoVoltar);
    }
}
