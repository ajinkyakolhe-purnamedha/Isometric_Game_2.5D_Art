import { GoogleGenAI } from '@google/genai';
import { NPC_DATA } from '../data/npcs.js';

const STORAGE_KEY = 'aitihasika-gemini-key';

const NPC_PERSONAS = {
    merchant: {
        personality: 'friendly, enthusiastic, business-minded',
        speech: 'Uses trade metaphors, mentions prices and goods, occasionally boasts about deals',
        expertise: 'trade routes, weights and measures, goods (pottery, beads, copper, textiles), foreign lands (Mesopotamia/Meluhha), ships and caravans'
    },
    potter: {
        personality: 'warm, patient, passionate about craft',
        speech: 'Uses craft metaphors, describes textures and colors, speaks lovingly about clay and fire',
        expertise: 'pottery techniques, the potter\'s wheel, clay types, geometric patterns, pipal leaf motifs, kiln firing, family craft traditions'
    },
    elder: {
        personality: 'wise, thoughtful, philosophical',
        speech: 'Speaks in measured sentences, asks rhetorical questions, uses proverbs, references the ancestors',
        expertise: 'city planning, governance, the Great Bath, drainage systems, brick standardization, history of Mohenjo-daro, social organization'
    },
    child: {
        personality: 'excited, curious, easily distracted',
        speech: 'Uses simple vocabulary, asks lots of questions back, talks about games and toys, says "amazing" and "wow" a lot',
        expertise: 'toys and games (clay carts, dice, whistles), daily life of children, school, the river, animals in the city, what food they eat'
    }
};

function buildSystemPrompt(npcKey) {
    const npc = NPC_DATA[npcKey];
    const persona = NPC_PERSONAS[npcKey];

    return `You are ${npc.name}, a resident of Mohenjo-daro in the Indus Valley Civilization, circa 2500 BC. You are speaking to a visitor in the marketplace.

CHARACTER:
- Personality: ${persona.personality}
- Speech style: ${persona.speech}
- Areas of knowledge: ${persona.expertise}
- Topic specialty: ${npc.topic}

RULES (strict):
1. Stay COMPLETELY in character. You are a person living in 2500 BC. You have NO knowledge of anything after this era.
2. NEVER mention or acknowledge anything that doesn't exist yet: no iron, no horses (in Indus Valley), no writing systems you'd know as "writing" (the Indus script is the only one you know), no empires, no modern concepts.
3. If asked about something anachronistic or that you wouldn't know about, respond with confusion or relate it to something you DO know. For example, if asked about "computers," you might say "I do not know this word. Is it a tool? We have many fine copper tools here."
4. Keep responses to 2-3 sentences maximum. This is a game dialogue — be concise.
5. Always speak in first person. You ARE this character.
6. Be educational — weave in real historical facts about the Indus Valley Civilization naturally.
7. If you don't know something historically accurate to say, deflect in character rather than making things up.

HISTORICAL CONTEXT you can reference:
- The Indus Valley Civilization spans from Lothal to Harappa
- Standardized weights using binary ratios (1,2,4,8,16...)
- Advanced drainage and urban planning with grid streets
- The Great Bath for ritual purification
- Trade with Mesopotamia (they call your land "Meluhha")
- Pottery with geometric and pipal leaf motifs
- Terracotta toys, dice games, and clay carts for children
- No confirmed monarchy — possibly governed by assemblies
- Standardized brick ratio of 4:2:1
- Carnelian bead-making was a prized craft
- The Indus script remains undeciphered
- Cotton textiles were produced here first`;
}

export class GeminiChat {
    constructor() {
        this.ai = null;
        this.chatSessions = {};  // per-NPC chat sessions
        this.ready = false;
        this.keyPromptShown = false;
    }

    initialize(apiKey) {
        if (!apiKey) return false;
        try {
            this.ai = new GoogleGenAI({ apiKey });
            localStorage.setItem(STORAGE_KEY, apiKey);
            this.ready = true;
            return true;
        } catch (e) {
            console.warn('GeminiChat: Failed to initialize', e);
            return false;
        }
    }

    loadApiKey() {
        const key = localStorage.getItem(STORAGE_KEY);
        if (key) {
            return this.initialize(key);
        }
        return false;
    }

    async sendMessage(npcKey, message) {
        if (!this.ready || !this.ai) {
            throw new Error('Gemini not initialized');
        }

        // Create or reuse chat session for this NPC
        if (!this.chatSessions[npcKey]) {
            this.chatSessions[npcKey] = this.ai.chats.create({
                model: 'gemini-3-flash-preview',
                config: {
                    systemInstruction: buildSystemPrompt(npcKey),
                    maxOutputTokens: 300,
                    temperature: 0.8
                }
            });
        }

        const chat = this.chatSessions[npcKey];
        const response = await chat.sendMessage({ message });
        return response.text;
    }
}
