# E-0364 spine.ts: the spine and every budget against it (engine numbers of this checkout; BUDGET columns are this record's starting points)

## 0. How a Job skill follows the merc level (a unit from Lv 1 that holds one Job; Morale never short)

Engine: a week of home work gives 15 x (1 + 0.05 x (Lv - 1)) merc XP and 10 XP in the Job's skill; a skill never passes the merc's level; past its star cap (1★ Lv 5, 1.5★ Lv 7, 2★ Lv 9, 2.5★ Lv 11, 3★ Lv 13, 5★ none) it earns 0.2 / 0.02 / 0.002 of the XP.

| merc Lv | home weeks to reach it | skill at 1★ | skill at 1.5★ | skill at 2★ | skill at 2.5★ | skill at 3★ | skill at 5★ | a quester (medium a week): weeks | its battle skill (3★) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 0 | 1 | 1 | 1 | 1 | 1 | 1 | 0 | 1 |
| 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 1 | 2 |
| 3 | 4 | 2 | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 4 | 8 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| 5 | 12 | 4 | 4 | 4 | 4 | 4 | 4 | 4 | 3 |
| 6 | 18 | 5 | 5 | 5 | 5 | 5 | 5 | 6 | 4 |
| 7 | 25 | 5 | 5 | 5 | 5 | 5 | 5 | 8 | 4 |
| 8 | 34 | 5 | 6 | 6 | 6 | 6 | 6 | 10 | 5 |
| 9 | 45 | 5 | 7 | 7 | 7 | 7 | 7 | 13 | 6 |
| 10 | 58 | 5 | 7 | 8 | 8 | 8 | 8 | 17 | 6 |
| 11 | 72 | 6 | 7 | 9 | 9 | 9 | 9 | 20 | 7 |
| 12 | 88 | 6 | 7 | 9 | 9 | 9 | 9 | 24 | 7 |
| 13 | 107 | 6 | 7 | 9 | 10 | 10 | 10 | 29 | 8 |
| 14 | 127 | 6 | 8 | 9 | 11 | 11 | 11 | 34 | 8 |
| 15 | 150 | 6 | 8 | 9 | 11 | 11 | 11 | 39 | 9 |
| 16 | 175 | 6 | 8 | 9 | 11 | 12 | 12 | 45 | 9 |
| 17 | 202 | 6 | 8 | 10 | 11 | 13 | 13 | 52 | 10 |
| 18 | 232 | 6 | 8 | 10 | 11 | 13 | 13 | 58 | 10 |
| 19 | 263 | 6 | 8 | 10 | 11 | 13 | 14 | 66 | 11 |
| 20 | 298 | 6 | 8 | 10 | 12 | 13 | 15 | 73 | 11 |

## 1. The spine: expected WP a merc of each level produces in a week of home work

