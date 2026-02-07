import { NPC_DATA } from '../data/npcs.js';
import { PROP_DATA } from '../data/props.js';
import { COLLECTIBLE_DATA } from '../data/collectibles.js';

export class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    preload() {
        const loadingBar = document.getElementById('loading-bar');
        const loadingText = document.getElementById('loading-text');

        this.load.on('progress', (value) => {
            loadingBar.style.width = `${Math.floor(value * 100)}%`;
        });

        this.load.on('filedropped', (file) => {
            loadingText.textContent = `Loading ${file.key}...`;
        });

        // Background
        this.load.image('village-bg', 'assets/background/indus-village.png');

        // Props
        Object.keys(PROP_DATA).forEach(key => {
            this.load.image(key, `assets/props/${key}.png`);
        });

        // NPCs
        Object.keys(NPC_DATA).forEach(key => {
            this.load.image(key, `assets/npcs/${key}.png`);
        });

        // Collectibles
        Object.keys(COLLECTIBLE_DATA).forEach(key => {
            this.load.image(key, `assets/collectibles/${key}.png`);
        });

        // Player spritesheet (4x4 grid: down, right, up, left)
        this.load.spritesheet('player', 'assets/player/player-spritesheet.png', {
            frameWidth: 66,
            frameHeight: 142
        });
    }

    create() {
        document.getElementById('loading-text').textContent = 'Entering the village...';

        this.time.delayedCall(400, () => {
            document.getElementById('loading-screen').classList.add('hidden');
            this.scene.start('VillageScene');
        });
    }
}
