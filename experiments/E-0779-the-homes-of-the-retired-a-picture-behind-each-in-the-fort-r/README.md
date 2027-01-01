---
id: E-0779
title: The homes of the retired: a picture behind each, in the fort rooms' style
date: 2026-12-31
status: done
type: lab
question: Does one background in the fort rooms' style, with the retired person laid over its exact middle, work both on the open letter and cut small?
verdict: yes, all 43 homes are drawn in that one way, accepted and in the assets v6/homes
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

**DONE, 1 January 2027 (points 4297, 4299, 4302).** Codex had reset early; all 43 drawn from folder 4, a minute each, none refused. Accepted ("the retirement home is good", "retirement great") but for the Prison: it belongs INSIDE, and "darker" meant its things, chains and torture devices, not the light; drawn twice more. The Fishing village with a rack of dried fish was drawn and refused, the first one is back. In the assets `v6/homes` with `homes.json`. Haiku called "redraw" on many because something stands in the middle strip; the designer accepted them all, so that question is too strict. The PNG originals in `raw/pics` still go to Drive (`/to-webp`).

- **Bakery and Farm drawn, 2026-12-31** (`raw/pics/`), Haiku looked: the middle is free, no writing, no people, the place is known in both cuts, the person stands out.
- **The designer: "a little too "far"", "very close by to the unit" (4201).** The Farm drawn again from very close: the person fills three quarters of the height, the red door and the mill wheel right beside them and cut by the edges; the door stands a step or two back and looks right for its distance (Haiku). The first Farm is kept as `farm-1-far.png`. The designer: "yes much better" (4202).
- **All 43 rows are written for the close view**; a fresh Opus reader found 8 faults, mended (things high up fall outside so close a picture). The town hall is known by big golden scales, not its clock.
- The people look laid on (no shadow under them): the game puts a soft shadow under the sprite (*Claude's*, for v6).
- Page, second tab: https://claude.ai/artifact/EAo2ozTpyQHQv4H6rXjfzx#homes

## Next

**[RESUME.md](RESUME.md): from 6 January 2027, 11:09, step by step,** the two new buildings too (4206).
