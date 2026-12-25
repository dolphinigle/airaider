---
id: E-0665
title: v5 redraw on the v6 splash and sprite method, so a liked picture can go into v6
date: 2026-12-25
status: done
type: lab
question: Does v5's in-game redraw write, draw and cut by v6's rules, so a liked unit can join the v6 table as it is?
verdict: Yes for the writing, the prompts and the cut (checked without drawing); no picture has been drawn through the game itself yet.
decisions: [D-1103]
commit:
---

## Question

D-1103 point 2455. A picture liked in play must be of v6's quality and carry what a v6 row needs.

## Setup

- **Data:** `pools.json`, `splashes.json`, `thralls.json` made again from the final E-0564 tables (`node v5/tools/unit-art-data.mjs`): the final wolf, cat, dragon, crocodile mixes.
- **Look and splash:** `write.ts` asks a beast man's own `animal` and a dragonkin's own `tail`; `prompts.ts` words them as E-0625 to E-0632 did.
- **Sprites:** `server/unitart/sprites.ts` reads E-0646's `concept.md`, `art.md` and `pool/` as they are and makes the two calls of its `table.py` (ideas, then lines). `sheetPrompt` is its `text()`. Layout 2 is `t-v6-layout2.png`. **E-0646's folder must stay in the repo while v5 is played.**
- **Cut:** `cut.py --v6`: layout 2's cells, `panel.png` (the painted panel, the sheet's reference), a breath frame made for idle and rest.

## Result

- The sheet prompt equals v6's word for word on five rows (catkin, dragonkin, wolfkin men; elf, dragonkin women).
- Three made-up units written by Opus, no picture: a look 7 to 10 s, the two sprite writes 15 to 17 s, no answer refused.
- Two v6 sheets with their splashes cut with no flag; one also through the live height and effects read: all 15 frames got their points.
- Tests: the 13 pipeline tests that needed E-0429's archived pictures now draw their own stand-ins, and all affected tests pass.

## Next: adding a liked unit to v6

Its run folder `v5/public/img/gen/<unit>-<id>/` holds all of it: `splash.png` (with the faces), `panel.png`, `sheet.png`, `look.json` (`input`: who they are; `look.spec`: the table's fields; `look.spec.sprites`: the E-0646 concept and art lines) and `prompts.txt`. A redraw of one part copies the other part's files but not its prompts. Then unit-art.md section 12, "A picture picked in play".
