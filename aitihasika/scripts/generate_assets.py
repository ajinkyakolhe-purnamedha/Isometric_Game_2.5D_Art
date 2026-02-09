#!/usr/bin/env python3
"""
AItihasika — Asset Generation Pipeline
Generates game assets using Google Gemini, following the staged pipeline
where each stage's output feeds into the next stage's prompt.

Setup:
    pip install -r requirements.txt
    export GEMINI_API_KEY=your_key_here

Usage:
    python generate_assets.py 0                     # Stage 0: style anchor
    python generate_assets.py 1 --count 5           # Stage 1: background (5 variations)
    python generate_assets.py 2 --asset well        # Stage 2: just the well prop
    python generate_assets.py 4                     # Stage 4: all NPCs
    python generate_assets.py 6 --step idle         # Stage 6: player idle poses only
    python generate_assets.py accept 1 003          # Accept iteration 003 as Stage 1 result
    python generate_assets.py status                # Show pipeline progress

Pipeline order: 0 → 1 → 2 → 3 → 4 → 5 → 6
Each stage attaches selected outputs from prior stages as reference images.
"""

import os
import sys
import time
import shutil
import argparse
from pathlib import Path
from datetime import datetime

# ---------------------------------------------------------------------------
# Paths
# ---------------------------------------------------------------------------

SCRIPT_DIR = Path(__file__).parent
PROJECT_DIR = SCRIPT_DIR.parent              # aitihasika/
ASSETS_DIR = PROJECT_DIR / "assets"
PROMPTS_DIR = PROJECT_DIR / "prompts"
ITERATIONS_DIR = PROMPTS_DIR / "_iterations"
REFERENCE_DIR = PROMPTS_DIR / "_reference"
STYLE_BLOCK_FILE = REFERENCE_DIR / "style-block.txt"

# Ensure directories exist
ITERATIONS_DIR.mkdir(parents=True, exist_ok=True)
REFERENCE_DIR.mkdir(parents=True, exist_ok=True)

# ---------------------------------------------------------------------------
# Gemini client (lazy init)
# ---------------------------------------------------------------------------

_client = None

def get_client():
    global _client
    if _client is None:
        api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
        if not api_key:
            print("Error: Set GEMINI_API_KEY or GOOGLE_API_KEY environment variable.")
            sys.exit(1)
        from google import genai
        _client = genai.Client(api_key=api_key)
    return _client

# ---------------------------------------------------------------------------
# Style block
# ---------------------------------------------------------------------------

DEFAULT_STYLE_BLOCK = """Match this visual style exactly: painterly digital illustration, warm
desaturated palette dominated by terracotta browns and sandy beige. Dusty
gold accents. Light from upper-left. Soft shadows. Atmospheric perspective.
Isometric ~30° camera angle. Visible brushwork texture. NOT photorealistic
— stylized game art. Color temperature: warm amber (no cool blues or greens)."""

def load_style_block():
    """Load the style block written after Stage 0, or use default."""
    if STYLE_BLOCK_FILE.exists():
        text = STYLE_BLOCK_FILE.read_text().strip()
        if text:
            return text
    return DEFAULT_STYLE_BLOCK

# ---------------------------------------------------------------------------
# Reference image loading
# ---------------------------------------------------------------------------

def find_selected(stage_name):
    """Find the SELECTED image for a given stage/asset name."""
    # Check _reference/ for files named like: stage-1-SELECTED.png, well-SELECTED.png
    for pattern in [f"{stage_name}-SELECTED.*", f"{stage_name}_SELECTED.*"]:
        matches = list(REFERENCE_DIR.glob(pattern))
        if matches:
            return matches[0]
    # Also check _iterations/{stage_name}/ for a SELECTED file
    stage_dir = ITERATIONS_DIR / stage_name
    if stage_dir.exists():
        matches = list(stage_dir.glob("*SELECTED*"))
        if matches:
            return matches[0]
    return None

