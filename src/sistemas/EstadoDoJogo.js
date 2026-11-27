import { MODELOS_REGIAO, ARMAS, TIPOS_TROPA } from "../dados/dadosDoJogo.js";

// Estado global da partida persistido entre as cenas
class EstadoDoJogo {
    constructor() {
        this.reiniciarPartida();
    }

    criarTropasIniciais(regiao, indice) {
        if (regiao.ehBase) {
            return { castores: 12, esquilos: 10, ursos: 6 };
        }

        if (regiao.anel === "interno") {
            return {
                castores: 5 + (indice % 2),
                esquilos: 6 + (indice % 3),
                ursos: 3 + (indice % 2),
            };
        }

        return {
            castores: 4 + (indice % 2),
            esquilos: 5 + (indice % 3),
            ursos: 2 + (indice % 2),
        };
    }

    criarRegistroDeArmasDoExercito() {
        return Object.fromEntries(
            Object.keys(ARMAS).map((idArma) => [idArma, 0]),
        );
    }

    reiniciarPartida() {
        this.dia = 1;
        this.nomeJogador = this.nomeJogador || "Castor";

        this.recursos = {
            madeira: 60,
            sucata: 12,
            nucleos: 0,
        };

        this.inventario = {
            clava: 1,
            lanca: 0,
            marteloPulso: 0,
        };

        this.armaEquipada = "clava";

        this.estatisticas = {
            robosDestruidos: 0,
            regioesDefendidas: 0,
            regioesDefendidasSemJogador: 0,
            regioesPerdidas: 0,
            madeiraColetada: 0,
            sucataColetada: 0,
            nucleosColetados: 0,
            aliadosPerdidos: 0,
        };

        this.regioes = MODELOS_REGIAO.map((modelo, indice) => ({
            ...structuredClone(modelo),
            dono: "animais",
            status: "seguro",
            nivelAmeaca: 0,
            bonusEquipamento: 0,
            integridadeDefesa: 100,
            tropas: this.criarTropasIniciais(modelo, indice),
            armasDoExercito: this.criarRegistroDeArmasDoExercito(),
        }));

        this.ataquesAtivos = [];
        this.diaPreparado = false;
        this.idRegiaoSelecionada = null;
        this.ultimoRelatorioBatalha = null;
    }

    obterRegiao(id) {
        return this.regioes.find((regiao) => regiao.id === id);
    }

    contarTropas(regiao) {
        return Object.values(regiao.tropas).reduce(
            (soma, quantidade) => soma + quantidade,
            0,
        );
    }

    calcularPoderDasTropas(regiao) {
        const poderBase = Object.entries(regiao.tropas).reduce(
            (soma, [tipo, quantidade]) => {
                return soma + TIPOS_TROPA[tipo].poder * quantidade;
            },
            0,
        );

        return Math.round(poderBase * (1 + regiao.bonusEquipamento * 0.12));
    }

    // Chance de defesa automática: (forçaAliada / forçaInimiga)^2 * 100
    calcularChanceDefesaPorForcas(forcaAliada, forcaInimiga) {
        if (forcaAliada <= 0) return 0;
        if (forcaInimiga <= 0) return 100;
        if (forcaAliada >= forcaInimiga) return 100;

        const proporcao = forcaAliada / forcaInimiga;
        return Phaser.Math.Clamp(Math.round(proporcao ** 2 * 100), 0, 99);
    }

    calcularChanceDefesaAutomatica(regiao, forcaInimiga) {
        return this.calcularChanceDefesaPorForcas(
            this.calcularPoderDasTropas(regiao),
            forcaInimiga,
        );
    }

    coletarRecursosDoDia() {
        let madeira = 0;
        let sucata = 0;

        for (const regiao of this.regioes) {
            if (regiao.dono !== "animais") continue;
            madeira += regiao.producaoMadeira;
            sucata += regiao.producaoSucata;
        }

        this.recursos.madeira += madeira;
        this.recursos.sucata += sucata;
        this.estatisticas.madeiraColetada += madeira;
        this.estatisticas.sucataColetada += sucata;

        return { madeira, sucata };
    }

