import { estadoDoJogo } from "../sistemas/EstadoDoJogo.js";
import { TIPOS_TROPA, ARMAS } from "../dados/dadosDoJogo.js";
import { gerenciadorAudio } from "../sistemas/GerenciadorAudio.js";
import {
    criarBotaoSemIcone,
    criarIconePlaceholder,
    ICONES_TROPA,
    ICONES_ARMA,
} from "../interface/componentesUI.js";

// Mapa estratégico: visão das regiões, tropas e invasões
export class CenaMapaEstrategico extends Phaser.Scene {
    constructor() {
        super("CenaMapaEstrategico");
    }

    create() {
        // Garante que a música tema esteja tocando no mapa estratégico
        gerenciadorAudio.tocarMusicaTema(this);

        estadoDoJogo.prepararDia();

        this.regiaoSelecionada = null;
        this.visuaisDasRegioes = new Map();
        this.objetosDeAcao = [];

        this.cameras.main.setBackgroundColor("#080c12");

        // Fundo do espaço atrás do planeta (substituindo o fundo azul)
        if (this.textures.exists("fundo_espaco")) {
            this.add
                .image(576, 360, "fundo_espaco")
                .setDisplaySize(1152, 720);
        }

        this.add.text(28, 22, `DIA ${estadoDoJogo.dia}`, {
            fontSize: "30px",
            fontStyle: "bold",
            color: "#f3edd2",
            stroke: "#000000",
            strokeThickness: 3,
        });

        this.textoRecursos = this.add.text(28, 62, "", {
            fontSize: "16px",
            color: "#d2dac9",
            stroke: "#000000",
            strokeThickness: 2,
        });

        this.desenharPlaneta();
        this.desenharRegioes();
        this.criarPainelLateral();
        this.atualizarTextoRecursos();

        // Botão SALVAR JOGO ao lado da Oficina
        criarBotaoSemIcone(this, {
            x: 885,
            y: 38,
            texto: "SALVAR JOGO",
            largura: 155,
            altura: 42,
            tamanhoFonte: 13,
            cor: 0x2e4a3b,
            corHover: 0x3d634e,
            corBorda: 0x6e9b82,
            aoClicar: () => {
                const salvou = estadoDoJogo.salvarPartida();
                this.mostrarAviso(
                    salvou
                        ? "Jogo salvo com sucesso!"
                        : "Erro ao salvar a partida.",
                );
            },
        });

        // Botão OFICINA
        criarBotaoSemIcone(this, {
            x: 1045,
            y: 38,
            texto: "OFICINA",
            largura: 135,
            altura: 42,
            tamanhoFonte: 13,
            aoClicar: () => this.scene.start("CenaOficina"),
        });
    }

    desenharPlaneta() {
        this.centroPlaneta = { x: 390, y: 380 };
        this.raioPlaneta = 300;

        this.add
            .circle(
                this.centroPlaneta.x,
                this.centroPlaneta.y,
                this.raioPlaneta,
                0x314fd6,
            )
            .setStrokeStyle(4, 0x8da3ff, 0.45);

        const natureza = this.add.graphics();
        natureza.fillStyle(0x1f9f49, 0.55);
        natureza.fillCircle(this.centroPlaneta.x, this.centroPlaneta.y, 260);
        natureza.fillCircle(
            this.centroPlaneta.x - 75,
            this.centroPlaneta.y - 70,
            110,
        );
        natureza.fillCircle(
            this.centroPlaneta.x + 105,
            this.centroPlaneta.y + 30,
            105,
        );
    }

    criarPontosDoSetor(indiceSetor, raioInterno, raioExterno) {
        const anguloCentral = -90 + indiceSetor * 45;
        const anguloInicial = anguloCentral - 22.5;
        const anguloFinal = anguloCentral + 22.5;
        const pontos = [];
        const subdivisoes = 5;

        for (let passo = 0; passo <= subdivisoes; passo++) {
            const porcentagem = passo / subdivisoes;
            const angulo = Phaser.Math.Linear(
                anguloInicial,
                anguloFinal,
                porcentagem,
            );
            const radianos = Phaser.Math.DegToRad(angulo);

            pontos.push({
                x: this.centroPlaneta.x + Math.cos(radianos) * raioExterno,
                y: this.centroPlaneta.y + Math.sin(radianos) * raioExterno,
            });
        }

        for (let passo = subdivisoes; passo >= 0; passo--) {
            const porcentagem = passo / subdivisoes;
            const angulo = Phaser.Math.Linear(
                anguloInicial,
                anguloFinal,
                porcentagem,
            );
            const radianos = Phaser.Math.DegToRad(angulo);

            pontos.push({
                x: this.centroPlaneta.x + Math.cos(radianos) * raioInterno,
                y: this.centroPlaneta.y + Math.sin(radianos) * raioInterno,
            });
        }

        return pontos;
    }