def load_reference_images(stage):
    """Load the reference images needed for a given stage number."""
    from PIL import Image
    refs = []

    if stage == 0:
        return refs  # No references needed

    # Stage 1+ needs style anchor
    anchor = find_selected("stage-0")
    if anchor:
        refs.append(Image.open(anchor))

    if stage == 1:
        return refs  # Just the style anchor

    # Stage 2+ needs background
    bg = find_selected("stage-1")
    if not bg:
        # Fall back to the actual game background
        fallback = ASSETS_DIR / "background" / "indus-village.png"
        if fallback.exists():
            bg = fallback
    if bg:
        refs.append(Image.open(bg))

    if stage in (2, 3):
        # Stage 3 also gets 1-2 large props as reference
        if stage == 3:
            for prop_name in ["pottery-stall", "well"]:
                p = find_selected(prop_name)
                if p:
                    refs.append(Image.open(p))
                    if len(refs) >= 4:
                        break
        return refs

    # Stage 4+ (NPCs): background + 2-3 best props
    if stage >= 4:
        for prop_name in ["pottery-stall", "well", "seal-stone"]:
            p = find_selected(prop_name)
            if p:
                refs.append(Image.open(p))
                if len(refs) >= 4:
                    break

    # Stage 5+ (Collectibles): also add 1 NPC
    if stage >= 5:
        for npc_name in ["merchant", "potter"]:
            n = find_selected(npc_name)
            if n:
                refs.append(Image.open(n))
                break

    return refs

# ---------------------------------------------------------------------------
# Image generation
# ---------------------------------------------------------------------------

MODEL = "gemini-2.5-flash-image"

def generate_image(prompt, reference_images=None, model=None):
    """
    Call Gemini to generate an image.
    Returns a PIL Image or None on failure.
    """
    from google.genai import types

    client = get_client()
    model = model or MODEL

    # Build contents: reference images first, then prompt text
    contents = []
    if reference_images:
        for img in reference_images:
            contents.append(img)
    contents.append(prompt)

    try:
        response = client.models.generate_content(
            model=model,
            contents=contents,
            config=types.GenerateContentConfig(
                response_modalities=["IMAGE"],
                image_config=types.ImageConfig(
                    aspect_ratio="16:9",
                ),
            ),
        )

        # Extract image from response
        for part in response.parts:
            if part.inline_data is not None:
                return part.as_image()

        # If no image, check for text (model might have refused)
        for part in response.parts:
            if part.text:
                print(f"  Model returned text instead of image: {part.text[:200]}")
        return None

    except Exception as e:
        print(f"  API error: {e}")
        return None

def generate_batch(prompt, reference_images, output_dir, count=3, delay=2):
    """Generate multiple variations, save to output_dir with sequential numbering."""
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    # Find next iteration number
    existing = sorted(output_dir.glob("*.png"))
    existing_nums = []
    for f in existing:
        stem = f.stem
        if stem.isdigit():
            existing_nums.append(int(stem))
    start_num = max(existing_nums, default=0) + 1

    generated = []
    for i in range(count):
        num = start_num + i
        filename = f"{num:03d}.png"
        filepath = output_dir / filename
        print(f"  Generating {filename} ({i+1}/{count})...")

        image = generate_image(prompt, reference_images)
        if image:
            image.save(filepath)
            print(f"  Saved: {filepath.relative_to(PROJECT_DIR)}")
            generated.append(filepath)
        else:
            print(f"  Failed to generate {filename}")

        # Rate limiting between calls
        if i < count - 1:
            time.sleep(delay)

    return generated

# ---------------------------------------------------------------------------
# Prompts for each stage
# ---------------------------------------------------------------------------

def prompt_stage_0():
    """Stage 0: Style anchor — concept art to establish visual language."""
    return """Concept art for an isometric 2.5D game set in the Indus Valley Civilization,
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
- Accent: dusty gold, deep sepia
- Avoid: saturated reds, blues, greens. Everything is warm and earthy.
- Sky: pale warm amber, not blue

Camera: Isometric ~30° top-down angle, slightly tilted toward the viewer.
The ground plane recedes upward. Buildings are seen from above-and-to-the-side.

Include: architectural details (bricks in neat rows), a few empty market stalls,
drainage channels, scattered pottery, a well. Do NOT include people or
characters — those are separate sprites."""


def prompt_stage_1(style_block):
    """Stage 1: Background scene."""
    return f"""{style_block}

Generate a game background for a 2.5D isometric game. Resolution should be
wide landscape format (roughly 16:9).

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

CRITICAL: Leave large open areas on the ground for character sprites to walk.
Do NOT draw any people, animals, or movable objects. Only architecture, ground,
and fixed decorative elements.

Lighting: Warm afternoon sun from upper-left. Consistent shadow direction
(lower-right). Golden warm color temperature throughout."""


