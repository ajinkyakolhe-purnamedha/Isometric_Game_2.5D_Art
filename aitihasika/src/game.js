// ============================================================
// AItihasika — Indus Valley Vertical Slice
// Mohenjo-daro marketplace, circa 2500 BC
// Built on Phaser 3 — adapted from Maurya Market pattern
// ============================================================

// ---------- NPC DATA ----------

const NPC_DATA = {
    'merchant': {
        name: 'Vasudeva the Merchant',
        x: 0.16, y: 0.74,
        scale: 0.40,
        dialogue: [
            "Welcome to Mohenjo-daro's marketplace, traveler!",
            "We trade pottery, beads, and copper tools with cities along the Indus.",
            "See these standardized weights? Every merchant uses the same system — from Lothal to Harappa.",
            "Our ships sail to Mesopotamia carrying precious carnelian beads. They call our land 'Meluhha'."
        ],
        topic: 'Trade & Commerce',
        fact: 'The Indus Valley Civilization had a remarkably standardized system of weights and measures, using a binary ratio (1, 2, 4, 8, 16...), suggesting a sophisticated and centrally regulated trade network spanning over 1,500 km.',
        knowledgeReward: 3
    },
    'potter': {
        name: 'Kamala the Potter',
        x: 0.68, y: 0.55,
        scale: 0.40,
        dialogue: [
            "Good day! Come see my work — the finest painted pottery in the city.",
            "I use a potter's wheel to shape the clay, then paint these geometric patterns by hand.",
            "The pipal leaf design is sacred to our people. You'll see it on seals and pottery alike.",
            "My grandmother taught me this craft. In Mohenjo-daro, skills pass through generations."
        ],
        topic: 'Crafts & Art',
        fact: 'Indus Valley potters used the fast wheel and created distinctive painted pottery with geometric motifs, pipal leaves, and animal designs. Their craft technology was among the most advanced of the ancient world.',
        knowledgeReward: 2
    },
    'elder': {
        name: 'Acharya Sindhu',
        x: 0.19, y: 0.90,
        scale: 0.40,
        dialogue: [
            "Ah, a curious soul. Sit with me a moment, young one.",
            "This city was planned with great care — straight streets, brick houses, drainage beneath every lane.",
            "We have no king's palace, no great temple. Our people govern through assembly and shared purpose.",
            "The Great Bath you see to the north — it is for ritual purification. Cleanliness is sacred here.",
            "Remember: a civilization is measured not by its monuments, but by how its humblest citizen lives."
        ],
        topic: 'Urban Planning',
        fact: 'Mohenjo-daro had an advanced urban plan with a grid layout, standardized brick sizes (4:2:1 ratio), covered drains, public wells, and the Great Bath — one of the earliest known public water structures, suggesting ritual importance of water.',
        knowledgeReward: 3
    },
    'child': {
        name: 'Arjun',
        x: 0.49, y: 0.90,
        scale: 0.38,
        dialogue: [
            "Hey! You look like you're from far away. Are you from Harappa?",
            "Look at this toy cart I made! My father carved the wheels from clay.",
            "My mother says we have the best drains in the world. Every house has a bathroom!",
            "Want to see something amazing? I found a seal with a unicorn on it near the citadel!"
        ],
        topic: 'Daily Life',
        fact: 'Archaeologists have found terracotta toys — carts, animals, dice, and whistles — at Indus Valley sites, showing that children played with miniature versions of everyday objects. Board games were also popular among adults.',
        knowledgeReward: 2
    }
};

// ---------- PROP DATA ----------

const PROP_DATA = {
    'pottery-stall': {
        x: 0.47, y: 0.48,
        scale: 0.42,
        originY: 0.9,
        tooltip: 'Pottery Workshop \u2014 Indus artisans created distinctive painted pottery with geometric and animal motifs'
    },
    'well': {
        x: 0.35, y: 0.74,
        scale: 0.45,
        originY: 0.9,
        tooltip: 'Public Well \u2014 Mohenjo-daro had over 700 wells, more than any contemporary city'
    },
    'grain-sacks': {
        x: 0.61, y: 0.78,
        scale: 0.42,
        originY: 0.9,
        tooltip: 'Grain Storage \u2014 Wheat and barley were staple crops, stored in large communal granaries'
    },
    'bullock-cart': {
        x: 0.73, y: 0.71,
        scale: 0.38,
        originY: 0.9,
        tooltip: 'Bullock Cart \u2014 The primary transport for goods, unchanged in design for over 4,000 years'
    },
    'seal-stone': {
        x: 0.16, y: 0.55,
        scale: 0.38,
        originY: 0.9,
        tooltip: 'Seal Workshop \u2014 Steatite seals with animal motifs and undeciphered Indus script were used for trade'
    },
    'brick-stack': {
        x: 0.55, y: 0.87,
        scale: 0.42,
        originY: 0.9,
        tooltip: 'Fired Bricks \u2014 Standardized to a 4:2:1 ratio across the entire civilization, spanning thousands of kilometers'
    }
};

// ---------- COLLECTIBLE DATA ----------

