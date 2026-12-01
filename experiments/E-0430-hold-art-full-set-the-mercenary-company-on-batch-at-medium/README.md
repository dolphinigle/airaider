---
id: E-0430
title: Hold art full set: the mercenary company on Batch at medium
date: 2026-12-01
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do E-0428's templates, filled with every building, 48 decorations and 13 biomes and run on the Batch API at medium, give a full mercenary hold set that reads as the slice did, inside the $3.50 cap?
verdict:
decisions: [D-1206]
commit:
---

## Question

D-1103 point 850 (verbatim there): do the art and the code, all of it. D-1206 priced the full set at about $3.15 on Batch with a $3.50 hard cap. A result that would change course: a class of rooms (the open-ground ones, the captive rooms) that fails the Haiku check on the first pass, or a spend heading past the cap.

## Setup

- `data.mjs`: every building of v5's BUILDING_NAMES (48). The Kitchen, Dormitory and Smithy rows are E-0428's own; the Smithy's centre is reshaped by the cold read. Each row gives:
  - the three pieces, with the centre piece's shape named;
  - the icon's signature piece;
  - the cloth colour and what the cloth is on;
  - where it stands (D-1194).

  Also in `data.mjs`: 48 decorations (the slice's twelve plus 36) and the 13 land biomes' panorama wording.
- `full.mjs`: the Batch runner, on E-0398's bulk.mjs and E-0206's batch-test.mjs.
  - Stage 1 is 110 requests: 92 room sheets (generations, opaque), 13 panoramas, 4 decoration sheets and the empty slots (edits, the slice's style panel attached, transparent).
  - Stage 2 is 48 chibi sheets, each with its own room sheet attached at 1536 wide.
  - The cap is checked before every submit: spent, plus the pending estimate, plus the new estimate, must stay ≤ $3.50.
- E-0428's `art.mjs` is now importable (its CLI is guarded). The panorama takes a biome's own wording, and rooms and icons may name their own animals (Zoo, Pasture).

## Result

- **Cold read 1 (five zero-context Opus readers, all 158 rendered prompts):** about 110 problems, all fixed before any spend.
  - Shared lines:
    - tier 6's "runes" become swirling vine and knotwork lines (runes would read as writing);
    - the windows sit above the left and right pieces;
    - the view is "an interior view, pieces against the back wall", not a "cutaway";
    - tier 1's light is "soft grey";
    - tier 3's banners take the room's colour;
    - below ground, curtains become wall hangings;
    - the icon layout is spelled out against the reference's two columns, with no badges, faces or button frames, and the signature piece keeps its outline and colours.
  - Rows:
    - the captive rooms' wording, for the prompt only: Sale Hall, Drill Hall, Rest Hall, Servants' Mess, Discipline Hall, prisoners in tidy empty cells;
    - pieces that would stand in the empty bottom quarter: the Colosseum's ring, the Training Pit's sunken circle, chairs facing a hearth or table;
    - things that come out as text: ledgers, maps, cards, dartboards, kegs, game boxes;
    - cloth colours lost against tier materials;
    - centre pieces with no fixed shape.
  - Panoramas: water placed in the middle distance, nothing in the sky (no smoke or volcano glow), no animals invited, and each biome's own far feature in the depth line.
  - Decorations: the crocodile and the lance resized, the wall mount on a post, small treasures on waist-high pedestals, the tome, sundial, obelisk and map without writing, no glowing halos.