spine = W(Job skill the level implies, at a 2★ skill) x (1 + the tier's expected Effectiveness). Gross: nothing is taken off for the merc's wage, its baskets or a toggle's input.

| Lv | tier | Morale needed | Job skill implied | W(Lv): the ceiling | W(skill) | expected Effectiveness (BUDGET) | **spine WP a week** | in gold at the peg | wage (gold) | wage ÷ spine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | T1 | 0 | 1 | 1.00 | 1.00 | +10% | **1.10** | 11 | 2 | 18% |
| 2 | T1 | 0 | 2 | 1.35 | 1.35 | +10% | **1.49** | 15 | 3 | 20% |
| 3 | T1 | 1.5 | 2 | 1.70 | 1.35 | +10% | **1.49** | 15 | 4 | 27% |
| 4 | T1 | 2.5 | 3 | 2.05 | 1.70 | +10% | **1.87** | 19 | 5 | 27% |
| 5 | T1 | 3 | 4 | 2.40 | 2.05 | +10% | **2.25** | 23 | 6 | 27% |
| 6 | T1 | 3.5 | 5 | 2.75 | 2.40 | +10% | **2.64** | 26 | 7 | 27% |
| 7 | T1 | 4 | 5 | 3.10 | 2.40 | +10% | **2.64** | 26 | 8 | 30% |
| 8 | T1 | 4.5 | 6 | 3.45 | 2.75 | +10% | **3.03** | 30 | 10 | 33% |
| 9 | T1 | 5 | 7 | 3.80 | 3.10 | +10% | **3.41** | 34 | 11 | 32% |
| 10 | T2 | 18 | 8 | 4.15 | 3.45 | +25% | **4.31** | 43 | 13 | 30% |
| 11 | T2 | 27 | 9 | 4.50 | 3.80 | +25% | **4.75** | 48 | 14 | 29% |
| 12 | T2 | 35 | 9 | 4.85 | 3.80 | +25% | **4.75** | 48 | 16 | 34% |
| 13 | T2 | 42 | 9 | 5.20 | 3.80 | +25% | **4.75** | 48 | 18 | 38% |
| 14 | T2 | 44 | 9 | 5.55 | 3.80 | +25% | **4.75** | 48 | 20 | 42% |
| 15 | T3 | 60 | 9 | 5.90 | 3.80 | +40% | **5.32** | 53 | 22 | 41% |
| 16 | T3 | 73 | 9 | 6.25 | 3.80 | +40% | **5.32** | 53 | 24 | 45% |
| 17 | T3 | 87 | 10 | 6.60 | 4.15 | +40% | **5.81** | 58 | 26 | 45% |
| 18 | T3 | 95 | 10 | 6.95 | 4.15 | +40% | **5.81** | 58 | 28 | 48% |
| 19 | T4 | 125 | 10 | 7.30 | 4.15 | +50% | **6.23** | 62 | 30 | 48% |
| 20 | T4 | 165 | 10 | 7.65 | 4.15 | +50% | **6.23** | 62 | 33 | 53% |

Tier rows used below: the tier's anchor level Lv 9 / 14 / 18 / 20 (spine 3.41 / 4.75 / 5.81 / 6.23 WP), its first level Lv 1 / 10 / 15 / 19 (1.10 / 4.31 / 5.32 / 6.23), the mean over its levels (2.21 / 4.66 / 5.56 / 6.23), its middle level Lv 5 / 12 / 16 / 20 (2.25 / 4.75 / 5.32 / 6.23): "a tier-N merc".

## 2. Effectiveness: the budget inside the spine, and what the engine offers at each building tier

Engine sources: tier step +5% each (T2-T4); a running output toggle +25% (it draws goods worth 50% of what it adds); relic +1% a score point, cap +15%; gold level +5% (not production, not housing; a Prestige building at most 5 a step); output boost +5% a copy for one good (production).

| by merc level band (IN the spine) | Lv 1-9 | Lv 10-14 | Lv 15-18 | Lv 19-20 |
| --- | --- | --- | --- | --- |
| BUDGET: tier steps | +5% | +10% | +15% | +15% |
| BUDGET: toggles (goods fed) | +5% | +10% | +15% | +20% |
| BUDGET: gold levels or boosts | +0% | +5% | +5% | +10% |
| BUDGET: relic | +0% | +0% | +5% | +5% |
| **BUDGET: total** | **+10%** | **+25%** | **+40%** | **+50%** |

| by building tier | T1 | T2 | T3 | T4 |
| --- | --- | --- | --- | --- |
| BUDGET: expected total | +0% | +15% | +30% | +45% |
| of it the tier steps | +0% | +5% | +10% | +15% |
| left for goods fed, gold levels or boosts, the relic | +0% | +10% | +20% | +30% |

Each building with a worker Job: its ceiling on steps and toggles alone (every toggle bought and fed), and that ceiling less the budget (under 0: it cannot reach the budget without gold levels, boosts or a relic).

| building | group | T2 ceiling (toggles) | T3 | T4 | ceiling less budget T2 / T3 / T4 (points) | other source |
| --- | --- | --- | --- | --- | --- | --- |
| Library | Prestige | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | gold levels (at most 5 a step) |
| Colosseum | Prestige | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | gold levels (at most 5 a step) |
| Salon | Prestige | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | gold levels (at most 5 a step) |
| Armory | Prestige | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | gold levels (at most 5 a step) |
| Museum | Prestige | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | gold levels (at most 5 a step) |
| Garden | Prestige | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | gold levels (at most 5 a step) |
| Zoo | Prestige | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | gold levels (at most 5 a step) |
| Guild Hall | Prestige | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | gold levels (at most 5 a step) |
| Farm | Gatherers | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | boosts |
| Pasture | Gatherers | +30% (1) | +35% (1) | +90% (3) | +15 / +5 / +45 | boosts |
| Hunter's Lodge | Gatherers | +30% (1) | +85% (3) | +90% (3) | +15 / +55 / +45 | boosts |
| Work Yard | Gatherers | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | boosts |
| Mine | Gatherers | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | boosts |
| Workshop | Workshops | +5% (0) | +60% (2) | +90% (3) | -10 / +30 / +45 | boosts |
| Tailor | Workshops | +5% (0) | +60% (2) | +90% (3) | -10 / +30 / +45 | boosts |
| Smithy | Workshops | +5% (0) | +35% (1) | +90% (3) | -10 / +5 / +45 | boosts |
| Alchemy Lab | Workshops | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | boosts |
| Kitchen | Workshops | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | boosts |
| Shrine | Workshops | +5% (0) | +10% (0) | +15% (0) | -10 / -20 / -30 | boosts |
| Laboratory | Workshops | +5% (0) | +10% (0) | +15% (0) | -10 / -20 / -30 | boosts |
| Bathhouse | Morale | +5% (0) | +10% (0) | +15% (0) | -10 / -20 / -30 | gold levels |
| Mess Hall | Morale | +5% (0) | +10% (0) | +15% (0) | -10 / -20 / -30 | gold levels |
| Tavern | Morale | +5% (0) | +10% (0) | +15% (0) | -10 / -20 / -30 | gold levels |
| Laundry | Morale | +5% (0) | +10% (0) | +15% (0) | -10 / -20 / -30 | gold levels |
| Infirmary | Morale | +5% (0) | +10% (0) | +15% (0) | -10 / -20 / -30 | gold levels |
| Common Room | Morale | +5% (0) | +10% (0) | +15% (0) | -10 / -20 / -30 | gold levels |
| Torture Chamber | Captives | +5% (0) | +10% (0) | +15% (0) | -10 / -20 / -30 | gold levels |
| Inn | Quest and other | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | gold levels |
| Training Ground | Quest and other | +5% (0) | +60% (2) | +90% (3) | -10 / +30 / +45 | gold levels |
| Training Pit | Quest and other | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | gold levels |
| Market | Quest and other | +30% (1) | +60% (2) | +90% (3) | +15 / +30 / +45 | gold levels |
| Contracts Office | Quest and other | +5% (0) | +10% (0) | +15% (0) | -10 / -20 / -30 | gold levels |
| Forge | Quest and other | +5% (0) | +10% (0) | +15% (0) | -10 / -20 / -30 | gold levels |

| group (mean ceiling of its buildings) | T2 | T3 | T4 |
| --- | --- | --- | --- |
| Prestige | +30% | +60% | +90% |
| Gatherers | +30% | +60% | +90% |
| Workshops | +12% | +42% | +69% |
| Morale | +5% | +10% | +15% |
| Captives | +5% | +10% | +15% |
| Quest and other | +18% | +43% | +65% |
| BUDGET | +15% | +30% | +45% |

## 3. Consumption: X per tier (D-0921 point 1) as a share of the spine

| tier | X: one item alone in its need, merc (WP a week) | share of a tier-N merc's spine (its middle level) | X thrall (a dread item alone) | every need to this tier, a merc (WP a week) | Morale points it gives | Morale the anchor level needs | share of the anchor level's spine | both dreads to this tier, a thrall (WP) | share of the same spine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| T1 | 0.150 | 6.7% | 0.300 | 0.75 | 6 | 5 | 22% | 0.60 | 18% |
| T2 | 0.225 | 4.7% | 0.450 | 1.26 | 40 | 44 | 26% | 0.78 | 16% |
| T3 | 0.525 | 9.9% | 1.050 | 2.09 | 91 | 95 | 36% | 1.35 | 23% |
| T4 | 1.050 | 16.9% | 2.100 | 3.49 | 163 | 165 | 56% | 2.26 | 36% |

A Morale point's weekly goods (the step from the tier below, WP a point): 0.1250 / 0.0149 / 0.0163 / 0.0194.
Upkeep by level (a merc at Lv L with every need served to its tier, goods + wage, as a share of its spine):

| Lv | basket (WP) | wage (WP) | together | share of spine | left of the spine (WP) |
| --- | --- | --- | --- | --- | --- |
| 1 | 0.75 | 0.20 | 0.95 | 86% | 0.15 |
| 5 | 0.75 | 0.60 | 1.35 | 60% | 0.90 |
| 9 | 0.75 | 1.10 | 1.85 | 54% | 1.56 |
| 10 | 1.26 | 1.30 | 2.56 | 59% | 1.76 |
| 12 | 1.26 | 1.60 | 2.86 | 60% | 1.89 |
| 14 | 1.26 | 2.00 | 3.26 | 69% | 1.49 |
| 15 | 2.09 | 2.20 | 4.29 | 81% | 1.03 |
| 18 | 2.09 | 2.80 | 4.89 | 84% | 0.92 |
| 19 | 3.49 | 3.00 | 6.49 | 104% | -0.26 |
| 20 | 3.49 | 3.30 | 6.79 | 109% | -0.56 |

## 4. Quests: pay a goer-week against the spine (principle 8)

Engine: budget (WP) = size x difficulty (easy 2.5, medium 4.5, hard 7.5, nightmare 11) x W(min(quest level, 15)) x (1 + 0.05 x (level - 1)) x (1 + 0.4 x (star - 1)). A card's level is the world level easy -1, medium +0, hard +1, nightmare +1. The multiple below is the 1★ budget a goer (squad of 3) ÷ the spine of a merc at the WORLD level.

| world Lv | spine | easy: WP a goer | x spine | medium | x spine | hard | x spine | nightmare | x spine | level term alone | W cap alone |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 1.10 | 2.5 | 2.3 | 4.5 | 4.1 | 10.6 | 9.7 | 15.6 | 14.2 | 1.00 | 1.00 |
| 3 | 1.49 | 3.5 | 2.4 | 8.4 | 5.7 | 17.7 | 11.9 | 25.9 | 17.5 | 1.10 | 1.00 |
| 5 | 2.25 | 5.9 | 2.6 | 13.0 | 5.8 | 25.8 | 11.4 | 37.8 | 16.8 | 1.20 | 1.00 |
| 7 | 2.64 | 8.6 | 3.3 | 18.1 | 6.9 | 34.9 | 13.2 | 51.2 | 19.4 | 1.30 | 1.00 |
| 9 | 3.41 | 11.6 | 3.4 | 23.9 | 7.0 | 45.1 | 13.2 | 66.2 | 19.4 | 1.40 | 1.00 |
| 10 | 4.31 | 13.3 | 3.1 | 27.1 | 6.3 | 50.6 | 11.7 | 74.3 | 17.2 | 1.45 | 1.00 |
| 12 | 4.75 | 16.9 | 3.6 | 33.8 | 7.1 | 62.4 | 13.1 | 91.5 | 19.3 | 1.55 | 1.00 |
| 14 | 4.75 | 20.8 | 4.4 | 41.2 | 8.7 | 75.2 | 15.8 | 110.3 | 23.2 | 1.65 | 1.00 |
| 15 | 5.32 | 22.9 | 4.3 | 45.1 | 8.5 | 77.4 | 14.6 | 113.6 | 21.3 | 1.70 | 1.00 |
| 16 | 5.32 | 25.1 | 4.7 | 46.5 | 8.7 | 79.7 | 15.0 | 116.8 | 22.0 | 1.75 | 0.94 |
| 18 | 5.81 | 26.5 | 4.6 | 49.1 | 8.5 | 84.1 | 14.5 | 123.3 | 21.2 | 1.85 | 0.85 |
| 20 | 6.23 | 28.0 | 4.5 | 51.8 | 8.3 | 88.5 | 14.2 | 129.8 | 20.9 | 1.95 | 0.77 |

Per goer at 1★, in gold (the card's own level; balance.md "Quests"):

| Quest level | 1 | 3 | 5 | 7 | 9 | 12 | 14 | 16 | 18 | 20 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| easy | 25 | 47 | 72 | 101 | 133 | 188 | 229 | 258 | 273 | 288 |
| medium | 45 | 84 | 130 | 181 | 239 | 338 | 412 | 465 | 491 | 518 |
| hard | 75 | 140 | 216 | 302 | 399 | 564 | 687 | 774 | 819 | 863 |
| nightmare | 110 | 206 | 317 | 443 | 585 | 827 | 1007 | 1136 | 1201 | 1266 |

The squad's pay a week against the company's wages (paper: a squad of 3 on the medium card at the world level, 1★; the company at the manpower limit of the rungs a company holds by then is not known on paper, so wages are for 10 / 15 / 20 / 24 mercs at that level):

| world Lv | medium quest, squad of 3 (gold) | wages of 10 mercs at that Lv | 15 | 20 | 24 | wages of 15 ÷ the medium quest |
| --- | --- | --- | --- | --- | --- | --- |
| 5 | 389 | 60 | 90 | 120 | 144 | 23% |
| 9 | 718 | 110 | 165 | 220 | 264 | 23% |
| 10 | 812 | 130 | 195 | 260 | 312 | 24% |
| 12 | 1015 | 160 | 240 | 320 | 384 | 24% |
| 14 | 1236 | 200 | 300 | 400 | 480 | 24% |
| 15 | 1354 | 220 | 330 | 440 | 528 | 24% |
| 18 | 1474 | 280 | 420 | 560 | 672 | 28% |
| 20 | 1553 | 330 | 495 | 660 | 792 | 32% |

## 5. Prices: goods in merc-weeks (mw) of a tier-N merc's spine, gold in medium quests of a squad of 3 at that level (Prestige apart: it is held, not spent)

| price | T1 | T2 | T3 | T4 |
| --- | --- | --- | --- | --- |
| Build | 2.0 WP + 25 g = 0.9 mw + 0.06 quests (all at the peg: 2.0 mw) | 3.0 WP + 120 g = 0.6 mw + 0.12 quests (all at the peg: 3.2 mw) | 12.0 WP + 400 g = 2.3 mw + 0.29 quests (all at the peg: 9.8 mw) | 36.0 WP + 1200 g = 5.8 mw + 0.77 quests (all at the peg: 25.1 mw) |
| tier step (to this tier) | - | 3.0 WP + 150 g = 0.6 mw + 0.15 quests (all at the peg: 3.8 mw) + ◆3 | 15.0 WP + 500 g = 2.8 mw + 0.36 quests (all at the peg: 12.2 mw) + ◆6 | 48.0 WP + 1600 g = 7.7 mw + 1.03 quests (all at the peg: 33.4 mw) + ◆10 |
| other node (yield, toggle, special) | 1.0 WP + 15 g = 0.4 mw + 0.04 quests (all at the peg: 1.1 mw) + ◆1 | 1.5 WP + 60 g = 0.3 mw + 0.06 quests (all at the peg: 1.6 mw) + ◆2 | 6.0 WP + 200 g = 1.1 mw + 0.14 quests (all at the peg: 4.9 mw) + ◆4 | 18.0 WP + 600 g = 2.9 mw + 0.39 quests (all at the peg: 12.5 mw) + ◆6 |
| worker slot, room or cell (first copy) | 1.0 WP + 10 g = 0.4 mw + 0.03 quests (all at the peg: 0.9 mw) | 1.0 WP + 40 g = 0.2 mw + 0.04 quests (all at the peg: 1.1 mw) | 4.0 WP + 120 g = 0.8 mw + 0.09 quests (all at the peg: 3.0 mw) | 9.0 WP + 300 g = 1.4 mw + 0.19 quests (all at the peg: 6.3 mw) |
| first bought tile | 0.0 WP + 25 g = 0.0 mw + 0.06 quests (all at the peg: 1.1 mw) | 0.0 WP + 80 g = 0.0 mw + 0.08 quests (all at the peg: 1.7 mw) | 0.0 WP + 200 g = 0.0 mw + 0.14 quests (all at the peg: 3.8 mw) | 0.0 WP + 400 g = 0.0 mw + 0.26 quests (all at the peg: 6.4 mw) |
| tile 5 (x1.2 a tile) | 0.0 WP + 52 g = 0.0 mw + 0.13 quests (all at the peg: 2.3 mw) | 0.0 WP + 166 g = 0.0 mw + 0.16 quests (all at the peg: 3.5 mw) | 0.0 WP + 415 g = 0.0 mw + 0.30 quests (all at the peg: 7.8 mw) | 0.0 WP + 829 g = 0.0 mw + 0.53 quests (all at the peg: 13.3 mw) |
| slot copy 3 (x1.8 a copy) | 3.2 WP + 32 g = 1.4 mw + 0.08 quests (all at the peg: 2.9 mw) | 3.2 WP + 130 g = 0.7 mw + 0.13 quests (all at the peg: 3.4 mw) | 13.0 WP + 389 g = 2.4 mw + 0.28 quests (all at the peg: 9.7 mw) | 29.2 WP + 972 g = 4.7 mw + 0.63 quests (all at the peg: 20.3 mw) |
| a tier-N merc's spine; a medium quest for a squad of 3 there | 2.25 WP; 389 g | 4.75 WP; 1015 g | 5.32 WP; 1394 g | 6.23 WP; 1553 g |

## 6. Ways to buy more output: weeks to pay back (the extra WP a week each adds for a worker on the tier's spine)

| purchase | adds | T1 | T2 | T3 | T4 |
| --- | --- | --- | --- | --- | --- |
| a tile (first bought), if a worker's work has no tile | 1 WP of work a week x E | 2.3 wk | 6.4 wk | 14.3 wk | 26.7 wk |
| an output toggle (node price; one worker; net of its input) | +25% of the work, half back as input | - | 16 wk | 55 wk | 150 wk |
| the same with 3 workers |  | - | 5 wk | 18 wk | 50 wk |
| a tier step alone (one worker) | +5% | - | 95 wk | 342 wk | 1002 wk |
| gold level 1 (one worker) | +5% | 117 wk | 63 wk | 63 wk | 58 wk |
| gold level 6 (one worker) | +5% | 235 wk | 127 wk | 127 wk | 116 wk |
| output boost 1 (one worker, all on that good) | +5% + ◆5 | 390 wk | 211 wk | 211 wk | 193 wk |
| a worker slot (first copy) + the merc in it | a whole spine | 0.9 wk | 1.1 wk | 3.0 wk | 6.3 wk |

## 7. Gold: wages, the Forge, the Market, healing, loans, contracts

| what | engine | in spine terms |
| --- | --- | --- |
| the Market, goods | 2 x value | a WP of goods costs 2 WP of gold: a merc-week of hard quest pay at the world level buys 5.7 / 5.9 / 7.3 / 7.1 merc-weeks of home goods at Lv 5 / 10 / 15 / 20 |
| Supply buyer | 1.5 x value (at most 1.9) | a merc-week of home goods sold pays 1.5 spines of gold |
| Merc loan | W(level) x 10 x 1.5 | 1.60 / 1.44 / 1.66 / 1.84 spines at Lv 5 / 10 / 15 / 20 (medium quest: see section 4) |
| healing fee, an injury | 15 + 8 x Lv gold | 2.44 / 2.20 / 2.54 / 2.81 merc-weeks at Lv 5 / 10 / 15 / 20 |
| forge cost (1★ / 3★ / 5★ Material at its level) | 30 x (1 + 0.15(L - 1)) x 1.3^(★ - 1) | Lv 5 1★ 48 g = 2.1 mw · Lv 10 3★ 119 g = 2.8 mw · Lv 15 3★ 157 g = 3.0 mw · Lv 20 5★ 330 g = 5.3 mw |
| Unknown value R(1★ / 3★, L) | 20 x 1.6^(half stars) x (1 + 0.15(L - 1)) | Lv 5: 1.4 / 9.3 mw · Lv 10: 1.1 / 7.1 mw · Lv 15: 1.2 / 7.6 mw · Lv 20: 1.2 / 8.1 mw |
| decay a week | gold 2.00%, goods 0.50%, perishable 3.00% | a stock settles at surplus ÷ rate |

## 8. Prestige: held, not spent

Engine: a Prestige building holds 31 x its work. A Prestige hand on the spine holds 70 at Lv 5, 147 at Lv 12, 165 at Lv 16, 193 at Lv 20 (anchor levels: 106 / 147 / 180 / 193).

| cost | Prestige held | share of what one Prestige hand holds, a tier-1 / 2 / 3 / 4 merc |
| --- | --- | --- |
| tier step to T2 / T3 / T4 | 3 / 6 / 10 | 2% / 4% / 5% (at its own tier) |
| other node T1 / T2 / T3 / T4 | 1 / 2 / 4 / 6 | 1% / 1% / 2% / 3% (at its own tier) |
| Morale research, first / sixth | 5 / 10 | 7% / 3% / 3% / 3% |
| Prestige research, first / seventh | 5 / 35 | 50% / 24% / 21% / 18% (the seventh) |

The ladder: rung k at 33 + 11k + 0.5k² (+16 from rung 1). In Prestige hands on the spine:

| rung | held | hands at Lv 5 | at Lv 10 | at Lv 15 | at Lv 20 | manpower limit then |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 33 | 0.5 | 0.2 | 0.2 | 0.2 | 8.4 |
| 5 | 117 | 1.7 | 0.9 | 0.7 | 0.6 | 10.4 |
| 10 | 209 | 3.0 | 1.6 | 1.3 | 1.1 | 12.4 |
| 20 | 469 | 6.7 | 3.5 | 2.8 | 2.4 | 16.4 |
| 30 | 829 | 11.9 | 6.2 | 5.0 | 4.3 | 20.4 |
| 40 | 1289 | 18.4 | 9.6 | 7.8 | 6.7 | 24.4 |
| 50 | 1849 | 26.5 | 13.8 | 11.2 | 9.6 | 28.4 |
| 60 | 2509 | 35.9 | 18.8 | 15.2 | 13.0 | 32.4 |
