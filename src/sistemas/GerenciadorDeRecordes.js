const CHAVE_STORAGE = "afterwood_recordes_txt";

// Gerenciador de recordes de sobrevivência
export class GerenciadorDeRecordes {
    // Retorna texto bruto salvo
    static obterTextoBruto() {
        return localStorage.getItem(CHAVE_STORAGE) || "";
    }

    // Converte o texto em lista ordenada por dias e robôs
    static obterListaRecordes() {
        const texto = this.obterTextoBruto();
        if (!texto || !texto.trim()) {
            return [];
        }

        const linhas = texto
            .split("\n")
            .filter((linha) => linha.trim().length > 0);
        const lista = [];

        for (const linha of linhas) {
            // Ignora linhas de cabeçalho ou comentários iniciados por '#'
            if (linha.startsWith("#")) continue;

            // Padrão de linha: POSICAO | NOME | DIAS | ROBOS | DATA
            const partes = linha.split("|").map((p) => p.trim());
            if (partes.length >= 4) {
                const dias = parseInt(partes[2].replace(/\D/g, ""), 10) || 0;
                const robos = parseInt(partes[3].replace(/\D/g, ""), 10) || 0;

                lista.push({
                    posicaoOriginal: partes[0],
                    nome: partes[1],
                    dias,
                    robos,
                    data: partes[4] || "",
                });
            }
        }

        // Ordena do maior número de dias para o menor (desempate por robôs destruídos)
        lista.sort((a, b) => {
            if (b.dias !== a.dias) {
                return b.dias - a.dias;
            }
            return b.robos - a.robos;
        });

        // Atualiza a numeração de posições (1º, 2º, 3º...)
        return lista.map((item, index) => ({
            ...item,
            posicao: `${index + 1}º`,
        }));
    }

    // Salva ou atualiza recorde do jogador
    static salvarRecorde(nomeJogador, diasSobrevividos, robosDestruidos = 0) {
        const nomeFinal = (nomeJogador || "Castor").trim() || "Castor";
        const diasFinal = Math.max(1, Math.floor(diasSobrevividos || 1));
        const robosFinal = Math.max(0, Math.floor(robosDestruidos || 0));
        const dataAtual = new Date().toLocaleDateString("pt-BR");

        const lista = this.obterListaRecordes();

        lista.push({
            nome: nomeFinal,
            dias: diasFinal,
            robos: robosFinal,
            data: dataAtual,
        });

        // Reordena do maior para o menor
        lista.sort((a, b) => {
            if (b.dias !== a.dias) {
                return b.dias - a.dias;
            }
            return b.robos - a.robos;
        });

        // Gera o conteúdo estruturado em formato TXT
        const cabecalho = [
            "# ================================================================",
            "# AFTERWOOD — TABELA OFICIAL DE RECORDES DE SOBREVIVÊNCIA",
            "# Formato: POSIÇÃO | NOME DO JOGADOR | DIAS SOBREVIVIDOS | ROBÔS DESTRUÍDOS | DATA",
            "# ================================================================",
        ];

        const linhasFormatadas = lista.map((item, index) => {
            const pos = `${index + 1}º`;
            return `${pos} | ${item.nome} | ${item.dias} dias | ${item.robos} robôs | ${item.data}`;
        });

        const conteudoTxtFinal = [...cabecalho, ...linhasFormatadas].join("\n");

        localStorage.setItem(CHAVE_STORAGE, conteudoTxtFinal);

        return lista.map((item, index) => ({
            ...item,
            posicao: `${index + 1}º`,
        }));
    }
}
