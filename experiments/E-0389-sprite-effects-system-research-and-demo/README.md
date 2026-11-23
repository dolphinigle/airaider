---
id: E-0389
title: Sprite effects system, researched and demoed (the presentation's runtime decoration)
date: 2026-11-23
status: done
type: research
question: How can our flat AI-drawn sprite frames be decorated at runtime (weapon glow, element hits, auras, trails, hit stop), in a system the real game can implement on any candidate engine?
verdict: Our flat frames can carry Limbus-style decoration with almost no per-frame data. One sprite shader (flash, tint, element overlay clipped to the alpha, outline aura) plus particles, trails, hit stop and shake, keyed by element × ability shape as data, runs live on the game's own sprites in PixiJS. Only the weapon-only glow and trail need two points a frame, and getting them automatically (segmentation, then geometry) is unproven: a 50-frame trial comes first, with an aura fallback. The effect data, the cutter's frame data and the GLSL carry over to any engine. Godot is the best all-round fit; PixiJS in Electron is the least migration.
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 171), verbatim: "your FINAL task is to design / research / demo the presentational parts. in particular, how to make the sprites support animations / effects. For example, say i have a sword guy swinging his sword, want like a physical damage effect on the enemy, and say the sword is fire damage, then like a fire \"glowing\" from the sword. like in limbus company system where they have sprites but the sprite are \"decorated-in-game\" with effects like glowing auras, etc. this should be an artifact. demo / present. also pls note we are prototype, the system i want is something you can actually implement in the real game. this will be one of the key points on selecting the game engine later."

## Setup

- `research.md`: the games list and techniques survey (an Opus research agent).
- `build-assets.py`: packs the game's own frames at half size into `assets.js`: the Westerner single-weapon swordsman, and the bandit and skeleton family placeholders. It also derives the blade masks from two anchors a frame (hilt and tip, placed by Claude reading the frames, standing in for a vision-model pass) plus a metal-colour filter.
- `demo.js`: the PixiJS 7 (WebGL) demo.
  - One shader on every unit sprite: flash, tint, desaturate, element overlay clipped to the alpha, and outline aura.
  - The blade drawn again from its mask and lit, additive.
  - Swing trail, afterimage, particles, bolts, rings, shields, stars, hit stop, shake, numbers and tags.
  - The effect recipes keyed by element × ability shape.
- `page.src.html` + `build-page.py` build `page.html`, the artifact.

## Result

- **The demo** (artifact https://claude.ai/artifact/FNT6bBXKtDQQLYWU93E2VS; `page.html`, built by `build-page.py`):
  - Six damage types × eight abilities: Attack, Heavy Attack, Cleave, Area Attack, DoT, Stun, Weaken, Ward.
  - Lasting decoration: weapon enchant, elite aura, Strength aura.
  - Every layer can be switched off, and one button turns everything off to show today's frames-only game.
  - Checked in headless Chrome (WebGL via SwiftShader): every combo plays, no console errors, no sideways scroll at 400 px.
- **The research** (`research.md`, an Opus agent with 51 sources):
  - 21 games split the work the same way: a few drawn poses, with motion and impact added in code.
  - The impact package is the same everywhere: flash, hit stop, shake, an effect at the target, sized numbers and particles. Hades, Slay the Spire, Cult of the Lamb and Hollow Knight have shipped numbers.
  - No game derives weapon anchors from flat images automatically.
  - A probe on our 180 wind-up and attack frames found the tip by shape alone in about 10 of 27 frames.
  - Most of our attack frames have swooshes drawn in, in random colours.
  - The engines compared: Godot 4, Unity URP 2D, PixiJS in Electron, Defold, GameMaker.
- **The blade masks:** two hand-placed points a frame plus a metal-colour filter isolate the blade cleanly on all five frames.

## Verdict

**The decoration needs almost no per-frame data, and it is shown working on the game's own sprites.**
- What needs no data: one shader on every sprite, plus particles, trails, hit stop, shake and numbers, keyed by element × ability shape (about 16 small recipes, not 60 animations).
- What needs data: only the weapon-only glow and trail, which need the weapon's two points on the wind-up and attack frames.
- Getting those points automatically is the one unproven step. Next is a 50-frame trial of segmentation (SAM 3 asked for the weapon) plus geometry. Below the confidence bar a frame falls back to a whole-body aura, and no frame is fixed by hand.

**Engine.** Everything here works on any candidate. What carries over: the effect data, the cutter's frame data, the tuning numbers and the GLSL.
- Godot 4 is the best all-round fit.
- Unity has the deepest tools.
- PixiJS in Electron (not Tauri) is the least migration.

The suggestion is to build the PixiJS battle stage inside the React prototype now, fed by the sim's events, and choose the engine from what it needed.

**Open for the designer:**
1. Ban the drawn swooshes, or key their colour?
2. Use the aura fallback?
3. How much screen effect?

Claude's picks are on the page.