    criarPontosDaRepresa() {
        const pontos = [];
        const quantidade = 20;
        const raio = 92;

        for (let indice = 0; indice < quantidade; indice++) {
            const angulo = Phaser.Math.DegToRad((360 / quantidade) * indice);
            pontos.push({
                x: this.centroPlaneta.x + Math.cos(angulo) * raio,
                y: this.centroPlaneta.y + Math.sin(angulo) * raio,
            });
        }

        return pontos;
    }

    obterPontosDaRegiao(regiao) {
        if (regiao.ehBase) return this.criarPontosDaRepresa();
        if (regiao.anel === "externo") {
            return this.criarPontosDoSetor(regiao.indiceSetor, 215, 292);
        }
        return this.criarPontosDoSetor(regiao.indiceSetor, 102, 207);
    }

    obterCorDaRegiao(regiao) {
        if (regiao.dono === "humanos") return 0x7d2930;
        if (regiao.status === "sob_ataque") return 0xc74a3c;
        if (regiao.ehBase) return 0xd9b44a;
        if (regiao.anel === "interno") return 0x2f9e52;
        return 0x38b85d;
    }

    obterConfiguracaoDaBorda(regiao) {
        if (regiao.status === "sob_ataque") {
            return { largura: 4, cor: 0xffe76a, alfa: 1 };
        }
        if (regiao.dono === "humanos") {
            return { largura: 3, cor: 0xff7f7f, alfa: 0.9 };
        }
        if (regiao.ehBase) {
            return { largura: 4, cor: 0x17140c, alfa: 1 };
        }
        return { largura: 2, cor: 0xdcebd8, alfa: 0.72 };
    }

    obterPosicaoDoRotulo(regiao) {
        if (regiao.ehBase) return { ...this.centroPlaneta };

        const raio = regiao.anel === "externo" ? 255 : 155;
        const angulo = Phaser.Math.DegToRad(-90 + regiao.indiceSetor * 45);

        return {
            x: this.centroPlaneta.x + Math.cos(angulo) * raio,
            y: this.centroPlaneta.y + Math.sin(angulo) * raio,
        };
    }

    desenharRegioes() {
        for (const regiao of estadoDoJogo.regioes) {
            const pontos = this.obterPontosDaRegiao(regiao);
            const pontosPlanos = pontos.flatMap((ponto) => [ponto.x, ponto.y]);
            const borda = this.obterConfiguracaoDaBorda(regiao);

            const poligono = this.add
                .polygon(
                    0,
                    0,
                    pontosPlanos,
                    this.obterCorDaRegiao(regiao),
                    0.62,
                )
                .setOrigin(0, 0)
                .setStrokeStyle(borda.largura, borda.cor, borda.alfa)
                .setInteractive(
                    new Phaser.Geom.Polygon(pontosPlanos),
                    Phaser.Geom.Polygon.Contains,
                );

            poligono.on("pointerover", () => {
                poligono.setAlpha(0.82);
                this.mostrarNomeAoPassarMouse(regiao);
            });

            poligono.on("pointerout", () => {
                poligono.setAlpha(1);
                this.textoFlutuante?.destroy();
            });

            poligono.on("pointerdown", () => this.selecionarRegiao(regiao.id));

            const posicaoRotulo = this.obterPosicaoDoRotulo(regiao);
            const textoRotulo = regiao.ehBase
                ? `REPRESA\n${Math.round(regiao.integridadeDefesa)}%`
                : `${Math.round(regiao.integridadeDefesa)}%`;

            const rotulo = this.add
                .text(posicaoRotulo.x, posicaoRotulo.y, textoRotulo, {
                    fontSize: regiao.ehBase ? "11px" : "13px",
                    fontStyle: "bold",
                    color: "#ffffff",
                    align: "center",
                    backgroundColor: "#11111199",
                    padding: { x: 4, y: 2 },
                })
                .setOrigin(0.5);

            this.visuaisDasRegioes.set(regiao.id, { poligono, rotulo });
        }
    }

    mostrarNomeAoPassarMouse(regiao) {
        this.textoFlutuante?.destroy();

        this.textoFlutuante = this.add
            .text(
                this.centroPlaneta.x,
                112,
                `${regiao.nome} · Integridade ${regiao.integridadeDefesa}%`,
                {
                    fontSize: "17px",
                    fontStyle: "bold",
                    color: "#ffffff",
                    backgroundColor: "#17221ddd",
                    padding: { x: 9, y: 5 },
                },
            )
            .setOrigin(0.5)
            .setDepth(30);
    }

