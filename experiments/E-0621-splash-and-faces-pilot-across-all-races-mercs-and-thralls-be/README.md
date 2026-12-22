---
id: E-0621
title: Splash and faces pilot across all races, mercs and thralls, before the remaining tables
date: 2026-12-22
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do the agreed merc and thrall splash briefs hold for every race and both genders, written in full?
verdict: Yes; all races approved except the dragonkin men, whose heads were too alike and drawn with fin ears (E-0625).
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, after the elf women: "yup good. save and record, ready for /compact. then next is a pilot across all races." (D-1103 point 2023). Done and approved: wolfkin men (E-0614, E-0619), elf women (E-0620). Left: 16 tables (wolfkin women, elf men, and orc, catkin, dragonkin, easterner, northerner, southerner, westerner, men and women). 

**Then: "i think no need to pilot, just write the entire table. its text, not image, so its cheap. once the entire table is done, give a sample, e.g., 2 merc and 2 thrall per combination of (race, gender)" and "(the sample has image)" (D-1103 point 2032).** So no pilot: all 16 tables in full, then 64 pictures.

## Setup

`all.py` runs E-0620 `write.py` (briefs unchanged) over whole tables: merc batches in waves of three so a later wave sees the earlier ones, then three rounds of the text reads with every named picture and face set written again, then the same for the thralls, who also stay away from their own table's mercs. The lines are in E-0620's folder, `TABLE-merc/` and `TABLE-thrall/`.

After that, over all tables together:
- `fix.py`: small word fixes (youth words on people, "slave", leather on thralls, indoor tiles, colours named after bruises); 60-odd lines.
- `cross.py`: the look-alike read ACROSS the nine races of a gender, job by job; the two approved tables are shown but never named. Two rounds, each followed by a rewrite.
- `angry.py`: the third face of all 18 tables, angry, or serious on a calm person (D-1103 point 2050).
- `sample.py` (two mercs, a fighter and a worker, and two thralls a table, at random, no job twice in a gender) and `draw.sh` (eight at once, from an empty folder, keyed).

## Result

All 16 tables written: 3,192 mercs and 1,680 thralls. With the two approved tables, all 5,482 looks have a splash and four faces.

| 16 tables | Mercs | Thralls |
|---|---|---|
| Big movement / attitude / quiet | 49% / 41% / 10% (guide 50/40/10) | 41% / 35% / 24% (no guide) |
| Sit, kneel, crouch or lie | 26% | 25% |
| Look at the viewer | 95% | 68% |
| Same pose twice | 0 | 0 |

- **Reads inside a table,** three rounds, all tables together: look-alike poses 199, 122, 63 (mercs) and 88, 33, 26 (thralls); thralls near a merc 146, 56, 35; cannot be drawn 54, 38, 22 and 43, 19, 9; similar face sets 695, 504, 370 and 362, 207, 140. Everything named was written again.
- **Across races:** 198 twins of 4,872, then 89 weaker ones, 7 of them named twice. True ones: a stewpot heaved off the fire with stew sloshing, a leap between rooftops with a drawn longbow. Each writer gives every race the same first idea for a job, and a read inside one table cannot see it.
- **The third face:** 1,118 of 5,482 were neither angry nor serious (sad pouts, sorrowful frowns, eyes to the ceiling) and were rewritten, 20%; 15 more after the last rewrites.
- **Drawn:** 64 of 64 at the first try, none refused, about 85 seconds each; every scene to every edge, every face column keyed with no background left (the magenta counted on four is their own mulberry, violet and rose clothes). No vision read; nobody has checked the drawing itself.

Page: claude.ai/artifact/EJSAbCG9azD3oMp97vBnQM, tab "All races" (72 pictures, with eight the approved tables already had) and tab "v5 redraw" (E-0622's five).

## Verdict

The agreed briefs hold for every race and both genders: the designer, "all good except dragonkin men" (D-1103 point 2060). The dragonkin men, the pillories and the literal portrait lines go on in E-0625.
