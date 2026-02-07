# Architecture

> Strategy: Prototype First, Architect Later
> See `docs/plans/2026-02-07-indus-valley-vertical-slice-design.md` for full design

## Vertical Slice (Phases 0-3): Single-File Prototype

### System 0: Historical Era Knowledge Base
- Hardcoded NPC_DATA, PROP_DATA, COLLECTIBLE_DATA in game.js
- Indus Valley era: Mohenjo-daro marketplace setting
- Pre-written dialogue with historical facts
- Refactor to JSON files in Phase 4

### System 1: Asset Generation (Manual)
- Gemini web UI / API for image generation
- rembg for background removal
- Manual curation and post-processing
- Asset types: background scene, NPCs (static), props, collectibles, player sprite
- Automated Python pipelines deferred to Phase 4

### System 2: Game Core (Phaser 3.80, Vanilla JS)
- Pre-rendered background (not tilemap)
- 4-direction player movement (WASD + arrows)
- Y-sorting depth system (`entity.setDepth(entity.y)`)
- Arcade physics (player + invisible collision walls)
- Proximity-based NPC interaction (80px radius)
- Prop tooltips (hover for historical info)
- Collectible pickup (overlap detection)
- Atmospheric polish (dust particles, vignette, warm overlay)

### System 3: Historical Narrative Layer
- NPC Dialogue System
    - Sequential dialogue lines per NPC
    - Typewriter text effect
    - Historical fact display after conversation
    - Knowledge points awarded per interaction
- NPC System
    - Static positioning (no schedules in vertical slice)
    - Idle bob animation (tween)
    - NPC Schedule System deferred to Phase 4
- Props System
    - Interactive objects with educational tooltips
    - Hover tint + tooltip popup

### System 4: Progression & Persistence
- Inventory System (collect artifacts)
- Knowledge Points tracking
- Save/Load (localStorage)
- Auto-save triggers (collection, dialogue, timer)

---

## Phase 4+ (Optional Refactor): Multi-File Architecture

### Folder Convention
- `a_scripts/` - Automated asset generation pipelines (Python + Gemini API)
- `b_assets/` - Generated outputs
- `c_data/` - JSON data files (dialogues, NPC config, props)
- `d_src/` - TypeScript modules (config, systems, entities, scenes)

### Deferred Features
- TypeScript + Vite build system
- Tilemap system (replace pre-rendered background)
- 8-direction movement + 32-frame spritesheet
- NPC schedule system (morning/evening positions)
- Multi-era switching (hot-swap asset packs)
- AI narrative layer (LLM-generated dialogue)