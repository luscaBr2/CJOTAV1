import { estadoDoJogo } from "../sistemas/EstadoDoJogo.js";
import { criarBotaoSemIcone } from "../interface/componentesUI.js";
import { gerenciadorAudio } from "../sistemas/GerenciadorAudio.js";

// Relatório pós-batalha com resumo de todas as frentes
export class CenaRelatorioBatalha extends Phaser.Scene {
    constructor() {
        super("CenaRelatorioBatalha");
    }

    init(dados) {
        this.fimDeJogo = !!dados.fimDeJogo;
    }

    create() {
        const relatorio = estadoDoJogo.ultimoRelatorioBatalha;

        // Fundo com cor base atmosférica
        this.cameras.main.setBackgroundColor("#0c140e");

        // Fundo estelar / florestal suave com baixa opacidade
        if (this.textures && this.textures.exists("fundo_espaco")) {
            const fundo = this.add.image(576, 360, "fundo_espaco");
            fundo.setDisplaySize(1152, 720);
            fundo.setAlpha(0.22);
        }

        // Borda decorativa de tela
        const molduraGeral = this.add.graphics();
        molduraGeral.lineStyle(2, 0x27392c, 0.6);
        molduraGeral.strokeRect(8, 8, 1136, 704);

        // 1. Cabeçalho tático
        const temRecuo =
            relatorio &&
            !relatorio.jogadorVenceu &&
            relatorio.recuo?.totalRecuado > 0;

        this.desenharCabecalho(relatorio, temRecuo);

        // 2. Itens do relatório (Cards das frentes)
        if (!relatorio || !relatorio.itens || relatorio.itens.length === 0) {
            this.desenharEstadoVazio();
        } else {
            this.desenharItensDoRelatorio(relatorio.itens, temRecuo);
        }

        // 3. Rodapé informativo e botão de retorno
        this.desenharRodape();
    }

    desenharCabecalho(relatorio, temRecuo) {
        const larguraCabecalho = 1020;
        const alturaCabecalho = 62;
        const xCentro = 576;
        const yCabecalho = 44;

        // Painel do cabeçalho
        const fundoCabecalho = this.add.graphics();
        fundoCabecalho.fillStyle(0x141f17, 0.96);
        fundoCabecalho.fillRoundedRect(
            xCentro - larguraCabecalho / 2,
            yCabecalho - alturaCabecalho / 2,
            larguraCabecalho,
            alturaCabecalho,
            8,
        );
        fundoCabecalho.lineStyle(1.5, 0x3d5444, 0.9);
        fundoCabecalho.strokeRoundedRect(
            xCentro - larguraCabecalho / 2,
            yCabecalho - alturaCabecalho / 2,
            larguraCabecalho,
            alturaCabecalho,
            8,
        );

        // Ícone ou símbolo de combate
        const xInicio = xCentro - larguraCabecalho / 2 + 20;
        if (this.textures && this.textures.exists("icone_batalha")) {
            this.add
                .image(xInicio + 16, yCabecalho, "icone_batalha")
                .setDisplaySize(34, 34);
        }

        // Título principal
        const xTexto = this.textures?.exists("icone_batalha")
            ? xInicio + 44
            : xInicio;

        this.add
            .text(xTexto, yCabecalho - 11, "RELATÓRIO DE BATALHA", {
                fontSize: "20px",
                fontStyle: "bold",
                color: "#f4eed5",
                stroke: "#000000",
                strokeThickness: 2,
            })
            .setOrigin(0, 0.5);

        // Subtítulo descritivo
        this.add
            .text(
                xTexto,
                yCabecalho + 12,
                "Desfecho de todas as frentes de defesa ativas enquanto o combate presencial ocorria.",
                {
                    fontSize: "12px",
                    color: "#a4b5a1",
                },
            )
            .setOrigin(0, 0.5);

        // Badge do Dia (lado direito do cabeçalho)
        const xDia = xCentro + larguraCabecalho / 2 - 62;
        this.desenharBadgeCentral(
            xDia,
            yCabecalho,
            `DIA ${relatorio?.dia ?? 1}`,
            0x382d13,
            0x9e8133,
            "#ffe388",
        );

        // Alerta de recuo tático de tropas (caso tenha ocorrido na derrota)
        if (temRecuo) {
            const yRecuo = 88;
            const alturaRecuo = 28;
            const fundoRecuo = this.add.graphics();
            fundoRecuo.fillStyle(0x2d2011, 0.96);
            fundoRecuo.fillRoundedRect(
                xCentro - larguraCabecalho / 2,
                yRecuo - alturaRecuo / 2,
                larguraCabecalho,
                alturaRecuo,
                6,
            );
            fundoRecuo.lineStyle(1, 0x8a6222, 0.9);
            fundoRecuo.strokeRoundedRect(
                xCentro - larguraCabecalho / 2,
                yRecuo - alturaRecuo / 2,
                larguraCabecalho,
                alturaRecuo,
                6,
            );

            this.add
                .text(
                    xCentro,
                    yRecuo,
                    `RECUO TÁTICO: ${relatorio.recuo.totalRecuado} tropa(s) sobrevivente(s) recuaram e reforçaram outras frentes estratégicas.`,
                    {
                        fontSize: "12px",
                        fontStyle: "bold",
                        color: "#ffd885",
                    },
                )
                .setOrigin(0.5);
        }
    }