    criarPainelLateral() {
        // Painel ampliado para 396px de largura para ótima visibilidade dos ícones
        this.painel = this.add
            .rectangle(939, 385, 396, 604, 0x141f17, 0.96)
            .setStrokeStyle(2, 0x6d7b68);

        this.tituloPainel = this.add
            .text(939, 120, "SELECIONE UMA REGIÃO", {
                fontSize: "19px",
                fontStyle: "bold",
                color: "#f4eed5",
            })
            .setOrigin(0.5);

        this.corpoPainel = this.add
            .text(
                939,
                170,
                "Clique em um setor do planeta para ver status, tropas, armas e opções de combate.",
                {
                    fontSize: "14px",
                    color: "#d3ddce",
                    align: "center",
                    lineSpacing: 4,
                    wordWrap: { width: 330 },
                },
            )
            .setOrigin(0.5, 0);
    }

    limparAcoesDoPainel() {
        this.objetosDeAcao.forEach((objeto) => objeto.destroy());
        this.objetosDeAcao = [];
    }

    obterTextoDeArmasDaRegiao(regiao) {
        const linhas = Object.entries(regiao.armasDoExercito || {})
            .filter(([, quantidade]) => quantidade > 0)
            .map(
                ([idArma, quantidade]) =>
                    `[${ICONES_ARMA[idArma]}] ${ARMAS[idArma].nome}: ${quantidade}`,
            );

        return linhas.length > 0
            ? linhas.join("\n")
            : "Nenhuma arma especial entregue";
    }

    desenharCardTropa(x, y, tipo, quantidade) {
        const largura = 110;
        const altura = 62;
        const raio = 8;

        const fundoCard = this.add.graphics();
        fundoCard.fillStyle(0x19271e, 0.96);
        fundoCard.fillRoundedRect(-largura / 2, -altura / 2, largura, altura, raio);
        fundoCard.lineStyle(1, 0x486450, 0.9);
        fundoCard.strokeRoundedRect(-largura / 2, -altura / 2, largura, altura, raio);
        fundoCard.setPosition(x, y);

        // Ícone ampliado (48x48) posicionado à esquerda do espaço reservado
        const tamIcone = 48;
        const xIcone = x - 26;
        const yIcone = y;
        const mapaChavesTropa = {
            castores: ["icone_castor", "castor", "icone_castores"],
            esquilos: ["icone_esquilo", "esquilo", "icone_esquilos"],
            ursos: ["icone_urso", "urso", "icone_ursos"],
        };
        const chavesPossiveis = mapaChavesTropa[tipo] || [
            `icone_${tipo.replace(/es$|s$/, "")}`,
            tipo.replace(/es$|s$/, ""),
            `icone_${tipo}`,
            tipo,
        ];

        const texKey = chavesPossiveis.find(
            (k) => this.textures && this.textures.exists(k),
        );

        let elementoIcone;
        if (texKey) {
            elementoIcone = this.add
                .image(xIcone, yIcone, texKey)
                .setDisplaySize(tamIcone, tamIcone);
        } else {
            elementoIcone = this.add
                .text(xIcone, yIcone, ICONES_TROPA[tipo] || "T", {
                    fontSize: "22px",
                    fontStyle: "bold",
                    color: "#e2ecdc",
                })
                .setOrigin(0.5);
        }

        // Quantidade de tropas posicionada à direita da imagem
        const xTexto = x + 25;
        const textoQtd = this.add
            .text(xTexto, y, `${quantidade}`, {
                fontSize: "20px",
                fontStyle: "bold",
                color: quantidade > 0 ? "#fff6d9" : "#7d887a",
                stroke: "#000000",
                strokeThickness: 2,
            })
            .setOrigin(0.5);

        this.objetosDeAcao.push(fundoCard, elementoIcone, textoQtd);
    }