    criarForcaDeAtaque(indiceExtra = 0) {
        const base = 50 + this.dia * 20;
        const variacao = Phaser.Math.Between(-10, 12);

        return Math.max(50, base + variacao + indiceExtra * 12);
    }

    atualizarNivelDeAmeaca(regiao, forcaAtaque) {
        regiao.nivelAmeaca =
            forcaAtaque >= 430
                ? 4
                : forcaAtaque >= 310
                  ? 3
                  : forcaAtaque >= 210
                    ? 2
                    : 1;
    }

    obterCandidatosParaNovoAtaque() {
        const regioesHumanas = this.regioes.filter(
            (regiao) => regiao.dono === "humanos",
        );

        const idsJaAtacados = new Set(
            this.ataquesAtivos.map((ataque) => ataque.idRegiao),
        );

        if (regioesHumanas.length === 0) {
            return this.regioes.filter(
                (regiao) =>
                    regiao.anel === "externo" &&
                    regiao.dono === "animais" &&
                    !idsJaAtacados.has(regiao.id),
            );
        }

        const idsCandidatos = new Set();

        for (const regiaoHumana of regioesHumanas) {
            for (const idVizinho of regiaoHumana.vizinhos) {
                const vizinho = this.obterRegiao(idVizinho);

                if (
                    vizinho &&
                    vizinho.dono === "animais" &&
                    !idsJaAtacados.has(vizinho.id)
                ) {
                    idsCandidatos.add(vizinho.id);
                }
            }
        }

        return [...idsCandidatos].map((id) => this.obterRegiao(id));
    }

    garantirFrentesDeAtaque() {
        const quantidadeDesejada = this.dia === 1 ? 1 : this.dia <= 3 ? 2 : 3;
        const faltam = Math.max(
            0,
            quantidadeDesejada - this.ataquesAtivos.length,
        );

        if (faltam === 0) return;

        const candidatos = this.obterCandidatosParaNovoAtaque();
        Phaser.Utils.Array.Shuffle(candidatos);

        candidatos.slice(0, faltam).forEach((regiao, indice) => {
            const forca = this.criarForcaDeAtaque(indice);

            regiao.status = "sob_ataque";
            this.atualizarNivelDeAmeaca(regiao, forca);

            this.ataquesAtivos.push({
                idRegiao: regiao.id,
                forca,
            });
        });
    }

    prepararDia() {
        if (this.diaPreparado) return;

        this.coletarRecursosDoDia();
        this.garantirFrentesDeAtaque();
        this.diaPreparado = true;
    }

    podePagar(custo) {
        return (
            this.recursos.madeira >= custo.madeira &&
            this.recursos.sucata >= custo.sucata &&
            this.recursos.nucleos >= custo.nucleos
        );
    }

    fabricarArma(idArma) {
        const arma = ARMAS[idArma];

        if (!arma || !this.podePagar(arma.custo)) {
            return false;
        }

        this.recursos.madeira -= arma.custo.madeira;
        this.recursos.sucata -= arma.custo.sucata;
        this.recursos.nucleos -= arma.custo.nucleos;

        this.inventario[idArma] = (this.inventario[idArma] || 0) + 1;

        return true;
    }

    equiparArma(idArma) {
        if ((this.inventario[idArma] || 0) <= 0) return false;

        this.armaEquipada = idArma;
        return true;
    }

