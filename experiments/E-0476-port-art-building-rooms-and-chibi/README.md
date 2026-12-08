---
id: E-0476
title: Port art: building, rooms and chibi
date: 2026-12-08
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Does E-0471's pipeline, filled with a Port row and run on Batch at medium, give the new Prestige building a full set that matches the Armory's files one for one?
verdict:                  # one line, filled in when done: the answer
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

(running)

## Verdict

(running)
