---
id: E-0621
title: Splash and faces pilot across all races, mercs and thralls, before the remaining tables
date: 2026-12-22
status: planned           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do the agreed merc and thrall splash briefs hold for every race and both genders, before the 16 remaining tables are written in full?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, after the elf women: "yup good. save and record, ready for /compact. then next is a pilot across all races." (D-1103 point 2023). Done and approved: wolfkin men (E-0614, E-0619), elf women (E-0620). Left: 16 tables (wolfkin women, elf men, and orc, catkin, dragonkin, easterner, northerner, southerner, westerner, men and women). Not started: it waits for the compaction.

## Setup (the plan)

1. Reread unit-art.md section 6 (rules 1 to 13), sections 3 and 5, then E-0620's README.
2. The real script, E-0620 `write.py TABLE merc|thrall`, all 32 briefs checked to build. One merc batch (about 22) and one thrall batch (21) for each of the 16 tables, three or four calls at once, about 15 minutes. These lines stay: they are batch 1 of their table, so nothing is wasted.
3. `count` and `alike` on each; read a few at random from every table; fix what is named.
4. Draw at random two mercs and one thrall from each table, 48 pictures, eight at once, with `demo.sh`'s steps. `sample.py` picks ten from a full table, so it needs a small variant for this: a mix of kinds, fighters and workers over the whole set, never a large-bulge man (pt 1093's phrase is not drawn here).
5. The page: one new first tab, grouped by race. Then the designer.

Watch for, race by race: furred and scaled men (`look` names chest and belly colours; the kemono tag comes from `lean()`), orc tusks and skin, catkin and wolfkin women human-skinned with ears and tail, dragonkin women's horns, scales and tail, the human races' own faces and dress. A trait word is taken at face value and grows when repeated (the elf ears): read the race words in one full prompt of each table before drawing.
