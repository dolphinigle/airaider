---
id: E-0770
title: The voices of everybody but mercs and thralls: envoys, enemies, curio people and cheers
date: 2026-12-31
status: running
type: research
question: Which voices of v6 are still to make besides those of the mercs and thralls, how many, and what does each of them need?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Point 4082: list what is left of the voices, put it into the core document, show the designer the main to-dos.

## Setup

- Read: [voices.md](../../docs/design/voices.md), [sound.md](../../docs/design/sound.md), v6-todo, FT-176 to FT-179, the module pages, E-0725, E-0748, E-0751, E-0754, E-0758.
- `count.py`: who is a person, a monster in human shape, an animal or a thing, from the enemy tables (E-0654 `table/`), their cries (E-0758 `sounds/`) and the curio tables (E-0676 `final/`); then voices, clips and price of the plan at its end.
- `page.py`: the page, https://claude.ai/artifact/8DN3hnsfrR5c9d9N5bCfxY (slug `3a69ddc5-64e7-4202-9eae-f9f61ee02985`).

## Result

- **Four groups:** envoys 18 voices, enemies 58 (106 before point 4101), people at curios 12, no cheers; `count.py` has the clips and the price.
- **Found on the way:** the men of the dragonkin have the library's dragon cry and the women a person's voice (107 enemies): both count as people here. Point 3881 and FT-178 disagreed about the envoys at a quest's start; the later one holds. The two cheers of the plan had no home since point 3928.

- **Enemies speak once a fight** (point 4101): battle cry, or the boss's threat; hurt and big blow are out, the fall is a sound effect. Looked up for it: hits on enemies are done (63 recordings, `v6/sound/struck`); cries and falls were never made for v6, v5's stood in.

## Next

The designer's answers to the page's questions -> the envoys: Haiku over the 6,300 lines, one faction as a pilot -> the enemies' pilot.