PROP_PROMPTS = {
    "pottery-stall": """An Indus Valley pottery workshop stall. A low wooden display table
showing painted pottery — bowls, jars, and plates with geometric patterns
(zigzags, intersecting circles, pipal leaf motifs) in red-brown paint on
buff clay. A potter's wheel sits to one side. Simple cotton awning overhead.
Isometric 3/4 view. About 200x180 pixels effective size.""",

    "well": """An ancient brick-lined public well. Circular structure with a low
raised rim made of standardized fired bricks (warm brown). Simple wooden
crossbeam over the opening with a rope-and-clay-pot mechanism. The bricks
should match the background architecture. Isometric 3/4 view.
About 150x160 pixels effective size.""",

    "bullock-cart": """A wooden bullock cart (without animals). Two large solid disc wheels
made of wood. Flat wooden platform for carrying goods. Some pottery jars
and fabric bundles loaded on it. Resting on the ground, wheels visible.
Isometric 3/4 view. About 180x140 pixels effective size.""",

    "seal-stone": """A seal-carving workshop. A low stone workbench with several small
steatite seals in various stages of carving. Visible seal designs: a
unicorn-like animal, geometric patterns, and Indus script characters etched
into grey-green soapstone. Small copper carving tools scattered on the bench.
Isometric 3/4 view. About 160x140 pixels effective size.""",

    "grain-sacks": """A small pile of grain storage sacks. 3-4 burlap/woven fabric bags
filled with grain (wheat or barley), some slightly open showing golden grain.
Stacked casually. Warm brown burlap color matching the scene's palette.
About 120x100 pixels effective size.""",

    "brick-stack": """A neat stack of standardized fired bricks. Indus Valley style bricks
in 4:2:1 length-width-height ratio. Warm reddish-brown color matching the
background buildings. Stacked 3-4 layers high, orderly. A few loose bricks
at the base. About 120x90 pixels effective size.""",
}

LARGE_PROPS = ["pottery-stall", "well", "bullock-cart", "seal-stone"]
SMALL_PROPS = ["grain-sacks", "brick-stack"]


def prompt_prop(style_block, prop_name):
    """Stage 2-3: Prop sprite."""
    desc = PROP_PROMPTS[prop_name]
    return f"""{style_block}

Generate a single game prop sprite for a 2.5D isometric game.
This object will be placed ON TOP of the attached background image,
so it MUST match the background's:
- Isometric perspective angle (~30°)
- Lighting direction (upper-left, shadows lower-right)
- Color palette (warm terracotta browns, sandy beige, dusty gold)
- Art style (painterly, slightly desaturated, visible brushwork)

CRITICAL: Transparent background. The object floats on a completely
transparent canvas. No ground plane, no shadow on ground — just the object.
The object should look like it naturally belongs in the attached scene.

Object: {desc}"""


NPC_PROMPTS = {
    "merchant": """Indus Valley merchant, middle-aged man. Standing upright in a
confident, welcoming pose. Wearing a draped unstitched cotton garment
(dhoti-like wrap around lower body, cloth draped over left shoulder).
A simple cotton turban. Short trimmed beard. Warm brown skin.
Wears a string of carnelian beads (red-orange) around neck — his most
colorful element. Holds a small set of cubic stone weights in his right hand.
Expression: friendly, inviting. Height: roughly 140-160 pixels.""",

    "potter": """Indus Valley woman potter, adult. Standing beside her work area,
slightly turned to display her craft. Wearing a simple wrapped cotton garment
(early sari-like drape). Hair pulled back and tied with a cloth band that has
clay stains. Traces of grey clay on her hands and forearms. No heavy jewelry —
a simple bangle or two. Expression: warm pride in her work.
Height: roughly 140-160 pixels.""",

    "elder": """Elderly Indus Valley man, a respected teacher/elder figure.
Standing with a slight scholarly stoop, or leaning gently on a walking stick.
White or grey hair, longer beard. Wearing a plain white/cream dhoti and a
draped shawl. Minimal adornment — perhaps a single seal pendant on a cord.
Thin build, weathered face. Expression: calm wisdom, gentle eyes.
Height: roughly 140-160 pixels.""",

    "child": """Young Indus Valley boy, about 8-10 years old. Standing in an
energetic pose — slightly shifted weight, like he's about to run off.
Wearing only a short simple cotton cloth around the waist. Holding a small
terracotta toy cart with disc wheels in one hand. Bare feet. Short dark hair,
bright curious eyes, wide smile.
IMPORTANT: Noticeably shorter than adult NPCs — about 70-75% of adult height.
Height: roughly 110-120 pixels.""",
}


