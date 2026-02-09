# AItihasika — Asset Generation Pipeline

**Date:** 2026-02-07
**Purpose:** Ordered asset generation with stage-to-stage dependency and iterative refinement loop
**Core Problem:** AI image generators produce isolated images. Without a deliberate pipeline, assets look like they're from different games.

---

## The Fundamental Constraint

Every AI image generation call is stateless. The model doesn't remember what it made last time. So if you generate a background, then generate an NPC separately, they will differ in:

- Perspective angle
- Lighting direction and color temperature
- Level of detail / rendering style
- Color saturation and palette
- Scale assumptions

**The pipeline exists to fight this.** Each stage's output becomes explicit context for the next stage's prompt. You carry forward a growing "style DNA" that constrains later generations toward coherence.

---

## Pipeline Overview

```
Stage 0: Style Anchor
   ↓ (style description extracted)
Stage 1: Background
   ↓ (background image attached as reference)
Stage 2: Large Props
   ↓ (background + props as reference)
Stage 3: Small Props
   ↓ (accumulated world reference)
Stage 4: NPCs
   ↓ (full scene as reference)
Stage 5: Collectibles
   ↓ (full scene as reference)
Stage 6: Player Spritesheet
   ↑ (hardest — benefits from all prior context)
```

Each arrow means: "attach the previous stage's selected output to the next stage's prompt."

**Why this order:**
- Background first because everything else sits on it — it defines perspective, lighting, palette
- Large props before small props — they occupy more visual space, easier to get right, establish scale
- Props before NPCs — props are geometrically simpler (no faces, no anatomy), and NPCs need to match the world they inhabit
- NPCs before collectibles — collectibles are tiny and need to contrast with the established world
- Player last — 16-frame spritesheet is the hardest asset, and having the full visual context maximizes consistency

---

## Stage 0: Style Anchor

**Goal:** Establish the visual language before generating any game asset.
**Output:** Not a game asset. A reference image + written style description.
**Effort:** 1-2 hours

This is a concept art piece. It will never appear in the game. Its sole purpose is to anchor the aesthetic so every later generation has a shared visual target.

### Prompt

```
Concept art for an isometric 2.5D game set in the Indus Valley Civilization,
Mohenjo-daro, circa 2500 BC.

Scene: A sunlit marketplace with fired-brick buildings, flat roofs, and a wide
main street. Covered drainage channels run along the edges. A public well sits
at a crossroads. Market stalls with cotton awnings display pottery and copper
tools. In the distance, the citadel mound rises above the lower town.

Art style: Painterly digital illustration for a video game. Slightly
desaturated warm palette. NOT photorealistic — stylized like a hand-painted
game background. Visible brushwork. Atmospheric perspective (distant objects
slightly hazier). Warm afternoon light from the upper-left, casting soft
shadows to the lower-right.

Color palette constraints:
- Dominant: warm terracotta browns, sandy beige, muted ochre
- Accent: dusty gold (#d4a853), deep sepia (#1a1207)
- Avoid: saturated reds, blues, greens. Everything is warm and earthy.
- Sky: pale warm amber, not blue

Camera: Isometric ~30° top-down angle, slightly tilted toward the viewer.
The ground plane recedes upward. Buildings are seen from above-and-to-the-side.

Include: architectural details (bricks in 4:2:1 ratio), a few empty market
stalls, drainage channels, scattered pottery, a well. Do NOT include people
or characters — those are separate sprites.
```

### Selection Criteria
Generate 5-10 variations. Select the one where:
1. The isometric angle is clearest (buildings read as 3D, not flat)
2. The lighting is most consistent (single light source, upper-left)
3. The color palette is warmest without being muddy
4. There's enough open ground for a character to walk through

### Style DNA Extraction

After selecting the best output, write down what makes it work. This becomes the **style block** — a paragraph you prepend to every subsequent prompt.

Example style block (fill in after actual generation):

