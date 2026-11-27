import Phaser from "phaser";

// Phaser no escopo global para compatibilidade das cenas
window.Phaser = Phaser;

// Ponto de entrada
import("./src/principal.js");
