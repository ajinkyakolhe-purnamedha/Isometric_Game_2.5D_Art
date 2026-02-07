# AItihasika - Indus Valley Vertical Slice Design

**Date:** 2026-02-07
**Status:** Design Complete - Revised with realistic estimates
**Target:** Single-era playable prototype with AI-generated assets
**Approach:** Modified Path A (Rapid Prototype → Refactor)
**Pace:** Side project, 2-3 hours/day
**Reference Implementation:** `maurya-market/` (working Phaser 3 game)

---

## 0. Pre-Flight: Validate AI Asset Generation

> Before committing to any implementation path, spend 2-4 hours testing Gemini
> image generation with game art prompts. If results are unusable, consider
> Midjourney, DALL-E, Stable Diffusion, or commissioning art.

**Test prompts to try:**
1. "Isometric view of an Indus Valley marketplace, 2.5D game art style, warm terracotta palette"
2. "Single Indus Valley citizen character, side view, transparent background, pixel art style"
3. "Isometric ancient Indian brick building, flat roof, game asset, transparent background"

**Pass criteria:** At least 1 in 5 generations produces something usable as a game asset with minor editing.

**If Gemini fails:** Fall back to Midjourney/DALL-E for hero assets, or use free isometric asset packs (itch.io, OpenGameArt) as permanent placeholders.

---

## 1. Overview

### Vision
Build a playable Indus Valley village that validates the AItihasika concept: historical exploration, NPC interaction, artifact collection, and educational dialogue. Prove the game is fun before optimizing the asset pipeline.

### Strategy: Prototype First, Architect Later

The `maurya-market/` implementation proves that a polished, playable game can be built in ~870 lines of vanilla JavaScript with pre-rendered art. Our strategy:

1. **Phase 0:** Get a playable game with placeholder/simple assets (fast feedback loop)
2. **Phase 1:** Generate real Indus Valley assets and swap them in
3. **Phase 2:** Add missing game features (inventory, saves)
4. **Phase 3:** Polish, content, deploy
5. **Phase 4:** (Optional) Refactor to TypeScript + modules if project continues

### Success Criteria (Minimum Viable)
- [ ] Playable Indus Valley scene with pre-rendered background
- [ ] Player can walk around (4-direction movement)
- [ ] 3-4 NPCs with historically accurate dialogue
- [ ] 5-6 interactive props with educational tooltips
- [ ] Inventory system (collect 3-5 artifacts)
- [ ] Knowledge points tracking
- [ ] Save/load via localStorage
- [ ] Historical fact display after NPC conversations
- [ ] Deployed to Vercel with public URL

### Explicitly Deferred (Not in Vertical Slice)
| Feature | Why Deferred | When to Add |
|---------|-------------|-------------|
| TypeScript | Maurya Market proves vanilla JS works at this scope | Phase 4 (if project grows) |
| Vite build system | CDN loading works fine for prototype | Phase 4 |
| Tilemap system | Pre-rendered background is proven and dramatically simpler | Phase 4+ |
| 8-direction movement | 4-direction is sufficient (maurya-market proves this) | Phase 4+ |
| 32-frame spritesheet | CRITICAL RISK: AI cannot reliably produce consistent multi-frame sheets | Phase 4+ |
| NPC schedules | Static NPCs work fine for vertical slice | Phase 4+ |
| Automated Python pipelines | Generate assets manually first, automate only if repeating | Phase 4+ |
| Multi-era switching | Entire separate milestone | Post-vertical-slice |

---

## 2. Project Structure

### Phase 0-3 Structure (Rapid Prototype)
```
aitihasika/
├── index.html              # Single HTML entry (Phaser via CDN)
├── src/
│   └── game.js             # Single-file game (clone of maurya-market pattern)
├── assets/
│   ├── background/
│   │   └── indus-village.png   # Pre-rendered isometric scene
│   ├── npcs/                   # 3-4 static NPC sprites
│   │   ├── merchant.png
│   │   ├── potter.png
│   │   ├── elder.png
│   │   └── child.png
│   ├── props/                  # 5-6 interactive objects
│   │   ├── pottery-stall.png
│   │   ├── well.png
│   │   ├── grain-sacks.png
│   │   ├── bullock-cart.png
│   │   ├── seal-stone.png
│   │   └── brick-stack.png
│   ├── collectibles/           # Pickup items
│   │   ├── pottery-shard.png
│   │   └── seal.png
│   └── player/
│       └── player-spritesheet.png  # 4x4 grid (4 dir × 4 frames)
└── vercel.json
```

