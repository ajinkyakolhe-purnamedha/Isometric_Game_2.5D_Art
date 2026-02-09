# Stage 5: Collectibles

**Pipeline position:** Stage 5 of 6 (after NPCs)
**Attach to prompt:** Background + 1 prop + 1 NPC (for full world context)
**Output:** `assets/collectibles/*.png`
**Expected iterations:** 2-4 per item

---

## Base Prompt Template (All Collectibles)

```
[ATTACH: background + 1 prop image + 1 NPC image]

[PASTE STYLE BLOCK from _reference/style-notes.md]

Generate a small item sprite for a 2.5D isometric game.
This is a collectible pickup item — a single small object that a player
finds on the ground. It should be clearly identifiable even at very small
display size (about 40-50 pixels wide in the game).

Match the attached world's style, palette, and lighting exactly.
Transparent PNG background. Object sits on the ground plane.
Isometric 3/4 view matching the attached scene.

Item: [SPECIFIC ITEM DESCRIPTION BELOW]
```

---

## pottery-shard.png
Game scale: 0.18 | Position: (0.30, 0.85) | Knowledge: +1

```
Item: A curved fragment of ancient painted pottery. Shows part of a geometric
pattern — red-brown zigzag lines and a partial pipal leaf motif painted on
buff/cream clay. The broken edges are visible. A single shard lying on the
ground. About 40x35 pixels effective size when displayed in game.
```

---

## seal.png
Game scale: 0.18 | Position: (0.72, 0.60) | Knowledge: +2

```
Item: A small square Indus Valley steatite seal, about 2.5cm per side.
Grey-green soapstone. The carved face shows a unicorn-like animal in profile
with 5-6 Indus script characters carved above it. The seal looks like a
chunky square tablet lying on the ground. About 40x40 pixels effective size.
```

---

## bead-necklace.png
Game scale: 0.18 | Position: (0.82, 0.92) | Knowledge: +1

```
Item: A carnelian bead necklace lying in a loose coil on the ground. String
of polished red-orange carnelian beads (the most colorful object in the game)
with a few smaller gold spacer beads between them. The beads catch the warm
light. About 50x40 pixels effective size.
```

---

## Post-Processing
1. `rembg` background removal
2. These are small — ensure they're still readable after removing background
3. Color-correct to match world palette
4. Test in-game: the game adds a glowing ring and float animation, so check the item looks good with that effect
5. Verify the item is identifiable at 0.18 scale (the actual display size)

## Selection Criteria
1. Identifiable at tiny size (clear shape/silhouette)
2. Matches world style and palette
3. Doesn't have overly fine detail that becomes mud at small scale
4. Clean transparency
