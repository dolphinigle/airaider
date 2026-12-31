---
id: E-0779
title: The homes of the retired: a picture behind each, in the fort rooms' style
date: 2026-12-31
status: running
type: lab
question: Does one background in the fort rooms' style, with the retired person laid over its exact middle, work both on the open letter and cut small?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 4197): the 43 homes get pictures in the same style as the fort's rooms; all in a table, two drawn as a pilot; the retiree stands in the centre of the image, which is also cut for the small portraits on the left of the Mail Room's screen.

## Setup

- `homes.txt`: the 43 art concepts, *Claude's*, from the final concepts of E-0778. One big thing left of the person, one right, nothing in the middle. `make.py` makes every full prompt (`prompts/`), the measure picture (one pale figure of 190 cm, 74% of the height, feet at 96%; 58 and 91 in the first two pilots) and `table.json`. The style line is taken from E-0691's code, word for word. Size 1774 x 887, as the rooms.
- `draw.sh <home> raw/plan/person.png` draws one on Codex, about a minute. `crop.py <home> <unit>` lays a real sprite on it and cuts it both ways: wide 565:250, and a square-like cut from the middle.
- A fresh Opus reader went over the 43 rows: 10 faults, mended.

## Result

- **Bakery and Farm drawn, 2026-12-31** (`raw/pics/`), Haiku looked: the middle is free, no writing, no people, the place is known in both cuts, the person stands out.
- **The designer: "a little too "far"", "very close by to the unit" (4201).** The Farm drawn again from very close: the person fills three quarters of the height, the red door and the mill wheel right beside them and cut by the edges; the door stands a step or two back and looks right for its distance (Haiku). The first Farm is kept as `farm-1-far.png`. The designer: "yes much better" (4202).
- **All 43 rows are written for the close view**; a fresh Opus reader found 8 faults, mended (things high up fall outside so close a picture). The town hall is known by big golden scales, not its clock.
- The people look laid on (no shadow under them): the game puts a soft shadow under the sprite (*Claude's*, for v6).
- Page, second tab: https://claude.ai/artifact/EAo2ozTpyQHQv4H6rXjfzx#homes

## Next

1. The designer looks at the 43 rewritten rows; their yes goes into `art-table.json` as `approved`.
2. From 6 January 2027, 11:09 (Codex was at 99% on 31 December), on the designer's word: the rest, 42 drawings with the Bakery again, about a minute each.
3. *Claude's idea, open:* the same empty picture also serves the newspaper's event of retiring, which saves 43 pictures.