```
STYLE BLOCK (carry forward to all prompts):
Match the visual style of the attached reference image exactly.
Painterly digital illustration, warm desaturated palette dominated by
terracotta browns and sandy beige. Dusty gold accents. Light from upper-left.
Soft shadows. Atmospheric perspective. Isometric ~30° camera angle.
Visible brushwork texture. NOT photorealistic — stylized game art.
Color temperature: warm amber (no cool blues or greens).
```

---

## Stage 1: Background

**Goal:** The game's scene image. Everything else sits on top of this.
**Input:** Style anchor image + style block
**Output:** `assets/background/indus-village.png` (1024x564)
**Effort:** 3-5 days (10-20 iterations)

### Prompt

```
[ATTACH: Stage 0 style anchor image]

[STYLE BLOCK from Stage 0]

Generate a game background for a 2.5D isometric game. Resolution: 1024x564 pixels.

Scene: Bird's-eye isometric view of a Mohenjo-daro marketplace, circa 2500 BC.
The scene should have:

TOP THIRD (background):
- Fired-brick buildings with flat roofs, seen from above
- The citadel mound visible in the far background
- Atmospheric haze on distant structures

MIDDLE THIRD (main play area):
- Wide main street running roughly left-to-right
- Covered drainage channels along street edges (visible brick channels)
- Empty market stalls with simple cotton awnings (NO people at stalls)
- A circular brick-lined public well (center-left area)
- Scattered pottery and baskets near stalls (decorative, not interactive)

BOTTOM THIRD (foreground):
- More open ground (walkable area for the player)
- A few brick structures at the edges
- Slight foreground overlap for depth

CRITICAL: Leave large open areas on the ground. Characters and interactive
objects will be placed as separate sprites. Do NOT draw any people, animals,
or movable objects. Only architecture, ground, and fixed decorative elements.

The image must tile well at edges — no bright focal points at the very edges
that would clash with the vignette overlay.

Lighting: Warm afternoon sun from upper-left. Consistent shadow direction
(lower-right). Golden warm color temperature throughout.
```

### Post-Processing
1. Resize to exactly 1024x564 if needed
2. Color-correct to match palette (adjust toward warm if too cool)
3. Darken edges slightly (the game adds a vignette, but a slight pre-darkening helps)
4. Test in-game immediately — load as `village-bg` and check that there's enough walkable space

### What to Carry Forward
- The final background image (attach to ALL subsequent prompts)
- Note the exact lighting direction that ended up in the selected image
- Note the exact brown/beige tones — later assets must match these specific hues

---

## Stage 2: Large Props

**Goal:** The bigger interactive objects that occupy significant screen space.
**Input:** Style block + background image
**Output:** `pottery-stall.png`, `well.png`, `bullock-cart.png`, `seal-stone.png`
**Effort:** 1-2 days

### Why Large Props First
Large props are the "furniture" of the scene. They:
- Occupy 5-10% of the screen each
- Establish the scale for smaller objects and characters
- Are geometrically simple (no faces, no anatomy)
- Serve as additional style references for later stages

### Base Prompt Template

```
[ATTACH: Stage 0 style anchor + Stage 1 background image]

[STYLE BLOCK from Stage 0]

Generate a single game prop sprite for a 2.5D isometric game.
This object will be placed ON TOP of the attached background image,
so it MUST match the background's:
- Isometric perspective angle (~30°)
- Lighting direction (upper-left, shadows lower-right)
- Color palette (warm terracotta browns, sandy beige, dusty gold)
- Art style (painterly, slightly desaturated, visible brushwork)

CRITICAL: Transparent background (PNG with alpha channel).
The object should look like it naturally belongs in the attached scene.

Object: [SPECIFIC OBJECT DESCRIPTION]

Scale reference: This object will be displayed at roughly [X]% of the
scene width. Keep proportions appropriate for that size.
```

### Individual Props

**pottery-stall.png** — Displayed at ~42% scale
```
Object: An Indus Valley pottery workshop stall. A low wooden display table
showing painted pottery — bowls, jars, and plates with geometric patterns
(zigzags, intersecting circles, pipal leaf motifs) in red-brown paint on
buff clay. A potter's wheel sits to one side. Simple cotton awning overhead.
Seen from isometric 3/4 view. About 200x180 pixels effective size.
```

