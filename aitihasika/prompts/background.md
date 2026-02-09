# Stage 1: Background

**Pipeline position:** Stage 1 of 6 (after Style Anchor)
**Attach to prompt:** Style anchor image from `_reference/style-anchor-SELECTED.png`
**Output:** `assets/background/indus-village.png` (1024x564)
**Expected iterations:** 10-20

---

## Prompt

```
[ATTACH: Style anchor image]

[PASTE STYLE BLOCK from _reference/style-notes.md]

Generate a game background for a 2.5D isometric game. Resolution: 1024x564 pixels.

Scene: Bird's-eye isometric view of a Mohenjo-daro marketplace, circa 2500 BC.

TOP THIRD (background):
- Fired-brick buildings with flat roofs, seen from above
- The citadel mound visible in the far background
- Atmospheric haze on distant structures

MIDDLE THIRD (main play area):
- Wide main street running roughly left-to-right
- Covered drainage channels along street edges (visible brick channels)
- Empty market stalls with simple cotton awnings (NO people at stalls)
- A circular brick-lined public well (center-left area)
- Scattered pottery and baskets near stalls (decorative only)

BOTTOM THIRD (foreground):
- More open ground (walkable area for the player character)
- A few brick structures at the edges
- Slight foreground overlap for depth

CRITICAL: Leave large open areas on the ground for character sprites.
Do NOT draw any people, animals, or movable objects.

Lighting: Warm afternoon sun from upper-left. Consistent shadow direction
(lower-right). Golden warm color temperature throughout.
```

## Selection Criteria
1. Isometric angle is clear (~30° top-down)
2. Enough open walkable ground (bottom 60% of image)
3. Lighting is consistent (single source, upper-left)
4. Color palette is warm without being muddy
5. No people or movable objects drawn into the scene

## Post-Processing
1. Resize to exactly 1024x564
2. Color-correct toward warm palette if needed
3. Test in-game: `npx serve aitihasika/` — check walkable space
4. Note the exact lighting direction and key colors in `_reference/style-notes.md`

## What to Carry Forward
- The selected background image — attach to ALL subsequent prompts
- Update the style block in `_reference/style-notes.md`