const COLLECTIBLE_DATA = {
    'pottery-shard': {
        x: 0.30, y: 0.85,
        scale: 0.18,
        name: 'Painted Pottery Shard',
        description: 'A fragment of painted pottery with geometric patterns typical of Indus craftsmanship.',
        knowledge: 1
    },
    'seal': {
        x: 0.72, y: 0.60,
        scale: 0.18,
        name: 'Unicorn Seal',
        description: 'A steatite seal depicting a unicorn-like animal with undeciphered Indus script.',
        knowledge: 2
    },
    'bead-necklace': {
        x: 0.82, y: 0.92,
        scale: 0.18,
        name: 'Carnelian Bead Necklace',
        description: 'Finely crafted beads \u2014 a luxury export of the Indus cities, traded as far as Mesopotamia.',
        knowledge: 1
    }
};


// ---------- SAVE SYSTEM ----------

const SaveSystem = {
    SAVE_KEY: 'aitihasika-indus-v1',

    save(state) {
        const data = {
            version: '1.0.0',
            timestamp: Date.now(),
            playerX: state.playerX,
            playerY: state.playerY,
            inventory: state.inventory,
            knowledgePoints: state.knowledgePoints,
            collectedItems: state.collectedItems,
            talkedTo: state.talkedTo
        };
        try {
            localStorage.setItem(this.SAVE_KEY, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('Save failed:', e);
            return false;
        }
    },

    load() {
        try {
            const json = localStorage.getItem(this.SAVE_KEY);
            return json ? JSON.parse(json) : null;
        } catch (e) {
            return null;
        }
    },

    hasSave() {
        return !!localStorage.getItem(this.SAVE_KEY);
    },

    clear() {
        localStorage.removeItem(this.SAVE_KEY);
    }
};


// ---------- BOOT SCENE ----------

class BootScene extends Phaser.Scene {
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


// ---------- VILLAGE SCENE (Main Gameplay) ----------

class VillageScene extends Phaser.Scene {
    constructor() {
        super({ key: 'VillageScene' });
        this.player = null;
        this.cursors = null;
        this.wasd = null;
        this.npcs = [];
        this.props = [];
        this.collectibles = [];
        this.dialogueActive = false;
        this.currentNpcKey = null;
        this.dialogueIndex = 0;
        this.interactPrompt = null;
        this.nearestNpc = null;
        this.playerSpeed = 140;

        // Game state
        this.inventory = [];
        this.knowledgePoints = 0;
        this.collectedItems = [];  // IDs of items already picked up
        this.talkedTo = {};        // { npcKey: true } — tracks if knowledge was awarded
    }

    create() {
        const { width, height } = this.scale;

        // Load saved state if exists
        this.loadGameState();

        // -- AMBIENT BACKGROUND --
        this.add.rectangle(width / 2, height / 2, width, height, 0x1a1207);

        // -- BACKGROUND MAP --
        const bg = this.add.image(width / 2, height / 2, 'village-bg');
        bg.setDisplaySize(width, height);
        bg.setDepth(0);

        // -- ATMOSPHERIC OVERLAY (warm golden tint) --
        const warmOverlay = this.add.rectangle(width / 2, height / 2, width, height, 0xd4a040, 0.06);
        warmOverlay.setDepth(1);

        // -- PROPS --
        this.placeProps(width, height);

        // -- COLLECTIBLES --
        this.placeCollectibles(width, height);

        // -- NPCs --
        this.placeNPCs(width, height);

        // -- PLAYER --
        this.createPlayer(width, height);

        // -- COLLISION WALLS --
        this.createWalls(width, height);

        // -- INPUT --
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
            up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
            down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
            left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
            right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)
        };
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
        this.eKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
        this.iKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.I);

        // -- INTERACT PROMPT --
        this.interactPrompt = this.add.container(0, 0);
        this.interactPrompt.setDepth(2000);
        this.interactPrompt.setVisible(false);

        const promptBg = this.add.rectangle(0, 0, 130, 28, 0x1a1207, 0.85);
        promptBg.setStrokeStyle(1, 0x8B7355);
        const promptText = this.add.text(0, 0, '[ E ] Talk', {
            fontFamily: 'Cinzel, serif',
            fontSize: '12px',
            color: '#d4a853',
            align: 'center'
        }).setOrigin(0.5);
        this.interactPrompt.add([promptBg, promptText]);

        // -- DIALOGUE UI (overlay scene) --
        this.scene.launch('UIScene');

        // -- DUST PARTICLES --
        this.createDustParticles(width, height);

        // -- VIGNETTE --
        this.createVignette(width, height);

        // -- FADE IN --
        this.cameras.main.fadeIn(800, 26, 18, 7);

        // -- AUTO-SAVE every 60 seconds --
        this.time.addEvent({
            delay: 60000,
            loop: true,
            callback: () => this.saveGameState()
        });

        // -- SAVE on visibility change (tab switch) --
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) this.saveGameState();
        });
    }

    // ---------- PLACEMENT ----------

    placeProps(width, height) {
        Object.entries(PROP_DATA).forEach(([key, data]) => {
            const prop = this.add.image(
                width * data.x,
                height * data.y,
                key
            );
            prop.setScale(data.scale || 0.5);
            prop.setOrigin(0.5, data.originY || 0.9);
            prop.setDepth(height * data.y);

            prop.setInteractive({ useHandCursor: true });
            prop.propKey = key;

            prop.on('pointerover', () => {
                this.showTooltip(prop, PROP_DATA[key].tooltip);
                prop.setTint(0xfff5e0);
            });
            prop.on('pointerout', () => {
                this.hideTooltip();
                prop.clearTint();
            });

            this.props.push(prop);
        });
    }

    placeCollectibles(width, height) {
        Object.entries(COLLECTIBLE_DATA).forEach(([key, data]) => {
            // Skip already collected items
            if (this.collectedItems.includes(key)) return;

            const ix = width * data.x;
            const iy = height * data.y;

            // Glowing indicator ring beneath the collectible
            const glow = this.add.circle(ix, iy, 18, 0xd4a853, 0.25);
            glow.setDepth(height * data.y - 1);
            this.tweens.add({
                targets: glow,
                scaleX: 1.4, scaleY: 1.4,
                alpha: 0.08,
                duration: 1200,
                ease: 'Sine.easeInOut',
                yoyo: true,
                repeat: -1
            });

            const item = this.physics.add.image(ix, iy, key);
            item.setScale(data.scale || 0.25);
            item.setOrigin(0.5, 0.9);
            item.setDepth(height * data.y);
            item.itemKey = key;
            item.glowRing = glow;
            item.body.setImmovable(true);

            // Gentle hover animation
            this.tweens.add({
                targets: item,
                y: item.y - 5,
                duration: 1500,
                ease: 'Sine.easeInOut',
                yoyo: true,
                repeat: -1
            });

            // Subtle glow pulse
            this.tweens.add({
                targets: item,
                alpha: { from: 0.7, to: 1 },
                duration: 1000,
                yoyo: true,
                repeat: -1
            });

            this.collectibles.push(item);
        });
    }

    placeNPCs(width, height) {
        Object.entries(NPC_DATA).forEach(([key, data]) => {
            const npc = this.add.image(
                width * data.x,
                height * data.y,
                key
            );
            npc.setScale(data.scale || 0.5);
            npc.setOrigin(0.5, 0.9);
            npc.setDepth(height * data.y);
            npc.npcKey = key;

            // Subtle idle bob
            this.tweens.add({
                targets: npc,
                y: npc.y - 2,
                duration: 2000 + Math.random() * 1000,
                ease: 'Sine.easeInOut',
                yoyo: true,
                repeat: -1,
                delay: Math.random() * 2000
            });

            // Click to interact
            npc.setInteractive({ useHandCursor: true });
            npc.on('pointerdown', () => {
                this.startDialogue(key);
            });

            // Name label
            const nameLabel = this.add.text(
                npc.x,
                npc.y - npc.displayHeight * 0.5 - 8,
                data.name.split(' ')[0],
                {
                    fontFamily: 'Cinzel, serif',
                    fontSize: '11px',
                    color: '#d4a853',
                    stroke: '#1a1207',
                    strokeThickness: 3,
                    align: 'center'
                }
            ).setOrigin(0.5).setDepth(height * data.y + 1).setAlpha(0.8);

            // "!" indicator for NPCs not yet talked to
            if (!this.talkedTo[key]) {
                const indicator = this.add.text(
                    npc.x,
                    npc.y - npc.displayHeight * 0.5 - 24,
                    '!',
                    {
                        fontFamily: 'Cinzel, serif',
                        fontSize: '16px',
                        fontStyle: 'bold',
                        color: '#d4a853',
                        stroke: '#1a1207',
                        strokeThickness: 4
                    }
                ).setOrigin(0.5).setDepth(height * data.y + 2);

                this.tweens.add({
                    targets: indicator,
                    y: indicator.y - 4,
                    duration: 800,
                    ease: 'Sine.easeInOut',
                    yoyo: true,
                    repeat: -1
                });

                npc.chatIndicator = indicator;
            }

            npc.nameLabel = nameLabel;
            this.npcs.push(npc);
        });
    }

    createPlayer(width, height) {
        // Animations: 4x4 spritesheet (down, right, up, left)
        const dirs = [
            { key: 'down', start: 0, end: 3 },
            { key: 'right', start: 4, end: 7 },
            { key: 'up', start: 8, end: 11 },
            { key: 'left', start: 12, end: 15 }
        ];
        dirs.forEach(d => {
            this.anims.create({
                key: `walk-${d.key}`,
                frames: this.anims.generateFrameNumbers('player', { start: d.start, end: d.end }),
                frameRate: 8,
                repeat: -1
            });
            this.anims.create({
                key: `idle-${d.key}`,
                frames: [{ key: 'player', frame: d.start }],
                frameRate: 1
            });
        });

        // Restore saved position or use default
        const startX = this.savedState ? this.savedState.playerX : width * 0.5;
        const startY = this.savedState ? this.savedState.playerY : height * 0.72;

        this.player = this.physics.add.sprite(startX, startY, 'player');
        this.player.setScale(0.55);
        this.player.setOrigin(0.5, 0.9);
        this.player.setCollideWorldBounds(true);
        this.player.body.setSize(30, 20);
        this.player.body.setOffset(18, 118);

        // Player shadow
        this.playerShadow = this.add.ellipse(this.player.x, this.player.y + 2, 30, 10, 0x000000, 0.3);
        this.playerShadow.setDepth(0.5);

        // Collectible overlap detection
        this.collectibles.forEach(item => {
            this.physics.add.overlap(this.player, item, () => {
                this.collectItem(item);
            });
        });
    }

    createWalls(width, height) {
        this.walls = this.physics.add.staticGroup();

        // Top wall (architecture area)
        const topWall = this.add.rectangle(width * 0.5, height * 0.17, width * 0.95, height * 0.34, 0xff0000, 0);
        this.physics.add.existing(topWall, true);
        this.walls.add(topWall);

        // Bottom boundary
        const bottomWall = this.add.rectangle(width * 0.5, height * 0.98, width, height * 0.04, 0xff0000, 0);
        this.physics.add.existing(bottomWall, true);
        this.walls.add(bottomWall);

        // Left wall
        const leftWall = this.add.rectangle(width * 0.02, height * 0.65, width * 0.04, height * 0.7, 0xff0000, 0);
        this.physics.add.existing(leftWall, true);
        this.walls.add(leftWall);

        // Right wall
        const rightWall = this.add.rectangle(width * 0.98, height * 0.65, width * 0.04, height * 0.7, 0xff0000, 0);
        this.physics.add.existing(rightWall, true);
        this.walls.add(rightWall);

        this.physics.add.collider(this.player, this.walls);
    }

    // ---------- ATMOSPHERE ----------

    createDustParticles(width, height) {
        const dustGraphics = this.make.graphics({ x: 0, y: 0, add: false });
        dustGraphics.fillStyle(0xd4a853, 1);
        dustGraphics.fillCircle(4, 4, 4);
        dustGraphics.generateTexture('dust', 8, 8);
        dustGraphics.destroy();

        this.add.particles(0, 0, 'dust', {
            x: { min: 0, max: width },
            y: { min: height * 0.3, max: height },
            scale: { start: 0.15, end: 0 },
            alpha: { start: 0.4, end: 0 },
            speed: { min: 5, max: 20 },
            angle: { min: -30, max: 30 },
            lifespan: { min: 3000, max: 6000 },
            frequency: 300,
            blendMode: 'ADD',
            depth: 1500
        });
    }

    createVignette(width, height) {
        const topV = this.add.graphics();
        topV.setDepth(1999);
        topV.fillGradientStyle(0x1a1207, 0x1a1207, 0x1a1207, 0x1a1207, 0.6, 0.6, 0, 0);
        topV.fillRect(0, 0, width, height * 0.15);

        const bottomV = this.add.graphics();
        bottomV.setDepth(1999);
        bottomV.fillGradientStyle(0x1a1207, 0x1a1207, 0x1a1207, 0x1a1207, 0, 0, 0.35, 0.35);
        bottomV.fillRect(0, height * 0.9, width, height * 0.1);

        const leftV = this.add.graphics();
        leftV.setDepth(1999);
        leftV.fillGradientStyle(0x1a1207, 0x1a1207, 0x1a1207, 0x1a1207, 0.4, 0, 0.4, 0);
        leftV.fillRect(0, 0, width * 0.08, height);

        const rightV = this.add.graphics();
        rightV.setDepth(1999);
        rightV.fillGradientStyle(0x1a1207, 0x1a1207, 0x1a1207, 0x1a1207, 0, 0.4, 0, 0.4);
        rightV.fillRect(width * 0.92, 0, width * 0.08, height);
    }

    // ---------- TOOLTIPS ----------

    showTooltip(target, text) {
        if (this.tooltipContainer) this.tooltipContainer.destroy();

        const { width } = this.scale;
        const tx = Phaser.Math.Clamp(target.x, 120, width - 120);
        const ty = target.y - target.displayHeight * 0.5 - 30;

        this.tooltipContainer = this.add.container(tx, ty);
        this.tooltipContainer.setDepth(3000);

        const tooltipText = this.add.text(0, 0, text, {
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '13px',
            color: '#f0e6d0',
            align: 'center',
            wordWrap: { width: 220 },
            lineSpacing: 2
        }).setOrigin(0.5);

        const padding = 10;
        const bgW = tooltipText.width + padding * 2;
        const bgH = tooltipText.height + padding * 2;
        const bg = this.add.rectangle(0, 0, bgW, bgH, 0x1a1207, 0.92);
        bg.setStrokeStyle(1, 0x8B7355);

        this.tooltipContainer.add([bg, tooltipText]);

        this.tooltipContainer.setAlpha(0);
        this.tweens.add({
            targets: this.tooltipContainer,
            alpha: 1,
            duration: 200
        });
    }

    hideTooltip() {
        if (this.tooltipContainer) {
            this.tooltipContainer.destroy();
            this.tooltipContainer = null;
        }
    }

    // ---------- COLLECTIBLES ----------

    collectItem(itemSprite) {
        const key = itemSprite.itemKey;
        if (this.collectedItems.includes(key)) return;

        const data = COLLECTIBLE_DATA[key];
        this.collectedItems.push(key);
        this.inventory.push({ id: key, name: data.name, description: data.description });
        this.knowledgePoints += data.knowledge;

        // Remove from world
        const idx = this.collectibles.indexOf(itemSprite);
        if (idx > -1) this.collectibles.splice(idx, 1);
        if (itemSprite.glowRing) itemSprite.glowRing.destroy();
        itemSprite.destroy();

        // Notify UI
        const uiScene = this.scene.get('UIScene');
        uiScene.showCollectNotification(data.name, data.knowledge);
        uiScene.updateKnowledge(this.knowledgePoints);
        uiScene.updateInventory(this.inventory);
        uiScene.updateProgress(
            Object.keys(this.talkedTo).length,
            this.collectedItems.length
        );

        // Auto-save
        this.saveGameState();
    }

    // ---------- DIALOGUE ----------

    startDialogue(npcKey) {
        if (this.dialogueActive) return;
        this.dialogueActive = true;
        this.currentNpcKey = npcKey;
        this.dialogueIndex = 0;
        this.player.body.setVelocity(0, 0);

        // Remove "!" indicator
        const npcSprite = this.npcs.find(n => n.npcKey === npcKey);
        if (npcSprite && npcSprite.chatIndicator) {
            npcSprite.chatIndicator.destroy();
            npcSprite.chatIndicator = null;
        }

        const uiScene = this.scene.get('UIScene');
        uiScene.showDialogue(npcKey, 0);
    }

    advanceDialogue() {
        if (!this.dialogueActive || !this.currentNpcKey) return;

        // If typewriter is still running, skip to full text first
        const uiCheck = this.scene.get('UIScene');
        if (!uiCheck.typewriterDone) {
            uiCheck.skipTypewriter();
            return;
        }

        const npc = NPC_DATA[this.currentNpcKey];
        this.dialogueIndex++;

        if (this.dialogueIndex < npc.dialogue.length) {
            const uiScene = this.scene.get('UIScene');
            uiScene.showDialogue(this.currentNpcKey, this.dialogueIndex);
        } else if (this.dialogueIndex === npc.dialogue.length) {
            // Show historical fact
            const uiScene = this.scene.get('UIScene');
            uiScene.showFact(this.currentNpcKey);

            // Award knowledge on first conversation
            if (!this.talkedTo[this.currentNpcKey]) {
                this.talkedTo[this.currentNpcKey] = true;
                this.knowledgePoints += npc.knowledgeReward;
                uiScene.updateKnowledge(this.knowledgePoints);
                uiScene.updateProgress(
                    Object.keys(this.talkedTo).length,
                    this.collectedItems.length
                );
            }

            this.dialogueIndex++;
        } else {
            this.closeDialogue();
        }
    }

    closeDialogue() {
        this.dialogueActive = false;
        this.currentNpcKey = null;
        this.dialogueIndex = 0;
        const uiScene = this.scene.get('UIScene');
        uiScene.hideDialogue();

        // Auto-save after dialogue
        this.saveGameState();
    }

    // ---------- SAVE / LOAD ----------

    saveGameState() {
        SaveSystem.save({
            playerX: this.player ? this.player.x : 0,
            playerY: this.player ? this.player.y : 0,
            inventory: this.inventory,
            knowledgePoints: this.knowledgePoints,
            collectedItems: this.collectedItems,
            talkedTo: this.talkedTo
        });
    }

    loadGameState() {
        const data = SaveSystem.load();
        if (data) {
            this.savedState = data;
            this.inventory = data.inventory || [];
            this.knowledgePoints = data.knowledgePoints || 0;
            this.collectedItems = data.collectedItems || [];
            this.talkedTo = data.talkedTo || {};
        }
    }

    // ---------- UPDATE LOOP ----------

    update() {
        if (!this.player) return;

        // -- MOVEMENT --
        const speed = this.playerSpeed;
        let vx = 0, vy = 0;

        // Check if inventory is open
        const uiScene = this.scene.get('UIScene');
        const inventoryOpen = uiScene && uiScene.inventoryVisible;

        if (!this.dialogueActive && !inventoryOpen) {
            const left = this.cursors.left.isDown || this.wasd.left.isDown;
            const right = this.cursors.right.isDown || this.wasd.right.isDown;
            const up = this.cursors.up.isDown || this.wasd.up.isDown;
            const down = this.cursors.down.isDown || this.wasd.down.isDown;

            if (left) vx = -speed;
            else if (right) vx = speed;
            if (up) vy = -speed;
            else if (down) vy = speed;

            if (vx !== 0 && vy !== 0) {
                vx *= 0.707;
                vy *= 0.707;
            }

            this.player.body.setVelocity(vx, vy);

            if (vx < 0) this.player.anims.play('walk-left', true);
            else if (vx > 0) this.player.anims.play('walk-right', true);
            else if (vy < 0) this.player.anims.play('walk-up', true);
            else if (vy > 0) this.player.anims.play('walk-down', true);
            else {
                const currentAnim = this.player.anims.currentAnim;
                if (currentAnim) {
                    const dir = currentAnim.key.split('-')[1];
                    this.player.anims.play('idle-' + dir, true);
                } else {
                    this.player.anims.play('idle-down', true);
                }
            }

            // Toggle inventory
            if (Phaser.Input.Keyboard.JustDown(this.iKey)) {
                const uiScene = this.scene.get('UIScene');
                uiScene.toggleInventory(this.inventory);
            }
        } else if (inventoryOpen) {
            // Inventory open — freeze movement, allow I to close
            this.player.body.setVelocity(0, 0);
            const currentAnim = this.player.anims.currentAnim;
            if (currentAnim) {
                const dir = currentAnim.key.split('-')[1];
                this.player.anims.play('idle-' + dir, true);
            }
            if (Phaser.Input.Keyboard.JustDown(this.iKey)) {
                uiScene.toggleInventory(this.inventory);
            }
        } else {
            // Dialogue active — freeze movement
            this.player.body.setVelocity(0, 0);
            const currentAnim = this.player.anims.currentAnim;
            if (currentAnim) {
                const dir = currentAnim.key.split('-')[1];
                this.player.anims.play('idle-' + dir, true);
            }

            // Advance dialogue
            if (Phaser.Input.Keyboard.JustDown(this.spaceKey) ||
                Phaser.Input.Keyboard.JustDown(this.enterKey) ||
                Phaser.Input.Keyboard.JustDown(this.eKey)) {
                this.advanceDialogue();
            }
        }

        // -- DEPTH SORTING --
        this.player.setDepth(this.player.y);

        // -- SHADOW FOLLOW --
        this.playerShadow.setPosition(this.player.x, this.player.y + 2);
        this.playerShadow.setDepth(this.player.y - 1);

        // -- NPC PROXIMITY CHECK --
        if (!this.dialogueActive) {
            let nearest = null;
            let nearestDist = 80;

            this.npcs.forEach(npc => {
                const dist = Phaser.Math.Distance.Between(
                    this.player.x, this.player.y,
                    npc.x, npc.y
                );
                if (dist < nearestDist) {
                    nearest = npc;
                    nearestDist = dist;
                }
            });

            if (nearest) {
                this.interactPrompt.setPosition(nearest.x, nearest.y - nearest.displayHeight * 0.5 - 20);
                this.interactPrompt.setVisible(true);
                this.nearestNpc = nearest;

                if (Phaser.Input.Keyboard.JustDown(this.eKey)) {
                    this.startDialogue(nearest.npcKey);
                }
            } else {
                this.interactPrompt.setVisible(false);
                this.nearestNpc = null;
            }
        } else {
            this.interactPrompt.setVisible(false);
        }
    }
}