**well.png** — Displayed at ~45% scale
```
Object: An ancient brick-lined public well. Circular structure with a low
raised rim made of standardized fired bricks (warm brown). Simple wooden
crossbeam over the opening with a rope-and-clay-pot mechanism. The bricks
should match the background architecture. Seen from isometric 3/4 view.
About 150x160 pixels effective size.
```

**bullock-cart.png** — Displayed at ~38% scale
```
Object: A wooden bullock cart (without animals). Two large solid disc wheels
made of wood. Flat wooden platform for carrying goods. Some pottery jars
and fabric bundles loaded on it. Resting on the ground, wheels visible.
Seen from isometric 3/4 view. About 180x140 pixels effective size.
```

**seal-stone.png** — Displayed at ~38% scale
```
Object: A seal-carving workshop. A low stone workbench with several small
steatite seals in various stages of carving. Visible seal designs: a
unicorn-like animal, geometric patterns, and Indus script characters etched
into grey-green soapstone. Small copper carving tools scattered on the bench.
Seen from isometric 3/4 view. About 160x140 pixels effective size.
```

### Post-Processing (Each Prop)
1. Run `rembg` for background removal (or use online tool)
2. Manual cleanup of transparency edges if needed
3. Color-correct to match background palette (critical — adjust hue/saturation)
4. Place in-game at target position, check scale and perspective match
5. Iterate if the perspective angle is noticeably different from background

---

## Stage 3: Small Props

**Goal:** Smaller environmental objects.
**Input:** Style block + background + large props
**Output:** `grain-sacks.png`, `brick-stack.png`
**Effort:** 0.5-1 day

### Prompt Template

Same base template as Stage 2, but now also attach 1-2 of the best large prop images as additional style references. This gives the model more examples of "what objects in this world look like."

```
[ATTACH: background image + 1-2 best large prop images]

[STYLE BLOCK]

Same instructions as the prop template above.

Additional context: See the attached prop images for the exact style,
level of detail, and color palette these objects should match.
```

**grain-sacks.png** — Displayed at ~42% scale
```
Object: A small pile of grain storage sacks. 3-4 burlap/woven fabric bags
filled with grain (wheat or barley), some slightly open showing golden grain.
Stacked casually, not perfectly neat. Warm brown burlap color matching the
background palette. About 120x100 pixels effective size.
```

**brick-stack.png** — Displayed at ~42% scale
```
Object: A neat stack of standardized fired bricks. Indus Valley style bricks
in 4:2:1 length-width-height ratio. Warm reddish-brown color matching the
background buildings. Stacked 3-4 layers high, orderly. A few loose bricks
at the base. About 120x90 pixels effective size.
```

---

## Stage 4: NPCs

**Goal:** Character sprites that look like they belong in the world.
**Input:** Style block + background + all props (establishes the full visual world)
**Output:** `merchant.png`, `potter.png`, `elder.png`, `child.png`
**Effort:** 2-3 days (3-5 attempts per character)

### Why NPCs After Props
NPCs are harder than props because:
- Human anatomy is harder to render consistently in isometric perspective
- Faces and expressions require more precision
- Clothing/cultural details must be historically plausible
- They need to look like they *inhabit* the world, not like they were pasted in

By this point you have 8+ reference images (background + 6 props) all in the same style. This accumulated context gives the model the best chance of matching.

### Base Prompt Template

```
[ATTACH: background image + 2-3 best prop images]

[STYLE BLOCK]

Generate a single character sprite for a 2.5D isometric game.
This character will be placed ON TOP of the attached background image,
standing among the attached prop objects.

The character MUST match:
- The isometric perspective of the background (~30° angle, 3/4 view,
  character faces slightly toward camera)
- The color palette (warm browns, beige, dusty gold — no bright colors)
- The painterly art style (NOT anime, NOT pixel art, NOT photorealistic)
- The lighting (upper-left warm light, soft shadows)

Transparent PNG background. Single character, full body visible,
standing on the ground plane.

Character: [SPECIFIC CHARACTER DESCRIPTION]

IMPORTANT: The character's feet should be at the bottom of the image.
The character should be proportioned to look natural at ~40% scale
relative to the background buildings.
```