def prompt_npc(style_block, npc_name):
    """Stage 4: NPC character sprite."""
    desc = NPC_PROMPTS[npc_name]
    return f"""{style_block}

Generate a single character sprite for a 2.5D isometric game.
This character will be placed ON TOP of the attached background image,
standing among the world's objects.

The character MUST match:
- The isometric perspective of the background (~30° angle, 3/4 view,
  character faces slightly toward camera)
- The color palette (warm browns, beige, dusty gold — no bright colors)
- The painterly art style (NOT anime, NOT pixel art, NOT photorealistic)
- The lighting (upper-left warm light, soft shadows)

Transparent background. Single character, full body visible,
standing on the ground plane. Feet at bottom of image.

Character: {desc}"""


COLLECTIBLE_PROMPTS = {
    "pottery-shard": """A curved fragment of ancient painted pottery. Shows part of a
geometric pattern — red-brown zigzag lines and a partial pipal leaf motif
painted on buff/cream clay. The broken edges are visible. A single shard
lying on the ground. About 40x35 pixels effective size.""",

    "seal": """A small square Indus Valley steatite seal, about 2.5cm per side.
Grey-green soapstone. The carved face shows a unicorn-like animal in profile
with 5-6 Indus script characters carved above it. The seal looks like a
chunky square tablet. About 40x40 pixels effective size.""",

    "bead-necklace": """A carnelian bead necklace lying in a loose coil on the ground.
String of polished red-orange carnelian beads with a few smaller gold spacer
beads between them. The beads catch the warm light.
About 50x40 pixels effective size.""",
}


def prompt_collectible(style_block, item_name):
    """Stage 5: Collectible item sprite."""
    desc = COLLECTIBLE_PROMPTS[item_name]
    return f"""{style_block}

Generate a small item sprite for a 2.5D isometric game.
This is a collectible pickup item — a single small object on the ground.
It should be clearly identifiable even at very small display size
(about 40-50 pixels wide in the game).

Match the attached world's style, palette, and lighting exactly.
Transparent background. Object sits on the ground plane.
Isometric 3/4 view matching the attached scene.

Item: {desc}"""


PLAYER_IDLE_PROMPTS = {
    "down": """Full body, facing toward the camera (front-facing, isometric 3/4 angle).
Standing idle pose. Both feet on the ground, weight evenly distributed.""",

    "right": """Full body, facing to the RIGHT (profile/3/4 view, looking right).
Standing idle pose. Same clothing, proportions, and colors as the reference.""",

    "up": """Full body, facing AWAY from the camera (back view).
Back of head, dhoti, and shawl visible. Standing idle pose.
Same proportions and colors as the reference.""",

    "left": """Full body, facing to the LEFT (profile/3/4 view, looking left).
Standing idle pose. Same clothing, proportions, and colors as the reference.
NOT a pixel-flip of the right pose — shawl drape is anatomically consistent.""",
}


def prompt_player_idle(style_block, direction):
    """Stage 6: Player idle pose for one direction."""
    desc = PLAYER_IDLE_PROMPTS[direction]
    return f"""{style_block}

Generate a single character for a 2.5D isometric game.
This is the PLAYER CHARACTER — a young Indus Valley traveler/explorer.

{desc}

Appearance: Young adult male, slim athletic build. Warm brown skin, short
dark hair. Wearing a simple cotton dhoti (wrapped lower garment, knee-length)
and a light cotton shawl draped over one shoulder. Simple leather sandals.
A small cloth satchel at his hip. No jewelry, no weapons.

Transparent background. Character proportioned to fit in a tall narrow frame
(full body with headroom). Keep the design SIMPLE — few colors, clear
silhouette, minimal fine detail. This character must look consistent across
16 animation frames."""


