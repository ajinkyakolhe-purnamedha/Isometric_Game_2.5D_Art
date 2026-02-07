// AItihasika — Indus Valley Vertical Slice
// Mohenjo-daro marketplace, circa 2500 BC
// Built on Phaser 3

import { BootScene } from './scenes/BootScene.js';
import { VillageScene } from './scenes/VillageScene.js';
import { UIScene } from './scenes/UIScene.js';

const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 1024,
    height: 564,
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    backgroundColor: '#1a1207',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: [BootScene, VillageScene, UIScene]
};

const game = new Phaser.Game(config);