### Individual NPCs

**merchant.png**
```
Character: Indus Valley merchant, middle-aged man. Standing upright in a
confident, welcoming pose. Wearing a draped unstitched cotton garment
(dhoti-like wrap around lower body, cloth over left shoulder). A simple
cotton turban. Short trimmed beard. Warm brown skin. Wears a string of
carnelian beads (red-orange) around neck — his most colorful element.
Holds a small set of cubic stone weights in his right hand. Expression:
friendly, inviting. Height: roughly 140-160 pixels at final scale.
```

**potter.png**
```
Character: Indus Valley woman potter, adult. Standing beside her work area,
slightly turned to display her craft. Wearing a simple wrapped cotton
garment (early sari-like drape). Hair pulled back and tied with a cloth
band that has clay stains. Traces of grey clay on her hands and forearms.
No heavy jewelry — a simple bangle or two. Expression: warm pride in her
work. Height: roughly 140-160 pixels at final scale.
```

**elder.png**
```
Character: Elderly Indus Valley man, a respected teacher/elder figure.
Standing with a slight scholarly stoop, or leaning gently on a walking
stick. White or grey hair, longer beard. Wearing a plain white/cream
dhoti and a draped shawl. Minimal adornment — perhaps a single seal
pendant. Thin build, weathered face. Expression: calm wisdom, gentle eyes.
Height: roughly 140-160 pixels at final scale.
```

**child.png**
```
Character: Young Indus Valley boy, about 8-10 years old. Standing in
an energetic pose — slightly shifted weight, like he's about to run off.
Wearing only a short simple cotton cloth. Holding a small terracotta toy
cart with disc wheels in one hand. Bare feet. Short dark hair, bright
curious eyes, wide smile. Noticeably shorter than adult NPCs (~70-75%
of adult height). Height: roughly 110-120 pixels at final scale.
```

### Post-Processing (Each NPC)
1. `rembg` background removal
2. Check that the isometric angle roughly matches the background (common failure: character faces straight-on instead of 3/4)
3. Color-correct skin tones and clothing to warm palette
4. Check scale: place in-game, should look proportional to props and buildings
5. If the style is noticeably different, regenerate with a stronger style block

---

## Stage 5: Collectibles

**Goal:** Small pickup items that are recognizable at tiny scale and slightly "special" looking.
**Input:** Style block + background + all prior assets
**Output:** `pottery-shard.png`, `seal.png`, `bead-necklace.png`
**Effort:** 0.5-1 day

### Design Constraint
Collectibles must do two contradictory things:
1. Match the world's style (so they don't look pasted in)
2. Stand out from the environment (so the player notices them)

The game handles #2 with a glowing ring and float animation. So the assets themselves should match the world style — the code makes them special.

### Base Prompt Template

```
[ATTACH: background + 1 prop + 1 NPC for full style context]

[STYLE BLOCK]

Generate a small item sprite for a 2.5D isometric game.
This is a collectible pickup item — it should be a single small object,
clearly identifiable even at very small sizes (about 40-50 pixels wide
in the game).

Match the attached world's style, palette, and lighting exactly.
Transparent PNG background. Object sits on the ground plane.

Item: [SPECIFIC ITEM DESCRIPTION]
```

**pottery-shard.png**
```
Item: A curved fragment of ancient painted pottery. Shows part of a
geometric pattern — red-brown zigzag lines and a partial pipal leaf motif
painted on buff/cream clay. The broken edges are visible. A single shard,
about 40x35 pixels effective size.
```

**seal.png**
```
Item: A small square Indus Valley steatite seal, about 2.5cm per side.
Grey-green soapstone. The carved face shows a unicorn-like animal in
profile with 5-6 Indus script characters above it. A small perforated
boss on the back (not visible from this angle, but the seal should look
like a chunky square tablet). About 40x40 pixels effective size.
```