def prompt_player_walk(style_block, direction):
    """Stage 6: Player walk frames for one direction."""
    return f"""{style_block}

Generate 3 walking animation frames of the character from the attached image.
The character is walking {direction}. Same clothing, proportions, colors,
and art style as the attached reference.

Frame 1: Left foot forward, right arm swinging forward (stride beginning)
Frame 2: Feet close together, most upright position (stride midpoint)
Frame 3: Right foot forward, left arm swinging forward (stride end)

Show all 3 frames side by side in a single horizontal strip.
Each frame has transparent background. The character is centered in each frame.
Feet at the bottom. The ONLY difference between frames is leg and arm positions.
Same face, same clothing, same colors, same proportions."""


# ---------------------------------------------------------------------------
# Stage runners
# ---------------------------------------------------------------------------

def run_stage_0(count):
    """Generate style anchor concept art."""
    print("\n=== Stage 0: Style Anchor ===")
    print("Generating concept art to establish visual language...\n")

    prompt = prompt_stage_0()
    out_dir = ITERATIONS_DIR / "stage-0"
    generated = generate_batch(prompt, reference_images=None, output_dir=out_dir, count=count)

    if generated:
        print(f"\n  Generated {len(generated)} variations in {out_dir.relative_to(PROJECT_DIR)}/")
        print("  Next steps:")
        print("    1. Review the images, pick the best one")
        print(f"    2. Run: python generate_assets.py accept 0 <number>")
        print(f"    3. Write your style block in: prompts/_reference/style-block.txt")
    return generated


def run_stage_1(count):
    """Generate background scene."""
    print("\n=== Stage 1: Background ===")
    style = load_style_block()
    refs = load_reference_images(1)
    print(f"  References: {len(refs)} images loaded")

    prompt = prompt_stage_1(style)
    out_dir = ITERATIONS_DIR / "stage-1"
    generated = generate_batch(prompt, refs, out_dir, count=count)

    if generated:
        print(f"\n  Next: python generate_assets.py accept 1 <number>")
    return generated


def run_stage_2(count, asset=None):
    """Generate large prop sprites."""
    print("\n=== Stage 2: Large Props ===")
    style = load_style_block()
    refs = load_reference_images(2)
    print(f"  References: {len(refs)} images loaded")

    targets = [asset] if asset else LARGE_PROPS
    for prop_name in targets:
        if prop_name not in PROP_PROMPTS:
            print(f"  Unknown prop: {prop_name}. Available: {list(PROP_PROMPTS.keys())}")
            continue
        print(f"\n  --- {prop_name} ---")
        prompt = prompt_prop(style, prop_name)
        out_dir = ITERATIONS_DIR / prop_name
        generate_batch(prompt, refs, out_dir, count=count)

    print(f"\n  Next: python generate_assets.py accept <asset_name> <number>")


def run_stage_3(count, asset=None):
    """Generate small prop sprites."""
    print("\n=== Stage 3: Small Props ===")
    style = load_style_block()
    refs = load_reference_images(3)
    print(f"  References: {len(refs)} images loaded")

    targets = [asset] if asset else SMALL_PROPS
    for prop_name in targets:
        if prop_name not in PROP_PROMPTS:
            print(f"  Unknown prop: {prop_name}. Available: {list(PROP_PROMPTS.keys())}")
            continue
        print(f"\n  --- {prop_name} ---")
        prompt = prompt_prop(style, prop_name)
        out_dir = ITERATIONS_DIR / prop_name
        generate_batch(prompt, refs, out_dir, count=count)


def run_stage_4(count, asset=None):
    """Generate NPC character sprites."""
    print("\n=== Stage 4: NPCs ===")
    style = load_style_block()
    refs = load_reference_images(4)
    print(f"  References: {len(refs)} images loaded")

    targets = [asset] if asset else list(NPC_PROMPTS.keys())
    for npc_name in targets:
        if npc_name not in NPC_PROMPTS:
            print(f"  Unknown NPC: {npc_name}. Available: {list(NPC_PROMPTS.keys())}")
            continue
        print(f"\n  --- {npc_name} ---")
        prompt = prompt_npc(style, npc_name)
        out_dir = ITERATIONS_DIR / npc_name
        generate_batch(prompt, refs, out_dir, count=count)


