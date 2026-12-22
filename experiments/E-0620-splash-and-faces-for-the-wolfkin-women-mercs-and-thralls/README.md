---
id: E-0620
title: "Splash and faces for the elf women, mercs and thralls: the pilot on women"
date: 2026-12-22
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do the merc and thrall splash methods hold for women, on the elf women (199 mercs, 105 thralls in the table)?
verdict: Yes, the same two briefs hold for women. The designer: "yup good" (pt 2023); elf ears shortened on the way.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The first women written with the agreed splash method. (Opened for the wolfkin women, hence the folder's name; the designer chose the elf women, D-1103 point 2010.)

## Setup

The designer: "compacted. go ahead. make sure you reread the guides etc so the table writing isnt going to waste". Reread first: unit-art.md sections 2, 3 (women), 5, 6, 7, the rulings of D-1103 points 1953 to 2010, and the two wolfkin scripts.

`write.py TABLE merc|thrall ...` is now one script for any table: E-0614's merc brief and E-0619's thrall-life brief, unchanged but for these words.
- The race and gender; faces use the whole face of that race (an elf's eyes, brows, mouth, blush, long ears, tilt), and mercs too start their faces from the twist (the thralls' lesson of E-0619).
- `look` names the hair's colour, length and cut, the first thing that tells two women apart.
- Women: every one a grown woman; a skirt or coat still covers her in a leap; a lusty merc stays flushed in all four faces. Thralls who serve guests are dressed and busy, their charm is wit (a first draft drew a serving thrall too inviting).
- Thralls are told the plans of their own table's mercs.

`elf-woman-merc/` and `elf-woman-thrall/` hold `batches/` (the lines), `alike-N.json` (the text reads), `notes-N.json` and `faces-N.json` (what was rewritten), `sample.json`, `prompts/`. `sample.py` picks ten at random; `demo.sh` draws, keys and measures them.

## Result

All 304 written.

| | Mercs (199) | Thralls (105) |
|---|---|---|
| Big movement / attitude / quiet | 100 / 80 / 19 (guide 50/40/10) | 43 / 37 / 25 (no guide) |
| Sit, kneel, crouch or lie | 52 | 25 |
| Look at the viewer | 189 | 73 |
| Pose words | 19 to 26 | 20 to 26 |
| Same plan, place or pose twice | 0 | 0 |

The writer chose every pose and kind. Text reads, three rounds: named look-alikes in the table 12, 7, 8 (mercs) and 5, 1, 2 (thralls); thralls near a merc 8, 3, 1; cannot be drawn 1, 0, 1 and 0, 1, 1; similar face sets 55, 25, 9 and 19, 10, 13. Rewritten: 21 merc and 19 thrall pictures, 76 and 24 face sets. The reader names weaker pairs each time and never none, so three rounds are enough; what is left is a loose likeness (two hammers on an anvil, two airborne kicks).

A slip caught by the count: one thrall batch wrote its faces as named fields, so the first face read saw only the field names; `run()` now turns them into a list.

Drawn: ten mercs and ten thralls, at random (`sample.py`), 20 of 20 at the first try, scene to every edge, clear behind every face. The key left dark violet hair a little see-through inside the figure (up to 5,744 pixels, `single-weapon-1`); E-0619 `facekey.py` now puts such pixels back in the drawn colour, and all twenty were keyed again. No vision read; nobody has checked the drawing itself.

Page: claude.ai/artifact/EJSAbCG9azD3oMp97vBnQM, tabs "Elf women mercs" and "Elf women thralls". Fixed there too: the Wolfkin thralls tab had shown the mercs' list and count, since two tabs shared element names.

## The ears

The designer: "the elf ears are way too long on some lol, what gives?" and "you dont always have to show them, can hide them with hair if it make sense" (D-1103 point 2023). Every prompt said "long pointed ears" twice. `ears.py` (Haiku, three reads a face, median) gives ear length over face height:

| | Before | A: "pointed ears" | B: "pointed ears only a little longer than human ears" |
|---|---|---|---|
| cooking-5 | 0.61 | 0.35 | 0.29 |
| smithing-4 | 0.57 | 0.39 | 0.28 |
| tailoring-4 | 0.65 | 0.46 | 0.32 |
| thrall-nature-3 | 0.62 | 0.50 | 0.38 |

"Ears hidden under her hair": none seen on 2 of 2; "tips just peeking through" and "partly covered": partly seen on 2 of 2 (`ears-c`). The twenty before: 0.34 to 0.76. Page tab "Elf ears".

**The designer: "i think pointed ears one is fine. under the hair is good. but some makes no sense, like the arena champion, it should still hint a little outside."** So wording A, and tips always peeking out. Done: `lean()` says "pointed ears"; the writer gives an `ears` line per look, and `python3 write.py TABLE KIND ears` wrote it for these 304 from their hairstyles (about 120 show the tips only); "long" is out of `face` in all 609 elf rows of the table, men too. The arena champion and the shield knight drawn again (`ears-d`): the tips show on both, 0.28 and 0.29 of the face height. The game's live redraw (`v5/src/unitart/prompts.ts`, `data/pools.json`) still says "long pointed ears"; it changes when the new table goes in.

**The designer on the elf women, mercs and thralls: "yup good. save and record, ready for /compact. then next is a pilot across all races."** Next: E-0621.
