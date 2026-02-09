# Stage 0: Style Anchor

**Pipeline position:** Stage 0 of 6 (FIRST — everything depends on this)
**Attach to prompt:** Nothing — this is the seed
**Output:** `_reference/style-anchor-SELECTED.png` (NOT a game asset)
**Expected iterations:** 5-10

---

## Purpose

This is a concept art piece. It will never appear in the game. Its only purpose is to establish the visual language so every later generation has a shared target to match against.

---

## Prompt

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

---

## Selection Criteria

Generate 5-10 variations. Select the one where:

1. **Isometric angle is clearest** — buildings read as 3D, not flat
2. **Lighting is most consistent** — single light source, upper-left
3. **Color palette is warmest** without being muddy
4. **Style is most "game art"** — not a painting, not a photo, not anime
5. **There's enough open ground** — a character could walk through this

---

## After Selection

1. Save as `_reference/style-anchor-SELECTED.png`
2. Save 2-3 runner-ups as `_reference/style-anchor-v1.png`, etc.
3. Open the selected image and write the Style Block:

**Study the image and describe specifically:**
- What do the shadows look like? (soft? hard? what color?)
- What's the dominant hue? (sample 3-4 hex colors from different areas)
- How detailed is it? (individual bricks visible? or impressionistic blobs?)
- What's the brushwork like? (smooth? textured? digital-clean? painterly?)
- What's the lighting temperature? (warm golden? neutral? cool?)

Write all of this into `_reference/style-notes.md` under the Style Block section.

This style block gets pasted into EVERY subsequent prompt. It's the thread that holds the visual identity together across 20+ separate AI image calls.
