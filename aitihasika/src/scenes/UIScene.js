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

        // Chat mode state
        this.chatMode = false;
        this.chatNpcKey = null;
        this.chatInputElement = null;
        this.chatResponseText = null;
        this.chatLoading = false;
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

        // Setup HTML chat input handlers
        this.setupChatInput();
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
            fontSize: '16px',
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

    showDialogue(npcKey) {
        const { width, height } = this.scale;
        const npc = NPC_DATA[npcKey];
        const fullText = npc.dialogue.join('\n\n');

        if (this.dialogueContainer) this.dialogueContainer.destroy();

        const panelW = width * 0.9;

        // Measure text height first to auto-size panel
        const dialogueText = this.add.text(0, 0, fullText, {
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '16px',
            color: '#e8dcc8',
            wordWrap: { width: panelW - 32 },
            lineSpacing: 4
        });
        const textH = dialogueText.height;
        dialogueText.destroy();

        // header(28) + text + hint(20) + padding(16)
        const panelH = 28 + textH + 20 + 16;

        this.dialogueContainer = this.add.container(width / 2, height - panelH / 2 - 12);

        const panel = this.add.rectangle(0, 0, panelW, panelH, 0x1a1207, 0.94);
        panel.setStrokeStyle(2, 0x8B7355);

        // NPC name
        const nameText = this.add.text(-panelW / 2 + 14, -panelH / 2 + 6, npc.name, {
            fontFamily: 'Cinzel, serif',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#d4a853'
        });

        // Topic badge
        const topicText = this.add.text(panelW / 2 - 14, -panelH / 2 + 8, npc.topic, {
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '13px',
            fontStyle: 'italic',
            color: '#8B7355'
        }).setOrigin(1, 0);

        // All dialogue lines shown instantly
        const bodyText = this.add.text(-panelW / 2 + 14, -panelH / 2 + 28, fullText, {
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '16px',
            color: '#e8dcc8',
            wordWrap: { width: panelW - 32 },
            lineSpacing: 4
        });

        this.typewriterDone = true;

        // Continue hint
        const continueText = this.add.text(panelW / 2 - 14, panelH / 2 - 12, '\u25b6 Space / E', {
            fontFamily: 'Cinzel, serif',
            fontSize: '12px',
            color: '#6b5a3e'
        }).setOrigin(1, 0.5);

        this.tweens.add({
            targets: continueText,
            alpha: 0.4,
            duration: 800,
            yoyo: true,
            repeat: -1
        });

        this.dialogueContainer.add([panel, nameText, topicText, bodyText, continueText]);

        // Slide in
        this.dialogueContainer.setAlpha(0);
        this.dialogueContainer.y += 16;
        this.tweens.add({
            targets: this.dialogueContainer,
            alpha: 1,
            y: this.dialogueContainer.y - 16,
            duration: 250,
            ease: 'Power2'
        });
    }

    showFact(npcKey) {
        const { width, height } = this.scale;
        const npc = NPC_DATA[npcKey];

        if (this.dialogueContainer) this.dialogueContainer.destroy();
        if (this.typewriterTimer) this.typewriterTimer.remove();

        const panelW = width * 0.9;

        // Measure fact text to auto-size
        const measureText = this.add.text(0, 0, npc.fact, {
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '16px',
            fontStyle: 'italic',
            wordWrap: { width: panelW - 32 },
            lineSpacing: 4
        });
        const textH = measureText.height;
        measureText.destroy();

        // header(24) + text + hint(20) + padding(16)
        const panelH = 24 + textH + 20 + 16;

        this.dialogueContainer = this.add.container(width / 2, height - panelH / 2 - 12);

        const panel = this.add.rectangle(0, 0, panelW, panelH, 0x1a1207, 0.94);
        panel.setStrokeStyle(2, 0xd4a853);

        const headerBg = this.add.rectangle(0, -panelH / 2, panelW * 0.4, 20, 0xd4a853, 0.15);
        const headerText = this.add.text(0, -panelH / 2, '\u2726 Historical Insight \u2726', {
            fontFamily: 'Cinzel, serif',
            fontSize: '13px',
            color: '#d4a853'
        }).setOrigin(0.5);

        const factText = this.add.text(-panelW / 2 + 14, -panelH / 2 + 18, npc.fact, {
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '16px',
            fontStyle: 'italic',
            color: '#c8b894',
            wordWrap: { width: panelW - 32 },
            lineSpacing: 4
        });

        const continueText = this.add.text(panelW / 2 - 14, panelH / 2 - 12, '\u25b6 Space to continue', {
            fontFamily: 'Cinzel, serif',
            fontSize: '12px',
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

    // ---------- GEMINI CHAT MODE ----------

    setupChatInput() {
        this.chatInputElement = document.getElementById('chat-input');
        if (!this.chatInputElement) return;

        // Disable Phaser keyboard capture while typing
        this.chatInputElement.addEventListener('focus', () => {
            this.input.keyboard.enabled = false;
        });
        this.chatInputElement.addEventListener('blur', () => {
            if (!this.chatMode) {
                this.input.keyboard.enabled = true;
            }
        });

        // Enter sends message, Escape exits chat
        this.chatInputElement.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !this.chatLoading) {
                const message = this.chatInputElement.value.trim();
                if (message) {
                    this.chatInputElement.value = '';
                    this.handleChatMessage(message);
                }
            } else if (e.key === 'Escape') {
                this.exitChatMode();
            }
        });
    }

    enterChatMode(npcKey) {
        this.chatMode = true;
        this.chatNpcKey = npcKey;

        const { width, height } = this.scale;
        const npc = NPC_DATA[npcKey];

        // Destroy existing dialogue container (the fact panel)
        if (this.dialogueContainer) this.dialogueContainer.destroy();
        if (this.typewriterTimer) this.typewriterTimer.remove();

        // Build chat panel
        this.dialogueContainer = this.add.container(width / 2, height - 80);

        const panelW = width * 0.85;
        const panelH = 110;
        const panel = this.add.rectangle(0, 0, panelW, panelH, 0x1a1207, 0.94);
        panel.setStrokeStyle(2, 0x8B7355);

        // Header
        const nameText = this.add.text(-panelW / 2 + 16, -panelH / 2 + 8, npc.name, {
            fontFamily: 'Cinzel, serif',
            fontSize: '16px',
            fontStyle: 'bold',
            color: '#d4a853'
        });

        // "Powered by Gemini" badge with sparkle
        const geminiBadge = this.add.text(panelW / 2 - 16, -panelH / 2 + 10, '\u2728 Powered by Gemini', {
            fontFamily: 'Cinzel, serif',
            fontSize: '12px',
            color: '#4285F4'
        }).setOrigin(1, 0);

        this.tweens.add({
            targets: geminiBadge,
            alpha: { from: 0.6, to: 1 },
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });

        // Response area (starts with prompt)
        this.chatResponseText = this.add.text(-panelW / 2 + 16, -panelH / 2 + 32, 'Ask me anything about life in the marketplace...', {
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '16px',
            fontStyle: 'italic',
            color: '#8B7355',
            wordWrap: { width: panelW - 32 },
            lineSpacing: 4
        });

        // Escape hint
        const escHint = this.add.text(panelW / 2 - 16, panelH / 2 - 16, 'Esc to leave', {
            fontFamily: 'Cinzel, serif',
            fontSize: '12px',
            color: '#6b5a3e'
        }).setOrigin(1, 0.5);

        this.dialogueContainer.add([panel, nameText, geminiBadge, this.chatResponseText, escHint]);

        // Fade in
        this.dialogueContainer.setAlpha(0);
        this.tweens.add({
            targets: this.dialogueContainer,
            alpha: 1,
            duration: 300,
            ease: 'Power2'
        });

        // Disable Phaser keyboard entirely so keys reach the HTML input
        this.game.input.keyboard.enabled = false;

        // Show and focus HTML input
        if (this.chatInputElement) {
            this.chatInputElement.style.display = 'block';
            this.chatInputElement.value = '';
            // Small delay so Phaser doesn't capture the key that triggered chat mode
            setTimeout(() => {
                this.chatInputElement.focus();
            }, 100);
        }
    }

    async handleChatMessage(message) {
        this.chatLoading = true;
        this.showChatLoading();

        const villageScene = this.scene.get('VillageScene');
        try {
            const response = await villageScene.geminiChat.sendMessage(this.chatNpcKey, message);
            this.showChatResponse(response);
        } catch (e) {
            console.warn('GeminiChat error:', e);
            this.showChatError();
        }
        this.chatLoading = false;
    }

    showChatLoading() {
        if (!this.chatResponseText) return;

        this.chatResponseText.setStyle({
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '16px',
            fontStyle: 'italic',
            color: '#8B7355'
        });
        this.chatResponseText.setText('...');

        // Pulsing dots animation
        if (this.loadingTween) this.loadingTween.destroy();
        this.loadingTween = this.tweens.add({
            targets: this.chatResponseText,
            alpha: { from: 0.3, to: 1 },
            duration: 600,
            yoyo: true,
            repeat: -1
        });
    }

    showChatResponse(text) {
        if (this.loadingTween) {
            this.loadingTween.destroy();
            this.loadingTween = null;
        }
        if (!this.chatResponseText) return;

        const { width } = this.scale;
        const panelW = width * 0.85;

        this.chatResponseText.setStyle({
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '16px',
            color: '#e8dcc8',
            wordWrap: { width: panelW - 32 },
            lineSpacing: 4
        });
        this.chatResponseText.setAlpha(1);

        // Typewriter effect
        this.currentFullLine = text;
        this.chatResponseText.setText('');
        let charIndex = 0;
        if (this.typewriterTimer) this.typewriterTimer.remove();
        this.typewriterTimer = this.time.addEvent({
            delay: 18,
            repeat: text.length - 1,
            callback: () => {
                charIndex++;
                this.chatResponseText.setText(text.substring(0, charIndex));
                if (charIndex >= text.length) {
                    // Re-focus input after response completes
                    if (this.chatInputElement) {
                        this.chatInputElement.focus();
                    }
                }
            }
        });
    }

    showChatError() {
        if (this.loadingTween) {
            this.loadingTween.destroy();
            this.loadingTween = null;
        }
        if (!this.chatResponseText) return;

        this.chatResponseText.setAlpha(1);
        this.chatResponseText.setStyle({
            fontFamily: 'Cormorant Garamond, serif',
            fontSize: '16px',
            fontStyle: 'italic',
            color: '#8B7355'
        });
        this.chatResponseText.setText('Forgive me, I lost my thought... Could you ask again?');

        if (this.chatInputElement) {
            this.chatInputElement.focus();
        }
    }

    exitChatMode() {
        this.chatMode = false;
        this.chatNpcKey = null;
        this.chatResponseText = null;
        this.chatLoading = false;

        if (this.loadingTween) {
            this.loadingTween.destroy();
            this.loadingTween = null;
        }

        // Hide HTML input
        if (this.chatInputElement) {
            this.chatInputElement.style.display = 'none';
            this.chatInputElement.value = '';
            this.chatInputElement.blur();
        }

        // Re-enable Phaser global keyboard
        this.game.input.keyboard.enabled = true;

        // Close dialogue via VillageScene
        const villageScene = this.scene.get('VillageScene');
        villageScene.closeDialogue();
    }
}
