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

- **The table of the 58 enemies** (point 4107): `enemies.txt`, checked by `etable.py` (counts, lengths, no line twice, no pair of keywords twice for a gender). On the page https://claude.ai/artifact/5ZnTVMPTjL6NGJZB5KEHM8 (slug `24f85e74-c094-4fb1-87fa-521d8e275df7`, `epage.py`). Google's limit for new voices was used up for the day (100, by B18), so the four samples are voices of E-0747 that no merc has: orc, goblin, demon queen, noblewoman; their descriptions stand in the table word for word (`Kept`, with the voice's id). 28 of 28 clips good.
- **The curio grunts, done:** `curios.txt`, `record.py curios`, 72 of 72 clips good, in twelve voices of mercs still at Google, so none of the day's new ones was needed. `assign.py`: Opus low gave each of the 1,457 people one of the twelve (15 calls; 20 looked at by chance: right). `ogg.py`: in the assets.

- **The table of 58 with words: rejected (point 4116).** Cries without words instead; `cries.py` made 8 in voices already there, `cpage.py` puts them beside 8 library recordings (orc, troll, demon and warrior packs already on the disk) on the same page.

- **Sound effects chosen (point 4120).** The enemies' cries and falls are E-0758's now (`recipes.py` `CRIES`, `cries.py`): 46 sounds, 74 recordings. `enemies.txt`, `etable.py`, `epage.py` and the enemy part of `record.py` and `ogg.py` stay as the rejected try.

## Next

The envoys: Haiku over the 6,300 lines, one faction as a pilot.