**bead-necklace.png**
```
Item: A carnelian bead necklace lying in a loose coil on the ground.
String of polished red-orange carnelian beads (the most colorful object
in the game) with a few smaller gold spacer beads between them. The beads
catch the warm light. About 50x40 pixels effective size.
```

---

## Stage 6: Player Spritesheet

**Goal:** 16-frame walk cycle (4 directions x 4 frames each).
**Input:** Style block + full scene context (everything generated so far)
**Output:** `assets/player/player-spritesheet.png` (264x568, 4x4 grid of 66x142 frames)
**Effort:** 3-5 days (HIGHEST RISK)

### Why This Is the Hardest Asset

A spritesheet requires **internal consistency across 16 frames**:
- Same character proportions in every frame
- Same clothing, colors, face in every frame
- Smooth motion progression (frame 1 → 2 → 3 → 4 reads as walking)
- Four different angles of the same character

Current AI image generators are bad at this. Each frame tends to drift: slightly different proportions, different clothing details, different face. The result looks jittery in-game.

### Strategy: Frame-by-Frame With Maximum Context

Do NOT try to generate all 16 frames in a single call. Instead:

**Step 1: Generate the reference pose (idle-down, frame 0)**
```
[ATTACH: background + 1-2 NPCs for world context]

[STYLE BLOCK]

Generate a single character for a 2.5D isometric game.
This is the PLAYER CHARACTER — a young Indus Valley traveler/explorer.

Full body, facing toward the camera (front-facing, isometric 3/4 angle).
Standing idle pose. Both feet on the ground, weight evenly distributed.

Appearance: Young adult male, slim athletic build. Warm brown skin, short
dark hair. Wearing a simple cotton dhoti (wrapped lower garment, knee-length)
and a light cotton shawl draped over one shoulder. Simple leather sandals.
A small cloth satchel at his hip. No jewelry, no weapons — he's a curious
traveler, not a warrior.

Transparent PNG background. Character should be proportioned to fit in a
66x142 pixel frame (taller than wide — full body with some headroom).

IMPORTANT: Keep the design SIMPLE. Few colors, clear silhouette, minimal
small details. This character needs to look consistent across 16 animation
frames.
```

**Step 2: Generate the 4 idle poses (one per direction)**

Use the selected frame 0 as reference:
```
[ATTACH: the selected idle-down frame]

Generate the same character from the attached image, now seen from
[RIGHT SIDE / BACK / LEFT SIDE]. Exact same clothing, proportions,
colors, and art style. Standing idle pose. Same 66x142 pixel frame size.
Transparent background.
```

**Step 3: Generate walk frames for each direction**

For each direction, generate 3 additional frames (frame 0 is the idle):
```
[ATTACH: the idle pose for this direction]

Generate 3 walking animation frames of this exact character.
Same clothing, proportions, colors, art style as the attached image.

Frame 1: Left foot forward, right arm forward (mid-stride start)
Frame 2: Feet passing, most upright position (stride peak)
Frame 3: Right foot forward, left arm forward (mid-stride end)

Each frame: 66x142 pixels, transparent background. The character should
be in the same position within the frame (centered, feet at bottom).
The ONLY difference between frames is leg and arm positions.
```

**Step 4: Assemble into spritesheet**

Use ImageMagick or any image editor to arrange the 16 frames into a 4x4 grid:
```bash
# Assuming frames are named: down-0.png, down-1.png, ..., left-3.png
montage down-{0,1,2,3}.png right-{0,1,2,3}.png \
        up-{0,1,2,3}.png left-{0,1,2,3}.png \
        -tile 4x4 -geometry 66x142+0+0 -background none \
        player-spritesheet.png
```

### Fallback Plans (In Order of Preference)
1. **Static 4-pose sprite** — Just the 4 idle frames, no walk animation. Still works, just no walking motion.
2. **Programmatic bob** — Single idle-down frame + slight Phaser tween to simulate movement.
3. **Free sprite recolored** — Find a matching free character sprite and color-shift to the game's palette.
4. **Manual pixel art** — At 66x142, a simple 4-frame walk cycle is manually achievable in a few hours.