    entregarArmaAoExercito(idRegiao, idArma) {
        const regiao = this.obterRegiao(idRegiao);

        if (
            !regiao ||
            regiao.dono !== "animais" ||
            (this.inventario[idArma] || 0) <= 0
        ) {
            return false;
        }

        if (idArma === this.armaEquipada && this.inventario[idArma] <= 1) {
            return false;
        }

        this.inventario[idArma]--;
        regiao.bonusEquipamento += ARMAS[idArma].nivelTecnologico;

        regiao.armasDoExercito[idArma] =
            (regiao.armasDoExercito[idArma] || 0) + 1;

        return true;
    }

    realocarTropas(idOrigem, idDestino, tipoTropa, quantidade) {
        return this.realocarMultiplasTropas(idOrigem, idDestino, {
            [tipoTropa]: quantidade,
        });
    }

    // Move tropas entre regiões vizinhas
    realocarMultiplasTropas(idOrigem, idDestino, quantidadesPorTipo) {
        const origem = this.obterRegiao(idOrigem);
        const destino = this.obterRegiao(idDestino);

        if (!origem || !destino) return false;
        if (origem.dono !== "animais") return false;
        if (destino.dono !== "animais") return false;
        if (!origem.vizinhos.includes(idDestino)) return false;

        let totalMovido = 0;

        for (const tipoTropa of Object.keys(TIPOS_TROPA)) {
            const quantidade = Math.max(
                0,
                Math.floor(quantidadesPorTipo[tipoTropa] || 0),
            );

            const disponivel = origem.tropas[tipoTropa] || 0;

            if (quantidade > disponivel) {
                return false;
            }

            totalMovido += quantidade;
        }

        if (totalMovido <= 0) return false;

        for (const tipoTropa of Object.keys(TIPOS_TROPA)) {
            const quantidade = Math.max(
                0,
                Math.floor(quantidadesPorTipo[tipoTropa] || 0),
            );

            origem.tropas[tipoTropa] -= quantidade;
            destino.tropas[tipoTropa] += quantidade;
        }

        return true;
    }

    registrarBaixaAliada(idRegiao, tipoTropa) {
        const regiao = this.obterRegiao(idRegiao);

        if (!regiao || !regiao.tropas[tipoTropa]) return;

        regiao.tropas[tipoTropa] = Math.max(0, regiao.tropas[tipoTropa] - 1);

        this.estatisticas.aliadosPerdidos++;
    }

    removerAtaqueDaRegiao(idRegiao) {
        this.ataquesAtivos = this.ataquesAtivos.filter(
            (ataque) => ataque.idRegiao !== idRegiao,
        );
    }

    conquistarRegiaoPelosHumanos(regiao) {
        if (regiao.dono === "humanos") return;

        regiao.integridadeDefesa = 0;
        regiao.dono = "humanos";
        regiao.status = "ocupado";
        regiao.nivelAmeaca = 4;

        this.estatisticas.regioesPerdidas++;
        this.removerAtaqueDaRegiao(regiao.id);

        if (regiao.ehBase) return;

        // Caso ainda exista alguma tropa na região conquistada, uma pequena
        // parcela tenta recuar para o primeiro território aliado vizinho.
        const destinoRecuo = regiao.vizinhos
            .map((id) => this.obterRegiao(id))
            .find((vizinho) => vizinho && vizinho.dono === "animais");

        if (!destinoRecuo) return;

        for (const tipo of Object.keys(regiao.tropas)) {
            const sobreviventes = Math.floor(regiao.tropas[tipo] * 0.35);

            destinoRecuo.tropas[tipo] += sobreviventes;
            regiao.tropas[tipo] = 0;
        }
    }

