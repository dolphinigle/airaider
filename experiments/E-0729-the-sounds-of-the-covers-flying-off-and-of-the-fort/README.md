---
id: E-0729
title: The sounds of the covers flying off, and of the fort
date: 2026-12-29
status: running
type: lab
question: Which free recordings fit each cover flying off, and the fort's weather and work, to the designer's ear?
verdict:
decisions: []
commit:
---

## Question

[v6-todo.md](../../docs/v6-todo.md) B20 and B21 (FT-117, FT-085, FT-106, FT-066): the covers fly off in silence, 4½ stars have no tune of their own, and the fort is silent. The designer: "then go ahead and the sounds". If most choices are refused, the free libraries miss the family and it needs another source.

## Setup

- **One page, the covers first; the fort's weather and work come after the picks.** Every choice plays with the cover's own animation (E-0656's demo, the real covers of `v6/covers`), because a cloth's whip can only be judged against the cloth.
- **Seven covers by what they are made of,** not by the 31 kinds: cloak, iron cage, wooden cage, ropes, chains, a relic tied in cloth, a relic under a cloth. Three choices for the shake, three or four for the burst. The relic under a cloth shakes with the cloak's.
- **Five stars:** something laid under the burst, or nothing. **4½ stars:** a tune between the accepted 4 and 5 (E-0610's harp set), three versions.
- **Not asked:** feet landing and the carried thing falling use the game's `step-stone` and `drop`.
- *Claude's:* the shake plays 7 dB under the burst; five at once play at 0.62.
- `want.txt` and `fetch.py` (the Sonniss packs from the archive on Google Drive, BigSoundBank CC0 from its site) -> `look.py` (what each file holds) -> `mix.py` (the choices) -> `art.py`, `build.py` (the page) -> `check.cjs <out> [pics]`.
- All choices were picked by name and measurement; Claude cannot hear them. All sources: Kenney (CC0), Sonniss GDC (royalty-free, commercial use, no credit), BigSoundBank (CC0), VSCO 2 CE (CC0).

## Result

Page: https://claude.ai/artifact/Kr4dejgGdLX1hPEQ9buMjK (slug `989e2dc9-40df-4f12-a7e3-3e413ac227e6`; keep it private, the Sonniss licence forbids handing its recordings on as sound files).

Checked: 51 clips decode, all 66 buttons play what they say, no overflow at 1300, 760 and 390 px.

## Verdict

Open: waits for the designer's picks.