---

## The Refinement Loop

At every stage above, you don't just generate once and move on. You run a refinement loop. This is where most of the time goes, and it's the difference between "AI-generated" and "AI-assisted, human-curated."

### Loop Structure

```
         ┌─────────────────────────────────┐
         │                                 │
         ▼                                 │
  ┌─────────────┐    ┌──────────────┐    ┌───────────┐
  │  1. GENERATE │───▶│  2. EVALUATE  │───▶│ 3. DECIDE │
  │  N variants  │    │  against      │    │           │
  │  (N = 3-10)  │    │  criteria     │    │ accept /  │
  └─────────────┘    └──────────────┘    │ adjust /  │
                                          │ reject    │
                                          └─────┬─────┘
                                                │
                            ┌───────────────────┼───────────────────┐
                            │                   │                   │
                            ▼                   ▼                   ▼
                      ┌──────────┐       ┌────────────┐     ┌────────────┐
                      │  ACCEPT  │       │   ADJUST   │     │   REJECT   │
                      │          │       │            │     │            │
                      │ Extract  │       │ Modify     │     │ Rewrite    │
                      │ style    │       │ prompt,    │     │ prompt     │
                      │ notes,   │       │ regenerate │     │ from       │
                      │ move to  │       │ with       │     │ scratch    │
                      │ next     │       │ feedback   │     │            │
                      │ stage    │       │            │     │            │
                      └──────────┘       └────────────┘     └────────────┘
```

### 1. Generate (Diverge)
- Run the prompt N times (3-10 depending on how expensive/fast the model is)
- Vary minor details between runs if the model supports seed variation
- Save ALL outputs, even bad ones — they inform what to avoid

### 2. Evaluate (Critique)
Check each output against these criteria (in priority order):

| Priority | Criterion | What to check |
|----------|-----------|---------------|
| 1 | **Perspective match** | Does the isometric angle match the background? |
| 2 | **Color coherence** | Do the hues, saturation, and value range match prior assets? |
| 3 | **Lighting consistency** | Is light coming from the same direction as the background? |
| 4 | **Style match** | Does it look like the same artist painted it? |
| 5 | **Historical plausibility** | Is it archaeologically reasonable for 2500 BC Indus Valley? |
| 6 | **Game readability** | Can you tell what it is at game scale (~40% of original)? |
| 7 | **Technical quality** | Clean edges? Good transparency? No artifacts? |

### 3. Decide

**Accept** — The asset passes all criteria. Proceed:
- Write a 2-3 sentence style note: what specifically works (e.g., "The warm ochre shadows match the background buildings. The brushwork density is right. The perspective reads as ~30° isometric.")
- Add this note to the style block for the next stage
- Move on

**Adjust** — Close but not right. Common adjustments:
- "Too saturated — add: 'slightly desaturated, dusty quality'"
- "Wrong perspective — add: 'camera angle exactly matching the attached background, NOT straight-on'"
- "Too detailed — add: 'simple shapes, minimal fine detail, must read clearly at 40% scale'"
- "Wrong lighting — add: 'light source at upper-left, shadow falls lower-right, matching the attached background'"

Modify the prompt with the specific feedback, regenerate.

**Reject** — Fundamentally wrong. The style, perspective, or subject is completely off.
Rewrite the prompt from scratch. Consider:
- Was the style block specific enough?
- Did you attach enough reference images?
- Is this model capable of this style at all? (Consider switching models)

### How Many Loops?

| Asset type | Typical loops to acceptance | Why |
|---|---|---|
| Background | 10-20 | Highest stakes, most subjective |
| Large props | 3-5 each | Simpler geometry, good references by now |
| Small props | 2-3 each | Very simple, strong style context |
| NPCs | 5-8 each | Faces and anatomy are hard |
| Collectibles | 2-4 each | Small and forgiving |
| Player frames | 5-15 per frame | Consistency across frames is brutal |

---