**Why single-file:** Fastest path to playable. The Maurya Market proves ~870 lines is enough for a polished prototype. Modules come later.

### Phase 4 Structure (If Refactoring)
```
aitihasika/
├── a_scripts/           # Asset generation pipelines
│   ├── generate-background.py
│   ├── generate-npcs.py
│   ├── generate-props.py
│   ├── generate-player.py
│   ├── prompts/
│   └── utils/
│       ├── gemini-client.py
│       └── postprocess.py
├── b_assets/            # Generated outputs
│   └── indus-valley/
├── c_data/              # Extracted JSON data
│   ├── dialogues.json
│   ├── npc-config.json
│   └── prop-config.json
├── d_src/               # TypeScript modules
│   ├── config/
│   ├── systems/
│   ├── entities/
│   ├── scenes/
│   └── main.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vercel.json
```

### Folder Naming Convention
- `a_` = Foundation (runs/executes first)
- `b_` = Generated outputs (result of a_)
- `c_` = Static data (hand-authored content)
- `d_` = Source code (uses b_ and c_)

---

## 3. Asset Generation Strategy

### Key Insight from Opus Evaluation

> The biggest risk in this project is NOT the game code. It is asset generation.
> Current AI image generators produce individual images that vary wildly in style,
> perspective, and quality. Getting a cohesive set of game assets requires extensive
> iteration, manual curation, and often manual editing.

### Revised Pipeline: Manual-First

**For the vertical slice, generate assets manually (Gemini web UI or API calls) and curate by hand.** Do NOT build automated Python pipelines yet.

#### Asset Priority Order (generate one at a time, test in-game immediately):

**1. Background Scene (HIGHEST IMPACT)**
- One Gemini call for a full pre-rendered Indus Valley marketplace/village
- Isometric perspective, warm terracotta palette
- This single asset transforms the entire game's look
- Estimated effort: 3-5 days (10-20 Gemini iterations)

**2. NPC Sprites (3-4 static images)**
- Individual characters, transparent backgrounds
- Must be visually coherent with the background
- Apply `rembg` for transparency
- Estimated effort: 2-3 days (3-5 attempts per character)

**3. Prop Sprites (5-6 objects)**
- Easiest asset type (individual objects, transparent bg)
- rembg works well for these
- Estimated effort: 1-2 days

**4. Collectible Items (2-3 small icons)**
- Tiny sprites for pottery shards, seals
- Estimated effort: 0.5-1 day

**5. Player Spritesheet (HIGHEST RISK)**
- 4x4 grid: 4 directions × 4 walk frames = 16 images
- Getting consistent character across 16 frames is extremely difficult with AI
- **Fallback plan:** Use a single static sprite (no walk animation) initially
- **Alternative:** Find a free character sprite from OpenGameArt and recolor
- Estimated effort: 3-5 days (may need manual editing)

#### Style Bible (Color Palette)
Adopted from Maurya Market's proven aesthetic:
```
Background:     #1a1207  (dark brown/sepia)
Gold accent:    #d4a853  (UI highlights, titles)
Border:         #8B7355  (tan/brown)
Text body:      #e8dcc8  (cream)
Muted text:     #6b5a3e  (brownish gray)
Warm overlay:   #d4a040  (golden atmospheric tint)
```

#### Post-Processing Tools Needed
- **rembg** - Background removal (requires Python + PyTorch, ~2GB model download)
- **ImageMagick** - Resize, crop, batch operations
- **Any image editor** - Manual touch-ups when AI output needs fixing

---

## 4. Game Architecture (Maurya Market Pattern)

### Scene System (Proven Pattern)

Three Phaser scenes, identical to the working Maurya Market:

#### BootScene (Asset Loading)
```javascript
class BootScene extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }) }

    preload() {
        // Progress bar (DOM-based, like maurya-market)
        const loadingBar = document.getElementById('loading-bar')
        this.load.on('progress', (value) => {
            loadingBar.style.width = `${Math.floor(value * 100)}%`
        })

        // Load all assets
        this.load.image('village-bg', 'assets/background/indus-village.png')
        Object.keys(NPC_DATA).forEach(key => {
            this.load.image(key, `assets/npcs/${key}.png`)
        })
        Object.keys(PROP_DATA).forEach(key => {
            this.load.image(key, `assets/props/${key}.png`)
        })
        Object.keys(COLLECTIBLE_DATA).forEach(key => {
            this.load.image(key, `assets/collectibles/${key}.png`)
        })
        this.load.spritesheet('player', 'assets/player/player-spritesheet.png', {
            frameWidth: 66, frameHeight: 142
        })
    }

    create() {
        document.getElementById('loading-screen').classList.add('hidden')
        this.scene.start('VillageScene')
    }
}
```

