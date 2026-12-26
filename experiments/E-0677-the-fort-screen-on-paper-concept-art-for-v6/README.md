---
id: E-0677
title: "The fort screen on paper: concept art for v6"
date: 2026-12-26
status: running
type: lab
question: What does the fort screen look like with the accepted top bar and the paper interface?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer: "save and record then, and update the fort screen" (D-1103 point 2715); before it, "we need to fix the concept art for the fort ui so the top bar isnt semi transparent anymore" and "to use our ui style" (point 2656). What stands where is accepted (points 2063 to 2107, 2217, 2504; E-0624, E-0649, E-0669); only the look changes.

## Setup

Nothing was drawn. A working screen, `mock/play/fort.html` (`#hover`, `#one`, `#data`, `#goods`, `#start`), 1920 x 1080:
1. `node mock/fort.cjs '' .2 fort` and `node mock/fort.cjs '[[0,0],[2,0],[2,0],[0,0],[0,0]]' .3 start`: the fort, from E-0674's page (rooms 3:6, stairs B) -> `raw/*.png`, `*.json` (each room's place).
2. `python3 mock/assets.py`: final v6 faces (E-0669), E-0670's woodcut icons, E-0675's cards and paper, the bar (E-0673 `join7.py`, also `w-bar-early` for the first weeks); the goods list is E-0669's with the woodcut icons.
3. `node mock/look.cjs [name=hash]`: what sticks out, overlaps or is missing. `python3 page.py`: the page.

## Result

### Round 1 (waits for the designer)

- The see-through shade is gone: menus, layers, goods and people each lie on a sheet of paper. The fort stands whole between them.
- *Claude's, to be judged:* E-0674's fort in place of the old painting, because its rooms have walls between them (point 2680); a card shows its workplace (or idle, hurt, on a quest) on the face at the lower right and the sorted skill at the upper right; the goods' rows get lower as more groups open, so that nothing scrolls; in the first weeks the sheets are only as large as what lies on them.
- *In the pictures only:* six rooms are repeated, as no others are drawn in 3:6; the fort is tier 1 in spring, the bar says autumn (only the leaf is drawn).

## Next

The designer's word; then `fort-1` to `fort-6` are saved again and concept-art.md rewritten.