// ---------- UI SCENE (Dialogue, Inventory, Knowledge Overlay) ----------

class UIScene extends Phaser.Scene {
    constructor() {
        super({ key: 'UIScene' });
        this.dialogueContainer = null;
        this.knowledgeText = null;
        this.inventoryPanel = null;
        this.inventoryVisible = false;
        this.notificationContainer = null;
        this.typewriterDone = true;
        this.currentDialogueText = null;
        this.currentFullLine = '';
    }

    create() {
        const { width } = this.scale;

        // Knowledge points display (top-left)
        const kBg = this.add.rectangle(80, 20, 140, 28, 0x1a1207, 0.8);
        kBg.setStrokeStyle(1, 0x8B7355);

        this.knowledgeText = this.add.text(80, 20, 'Knowledge: 0', {
            fontFamily: 'Cinzel, serif',
            fontSize: '12px',
            color: '#d4a853',
            align: 'center'
        }).setOrigin(0.5);

        // Progress display (top-left, below knowledge)
        const pBg = this.add.rectangle(80, 46, 140, 22, 0x1a1207, 0.7);
        pBg.setStrokeStyle(1, 0x3d2e1a);

        this.progressText = this.add.text(80, 46, 'NPCs: 0/4  Artifacts: 0/3', {
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '10px',
            color: '#8B7355',
            align: 'center'
        }).setOrigin(0.5);

        // Restore from saved state
        const villageScene = this.scene.get('VillageScene');
        if (villageScene.knowledgePoints > 0) {
            this.updateKnowledge(villageScene.knowledgePoints);
        }
        this.updateProgress(
            Object.keys(villageScene.talkedTo).length,
            villageScene.collectedItems.length
        );
    }