## The Meta Loop: Synthetic Variation Generation

Above the per-asset refinement loop sits a higher-level loop for building up a **synthetic style dataset**. This is how you turn scattered AI outputs into a coherent visual identity.

### The Problem It Solves

After generating 50+ images across all stages, your prompt engineering has evolved. Your early prompts were vague. Your later prompts are precise. But the early assets were generated with the vague prompts. They might not match the precision you achieved later.

The meta loop lets you revisit and regenerate earlier assets using everything you've learned.

### Loop Structure

```
PASS 1: Rough Generation (all stages, accept "good enough")
    ↓
    Style audit: which assets don't match each other?
    ↓
PASS 2: Targeted Regeneration (redo mismatched assets with refined prompts)
    ↓
    In-game test: screenshot the full scene, evaluate cohesion
    ↓
PASS 3: Polish (color-correct, touch up, finalize)
```

### Pass 1: Rough Generation

Go through all 6 stages in order. Accept assets that are "70% there" — don't aim for perfection. The goal is to populate the game with something in every slot so you can see the full picture.

After Pass 1 you have:
- 1 background
- 6 props
- 4 NPCs
- 3 collectibles
- Some version of the player (even if just a static sprite)
- A complete game you can walk around in

### Style Audit

Screenshot the game. Print it out or view it full-screen. Ask:

1. **What's the weakest asset?** — The one that most obviously "doesn't belong"
2. **What's the strongest asset?** — The one that feels most "right"
3. **What's the specific difference?** — Name it: color temperature? Detail level? Perspective angle? Rendering style?

Write this down. It becomes your regeneration brief.

### Pass 2: Targeted Regeneration

Regenerate ONLY the weakest assets. But now you have something you didn't have in Pass 1: a screenshot of the full scene. This is your most powerful reference image.

```
[ATTACH: full game screenshot showing all assets together]

[STYLE BLOCK — now very refined]

The attached screenshot shows the current state of the game. The overall
style is working well, but [SPECIFIC ASSET] doesn't match. Specifically:
[WHAT'S WRONG — e.g., "the pottery stall has too much detail compared to
the other props" or "the elder NPC has a cooler color temperature than
everything else"].

Regenerate [ASSET] to better match the overall scene. Keep: [WHAT WORKS].
Fix: [WHAT DOESN'T WORK].
```

### Pass 3: Polish

Post-processing pass across all assets:
1. Batch color correction — adjust all assets to the exact same warm palette
2. Consistency check — same level of edge softness, same shadow opacity
3. Final in-game test at all positions and scales

### How Many Meta Passes?

Realistically for a vertical slice: **2 passes total.** Pass 1 gets you 80% there. Pass 2 fixes the obvious outliers. A third pass has diminishing returns unless you're going for portfolio-quality polish.

---

## Practical Workflow Summary

### Per-Session Workflow (2-3 hours)

```
1. Open the game in browser (npx serve aitihasika/)
2. Open image generator in another tab
3. Pick the next asset in pipeline order
4. Copy the prompt from prompts/ folder
5. Attach reference images from previous stages
6. Generate 3-5 variations
7. Pick the best, run rembg, drop into assets/ folder
8. Reload game, check in context
9. If it works: update the style notes, move to next asset
10. If it doesn't: adjust prompt, regenerate
```

### Reference Image Strategy

| Stage | Attach to prompt |
|---|---|
| 0 (Style anchor) | Nothing — this is the seed |
| 1 (Background) | Style anchor |
| 2 (Large props) | Style anchor + background |
| 3 (Small props) | Background + 1-2 large props |
| 4 (NPCs) | Background + 2-3 best props |
| 5 (Collectibles) | Background + 1 prop + 1 NPC |
| 6 (Player) | Background + 1-2 NPCs + 1-2 props |
| Pass 2 (any) | Full game screenshot |

### File Naming for Iterations

Keep all generations, not just the selected ones:

```
prompts/
├── _reference/              ← Style anchor and screenshots
│   ├── style-anchor-v1.png
│   ├── style-anchor-v2.png  (generated, not selected)
│   ├── style-anchor-SELECTED.png
│   ├── full-scene-pass1.png (screenshot after pass 1)
│   └── style-notes.md       (accumulated style DNA)
├── _iterations/             ← All generated variations
│   ├── background/
│   │   ├── attempt-01.png
│   │   ├── attempt-02.png
│   │   ├── ...
│   │   └── attempt-SELECTED.png
│   ├── props/
│   │   ├── pottery-stall-01.png
│   │   ├── pottery-stall-02.png
│   │   └── pottery-stall-SELECTED.png
│   └── ...
├── background.md
├── npcs.md
├── props.md
├── collectibles.md
└── player.md
```

**Why keep rejected iterations:**
- They document what doesn't work (negative examples)
- They can be revisited if your style direction changes
- They help you refine prompts ("attempt-03 was too blue, I added 'no cool tones' and attempt-04 was better")

---

## Style Notes Template

Create `prompts/_reference/style-notes.md` and update it after each stage:

```markdown
# Style Notes (Living Document)

## Style Block (copy into every prompt)
[Updated after each stage — the most current version of the style description]

## Stage 0: Style Anchor
- Selected: style-anchor-v3.png
- What works: [specific notes]
- Key colors: [hex values sampled from the image]

## Stage 1: Background
- Selected: attempt-07.png
- Iterations: 12 total
- Lighting direction: upper-left, ~45°
- Key learning: [e.g., "Had to explicitly say 'no people' three times"]

## Stage 2: Large Props
- pottery-stall: attempt-02 (3 iterations)
  - Note: First attempt had wrong perspective, added "exactly matching
    the attached background's camera angle"
- well: attempt-04 (5 iterations)
  - Note: Kept generating modern-looking wells. Added "ancient, no metal
    parts, only brick and wood"
[... etc]
```

---

## Dependency Graph (Quick Reference)

```
                    ┌──────────────┐
                    │ Stage 0      │
                    │ Style Anchor │
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │ Stage 1      │
                    │ Background   │
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
       ┌──────▼──────┐    │     ┌──────▼──────┐
       │ Stage 2     │    │     │ Stage 3     │
       │ Large Props │    │     │ Small Props │
       └──────┬──────┘    │     └──────┬──────┘
              │            │            │
              └────────────┼────────────┘
                           │
                    ┌──────▼───────┐
                    │ Stage 4      │
                    │ NPCs         │
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │ Stage 5      │
                    │ Collectibles │
                    └──────┬───────┘
                           │
                    ┌──────▼───────┐
                    │ Stage 6      │
                    │ Player       │
                    └──────────────┘
                           │
                    ┌──────▼───────┐
                    │ META LOOP    │
                    │ Style Audit  │──── redo any weak asset
                    │ + Pass 2     │     with full-scene screenshot
                    └──────────────┘
```

Stages 2 and 3 can run in parallel since they only depend on Stage 1.
Everything else is sequential.

---

## Time Estimates

| Stage | Assets | Iterations | Hours | Calendar |
|---|---|---|---|---|
| 0. Style Anchor | 1 concept | 5-10 | 1-2 | Day 1 |
| 1. Background | 1 scene | 10-20 | 4-8 | Days 2-4 |
| 2. Large Props | 4 props | 3-5 each | 3-5 | Days 5-6 |
| 3. Small Props | 2 props | 2-3 each | 1-2 | Day 7 |
| 4. NPCs | 4 characters | 5-8 each | 5-8 | Days 8-11 |
| 5. Collectibles | 3 items | 2-4 each | 1-2 | Day 12 |
| 6. Player | 16 frames | 5-15 per frame | 6-12 | Days 13-17 |
| Meta: Pass 2 | 3-5 redos | 3-5 each | 3-5 | Days 18-19 |
| **Total** | | | **24-44 hrs** | **~3-4 weeks** |

At 2-3 hours/day, this is 8-22 sessions of asset generation work.

---

**Document Status:** Complete
**Next Step:** Run Stage 0 (Style Anchor) to validate the approach before committing to the full pipeline.