    desenharEstadoVazio() {
        const x = 576;
        const y = 330;
        const fundo = this.add.graphics();
        fundo.fillStyle(0x141f17, 0.96);
        fundo.fillRoundedRect(x - 250, y - 60, 500, 120, 10);
        fundo.lineStyle(1.5, 0x3d5444, 0.9);
        fundo.strokeRoundedRect(x - 250, y - 60, 500, 120, 10);

        this.add
            .text(x, y - 12, "Nenhum registro de combate recente", {
                fontSize: "17px",
                fontStyle: "bold",
                color: "#f4eed5",
            })
            .setOrigin(0.5);

        this.add
            .text(
                x,
                y + 16,
                "Não houve confrontos diretos ou ataques ativos no turno anterior.",
                {
                    fontSize: "13px",
                    color: "#a4b5a1",
                },
            )
            .setOrigin(0.5);
    }

    desenharItensDoRelatorio(itens, temRecuo) {
        const largura = 1020;
        const total = itens.length;

        // Distribuição vertical dinâmica para 1, 2, 3 ou mais frentes
        const yBase = temRecuo ? 122 : 98;
        const alturaDisponivel = 490;

        let alturaCard = 136;
        let espacamento = 150;
        let yPrimeiro = yBase + 85;

        if (total === 1) {
            alturaCard = 160;
            yPrimeiro = yBase + alturaDisponivel / 2 - 20;
            espacamento = 0;
        } else if (total === 2) {
            alturaCard = 152;
            espacamento = 176;
            yPrimeiro = yBase + 120;
        } else if (total === 3) {
            alturaCard = 136;
            espacamento = 148;
            yPrimeiro = yBase + 82;
        } else {
            alturaCard = Math.max(
                110,
                Math.floor(alturaDisponivel / total) - 12,
            );
            espacamento = Math.floor(alturaDisponivel / total);
            yPrimeiro = yBase + espacamento / 2 + 10;
        }

        for (let i = 0; i < total; i++) {
            const yCard = yPrimeiro + i * espacamento;
            this.desenharCardRegiao(576, yCard, largura, alturaCard, itens[i]);
        }
    }

