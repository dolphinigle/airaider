---
id: E-0772
title: every trait a small bonus in one building with toggles
date: 2026-12-31
status: running
type: sim
question: If every trait gives +10% work in one building with toggles, are all buildings covered and how much does it change?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer, 2026-12-31: "i think we should give each trait a minor bonus effect, eg +10% effecieincey on <buliding with toggles>. can you create the list of all TRAITS (not just personality) and all buildings with toggles? then give your intiial suggestions with statisic (eg how many buildings have traits that work on them). for immersion". A first suggestion, not a ruling yet: nothing in the rules changes before the designer says yes.

## Setup

- `traits.py`: the one source. The 32 buildings with toggles (points 2562, 2564: the Thrall Exercise Yard is left out, as for relics) and 80 traits (115 at first; race and fighting style are out by point 4090), each with its building, why, and what it does today.
- The bonus is on the holder's own work (`UnitWork`, as a relic's building effect and Diligent), bonuses add up, mercs and thralls alike. *Claude's.*
- Without one: race, fighting style (4090), orientation, the avatar trait. Body type is no trait (3938).
- A personality or body trait that raises an attribute stands in a building whose job uses it (point 4092; body: Claude's); `traits.py` checks it.
- `python3 -B sim.py 200000` (about 20 s, seed 7): people rolled by [Units.md](../../docs/design/v6-modules/Units.md) part 10, backgrounds from [backgrounds.md](../../docs/design/backgrounds.md) -> `stats.json`. The four fighting skills evenly.
- `python3 -B page.py` -> `page/index.html`; `node look.mjs` through E-0674 `heavy.sh`. Page: https://claude.ai/artifact/63HspHNw9PmhqRKzogqM1b

## Result

- 32 of 32 buildings, by 2 to 4 traits each; every one by at least one trait of character, body, mood or mark and at least one background.
- 72% of people have a bonus in a building they have the skill for. Of those with the skill for a building 18% have one there: from 10% (Exhibit Room, Obedience Classroom, Weapon Room, Smithy, Mage's Study) to 38% (Quarry).
- Average +1.9% work; the best fitting of three people +4.6%; +20% or more: 0.9%.
- The first round, with race and style: 81%, 23%, +2.5%, +5.9%.

## Verdict

Waits for the designer.

## Next

**Asked, waits:** where the average +2.5% comes from in balance.md's split (R17). Proposed: a trait's +10% counts as efficiency points of the worker's share, as a toggle; 2.5 points at every level; at Lv 21 out of the gold levels (50 to 47.5), at Lv 1 to 16 the targets rise to 2.5 / 12.5 / 52.5 / 117.5 (as point 1348 did); R21 ("traits should not be in the table") changes for these.

On a yes: a point in D-1103, the trait table in Units.md, "a background does nothing" there and in mercs.md and backgrounds.md, v6-rules.md; the balance paper takes the +2 to 5%.