    desenharSecaoArmas(xCentro, y, regiao) {
        const armasEquipadas = Object.entries(regiao.armasDoExercito || {})
            .filter(([, quantidade]) => quantidade > 0);

        const temArma = armasEquipadas.length > 0;
        const largura = 358;
        const altura = 50;
        const raio = 8;

        const fundo = this.add.graphics();
        fundo.fillStyle(temArma ? 0x19281e : 0x152119, 0.96);
        fundo.fillRoundedRect(-largura / 2, -altura / 2, largura, altura, raio);
        fundo.lineStyle(1, temArma ? 0x4f7057 : 0x384a3c, 0.9);
        fundo.strokeRoundedRect(-largura / 2, -altura / 2, largura, altura, raio);
        fundo.setPosition(xCentro, y);

        this.objetosDeAcao.push(fundo);

        if (temArma) {
            const [idArma, qtd] = armasEquipadas[0];
            const arma = ARMAS[idArma];
            const chaveAsset = `icone_${idArma.replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase()}`;

            let iconeArma;
            if (this.textures && this.textures.exists(chaveAsset)) {
                iconeArma = this.add.image(xCentro - 146, y, chaveAsset).setDisplaySize(38, 38);
            } else {
                iconeArma = this.add.text(xCentro - 146, y, ICONES_ARMA[idArma] || "⚔", {
                    fontSize: "20px",
                    fontStyle: "bold",
                    color: "#f4f0dc",
                }).setOrigin(0.5);
            }

            const textoNome = this.add.text(xCentro - 114, y - 10, `${arma.nome}`, {
                fontSize: "14px",
                fontStyle: "bold",
                color: "#fff4d2",
            });

            const textoQtd = this.add.text(
                xCentro - 114,
                y + 8,
                `${qtd} unidade(s) equipada(s) · Dano: ${arma.dano}`,
                {
                    fontSize: "12px",
                    color: "#b2c5ae",
                },
            );

            this.objetosDeAcao.push(iconeArma, textoNome, textoQtd);
        } else {
            const iconeVazio = this.add.text(xCentro - 146, y, "—", {
                fontSize: "20px",
                fontStyle: "bold",
                color: "#6c7a69",
            }).setOrigin(0.5);

            const textoVazio = this.add.text(
                xCentro - 114,
                y,
                "Nenhuma arma equipada neste território",
                {
                    fontSize: "12px",
                    fontStyle: "italic",
                    color: "#83927f",
                },
            ).setOrigin(0, 0.5);

            this.objetosDeAcao.push(iconeVazio, textoVazio);
        }
    }

