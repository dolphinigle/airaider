---
id: E-0105
title: S6 smoke: the auto-player through the first winters with the Food leave ladder
date: 2026-11-07
status: done
type: sim                 # sim | playtest | lab | judge | research
question: Does the auto-player (D-0426 item 3 winter habits) get through the first winters on seeds 1 to 6 with no merc leaving over Food, and how much Food does it hold when a winter begins?
verdict: Yes. With the food-base habit (D-0441, re-run 2) all 6 seeds get through the first winter with no hungry merc and lose none over Food by week 40. With only the bounded grace (D-0440, re-run 1), seed 4 lost a merc in the first winter and 2 by week 40, the other 5 seeds 0. Before it, 0 of 6 seeds lost a merc over Food through three winters (40 weeks); Food stock the week before the first winter 0 to 20.5 (median 10.5), the second 16.4 to 36.9 (median 18.5); seed 5 came within one week (a streak of 2).
decisions: [D-0439, D-0440, D-0441]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

S6 builds D-0426 items 1 to 3: a merc short of Food 3 weeks in a row leaves, and the calendar's winter (weeks 9 to 11, 21 to 23, 33 to 35) halts food gathering. The stage's acceptance: the auto-player survives the first winter on seeds 1 to 6 (no balance tuning beyond that). A merc leaving over Food on any seed in the first winter means the winter habits (or the ladder's reading) need another look before the balance pass.

## Setup

Night branch (code/night-2026-11-07), stage S6 working tree (D-0426 items 1 to 3; numbers P.food, P.calendar and HABITS.winterAhead 6 / winterMargin 1.5 / foodSlot 99), AI off, the auto-player (src/cli/policy.ts).
- bench: 6 seeds (1–6) × 40 weeks · profile spread (warRoom 0.75, office 0.75)
seed 1: 40 wk in 23.9s · no-progress 0 (0%), longest stall 0 · big drought 0
  gap<4wk 83% in wk 1-120 (83% all) · walls (of 40 blocked wk) Prestige 30% gold 30% goods 40% (of it bought at the stall 0%)
  waits on: build Smithy (goods) 7wk · Dormitory: Room (Prestige+goods) 4wk · build Farm (gold+goods) 3wk
  Morale-walled 12% of mercs (fighters 15%), longest 11 wk · piles: gold 1 wk, stock 1 wk · deaths 0 · left over Food 0 · Food stock at each winter's start 7.9 / 7.7 / 72.4
  big events per 30 wk: 209 131 · end: 16 mercs, 5 thralls, top Lv 11, Prestige 799/665, gold 4278
  gold in a week by avenue: quest 792.5 (93%) · requests 18.3 (2%) · other 39.7 (5%) = 850.6 gold; home production 89.2 gold-equivalent in goods
  Prestige ladder (D-0367, BT-011): 30 rungs paid by week 40 (first paid: 1@wk2 2@wk2 3@wk8 4@wk9 5@wk10 6@wk12 7@wk15 8@wk17 9@wk19 10@wk19 11@wk21 12@wk23 13@wk25 14@wk27 15@wk35 16@wk35 17@wk35 18@wk36 19@wk36 20@wk36 21@wk37 22@wk38 23@wk38 24@wk39 25@wk39 26@wk39 27@wk39 28@wk40 29@wk40 30@wk40)
seed 2: 40 wk in 19.9s · no-progress 0 (0%), longest stall 0 · big drought 0
  gap<4wk 90% in wk 1-120 (90% all) · walls (of 40 blocked wk) Prestige 5% gold 57% goods 38% (of it bought at the stall 3%)
  waits on: Dormitory: Room (gold+goods) 7wk · Dormitory: Room (goods) 3wk · build Captive Quarters (gold) 2wk
  Morale-walled 9% of mercs (fighters 13%), longest 8 wk · piles: gold 0 wk, stock 2 wk · deaths 2 · left over Food 0 · Food stock at each winter's start 5.2 / 29.2 / 42.5
  big events per 30 wk: 212 117 · end: 15 mercs, 5 thralls, top Lv 10, Prestige 683/642, gold 1018
  gold in a week by avenue: quest 468.6 (91%) · requests 14.7 (3%) · other 32.2 (6%) = 515.5 gold; home production 51.2 gold-equivalent in goods
  Prestige ladder (D-0367, BT-011): 28 rungs paid by week 40 (first paid: 1@wk2 2@wk2 3@wk2 4@wk3 5@wk3 6@wk4 7@wk6 8@wk13 9@wk17 10@wk17 11@wk17 12@wk19 13@wk19 14@wk21 15@wk22 16@wk23 17@wk23 18@wk24 19@wk25 20@wk25 21@wk26 22@wk26 23@wk30 24@wk30 25@wk30 26@wk32 27@wk35 28@wk35)
seed 3: 40 wk in 29.3s · no-progress 0 (0%), longest stall 0 · big drought 0
  gap<4wk 90% in wk 1-120 (90% all) · walls (of 40 blocked wk) Prestige 13% gold 40% goods 48% (of it bought at the stall 18%)
  waits on: Dormitory: Tier 3 (gold+goods) 6wk · build Guild Hall (gold) 3wk · Bathhouse: Tier 3 (gold+goods) 3wk
  Morale-walled 8% of mercs (fighters 17%), longest 6 wk · piles: gold 0 wk, stock 1 wk · deaths 0 · left over Food 0 · Food stock at each winter's start 12.9 / 45.3 / 46.3
  big events per 30 wk: 259 82 · end: 16 mercs, 7 thralls, top Lv 12, Prestige 756/689, gold 1659
  gold in a week by avenue: quest 604.8 (90%) · requests 25.6 (4%) · other 45.2 (7%) = 675.5 gold; home production 84.2 gold-equivalent in goods
  Prestige ladder (D-0367, BT-011): 30 rungs paid by week 40 (first paid: 1@wk2 2@wk2 3@wk2 4@wk8 5@wk10 6@wk12 7@wk13 8@wk13 9@wk13 10@wk15 11@wk17 12@wk19 13@wk19 14@wk19 15@wk20 16@wk20 17@wk20 18@wk21 19@wk22 20@wk23 21@wk23 22@wk23 23@wk25 24@wk25 25@wk31 26@wk32 27@wk34 28@wk34 29@wk34 30@wk34)
seed 4: 40 wk in 7.4s · no-progress 0 (0%), longest stall 0 · big drought 3
  gap<4wk 75% in wk 1-120 (75% all) · walls (of 40 blocked wk) Prestige 40% gold 45% goods 15% (of it bought at the stall 0%)
  waits on: build Mess Hall (gold) 8wk · Mess Hall: Woodenware (Prestige) 3wk · build Common Room (gold) 2wk
  Morale-walled 33% of mercs (fighters 36%), longest 11 wk · piles: gold 0 wk, stock 7 wk · deaths 0 · left over Food 0 · Food stock at each winter's start 0 / 10.9 / 32.2
  big events per 30 wk: 130 52 · end: 13 mercs, 2 thralls, top Lv 10, Prestige 268/243, gold 2219
  gold in a week by avenue: quest 299.5 (94%) · requests 4 (1%) · other 15.7 (5%) = 319.1 gold; home production 43 gold-equivalent in goods
  Prestige ladder (D-0367, BT-011): 13 rungs paid by week 40 (first paid: 1@wk2 2@wk2 3@wk3 4@wk15 5@wk20 6@wk20 7@wk20 8@wk25 9@wk25 10@wk26 11@wk32 12@wk38 13@wk40)
seed 5: 40 wk in 13.5s · no-progress 0 (0%), longest stall 0 · big drought 0
  gap<4wk 88% in wk 1-120 (88% all) · walls (of 40 blocked wk) Prestige 20% gold 50% goods 30% (of it bought at the stall 20%)
  waits on: build Farm (gold) 4wk · build Captives' Yard (gold) 3wk · Mess Hall: Tier 4 (gold) 3wk
  Morale-walled 13% of mercs (fighters 15%), longest 7 wk · piles: gold 1 wk, stock 1 wk · deaths 0 · left over Food 0 · Food stock at each winter's start 1.1 / 13.7 / 75.7
  big events per 30 wk: 164 86 · end: 16 mercs, 4 thralls, top Lv 11, Prestige 461/412, gold 1427
  gold in a week by avenue: quest 499.8 (91%) · requests 25.6 (5%) · other 21.4 (4%) = 546.9 gold; home production 53.7 gold-equivalent in goods
  Prestige ladder (D-0367, BT-011): 20 rungs paid by week 40 (first paid: 1@wk5 2@wk5 3@wk6 4@wk10 5@wk13 6@wk16 7@wk18 8@wk24 9@wk24 10@wk24 11@wk26 12@wk27 13@wk29 14@wk31 15@wk33 16@wk33 17@wk33 18@wk33 19@wk35 20@wk39)
seed 6: 40 wk in 12.7s · no-progress 0 (0%), longest stall 0 · big drought 1
  gap<4wk 75% in wk 1-120 (75% all) · walls (of 40 blocked wk) Prestige 10% gold 65% goods 25% (of it bought at the stall 3%)
  waits on: Dormitory: Room (gold+goods) 8wk · build Garden (gold) 3wk · build Bathhouse (gold) 3wk
  Morale-walled 14% of mercs (fighters 13%), longest 6 wk · piles: gold 0 wk, stock 3 wk · deaths 0 · left over Food 0 · Food stock at each winter's start 0.9 / 12 / 7
  big events per 30 wk: 163 76 · end: 15 mercs, 4 thralls, top Lv 10, Prestige 459/406, gold 316
  gold in a week by avenue: quest 274.4 (95%) · requests 0 (0%) · other 14 (5%) = 288.4 gold; home production 53.3 gold-equivalent in goods
  Prestige ladder (D-0367, BT-011): 22 rungs paid by week 40 (first paid: 1@wk5 2@wk5 3@wk5 4@wk5 5@wk5 6@wk5 7@wk10 8@wk15 9@wk17 10@wk26 11@wk26 12@wk26 13@wk27 14@wk28 15@wk29 16@wk29 17@wk31 18@wk34 19@wk34 20@wk34 21@wk34 22@wk34)

Medians over seeds (gap: weeks to the auto-player's next wanted purchase):
wk mercs thrl topLv meanLv star Morale MoLv walled xpShort PrHeld PrUse gold goldIn wages stockWP usedWP bldg upgr resch relics mats forged placed forgeG pens cXP cSold cBuy cUp cGold rungs gap
 1     3    0     1      1    2     -2    1      1       0     26     0   51     22     6     5.1      0    4    0     4      0    0      0      0      0    0   0     0    0   0     0     0  99
 5     7    0     1      1  1.9   -1.7    1      1       0     71    27   48     34    14    11.6      0    6    3     8      0    0      0      0      0    0   0     0    0   0     0     3 0.7
10     8    0     4    2.4  1.9    1.4  2.1      3       1    102    43  217    201    25    20.4    1.2   11    5    11      0    0      0      0      0    0   0     0    0   0     0     5 0.8
20    12    0     8    4.5    2    5.9  8.8      0       9    168   148  826    558    58    71.5    4.6   16   20    17      0    0      0      0      0    0   0     0    0   0     0     9 0.4
30    13    2     9    5.7    2   13.3  9.9      0       9    260   262  833    830    81   161.9      8   20   51    20      4    0      4      4    305    0   0     2    1   2   155    14 0.5
40    15    4    10    7.1    2   23.3 10.9      0      10    461   412 1427    706   113   286.6   17.2   24   86    25      8    0      8      8    760    0   0     8    2   4   524    22   1

Quests:
easy     23 taken · win 100% · retreat 0 · wipe 0 · failed check 0
medium   57 taken · win 96% · retreat 0 · wipe 1 · failed check 1
hard    158 taken · win 94% · retreat 2 · wipe 3 · failed check 5
board odds wk 1-10: easy 94.5% mean (>=90% 98%, 60-90 0%, 30-60 0%, <30 2%; downs 0) · medium 81.9% mean (>=90% 73%, 60-90 10%, 30-60 5%, <30 12%; downs 0.2) · hard 63.3% mean (>=90% 58%, 60-90 3%, 30-60 8%, <30 30%; downs 0.5)
board odds wk 11-25: easy 94.8% mean (>=90% 98%, 60-90 1%, 30-60 0%, <30 1%; downs 0) · medium 80.7% mean (>=90% 76%, 60-90 6%, 30-60 8%, <30 11%; downs 0.5) · hard 68.4% mean (>=90% 59%, 60-90 8%, 30-60 10%, <30 23%; downs 0.9)
board odds wk 26-40: easy 90.9% mean (>=90% 90%, 60-90 3%, 30-60 3%, <30 3%; downs 0.3) · medium 70.3% mean (>=90% 58%, 60-90 11%, 30-60 10%, <30 21%; downs 1.3) · hard 60.8% mean (>=90% 54%, 60-90 6%, 30-60 6%, <30 34%; downs 1.6)
board odds wk 41-80: easy 0% mean (>=90% 0%, 60-90 0%, 30-60 0%, <30 0%; downs 0) · medium 0% mean (>=90% 0%, 60-90 0%, 30-60 0%, <30 0%; downs 0) · hard 0% mean (>=90% 0%, 60-90 0%, 30-60 0%, <30 0%; downs 0)
board odds wk 81+: easy 0% mean (>=90% 0%, 60-90 0%, 30-60 0%, <30 0%; downs 0) · medium 0% mean (>=90% 0%, 60-90 0%, 30-60 0%, <30 0%; downs 0) · hard 0% mean (>=90% 0%, 60-90 0%, 30-60 0%, <30 0%; downs 0)
no quest 2 of 240 weeks (1%)
checks 450: passed 40%, mean odds 42% · odds <20% 15%, 20-50% 49%, 50%+ 36%
Contracts Office: built on 6 of 6 seeds · weeks with a deal 25 · supply 15, loan 1, relic 0, captive 12 taken · 3525 gold (14.7 a week over all weeks)

The forge (D-0427, BT-010):
Smithy built on 6 of 6 seeds · first forge week (median) 23 · relics forged 66 (8 19 16 8 9 6 by seed), aimed at a Skill 14% · placed 67 · Materials held at the end 0 0 0 0 0 0
gold on forging 5233 (5% of the gold spent at home), 79.3 a forge
BT-010 hoarding signals: a Material held before its forge median 1 wk, 90th 1 wk, max 1 · best skill at the forge vs the threshold: met 89% (over by 3+ 36%), short 1-2 9%, short 3+ 2%

The pens (D-0428, BT-011):
Captives' Yard built on 6 of 6 seeds · first captive held (median week) 32 · captives held at the end 0 0 0 0 0 0 · thralls at the end 5 5 7 2 4 4
trained at the Pit 0 skill XP (0 0 0 0 0 0 by seed) · sold 45 (2371 gold) · to a Captive buyer 12 (1832 gold) · upgraded 27 · captive tickets bought at the Market 10 (828 gold) · gold from captives net of those 3375 (14.1 a week over all weeks)

Gold in a week by avenue (mean over seeds; home production is goods made, valued at the WP peg):
weeks    quest requests    other   total   home(goods as gold)
1-30        362.5      8.4     19.9   390.8       45.6
31-40       872.3     33.6     52.3   958.2      112.8

Pass lines (balance.md §2): no 3 no-progress weeks in a row: yes · under 1 in 10 without progress: yes · no big drought over 8: yes · gap<4 in 80% of wk 1-120: yes · fighters walled under half the game: yes
  · no currency the wall over 60%: NO (top share by seed 40% 57% 48% 45% 50% 65%) · Morale-walled 10–40%: yes (15%) · no pile over 10 wk: yes (1 2 1 7 1 3) · growth to the end: yes
speed: 44.4 s per 100 weeks (15438 steps) (seeds 1 to 6): the per-seed line now prints "left over Food" and "Food stock at each winter's start" (the stock the week before each halt).
- seed 1: first winter hungry merc-weeks 0 of 28, longest streak 0, Food counts from week 6, left 0
seed 2: first winter hungry merc-weeks 0 of 29, longest streak 0, Food counts from week 4, left 0
seed 3: first winter hungry merc-weeks 0 of 25, longest streak 0, Food counts from week 4, left 0
seed 4: first winter hungry merc-weeks 0 of 18, longest streak 0, Food counts from week 12, left 0
seed 5: first winter hungry merc-weeks 8 of 25, longest streak 2, Food counts from week 6, left 0
seed 6: first winter hungry merc-weeks 8 of 24, longest streak 1, Food counts from week 7, left 0: the first winter's hungry merc-weeks, longest streak and the week Food starts counting (base.fedSince), seeds 1 to 6.

## Result

| seed | left over Food (40 wk) | Food before winter 1 / 2 / 3 | first winter: hungry merc-weeks, longest streak | Food counts from week |
|---|---|---|---|---|
| 1 | 0 | 20.5 / 27.4 / 25.3 | 0 of 25, 0 | 5 |
| 2 | 0 | 16.6 / 18.2 / 30.5 | 0 of 24, 0 | 4 |
| 3 | 0 | 17.1 / 36.9 / 26.1 | 0 of 24, 0 | 4 |
| 4 | 0 | 0 / 17.3 / 20.5 | 0 of 18, 0 | 12 (the Mess Hall came in week 11) |
| 5 | 0 | 2.1 / 18.7 / 12.3 | 11 of 24, 2 | 6 |
| 6 | 0 | 4.4 / 16.4 / 21.7 | 0 of 24, 0 | 7 |

Median Food the week before the first winter 10.5 (seed 4 had no Food count yet), the second 18.5. Seed 5 ran out in week 9 (its Farm stood only from week 6) and bought vegetables at the Market's winter price; its longest streak was 2, one week from a leave. Week-40 medians against the round before the pinch push (below): Prestige held 618 (461), buildings 31 (24), gold 1106 (1427), mean level 6.8 (7.1); no-progress weeks 0 on every seed in both.

How the habits got here (same seeds): (1) before any winter habit, 1 to 4 mercs left on 4 of 6 seeds in 26 weeks: the only Cook kept at the Library (the Prestige hold outranked the Mess Hall's Server), the Needs-access habit starving the same low-ranked mercs every week, a new Farm's first harvest unticked for all, a roster grown past its one Farmer. (2) With the Server first, hungriest-first rationing, the winter stockpile targets and Market buys: 0 left, Food before winter 1 median 3.2, but a Farm idling in winter kept five hands there (the Contracts Office's Broker went unstaffed, test/contracts.test.ts E-0068 failed). (3) Freeing a halt building's hands in winter left seed 2 one merc short in the second winter (no Market and a one-slot Farm while saving Prestige held back the slot copy). (4) A food pinch (short of the winter stockpile, or eaten faster than made) now pushes the food maker's slot copy and the Market past the saving: the table above.

## Verdict

The S6 auto-player survives the first winter on seeds 1 to 6 with no merc leaving; the stockpile is thin on the seeds whose Farm comes late (weeks 6 to 7), and the Market's food is what carries them. No balance was tuned (the stage's rule); the balancer owns the ladder, the winter length and the price.

## Re-run with the bounded grace (D-0440, 2026-11-08)

A review found the grace above never closed for a base that stays short: the table's "Food counts from week 12" on seed 4 meant no merc could leave in its first winter. D-0440 ends the grace at week 9 (`P.food.countBy`) at the latest, and a Feast Day's free Food no longer starts the count. Same seeds and auto-player, AI off; `winter.ts` for the first winter, then the same loop to week 40:

| seed | Food counts from week | first winter: hungry merc-weeks, longest streak | left over Food (weeks) by week 40 |
|---|---|---|---|
| 1 | 5 | 0 of 25, 0 | 0 |
| 2 | 4 | 0 of 24, 0 | 0 |
| 3 | 4 | 0 of 24, 0 | 0 |
| 4 | 9 | 17 of 18, 3 | 2 (weeks 11, 15) |
| 5 | 7 | 11 of 24, 2 | 0 |
| 6 | 7 | 0 of 24, 0 | 0 |

Every seed now faces the ladder in the first winter. Seed 4 fails it. Its Mess Hall was researched in week 2, but gold sat at 2 to 17 from week 3 (week 3 went on upgrades and two hires) until week 10, so the Mess Hall came in week 11 and the Farm in week 12. The stage's "survives the first winter on seeds 1 to 6" no longer holds on seed 4. An auto-player habit that saves for the Mess Hall and Farm before `countBy`, or a later `countBy`, is for the balance pass.

## Re-run 2 with the food-base habit (D-0441, 2026-11-08)

The S6 review asked that the stage meet its own acceptance again (the first winter on seeds 1 to 6). It also asked that the auto-player, not the balance pass, fix seed 4. D-0441 makes the food base a habit. From `HABITS.foodBaseAhead` (6) weeks before `countBy`, the Mess Hall and the Farm come first (the Farm first), and nothing else spends their gold. Their research is never disabled in a Prestige dip. The only Food server stays out of an Infirmary bed and, where another squad will do, off the squad. Same seeds, AI off, the auto-player to week 40 (a scratch loop like `winter.ts`, with the build weeks logged):

| seed | Mess Hall / Farm / Market built (week) | Food counts from week | first winter: hungry merc-weeks, longest streak | left over Food by week 40 |
|---|---|---|---|---|
| 1 | 2 / 3 / 5 | 4 | 0 of 34, 0 | 0 |
| 2 | 3 / 3 / 11 | 4 | 0 of 30, 0 | 0 |
| 3 | 3 / 3 / 31 | 3 | 0 of 24, 0 | 0 |
| 4 | 3 / 5 / none | 9 | 0 of 19, 0 | 0 |
| 5 | 3 / 3 / 38 | 3 | 0 of 23, 0 | 0 |
| 6 | 5 / 3 / 30 | 5 | 0 of 24, 0 | 0 |

Every seed now gets through the first winter with nobody hungry. On the way there, three more ways to lose a merc came up, and D-0441 fixes each: a Prestige dip disabling the Farm's research (seed 6), the only Cook in an Infirmary bed (seed 6, week 24), and the only Cook on two quests in a row (seed 2). A push for the Market in a winter pinch was tried and dropped: the seeds passed without it, and it left the Contracts Office's Broker unstaffed (test/contracts.test.ts). `test/policy-winter.test.ts` now plays seeds 1 to 6.

## Next

The balance pass: a later Farm or a thin first harvest leaves two seeds a week from a leave; whether the first winter should bite harder or softer is the designer's read in playtest.
