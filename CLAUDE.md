# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

AItihasika — an isometric 2.5D historical exploration game built with Phaser 3, set in the Indus Valley Civilization (Mohenjo-daro, ~2500 BC). Currently a vertical slice prototype using vanilla JS with no build system.

## Development

```bash
# Run locally (no build step needed)
npx serve aitihasika/

# Verify JS syntax
node --check aitihasika/src/game.js

# Deploy
vercel --cwd aitihasika
```

The game loads Phaser 3.80.1 from CDN. Open `index.html` directly or use any static server.

## Architecture

**Single-file game** (`aitihasika/src/game.js`, ~1300 lines) with three Phaser scenes:

- **BootScene** — Asset loading with progress bar, then transitions to VillageScene
- **VillageScene** — Main gameplay: background, props, NPCs, player, collectibles, physics, input
- **UIScene** — Overlay scene for dialogue box, inventory panel, knowledge counter, notifications

**Data-driven placement:** All entities defined as config objects at the top of game.js (`NPC_DATA`, `PROP_DATA`, `COLLECTIBLE_DATA`). Positions are normalized as % of screen width/height (e.g., `x: 0.16, y: 0.74`).

**Isometric depth:** Y-sorting via `entity.setDepth(entity.y)`. No manual z-index management.

**Key systems:**
- Player: 4-direction movement, arcade physics, 4×4 spritesheet (66×142 frames)
- NPCs: Static with idle bob, proximity detection (80px), sequential dialogue with typewriter effect (22ms/char, skippable)
- Props: Hover tooltips with educational content
- Collectibles: Physics overlap pickup, glow ring indicators, notification toast
- Save/Load: localStorage (`aitihasika-indus-v1`), auto-saves every 60s + on dialogue + on tab switch
- Knowledge/Progress: Points from NPC conversations (first time only) and artifact collection

## Key Patterns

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

**New NPC:** Add entry to `NPC_DATA` with name, x, y, scale, dialogue array, topic, fact, knowledgeReward. Add matching PNG to `assets/npcs/`.

**New prop:** Add entry to `PROP_DATA` with x, y, scale, originY, tooltip. Add PNG to `assets/props/`.

**New collectible:** Add entry to `COLLECTIBLE_DATA` with x, y, scale, name, description, knowledge. Add PNG to `assets/collectibles/`.

## Constraints

- Vanilla JS only (TypeScript deferred to Phase 4)
- No build system (Phaser via CDN)
- 4-direction movement only
- All assets are placeholder (from maurya-market reference) until real Indus Valley art is generated
- Player spritesheet: 4×4 grid, frameWidth 66, frameHeight 142