    selecionarRegiao(idRegiao) {
        this.regiaoSelecionada = estadoDoJogo.obterRegiao(idRegiao);
        this.limparAcoesDoPainel();

        // Oculta textos provisórios quando uma região é selecionada
        this.tituloPainel.setVisible(false);
        this.corpoPainel.setVisible(false);

        const regiao = this.regiaoSelecionada;
        const ataque = estadoDoJogo.ataquesAtivos.find(
            (item) => item.idRegiao === idRegiao,
        );

        const xCentro = 939;
        const xEsquerda = 760;
        const xDireita = 1118;

        // 1. LINHA DE DIVISÃO AUXILIAR
        const criarDivisor = (yDiv) => {
            const linha = this.add.line(0, 0, xEsquerda, yDiv, xDireita, yDiv, 0x334737, 0.75).setOrigin(0);
            this.objetosDeAcao.push(linha);
        };

        // 2. CABEÇALHO: NOME DA REGIÃO E BADGE DE STATUS
        const textoNomeRegiao = this.add.text(
            xEsquerda,
            104,
            regiao.nome.toUpperCase(),
            {
                fontSize: "16px",
                fontStyle: "bold",
                color: "#ffffff",
                wordWrap: { width: 220 },
            },
        ).setOrigin(0, 0.5);

        let textoBadge = "SEGURO";
        let corFundoBadge = 0x1d4428;
        let corBordaBadge = 0x3ca358;
        let corTextoBadge = "#68ea8b";

        if (regiao.status === "sob_ataque") {
            textoBadge = "SOB ATAQUE";
            corFundoBadge = 0x4d1c1c;
            corBordaBadge = 0xa83838;
            corTextoBadge = "#ff7d7d";
        } else if (regiao.dono === "humanos") {
            textoBadge = "OCUPADO";
            corFundoBadge = 0x4d2d18;
            corBordaBadge = 0xa86030;
            corTextoBadge = "#ffa866";
        }

        const larguraBadge = 110;
        const alturaBadge = 26;
        const badgeFundo = this.add.graphics();
        badgeFundo.fillStyle(corFundoBadge, 0.95);
        badgeFundo.fillRoundedRect(-larguraBadge / 2, -alturaBadge / 2, larguraBadge, alturaBadge, 6);
        badgeFundo.lineStyle(1, corBordaBadge, 1);
        badgeFundo.strokeRoundedRect(-larguraBadge / 2, -alturaBadge / 2, larguraBadge, alturaBadge, 6);
        badgeFundo.setPosition(xDireita - larguraBadge / 2, 104);

        const badgeTexto = this.add.text(xDireita - larguraBadge / 2, 104, textoBadge, {
            fontSize: "11px",
            fontStyle: "bold",
            color: corTextoBadge,
        }).setOrigin(0.5);

        this.objetosDeAcao.push(textoNomeRegiao, badgeFundo, badgeTexto);
        criarDivisor(124);

        // 3. CONTROLE, INTEGRIDADE E AMEAÇA
        const donoTexto = regiao.dono === "animais" ? "Animais" : "Robôs";
        const corDono = regiao.dono === "animais" ? "#62d680" : "#ff7070";

        const textoControle = this.add.text(xEsquerda, 137, "Controle: ", {
            fontSize: "13px",
            color: "#a8b8a4",
        });
        const textoControleValor = this.add.text(
            xEsquerda + textoControle.width,
            137,
            donoTexto,
            {
                fontSize: "13px",
                fontStyle: "bold",
                color: corDono,
            },
        );

        const textoIntegridade = this.add.text(
            xCentro + 6,
            137,
            `Integridade: ${Math.round(regiao.integridadeDefesa)}%`,
            {
                fontSize: "13px",
                fontStyle: "bold",
                color: "#e6edd8",
            },
        );

        const nomesAmeaca = ["Nenhuma", "Baixa", "Média", "Alta", "Crítica"];
        const coresAmeaca = ["#5cd677", "#98e063", "#e0bf43", "#e07a38", "#ff4a4a"];
        const textoAmeaca = this.add.text(xEsquerda, 159, "Ameaça: ", {
            fontSize: "13px",
            color: "#a8b8a4",
        });
        const textoAmeacaValor = this.add.text(
            xEsquerda + textoAmeaca.width,
            159,
            nomesAmeaca[regiao.nivelAmeaca] || "Nenhuma",
            {
                fontSize: "13px",
                fontStyle: "bold",
                color: coresAmeaca[regiao.nivelAmeaca] || "#5cd677",
            },
        );

        this.objetosDeAcao.push(
            textoControle,
            textoControleValor,
            textoIntegridade,
            textoAmeaca,
            textoAmeacaValor,
        );
        criarDivisor(180);

        // 4. SEÇÃO DE TROPAS (Total e Cards de Castor, Esquilo, Urso)
        const totalTropas = estadoDoJogo.contarTropas(regiao);
        const tituloTropas = this.add.text(
            xEsquerda,
            192,
            `Tropas (Total: ${totalTropas})`,
            {
                fontSize: "14px",
                fontStyle: "bold",
                color: "#f4eed5",
            },
        );
        this.objetosDeAcao.push(tituloTropas);

        this.desenharCardTropa(815, 238, "castores", regiao.tropas.castores || 0);
        this.desenharCardTropa(939, 238, "esquilos", regiao.tropas.esquilos || 0);
        this.desenharCardTropa(1063, 238, "ursos", regiao.tropas.ursos || 0);
        criarDivisor(282);

        // 5. SEÇÃO DE ARMAS
        const armasEquipadas = Object.entries(regiao.armasDoExercito || {})
            .filter(([, quantidade]) => quantidade > 0);

        const temArma = armasEquipadas.length > 0;
        const nomeArmaTitulo = temArma
            ? `${ARMAS[armasEquipadas[0][0]]?.nome || armasEquipadas[0][0]}${armasEquipadas[0][1] > 1 ? ` x${armasEquipadas[0][1]}` : ""}`
            : "Nenhuma";

        const tituloArmas = this.add.text(
            xEsquerda,
            295,
            `Armas (${nomeArmaTitulo})`,
            {
                fontSize: "14px",
                fontStyle: "bold",
                color: "#f4eed5",
            },
        );
        this.objetosDeAcao.push(tituloArmas);

        this.desenharSecaoArmas(xCentro, 336, regiao);
        criarDivisor(374);

        // 6. FORÇA E PRODUÇÃO
        const textoForca = this.add.text(
            xEsquerda,
            386,
            `Força: ${estadoDoJogo.calcularPoderDasTropas(regiao)}`,
            {
                fontSize: "14px",
                fontStyle: "bold",
                color: "#ffea9f",
            },
        );

        const textoProducao = this.add.text(
            xEsquerda,
            409,
            `Produção: +${regiao.producaoMadeira} madeira | +${regiao.producaoSucata} sucata`,
            {
                fontSize: "13px",
                fontStyle: "bold",
                color: "#c2d4be",
            },
        );
        this.objetosDeAcao.push(textoForca, textoProducao);
        criarDivisor(436);

        // 7. SEÇÃO DE COMBATE / AMEAÇA INVASORA
        const yCombate = 478;
        const larguraCombate = 358;
        const alturaCombate = ataque ? 66 : 56;
        const fundoCombate = this.add.graphics();

        fundoCombate.fillStyle(ataque ? 0x2e1818 : 0x16231b, 0.96);
        fundoCombate.fillRoundedRect(-larguraCombate / 2, -alturaCombate / 2, larguraCombate, alturaCombate, 8);
        fundoCombate.lineStyle(1, ataque ? 0x913b3b : 0x364b3d, 0.9);
        fundoCombate.strokeRoundedRect(-larguraCombate / 2, -alturaCombate / 2, larguraCombate, alturaCombate, 8);
        fundoCombate.setPosition(xCentro, yCombate);

        this.objetosDeAcao.push(fundoCombate);

        if (ataque) {
            const chanceDefesa = estadoDoJogo.calcularChanceDefesaAutomatica(regiao, ataque.forca);
            let corChance = "#ff5555";
            if (chanceDefesa >= 70) corChance = "#55dd77";
            else if (chanceDefesa >= 40) corChance = "#ffcc44";

            const textoForcaInvasora = this.add.text(
                xEsquerda + 8,
                yCombate - 14,
                `Força invasora: ${ataque.forca}`,
                {
                    fontSize: "14px",
                    fontStyle: "bold",
                    color: "#ff7b7b",
                },
            );

            const textoChance = this.add.text(
                xEsquerda + 8,
                yCombate + 10,
                `Chance de defesa automática: ${chanceDefesa}%`,
                {
                    fontSize: "13px",
                    fontStyle: "bold",
                    color: corChance,
                },
            );

            this.objetosDeAcao.push(textoForcaInvasora, textoChance);
        } else {
            const textoSemAtaque = this.add.text(
                xEsquerda + 8,
                yCombate - 11,
                "Força invasora: Nenhuma detectada",
                {
                    fontSize: "13px",
                    color: "#95a593",
                },
            );

            const textoChanceNula = this.add.text(
                xEsquerda + 8,
                yCombate + 9,
                "Chance de defesa automática: —",
                {
                    fontSize: "13px",
                    color: "#728270",
                },
            );

            this.objetosDeAcao.push(textoSemAtaque, textoChanceNula);
        }

        // 8. BOTÕES DE AÇÃO
        if (regiao.dono === "animais") {
            const botaoRealocar = criarBotaoSemIcone(this, {
                x: 848,
                y: 546,
                texto: "REALOCAR TROPAS",
                largura: 172,
                altura: 42,
                tamanhoFonte: 12,
                aoClicar: () =>
                    this.scene.start("CenaRealocacaoTropas", {
                        idOrigem: regiao.id,
                    }),
            });

            const botaoEquipar = criarBotaoSemIcone(this, {
                x: 1030,
                y: 546,
                texto: "EQUIPAR TROPA",
                largura: 172,
                altura: 42,
                tamanhoFonte: 12,
                aoClicar: () => this.abrirModalDeEquipamento(),
            });

            this.objetosDeAcao.push(botaoRealocar, botaoEquipar);

            if (regiao.status === "sob_ataque") {
                const botaoDefender = criarBotaoSemIcone(this, {
                    x: xCentro,
                    y: 610,
                    texto: "DEFENDER TERRITÓRIO",
                    largura: 358,
                    altura: 46,
                    tamanhoFonte: 15,
                    cor: 0x82291e,
                    corHover: 0xa8392c,
                    corBorda: 0xd95747,
                    aoClicar: () => this.iniciarDefesa(),
                });
                this.objetosDeAcao.push(botaoDefender);
            }
        } else {
            const textoOcupado = this.add.text(
                xCentro,
                570,
                "Território ocupado pelos robôs.\nLibere esta área em combate!",
                {
                    fontSize: "14px",
                    fontStyle: "bold",
                    color: "#ffa866",
                    align: "center",
                },
            ).setOrigin(0.5);
            this.objetosDeAcao.push(textoOcupado);
        }
    }