    desenharCardRegiao(x, y, largura, altura, item) {
        const isPlayer = item.foiRegiaoJogada;
        const isConquered = item.foiConquistada;
        const isAutoSuccess = item.defendeuSemJogador;
        const isPlayerVictory = isPlayer && !isConquered;

        // 1. Estilização do Fundo conforme status da região
        let corFundo = 0x16241b;
        let corBorda = 0x42634d;

        if (isConquered) {
            corFundo = 0x291619;
            corBorda = 0x9e434c;
        } else if (isPlayerVictory) {
            corFundo = 0x15291b;
            corBorda = 0x3ca358;
        } else if (isAutoSuccess) {
            corFundo = 0x16271c;
            corBorda = 0x497355;
        } else {
            // Resistiu mas com dano
            corFundo = 0x252016;
            corBorda = 0x826934;
        }

        const painel = this.add.graphics();
        painel.fillStyle(corFundo, 0.96);
        painel.fillRoundedRect(-largura / 2, -altura / 2, largura, altura, 10);
        painel.lineStyle(1.5, corBorda, 0.95);
        painel.strokeRoundedRect(
            -largura / 2,
            -altura / 2,
            largura,
            altura,
            10,
        );
        painel.setPosition(x, y);

        // Referências de posicionamento das colunas internas
        const xDiv1 = x - largura / 2 + 340;
        const xDiv2 = x + largura / 2 - 235;

        // Coluna 1: identificação e forças
        const xCol1 = x - largura / 2 + 22;
        const yTopoCol1 = y - altura / 2 + 22;

        // Nome da Região
        this.add
            .text(xCol1, yTopoCol1, item.nomeRegiao.toUpperCase(), {
                fontSize: "18px",
                fontStyle: "bold",
                color: "#f5f0db",
                stroke: "#000000",
                strokeThickness: 2,
            })
            .setOrigin(0, 0.5);

        // Badge temático de tipo de combate
        let badgeTexto = "FRENTE SEM O JOGADOR";
        let badgeBg = 0x223326;
        let badgeBorda = 0x4b6e54;
        let badgeCor = "#b2c5b1";

        if (isPlayerVictory) {
            badgeTexto = "DEFESA PRESENCIAL DO JOGADOR";
            badgeBg = 0x443716;
            badgeBorda = 0x9e7f2b;
            badgeCor = "#ffd966";
        } else if (isAutoSuccess) {
            badgeTexto = "DEFESA AUTOMÁTICA BEM-SUCEDIDA";
            badgeBg = 0x193b22;
            badgeBorda = 0x3ba359;
            badgeCor = "#6bee8f";
        } else if (isConquered) {
            badgeTexto = "REGIÃO CONQUISTADA";
            badgeBg = 0x42181c;
            badgeBorda = 0xa33b45;
            badgeCor = "#ff8a93";
        } else {
            badgeTexto = "DEFESA DETERIORADA";
            badgeBg = 0x3d2714;
            badgeBorda = 0x8f5926;
            badgeCor = "#ffb36b";
        }

        this.desenharBadgeAlinhadoEsquerda(
            xCol1,
            yTopoCol1 + 26,
            badgeTexto,
            badgeBg,
            badgeBorda,
            badgeCor,
        );

        // Comparativo de Forças
        const yForcas = yTopoCol1 + 54;
        this.add
            .text(
                xCol1,
                yForcas,
                `Força Aliada: ${item.forcaAliada} pts   |   Invasores: ${item.forcaInimiga} pts`,
                {
                    fontSize: "12px",
                    fontStyle: "bold",
                    color: "#ccd8c9",
                },
            )
            .setOrigin(0, 0.5);

        // Detalhe de chance ou batalha presencial
        let textoDetalhe = "Batalha Presencial";
        let corDetalhe = "#ffd966";

        if (item.chanceDefesaAutomatica !== null) {
            const chance = item.chanceDefesaAutomatica;
            textoDetalhe = `Chance de Defesa Automática: ${chance}%`;
            corDetalhe =
                chance >= 70 ? "#6bee8f" : chance >= 40 ? "#ffd966" : "#ff8a93";
        }

        this.add
            .text(xCol1, yForcas + 20, textoDetalhe, {
                fontSize: "11px",
                fontStyle: "bold",
                color: corDetalhe,
            })
            .setOrigin(0, 0.5);

        // Coluna 2: integridade defensiva
        const xCentroCol2 = (xDiv1 + xDiv2) / 2;
        const yTopoCol2 = y - altura / 2 + 20;

        this.add
            .text(xCentroCol2, yTopoCol2, "INTEGRIDADE DEFENSIVA", {
                fontSize: "11px",
                fontStyle: "bold",
                color: "#94a891",
            })
            .setOrigin(0.5);

        // Valores numéricos: Antes ➔ Depois
        const yValores = yTopoCol2 + 24;

        this.add
            .text(xCentroCol2 - 70, yValores, `${item.integridadeAntes}%`, {
                fontSize: "17px",
                fontStyle: "bold",
                color: "#e2ebdc",
            })
            .setOrigin(0.5);

        this.add
            .text(xCentroCol2, yValores, "➔", {
                fontSize: "18px",
                fontStyle: "bold",
                color: "#c9b967",
            })
            .setOrigin(0.5);

        const corDepois = isConquered
            ? "#ff8a93"
            : item.integridadeDepois > item.integridadeAntes
              ? "#6bee8f"
              : "#e2ebdc";

        this.add
            .text(xCentroCol2 + 70, yValores, `${item.integridadeDepois}%`, {
                fontSize: "17px",
                fontStyle: "bold",
                color: corDepois,
            })
            .setOrigin(0.5);

        // Barra gráfica de integridade (260px)
        const larguraBarra = 260;
        const alturaBarra = 10;
        const yBarra = yValores + 21;
        const xInicioBarra = xCentroCol2 - larguraBarra / 2;

        const barraGrafico = this.add.graphics();
        // Trilho de fundo
        barraGrafico.fillStyle(0x0e1711, 0.95);
        barraGrafico.fillRoundedRect(
            xInicioBarra,
            yBarra - alturaBarra / 2,
            larguraBarra,
            alturaBarra,
            4,
        );
        barraGrafico.lineStyle(1, 0x2b3d30, 0.8);
        barraGrafico.strokeRoundedRect(
            xInicioBarra,
            yBarra - alturaBarra / 2,
            larguraBarra,
            alturaBarra,
            4,
        );

        // Preenchimento com cor de saúde
        const proporcao = Phaser.Math.Clamp(item.integridadeDepois / 100, 0, 1);
        if (proporcao > 0) {
            let corPreenchimento = 0x38a853;
            if (item.integridadeDepois <= 20) {
                corPreenchimento = 0xbd3a42;
            } else if (item.integridadeDepois <= 50) {
                corPreenchimento = 0xcc962e;
            }

            barraGrafico.fillStyle(corPreenchimento, 1);
            barraGrafico.fillRoundedRect(
                xInicioBarra + 1,
                yBarra - alturaBarra / 2 + 1,
                Math.max(4, Math.round((larguraBarra - 2) * proporcao)),
                alturaBarra - 2,
                3,
            );
        }

        // Variação percentual
        const variacao = item.integridadeDepois - item.integridadeAntes;
        let textoVariacao = "= 0% (Sem Variação)";
        let corVariacao = "#aebca9";

        if (variacao > 0) {
            textoVariacao = `▲ +${variacao}% (Integridade Restaurada)`;
            corVariacao = "#6bee8f";
        } else if (variacao < 0) {
            textoVariacao = `▼ ${variacao}%`;
            corVariacao = "#ff8a93";
        }

        this.add
            .text(xCentroCol2, yBarra + 18, textoVariacao, {
                fontSize: "11px",
                fontStyle: "bold",
                color: corVariacao,
            })
            .setOrigin(0.5);

        // Coluna 3: baixas de aliados
        const larguraBox = 214;
        const alturaBox = altura - 24;
        const xBox = x + largura / 2 - larguraBox / 2 - 16;

        const baixas = item.baixas || { castores: 0, esquilos: 0, ursos: 0 };
        const totalBaixas =
            (baixas.castores || 0) +
            (baixas.esquilos || 0) +
            (baixas.ursos || 0);

        const temBaixas = totalBaixas > 0;
        const corBoxBg = temBaixas ? 0x221719 : 0x142017;
        const corBoxBorda = temBaixas ? 0x6e383c : 0x3c5443;

        const boxBaixas = this.add.graphics();
        boxBaixas.fillStyle(corBoxBg, 0.95);
        boxBaixas.fillRoundedRect(
            xBox - larguraBox / 2,
            y - alturaBox / 2,
            larguraBox,
            alturaBox,
            8,
        );
        boxBaixas.lineStyle(1.5, corBoxBorda, 0.95);
        boxBaixas.strokeRoundedRect(
            xBox - larguraBox / 2,
            y - alturaBox / 2,
            larguraBox,
            alturaBox,
            8,
        );

        // Título da Coluna: BAIXAS DE ALIADOS
        this.add
            .text(xBox, y - alturaBox / 2 + 13, "BAIXAS DE ALIADOS", {
                fontSize: "11px",
                fontStyle: "bold",
                color: temBaixas ? "#ff9c9c" : "#b0c2ad",
            })
            .setOrigin(0.5);

        // Linha divisória sutil abaixo do cabeçalho
        const linhaHeader = this.add.graphics();
        linhaHeader.lineStyle(1, corBoxBorda, 0.5);
        linhaHeader.lineBetween(
            xBox - larguraBox / 2 + 12,
            y - alturaBox / 2 + 24,
            xBox + larguraBox / 2 - 12,
            y - alturaBox / 2 + 24,
        );

        // Grid com os 3 animais: Castor, Esquilo, Urso
        const listaAnimais = [
            { tipo: "castores", nome: "Castor", mortos: baixas.castores || 0 },
            { tipo: "esquilos", nome: "Esquilo", mortos: baixas.esquilos || 0 },
            { tipo: "ursos", nome: "Urso", mortos: baixas.ursos || 0 },
        ];

        const larguraCardAnimal = 58;
        const alturaCardAnimal = 56;
        const espacamentoAnimal = 66;
        const yCards = y + 4;

        listaAnimais.forEach((animal, index) => {
            const xAnimal = xBox + (index - 1) * espacamentoAnimal;

            // Fundo do mini-card do animal
            const bgAnimal = this.add.graphics();
            const morreu = animal.mortos > 0;
            bgAnimal.fillStyle(morreu ? 0x33161a : 0x18271e, 0.95);
            bgAnimal.fillRoundedRect(
                xAnimal - larguraCardAnimal / 2,
                yCards - alturaCardAnimal / 2,
                larguraCardAnimal,
                alturaCardAnimal,
                6,
            );
            bgAnimal.lineStyle(1, morreu ? 0x8a383f : 0x384a3c, 0.9);
            bgAnimal.strokeRoundedRect(
                xAnimal - larguraCardAnimal / 2,
                yCards - alturaCardAnimal / 2,
                larguraCardAnimal,
                alturaCardAnimal,
                6,
            );

            // Ícone do animal
            const texKey = this.obterChaveTropa(animal.tipo);
            const xIcone = xAnimal;
            const yIcone = yCards - 9;
            const tamIcone = 30;

            if (
                this.textures &&
                (this.textures.exists(texKey) ||
                    this.textures.exists(animal.tipo.replace(/es$|s$/, "")))
            ) {
                const k = this.textures.exists(texKey)
                    ? texKey
                    : animal.tipo.replace(/es$|s$/, "");
                this.add
                    .image(xIcone, yIcone, k)
                    .setDisplaySize(tamIcone, tamIcone);
            } else {
                this.add
                    .text(xIcone, yIcone, animal.nome[0], {
                        fontSize: "16px",
                        fontStyle: "bold",
                        color: "#e2ecdc",
                    })
                    .setOrigin(0.5);
            }

            // Quantidade de mortes
            const textoMortes = morreu ? `-${animal.mortos}` : "0";
            const corMortes = morreu ? "#ff8a93" : "#7d9482";

            this.add
                .text(xAnimal, yCards + 16, textoMortes, {
                    fontSize: morreu ? "14px" : "13px",
                    fontStyle: "bold",
                    color: corMortes,
                    stroke: "#000000",
                    strokeThickness: morreu ? 2 : 1,
                })
                .setOrigin(0.5);
        });

        // Resumo geral na base do card
        const yRodapeCard = y + alturaBox / 2 - 10;
        if (temBaixas) {
            this.add
                .text(xBox, yRodapeCard, `Total: ${totalBaixas} baixa(s)`, {
                    fontSize: "10px",
                    fontStyle: "bold",
                    color: "#ff8a93",
                })
                .setOrigin(0.5);
        } else {
            this.add
                .text(xBox, yRodapeCard, "Nenhuma baixa sofrida", {
                    fontSize: "10px",
                    fontStyle: "bold",
                    color: "#6bee8f",
                })
                .setOrigin(0.5);
        }
    }

