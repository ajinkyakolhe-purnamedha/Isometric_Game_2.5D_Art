# AItihasika — Learn History by Living It

## Gemini Integration (~200 words)

AItihasika is an isometric 2.5D browser game set in a Maurya Empire marketplace — the golden age of ancient India. 
Gemini 3 Flash powers both the game's visual assets and its core educational mechanic: freeform AI conversations with historical NPCs.

**Gemini-Powered NPC Conversations:** After scripted introductions, each NPC transitions into freeform chat via Gemini's multi-turn `chats.create()` API. Players can ask a merchant about trade routes, a potter about kiln techniques, or a child about toys — and receive historically accurate, in-character responses. Gemini maintains conversation context across exchanges, enabling natural follow-up questions.

**Per-Character Persona Engineering:** Each NPC is a fully realized character with a distinct persona, daily routine, and worldview grounded in the historical setting. A merchant knows trade routes and weights; a potter speaks lovingly about clay and kiln fire; an elder reflects on governance and the Great Bath; a child chatters about toys and the river. Gemini's instruction-following ensures each voice stays distinct — with anachronism guardrails that deflect modern concepts in-character.

**Asset Generation with Gemini:** All game art — backgrounds, NPCs, props, collectibles — was generated using Gemini's image generation API. The API access for iterating on prompts and variations was critical; no other provider (ChatGPT, Reve, Midjourney) offers comparable programmatic access for game asset pipelines.

**Tech Stack:** Phaser 3 (JavaScript), Gemini 3 Flash (NPC chat), Gemini Image Generation (all visual assets).

---

## About

Built in 5 days. Created as part of an EdTech product for India's UPSC exam preparation (History subject — 1 million+ aspirants annually). The goal: make ancient Indian history interactive and engaging through AI, not just textbooks.

After 2 years of learning Unreal Engine, building a browser game with Gemini as a multi-domain AI assistant (game development + asset creation + in-game NPC intelligence) was a dramatically faster experience.

## Architecture

```
Browser Game (Phaser 3, vanilla JS, no build system)
    |
    |-- Scripted Dialogue Layer (curated educational content)
    |
    |-- Gemini 3 Flash (freeform NPC conversations)
    |       |-- Multi-turn chat sessions per NPC
    |       |-- Per-character system prompts (personality + historical constraints)
    |       |-- Anachronism guardrails (deflects modern concepts in-character)
    |       |-- 300 max tokens (concise, game-appropriate responses)
    |
    |-- Gemini Image Generation (all visual assets)
            |-- Pre-rendered isometric background
            |-- NPC character art
            |-- Props and collectible artifacts
```

## Key Features

- **Hybrid scripted + AI dialogue** — Curated educational content first, then open-ended exploration
- **4 distinct NPC personas** — Merchant, Potter, Elder, Child — each with unique speech patterns
- **Historically grounded** — System prompts constrain responses to Maurya-era knowledge only
- **Graceful degradation** — Game works fully without API key; AI chat is an enhancement
- **BYOK (Bring Your Own Key)** — Styled in-game modal for entering a free Gemini API key

## Vision

This vertical slice is the first step toward a **full historical simulation** — a living, breathing world where every NPC has a persona, a daily routine, relationships, and opinions shaped by the era they inhabit. The goal is not just dialogue trees, but a Gemini-powered NPC system where characters remember past interactions, react to world events, and teach history through lived experience rather than exposition. Imagine walking through Ashoka's court, the Gupta marketplace, or Mughal Delhi — each populated with AI characters who *live* in that period. That's the product: an interactive history of India, powered by Gemini, built for the 1 million+ UPSC aspirants who need to learn this material — and for anyone who wants to experience history, not just read it.

## Links

- **Live Demo:** [TODO: add Vercel URL]
- **Code Repository:** [TODO: add GitHub URL]
- **Demo Video:** [TODO: add video URL]
