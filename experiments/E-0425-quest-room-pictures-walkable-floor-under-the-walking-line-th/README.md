---
id: E-0425
title: Quest room pictures: walkable floor under the walking line (the room prompt fix and the floating-merc check)
date: 2026-12-01
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Why do mercs float in some quest room pictures, how does the room prompt fix it by class, and which of the 2,778 drawn rooms have the flaw?
verdict: 1,086 of 2,778 rooms (39%) float the units, almost all because the ground is drawn as a thin top surface with its front face under the walking line; the prompt now makes the ground the whole bottom quarter running on toward the viewer, everything else behind it; a redraw of the suspects is about $6.08 on Batch (designer's pick)
decisions: [D-1103]
commit: d0003e8dc
---

## Question

D-1103 point 806, the designer, verbatim: "(the room prompt needs to be fixed btw, some still have impassable terrain at bottom of it so some mercs "floats")".

The quest stage stands units on a walking line at 0.865 of the room picture's height (`v5/src/web/stage/room.ts`, `FOOT`). The pictures are E-0398's 2,778 rooms (230 LOCATIONs, `/home/irvan/airaider-assets/locations/<type>/<enemy>/cut/room-*.png`, 1824 x 1024, drawn on Batch with `prompts3.mjs`). Where the strip under that line is not walkable ground (a cliff face, water, a drop, rubble, a wall), the units look like they float. Three things: fix the room prompt by class; find which existing rooms have the flaw without reading them one by one; price the redraws (redraws are the designer's pick, none were made).

## Setup

**1. The prompt** (`../E-0398-*/prompts3.mjs`, `roomPrompt`; the one the bulk run used, now transparent sky since point 283). Rendered before and after for three risky rooms (a sinkhole rim, a ledge at a cliff's foot, a jetty deck): `prompts-first-draft.md` (the first fix) and `prompts-final.md`.

**2. Zero-context reads:** four rounds of a fresh Opus agent with only the rendered prompts, asked what it paints in the bottom quarter, where the water, drops and walls go, and what could still put a lip or a drop there. Each round's findings were fixed in the shared lines, by class:
- round 1 (first draft): "a theatre stage from the stalls" and "a side-scrolling level" pull a cut-away front face under the ground; "behind and at the sides" leaves the bottom corners open for walls and rubble; "beyond the ground's far edge" primes a lip; "a sign at the side" can sit in a bottom corner; the hoard patch "behind the walking ground" clashed with a sinkhole behind it.
- round 2: the shared lines now read clean; the room's own words ("ledge", "shelf", "jetty deck", "a sinkhole dropping into darkness") still pull a lip with water or a drop under it. Fix: the ground rule moved AFTER the room's look, so it governs whatever the look names its ground.
- round 3: "seen straight side-on" still suggests a cut-away slice. Fix: the viewer stands on the ground, looking across it.
- round 4: the ground rule's list of names (ledge, shelf, deck) itself calls up edges. Fix: say the ground's one edge is its far edge, and it runs on toward the viewer past the bottom edge. The reader then painted flat ground to the bottom edge in all three; its remaining risks are the room looks' own words (data, see Next).

**3. The check on the drawn rooms** (never viewed one by one; AGENTS.md):
- `measure.py`: code numbers for the band under the line vs the band above (transparent share, blue-water share, near-black share, the longest horizontal edge, the colour shift). Output `raw/measure.json`.
- Calibration: Claude looked at two sheets of 8 lower strips each (`sheet.py`): the code numbers' top rooms, and 8 random rooms. **The flaw is not mostly water or cliffs: it is the ground's front face.** The model draws the walking ground as a thin top surface ending at about 0.80-0.85 of the height and paints its front face below it (a cliff face, a pier front with posts, a wall, a stone lip, a rail bed), so the line at 0.865 lands on the face. 4 of the 8 random rooms had it. The code numbers miss it (a front face is the same colour family as the floor; boards and tiles make long horizontal edges on good floors too), so they serve only as a tiebreak.
- `floor-read.mjs` + `crop.py`: one lean Haiku call a room (the `tools/particles-read.mjs` call: `claude -p --model haiku`, stream-json, no tools), the room's lower 45% at 1216 px wide, transparent on a checkerboard, the walking line in red, one question: does the ground's flat top surface carry on below the line, or does its front face, water, a pit, checkerboard or rubble show there? Answer `{floats, share (% of the width), what}`. On the 16 calibration rooms it agreed with Claude's look on 15 (the one miss a borderline rubble strip). Reads in `raw/floor/`.
- `gallery.py`: the suspects worst first, lower half with the line in red, a tick box each and a copy button.

## Result

**The prompt change** (`prompts3.mjs`; the room prompt averages 336 words before, 398 after, over all 2,804 room looks):

- Before (ROOMLINE): "This picture is one room of a walk through a single place, seen side-on like a theatre stage from the stalls, at standing height. The walking ground is open and level across the full width, its top edge three quarters of the way down from the top, so the ground fills the bottom quarter, and it runs out through the left edge and the right edge at that same height, so characters can walk in from the left and out to the right. Nothing stands on the walking ground or in front of it: the scene's detail stands behind the ground and at the sides."
- After (ROOMLINE): "This picture is one room of a walk through a single place, seen by a viewer standing on this same ground, looking straight ahead across it. The walking ground fills the whole bottom quarter of the picture, from three quarters of the way down to the very bottom edge and from the left edge to the right edge: one flat, unbroken, bare stretch of this spot's own ground (its stone floor, packed earth, planks, sand or grass), solid to stand on everywhere, so characters walk in from the left, stand anywhere on it and walk out to the right."
- New (GROUND, right after the room's own look): "However this room names its walking ground, only its wide, flat top surface shows, filling the bottom quarter: its one edge is its far edge at the three-quarter line, and toward the viewer it runs on past the bottom edge of the picture. Any water, cliff, drop, pit, wall or rubble stands behind it, above the three-quarter line, further back."
- The enemy's sign: "shows at the side" became "shows in the background at one side, above the three-quarter line". The boss room's hoard patch: "Behind the walking ground at the centre, leave an open, empty patch of floor" became "At the back of the walking ground at the centre, keep an open, empty patch of the same floor".
- `curios/BRIEF.md` rule 1b (how room looks are written) had an example that put the drop under the ground ("a plank bridge across a gully, the gully showing below it"); it now reads "the plank deck of a bridge, filling the bottom quarter; behind it the gully".
- The fixed prompt is checked only by zero-context reads; no image was drawn with it (redraws are the designer's pick).

**The drawn rooms** (`summary.py`; Haiku $1.10 for 2,778 reads, about $0.0004 a read; 0 failed):

- **1,086 of 2,778 rooms (39%) float** the units. 930 of them over 80% or more of the width, 49 at 50-79%, 95 at 20-49%, 12 under 20%.
- What is under the line (word counts in Haiku's answers): a front face (737 "face", 606 "front"), rock (336), a wall (261), an edge (210), rubble (184), a cliff (171), boulders (161), a deck or its posts (122, 120), darkness (109), a ledge (107), water (98), a pit (7), see-through sky (1). So the class is the front face, not water or drops.
- By location type: Caves / Undercity 67%, Ruins 60%, Mountains / Frozen North 56%, Otherworld 40%, Waterside 38%, Stronghold 36%, Wilderness 29%, Sanctum 26%, Wastes 25%, Settlement 16%.
- The code numbers barely separate them (suspects vs clean: dark 0.10 vs 0.02, water 0.06 vs 0.02, colour shift 61 vs 40, the horizontal-edge measure 0.44 vs 0.46, sky 0 vs 0). Only E-0398's one keyed-out room (otherworld/eldritch "Plain of staring sky") shows sky under the line.
- **Calibration:** Claude's own look at 24 lower strips (three sheets of 8: the code numbers' top 8, 8 random, then 4 Haiku suspects and 4 Haiku clean, blind): Haiku agreed on 23. The miss was a rubble strip under a flat surface that ended just above the line (wastes/spirits "Hollow stone ridge"), so some borderline rooms are missed. Haiku's share is coarse (most answers are 95 or 100).
- **The list:** `suspects.tsv` (id, share, what; worst first). **The gallery:** `raw/floating-rooms.html` (gitignored; rebuild with `python3 gallery.py /home/irvan/airaider-assets/locations raw/floating-rooms.html`), with a copy kept at `/home/irvan/airaider-assets/locations/e0425-floating-rooms.html`. It holds 1,086 thumbnails of each picture's lower 40% with the walking line in red, tick boxes and a copy-ids button, 10.4 MB, self-contained (fits an Artifact's 16 MB).
- **Redraw price** (E-0398 `cost.json`: 2,778 bulk rooms at $15.57, $0.0056 a room on Batch at medium, 1824 x 1024, text only; the longer prompt adds about 60 words of input, under a hundredth of a cent): all 1,086 suspects about **$6.08**; the 930 at 80%+ about $5.21; every room $15.57.

## Verdict

The floating is mostly not "impassable terrain" in the looks: the image model draws the walking ground as a thin top surface ending around 0.80-0.85 of the height and paints its front face below it, so the stage's line at 0.865 falls on a cliff face, a wall, a pier front or rubble. The old prompt's "a theatre stage from the stalls" and "the ground fills the bottom quarter" did not stop it. The fixed prompt makes the bottom quarter one flat top surface that runs on toward the viewer past the bottom edge, with every drop, water and wall behind it, and restates that after each room's own look so words like ledge, shelf or jetty cannot pull a lip into it. 39% of the drawn rooms have the flaw; the redraws are the designer's pick from the gallery.

## Next

- The designer picks redraws in the gallery; a redraw goes through `bulk.mjs` on Batch with the new prompt (the saved `raw/room-*-prompt.txt` files win over the builder, so delete them for the picked rooms first). Rerun `floor-read.mjs` on the redrawn rooms to confirm the fix on real images (about $0.0004 a room).
- The room looks' own words still pull against the rule in some rooms (the zero-context reads: "a ledge at the cliff's foot", "rubble at its foot", "the jetty's far end gone", "rock pools at low tide"). The GROUND line governs them; if redraws still show lips, restate the looks that start "the walking ground is a ledge / shelf / rim / deck" as plain floor.
- A cheaper fix to weigh against a redraw, not tried: move the stage's walking line up (FOOT) toward the ground's real front edge. It would fit the 61% clean rooms worse (they put the line inside the floor), so it is not a fix by itself.