    updateKnowledge(points) {
        if (this.knowledgeText) {
            this.knowledgeText.setText(`Knowledge: ${points}`);
        }
    }

    skipTypewriter() {
        if (this.typewriterTimer) this.typewriterTimer.remove();
        if (this.currentDialogueText && this.currentFullLine) {
            this.currentDialogueText.setText(this.currentFullLine);
        }
        this.typewriterDone = true;
    }

    updateProgress(npcsCompleted, artifactsCollected) {
        const totalNpcs = Object.keys(NPC_DATA).length;
        const totalArtifacts = Object.keys(COLLECTIBLE_DATA).length;
        if (this.progressText) {
            this.progressText.setText(
                `NPCs: ${npcsCompleted}/${totalNpcs}  Artifacts: ${artifactsCollected}/${totalArtifacts}`
            );
        }
    }

    // ---------- COLLECT NOTIFICATION ----------

    showCollectNotification(itemName, knowledgeGain) {
        const { width, height } = this.scale;

        if (this.notificationContainer) this.notificationContainer.destroy();

        this.notificationContainer = this.add.container(width / 2, height * 0.25);

        const text = `Collected: ${itemName}  (+${knowledgeGain} Knowledge)`;
        const notifText = this.add.text(0, 0, text, {
            fontFamily: 'Cinzel, serif',
            fontSize: '14px',
            color: '#d4a853',
            align: 'center'
        }).setOrigin(0.5);

        const padding = 14;
        const bg = this.add.rectangle(0, 0, notifText.width + padding * 2, notifText.height + padding * 2, 0x1a1207, 0.9);
        bg.setStrokeStyle(1.5, 0xd4a853);

        this.notificationContainer.add([bg, notifText]);

        // Animate: float up and fade out
        this.notificationContainer.setAlpha(0);
        this.tweens.add({
            targets: this.notificationContainer,
            alpha: 1,
            y: height * 0.22,
            duration: 400,
            ease: 'Power2',
            onComplete: () => {
                this.time.delayedCall(1500, () => {
                    if (this.notificationContainer) {
                        this.tweens.add({
                            targets: this.notificationContainer,
                            alpha: 0,
                            y: height * 0.18,
                            duration: 500,
                            onComplete: () => {
                                if (this.notificationContainer) {
                                    this.notificationContainer.destroy();
                                    this.notificationContainer = null;
                                }
                            }
                        });
                    }
                });
            }
        });
    }

