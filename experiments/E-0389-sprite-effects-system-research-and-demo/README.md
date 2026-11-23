---
id: E-0389
title: Sprite effects system, researched and demoed (the presentation's runtime decoration)
date: 2026-11-23
status: running
type: research
question: How can our flat AI-drawn sprite frames be decorated at runtime (weapon glow, element hits, auras, trails, hit stop), in a system the real game can implement on any candidate engine?
verdict:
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

## Verdict
