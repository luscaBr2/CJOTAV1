// Componentes visuais reutilizáveis

// Raio padrão das bordas dos botões
export const RAIO_BORDA_BOTAO_PADRAO = 10;

// Cria ícone com asset ou fallback textual
export function criarIconePlaceholder(
    cena,
    x,
    y,
    simbolo = "ICO",
    tamanho = 32,
    opcoes = {},
) {
    const profundidade = opcoes.profundidade ?? 1;
    const chaveAsset = opcoes.chaveAsset ?? null;
    const raioBorda = opcoes.raioBorda ?? 6;

    // Usa imagem real se existir
    if (chaveAsset && cena.textures && cena.textures.exists(chaveAsset)) {
        const imagem = cena.add
            .image(x, y, chaveAsset)
            .setDisplaySize(tamanho, tamanho)
            .setDepth(profundidade);

        return {
            fundo: imagem,
            texto: {
                // Mantemos um objeto compatível com o restante da interface.
                // setText() não precisa fazer nada quando o ícone já é uma imagem.
                setText() {},
                destroy() {},
            },
            imagem,
            usandoAssetReal: true,
        };
    }

    const corFundo = opcoes.corFundo ?? 0x202a22;
    const corBorda = opcoes.corBorda ?? 0x80907c;
    const corTexto = opcoes.corTexto ?? "#f4f0dc";

    const fundo = cena.add.graphics().setDepth(profundidade);
    fundo.fillStyle(corFundo, 0.96);
    fundo.fillRoundedRect(
        -tamanho / 2,
        -tamanho / 2,
        tamanho,
        tamanho,
        raioBorda,
    );
    fundo.lineStyle(1, corBorda, 1);
    fundo.strokeRoundedRect(
        -tamanho / 2,
        -tamanho / 2,
        tamanho,
        tamanho,
        raioBorda,
    );
    fundo.setPosition(x, y);

    const texto = cena.add
        .text(x, y, simbolo, {
            fontSize: `${Math.max(10, Math.floor(tamanho * 0.42))}px`,
            fontStyle: "bold",
            color: corTexto,
            align: "center",
        })
        .setOrigin(0.5)
        .setDepth(profundidade + 0.01);

    return {
        fundo,
        texto,
        imagem: null,
        usandoAssetReal: false,
    };
}

// Botão com texto centralizado (compatibilidade)
export function criarBotaoComIcone(cena, configuracao) {
    const botao = criarBotaoSemIcone(cena, configuracao);

    return {
        fundo: botao.fundo,
        rotulo: botao.rotulo,
        iconeFundo: null,
        iconeTexto: null,
        destroy() {
            botao.destroy();
        },
    };
}

// Botão padrão com texto e hover
export function criarBotaoSemIcone(cena, configuracao) {
    const {
        x,
        y,
        texto,
        aoClicar,
        largura = 190,
        altura = 44,
        raioBorda = RAIO_BORDA_BOTAO_PADRAO,
        espessuraBorda = 1,
        cor = 0x3d5842,
        corHover = 0x55765a,
        corBorda = 0x8fa187,
        profundidade = 20,
        tamanhoFonte = 13,
        habilitado = true,
    } = configuracao;

    const fundo = cena.add.graphics().setDepth(profundidade);

    const desenharFundo = (corPreenchimento, corLinha) => {
        fundo.clear();
        fundo.fillStyle(corPreenchimento, habilitado ? 1 : 0.72);
        fundo.fillRoundedRect(
            -largura / 2,
            -altura / 2,
            largura,
            altura,
            raioBorda,
        );
        if (espessuraBorda > 0) {
            fundo.lineStyle(
                espessuraBorda,
                habilitado ? corLinha : 0x626862,
                1,
            );
            fundo.strokeRoundedRect(
                -largura / 2,
                -altura / 2,
                largura,
                altura,
                raioBorda,
            );
        }
    };

    fundo.setPosition(x, y);
    desenharFundo(habilitado ? cor : 0x353a35, corBorda);

    // Método de compatibilidade
    fundo.setFillStyle = (novaCor) => desenharFundo(novaCor, corBorda);

    const rotulo = cena.add
        .text(x, y, texto, {
            fontSize: `${tamanhoFonte}px`,
            fontStyle: "bold",
            color: habilitado ? "#fff6da" : "#9da39c",
            align: "center",
        })
        .setOrigin(0.5)
        .setDepth(profundidade + 1);

    if (habilitado) {
        const areaClique = new Phaser.Geom.Rectangle(
            -largura / 2,
            -altura / 2,
            largura,
            altura,
        );
        fundo.setInteractive(areaClique, Phaser.Geom.Rectangle.Contains);
        if (fundo.input) {
            fundo.input.cursor = "pointer";
        }
        fundo.on("pointerdown", aoClicar);
        fundo.on("pointerover", () => desenharFundo(corHover, corBorda));
        fundo.on("pointerout", () => desenharFundo(cor, corBorda));
    }

    return {
        fundo,
        rotulo,
        destroy() {
            fundo.destroy();
            rotulo.destroy();
        },
    };
}

export const ICONES_TROPA = {
    castores: "C",
    esquilos: "E",
    ursos: "U",
};

export const ICONES_ARMA = {
    clava: "CL",
    lanca: "LR",
    marteloPulso: "MP",
};