    // ---------- INVENTORY PANEL ----------

    toggleInventory(inventoryItems) {
        if (this.inventoryVisible) {
            this.hideInventory();
        } else {
            this.showInventory(inventoryItems);
        }
    }

    showInventory(items) {
        const { width, height } = this.scale;

        if (this.inventoryPanel) this.inventoryPanel.destroy();

        this.inventoryPanel = this.add.container(width / 2, height / 2);
        this.inventoryVisible = true;

        const panelW = 320;
        const panelH = 220;
        const bg = this.add.rectangle(0, 0, panelW, panelH, 0x1a1207, 0.95);
        bg.setStrokeStyle(2, 0x8B7355);

        const title = this.add.text(0, -panelH / 2 + 18, 'Artifacts Collected', {
            fontFamily: 'Cinzel, serif',
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#d4a853'
        }).setOrigin(0.5);

        const closeHint = this.add.text(panelW / 2 - 12, -panelH / 2 + 18, 'I', {
            fontFamily: 'Cinzel, serif',
            fontSize: '11px',
            color: '#6b5a3e'
        }).setOrigin(1, 0.5);

        this.inventoryPanel.add([bg, title, closeHint]);

        if (items.length === 0) {
            const emptyText = this.add.text(0, 10, 'No artifacts yet.\nExplore the village to find them!', {
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: '14px',
                color: '#6b5a3e',
                align: 'center',
                lineSpacing: 4
            }).setOrigin(0.5);
            this.inventoryPanel.add(emptyText);
        } else {
            items.forEach((item, i) => {
                const yPos = -panelH / 2 + 50 + i * 40;

                const itemName = this.add.text(-panelW / 2 + 20, yPos, item.name, {
                    fontFamily: 'Cinzel, serif',
                    fontSize: '13px',
                    color: '#e8dcc8'
                });

                const itemDesc = this.add.text(-panelW / 2 + 20, yPos + 16, item.description, {
                    fontFamily: 'Cormorant Garamond, serif',
                    fontSize: '11px',
                    color: '#8B7355',
                    wordWrap: { width: panelW - 40 }
                });

                this.inventoryPanel.add([itemName, itemDesc]);
            });
        }

        // Fade in
        this.inventoryPanel.setAlpha(0);
        this.tweens.add({
            targets: this.inventoryPanel,
            alpha: 1,
            duration: 200
        });
    }