def run_stage_5(count, asset=None):
    """Generate collectible item sprites."""
    print("\n=== Stage 5: Collectibles ===")
    style = load_style_block()
    refs = load_reference_images(5)
    print(f"  References: {len(refs)} images loaded")

    targets = [asset] if asset else list(COLLECTIBLE_PROMPTS.keys())
    for item_name in targets:
        if item_name not in COLLECTIBLE_PROMPTS:
            print(f"  Unknown collectible: {item_name}. Available: {list(COLLECTIBLE_PROMPTS.keys())}")
            continue
        print(f"\n  --- {item_name} ---")
        prompt = prompt_collectible(style, item_name)
        out_dir = ITERATIONS_DIR / item_name
        generate_batch(prompt, refs, out_dir, count=count)


def run_stage_6(count, step=None):
    """Generate player spritesheet frames."""
    print("\n=== Stage 6: Player Spritesheet ===")
    style = load_style_block()
    refs = load_reference_images(6)
    print(f"  References: {len(refs)} images loaded")

    if step is None or step == "idle":
        print("\n  --- Idle Poses ---")
        for direction in ["down", "right", "up", "left"]:
            print(f"\n  Direction: {direction}")
            prompt = prompt_player_idle(style, direction)

            # For non-down directions, also attach the idle-down as reference
            dir_refs = list(refs)
            if direction != "down":
                idle_down = find_selected("player-idle-down")
                if idle_down:
                    from PIL import Image
                    dir_refs.append(Image.open(idle_down))

            out_dir = ITERATIONS_DIR / f"player-idle-{direction}"
            generate_batch(prompt, dir_refs, out_dir, count=count)

    if step is None or step == "walk":
        print("\n  --- Walk Frames ---")
        for direction in ["down", "right", "up", "left"]:
            print(f"\n  Direction: {direction}")

            # Need the accepted idle pose for this direction as reference
            idle_ref = find_selected(f"player-idle-{direction}")
            if not idle_ref:
                print(f"  Warning: No accepted idle-{direction} pose found.")
                print(f"  Run stage 6 --step idle first, then accept the best poses.")
                continue

            from PIL import Image
            walk_refs = list(refs) + [Image.open(idle_ref)]

            prompt = prompt_player_walk(style, direction)
            out_dir = ITERATIONS_DIR / f"player-walk-{direction}"
            generate_batch(prompt, walk_refs, out_dir, count=count)

    print("\n  After accepting all frames, assemble the spritesheet:")
    print("  python generate_assets.py assemble-player")


# ---------------------------------------------------------------------------
# Accept / promote an iteration to SELECTED
# ---------------------------------------------------------------------------

def accept_iteration(stage_or_name, iteration_num):
    """Copy an iteration file to _reference/ as the SELECTED output."""
    # Determine source directory
    if stage_or_name in ("0", "1"):
        src_dir = ITERATIONS_DIR / f"stage-{stage_or_name}"
        dest_name = f"stage-{stage_or_name}-SELECTED.png"
    else:
        src_dir = ITERATIONS_DIR / stage_or_name
        dest_name = f"{stage_or_name}-SELECTED.png"

    if not src_dir.exists():
        print(f"Error: No iterations found at {src_dir.relative_to(PROJECT_DIR)}")
        return

    src_file = src_dir / f"{int(iteration_num):03d}.png"
    if not src_file.exists():
        print(f"Error: File not found: {src_file.relative_to(PROJECT_DIR)}")
        available = sorted(src_dir.glob("*.png"))
        if available:
            nums = [f.stem for f in available if f.stem.isdigit()]
            print(f"Available: {', '.join(nums)}")
        return

    dest_file = REFERENCE_DIR / dest_name
    shutil.copy2(src_file, dest_file)
    print(f"Accepted: {src_file.relative_to(PROJECT_DIR)}")
    print(f"     -> {dest_file.relative_to(PROJECT_DIR)}")

    # Also copy to the actual assets directory for relevant stages
    asset_destinations = {
        "1": ASSETS_DIR / "background" / "indus-village.png",
        "pottery-stall": ASSETS_DIR / "props" / "pottery-stall.png",
        "well": ASSETS_DIR / "props" / "well.png",
        "bullock-cart": ASSETS_DIR / "props" / "bullock-cart.png",
        "seal-stone": ASSETS_DIR / "props" / "seal-stone.png",
        "grain-sacks": ASSETS_DIR / "props" / "grain-sacks.png",
        "brick-stack": ASSETS_DIR / "props" / "brick-stack.png",
        "merchant": ASSETS_DIR / "npcs" / "merchant.png",
        "potter": ASSETS_DIR / "npcs" / "potter.png",
        "elder": ASSETS_DIR / "npcs" / "elder.png",
        "child": ASSETS_DIR / "npcs" / "child.png",
        "pottery-shard": ASSETS_DIR / "collectibles" / "pottery-shard.png",
        "seal": ASSETS_DIR / "collectibles" / "seal.png",
        "bead-necklace": ASSETS_DIR / "collectibles" / "bead-necklace.png",
    }

    if stage_or_name in asset_destinations:
        dest_asset = asset_destinations[stage_or_name]
        dest_asset.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(src_file, dest_asset)
        print(f"  Also copied to: {dest_asset.relative_to(PROJECT_DIR)}")


