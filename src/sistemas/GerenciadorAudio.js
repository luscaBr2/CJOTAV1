// Volumes padrão das músicas
export const VOLUMES_MUSICA = {
    tema: 0.2, // The Last Encounter Long Loop.wav (principal)
    batalha: 0.2, // jrpg_battle_loop.mp3 (combate na arena)
};

// Gerenciador de áudio e transição de trilhas
class GerenciadorAudio {
    constructor() {
        this.soundManager = null;
        this.somTema = null;
        this.somBatalha = null;
        this.batalhaAtiva = false;
        this.desbloqueado = false;
    }

    // Pega o sound manager da cena
    obterSoundManager(cena) {
        if (cena?.sound) {
            this.soundManager = cena.sound;
        } else if (cena?.game?.sound) {
            this.soundManager = cena.game.sound;
        }
        return this.soundManager;
    }

    // Desbloqueia áudio na primeira interação se estiver suspenso
    garantirDesbloqueio(cena) {
        const sound = this.obterSoundManager(cena);
        if (!sound) return;

        if (sound.context && sound.context.state === "suspended") {
            const desbloquear = () => {
                if (sound.context && sound.context.state === "suspended") {
                    sound.context.resume().then(() => {
                        this.desbloqueado = true;
                        if (
                            !this.batalhaAtiva &&
                            this.somTema &&
                            !this.somTema.isPlaying
                        ) {
                            this.somTema.play({
                                loop: true,
                                volume: VOLUMES_MUSICA.tema,
                            });
                        }
                    });
                }
                window.removeEventListener("pointerdown", desbloquear);
                window.removeEventListener("keydown", desbloquear);
            };

            window.addEventListener("pointerdown", desbloquear, { once: true });
            window.addEventListener("keydown", desbloquear, { once: true });
        }
    }

    // Toca a música tema ou retoma se pausada
    tocarMusicaTema(cena) {
        this.batalhaAtiva = false;
        const sound = this.obterSoundManager(cena);
        if (!sound) return;

        this.garantirDesbloqueio(cena);

        // Para a música de batalha se ainda estiver tocando
        if (this.somBatalha && this.somBatalha.isPlaying) {
            this.somBatalha.stop();
        }

        // Instancia a música tema se ainda não existir
        if (!this.somTema) {
            if (sound.get("musica_tema")) {
                this.somTema = sound.get("musica_tema");
            } else if (cena?.cache?.audio?.exists("musica_tema")) {
                this.somTema = sound.add("musica_tema", {
                    loop: true,
                    volume: VOLUMES_MUSICA.tema,
                });
            }
        }

        if (!this.somTema) return;

        // Atualiza volume conforme a configuração
        this.somTema.setVolume(VOLUMES_MUSICA.tema);

        if (this.somTema.isPaused) {
            this.somTema.resume();
        } else if (!this.somTema.isPlaying) {
            this.somTema.play({
                loop: true,
                volume: VOLUMES_MUSICA.tema,
            });
        }
    }

    // Pausa a música tema
    pausarMusicaTema() {
        if (this.somTema && this.somTema.isPlaying) {
            this.somTema.pause();
        }
    }

    // Toca a música de batalha em loop
    tocarMusicaBatalha(cena) {
        this.batalhaAtiva = true;
        const sound = this.obterSoundManager(cena);
        if (!sound) return;

        this.garantirDesbloqueio(cena);

        // Pausa o tema para que ele possa ser retomado depois
        this.pausarMusicaTema();

        // Instancia a música de batalha se ainda não existir
        if (!this.somBatalha) {
            if (sound.get("musica_batalha")) {
                this.somBatalha = sound.get("musica_batalha");
            } else if (cena?.cache?.audio?.exists("musica_batalha")) {
                this.somBatalha = sound.add("musica_batalha", {
                    loop: true,
                    volume: VOLUMES_MUSICA.batalha,
                });
            }
        }

        if (!this.somBatalha) return;

        this.somBatalha.setVolume(VOLUMES_MUSICA.batalha);

        if (this.somBatalha.isPaused) {
            this.somBatalha.resume();
        } else if (!this.somBatalha.isPlaying) {
            this.somBatalha.play({
                loop: true,
                volume: VOLUMES_MUSICA.batalha,
            });
        }
    }

    // Para a música de batalha e volta para o tema
    pararMusicaBatalhaERetomarTema(cena) {
        this.batalhaAtiva = false;
        if (this.somBatalha) {
            this.somBatalha.stop();
        }
        this.tocarMusicaTema(cena);
    }

    // Ajusta volume do tema
    definirVolumeTema(volume) {
        VOLUMES_MUSICA.tema = Math.max(0, Math.min(1, volume));
        if (this.somTema) {
            this.somTema.setVolume(VOLUMES_MUSICA.tema);
        }
    }

    // Ajusta volume da batalha
    definirVolumeBatalha(volume) {
        VOLUMES_MUSICA.batalha = Math.max(0, Math.min(1, volume));
        if (this.somBatalha) {
            this.somBatalha.setVolume(VOLUMES_MUSICA.batalha);
        }
    }
}

export const gerenciadorAudio = new GerenciadorAudio();

// Acesso global para debug
if (typeof window !== "undefined") {
    window.gerenciadorAudio = gerenciadorAudio;
}
