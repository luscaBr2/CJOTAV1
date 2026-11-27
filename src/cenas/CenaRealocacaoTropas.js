import { estadoDoJogo } from "../sistemas/EstadoDoJogo.js";
import { TIPOS_TROPA, ARMAS } from "../dados/dadosDoJogo.js";
import {
    criarBotaoSemIcone,
    criarIconePlaceholder,
    ICONES_TROPA,
    ICONES_ARMA,
} from "../interface/componentesUI.js";

// Realocação de tropas entre regiões vizinhas
export class CenaRealocacaoTropas extends Phaser.Scene {
    constructor() {
        super("CenaRealocacaoTropas");
    }

    init(dados) {
        this.idOrigem = dados.idOrigem;
    }

    create() {
        this.origem = estadoDoJogo.obterRegiao(this.idOrigem);
        this.destinoSelecionado = null;
        this.quantidadesTransferencia = Object.fromEntries(
            Object.keys(TIPOS_TROPA).map((tipo) => [tipo, 0]),
        );
        this.visuaisDasRegioes = new Map();
        this.objetosPainel = [];

        this.cameras.main.setBackgroundColor("#080c12");

        // Fundo do espaço atrás do planeta
        if (this.textures.exists("fundo_espaco")) {
            this.add.image(576, 360, "fundo_espaco").setDisplaySize(1152, 720);
        }

        this.add.text(28, 22, "REALOCAÇÃO DE TROPAS", {
            fontSize: "29px",
            fontStyle: "bold",
            color: "#f3edd2",
            stroke: "#000000",
            strokeThickness: 3,
        });

        this.add.text(28, 61, "Selecione a região que receberá as tropas", {
            fontSize: "19px",
            fontStyle: "bold",
            color: "#ffe28a",
            stroke: "#000000",
            strokeThickness: 2,
        });

        this.add.text(
            28,
            91,
            `Região doadora: ${this.origem.nome} (${Math.round(this.origem.integridadeDefesa)}% defesa)`,
            {
                fontSize: "15px",
                color: "#d8c77f",
                stroke: "#000000",
                strokeThickness: 2,
            },
        );

        this.desenharPlaneta();
        this.desenharRegioes();
        this.criarPainelLateral();
        this.mostrarInformacoesDaRegiao(this.origem, false);

        criarBotaoSemIcone(this, {
            x: 1030,
            y: 43,
            texto: "VOLTAR AO MAPA",
            largura: 205,
            aoClicar: () => this.scene.start("CenaMapaEstrategico"),
        });
    }

