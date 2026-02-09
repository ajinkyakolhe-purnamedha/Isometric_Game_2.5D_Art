import { NPC_DATA } from '../data/npcs.js';
import { PROP_DATA } from '../data/props.js';
import { COLLECTIBLE_DATA } from '../data/collectibles.js';
import { SaveSystem } from '../systems/SaveSystem.js';
import { GeminiChat } from '../systems/GeminiChat.js';

export class VillageScene extends Phaser.Scene {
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

        // Gemini chat
        this.geminiChat = new GeminiChat();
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

        // -- GEMINI CHAT: try loading saved API key --
        this.geminiChat.loadApiKey();

        // -- ESCAPE KEY (for exiting chat) --
        this.escKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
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
        uiScene.showDialogue(npcKey);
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

        if (this.dialogueIndex === 1) {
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
        } else if (this.dialogueIndex === 2) {
            // After fact — enter chat mode if Gemini is available
            const chatEnabled = npc.chatEnabled !== false;
            if (chatEnabled && this.geminiChat.ready) {
                const uiScene = this.scene.get('UIScene');
                uiScene.enterChatMode(this.currentNpcKey);
                this.dialogueIndex++;  // prevent re-entry
            } else if (chatEnabled && !this.geminiChat.keyPromptShown) {
                this.promptForGeminiKey();
                this.dialogueIndex++;
            } else {
                this.closeDialogue();
            }
        } else {
            this.closeDialogue();
        }
    }

    closeDialogue() {
        const uiScene = this.scene.get('UIScene');

        // If chat mode is active, clean up chat UI
        if (uiScene.chatMode) {
            uiScene.chatMode = false;
            uiScene.chatNpcKey = null;
            uiScene.chatResponseText = null;
            uiScene.chatLoading = false;
            if (uiScene.loadingTween) {
                uiScene.loadingTween.destroy();
                uiScene.loadingTween = null;
            }
            if (uiScene.chatInputElement) {
                uiScene.chatInputElement.style.display = 'none';
                uiScene.chatInputElement.value = '';
                uiScene.chatInputElement.blur();
            }
            this.game.input.keyboard.enabled = true;
        }

        this.dialogueActive = false;
        this.currentNpcKey = null;
        this.dialogueIndex = 0;
        uiScene.hideDialogue();

        // Auto-save after dialogue
        this.saveGameState();
    }

    promptForGeminiKey() {
        this.geminiChat.keyPromptShown = true;

        const modal = document.getElementById('api-key-modal');
        const input = document.getElementById('api-key-input');
        const submitBtn = document.getElementById('api-key-submit');
        const skipBtn = document.getElementById('api-key-skip');
        if (!modal) { this.closeDialogue(); return; }

        // Disable Phaser keyboard while modal is open
        this.game.input.keyboard.enabled = false;
        modal.classList.add('visible');
        input.value = '';
        setTimeout(() => input.focus(), 100);

        const close = () => {
            modal.classList.remove('visible');
            this.game.input.keyboard.enabled = true;
            submitBtn.removeEventListener('click', onSubmit);
            skipBtn.removeEventListener('click', onSkip);
            input.removeEventListener('keydown', onKeydown);
            this.closeDialogue();
        };

        const onSubmit = () => {
            const key = input.value.trim();
            if (key) {
                this.geminiChat.initialize(key);
            }
            close();
        };

        const onSkip = () => close();

        const onKeydown = (e) => {
            if (e.key === 'Enter') onSubmit();
            else if (e.key === 'Escape') onSkip();
        };

        submitBtn.addEventListener('click', onSubmit);
        skipBtn.addEventListener('click', onSkip);
        input.addEventListener('keydown', onKeydown);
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

            // In chat mode, input is handled by HTML element — don't advance dialogue
            const uiScene2 = this.scene.get('UIScene');
            if (!uiScene2.chatMode) {
                // Advance dialogue
                if (Phaser.Input.Keyboard.JustDown(this.spaceKey) ||
                    Phaser.Input.Keyboard.JustDown(this.enterKey) ||
                    Phaser.Input.Keyboard.JustDown(this.eKey)) {
                    this.advanceDialogue();
                }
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
