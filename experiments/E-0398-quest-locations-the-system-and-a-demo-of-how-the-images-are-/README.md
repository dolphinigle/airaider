---
id: E-0398
title: Quest locations: the system and a demo of how the images are made (one painted scene, a code-filled sky, layers)
date: 2026-11-23
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: What is the quest location system (its concepts, list, leanings and scene pool), and which way of making the images (one whole painting, a magenta sky filled by code, separate layers) looks right?
verdict:                  # filled in after the designer's look
decisions: [D-1103]
commit:
---

## Question

Step 1 of [presentation-plan.md](../../docs/design/presentation-plan.md), asked by the designer (D-1103 points 199-200): propose the location SYSTEM on an artifact, in the enemy design's form, with its core concepts (do we want a quest node, etc.); one location for each (enemy type, location type) pair; repeat runs should feel different (a large pool, or weather and hours?); and demo the image methods, a whole painting versus a sky left for code to fill ("will it look weird?"). Claude's spend on gpt-image is capped at $2.

## Setup

- **The page:** Quest Locations, https://claude.ai/artifact/KDdizXRfpkNVwTi889waX1, built from `page.src.html` by `build-page.py` (inlines `assets.js` and `checks.json`; `page.html` is gitignored).
- **The system (Claude's draft):**
  - five concepts: location type, location (a pair), scene, quest node (the engine's), hour and weather;
  - 12 location types (8 outdoors, 4 indoors), each with 8 spots, place names and the weather it allows;
  - leanings of 22 enemy types × 12 location types (1-3, every weight at least 1), with each type's signs;
  - a pool of 10 scenes per location (8 road scenes from the spots, 2 lairs) dealt to the quest's nodes;
  - counts and cost; what other games do (from E-0395 research.md); five questions.
- **The images:** `prompts.mjs` and `gen.mjs`: gpt-image-2.5-sunburst, medium, 1824 × 1024, text only, direct (a trial), 13 images:
  - A, one whole painting: forest camp, trail and lair; keep hall and lair;
  - B, the sky left magenta: forest camp and keep hall;
  - C, layers: forest far, mid and ground;
  - three skies: day, dusk and storm.
  - `cost.json`: $0.128 in all.
- **The code checks:** `build.py` keys the magenta (a soft ramp and a despill), measures the keyed share by band, the pink left in the kept land, and the edge density by band, then packs the images and the E-0395 sprites. **Claude did not view any image** (point 197); the designer judges on the page.
- **The demo stage:** a canvas with the method, scene, hour, weather, the squad and a walk. Grades multiply the land; B and C draw the sky behind the keyed land, with far rain and lightning on the sky layer so indoors they show only through windows; C tiles mirrored layers with parallax.
- **The page check:** no console errors, no sideways scroll at 1200 or 400 px (a headless Chromium script, no screenshot).

## Result

The code checks (keyed share in the top 40% / middle / bottom 25%; the pink left in the kept land):

| Image | Keyed | Pink left |
|---|---|---|
| forest-camp-B | 23% / 0% / 0% (9% of the image) | 0.7% |
| keep-hall-B | 15% / 0.4% / 0% (6%, the windows) | 0.3% |
| forest-far-C | 100% / 49% / 0% | 0.4% |
| forest-mid-C | 40% / 15% / 100% | 2.0% |
| forest-ground-C | 100% / 45% / 0% | 0.4% |

So B kept the land and opened the sky gaps and windows, and C's layers left their bands open as asked. The mid layer is dense: only 15% of its middle band is open, so little of the far layer shows. Its fringe is the highest, at 2%. In every A image the bottom band has the least detail, so the walking ground reads as clear, in code.

## Verdict

Waiting for the designer's look at the demo and answers to the five questions on the page.

## Next

A pilot on the chosen method: 2 location types × 2 enemy types × 10 scenes (under $0.50), on a gallery page. Then step 2, the skill-check places.