# ---------------------------------------------------------------------------
# Assemble player spritesheet
# ---------------------------------------------------------------------------

def assemble_player_spritesheet():
    """Combine 16 individual frames into the 4x4 spritesheet."""
    from PIL import Image

    FRAME_W, FRAME_H = 66, 142
    directions = ["down", "right", "up", "left"]

    # Collect all 16 frames
    frames = []
    missing = []
    for direction in directions:
        # Idle frame (frame 0 for this direction)
        idle = find_selected(f"player-idle-{direction}")
        if idle:
            frames.append(Image.open(idle).resize((FRAME_W, FRAME_H)))
        else:
            missing.append(f"player-idle-{direction}")
            frames.append(Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0)))

        # Walk frames 1-3
        walk_selected = find_selected(f"player-walk-{direction}")
        if walk_selected:
            # If it's a strip, split it into 3 frames
            strip = Image.open(walk_selected)
            strip_w = strip.width
            frame_count = max(1, round(strip_w / (strip.height * FRAME_W / FRAME_H)))
            if frame_count >= 3:
                fw = strip_w // frame_count
                for fi in range(3):
                    crop = strip.crop((fw * fi, 0, fw * (fi + 1), strip.height))
                    frames.append(crop.resize((FRAME_W, FRAME_H)))
            else:
                # Single image — duplicate as 3 frames
                resized = strip.resize((FRAME_W, FRAME_H))
                for _ in range(3):
                    frames.append(resized.copy())
        else:
            missing.append(f"player-walk-{direction}")
            # Duplicate idle frame as placeholder
            for _ in range(3):
                frames.append(frames[-1].copy() if frames else
                              Image.new("RGBA", (FRAME_W, FRAME_H), (0, 0, 0, 0)))

    if missing:
        print(f"  Warning: Missing accepted frames: {', '.join(missing)}")
        print("  Using placeholders for missing frames.")

    # Assemble 4x4 grid
    sheet = Image.new("RGBA", (FRAME_W * 4, FRAME_H * 4), (0, 0, 0, 0))
    for i, frame in enumerate(frames[:16]):
        row = i // 4
        col = i % 4
        sheet.paste(frame, (col * FRAME_W, row * FRAME_H))

    output = ASSETS_DIR / "player" / "player-spritesheet.png"
    output.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(output)
    print(f"  Spritesheet saved: {output.relative_to(PROJECT_DIR)}")
    print(f"  Size: {sheet.width}x{sheet.height} ({FRAME_W}x{FRAME_H} per frame, 4x4 grid)")

    # Also save to reference
    ref_copy = REFERENCE_DIR / "player-spritesheet-SELECTED.png"
    sheet.save(ref_copy)


# ---------------------------------------------------------------------------
# Status
# ---------------------------------------------------------------------------