    hideInventory() {
        if (this.inventoryPanel) {
            this.tweens.add({
                targets: this.inventoryPanel,
                alpha: 0,
                duration: 150,
                onComplete: () => {
                    if (this.inventoryPanel) {
                        this.inventoryPanel.destroy();
                        this.inventoryPanel = null;
                    }
                }
            });
        }
        this.inventoryVisible = false;
    }

    updateInventory(items) {
        // If panel is open, refresh it
        if (this.inventoryVisible) {
            this.showInventory(items);
        }
    }

    // ---------- DIALOGUE ----------

    showDialogue(npcKey, index) {
        const { width, height } = this.scale;
        const npc = NPC_DATA[npcKey];
        const line = npc.dialogue[index];

        if (this.dialogueContainer) this.dialogueContainer.destroy();

        this.dialogueContainer = this.add.container(width / 2, height - 80);

        const panelW = width * 0.85;
        const panelH = 110;
        const panel = this.add.rectangle(0, 0, panelW, panelH, 0x1a1207, 0.94);
        panel.setStrokeStyle(2, 0x8B7355);

        // Decorative corners
        const cs = 8;
        const cc = 0xd4a853;
        const tl = this.add.rectangle(-panelW / 2 + cs, -panelH / 2 + cs, cs * 2, cs * 2, cc, 0.3);
        const tr = this.add.rectangle(panelW / 2 - cs, -panelH / 2 + cs, cs * 2, cs * 2, cc, 0.3);
        const bl = this.add.rectangle(-panelW / 2 + cs, panelH / 2 - cs, cs * 2, cs * 2, cc, 0.3);
        const br = this.add.rectangle(panelW / 2 - cs, panelH / 2 - cs, cs * 2, cs * 2, cc, 0.3);

        // NPC name
        const nameText = this.add.text(-panelW / 2 + 20, -panelH / 2 + 10, npc.name, {
            fontFamily: 'Cinzel, serif',
            fontSize: '14px',
            fontStyle: 'bold',
            color: '#d4a853'
        });

        // Topic badge
        const topicText = this.add.text(panelW / 2 - 20, -panelH / 2 + 12, npc.topic, {
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '11px',
            fontStyle: 'italic',
            color: '#8B7355'
        }).setOrigin(1, 0);

        // Dialogue text with typewriter
        const dialogueText = this.add.text(-panelW / 2 + 20, -panelH / 2 + 34, '', {
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '15px',
            color: '#e8dcc8',
            wordWrap: { width: panelW - 40 },
            lineSpacing: 4
        });

        this.currentDialogueText = dialogueText;
        this.currentFullLine = line;
        this.typewriterDone = false;

        let charIndex = 0;
        this.typewriterTimer = this.time.addEvent({
            delay: 22,
            repeat: line.length - 1,
            callback: () => {
                charIndex++;
                dialogueText.setText(line.substring(0, charIndex));
                if (charIndex >= line.length) {
                    this.typewriterDone = true;
                }
            }
        });

        // Progress indicator
        const progress = `${index + 1}/${npc.dialogue.length}`;
        const continueText = this.add.text(panelW / 2 - 20, panelH / 2 - 18, `${progress}  \u25b6 Space / E`, {
            fontFamily: 'Cinzel, serif',
            fontSize: '10px',
            color: '#6b5a3e'
        }).setOrigin(1, 0.5);

        this.tweens.add({
            targets: continueText,
            alpha: 0.4,
            duration: 800,
            yoyo: true,
            repeat: -1
        });

        this.dialogueContainer.add([panel, tl, tr, bl, br, nameText, topicText, dialogueText, continueText]);

        // Slide in
        this.dialogueContainer.setAlpha(0);
        this.dialogueContainer.y = height - 60;
        this.tweens.add({
            targets: this.dialogueContainer,
            alpha: 1,
            y: height - 80,
            duration: 250,
            ease: 'Power2'
        });
    }