    desenharPlaneta() {
        this.centroPlaneta = { x: 380, y: 395 };

        this.add
            .circle(this.centroPlaneta.x, this.centroPlaneta.y, 292, 0x314fd6)
            .setStrokeStyle(4, 0x8da3ff, 0.45);

        const natureza = this.add.graphics();
        natureza.fillStyle(0x1f9f49, 0.55);
        natureza.fillCircle(this.centroPlaneta.x, this.centroPlaneta.y, 250);
        natureza.fillCircle(
            this.centroPlaneta.x - 70,
            this.centroPlaneta.y - 65,
            105,
        );
        natureza.fillCircle(
            this.centroPlaneta.x + 100,
            this.centroPlaneta.y + 25,
            100,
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

        for (let indice = 0; indice < 20; indice++) {
            const angulo = Phaser.Math.DegToRad(indice * 18);

            pontos.push({
                x: this.centroPlaneta.x + Math.cos(angulo) * 88,
                y: this.centroPlaneta.y + Math.sin(angulo) * 88,
            });
        }

        return pontos;
    }

    obterPontosDaRegiao(regiao) {
        if (regiao.ehBase) return this.criarPontosDaRepresa();
        if (regiao.anel === "externo") {
            return this.criarPontosDoSetor(regiao.indiceSetor, 210, 284);
        }
        return this.criarPontosDoSetor(regiao.indiceSetor, 98, 202);
    }

    obterPosicaoDoRotulo(regiao) {
        if (regiao.ehBase) return { ...this.centroPlaneta };

        const raio = regiao.anel === "externo" ? 248 : 150;
        const angulo = Phaser.Math.DegToRad(-90 + regiao.indiceSetor * 45);

        return {
            x: this.centroPlaneta.x + Math.cos(angulo) * raio,
            y: this.centroPlaneta.y + Math.sin(angulo) * raio,
        };
    }

    ehDestinoValido(regiao) {
        return (
            regiao.id !== this.origem.id &&
            regiao.dono === "animais" &&
            this.origem.vizinhos.includes(regiao.id)
        );
    }

    obterEstiloDaRegiao(regiao) {
        if (regiao.id === this.origem.id) {
            return { cor: 0xc99836, alfa: 0.8, borda: 0xffef9a, largura: 5 };
        }

        if (regiao.id === this.destinoSelecionado?.id) {
            return { cor: 0x438bd8, alfa: 0.85, borda: 0xd6f1ff, largura: 5 };
        }

        if (this.ehDestinoValido(regiao)) {
            return { cor: 0x3cbf67, alfa: 0.72, borda: 0xc8ffd4, largura: 4 };
        }

        if (regiao.dono === "humanos") {
            return { cor: 0x6e2930, alfa: 0.55, borda: 0xaa5b62, largura: 2 };
        }

        return { cor: 0x335d43, alfa: 0.42, borda: 0x76877a, largura: 2 };
    }

    desenharRegioes() {
        for (const regiao of estadoDoJogo.regioes) {
            const pontos = this.obterPontosDaRegiao(regiao);
            const pontosPlanos = pontos.flatMap((ponto) => [ponto.x, ponto.y]);
            const estilo = this.obterEstiloDaRegiao(regiao);

            const poligono = this.add
                .polygon(0, 0, pontosPlanos, estilo.cor, estilo.alfa)
                .setOrigin(0, 0)
                .setStrokeStyle(estilo.largura, estilo.borda, 1)
                .setInteractive(
                    new Phaser.Geom.Polygon(pontosPlanos),
                    Phaser.Geom.Polygon.Contains,
                );

            // Mesmo regiões inválidas exibem dados quando o mouse passa por cima.
            poligono.on("pointerover", () => {
                poligono.setAlpha(0.88);
                this.mostrarInformacoesDaRegiao(regiao, false);
            });

            poligono.on("pointerout", () => {
                poligono.setAlpha(1);

                if (this.destinoSelecionado) {
                    this.mostrarControlesDeTransferencia();
                } else {
                    this.mostrarInformacoesDaRegiao(this.origem, false);
                }
            });

            poligono.on("pointerdown", () => {
                if (this.ehDestinoValido(regiao)) {
                    this.selecionarDestino(regiao);
                } else if (regiao.id !== this.origem.id) {
                    this.mostrarAviso(
                        "Destino inválido: escolha uma região aliada vizinha à região doadora.",
                    );
                }
            });

            const posicao = this.obterPosicaoDoRotulo(regiao);
            let texto = `${Math.round(regiao.integridadeDefesa)}%`;

            if (regiao.id === this.origem.id) {
                texto = `ORIGEM\n${Math.round(regiao.integridadeDefesa)}%`;
            } else if (this.ehDestinoValido(regiao)) {
                texto = `DESTINO\n${Math.round(regiao.integridadeDefesa)}%`;
            }

            if (regiao.ehBase) {
                const prefixoBase =
                    regiao.id === this.origem.id
                        ? "ORIGEM\nREPRESA"
                        : this.ehDestinoValido(regiao)
                          ? "DESTINO\nREPRESA"
                          : "REPRESA";
                texto = `${prefixoBase}\n${Math.round(regiao.integridadeDefesa)}%`;
            }

            const rotulo = this.add
                .text(posicao.x, posicao.y, texto, {
                    fontSize: "11px",
                    fontStyle: "bold",
                    color: "#ffffff",
                    align: "center",
                    backgroundColor: "#111111aa",
                    padding: { x: 3, y: 2 },
                })
                .setOrigin(0.5);

            this.visuaisDasRegioes.set(regiao.id, { poligono, rotulo });
        }
    }

    criarPainelLateral() {
        // Painel ampliado para 396px de largura para manter o mesmo estilo e padrão da UI principal
        this.add
            .rectangle(939, 385, 396, 604, 0x141f17, 0.96)
            .setStrokeStyle(2, 0x6d7b68);

        this.tituloPainel = this.add
            .text(760, 104, "INFORMAÇÕES DA REGIÃO", {
                fontSize: "16px",
                fontStyle: "bold",
                color: "#f4eed5",
            })
            .setVisible(false);
    }

    limparObjetosDoPainel() {
        this.objetosPainel.forEach((objeto) => {
            if (objeto?.destroy) objeto.destroy();
        });
        this.objetosPainel = [];
    }

    obterChaveTropa(tipo) {
        const mapa = {
            castores: "icone_castor",
            esquilos: "icone_esquilo",
            ursos: "icone_urso",
        };
        return mapa[tipo] || `icone_${tipo.replace(/es$|s$/, "")}`;
    }

    desenharCardTropaInformativo(x, y, tipo, quantidade) {
        const largura = 110;
        const altura = 62;
        const raio = 8;

        const fundoCard = this.add.graphics();
        fundoCard.fillStyle(0x19271e, 0.96);
        fundoCard.fillRoundedRect(
            -largura / 2,
            -altura / 2,
            largura,
            altura,
            raio,
        );
        fundoCard.lineStyle(1, 0x486450, 0.9);
        fundoCard.strokeRoundedRect(
            -largura / 2,
            -altura / 2,
            largura,
            altura,
            raio,
        );
        fundoCard.setPosition(x, y);

        // Ícone ampliado (48x48) posicionado à esquerda
        const tamIcone = 48;
        const xIcone = x - 26;
        const yIcone = y;
        const texKey = this.obterChaveTropa(tipo);

        let elementoIcone;
        if (
            this.textures &&
            (this.textures.exists(texKey) ||
                this.textures.exists(tipo.replace(/es$|s$/, "")))
        ) {
            const k = this.textures.exists(texKey)
                ? texKey
                : tipo.replace(/es$|s$/, "");
            elementoIcone = this.add
                .image(xIcone, yIcone, k)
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

        // Quantidade destacada à direita da imagem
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

        this.objetosPainel.push(fundoCard, elementoIcone, textoQtd);
    }

    desenharSecaoArmasInformativa(xCentro, y, regiao) {
        const armasEquipadas = Object.entries(
            regiao.armasDoExercito || {},
        ).filter(([, quantidade]) => quantidade > 0);

        const temArma = armasEquipadas.length > 0;
        const largura = 358;
        const altura = 50;
        const raio = 8;

        const fundo = this.add.graphics();
        fundo.fillStyle(temArma ? 0x19281e : 0x152119, 0.96);
        fundo.fillRoundedRect(-largura / 2, -altura / 2, largura, altura, raio);
        fundo.lineStyle(1, temArma ? 0x4f7057 : 0x384a3c, 0.9);
        fundo.strokeRoundedRect(
            -largura / 2,
            -altura / 2,
            largura,
            altura,
            raio,
        );
        fundo.setPosition(xCentro, y);

        this.objetosPainel.push(fundo);

        if (temArma) {
            const [idArma, qtd] = armasEquipadas[0];
            const arma = ARMAS[idArma];
            const chaveAsset = `icone_${idArma.replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase()}`;

            let iconeArma;
            if (this.textures && this.textures.exists(chaveAsset)) {
                iconeArma = this.add
                    .image(xCentro - 146, y, chaveAsset)
                    .setDisplaySize(38, 38);
            } else {
                iconeArma = this.add
                    .text(xCentro - 146, y, ICONES_ARMA[idArma] || "⚔", {
                        fontSize: "20px",
                        fontStyle: "bold",
                        color: "#f4f0dc",
                    })
                    .setOrigin(0.5);
            }

            const textoNome = this.add.text(
                xCentro - 114,
                y - 10,
                `${arma.nome}`,
                {
                    fontSize: "14px",
                    fontStyle: "bold",
                    color: "#fff4d2",
                },
            );

            const textoQtd = this.add.text(
                xCentro - 114,
                y + 8,
                `${qtd} unidade(s) equipada(s) · Dano: ${arma.dano}`,
                {
                    fontSize: "12px",
                    color: "#b2c5ae",
                },
            );

            this.objetosPainel.push(iconeArma, textoNome, textoQtd);
        } else {
            const iconeVazio = this.add
                .text(xCentro - 146, y, "—", {
                    fontSize: "20px",
                    fontStyle: "bold",
                    color: "#6c7a69",
                })
                .setOrigin(0.5);

            const textoVazio = this.add
                .text(
                    xCentro - 114,
                    y,
                    "Nenhuma arma equipada neste território",
                    {
                        fontSize: "12px",
                        fontStyle: "italic",
                        color: "#83927f",
                    },
                )
                .setOrigin(0, 0.5);

            this.objetosPainel.push(iconeVazio, textoVazio);
        }
    }

    desenharCardTransferenciaTropa(tipo, y) {
        const xCentro = 939;
        const largura = 358;
        const altura = 64;
        const raio = 8;

        const fundoCard = this.add.graphics();
        fundoCard.fillStyle(0x19271e, 0.96);
        fundoCard.fillRoundedRect(
            -largura / 2,
            -altura / 2,
            largura,
            altura,
            raio,
        );
        fundoCard.lineStyle(1, 0x486450, 0.9);
        fundoCard.strokeRoundedRect(
            -largura / 2,
            -altura / 2,
            largura,
            altura,
            raio,
        );
        fundoCard.setPosition(xCentro, y);

        // Ícone do animal ampliado (48x48) posicionado à esquerda
        const tamIcone = 48;
        const xIcone = 790;
        const yIcone = y;
        const texKey = this.obterChaveTropa(tipo);

        let elementoIcone;
        if (
            this.textures &&
            (this.textures.exists(texKey) ||
                this.textures.exists(tipo.replace(/es$|s$/, "")))
        ) {
            const k = this.textures.exists(texKey)
                ? texKey
                : tipo.replace(/es$|s$/, "");
            elementoIcone = this.add
                .image(xIcone, yIcone, k)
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

        // Nome do animal e tropas disponíveis
        const textoNome = this.add.text(826, y - 11, TIPOS_TROPA[tipo].nome, {
            fontSize: "14px",
            fontStyle: "bold",
            color: "#fff4d2",
        });

        const textoDisponivel = this.add.text(
            826,
            y + 9,
            `Disponível: ${this.origem.tropas[tipo]}`,
            {
                fontSize: "12px",
                color: "#aeb9ab",
            },
        );

        const qtdAtual = this.quantidadesTransferencia[tipo];
        const podeDiminuir = qtdAtual > 0;
        const podeAumentar = qtdAtual < this.origem.tropas[tipo];

        // Botão de diminuir [-]
        const btnMenos = criarBotaoSemIcone(this, {
            x: 994,
            y,
            texto: "-",
            largura: 40,
            altura: 38,
            tamanhoFonte: 19,
            habilitado: podeDiminuir,
            cor: podeDiminuir ? 0x2e4033 : 0x222a24,
            corHover: 0x3d5444,
            corBorda: podeDiminuir ? 0x5a7a63 : 0x38443b,
            aoClicar: () => {
                this.quantidadesTransferencia[tipo] = Math.max(0, qtdAtual - 1);
                this.mostrarControlesDeTransferencia();
            },
        });

        // Quantidade no meio
        const textoQtd = this.add
            .text(1039, y, `${qtdAtual}`, {
                fontSize: "20px",
                fontStyle: "bold",
                color: qtdAtual > 0 ? "#fff6d9" : "#7d887a",
                stroke: "#000000",
                strokeThickness: 2,
            })
            .setOrigin(0.5);

        // Botão de aumentar [+]
        const btnMais = criarBotaoSemIcone(this, {
            x: 1083,
            y,
            texto: "+",
            largura: 40,
            altura: 38,
            tamanhoFonte: 19,
            habilitado: podeAumentar,
            cor: podeAumentar ? 0x2e4033 : 0x222a24,
            corHover: 0x3d5444,
            corBorda: podeAumentar ? 0x5a7a63 : 0x38443b,
            aoClicar: () => {
                this.quantidadesTransferencia[tipo] = Math.min(
                    this.origem.tropas[tipo],
                    qtdAtual + 1,
                );
                this.mostrarControlesDeTransferencia();
            },
        });

        this.objetosPainel.push(
            fundoCard,
            elementoIcone,
            textoNome,
            textoDisponivel,
            btnMenos,
            textoQtd,
            btnMais,
        );
    }

    mostrarInformacoesDaRegiao(regiao) {
        this.limparObjetosDoPainel();

        const xCentro = 939;
        const xEsquerda = 760;
        const xDireita = 1118;
        const destinoValido = this.ehDestinoValido(regiao);

        // 1. DIVISOR AUXILIAR
        const criarDivisor = (yDiv) => {
            const linha = this.add
                .line(0, 0, xEsquerda, yDiv, xDireita, yDiv, 0x334737, 0.75)
                .setOrigin(0);
            this.objetosPainel.push(linha);
        };

        // 2. CABEÇALHO: NOME DA REGIÃO E BADGE DE STATUS
        const textoNomeRegiao = this.add
            .text(xEsquerda, 104, regiao.nome.toUpperCase(), {
                fontSize: "16px",
                fontStyle: "bold",
                color: "#ffffff",
                wordWrap: { width: 200 },
            })
            .setOrigin(0, 0.5);

        let textoBadge = "DESTINO VÁLIDO";
        let corFundoBadge = 0x1d4428;
        let corBordaBadge = 0x3ca358;
        let corTextoBadge = "#68ea8b";

        if (regiao.id === this.origem.id) {
            textoBadge = "DOADORA";
            corFundoBadge = 0x483d18;
            corBordaBadge = 0xa38c35;
            corTextoBadge = "#ffe388";
        } else if (!destinoValido) {
            textoBadge = "NÃO RECEBE";
            corFundoBadge = 0x323a33;
            corBordaBadge = 0x5d685e;
            corTextoBadge = "#afb9ae";
        }

        const larguraBadge = 120;
        const alturaBadge = 26;
        const badgeFundo = this.add.graphics();
        badgeFundo.fillStyle(corFundoBadge, 0.95);
        badgeFundo.fillRoundedRect(
            -larguraBadge / 2,
            -alturaBadge / 2,
            larguraBadge,
            alturaBadge,
            6,
        );
        badgeFundo.lineStyle(1, corBordaBadge, 1);
        badgeFundo.strokeRoundedRect(
            -larguraBadge / 2,
            -alturaBadge / 2,
            larguraBadge,
            alturaBadge,
            6,
        );
        badgeFundo.setPosition(xDireita - larguraBadge / 2, 104);

        const badgeTexto = this.add
            .text(xDireita - larguraBadge / 2, 104, textoBadge, {
                fontSize: "11px",
                fontStyle: "bold",
                color: corTextoBadge,
            })
            .setOrigin(0.5);

        this.objetosPainel.push(textoNomeRegiao, badgeFundo, badgeTexto);
        criarDivisor(124);

        // 3. CONTROLE, INTEGRIDADE E FORÇA ESTRATÉGICA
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

        const textoForca = this.add.text(
            xEsquerda,
            159,
            `Força: ${estadoDoJogo.calcularPoderDasTropas(regiao)}`,
            {
                fontSize: "13px",
                fontStyle: "bold",
                color: "#ffea9f",
            },
        );

        const textoProducao = this.add.text(
            xCentro + 6,
            159,
            `Produção: +${regiao.producaoMadeira}m / +${regiao.producaoSucata}s`,
            {
                fontSize: "13px",
                color: "#c2d4be",
            },
        );

        this.objetosPainel.push(
            textoControle,
            textoControleValor,
            textoIntegridade,
            textoForca,
            textoProducao,
        );
        criarDivisor(180);

        // 4. SEÇÃO DE TROPAS (Total e Cards Horizontais com Ícone Ampliado)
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
        this.objetosPainel.push(tituloTropas);

        this.desenharCardTropaInformativo(
            815,
            238,
            "castores",
            regiao.tropas.castores || 0,
        );
        this.desenharCardTropaInformativo(
            939,
            238,
            "esquilos",
            regiao.tropas.esquilos || 0,
        );
        this.desenharCardTropaInformativo(
            1063,
            238,
            "ursos",
            regiao.tropas.ursos || 0,
        );
        criarDivisor(282);

        // 5. SEÇÃO DE ARMAS
        const armasEquipadas = Object.entries(
            regiao.armasDoExercito || {},
        ).filter(([, quantidade]) => quantidade > 0);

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
        this.objetosPainel.push(tituloArmas);

        this.desenharSecaoArmasInformativa(xCentro, 336, regiao);
        criarDivisor(374);

        // 6. SITUAÇÃO DE COMBATE
        const ataqueDaRegiao = estadoDoJogo.ataquesAtivos.find(
            (ataque) => ataque.idRegiao === regiao.id,
        );

        const yCombate = 422;
        const larguraCombate = 358;
        const alturaCombate = ataqueDaRegiao ? 66 : 54;
        const fundoCombate = this.add.graphics();

        fundoCombate.fillStyle(ataqueDaRegiao ? 0x2e1818 : 0x16231b, 0.96);
        fundoCombate.fillRoundedRect(
            -larguraCombate / 2,
            -alturaCombate / 2,
            larguraCombate,
            alturaCombate,
            8,
        );
        fundoCombate.lineStyle(1, ataqueDaRegiao ? 0x913b3b : 0x364b3d, 0.9);
        fundoCombate.strokeRoundedRect(
            -larguraCombate / 2,
            -alturaCombate / 2,
            larguraCombate,
            alturaCombate,
            8,
        );
        fundoCombate.setPosition(xCentro, yCombate);

        this.objetosPainel.push(fundoCombate);

        if (ataqueDaRegiao) {
            const chanceDefesa = estadoDoJogo.calcularChanceDefesaAutomatica(
                regiao,
                ataqueDaRegiao.forca,
            );
            let corChance = "#ff5555";
            if (chanceDefesa >= 70) corChance = "#55dd77";
            else if (chanceDefesa >= 40) corChance = "#ffcc44";

            const textoForcaInvasora = this.add.text(
                xEsquerda + 8,
                yCombate - 14,
                `Força invasora: ${ataqueDaRegiao.forca}`,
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

            this.objetosPainel.push(textoForcaInvasora, textoChance);
        } else {
            const textoSemAtaque = this.add.text(
                xEsquerda + 8,
                yCombate - 10,
                "Força invasora: Nenhuma detectada",
                {
                    fontSize: "13px",
                    color: "#95a593",
                },
            );

            const textoChanceNula = this.add.text(
                xEsquerda + 8,
                yCombate + 10,
                "Chance de defesa automática: —",
                {
                    fontSize: "13px",
                    color: "#728270",
                },
            );

            this.objetosPainel.push(textoSemAtaque, textoChanceNula);
        }

        // 7. CARD INFORMATIVO DE AÇÃO
        const yAcao = 510;
        const fundoAcao = this.add.graphics();
        fundoAcao.fillStyle(destinoValido ? 0x1d3624 : 0x222a24, 0.96);
        fundoAcao.fillRoundedRect(
            -larguraCombate / 2,
            -30,
            larguraCombate,
            60,
            8,
        );
        fundoAcao.lineStyle(1, destinoValido ? 0x3d784c : 0x475449, 0.9);
        fundoAcao.strokeRoundedRect(
            -larguraCombate / 2,
            -30,
            larguraCombate,
            60,
            8,
        );
        fundoAcao.setPosition(xCentro, yAcao);

        let textoInstrucao = "Esta região não pode receber tropas.";
        let corInstrucao = "#a8b5a7";

        if (regiao.id === this.origem.id) {
            textoInstrucao = "Região selecionada como origem da transferência.";
            corInstrucao = "#ffe28a";
        } else if (destinoValido) {
            textoInstrucao =
                "CLIQUE NO PLANETA NESTA REGIÃO\nPARA SELECIONAR COMO DESTINO";
            corInstrucao = "#6ee88f";
        }

        const textoDica = this.add
            .text(xCentro, yAcao, textoInstrucao, {
                fontSize: "12px",
                fontStyle: "bold",
                color: corInstrucao,
                align: "center",
                lineSpacing: 3,
            })
            .setOrigin(0.5);

        this.objetosPainel.push(fundoAcao, textoDica);
    }

    selecionarDestino(regiao) {
        this.destinoSelecionado = regiao;
        this.quantidadesTransferencia = Object.fromEntries(
            Object.keys(TIPOS_TROPA).map((tipo) => [tipo, 0]),
        );

        this.atualizarEstilosDoMapa();
        this.mostrarControlesDeTransferencia();
    }

    atualizarEstilosDoMapa() {
        for (const regiao of estadoDoJogo.regioes) {
            const visual = this.visuaisDasRegioes.get(regiao.id);
            if (!visual) continue;

            const estilo = this.obterEstiloDaRegiao(regiao);
            visual.poligono.setFillStyle(estilo.cor, estilo.alfa);
            visual.poligono.setStrokeStyle(estilo.largura, estilo.borda, 1);
        }
    }

    calcularPoderComTropas(regiao, tropasTemporarias) {
        const poderBase = Object.entries(tropasTemporarias).reduce(
            (soma, [tipo, quantidade]) =>
                soma + TIPOS_TROPA[tipo].poder * quantidade,
            0,
        );

        return Math.round(poderBase * (1 + regiao.bonusEquipamento * 0.12));
    }

    mostrarControlesDeTransferencia() {
        if (!this.destinoSelecionado) return;

        this.limparObjetosDoPainel();
        const destino = this.destinoSelecionado;
        const xCentro = 939;
        const xEsquerda = 760;
        const xDireita = 1118;

        // 1. CABEÇALHO DO PAINEL
        const titulo = this.add
            .text(xEsquerda, 104, "TRANSFERÊNCIA DE TROPAS", {
                fontSize: "16px",
                fontStyle: "bold",
                color: "#ffffff",
            })
            .setOrigin(0, 0.5);

        // 2. CARD DA ROTA DE TRANSFERÊNCIA (ORIGEM -> DESTINO)
        const yRota = 148;
        const fundoRota = this.add.graphics();
        fundoRota.fillStyle(0x19271e, 0.96);
        fundoRota.fillRoundedRect(-358 / 2, -27, 358, 54, 8);
        fundoRota.lineStyle(1, 0x486450, 0.9);
        fundoRota.strokeRoundedRect(-358 / 2, -27, 358, 54, 8);
        fundoRota.setPosition(xCentro, yRota);

        const defOrigemRota = Math.round(this.origem.integridadeDefesa);
        const defDestinoRota = Math.round(destino.integridadeDefesa);

        const textoRota = this.add
            .text(
                xCentro,
                yRota - 10,
                `${this.origem.nome} (${defOrigemRota}%)  ➔  ${destino.nome} (${defDestinoRota}%)`,
                {
                    fontSize: "14px",
                    fontStyle: "bold",
                    color: "#ffe28a",
                },
            )
            .setOrigin(0.5);

        const textoInstrucao = this.add
            .text(
                xCentro,
                yRota + 11,
                "Ajuste as tropas que deseja transferir:",
                {
                    fontSize: "12px",
                    color: "#b2c5ae",
                },
            )
            .setOrigin(0.5);

        this.objetosPainel.push(titulo, fundoRota, textoRota, textoInstrucao);

        // 3. CARDS DE CADA TROPA COM ÍCONE AMPLIADO E CONTROLES
        this.desenharCardTransferenciaTropa("castores", 218);
        this.desenharCardTransferenciaTropa("esquilos", 288);
        this.desenharCardTransferenciaTropa("ursos", 358);

        // 4. CÁLCULO DE IMPACTO DA TRANSFERÊNCIA
        const tropasOrigemDepois = { ...this.origem.tropas };
        const tropasDestinoDepois = { ...destino.tropas };

        for (const tipo of Object.keys(TIPOS_TROPA)) {
            tropasOrigemDepois[tipo] -= this.quantidadesTransferencia[tipo];
            tropasDestinoDepois[tipo] += this.quantidadesTransferencia[tipo];
        }

        const forcaOrigemDepois = this.calcularPoderComTropas(
            this.origem,
            tropasOrigemDepois,
        );

        const forcaDestinoDepois = this.calcularPoderComTropas(
            destino,
            tropasDestinoDepois,
        );

        const ataqueOrigem = estadoDoJogo.ataquesAtivos.find(
            (ataque) => ataque.idRegiao === this.origem.id,
        );

        const ataqueDestino = estadoDoJogo.ataquesAtivos.find(
            (ataque) => ataque.idRegiao === destino.id,
        );

        const chanceOrigemDepois = ataqueOrigem
            ? estadoDoJogo.calcularChanceDefesaPorForcas(
                  forcaOrigemDepois,
                  ataqueOrigem.forca,
              )
            : null;

        const chanceDestinoDepois = ataqueDestino
            ? estadoDoJogo.calcularChanceDefesaPorForcas(
                  forcaDestinoDepois,
                  ataqueDestino.forca,
              )
            : null;

        const totalTransferido = Object.values(
            this.quantidadesTransferencia,
        ).reduce((soma, q) => soma + q, 0);

        // 5. CARD DE IMPACTO / PRÉVIA
        const yPrevia = 452;
        const fundoPrevia = this.add.graphics();
        fundoPrevia.fillStyle(0x16231b, 0.96);
        fundoPrevia.fillRoundedRect(-358 / 2, -44, 358, 88, 8);
        fundoPrevia.lineStyle(1, 0x384c3e, 0.9);
        fundoPrevia.strokeRoundedRect(-358 / 2, -44, 358, 88, 8);
        fundoPrevia.setPosition(xCentro, yPrevia);

        const defOrigem = ataqueOrigem
            ? `${chanceOrigemDepois}%`
            : `${Math.round(this.origem.integridadeDefesa)}%`;

        const defDestino = ataqueDestino
            ? `${chanceDestinoDepois}%`
            : `${Math.round(destino.integridadeDefesa)}%`;

        const linhaOrigem = `Origem: Força ${estadoDoJogo.calcularPoderDasTropas(this.origem)} ➔ ${forcaOrigemDepois} (Defesa: ${defOrigem})`;
        const linhaDestino = `Destino: Força ${estadoDoJogo.calcularPoderDasTropas(destino)} ➔ ${forcaDestinoDepois} (Defesa: ${defDestino})`;

        const textoImpacto = this.add.text(
            xEsquerda + 10,
            yPrevia - 32,
            [
                linhaOrigem,
                linhaDestino,
                `Total selecionado: ${totalTransferido} tropas`,
            ].join("\n"),
            {
                fontSize: "12px",
                color: "#d3ddce",
                lineSpacing: 5,
            },
        );

        this.objetosPainel.push(fundoPrevia, textoImpacto);

        // 6. BOTÕES DE AÇÃO
        const podeConfirmar = totalTransferido > 0;
        const confirmar = criarBotaoSemIcone(this, {
            x: 848,
            y: 546,
            texto: "CONFIRMAR",
            largura: 174,
            altura: 44,
            tamanhoFonte: 13,
            habilitado: podeConfirmar,
            cor: podeConfirmar ? 0x2e4a3b : 0x243027,
            corHover: 0x3d634e,
            corBorda: podeConfirmar ? 0x6e9b82 : 0x3e4f42,
            aoClicar: () => this.confirmarTransferencia(),
        });

        const trocarDestino = criarBotaoSemIcone(this, {
            x: 1030,
            y: 546,
            texto: "TROCAR DESTINO",
            largura: 174,
            altura: 44,
            tamanhoFonte: 13,
            cor: 0x2b382d,
            corHover: 0x3c4f3f,
            corBorda: 0x56705c,
            aoClicar: () => {
                this.destinoSelecionado = null;
                this.quantidadesTransferencia = Object.fromEntries(
                    Object.keys(TIPOS_TROPA).map((tipo) => [tipo, 0]),
                );

                this.atualizarEstilosDoMapa();
                this.mostrarInformacoesDaRegiao(this.origem);
            },
        });

        this.objetosPainel.push(confirmar, trocarDestino);
    }

    confirmarTransferencia() {
        const total = Object.values(this.quantidadesTransferencia).reduce(
            (soma, quantidade) => soma + quantidade,
            0,
        );

        if (total <= 0) {
            this.mostrarAviso(
                "Selecione pelo menos uma tropa para transferir.",
            );
            return;
        }

        const sucesso = estadoDoJogo.realocarMultiplasTropas(
            this.origem.id,
            this.destinoSelecionado.id,
            this.quantidadesTransferencia,
        );

        if (!sucesso) {
            this.mostrarAviso("Não foi possível concluir a transferência.");
            return;
        }

        this.mostrarAviso(
            `Transferência concluída para ${this.destinoSelecionado.nome}.`,
        );

        this.time.delayedCall(650, () =>
            this.scene.start("CenaMapaEstrategico"),
        );
    }

    mostrarAviso(mensagem) {
        const aviso = this.add
            .text(576, 690, mensagem, {
                fontSize: "14px",
                color: "#fff5cf",
                backgroundColor: "#182119ee",
                padding: { x: 12, y: 7 },
            })
            .setOrigin(0.5)
            .setDepth(80);

        this.tweens.add({
            targets: aviso,
            alpha: 0,
            delay: 1300,
            duration: 400,
            onComplete: () => aviso.destroy(),
        });
    }
}
