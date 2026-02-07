import { NPC_DATA } from '../data/npcs.js';
import { COLLECTIBLE_DATA } from '../data/collectibles.js';

export class UIScene extends Phaser.Scene {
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