    desenharRodape() {
        const xCentro = 576;

        // Botão principal de ação
        criarBotaoSemIcone(this, {
            x: xCentro,
            y: 662,
            texto: this.fimDeJogo ? "VER RESULTADO FINAL" : "VOLTAR AO MAPA",
            largura: 280,
            altura: 46,
            tamanhoFonte: 15,
            aoClicar: () => {
                gerenciadorAudio.pararMusicaBatalhaERetomarTema(this);

                if (this.fimDeJogo) {
                    this.scene.start("CenaFimDeJogo");
                } else {
                    this.scene.start("CenaMapaEstrategico");
                }
            },
        });
    }

    desenharBadgeCentral(x, y, texto, corFundo, corBorda, corTexto) {
        const textoObj = this.add
            .text(x, y, texto, {
                fontSize: "13px",
                fontStyle: "bold",
                color: corTexto,
            })
            .setOrigin(0.5);

        const padH = 18;
        const padV = 6;
        const larg = textoObj.width + padH;
        const alt = textoObj.height + padV;

        const g = this.add.graphics();
        g.fillStyle(corFundo, 1);
        g.fillRoundedRect(x - larg / 2, y - alt / 2, larg, alt, 6);
        g.lineStyle(1.5, corBorda, 0.95);
        g.strokeRoundedRect(x - larg / 2, y - alt / 2, larg, alt, 6);

        textoObj.setDepth(2);
        g.setDepth(1);
    }

    desenharBadgeAlinhadoEsquerda(x, y, texto, corFundo, corBorda, corTexto) {
        const textoObj = this.add
            .text(x + 10, y, texto, {
                fontSize: "11px",
                fontStyle: "bold",
                color: corTexto,
            })
            .setOrigin(0, 0.5);

        const larg = textoObj.width + 20;
        const alt = 22;

        const g = this.add.graphics();
        g.fillStyle(corFundo, 1);
        g.fillRoundedRect(x, y - alt / 2, larg, alt, 5);
        g.lineStyle(1, corBorda, 0.95);
        g.strokeRoundedRect(x, y - alt / 2, larg, alt, 5);

        textoObj.setDepth(2);
        g.setDepth(1);
    }

    obterChaveTropa(tipo) {
        const mapa = {
            castores: "icone_castor",
            esquilos: "icone_esquilo",
            ursos: "icone_urso",
        };
        return mapa[tipo] || `icone_${tipo.replace(/es$|s$/, "")}`;
    }
}
