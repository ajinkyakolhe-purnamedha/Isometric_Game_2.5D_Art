# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

AItihasika — an isometric 2.5D historical exploration game built with Phaser 3, set in the Indus Valley Civilization (Mohenjo-daro, ~2500 BC). Currently a vertical slice prototype using vanilla JS ES modules with no build system.

## Development

```bash
# Run locally (needs a server for ES modules — file:// won't work)
npx serve aitihasika/

# Verify JS syntax (check all source files)
node --check aitihasika/src/main.js
node --check aitihasika/src/data/npcs.js
node --check aitihasika/src/data/props.js
node --check aitihasika/src/data/collectibles.js
node --check aitihasika/src/systems/SaveSystem.js
node --check aitihasika/src/scenes/BootScene.js
node --check aitihasika/src/scenes/VillageScene.js
node --check aitihasika/src/scenes/UIScene.js

# Deploy
vercel --cwd aitihasika

# Asset generation (requires GEMINI_API_KEY env var)
pip install -r aitihasika/scripts/requirements.txt
python aitihasika/scripts/generate_assets.py status          # Check progress
python aitihasika/scripts/generate_assets.py 0 --count 5     # Stage 0: style anchor
python aitihasika/scripts/generate_assets.py accept 0 3      # Accept iteration 003
```

The game loads Phaser 3.80.1 from CDN. Must use a local server (`npx serve`, etc.) — ES modules don't work over `file://`.

## Architecture

```
aitihasika/
├── index.html              Entry point (loads Phaser CDN + src/main.js as module)
├── src/
│   ├── main.js             Game config + new Phaser.Game() — entry module
│   ├── data/
│   │   ├── npcs.js         NPC_DATA — names, positions, dialogue, facts
│   │   ├── props.js        PROP_DATA — positions, tooltips
│   │   └── collectibles.js COLLECTIBLE_DATA — positions, descriptions
│   ├── systems/
│   │   └── SaveSystem.js   localStorage save/load
│   └── scenes/
│       ├── BootScene.js    Asset loading with progress bar
│       ├── VillageScene.js Main gameplay: player, NPCs, props, collectibles, physics
│       └── UIScene.js      Overlay: dialogue, inventory, knowledge counter, notifications
├── assets/
│   ├── background/         Pre-rendered scene PNG
│   ├── npcs/               NPC character PNGs
│   ├── props/              Interactive prop PNGs
│   ├── collectibles/       Pickup item PNGs
│   └── player/             Player spritesheet
└── prompts/                AI asset generation prompts (one .md per asset category)
```

Three Phaser scenes:
- **BootScene** — Asset loading with progress bar, then transitions to VillageScene
- **VillageScene** — Main gameplay: background, props, NPCs, player, collectibles, physics, input
- **UIScene** — Overlay scene for dialogue box, inventory panel, knowledge counter, notifications

**Data-driven placement:** Entity definitions live in `src/data/` as ES module exports. Positions are normalized as % of screen width/height (e.g., `x: 0.16, y: 0.74`).

**Isometric depth:** Y-sorting via `entity.setDepth(entity.y)`. No manual z-index management.

**Key systems:**
- Player: 4-direction movement, arcade physics, 4×4 spritesheet (66×142 frames)
- NPCs: Static with idle bob, proximity detection (80px), sequential dialogue with typewriter effect (22ms/char, skippable)
- Props: Hover tooltips with educational content
- Collectibles: Physics overlap pickup, glow ring indicators, notification toast
- Save/Load: localStorage (`aitihasika-indus-v1`), auto-saves every 60s + on dialogue + on tab switch
- Knowledge/Progress: Points from NPC conversations (first time only) and artifact collection

## Key Patterns

- **ES modules** — `type="module"` script, standard import/export between files
- **Pre-rendered background** (single PNG, not tilemap) — proven simpler for prototype
- **Container-based UI** — Phaser containers for dialogue panels, inventory, tooltips
- **Tween animations** — All visual effects (bob, glow, fade, slide) use Phaser tweens
- **Scene communication** — VillageScene calls UIScene methods directly via `this.scene.get('UIScene')`

## Color Palette

```
Background:  #1a1207    Gold accent: #d4a853    Border: #8B7355
Body text:   #e8dcc8    Muted text:  #6b5a3e    Warm tint: #d4a040
```

Fonts: Cinzel (headers/UI), Cormorant Garamond (body/dialogue)

## Adding Content

**New NPC:** Add entry to `src/data/npcs.js` with name, x, y, scale, dialogue array, topic, fact, knowledgeReward. Add matching PNG to `assets/npcs/`. Add generation prompt to `prompts/npcs.md`.

**New prop:** Add entry to `src/data/props.js` with x, y, scale, originY, tooltip. Add PNG to `assets/props/`. Add generation prompt to `prompts/props.md`.

**New collectible:** Add entry to `src/data/collectibles.js` with x, y, scale, name, description, knowledge. Add PNG to `assets/collectibles/`. Add generation prompt to `prompts/collectibles.md`.

## Constraints

- Vanilla JS ES modules only (TypeScript deferred to Phase 4)
- No build system (Phaser via CDN, ES modules natively)
- 4-direction movement only
- All assets are placeholder (from maurya-market reference) until real Indus Valley art is generated
- Player spritesheet: 4×4 grid, frameWidth 66, frameHeight 142