#### VillageScene (Main Gameplay)
Handles: background, props, NPCs, player, collectibles, collision, depth sorting.

**Key patterns adopted from maurya-market:**
- Pre-rendered background image (not tilemap)
- Normalized positioning (`width * 0.16`, `height * 0.74`)
- Data-driven NPC/prop placement (loop over config objects)
- Arcade physics for player + invisible collision walls
- Y-sorting via `entity.setDepth(entity.y)`
- Proximity-based interaction (80px radius + "[ E ] Talk" prompt)
- Click OR keyboard interaction with NPCs
- Idle bob animation on NPCs (subtle tween)
- Player shadow (ellipse following player)

**New features (beyond maurya-market):**
- Collectible items (overlap detection → add to inventory)
- Knowledge points counter (visible in HUD)
- Save/load system (localStorage)

#### UIScene (Overlay)
Handles: dialogue box, inventory panel, knowledge counter.

**Dialogue UI design (copy from maurya-market):**
```
┌──────────────────────────────────────────────────┐
│ ◆  NPC Name                        Topic Badge  │
│                                                  │
│  Dialogue text with typewriter effect...         │
│  Multiple lines, word wrap enabled.              │
│                                                  │
│                              2/4  ▶ Space / E   │
└──────────────────────────────────────────────────┘
```

**After all dialogue lines → "Historical Insight" panel:**
```
┌──────────────────────────────────────────────────┐
│            ✦ Historical Insight ✦                │
│                                                  │
│  Historical fact about the topic discussed...    │
│  Italicized, different border color.             │
│                                                  │
│                           ▶ Space to close       │
└──────────────────────────────────────────────────┘
```

**Fonts (Google Fonts):**
- `Cinzel` - Headers, NPC names, UI labels (elegant serif)
- `Cormorant Garamond` - Body text, dialogue (readable serif)

### Depth / Rendering Layers
```
Layer 0:    Pre-rendered background image
Layer 1:    Warm golden overlay (atmospheric tint)
Layer Y:    Props, NPCs, Player (sorted by Y position)
Layer 1500: Dust particles (blend mode: ADD)
Layer 1999: Vignette (edge darkening)
Layer 2000: Interact prompt ("[ E ] Talk")
Layer 3000: Tooltips
Layer UI:   Dialogue box, inventory, knowledge points (UIScene)
```

---

## 5. Core Game Systems

### 5.1 Player Movement (4-Direction)

Proven pattern from maurya-market. 4-direction with diagonal normalization.

```javascript
// Animation setup: 4x4 spritesheet (down, right, up, left)
// Row 0: walk-down (frames 0-3)
// Row 1: walk-right (frames 4-7)
// Row 2: walk-up (frames 8-11)
// Row 3: walk-left (frames 12-15)

update() {
    const speed = 140
    let vx = 0, vy = 0

    if (left) vx = -speed
    else if (right) vx = speed
    if (up) vy = -speed
    else if (down) vy = speed

    // Diagonal normalization
    if (vx !== 0 && vy !== 0) {
        vx *= 0.707
        vy *= 0.707
    }

    player.body.setVelocity(vx, vy)

    // Animation: prioritize horizontal over vertical
    if (vx < 0) player.anims.play('walk-left', true)
    else if (vx > 0) player.anims.play('walk-right', true)
    else if (vy < 0) player.anims.play('walk-up', true)
    else if (vy > 0) player.anims.play('walk-down', true)
    else {
        // Idle: keep facing last direction
        const dir = currentAnim.key.split('-')[1]
        player.anims.play('idle-' + dir, true)
    }

    // Y-sorting
    player.setDepth(player.y)
}
```

### 5.2 NPC System (Static + Dialogue)

Static positioning with idle bob animation. No schedules for vertical slice.