def show_status():
    """Show pipeline progress."""
    print("\n=== Pipeline Status ===\n")

    stages = [
        ("Stage 0: Style Anchor", "stage-0", None),
        ("Stage 1: Background", "stage-1", None),
    ]
    for name in LARGE_PROPS:
        stages.append((f"Stage 2: {name}", name, None))
    for name in SMALL_PROPS:
        stages.append((f"Stage 3: {name}", name, None))
    for name in NPC_PROMPTS:
        stages.append((f"Stage 4: {name}", name, None))
    for name in COLLECTIBLE_PROMPTS:
        stages.append((f"Stage 5: {name}", name, None))
    for d in ["down", "right", "up", "left"]:
        stages.append((f"Stage 6: idle-{d}", f"player-idle-{d}", None))
        stages.append((f"Stage 6: walk-{d}", f"player-walk-{d}", None))

    for label, key, _ in stages:
        iter_dir = ITERATIONS_DIR / key
        iterations = len(list(iter_dir.glob("*.png"))) if iter_dir.exists() else 0
        selected = find_selected(key)
        status = "SELECTED" if selected else f"{iterations} iterations" if iterations > 0 else "not started"
        marker = "  [x]" if selected else "  [ ]"
        print(f"{marker} {label:35s} {status}")

    # Style block
    has_style = STYLE_BLOCK_FILE.exists() and STYLE_BLOCK_FILE.read_text().strip()
    print(f"\n  Style block: {'written' if has_style else 'NOT YET WRITTEN (prompts/_reference/style-block.txt)'}")
    print()


# ---------------------------------------------------------------------------
# CLI
# ---------------------------------------------------------------------------

def main():
    global MODEL
    parser = argparse.ArgumentParser(
        description="AItihasika Asset Generation Pipeline",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Stages:
  0          Style anchor (concept art, no reference images needed)
  1          Background scene
  2          Large props (pottery-stall, well, bullock-cart, seal-stone)
  3          Small props (grain-sacks, brick-stack)
  4          NPCs (merchant, potter, elder, child)
  5          Collectibles (pottery-shard, seal, bead-necklace)
  6          Player spritesheet frames

Commands:
  accept     Mark an iteration as the selected output
  status     Show pipeline progress
  assemble-player  Combine player frames into spritesheet

Examples:
  python generate_assets.py 0                     # Generate style anchors
  python generate_assets.py 1 --count 10          # 10 background variations
  python generate_assets.py 2 --asset well        # Just the well prop
  python generate_assets.py 4 --asset merchant    # Just the merchant NPC
  python generate_assets.py 6 --step idle         # Player idle poses only
  python generate_assets.py accept 0 3            # Accept iteration 003 from stage 0
  python generate_assets.py accept well 2         # Accept iteration 002 of the well
  python generate_assets.py status                # Check progress
        """,
    )
    parser.add_argument("stage", help="Stage number (0-6), 'accept', 'status', or 'assemble-player'")
    parser.add_argument("args", nargs="*", help="Additional arguments (for accept: name and iteration number)")
    parser.add_argument("--count", "-n", type=int, default=3, help="Number of variations to generate (default: 3)")
    parser.add_argument("--asset", "-a", help="Generate only this specific asset within the stage")
    parser.add_argument("--step", choices=["idle", "walk"], help="Stage 6 only: generate idle or walk frames")
    parser.add_argument("--model", "-m", default=None, help=f"Gemini model to use (default: {MODEL})")

    args = parser.parse_args()

    if args.model:
        MODEL = args.model

    if args.stage == "status":
        show_status()
        return

    if args.stage == "accept":
        if len(args.args) < 2:
            print("Usage: python generate_assets.py accept <stage_or_name> <iteration_number>")
            print("Example: python generate_assets.py accept 0 3")
            print("         python generate_assets.py accept well 2")
            sys.exit(1)
        accept_iteration(args.args[0], args.args[1])
        return

    if args.stage == "assemble-player":
        assemble_player_spritesheet()
        return

    stage = int(args.stage)
    runners = {
        0: lambda: run_stage_0(args.count),
        1: lambda: run_stage_1(args.count),
        2: lambda: run_stage_2(args.count, args.asset),
        3: lambda: run_stage_3(args.count, args.asset),
        4: lambda: run_stage_4(args.count, args.asset),
        5: lambda: run_stage_5(args.count, args.asset),
        6: lambda: run_stage_6(args.count, args.step),
    }

    if stage not in runners:
        print(f"Unknown stage: {stage}. Use 0-6.")
        sys.exit(1)

    runners[stage]()


if __name__ == "__main__":
    main()
