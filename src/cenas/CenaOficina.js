import { estadoDoJogo } from "../sistemas/EstadoDoJogo.js";
import { ARMAS } from "../dados/dadosDoJogo.js";
import {
    criarBotaoSemIcone,
    criarIconePlaceholder,
    ICONES_ARMA,
} from "../interface/componentesUI.js";

// Oficina: fabricação e equipamento de armas
export class CenaOficina extends Phaser.Scene {
    constructor() {
        super("CenaOficina");
    }

    create() {
        this.cameras.main.setBackgroundColor("#1d241d");
        this.elementosDinamicos = [];

        // Título principal da oficina
        this.add.text(48, 36, "OFICINA DA GRANDE REPRESA", {
            fontSize: "34px",
            fontStyle: "bold",
            color: "#efe9cf",
        });

        // Indicador de recursos disponíveis
        this.textoRecursos = this.add.text(48, 88, "", {
            fontSize: "20px",
            color: "#cbd3c1",
        });

        // Desenha a estrutura base de cada arma (painel estático, ícone grande e textos descritivos)
        this.desenharEstruturaArmas();

        // Botão para retornar ao mapa estratégico
        criarBotaoSemIcone(this, {
            x: 980,
            y: 650,
            texto: "VOLTAR AO MAPA",
            largura: 240,
            altura: 48,
            tamanhoFonte: 15,
            aoClicar: () => this.scene.start("CenaMapaEstrategico"),
        });

        // Atualiza os dados dinâmicos (recursos, inventário por arma e botões)
        this.atualizarInterface();
    }

    // Painéis fixos das armas
    desenharEstruturaArmas() {
        const larguraCartao = 1056;
        const alturaCartao = 135;
        const tamanhoIcone = 96;
        let y = 180;

        for (const arma of Object.values(ARMAS)) {
            // Cartão de fundo ampliado
            this.add
                .rectangle(576, y, larguraCartao, alturaCartao, 0x2b352b, 0.95)
                .setStrokeStyle(2, 0x66725f);

            // Ícone da arma com tamanho aumentado
            criarIconePlaceholder(
                this,
                115,
                y,
                ICONES_ARMA[arma.id] || "AR",
                tamanhoIcone,
                {
                    chaveAsset: `icone_${arma.id.replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase()}`,
                },
            );

            // Nome da arma
            this.add.text(185, y - 36, arma.nome, {
                fontSize: "24px",
                fontStyle: "bold",
                color: "#f1eed9",
            });

            // Atributos de combate da arma
            this.add.text(
                185,
                y - 5,
                `Dano ${arma.dano} · Dano Pesado ${arma.danoPesado} · Alcance ${arma.alcance} · Empurrão ${arma.empurrao}`,
                {
                    fontSize: "15px",
                    color: "#bfc8b6",
                },
            );

            // Custo de fabricação
            this.add.text(
                185,
                y + 27,
                `Custo: ${arma.custo.madeira} madeira · ` +
                    `${arma.custo.sucata} sucata · ` +
                    `${arma.custo.nucleos} núcleo(s)`,
                {
                    fontSize: "14px",
                    color: "#d4c99e",
                },
            );

            y += 155;
        }
    }

    // Controles e botões dinâmicos
    desenharControlesDinamicos() {
        // Limpa controles anteriores para evitar sobreposições
        this.elementosDinamicos.forEach((elemento) => {
            if (elemento.destroy) {
                elemento.destroy();
            }
        });
        this.elementosDinamicos = [];

        let y = 180;

        for (const arma of Object.values(ARMAS)) {
            const quantidadeInventario = estadoDoJogo.inventario[arma.id] || 0;
            const estaEquipada = estadoDoJogo.armaEquipada === arma.id;

            // 1. Quantidade no inventário
            const textoQtd = this.add
                .text(825, y - 40, `No inventário: ${quantidadeInventario}`, {
                    fontSize: "16px",
                    fontStyle: "bold",
                    color: quantidadeInventario > 0 ? "#e2ecd8" : "#9ca597",
                })
                .setOrigin(0, 0.5);

            this.elementosDinamicos.push(textoQtd);

            // 2. Botão Fabricar
            const botaoFabricar = criarBotaoSemIcone(this, {
                x: 840,
                y: y,
                texto: "FABRICAR",
                largura: 140,
                altura: 42,
                tamanhoFonte: 13,
                aoClicar: () => {
                    const fabricou = estadoDoJogo.fabricarArma(arma.id);
                    this.atualizarInterface();
                    this.mostrarAviso(
                        fabricou
                            ? "Arma fabricada com sucesso!"
                            : "Recursos insuficientes para fabricar.",
                    );
                },
            });

            this.elementosDinamicos.push(botaoFabricar);

            // 3. Botão Equipar ou Texto de Arma Equipada
            if (estaEquipada) {
                // Quando equipada, transforma-se em um texto simples destacado
                const textoEquipada = this.add
                    .text(990, y, "✔ EQUIPADA", {
                        fontSize: "16px",
                        fontStyle: "bold",
                        color: "#82e09b",
                        backgroundColor: "#1b3321dd",
                        padding: { x: 14, y: 10 },
                    })
                    .setOrigin(0.5);

                this.elementosDinamicos.push(textoEquipada);
            } else {
                // Caso não esteja equipada, exibe o botão para equipar
                const botaoEquipar = criarBotaoSemIcone(this, {
                    x: 990,
                    y: y,
                    texto: "EQUIPAR",
                    largura: 140,
                    altura: 42,
                    tamanhoFonte: 13,
                    aoClicar: () => {
                        const equipou = estadoDoJogo.equiparArma(arma.id);
                        this.atualizarInterface();
                        this.mostrarAviso(
                            equipou
                                ? "Arma equipada para o combate!"
                                : "Você ainda não possui essa arma no inventário.",
                        );
                    },
                });

                this.elementosDinamicos.push(botaoEquipar);
            }

            y += 155;
        }
    }

    atualizarInterface() {
        const recursos = estadoDoJogo.recursos;

        // Atualiza a barra de recursos do topo
        this.textoRecursos.setText(
            `Madeira: ${recursos.madeira}   |   ` +
                `Sucata: ${recursos.sucata}   |   ` +
                `Núcleos: ${recursos.nucleos}`,
        );

        // Atualiza as quantidades e estados dos botões por arma
        this.desenharControlesDinamicos();
    }

    // Exibe uma mensagem de aviso temporária na parte inferior da tela
    mostrarAviso(mensagem) {
        const aviso = this.add
            .text(576, 675, mensagem, {
                fontSize: "15px",
                color: "#fff6cf",
                backgroundColor: "#172019dd",
                padding: { x: 14, y: 8 },
            })
            .setOrigin(0.5)
            .setDepth(90);

        this.tweens.add({
            targets: aviso,
            alpha: 0,
            delay: 1200,
            duration: 450,
            onComplete: () => aviso.destroy(),
        });
    }
}
