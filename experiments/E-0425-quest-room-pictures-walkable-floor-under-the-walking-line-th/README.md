---
id: E-0425
title: Quest room pictures: walkable floor under the walking line (the room prompt fix and the floating-merc check)
date: 2026-12-01
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Why do mercs float in some quest room pictures, how does the room prompt fix it by class, and which of the 2,778 drawn rooms have the flaw?
verdict: @@VERDICT@@
decisions: [D-1103]
commit:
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

@@RESULT@@

## Verdict

@@VERDICTLONG@@

## Next

@@NEXT@@
