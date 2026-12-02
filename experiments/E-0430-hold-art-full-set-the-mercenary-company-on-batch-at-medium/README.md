---
id: E-0430
title: Hold art full set: the mercenary company on Batch at medium
date: 2026-12-01
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do E-0428's templates, filled with every building, 48 decorations and 13 biomes and run on the Batch API at medium, give a full mercenary hold set that reads as the slice did, inside the $3.50 cap?
verdict: "Yes: 159 sheets (93 rooms, 48 icon sheets, 13 panoramas, 4 decoration sheets, the empty slots) all pass Haiku with no re-roll, $2.78 of the $3.50 cap; the panoramas are softer than the rooms and kept by the designer"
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
- **Cold read 2 (two readers, a sample of 24 fixed prompts):** 22 more fixes. Stages, tables and fences stand on the floor line with straight fronts; tier 4's rug became a parquet floor, so the room's own cloth is the only rug colour; the crane is no gallows; the Inn icon became a counter; the sea band got its own height; lit glass and incense have no halo.
- **The Torture Chamber goes anywhere** (point 828), so it has above-ground art too: 93 room sheets, not 92.
- **Batch:**
  - Stage 1 was 111 requests in 4 batches. The panoramas, decorations and empty slots landed in about 1 hour; the room sheets in 3-11 hours (OpenAI's queue).
  - Stage 2 is 48 icon sheets, submitted in two parts as their room sheets landed.
  - Spend: $2.783 in all ($2.42 by stage 1 plus 20 icons, then the last 28 icons for $0.360), inside the $3.50 cap. The cost is $0.020 a room sheet, as estimated.
- **Haiku checks:** all 159 sheets read (93 rooms, 48 icons, 13 panoramas, 4 decoration sheets, the empty slots), for about $0.12.
  - The last 28 icon sheets read as the room 9 and quality 8. Two were flagged "text, badges or faces": the checker's own T1-T6 labels, and a hen. These are false flags, so there are no re-rolls.
  - Every room scores same room 7-9 and final quality 7-8, with floors to the bottom edge.
  - No re-roll was needed. The flags were the checker's own: its T1-T6 and S1-S4 labels read as text (the questions now say they are ours), the black shown for a transparent sky read as haze (panoramas now read on sky blue), a marble bust read as a person, and notice-board scribbles. The Torture Chamber reads as grim for its chains and restraints, which is the room's job.
- **Panoramas:** seasons 7-10 and the same land 9-10, but most come out softer and painterly next to the rooms (outline scores 2-8). The slice's accepted panorama had crisp lines. The designer kept them: "its servicable for release" (point 869).
- **Cuts:**
  - 552 room panels at 1520x855 and the icons at 480. The panoramas are 3200 wide with their bottoms aligned.
  - 48 decorations. The cutter merged two touching trophies on sheet 1, so it now retries with a narrower join.
  - The files are under img/hold with the build plan's names.
- **Particles (Haiku, `particles.py`):** 610 images, 2,529 sources, about $0.75. Flames, magic and wisps (tier 6), light rays, embers, water, lava and smoke. Code checks dropped the sources with no matching pixels. Bundled as img/hold/particles.json.

## Verdict

E-0428's templates hold at full scale. Every room, icon, panorama, decoration and empty slot of the mercenary hold passed on its first draw, at $2.78 on Batch at medium, inside the $3.50 cap. The one look gap is the panoramas, softer and more painterly than the rooms; the designer kept them for release (point 869). The set is in the game under img/hold (D-1220).

## Next

- No gallery page: the designer, verbatim, "no need gallery page, its never rea" (D-1103 point 899).
- The Entrance art (E-0434) joined the set afterwards; its particle reads are not done (the homecoming composite only).