    // Redistribui tropas sobreviventes após derrota
    redistribuirTropasSobreviventesAposDerrota(
        idRegiaoOrigem,
        ataquesDoMomento,
    ) {
        const origem = this.obterRegiao(idRegiaoOrigem);

        if (!origem) {
            return {
                totalRecuado: 0,
                destinos: [],
            };
        }

        let destinos = ataquesDoMomento
            .filter((ataque) => ataque.idRegiao !== idRegiaoOrigem)
            .map((ataque) => this.obterRegiao(ataque.idRegiao))
            .filter((regiao) => regiao && regiao.dono === "animais");

        if (destinos.length === 0) {
            destinos = origem.vizinhos
                .map((id) => this.obterRegiao(id))
                .filter((regiao) => regiao && regiao.dono === "animais");
        }

        if (destinos.length === 0) {
            return {
                totalRecuado: 0,
                destinos: [],
            };
        }

        let totalRecuado = 0;

        for (const tipoTropa of Object.keys(TIPOS_TROPA)) {
            const quantidade = origem.tropas[tipoTropa] || 0;

            origem.tropas[tipoTropa] = 0;
            totalRecuado += quantidade;

            // Distribuição equilibrada: cada unidade vai para um destino por vez.
            for (let indice = 0; indice < quantidade; indice++) {
                const destino = destinos[indice % destinos.length];
                destino.tropas[tipoTropa]++;
            }
        }

        return {
            totalRecuado,
            destinos: destinos.map((regiao) => regiao.id),
        };
    }

    // Resolve defesa automática de uma frente sem o jogador
    resolverFrenteSemJogador(ataque) {
        const regiao = this.obterRegiao(ataque.idRegiao);

        if (!regiao || regiao.dono !== "animais") {
            return null;
        }

        const integridadeAntes = regiao.integridadeDefesa;
        const forcaAliada = this.calcularPoderDasTropas(regiao);
        const forcaInimiga = ataque.forca;
        const tropasAntes = { ...regiao.tropas };
        const baixas = { castores: 0, esquilos: 0, ursos: 0 };

        const chanceDefesa = this.calcularChanceDefesaPorForcas(
            forcaAliada,
            forcaInimiga,
        );

        // --------------------------------------------------------------
        // NENHUMA FORÇA DEFENSIVA
        // --------------------------------------------------------------
        // 0 de força = 0% de chance de defesa = domínio imediato dos robôs.
        if (forcaAliada <= 0) {
            this.conquistarRegiaoPelosHumanos(regiao);

            return {
                idRegiao: regiao.id,
                nomeRegiao: regiao.nome,
                integridadeAntes,
                integridadeDepois: regiao.integridadeDefesa,
                foiRegiaoJogada: false,
                defendeuSemJogador: false,
                foiConquistada: true,
                chanceDefesaAutomatica: 0,
                forcaAliada,
                forcaInimiga,
                resultado: "SEM TROPAS — CONQUISTADA",
                baixas,
            };
        }

        // Se a força aliada alcança ou supera a inimiga, a defesa é garantida.
        const defendeuSozinha =
            chanceDefesa >= 100 || Phaser.Math.Between(1, 100) <= chanceDefesa;

        if (defendeuSozinha) {
            regiao.status = "seguro";
            regiao.nivelAmeaca = 0;

            this.removerAtaqueDaRegiao(regiao.id);

            this.estatisticas.regioesDefendidas++;
            this.estatisticas.regioesDefendidasSemJogador++;

            // Se o confronto foi apertado (< 80%), pode haver 1 baixa em combate
            if (chanceDefesa < 80) {
                let baixasRestantes = 1;
                for (const tipo of ["esquilos", "castores", "ursos"]) {
                    if (baixasRestantes > 0 && regiao.tropas[tipo] > 0) {
                        regiao.tropas[tipo]--;
                        baixas[tipo]++;
                        baixasRestantes--;
                        this.estatisticas.aliadosPerdidos++;
                    }
                }
            }

            return {
                idRegiao: regiao.id,
                nomeRegiao: regiao.nome,
                integridadeAntes,
                integridadeDepois: regiao.integridadeDefesa,
                foiRegiaoJogada: false,
                defendeuSemJogador: true,
                foiConquistada: false,
                chanceDefesaAutomatica: chanceDefesa,
                forcaAliada,
                forcaInimiga,
                resultado: "DEFENDIDA PELAS TROPAS",
                baixas,
            };
        }

        // Se a defesa falhar, perde integridade
        const proporcaoDeForca = Phaser.Math.Clamp(
            forcaAliada / Math.max(1, forcaInimiga),
            0,
            1,
        );

        const reducaoPorResistencia = Math.floor(proporcaoDeForca * 7);

        const perdaBase = Phaser.Math.Between(25, 40);

        const perdaFinal = Math.max(19, perdaBase - reducaoPorResistencia);

        regiao.integridadeDefesa = Math.max(
            0,
            regiao.integridadeDefesa - perdaFinal,
        );

        if (regiao.integridadeDefesa <= 0) {
            // Região conquistada: tropas sofrem baixas pesadas (65%)
            for (const tipo of Object.keys(tropasAntes)) {
                const total = tropasAntes[tipo] || 0;
                const sobreviventes = Math.floor(total * 0.35);
                const mortos = total - sobreviventes;
                baixas[tipo] = mortos;
            }
            this.conquistarRegiaoPelosHumanos(regiao);
        } else {
            // Defesa deteriorada: sofre 1 a 2 baixas
            let baixasRestantes = Phaser.Math.Between(1, 2);
            for (const tipo of ["esquilos", "castores", "ursos"]) {
                while (baixasRestantes > 0 && regiao.tropas[tipo] > 0) {
                    regiao.tropas[tipo]--;
                    baixas[tipo]++;
                    baixasRestantes--;
                    this.estatisticas.aliadosPerdidos++;
                }
            }
        }

        return {
            idRegiao: regiao.id,
            nomeRegiao: regiao.nome,
            integridadeAntes,
            integridadeDepois: regiao.integridadeDefesa,
            foiRegiaoJogada: false,
            defendeuSemJogador: false,
            foiConquistada: regiao.dono === "humanos",
            chanceDefesaAutomatica: chanceDefesa,
            forcaAliada,
            forcaInimiga,
            resultado:
                regiao.dono === "humanos"
                    ? "CONQUISTADA"
                    : "DEFESA DETERIORADA",
            baixas,
        };
    }