```javascript
const NPC_DATA = {
    'merchant': {
        name: 'Vasudeva the Merchant',
        x: 0.16, y: 0.74,
        scale: 0.40,
        dialogue: [
            "Welcome to Mohenjo-daro's marketplace, traveler!",
            "We trade pottery, beads, and copper tools with cities along the Indus.",
            "See these standardized weights? Every merchant uses the same system.",
            "Our ships sail to Mesopotamia carrying precious carnelian beads."
        ],
        topic: 'Trade & Commerce',
        fact: 'The Indus Valley Civilization had a remarkably standardized system of weights and measures, using a binary ratio (1, 2, 4, 8, 16...), suggesting a sophisticated and centrally regulated trade network spanning over 1,500 km.'
    },
    // ... more NPCs
}
```

**Interaction system:**
- Proximity detection (80px radius)
- "[ E ] Talk" prompt appears when near NPC
- Click NPC OR press E to start dialogue
- Space/E/Enter to advance dialogue
- Historical fact shown after all dialogue lines

### 5.3 Props + Tooltip System (NEW - from Maurya Market)

Interactive objects that display educational tooltips on hover/click.

```javascript
const PROP_DATA = {
    'pottery-stall': {
        x: 0.47, y: 0.48,
        scale: 0.42,
        originY: 0.9,
        tooltip: 'Pottery Workshop — Indus artisans created distinctive painted pottery with geometric and animal motifs'
    },
    'well': {
        x: 0.35, y: 0.74,
        scale: 0.45,
        originY: 0.9,
        tooltip: 'Public Well — Mohenjo-daro had an advanced water management system with wells in nearly every house'
    },
    // ... more props
}
```

**Tooltip behavior:**
- Hover → show tooltip (fade in 200ms)
- Hover → apply white tint to prop
- Mouse out → hide tooltip, clear tint

### 5.4 Inventory System (NEW - not in Maurya Market)

Simple array-based inventory for collecting artifacts.

```javascript
// Data definition
const COLLECTIBLE_DATA = {
    'pottery-shard': {
        x: 0.30, y: 0.85,
        scale: 0.25,
        name: 'Painted Pottery Shard',
        description: 'A fragment of painted pottery with geometric patterns',
        knowledge: 1
    },
    'seal': {
        x: 0.72, y: 0.60,
        scale: 0.25,
        name: 'Unicorn Seal',
        description: 'A steatite seal depicting a unicorn-like animal with Indus script',
        knowledge: 2
    },
    'bead-necklace': {
        x: 0.55, y: 0.92,
        scale: 0.25,
        name: 'Carnelian Bead Necklace',
        description: 'Finely crafted beads, a luxury export of the Indus cities',
        knowledge: 1
    }
}

// Collection logic
class InventorySystem {
    items = []
    maxCapacity = 10

    collect(itemId, itemData) {
        if (this.items.length >= this.maxCapacity) return false
        if (this.items.find(i => i.id === itemId)) return false // Already collected

        this.items.push({ id: itemId, ...itemData })
        return true
    }

    hasItem(itemId) {
        return this.items.some(i => i.id === itemId)
    }
}
```

**Collection UX:**
- Player walks over collectible → auto-pickup
- Brief notification: "Collected: Unicorn Seal (+2 Knowledge)"
- Item disappears from world
- Inventory panel updates

### 5.5 Knowledge Points System (NEW)

```javascript
class KnowledgeSystem {
    points = 0

    addPoints(amount) {
        this.points += amount
        // Emit event to UIScene
        scene.events.emit('knowledge-updated', this.points)
    }
}
```

**Knowledge is earned from:**
- NPC dialogue (automatically after conversation)
- Collecting artifacts (on first pickup)
- Reading prop tooltips (optional: +1 for first interaction)

**Displayed:** Top-left corner of UIScene: `Knowledge: 12`

### 5.6 Save System (NEW - not in Maurya Market)

```javascript
class SaveSystem {
    static SAVE_KEY = 'aitihasika-indus-v1'

    static save(gameState) {
        const data = {
            version: '1.0.0',
            timestamp: Date.now(),
            playerX: gameState.player.x,
            playerY: gameState.player.y,
            inventory: gameState.inventory.items.map(i => i.id),
            knowledgePoints: gameState.knowledge.points,
            collectedItems: gameState.collectedItems,  // IDs of removed collectibles
            dialogueProgress: gameState.dialogueProgress // { npcId: lastIndex }
        }
        try {
            localStorage.setItem(this.SAVE_KEY, JSON.stringify(data))
            return true
        } catch (e) {
            console.error('Save failed:', e)
            return false
        }
    }

    static load() {
        try {
            const json = localStorage.getItem(this.SAVE_KEY)
            return json ? JSON.parse(json) : null
        } catch (e) {
            return null
        }
    }

    static hasSave() {
        return !!localStorage.getItem(this.SAVE_KEY)
    }
}
```

