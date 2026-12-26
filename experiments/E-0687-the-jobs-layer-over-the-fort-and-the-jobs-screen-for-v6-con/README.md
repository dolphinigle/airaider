---
id: E-0687
title: "Jobs for v6, the Jobs layer over the fort and the Jobs screen (concept art)"
date: 2026-12-26
status: running
type: lab
question: What do handing out jobs over the fort and on a screen of its own look like in the v6 interface?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer: "Next is jobs, which covers two places: job layer in fort, and the dedicated job screen. pls start with initial concept arts." and "do check v5 for features needed".

## Method

A playable mock from pictures that exist; nothing is drawn for it. `mock/fort.mjs` puts the fort together (E-0674's pieces, E-0648's rooms, 25 of them, people at work), `mock/people.py` makes the two companies (36 people in the middle of the game; a late one with all 42 workplaces), `mock/assets.py` gathers the pictures, `mock/shots.mjs [tabs]` takes them and lists what overlaps or is cut off, `mock/pack.py OUT` makes the page. Open `mock/play/index.html`.

**v5's features (`v5/src/web/jobs/`, Hold.tsx, tray/) and where they are here:**

| v5 | Here |
|---|---|
| A card on each room: name, tier, the skill, one number, goods, faces with their level | The same card in both places; on the fort without tier and goods (the goods column stands beside it) |
| Gold level = the most their stars allow; away crossed out; open places; Patient beds; Auto; "+ Tile" | All there |
| Picked up: green where it fits, gold on the best, the rest dim with the reason; the gain; the number after | The same |
| The right panel "Where X fits" | The rooms say it themselves |
| The right panel's unit detail; To the bench | A bar over the cards: skills, levels, stars, "No job" |
| The right panel "Who fits" | The row of cards: press a workplace and it shows only who can work there, the best first, with what each adds |
| Groups; 5 to 8 across and scrolling | v6's families; one sheet, never scrolled, late game included |
| A press or a drag; Esc; a swap when full; a press elsewhere puts down | All there |

## Result

**Round 1.** (point 2843). Page: https://claude.ai/artifact/KG5KvPoC6u8szojuhDZZyZ (slug `93df518c-dbdc-486c-b202-5efe4aa48a10`, files in `/mnt/work/airaider/airaider-splash/pages/jobs`). Seven tabs: the layer at rest, somebody picked up, a room pressed; the screen in the same three states, and in the late game (42 workplaces). Waiting for the designer.

The layer is dark and see-through (point 2722), the screen is on paper. Work is v5's sum (1 + a half per level past 1, x the tier's effectiveness); Morale, Prestige and Control on the cards are examples. Gains follow those numbers. Haiku's first look led to: green only where he adds something, "No job" written on the cards of those without one, a red edge on a need nobody serves, a gold edge on the row while it answers for a room, the carved strips on paper. The rooms are tier 1 pictures, the faces v5's.

**Next, on the designer's word:** changes to the mock; then both pages painted whole from it (as E-0685 rounds 16 to 18).
