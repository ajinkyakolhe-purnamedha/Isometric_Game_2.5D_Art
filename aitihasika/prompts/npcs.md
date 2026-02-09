# Stage 4: NPCs

**Pipeline position:** Stage 4 of 6 (after all Props)
**Attach to prompt:** Background image + 2-3 best accepted prop images
**Output:** `assets/npcs/*.png`
**Expected iterations:** 5-8 per character

---

## Base Prompt Template (All NPCs)

```
[ATTACH: background image + 2-3 best prop images]

[PASTE STYLE BLOCK from _reference/style-notes.md]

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
standing on the ground plane. Feet at bottom of image.

Character: [SPECIFIC CHARACTER DESCRIPTION BELOW]
```

---

## merchant.png
Game scale: 0.40 | Position: (0.16, 0.74) — left area, lower

```
Character: Indus Valley merchant, middle-aged man. Standing upright in a
confident, welcoming pose. Wearing a draped unstitched cotton garment
(dhoti-like wrap around lower body, cloth draped over left shoulder).
A simple cotton turban. Short trimmed beard. Warm brown skin.
Wears a string of carnelian beads (red-orange) around neck — his most
colorful element. Holds a small set of cubic stone weights in his right hand.
Expression: friendly, inviting.
Height: roughly 140-160 pixels at final scale.
```

**Key detail to verify:** The carnelian beads should be the only splash of color. Everything else should be warm neutrals.

---

## potter.png
Game scale: 0.40 | Position: (0.68, 0.55) — right area, middle

```
Character: Indus Valley woman potter, adult. Standing beside her work area,
slightly turned to display her craft. Wearing a simple wrapped cotton garment
(early sari-like drape). Hair pulled back and tied with a cloth band that has
clay stains. Traces of grey clay on her hands and forearms. No heavy jewelry —
a simple bangle or two. Expression: warm pride in her work.
Height: roughly 140-160 pixels at final scale.
```

**Key detail to verify:** Clay traces on hands. Simple clothing — avoid ornate sari designs (those are much later historically).

---

## elder.png
Game scale: 0.40 | Position: (0.19, 0.90) — lower-left area

```
Character: Elderly Indus Valley man, a respected teacher/elder figure.
Standing with a slight scholarly stoop, or leaning gently on a walking stick.
White or grey hair, longer beard. Wearing a plain white/cream dhoti and a
draped shawl. Minimal adornment — perhaps a single seal pendant on a cord.
Thin build, weathered face. Expression: calm wisdom, gentle eyes.
Height: roughly 140-160 pixels at final scale.
```

**Key detail to verify:** Should look clearly older than the merchant. White/grey hair is essential for readability at game scale.

---

## child.png
Game scale: 0.38 | Position: (0.49, 0.90) — lower-center area

```
Character: Young Indus Valley boy, about 8-10 years old. Standing in an
energetic pose — slightly shifted weight, like he's about to run off.
Wearing only a short simple cotton cloth around the waist. Holding a small
terracotta toy cart with disc wheels in one hand. Bare feet. Short dark hair,
bright curious eyes, wide smile.
IMPORTANT: Noticeably shorter than adult NPCs — about 70-75% of adult height.
Height: roughly 110-120 pixels at final scale.
```

**Key detail to verify:** Must be clearly shorter than adults. The toy cart is his identifying prop — should be visible at game scale.

---

## Post-Processing (Each NPC)
1. `rembg` background removal
2. Check isometric angle matches background (common failure: character faces straight-on instead of 3/4)
3. Color-correct skin tones and clothing to warm palette
4. Check scale: place in-game, should look proportional to props and buildings
5. Verify the NPC doesn't look "pasted in" — if the style is off, regenerate

## Selection Criteria (Priority Order)
1. Perspective matches background (3/4 isometric view, not straight-on)
2. Style matches world (same painterly quality, same detail level)
3. Color palette matches (warm tones, no out-of-place cool colors)
4. Character is identifiable at 40% scale (silhouette reads clearly)
5. Historically plausible (no anachronistic clothing or objects)
6. Clean transparency edges
