---
id: E-0428
title: Hold art vertical slice: prompt templates per art type at final quality
date: 2026-12-01
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do one prompt template per art type, filled from scenario and building data and drawn at final quality, give a hold whose rooms, empty slots, icons, decorations, stairs and panorama read as one game?
verdict: Yes, mostly. One template per type, filled from data, with a finished room attached as a style reference, gives rooms at final quality 8/10 (same room 9), empty slots that read as empty (8-9), icons that read as their room (9-10), clean trophies and stairs, and a panorama in the rooms' cel style after one re-roll (9). The composed hold reads as one game at 9/10; prop sprites against room scenes score 6 side by side. $1.16 for 12 calls at quality high.
decisions: [D-1201, D-1202, D-1203, D-1204, D-1205, D-1206, D-1207]
commit: 28ea09bef         # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 833 (verbatim there): write the prompts with care for the style, sample a few at final quality and show them as artifacts, including the "scaffolding" picture (a built but empty room above ground) and the dug but empty room below ground, and the panorama redone in the proper style; a vertical slice. The image cap is $2 across E-0426 and this (point 832; $0.62 spent before). A result that would change course: a type that does not match the rooms' style even with a style reference attached, or empty slots that read as a finished tier 1 room.

## Setup

`art.mjs` holds the templates and their data (one file, so the game's pipeline can lift it):
- **Shared lines:** one STYLE line for every type (round 7's, with "dark" lineart named); the floor rule (E-0425); the sky rule; for every call after the room sheets a style reference line, with a finished room panel attached (images/edits), so decorations, stairs, empty slots and the panorama copy the rooms' lineart, colour blocks and shading.
- **Scenario data** (the mercenary company): the two six-tier ladders (below ground tiers 1 and 2 reworded: dark planks on the dirt against pale cream stone flags and bright lamps, the open step from round 7), the icon tier lines, the two empty-slot looks, the two stair flights, the region and its four seasons.
- **Building data:** the three pieces with the signature's shape named, the cloth colour, the icon piece, an optional extra line (the Dormitory's four beds, D-1200's 4 a slot).
- **Templates:** `room` (six tiers, 3072x2592), `open` (the two empty slots, 16:9 each, 1536x1728), `chibi` (six square icons; the building's room sheet attached so each icon is its tier), `decor` (twelve a sheet from a growing catalogue), `stairs` (two flights), `pano` (four seasons, 3840x2048, a flat meadow bottom with no river at the edge, paler far mountains).
- **The slice:** the Kitchen and the Dormitory above ground, the Smithy below, both empty slots, the three buildings' icons, twelve trophy decorations, the stairs and the panorama: ten calls at quality high, direct (trials go direct; the full set goes on Batch). `ref.py` makes the references from the room sheets; `cutgrid.py`, `trimsq.py` and `cutpano.py` (from E-0426) cut the sheets.
- **Checks:** a zero-context Opus read of every rendered prompt before spending; Haiku reads each result and one side-by-side of all types for one art style (point 807).

## Result

- **Prompt reads (zero-context Opus, two rounds):** 15 fixes before any call, then 4 more:
  - the room's cloth colour fought colours in the tier lines (tier lines now give materials and trim only);
  - the windows had no set place;
  - "cutaway" could draw the building's outside;
  - the chibi grid (3x2) against the reference sheet (2x3);
  - the foundation would paint a horizon behind its open frame;
  - decorations had no shared scale, and soft shadows would turn into haze;
  - the stairs' angle fought their corners;
  - the panorama's chimney smoke (now a particle) and its river at the bottom edge.
- **Spend:** OpenAI $1.161 for 12 calls at high, direct: room sheets $0.148, icons $0.056, the empty slots $0.085, decorations $0.054, stairs $0.053, the panorama $0.106. One room and one panorama were re-rolled. With E-0426, $1.78 of the $2 cap. Haiku $0.024.
- **High quality vs medium:** about 3.8 times the output tokens (a room sheet goes from 1,250 to 4,783).
- **Rooms (Haiku):**
  - Kitchen: same room 9, final quality 8, tiers 6 8 8 8 9 7, steps 6 8 8 7 8.
  - Dormitory (re-roll): same room 9, final quality 8, 4 beds in every tier, steps 8 9 9 9 8.
  - Smithy: same room 9, final quality 8, steps 8 8 9 9 9. Below ground, the tier 1 to 2 step is now 8 (round 7: 6), with dark planks on the dirt against pale cream stone flags and many lamps.
- **Transparency fails at high on big scenes:** the transparent room sheets came back alpha 243-249 everywhere, with the window sky painted, not cut. The Dormitory painted a fake checkerboard in its windows, so it was re-rolled. Rooms are now drawn opaque with flat pale-blue sky in the windows, which code can key out. `fixalpha.py` makes the near-opaque sheets solid. The four cut-out types (foundation, decorations, stairs, panorama) kept real transparency, with 0.01-0.05 semi-transparent pixels.
- **Empty slots:**
  - reads as an empty frame 8, as an empty dug room 8;
  - plainly not a finished room 9 and 9;
  - the same style as the rooms 6 (flatter and lighter).
- **Chibi icons** (with the room sheet attached):
  - read as their room: Kitchen 9, Dormitory 9, Smithy 10;
  - the same room across tiers: 9, 7, 8;
  - tiers distinct: 8, 9, 9.
- **Decorations:** all 12 match, whole, clean edges, front on, quality 8.
- **Stairs:** side view, 42 and 43 degrees, clean edges, walkable 8. They are drawn solid underneath, not open.
- **Panorama:**
  - The first try scored 4 on outline and cel style over the whole strip.
  - The re-roll asks for dark outlines and flat cel colour on every shape, with few big shapes. It scores 9, with the seasons at 10 10 10 9, the same land 9, calm 7 and the flat bottom 6.
  - Blind crops matched to a room: the first try 8, the re-roll 7, E-0426's 4. The re-roll is kept.
- **One style, side by side:** 6/10. The rooms are detailed scenes; the decorations and stairs are outlined sprites. The composed hold (the page's scene) scores 8-9 as one game once placement was fixed. Haiku found the mock's own faults (decorations on bare earth, a candelabra across a wall, stairs over chibi labels); all are fixed.
- **The page:** Hold Art Slice, https://claude.ai/artifact/9Uu7K8233ooC5Y1TRCvw8g (source `page/slice.html`, `page/assets.py`, `page/build.py`; its pictures, as WebP, in `page/pub/img`; `cut/` and `ref/` stay local like `raw/`). A playable mini hold: season, tier, Painted or Chibi, and foreground. Then every type with its prompt, scores and cost. Driven in Chrome: no page errors, no broken images, 400 px holds.

- **The designer (D-1103 point 834):** the slice is fine as it is. Transparency stays at high for cut-outs, and opaque room windows are acceptable. Page version 2 adds the fifth foreground level, "Faded stairs only" (D-1202). In Chrome, each level sets the right opacities and the page shows no errors.

## Round 2 (D-1103 points 835-837; D-1202, D-1203)

- **Quality:** the first 12 calls ran at quality high. Claude read "FINAL quality" as high, a mistake. The designer ruled medium only, with high never used without explicit permission. `art.mjs` is fixed at medium.
- **The panorama re-cut** (`cutpano.py` rewritten). The old cutter assumed equal quarters, but the strips are 517, 521, 515 and 419 rows of land. So strips 1-3 lost their bottom land, and winter carried a band of autumn on top. The new cutter splits at the real seams: a solid land row followed within two rows by the next strip's sky. Each strip ends on a fully solid row and is padded at the top so the bottoms line up. Haiku: each strip shows one season, bottoms aligned, no peak cut.
- **Six new calls at medium, $0.13** (`stairs6`, `pillars6`, `corridor6`, above and below ground; zero-context reads first, which made the stairs open underneath, the pillars narrower, the corridor's eye just above floor level, and the rune bands geometric marks). With E-0426, $1.91 of the $2 cap.
  - **Stairs:** same shape 7 and 7; richer by tier 6 above ground, 7 below; drawn as a three-quarter view with solid undersides.
  - **Pillars:** same outline 7; richer by tier 8 and 7; front-on, clean cut-outs; read as a wall between rooms 6.
  - **Corridors:** richer by tier 6 above ground, 9 below; read as a walkway 7 and 8; seams on repeat 2-5, so each room's segment starts its strip and the pillar covers the join.
- **The page, version 3:** the scene draws each room's corridor segment in its tier, pillars over every seam and row end (the higher neighbour's tier), and stairs in their room's tier. The foreground has four levels (D-1202). The code roof is gone. Haiku: one game 7-8, walkway fits 7, pillars as walls 5-7. Driven in Chrome: no errors, no broken images, each foreground level sets the right opacities, 400 px holds.

## Round 3 (D-1103 points 838-840; D-1204)

- **Six calls at medium, $0.138:**
  - the stairs three times: one sheet for both places, then steeper with 20 small steps asked, then without rails;
  - the roof;
  - both corridors, deeper.

  With E-0426, $2.05 of the $3 cap (point 839). Each changed prompt had a zero-context read first. Those reads fixed: corner-to-corner flights touching across cells, glyph-like "runes", the corridor's eye level against a deep walking surface, the roof ends not set to repeat, and closed stringers hiding the steps.
- **Stairs:**
  - Railed flights fooled every way of finding the top tread (the right-edge coverage, erosion, the last run per column, an underside line fit), and Haiku confirmed the misses with drawn lines.
  - Without rails, the top of the picture is the top tread. `stairanchor.py` reads it, and also counts the steps from the top edge: 12-17 per flight, against 8-11 in round 2.
  - Haiku: no handrails on any of the 12, the same shape 9, richer by tier 6 and 5, clean edges.
  - In the scene, both flights measure from walking line to walking line: y 566 to 296 and 836 to 566.
- **Corridors:** the walking surface measures 40-60% of the strip (Haiku). The scene draws them 72 px tall, with feet at the floor line minus 34.
- **Page version 4:**
  - pillars sit under the corridors (DOM order checked);
  - a flat roof sits over the built top room;
  - decorations are moved to the walking line;
  - stairs are pinned to the walkways.

  Haiku: one game 7-8, walkway depth 5, decorations sit 6, roof fits 4-7.

## Round 4 (D-1103 points 841-842; D-1205)

- **The roof** is redrawn as a roofline (cornice plus parapet), at 3072x1536, medium, $0.028. A zero-context read first: openings in the parapet must be transparent, no wall below the cornice, no urns above the coping. On its own, Haiku reads it as a roof 3-7 (the stone battlement best); on the building, 6-7.
- **The game's sprites** (`v5/public/img/units`, eight mercs): workers at their posts, a rest pose in the Dormitory, walkers on the corridors, a climber placed by the stair's anchor.
- **The layers checked in the DOM:** rooms, workers, pillars, corridors, roof, stairs, walkers, decorations. One bug found and fixed: the Kitchen worker was drawn in front of the stairs.
- **Lines:** the corridor's overhang is now 12 (it was 20), the name plates move down to 18, and decorations stand at the corridor's front edge.
- **Haiku (page version 5):** sprites fit the rooms 7, workers on the floor, walkers on the walkway, the climber on the stair, the labels clear, one game 8.
- **Spend:** with E-0426, $2.08 of $3, all at medium since point 835.

## Round 5: the rooms at medium, before the full set

D-1103 point 844 (verbatim there): 5 columns, the mercenary company only, the full set on Batch after a price, particles, both pages as the target.

- **The Kitchen sheet at medium** (same prompt, $0.0399 direct: 807 in, 1196 out): Haiku scored it 8 for final quality and 9 for same room, with floors to the bottom edge (check15). Against the accepted high sheet per tier, medium is more detailed and a touch more painterly (A/B quality 6/8, 7/7, 6/9).
- **Style against ref/style.png** (check16): medium's outline and cel scores were 3, 8, 4, 4, 3, 3; high's were 5, 10, 7, 5, 3, 4. Both drift on tiers 5 and 6, whose tier lines ask for marble and glowing runes.
- **The style reference attached to room sheets** (`room-kitchen-r`, `room-smithy-r`, $0.0507 each; the cold read's three fixes went into STYLE_REF_ROOM before the call): Kitchen 8, 3, 2, 6, 4, 3 (mean 4.3 against 4.2 without); Smithy 3, 6, 4, 3, 3, 2. Content stayed each room's own (six panels, no Kitchen in the Smithy). It doesn't earn its cost, so room sheets stay unreferenced.
- **The price** (page section "Round 5"): about $3.15 on Batch for the full mercenary set (D-1206).

## Round 6: end pieces and the dirt walk

D-1103 point 845 (verbatim there): end pieces for the roof and walkways, and a dirt walk outside the ground floor, into the slice first.

- **Templates `edges` and `dirtwalk`.** A zero-context Opus read found 9 problems and all were fixed before the calls:
  - the ground end stepping down to a path at the same level;
  - the view;
  - the bracket's direction;
  - the scale;
  - copying the strips;
  - a naming mismatch;
  - the dirt path's strip count;
  - the dirt path turning into wood;
  - "same height".
- **Calls:** `edges` cost $0.064 (the three strip sheets attached), `dirtwalk` $0.022. Both came back with their solid parts at alpha 251-253, as the accepted roof and corridor sheets did at medium; `fixalpha.py` snaps them to solid.
- **Pieces (check18):**
  - 24 of 24 are end pieces with a straight right edge, not strips;
  - each piece reads as its kind: roof corners 6-7, upper ends 8-9, ground ends 7-8, below-ground ends 8;
  - the dirt path reads as dirt 8, 8, 8, 7, with each season clear and no planks.
- **In the scene (check19, three season and tier settings, plus zooms):**
  - roof ends 6-8, upper walkway ends 6-7, the ground end meeting the path 6-7, below-ground ends 5-7;
  - the path is level with the walkway in 5 of 6 reads;
  - in the full autumn scene the path blended into the grass (3), but it reads 8 when zoomed;
  - one game 5-8.

## Verdict

The templates hold at final quality. Rooms set the style, and everything after them is drawn with a finished room attached. Rooms are opaque with keyable window sky, because a transparent background at high fails on big scenes. A building and place costs about $0.10 on Batch for rooms and icons. The designer accepted it as is (point 834).

## Next

The data for the full set (45 buildings, the decoration catalogue, 13 biomes), a cold read, then the Batch run after the designer's OK on the price (D-1206). The vampire ladder is off the list.
