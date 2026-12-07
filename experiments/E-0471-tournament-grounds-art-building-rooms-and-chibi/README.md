---
id: E-0471
title: Tournament Grounds art: building, rooms and chibi
date: 2026-12-07
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do the Armory's art pipelines (E-0379/E-0415 building sheet, E-0428/E-0430 hold room and chibi templates), filled with a Tournament Grounds row and run on Batch at medium, give the new Prestige building a full set that matches the Armory's files one for one and passes Haiku?
verdict: "Yes: one batch building sheet, two room sheets and one chibi sheet (gpt-image-2.5-sunburst, medium, Batch) cut into the Armory's 23 files one for one; all four sets pass Haiku beside the Armory's with no re-roll, $0.061"
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 points 1191 and 1193: the Tournament Grounds (Marksmen, Ranged; T1 Shooting Field, T2 Tourney Lists, T3 Royal Tournament; toggles Waxed Bowstrings, Quivers and Bracers, Champions' Mail) replaces the Armory, and wears the Armory's art through `IMG_FROM` in v5/src/web/look.ts until its own exists. The Armory's set, which this mirrors one for one:

- `v5/public/img/buildings/armory.jpg` (the 1024 sheet) and `armory-t1..t4.jpg` (512 px), from one 2x2 top-view sheet (E-0379 template, `v5/scripts/building-subjects.json`).
- `img/hold/rooms/armory-{above,below}-t1..t6.webp` (1520x855), from two 3x2 room sheets (E-0428 `T.room`, E-0430 `full.mjs`/`cut.py`).
- `img/hold/chibi/armory-t1..t6.webp` (480, opaque, as the Armory's are), from one 3x2 icon sheet with the above-ground room sheet attached (E-0428 `T.chibi`).

The file slug is look.ts `buildingSlug`: `tournamentgrounds` (letters and digits only, no hyphen). A sheet that fails Haiku (unlike the Armory's counterpart, text, people, or a broken cut) would be re-rolled; anything else is kept (no re-rolls).

## Setup

- `gen.mjs` (on E-0430 `full.mjs`): the Batch runner. Model `gpt-image-2.5-sunburst`, quality medium only (E-0415 drew building sheets at low; medium here per the brief and D-1103 point 835).
  - Stage 1, one generations batch of 3: the building sheet (1024x1024, `gen-building-sheets.mjs` promptOf verbatim, a new subject row in its `building-subjects.json` shape: shooting field in a rail fence, then palisade and pennants, stone and awnings, a royal tournament ground), and the room sheets above and below (3072x2592, E-0428 `T.room` with `MERC`).
  - Stage 2, one edits batch of 1: the chibi sheet (1536x1024, E-0428 `T.chibi`), the above-ground room sheet attached at 1536 wide.
  - The row, in E-0430 `data.mjs`'s shape: left a rack of longbows and crossbows with quivers; centre three round straw targets with plain red, white and gold rings on easel legs, pennants above; right a small stepped viewing stand for the gentry under a canopy (the Colosseum row's wording); cloth royal blue (pennants, canopy, cushions). Icon: one ringed target with an arrow, pennants above. Rendered prompts in `prompts/`.
- `cut.py`: E-0379 `cut_sheet` (gutters found) for the building, E-0430 `cut.py` `room()`/`chibi()` for the hold (their code imported, not copied).
- `check.py`: Haiku through `claude -p --model haiku --allowedTools Read`, run from the job tmp folder, reading two composites: the new set and the Armory's counterpart. E-0430's questions plus style and framing match. Results in `out-check.json`.

## Result

- **Batch:** 2 batches, 4 of 4 images, no failures. Stage 1 took about 1.5 hours in OpenAI's queue, the chibi sheet about 10 minutes. **Cost $0.0613** (`cost.json`), estimate $0.072.
- **Cuts:** building cells 497-505 px, all four pass E-0379's gutter check. 12 room panels at 1520x855 and 6 chibi icons at 480 (480-490 tall, as the Armory's 480-485), opaque RGB like the Armory's; E-0430's hold pipeline has no transparency step for rooms or chibi.
- **Haiku (new beside the Armory):**

| set | archery | legible | same style | same framing | same layout | tiers distinct | quality | text/people |
|---|---|---|---|---|---|---|---|---|
| building | 8 | 7 | 8 | 8 | 7 | 8 | 8 | no |
| rooms above | 8 | 7 | 8 | 8 | 8 | 8 | 8 | no |
| rooms below | 8 | 7 | 9 | 9 | 9 | 8 | 8 | no |
| chibi | 6 | 7 | 9 | 9 | 8 | 8 | 8 | no |

- **Haiku's notes:**
  - The chibi icons read as archery more weakly (6): the target is clear, and the stand is only a bench, cut at the right edge in most tiers.
  - The above-ground T1 and T4 canopies run off the right edge.
  - The building's T4 swaps the stand's corner for a trophy table.
  - T6 reads ice-blue and busy (the shared tier-6 enchanted ladder).

  No re-roll: nothing is broken, and there is no text or people.
- **Files:**
  - `v5/public/img/buildings/tournamentgrounds.jpg` and `-t1..t4.jpg` (uncommitted, for the session that commits).
  - `/home/irvan/airaider-assets/hold/rooms/tournamentgrounds-{above,below}-t1..t6.webp`.
  - `/home/irvan/airaider-assets/hold/chibi/tournamentgrounds-t1..t6.webp`.
- **Slug:** look.ts `buildingSlug` gives `tournamentgrounds`, not `tournament-grounds`; the files use it.
- **Assets repo:** `~/airaider-assets/hold` is a plain local store, not in git. The assets repo (`~/airaider/assets`, the paths in `tools/assets.txt`) has no hold folder, so the hold files were not pushed anywhere. That matches the rest of the hold.
- **Not done:** particle reads for the 12 new rooms (`img/hold/particles.json`, E-0430 `particles.py`). The new rooms have no particle sources until they are read.

## Verdict

The Armory's pipelines carry a new building on one pass. The Tournament Grounds has its full set (5 building files, 12 rooms, 6 chibi icons) for $0.06. Its own art shows once look.ts drops the `IMG_FROM` alias.

## Next

- Drop `'Tournament Grounds': 'Armory'` from `IMG_FROM` in v5/src/web/look.ts (the main session).
- Run particle reads for the 12 rooms.
- Decide whether the hold art should join the assets repo (it is local-only today).