    abrirModalDeEquipamento() {
        const regiao = this.regiaoSelecionada;

        const armasDisponiveis = Object.keys(ARMAS).filter((idArma) => {
            const quantidade = estadoDoJogo.inventario[idArma] || 0;
            const ehUnicaEquipada =
                idArma === estadoDoJogo.armaEquipada && quantidade === 1;

            return quantidade > 0 && !ehUnicaEquipada;
        });

        if (armasDisponiveis.length === 0) {
            this.mostrarAviso(
                "Nenhuma arma pode ser entregue sem desarmar o castor.",
            );
            return;
        }

        let indiceArma = 0;
        let elementosDinamicos = [];
        const objetosModal = [];

        // 1. Sombra de fundo escurecido
        const sombra = this.add
            .rectangle(576, 360, 1152, 720, 0x000000, 0.75)
            .setInteractive()
            .setDepth(50);
        objetosModal.push(sombra);

        // 2. Painel central estilizado
        const painel = this.add
            .rectangle(576, 360, 500, 430, 0x141f17, 0.98)
            .setStrokeStyle(2, 0x6d7b68)
            .setDepth(51);
        objetosModal.push(painel);

        // 3. Título e território
        const titulo = this.add
            .text(576, 172, "EQUIPAR TROPA", {
                fontSize: "22px",
                fontStyle: "bold",
                color: "#f4efd6",
            })
            .setOrigin(0.5)
            .setDepth(52);

        const subtitulo = this.add
            .text(576, 198, `Região: ${regiao.nome}`, {
                fontSize: "13px",
                color: "#a4b6a1",
            })
            .setOrigin(0.5)
            .setDepth(52);

        const divisorTopo = this.add
            .line(0, 0, 366, 218, 786, 218, 0x384a3c, 0.8)
            .setOrigin(0)
            .setDepth(52);

        const divisorBaixo = this.add
            .line(0, 0, 366, 460, 786, 460, 0x384a3c, 0.8)
            .setOrigin(0)
            .setDepth(52);

        objetosModal.push(titulo, subtitulo, divisorTopo, divisorBaixo);

        // 4. Botão de seta para esquerda [<]
        const btnAnterior = criarBotaoSemIcone(this, {
            x: 460,
            y: 295,
            texto: "◄",
            largura: 48,
            altura: 48,
            tamanhoFonte: 20,
            profundidade: 54,
            cor: 0x223024,
            corHover: 0x314635,
            corBorda: 0x54755d,
            aoClicar: () => {
                indiceArma =
                    (indiceArma - 1 + armasDisponiveis.length) %
                    armasDisponiveis.length;
                atualizarPrevia();
            },
        });
        objetosModal.push(btnAnterior);

        // 5. Botão de seta para direita [>]
        const btnSeguinte = criarBotaoSemIcone(this, {
            x: 692,
            y: 295,
            texto: "►",
            largura: 48,
            altura: 48,
            tamanhoFonte: 20,
            profundidade: 54,
            cor: 0x223024,
            corHover: 0x314635,
            corBorda: 0x54755d,
            aoClicar: () => {
                indiceArma = (indiceArma + 1) % armasDisponiveis.length;
                atualizarPrevia();
            },
        });
        objetosModal.push(btnSeguinte);

        const fechar = () => {
            elementosDinamicos.forEach((o) => o?.destroy?.());
            elementosDinamicos = [];
            objetosModal.forEach((o) => o?.destroy?.());
        };

        // 6. Botão EQUIPAR TROPA
        const btnEquipar = criarBotaoSemIcone(this, {
            x: 486,
            y: 495,
            texto: "EQUIPAR TROPA",
            largura: 180,
            altura: 44,
            tamanhoFonte: 13,
            profundidade: 54,
            cor: 0x2e4a3b,
            corHover: 0x3d634e,
            corBorda: 0x6e9b82,
            aoClicar: () => {
                const idArma = armasDisponiveis[indiceArma];
                if (estadoDoJogo.entregarArmaAoExercito(regiao.id, idArma)) {
                    fechar();
                    this.selecionarRegiao(regiao.id);
                    this.atualizarTextoRecursos();
                    this.mostrarAviso("Arma entregue ao exército.");
                }
            },
        });
        objetosModal.push(btnEquipar);

        // 7. Botão CANCELAR
        const btnCancelar = criarBotaoSemIcone(this, {
            x: 666,
            y: 495,
            texto: "CANCELAR",
            largura: 140,
            altura: 44,
            tamanhoFonte: 13,
            profundidade: 54,
            cor: 0x353a35,
            corHover: 0x485248,
            corBorda: 0x6d7b68,
            aoClicar: () => fechar(),
        });
        objetosModal.push(btnCancelar);

        const atualizarPrevia = () => {
            elementosDinamicos.forEach((o) => o?.destroy?.());
            elementosDinamicos = [];

            const idArma = armasDisponiveis[indiceArma];
            const arma = ARMAS[idArma];
            const assetKey = `icone_${idArma.replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase()}`;

            // Nome da arma em destaque acima do ícone
            const textoNomeArma = this.add
                .text(576, 235, arma.nome.toUpperCase(), {
                    fontSize: "17px",
                    fontStyle: "bold",
                    color: "#ffe388",
                })
                .setOrigin(0.5)
                .setDepth(53);
            elementosDinamicos.push(textoNomeArma);

            // Moldura estilizada do ícone grande da arma
            const tamIcone = 96;
            const moldura = this.add.graphics().setDepth(52);
            moldura.fillStyle(0x19271e, 0.98);
            moldura.fillRoundedRect(
                576 - (tamIcone + 12) / 2,
                295 - (tamIcone + 12) / 2,
                tamIcone + 12,
                tamIcone + 12,
                10,
            );
            moldura.lineStyle(1.5, 0x54755d, 0.95);
            moldura.strokeRoundedRect(
                576 - (tamIcone + 12) / 2,
                295 - (tamIcone + 12) / 2,
                tamIcone + 12,
                tamIcone + 12,
                10,
            );
            elementosDinamicos.push(moldura);

            // Imagem grande da arma (96x96)
            let imgArma;
            if (this.textures && this.textures.exists(assetKey)) {
                imgArma = this.add
                    .image(576, 295, assetKey)
                    .setDisplaySize(tamIcone, tamIcone)
                    .setDepth(53);
            } else {
                imgArma = this.add
                    .text(576, 295, ICONES_ARMA[idArma] || "⚔", {
                        fontSize: "44px",
                        fontStyle: "bold",
                        color: "#f4f0dc",
                    })
                    .setOrigin(0.5)
                    .setDepth(53);
            }
            elementosDinamicos.push(imgArma);

            // Card das estatísticas (Quantidade, Dano e Aumento de Força na Defesa)
            const fundoStats = this.add.graphics().setDepth(52);
            fundoStats.fillStyle(0x18241b, 0.96);
            fundoStats.fillRoundedRect(576 - 165, 404 - 43, 330, 86, 8);
            fundoStats.lineStyle(1, 0x445e4c, 0.9);
            fundoStats.strokeRoundedRect(576 - 165, 404 - 43, 330, 86, 8);
            elementosDinamicos.push(fundoStats);

            const textoQuantidade = this.add
                .text(
                    576,
                    380,
                    `Quantidade: ${estadoDoJogo.inventario[idArma]}`,
                    {
                        fontSize: "15px",
                        fontStyle: "bold",
                        color: "#ffffff",
                    },
                )
                .setOrigin(0.5)
                .setDepth(53);

            const textoDano = this.add
                .text(576, 404, `Dano: ${arma.dano}`, {
                    fontSize: "15px",
                    fontStyle: "bold",
                    color: "#ffcc66",
                })
                .setOrigin(0.5)
                .setDepth(53);

            // Cálculo do ganho de força que esta arma trará para a defesa da região
            const forcaAtual = estadoDoJogo.calcularPoderDasTropas(regiao);
            const poderBase = Object.entries(regiao.tropas).reduce(
                (soma, [tipo, qtd]) => soma + TIPOS_TROPA[tipo].poder * qtd,
                0,
            );
            const novoBonusEquip =
                regiao.bonusEquipamento + arma.nivelTecnologico;
            const forcaComArma = Math.round(
                poderBase * (1 + novoBonusEquip * 0.12),
            );
            const ganhoForca = forcaComArma - forcaAtual;
            const porcentagemBonus = arma.nivelTecnologico * 12;

            const rotuloForca =
                ganhoForca > 0
                    ? `Aumento de Força: +${ganhoForca} (+${porcentagemBonus}%)`
                    : `Aumento de Força: +${porcentagemBonus}%`;

            const textoForcaDefesa = this.add
                .text(576, 428, rotuloForca, {
                    fontSize: "15px",
                    fontStyle: "bold",
                    color: "#6ee88f",
                })
                .setOrigin(0.5)
                .setDepth(53);

            elementosDinamicos.push(
                textoQuantidade,
                textoDano,
                textoForcaDefesa,
            );
        };

        atualizarPrevia();
    }

    iniciarDefesa() {
        if (
            !this.regiaoSelecionada ||
            this.regiaoSelecionada.status !== "sob_ataque"
        ) {
            return;
        }

        estadoDoJogo.idRegiaoSelecionada = this.regiaoSelecionada.id;

        this.scene.start("CenaBatalha", {
            idRegiao: this.regiaoSelecionada.id,
        });
    }

    atualizarTextoRecursos() {
        const recursos = estadoDoJogo.recursos;

        this.textoRecursos.setText(
            `Madeira: ${recursos.madeira}   |   ` +
                `Sucata: ${recursos.sucata}   |   ` +
                `Núcleos: ${recursos.nucleos}`,
        );
    }

    mostrarAviso(mensagem) {
        const aviso = this.add
            .text(576, 675, mensagem, {
                fontSize: "15px",
                color: "#fff6cf",
                backgroundColor: "#172019dd",
                padding: { x: 12, y: 7 },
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
