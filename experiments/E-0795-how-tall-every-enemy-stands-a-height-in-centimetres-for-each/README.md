---
id: E-0795
title: How tall every enemy stands: a height in centimetres for each of the 4,608, by what it is
date: 2027-01-01
status: running
type: lab
question: What height should each of the 4,608 enemies have beside a merc of 180 cm?
verdict:
decisions: [D-1103]
commit:
---

## Question

All enemies are drawn at one scale in the game (`Figures.OfEnemies` 2.06 points a centimetre; an elite x1.1, a boss x1.45), so a kobold stands 185 cm and a true dragon 200. What height should each have? D-1103 point 4356.

## Setup

`heights.py ask`: Opus at low effort reads what each enemy is (kind, member, class, rank, its one sentence) and gives a height; 96 a call. `heights.py bent`: Haiku says of each picture whether the body stands upright, bent, crouched or has no two legs; times 1, .9, .74, 1, since a height is of somebody upright. `heights.py page`, `page.py`: each beside the merc, as now and new. The stage holds 260 cm up to the crown (folder 3: above that is the boss's bar); all enemies together 850 points wide.

## Result

The twelve (`trial.json`, by chance, one of each sort): https://claude.ai/artifact/HpN9VDkHdSStqqxmgrGQ8B. Three rounds: the first made crouching people giants (hence `bent`); the second left the monsters timid, so what is knee-high in life is about 145 now. One kind is not one size: among the "dragons" are kobolds, among the "golems" an elf. About $0.01 for twelve, so about $2 for the heights of all.

The designer on the twelve: "yes excellent." Then asked for something huge: `huge.py` sets a dragon against three mercs on the whole stage. A height up to the crown fails for beasts that carry the head low (the marsh dragon: 183 points at the crown, 609 wide): they are sized by width, 1,060 and 1,120 points, crown at 220 and 138 cm.

**All: unit `airaider-enemy-heights`** (`raw/ask.log`, then `raw/bent.log`, 3 lanes), started 22:23. To do after it: final height = height x bent; where it has no two legs, no wider than 1,120 points for a boss, about 600 for others.

## Verdict

## Next

When the unit has ended: the final table, a look at 20 by chance, and the table to folder 3 as `pxPerCm` by sheet.
