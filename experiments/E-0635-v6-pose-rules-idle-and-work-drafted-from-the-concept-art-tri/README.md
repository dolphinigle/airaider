---
id: E-0635
title: v6 pose rules, idle and work: drafted from the concept art, tried on ten units
date: 2026-12-23
status: running
type: lab
question: Do pose rules taken from the concept art give idles and work pairs that read at a glance and fit the real sheet?
verdict:
decisions: [D-1103]
commit:
---

## Question

The v6 pose rules start from the concept art, not from v5 (D-1103 point 2118). The designer (point 2125): "lets go back to sprite design". Idle and work are on screen most, so they come first. A writer who cannot follow the rules, or pictures whose job does not read, would change them.

## Setup

- `rules.md`: the draft rules, read from the accepted concept art (the work sprite sheet and the quest curios). `poses.py write`: one Opus low call poses ten units from the E-0564 table (five races, seven trades, a fighter with a trade, a gladiator; six mercs, four thralls).
- `poses.py prompts`, `draw 5`: two units a sheet, five sheets on the Codex subscription, 1280 x 1008 asked. The work cells are 1.4 times the idle's width: the shape they would have in the real 14-frame sheet if angry, surprised and celebrate give up spare width (220, 220, 220, 310, 310 of 1280 instead of five times 250).
- Page: [Sprite poses: idle and work](https://claude.ai/artifact/AtwfpcjwkNTqdPjmhq4p8A). Pictures in `/mnt/work/airaider-splash/pages/pose1/`.

## Result

- The first writing gave sparks, dust and a chain to a wall: two lines added to the rules, written again.
- First drawing: a Haiku reader found eight of the ten idles turned to the viewer, not right (the splashes, used as references, look at the viewer). The rule and the prompt now say it outright; all five sheets drawn again.
- Second drawing, two Haiku readers: every job reads (10 of 10), A and B differ clearly and the station keeps its place in all ten, same person and clothes, no extra or missing limbs. Six of ten idles look right; the smith, the cook, the alchemist and the gladiator still look at the viewer. Everything fits its cell.
- Small faults: the scribe's quill overlaps his beard; the gladiator's idle shows one hatchet clearly, not both.

## Verdict

Open: the designer has not judged it yet.

## Next

The designer's word on idle and work; then the other poses.
