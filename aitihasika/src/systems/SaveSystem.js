// Save/Load system using localStorage

export const SaveSystem = {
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
