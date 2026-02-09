# Stage 6: Player Spritesheet

**Pipeline position:** Stage 6 of 6 (last — benefits from all prior context)
**Attach to prompt:** Background + 1-2 NPCs + 1-2 props (full world context)
**Output:** `assets/player/player-spritesheet.png` (264x568, 4x4 grid of 66x142 frames)
**Expected iterations:** 5-15 per frame group (HIGHEST RISK ASSET)

---

## Why This Is Last and Hardest

A spritesheet needs **internal consistency across 16 frames**: same proportions, same clothing, same colors, smooth walk cycle. Current AI generators are bad at this. Each frame drifts. The strategy: generate frame-by-frame with maximum prior context.

---

## Step 1: Reference Pose (idle-down, frame 0)

Generate the single most important frame first. Everything else must match this.

```
[ATTACH: background + 1-2 NPC images + 1-2 prop images]

[PASTE STYLE BLOCK from _reference/style-notes.md]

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
frames, so avoid complex patterns or tiny details that will be impossible
to reproduce consistently.
```

### Selection Criteria for Frame 0
1. Simple, clean design (can you imagine reproducing this from other angles?)
2. Clear silhouette at 55% scale (the game's player scale)
3. Matches world style and palette
4. Fits within 66x142 frame with headroom and foot room

---

## Step 2: Other Idle Poses (frames 0 of each direction)

Generate one at a time, always attaching the selected idle-down as reference.

### idle-right (frame 4)
```
[ATTACH: the selected idle-down frame]

Generate the EXACT SAME character from the attached image, now seen from
the RIGHT SIDE (character facing right, profile/3/4 view).
Exact same clothing, proportions, colors, and art style. Standing idle pose.
66x142 pixel frame. Transparent background.

CRITICAL: This must look like the SAME person as the attached image,
just rotated. Same dhoti, same shawl, same satchel, same sandals.
```

### idle-up (frame 8)
```
[ATTACH: the selected idle-down frame]

Same character, now seen from BEHIND (facing away from camera).
Back of head visible, back of dhoti and shawl visible.
Same proportions, colors, style. 66x142 frame. Transparent background.
```

### idle-left (frame 12)
```
[ATTACH: the selected idle-down frame + idle-right frame]

Same character, now facing LEFT. This should be a mirror of the right-facing
pose but NOT a literal pixel flip — the shawl drape and satchel position
should be consistent with the character's actual anatomy.
66x142 frame. Transparent background.
```

---

## Step 3: Walk Frames (3 additional frames per direction)

For each direction, generate 3 walk frames. Always attach the idle pose for that direction.

### Template for Walk Frames
```
[ATTACH: the idle pose for this direction]

Generate 3 walking animation frames of this EXACT character.
Same clothing, proportions, colors, art style as the attached image.

Frame 1: Left foot forward, right arm swinging forward (stride beginning)
Frame 2: Feet close together, most upright position (stride midpoint)
Frame 3: Right foot forward, left arm swinging forward (stride end)

CRITICAL REQUIREMENTS:
- Each frame is 66x142 pixels with transparent background
- The character is centered in each frame
- Feet are at the bottom of the frame in every frame
- The ONLY difference between frames is leg and arm positions
- Same face, same clothing, same colors, same proportions
- The character should NOT move position within the frame — only limbs move
```

---

## Step 4: Assemble Spritesheet

Arrange all 16 frames into a 4x4 grid:

```
Row 0: down-0  down-1  down-2  down-3    (frames 0-3)
Row 1: right-0 right-1 right-2 right-3   (frames 4-7)
Row 2: up-0    up-1    up-2    up-3       (frames 8-11)
Row 3: left-0  left-1  left-2  left-3    (frames 12-15)
```

### Using ImageMagick
```bash
montage down-0.png down-1.png down-2.png down-3.png \
        right-0.png right-1.png right-2.png right-3.png \
        up-0.png up-1.png up-2.png up-3.png \
        left-0.png left-1.png left-2.png left-3.png \
        -tile 4x4 -geometry 66x142+0+0 -background none \
        player-spritesheet.png
```

Final image should be exactly 264x568 pixels.

---

## Fallback Plans (In Order of Preference)

If AI cannot produce consistent frames:

1. **4-frame static** — Just the 4 idle frames (0, 4, 8, 12), duplicate each 4x. Player changes direction but doesn't animate walking. Still playable.

2. **Programmatic wobble** — Single idle-down frame. Use Phaser tween for a slight bob/tilt to simulate movement. Looks ok for a prototype.

3. **Free sprite recolored** — Find a matching top-down RPG character sprite from OpenGameArt/itch.io. Color-shift to match the game's warm palette using Hue/Saturation adjustment.

4. **Manual pixel art** — At 66x142, a simple 4-frame walk cycle per direction is manually achievable in 4-6 hours using Aseprite or Piskel.

---

## Post-Processing
1. Each individual frame: `rembg`, resize to exactly 66x142
2. Color-correct all frames together (batch — same adjustment to all 16)
3. Assemble into spritesheet grid
4. Test in-game: check walk animation at 8fps
5. Common issues: jittery motion (frames inconsistent), "ice skating" (feet don't match ground)
