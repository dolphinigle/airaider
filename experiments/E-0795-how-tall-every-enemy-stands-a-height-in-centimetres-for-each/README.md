---
id: E-0795
title: How tall every enemy stands: a height in centimetres for each of the 4,608, by what it is
date: 2027-01-01
status: done
type: lab
question: What height should each of the 4,608 enemies have beside a merc of 180 cm?
verdict: Every one of the 4,608 enemies has its own height, from what it is and how it stands in its picture; accepted 2 January 2027.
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

**All 4,608:** `heights.json` (asked), `bent.json` (Haiku: 2,143 upright, 1,025 bent, 573 crouched, 867 no two legs), **`sizes.json` (the result, `final.py`):** a sheet's `cm` from the ground to the crown as it stands in its picture, and `pxPerCm`, the sheet's pixels for one of those cm. Three rules beyond height x how upright it stands (*Claude's*):

- No wider than 1,120 points for a boss, 660 for an elite, 600 for others, where it has no two legs; no higher as a whole figure than 1,020, 760, 700 (wings, tail and weapon too). 197 are held back by it. The dragon the designer liked is 1,020 high.
- Where the head is below the chest (on its hands, hanging, six of them), the height is the whole figure's. Without it a boss bat stood 26 cm.
- Middle of each rank: 168 cm for ordinary ones, 184 elites, 222 bosses.

Twenty by chance (`twenty.py`), https://claude.ai/artifact/HpN9VDkHdSStqqxmgrGQ8B: the designer: "enemy sizes are great" (D-1103 point 4427). Haiku found none floating, tiny or cut off but the titan beetle's horns at the top edge.

## Verdict

Yes: a height from what an enemy is, times how upright it stands, looks right; only wide beasts and heads below the chest needed a rule of their own.

## Next

Nothing: `sizes.json` is with folder 3 (a picture is drawn at points a cm / `pxPerCm`; the stage has 2.45 points a cm).
