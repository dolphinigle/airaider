---
id: E-0621
title: Splash and faces pilot across all races, mercs and thralls, before the remaining tables
date: 2026-12-22
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do the agreed merc and thrall splash briefs hold for every race and both genders, before the 16 remaining tables are written in full?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, after the elf women: "yup good. save and record, ready for /compact. then next is a pilot across all races." (D-1103 point 2023). Done and approved: wolfkin men (E-0614, E-0619), elf women (E-0620). Left: 16 tables (wolfkin women, elf men, and orc, catkin, dragonkin, easterner, northerner, southerner, westerner, men and women). 

**Then: "i think no need to pilot, just write the entire table. its text, not image, so its cheap. once the entire table is done, give a sample, e.g., 2 merc and 2 thrall per combination of (race, gender)" and "(the sample has image)" (D-1103 point 2032).** So no pilot: all 16 tables in full, then 64 pictures.

## Setup

`all.py` runs E-0620 `write.py` (briefs unchanged) over whole tables: merc batches in waves of three so a later wave sees the earlier ones, then three rounds of the text reads with every named picture and face set written again, then the same for the thralls, who also stay away from their own table's mercs. The lines are in E-0620's folder, `TABLE-merc/` and `TABLE-thrall/`.
