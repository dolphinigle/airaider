---
id: E-0476
title: Port art: building, rooms and chibi
date: 2026-12-08
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does E-0471's pipeline, filled with a Port row and run on Batch at medium, give the new Prestige building a full set that matches the Armory's files one for one?
verdict: Yes: one pass on Batch at medium gave the Port's top-view sheet, 12 room views and 6 chibi icons, all passing Haiku's check (7-8/10), $0.0612, no re-roll
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 1268 adds the Port (Shipwright, Crafting; ground floor or underground only; toggles Sailor Charms, Salted Cargo, Tea Clippers). The Armory, back in the same rework, still has its full set from E-0379/E-0428. The Port has none. E-0471 drew the Tournament Grounds' set in one pass for $0.06. This run reuses it for the Port. A sheet with text, people or a broken cut would be re-rolled; anything else is kept, with no re-rolls (placeholder art).

## Setup

- `gen.mjs`, `cut.py`, `check.py`: E-0471's, copied, with the Port's row and building subject in place of the Tournament Grounds'. Model `gpt-image-2.5-sunburst`, quality medium, OpenAI Batch.
  - Stage 1: the building sheet (1024x1024) and the room sheets above and below (3072x2592).
  - Stage 2: the chibi sheet (1536x1024), with the above-ground room sheet attached.
- The row: left, crates, barrels and coiled ropes beside a cargo crane; centre, a single-masted ship berthed in a water channel along the back wall, behind the quay's edge (the quay is the standing floor, per the floor-to-the-bottom-edge rule); right, a shipwright's bench with planks and tar, a ship's wheel and an anchor. The room's cloth is sea green. Icon: a small ship beside a short quay. Rendered prompts are in `prompts/`.
- Both room places are drawn, since the Port stands on the ground floor (an above-ground room) or underground (a below-ground room).

## Result

One pass, no re-roll, $0.0612 in all (cost.json): the building sheet and both room sheets in one batch ($0.0483), the chibi sheet in a second (it takes the T6 room view as its reference, $0.0129).

Haiku's check (check.py, out-check.json), all pass:

| set | quality | reads as a dock | note |
|---|---|---|---|
| building (4 top-view tiles) | 7 | 8 | slivers of props peek over the bottom seam of T1/T2; quay clutter shifts a little between tiers |
| room above (6) | 8 | 7 | Armory's framing and layout; reads as a boatyard, the boat is a rowboat |
| room below (6) | 8 | - | none |
| chibi (6) | 8 | 7 | T1 and T2 the closest pair; the boat is small at icon size |

Files: v5/public/img/buildings/port-t1..t4.jpg (committed); /home/irvan/airaider-assets/hold/rooms/port-{above,below}-t1..t6.webp and hold/chibi/port-t1..t6.webp (the folders' `img/hold` link).

## Verdict

Yes. E-0471's pipeline with one new row gives a new building its full set in one pass for about $0.06, as it did for the Armory. The building sheet's seam slivers are small enough to leave; a re-roll is the designer's pick.