    // Finaliza a batalha presencial e gera o relatório geral
    concluirBatalha(idRegiaoJogada, jogadorVenceu, baixasPresenciais = null) {
        const ataquesAntesDaResolucao = [...this.ataquesAtivos];

        const regiaoJogada = this.obterRegiao(idRegiaoJogada);

        const integridadeAntesJogada = regiaoJogada.integridadeDefesa;

        const itensDoRelatorio = [];

        const baixasRegiaoJogada = {
            castores: baixasPresenciais?.castores || 0,
            esquilos: baixasPresenciais?.esquilos || 0,
            ursos: baixasPresenciais?.ursos || 0,
        };

        let informacaoRecuo = {
            totalRecuado: 0,
            destinos: [],
        };

        // Em caso de derrota, sobreviventes recuam antes das outras frentes
        if (!jogadorVenceu) {
            informacaoRecuo = this.redistribuirTropasSobreviventesAposDerrota(
                idRegiaoJogada,
                ataquesAntesDaResolucao,
            );
        }

        if (jogadorVenceu) {
            regiaoJogada.integridadeDefesa = Math.min(
                100,
                regiaoJogada.integridadeDefesa + Phaser.Math.Between(12, 20),
            );

            regiaoJogada.status = "seguro";
            regiaoJogada.nivelAmeaca = 0;

            this.removerAtaqueDaRegiao(idRegiaoJogada);

            this.estatisticas.regioesDefendidas++;
        } else {
            const perdaDaRegiaoJogada = Phaser.Math.Between(38, 55);

            regiaoJogada.integridadeDefesa = Math.max(
                0,
                regiaoJogada.integridadeDefesa - perdaDaRegiaoJogada,
            );

            if (regiaoJogada.integridadeDefesa <= 0) {
                this.conquistarRegiaoPelosHumanos(regiaoJogada);
            } else {
                regiaoJogada.status = "sob_ataque";
            }
        }

        itensDoRelatorio.push({
            idRegiao: regiaoJogada.id,
            nomeRegiao: regiaoJogada.nome,
            integridadeAntes: integridadeAntesJogada,
            integridadeDepois: regiaoJogada.integridadeDefesa,
            foiRegiaoJogada: true,
            defendeuSemJogador: false,
            foiConquistada: regiaoJogada.dono === "humanos",
            chanceDefesaAutomatica: null,
            forcaAliada: this.calcularPoderDasTropas(regiaoJogada),
            forcaInimiga:
                ataquesAntesDaResolucao.find(
                    (ataque) => ataque.idRegiao === idRegiaoJogada,
                )?.forca || 0,
            resultado: jogadorVenceu
                ? "DEFENDIDA PELO JOGADOR"
                : regiaoJogada.dono === "humanos"
                  ? "CONQUISTADA"
                  : "DEFESA COMPROMETIDA",
            baixas: baixasRegiaoJogada,
        });

        for (const ataque of ataquesAntesDaResolucao) {
            if (ataque.idRegiao === idRegiaoJogada) {
                continue;
            }

            const item = this.resolverFrenteSemJogador(ataque);

            if (item) {
                itensDoRelatorio.push(item);
            }
        }

        const represa = this.obterRegiao("represa");

        const fimDeJogo = represa.dono === "humanos";

        this.ultimoRelatorioBatalha = {
            dia: this.dia,
            idRegiaoJogada,
            jogadorVenceu,
            itens: itensDoRelatorio,
            recuo: informacaoRecuo,
            fimDeJogo,
        };

        if (!fimDeJogo) {
            this.dia++;
            this.diaPreparado = false;
            this.idRegiaoSelecionada = null;
        }

        return {
            fimDeJogo,
            relatorio: this.ultimoRelatorioBatalha,
        };
    }