**Auto-save triggers:**
- On artifact collection
- After completing NPC dialogue
- Every 60 seconds
- On page visibility change (tab switch / minimize)

---

## 6. Atmospheric Polish (From Maurya Market)

These features are proven to work and make the game feel polished:

### Dust Particles
```javascript
// Floating golden dust motes
this.add.particles(0, 0, 'dust', {
    x: { min: 0, max: width },
    y: { min: height * 0.3, max: height },
    scale: { start: 0.15, end: 0 },
    alpha: { start: 0.4, end: 0 },
    speed: { min: 5, max: 20 },
    lifespan: { min: 3000, max: 6000 },
    frequency: 300,
    blendMode: 'ADD',
    depth: 1500
})
```

### Vignette (Edge Darkening)
Dark gradients on all four edges for cinematic feel.

### Warm Color Overlay
Golden tint rectangle at 6% opacity over the entire scene.

### Camera Fade-In
`this.cameras.main.fadeIn(800, 26, 18, 7)` on scene start.

### Loading Screen
Custom HTML overlay with progress bar, era title, and subtitle.

---

## 7. Build & Deployment

### Phase 0-3 (Prototype)
```
No build system needed.
- index.html loads Phaser 3.80.1 from CDN
- game.js is a single <script> tag
- Open index.html directly or use any static server
```

**Local development:**
```bash
# Any static server works
npx serve .
# or
python -m http.server 8000
```

