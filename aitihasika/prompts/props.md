# Stages 2-3: Props

**Pipeline position:** Stage 2 (large) and Stage 3 (small), after Background
**Attach to prompt:** Style anchor + background image (Stage 2), add 1-2 large props (Stage 3)
**Output:** `assets/props/*.png`
**Expected iterations:** 2-5 per prop

---

## Base Prompt Template (All Props)

```
[ATTACH: style anchor + background image]
[ATTACH: (Stage 3 only) 1-2 previously accepted large prop images]

[PASTE STYLE BLOCK from _reference/style-notes.md]

Generate a single game prop sprite for a 2.5D isometric game.
This object will be placed ON TOP of the attached background image,
so it MUST match the background's:
- Isometric perspective angle (~30°)
- Lighting direction (upper-left, shadows lower-right)
- Color palette (warm terracotta browns, sandy beige, dusty gold)
- Art style (painterly, slightly desaturated, visible brushwork)

CRITICAL: Transparent background (PNG with alpha channel).
The object should look like it naturally belongs in the attached scene.

Object: [SPECIFIC OBJECT DESCRIPTION BELOW]
```

---

## Stage 2: Large Props (generate first)

### pottery-stall.png
Game scale: 0.42 | Position: center-upper area
```
Object: An Indus Valley pottery workshop stall. A low wooden display table
showing painted pottery — bowls, jars, and plates with geometric patterns
(zigzags, intersecting circles, pipal leaf motifs) in red-brown paint on
buff clay. A potter's wheel sits to one side. Simple cotton awning overhead.
Isometric 3/4 view. About 200x180 pixels effective size.
```

### well.png
Game scale: 0.45 | Position: center-left
```
Object: An ancient brick-lined public well. Circular structure with a low
raised rim made of standardized fired bricks (warm brown). Simple wooden
crossbeam over the opening with a rope-and-clay-pot mechanism. The bricks
should match the background architecture. Isometric 3/4 view.
About 150x160 pixels effective size.
```

### bullock-cart.png
Game scale: 0.38 | Position: right area
```
Object: A wooden bullock cart (without animals). Two large solid disc wheels
made of wood. Flat wooden platform for carrying goods. Some pottery jars
and fabric bundles loaded on it. Resting on the ground, wheels visible.
Isometric 3/4 view. About 180x140 pixels effective size.
```

### seal-stone.png
Game scale: 0.38 | Position: upper-left
```
Object: A seal-carving workshop. A low stone workbench with several small
steatite seals in various stages of carving. Visible seal designs: a
unicorn-like animal, geometric patterns, and Indus script characters etched
into grey-green soapstone. Small copper carving tools scattered on the bench.
Isometric 3/4 view. About 160x140 pixels effective size.
```

---

## Stage 3: Small Props (generate after large props)

Now attach 1-2 accepted large props as additional style references.

### grain-sacks.png
Game scale: 0.42 | Position: right of center
```
Object: A small pile of grain storage sacks. 3-4 burlap/woven fabric bags
filled with grain (wheat or barley), some slightly open showing golden grain.
Stacked casually. Warm brown burlap color matching the background palette.
About 120x100 pixels effective size.
```

### brick-stack.png
Game scale: 0.42 | Position: lower-center
```
Object: A neat stack of standardized fired bricks. Indus Valley style bricks
in 4:2:1 length-width-height ratio. Warm reddish-brown color matching the
background buildings. Stacked 3-4 layers high, orderly. A few loose bricks
at the base. About 120x90 pixels effective size.
```

---

## Post-Processing (Each Prop)
1. `rembg` or online tool for background removal
2. Manual cleanup of transparency edges
3. Color-correct to match background (critical — sample hues from background, compare)
4. Place in-game at target position, verify scale and perspective
5. If perspective doesn't match background, note in adjustment and regenerate

## Selection Criteria
1. Perspective matches background (same isometric angle)
2. Lighting matches (upper-left source, consistent shadows)
3. Color temperature matches (no cool-toned props in warm scene)
4. Readable at game scale (can you tell what it is at 40% size?)
5. Clean transparency (no halo, no background remnants)