    // Salva o estado do jogo no localStorage
    salvarPartida() {
        try {
            const dadosSalvos = {
                dia: this.dia,
                nomeJogador: this.nomeJogador,
                recursos: this.recursos,
                inventario: this.inventario,
                armaEquipada: this.armaEquipada,
                estatisticas: this.estatisticas,
                regioes: this.regioes,
                ataquesAtivos: this.ataquesAtivos,
                diaPreparado: this.diaPreparado,
                ultimoRelatorioBatalha: this.ultimoRelatorioBatalha,
                dataSalvamento: new Date().toLocaleString("pt-BR"),
            };

            localStorage.setItem(
                "afterwood_savegame",
                JSON.stringify(dadosSalvos),
            );
            return true;
        } catch (erro) {
            console.error("Erro ao salvar partida:", erro);
            return false;
        }
    }

    // Carrega o save do localStorage
    carregarPartida() {
        try {
            const raw = localStorage.getItem("afterwood_savegame");
            if (!raw) return false;

            const dados = JSON.parse(raw);
            this.dia = dados.dia;
            this.nomeJogador = dados.nomeJogador || "Castor";
            this.recursos = dados.recursos;
            this.inventario = dados.inventario;
            this.armaEquipada = dados.armaEquipada;
            this.estatisticas = dados.estatisticas;
            this.regioes = dados.regioes;
            this.ataquesAtivos = dados.ataquesAtivos || [];
            this.diaPreparado = dados.diaPreparado || false;
            this.ultimoRelatorioBatalha = dados.ultimoRelatorioBatalha || null;
            return true;
        } catch (erro) {
            console.error("Erro ao carregar partida:", erro);
            return false;
        }
    }

    existePartidaSalva() {
        return !!localStorage.getItem("afterwood_savegame");
    }
}

export const estadoDoJogo = new EstadoDoJogo();