    showFact(npcKey) {
        const { width, height } = this.scale;
        const npc = NPC_DATA[npcKey];

        if (this.dialogueContainer) this.dialogueContainer.destroy();
        if (this.typewriterTimer) this.typewriterTimer.remove();

        this.dialogueContainer = this.add.container(width / 2, height - 80);

        const panelW = width * 0.85;
        const panelH = 110;
        const panel = this.add.rectangle(0, 0, panelW, panelH, 0x1a1207, 0.94);
        panel.setStrokeStyle(2, 0xd4a853);

        const headerBg = this.add.rectangle(0, -panelH / 2, panelW * 0.35, 22, 0xd4a853, 0.15);
        const headerText = this.add.text(0, -panelH / 2, '\u2726 Historical Insight \u2726', {
            fontFamily: 'Cinzel, serif',
            fontSize: '11px',
            color: '#d4a853'
        }).setOrigin(0.5);

        const factText = this.add.text(-panelW / 2 + 20, -panelH / 2 + 18, npc.fact, {
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '14px',
            fontStyle: 'italic',
            color: '#c8b894',
            wordWrap: { width: panelW - 40 },
            lineSpacing: 4
        });

        const continueText = this.add.text(panelW / 2 - 20, panelH / 2 - 18, '\u25b6 Space to close', {
            fontFamily: 'Cinzel, serif',
            fontSize: '10px',
            color: '#6b5a3e'
        }).setOrigin(1, 0.5);

        this.tweens.add({
            targets: continueText,
            alpha: 0.4,
            duration: 800,
            yoyo: true,
            repeat: -1
        });

        this.dialogueContainer.add([panel, headerBg, headerText, factText, continueText]);

        this.dialogueContainer.setAlpha(0);
        this.tweens.add({
            targets: this.dialogueContainer,
            alpha: 1,
            duration: 300,
            ease: 'Power2'
        });
    }

    hideDialogue() {
        if (this.typewriterTimer) this.typewriterTimer.remove();

        if (this.dialogueContainer) {
            this.tweens.add({
                targets: this.dialogueContainer,
                alpha: 0,
                y: this.dialogueContainer.y + 20,
                duration: 200,
                ease: 'Power2',
                onComplete: () => {
                    if (this.dialogueContainer) {
                        this.dialogueContainer.destroy();
                        this.dialogueContainer = null;
                    }
                }
            });
        }
    }
}


// ---------- GAME CONFIGURATION ----------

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