**Vercel deployment (vercel.json):**
```json
{
  "outputDirectory": ".",
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### Phase 4 (If Refactoring to TypeScript)
```json
{
  "name": "aitihasika",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "phaser": "^3.80.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "vite": "^5.0.0"
  }
}
```

---

## 8. Technical Stack

### Vertical Slice (Phases 0-3)

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Asset Generation** | Gemini (manual, web UI or API) | Generate background, NPCs, props |
| **Post-processing** | rembg + image editor | Background removal, touch-ups |
| **Game Engine** | Phaser 3.80.1 (CDN) | 2.5D rendering, physics, input |
| **Language** | Vanilla JavaScript | Fast prototyping, no build step |
| **Deployment** | Vercel | Static hosting, auto-deploy |
| **Persistence** | localStorage | Save player progress |

### Future (Phase 4+)

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Asset Pipeline** | Python + Gemini API | Automated generation scripts |
| **Language** | TypeScript | Type safety for larger codebase |
| **Build Tool** | Vite | Hot module reload, bundling |
| **Module System** | ES Modules | Clean code organization |

---

## 9. Implementation Phases (Revised Realistic Estimates)

> Estimates assume 2-3 hours/day side project pace.
> Includes ~35% buffer for debugging, iteration, and "taste debugging"
> (looking at the game and fixing things that don't feel right).

### Phase 0: Validate + Skeleton (Week 1-2)

**Goal:** Playable game with placeholder assets

- [ ] Test Gemini image generation (2-4 hours, see Section 0)
- [ ] Clone maurya-market `game.js` structure
- [ ] Replace NPC_DATA content with Indus Valley characters
- [ ] Replace PROP_DATA with Indus Valley objects
- [ ] Write Indus Valley dialogue (research + write)
- [ ] Use Maurya Market background as temporary placeholder (or solid color)
- [ ] Add COLLECTIBLE_DATA + collection logic
- [ ] Add inventory UI (simple panel)
- [ ] Add knowledge points counter
- [ ] Add save/load system (localStorage)
- [ ] Test: walk around, talk to NPCs, collect items, save game

**Estimated effort:** 10-15 hours (1-2 weeks)
**Deliverable:** Playable game with wrong-era art but correct mechanics

### Phase 1: Asset Generation (Week 3-5)

**Goal:** Replace all placeholder assets with Indus Valley visuals

- [ ] Generate background scene (3-5 days, expect 10-20 Gemini iterations)
- [ ] Generate 3-4 NPC sprites (2-3 days, rembg for transparency)
- [ ] Generate 5-6 prop sprites (1-2 days)
- [ ] Generate 2-3 collectible sprites (0.5-1 day)
- [ ] Generate/source player spritesheet (3-5 days, HIGHEST RISK)
- [ ] Integrate each asset into game immediately after generation
- [ ] Tune positioning, scale, collision boundaries for new art
- [ ] Fix visual coherence issues (colors, sizes, perspective)

**Estimated effort:** 20-35 hours (3-5 weeks)
**Deliverable:** Game looks like Indus Valley, all assets integrated

**Fallback for player sprite:** If AI cannot produce a consistent 16-frame walk cycle, use:
1. Static single-direction sprite (no animation)
2. Free sprite from OpenGameArt, recolored to match palette
3. Simple hand-drawn pixel art (4-frame walk is achievable manually)

### Phase 2: Content & Features (Week 6-7)

**Goal:** Complete all game content

- [ ] Write all NPC dialogue (3-4 NPCs × 4-5 lines each = 15-20 exchanges)
- [ ] Write historical facts for each NPC
- [ ] Write all prop tooltips (5-6 objects)
- [ ] Write collectible descriptions
- [ ] Tune knowledge point values (balance rewards)
- [ ] Add prop tooltip system (hover to learn)
- [ ] Tune collision boundaries to match new background
- [ ] Add atmospheric polish (dust particles, vignette, warm overlay)
- [ ] Add loading screen with Indus Valley title

**Estimated effort:** 12-18 hours (2-3 weeks)
**Deliverable:** Content-complete game with polish

### Phase 3: Deploy & Playtest (Week 8-9)

**Goal:** Public URL, bug-free experience

- [ ] Initialize git repository
- [ ] Deploy to Vercel
- [ ] Playtest full experience (start to finish)
- [ ] Fix bugs (collision, save/load edge cases, UI glitches)
- [ ] Test on different browsers (Chrome, Firefox, Safari)
- [ ] Test on different screen sizes
- [ ] Share public URL

**Estimated effort:** 6-10 hours (1-2 weeks)
**Deliverable:** Live game at public URL

### Phase 4: Refactor (Optional, Week 10+)

**Only if the project is continuing to multi-era.**

- [ ] Convert to TypeScript
- [ ] Add Vite build system
- [ ] Split game.js into modules (d_src/ structure)
- [ ] Extract data to JSON files (c_data/)
- [ ] Build asset generation Python scripts (a_scripts/)
- [ ] Add NPC schedule system
- [ ] Add 8-direction movement
- [ ] Build tilemap system (replace pre-rendered background)

**Estimated effort:** 30-50+ hours
**Note:** Only pursue this if the vertical slice validates the concept and you want to build the full multi-era game.

---

## 10. Time Summary

| Phase | What | Hours | Calendar Weeks |
|-------|------|-------|----------------|
| **Pre-flight** | Test Gemini asset gen | 2-4 | 1 day |
| **Phase 0** | Playable skeleton | 10-15 | 1-2 weeks |
| **Phase 1** | Asset generation | 20-35 | 3-5 weeks |
| **Phase 2** | Content & polish | 12-18 | 2-3 weeks |
| **Phase 3** | Deploy & test | 6-10 | 1-2 weeks |
| **TOTAL** | **Vertical slice** | **50-82 hrs** | **7-12 weeks** |
| Phase 4 | Refactor (optional) | 30-50+ | 5-8+ weeks |

**Comparison with original estimates:**

| | Original | Revised | Difference |
|--|----------|---------|------------|
| Vertical slice | 8 weeks | 7-12 weeks | +0 to +50% |
| Full architecture | 8 weeks | 16-26 weeks | +100-225% |
| With refactor | 8 weeks | 12-20 weeks | +50-150% |

The revised estimates are larger but more honest. The original 8-week estimate assumed full-time work and no asset generation difficulties.

---

## 11. Risk Assessment

### Critical Risks

**1. Player spritesheet generation**
- **Risk:** AI cannot produce consistent 16-frame walk cycle
- **Impact:** Player has no walk animation
- **Mitigation:** Use static sprite, free asset, or hand-draw simple pixel art
- **Likelihood:** HIGH (current AI image gen is unreliable for sprite sheets)

**2. Visual coherence across AI assets**
- **Risk:** Background, NPCs, props look like they're from different games
- **Impact:** Game looks unprofessional
- **Mitigation:** Strict style bible, manual curation, post-processing color correction
- **Likelihood:** MEDIUM-HIGH

### High Risks

**3. Gemini API access/quotas**
- **Risk:** Rate limits, API changes, costs
- **Mitigation:** Generate in batches, cache results, have fallback tools (Midjourney, DALL-E)

**4. Scope creep**
- **Risk:** Adding features beyond the vertical slice definition
- **Mitigation:** This document is the scope. If it's not listed here, it's Phase 4+.

### Medium Risks

**5. rembg/post-processing setup**
- **Risk:** Python environment issues, PyTorch installation problems
- **Mitigation:** Alternative: use online background removal tools (remove.bg)

**6. Phaser learning curve**
- **Risk:** User is new to Phaser, may hit unexpected API quirks
- **Mitigation:** Working maurya-market code as reference, Phaser docs/community

### Low Risks

**7. Save system bugs**
- **Risk:** Edge cases in localStorage serialization
- **Mitigation:** Simple data structure, version field for migration

---

## 12. Cut List (Priority Order)

> If running out of time, cut features in this order (top = cut first):

1. **Atmospheric polish** (dust, vignette) - Nice but not essential
2. **Prop tooltips** - Can add post-launch
3. **Auto-save** - Manual save is fine
4. **Historical facts panel** - Dialogue alone teaches enough
5. **Knowledge points** - Can add later
6. **Inventory UI panel** - Just track internally, show count
7. ~~Save/load~~ - **KEEP** (frustrating without it)
8. ~~NPC dialogue~~ - **KEEP** (core experience)
9. ~~Player movement~~ - **KEEP** (fundamental)
10. ~~Background art~~ - **KEEP** (defines the game's look)

**Absolute minimum viable product:**
Background + player movement + 2 NPCs with dialogue + save/load = playable demo

---

## 13. What Claude Code Can Build vs Human Decisions

### Claude Code Can Build (~40%)
- Project scaffolding (index.html, game.js skeleton)
- NPC_DATA / PROP_DATA / COLLECTIBLE_DATA structures (once content is written)
- Inventory system logic
- Save/load system
- Knowledge points tracking
- Dialogue UI (port from maurya-market)
- Tooltip system (port from maurya-market)
- Collectible pickup logic
- Loading screen HTML/CSS
- Vercel configuration

### Requires Human Judgment (~60%)
- Art direction ("what does Indus Valley look like?")
- Gemini prompt engineering (iterative, visual evaluation)
- Asset curation (picking best AI outputs)
- NPC positioning on background (visual placement)
- Collision boundary placement (must match art)
- Dialogue writing (historical research + creative writing)
- Historical fact research
- Visual polish tuning (colors, particle density, vignette intensity)
- "Does this feel right?" taste decisions

---

## 14. Future Expansion (Post-Vertical Slice)

**Multi-Era System:**
- Hot-swap asset packs (Indus Valley → Mauryan → Gupta → Mughal)
- Era-specific dialogue and quests
- Time travel mechanic (artifacts carry across eras)

**AI Narrative Layer:**
- Replace pre-written dialogue with fine-tuned LLM responses
- Dynamic conversations based on player history
- Context: `{era: "IndusValley", npc: "merchant", playerKnowledge: 12}`

**Enhanced Gameplay:**
- NPC schedules (morning/evening positions)
- Day/night cycle
- Crafting (combine artifacts)
- Trade/economy simulation
- Sound effects + ambient music

**Technical Upgrades:**
- TypeScript + Vite (Phase 4 refactor)
- Tilemap system (replace pre-rendered background)
- 8-direction movement
- Automated asset generation pipelines
- Cloud saves (Firebase/Supabase)

---

## 15. Next Steps

1. **Run Gemini pre-flight test** (2-4 hours) - Validate asset generation works
2. **Clone maurya-market pattern** - Copy structure, swap content
3. **Write Indus Valley NPC dialogue** - Historical research + creative writing
4. **Get playable skeleton running** - Placeholder art, real mechanics
5. **Generate assets one at a time** - Background first (highest impact)
6. **Iterate and polish** - Make it feel good
7. **Deploy to Vercel** - Share with the world

---

**Document Status:** Revised with realistic estimates and scope cuts
**Approach:** Modified Path A (Rapid Prototype → Optional Refactor)
**Estimated Timeline:** 7-12 weeks at 2-3 hours/day
**Key Principle:** "The enemy is not bad code — it is an unfinished project."
