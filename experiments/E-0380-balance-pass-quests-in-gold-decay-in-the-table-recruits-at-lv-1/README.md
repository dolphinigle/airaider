---
id: E-0380
title: Balance pass on paper - quests paid in gold with varied rewards, decay in the table, recruits at Lv 1, the recruit price from the Inn's work
date: 2026-11-20
status: done
type: sim
question: With the quest's 1x part paid in gold (bought at the stall at the markup), decay a share of every row, the recruit price from the Inn's work and recruits at Lv 1, does the key table still derive and sum on paper, every number traced to a row?
verdict: Derived and applied on paper (no auto-player tuning). Quests pay their whole value (half gold, half drop slots), the uncovered goods part of a purchase is bought at the stall, decay is a share of every row, recruits and captives are worth the Inn's work. Morale per merc fell more than "a bit" (the quest's goods are gone, not the decay); four tests are skipped as open items
decisions: [D-1087]
commit:
---

## Question

The designer, verbatim (2026-11-20, before bed):
- "then fix quests to be varied in reward, some gives only gold, some divide gold and other rewards like materials. most should at least half of its reward as gold, intention is player buy the missing goods in market instead of being converted directly from quest rewards"
- "game balance is in an okay spot i think, just need to add DECAY to the table i think (and hence lower then consumption a bit). -- because you convert MOST of the reward to materials, i have like 40 woods but starving in gold, and thats bad."
- "also make sure you DERIVE recruit price -- it should be calculated from inn WP."
- "i never use market now because the markup is too high, and that quests give too little gold and too much goods."
- "ok so you really want to add DECAY to the table and rebalance. pls compute AVERAGE decay, including appropriate warehouse upgrades there. average the perishable/non perishables."
- "(1) decay is PERCENTAGE right? just put the asme percentage as decay in table. for example, 2% is your number? then for the table just put 2% as decayed. so say morale was 50% and prestige was 50%, then turn to 49% morale 49% prestige 2% decay. -- quest reward: i think you need to have several kinds instead. for materials, do NOT make a generic "box contianing all" material like you have right now. be specific, for example, i can give a quest that deals 80 gold and 10 wood, instea dof 80 gold and "20 gold worth of materials". i think quest card should be dealt like this. first, reserve 50% for gold. then, other 50% you should vary, e.g., 40% material, 30% recruit ticket, etc, and "make 100%" using gold. I ALREADY SAID MULTIPLE TIMES AUTO PLAYER IS NOT HOW YOU BALANCE THE GAME. you balance the game by pen and paper."
- "so the key concept is: quest ALRADEY have multiplie right? for example, quest has a 1.75x multiplier as the "extra oomph"? this should more than cover the 1.5x markup yes??? so no, this 59% from quest is a MISTAKE."
- "the other 50% can also be pure gold", "just vary the rewards", "player then can choose between the 4 offered quests dpending on what reward they are after.", "this also builds to the "quest reward lean" thats unlocked at T2 right?", "where one can lean towards captive, wood, recruit, etc?"
- "fix recruits so that all recruits always start at level 1 -- making training building more valuable."
- "ok im going to bed. pls fix then balance it properly so ican playtest agn."
- Earlier the same day (the Training Ground): "training ground should be the main way to "level up" new mercs too.", "it should raise the trainee level to the average of the trainee and trainer, minimum 1 level. for example, trainee level 1, trainer level 10, then average is 5.5, so it levels to 6 (dont use base level, use effective level)".

## Plan (the method: balance.md section 0; NO auto-player or text-UI runs; at most one confirming run at the end)

1. Engine (builders): the card's reward = 50% gold + the other 50% in drop slots, each dealt a kind (a named build material in whole units at its value, an Unknown ticket, or gold), leaned by the War Room's reward targeting; recruits always Lv 1; the Training Ground's level lesson (trainee -> ceil of the mean of the two effective levels, at least +1, never above the trainer, one jump a week; Claude's defaults, flagged); a recruit's (and captive's) worth = the Inn work that makes its star on average x WP_TO_GOLD.
2. Paper (Claude): the quest's 1x part paid in gold, the squad's share of goods bought at the stall at GOODS_MARKUP (its overhead out of progress); D-1049's goods share and D-0305's goods-drop discount gone; decay a share of each row = the mean of the goods and perishable rates / the Warehouse's Effectiveness on the table; the drop-slot kind weights derived (Unknowns: D-1056's need; materials: the purchases' goods part; the rest gold); the recruit worth from the Inn rows.
3. Trace list, fresh audit, key rows 1 / 6 / 11 / 16 / 21 with Morale + Prestige + Decay = 100%, apply, golden, tests.

## Setup

Paper: tools/balance (derive.mjs quest(), keyRow, the opening, the slot kinds, the Unknown worth); `node tools/balance-table.mjs --check`; a fresh zero-context audit of the first draft (it found a double count, an unconverged Unknown fit, quest goods still in the T1 opening, a silenced wage check; all fixed). Engine by two builders (the card's slots; recruits at Lv 1, the Level lesson, the Inn worth). No auto-player or text-UI run was used to tune anything.

## Result

**The pay model, compared on paper (Lv 3 / 11 / 16 surplus, WP a week):**
- old (1x paid in goods): 3.3 / 14.3 / 77.
- the squad's goods bought at the stall at the markup: 1.3 / -1.7 / -13 (the markup outruns the quest's multiplier x odds from T2: 1.70 vs 1.8, 1.80 vs 2.1).
- **chosen, the designer's words: all gold, the stall the player's exchange**: 7.4 / 32.3 / 143, then less the stall's overhead on the purchases' goods part the card's material slots do not cover.

**Key rows (applied):**

| Lv | Company WP | Morale | Prestige | Decay | Surplus (T1) | Morale a merc | Progress | Price (WP) |
|---|---|---|---|---|---|---|---|---|
| 1 | 3 | 79.5% | 0% | 2% | 18.5% | 0.6 | 1.61 | 0.81 |
| 6 | 23.1 | 34.4% | 33.3% | 2% | 30.2% | 0.99 | 19.2 | 9.6 |
| 11 | 141 | 68.6% | 29.8% | 1.6% | 0% | 5.37 | 45.0 | 30.0 |
| 16 | 419 | 63.3% | 35.3% | 1.4% | 0% | 9.82 | 170 | 170 |
| 21 | 1055 | 54.3% | 44.6% | 1.1% | 0% | 16.9 | 384 | 768 |

- **Card drop slots by tier** (material / Unknown / gold): T1 40 / 5 / 55%, T2 40 / 24 / 36%, T3 40 / 16 / 44%, T4 40 / 16 / 44% (materials at the designer's 40% everywhere: uncapped they would be 70-94%). A card pays 68-77% gold.
- **Decay:** (0.575% + 3.45%) / 2 = 2.0% over the Warehouse's E (none in T1; T2-T4 the Arsenal's formula plus the Guild Vaults) = 2.0 / 1.6 / 1.4 / 1.1% at Lv 6 / 11 / 16 / 21, taken from the Morale goods (Prestige is its staff's work in the engine, it does not decay).
- **The Inn's worth:** 1★ 1 work (10g), 1.5★ 2.19 (22g), 2★ 4.74 (47g), 2.5★ 9.95 (100g), 3★ 19.95 (200g); a captive's floor reads it too (a 1★ captive about 15g, was about 170g).
- **Opening:** starting gold 125, starting stock 3.87 vegetables / 1.54 water / 4.27 wood; gold at the T1 peak 463.
- Morale a merc fell 20-35% from T2 on against main (6.69 -> 5.37 at Lv 11): the quest's goods no longer feed Morale; the thresholds and item sizes derive down with it (Blessed's Morale 2.25 -> about 1).

## Verdict

Derived end to end and applied; `--check` clean; 1002 tests pass. Open for the designer: (1) the size of the Morale drop (the quest's goods gone, not the decay); (2) the material slots' 40% is the designer's example; (3) decay taken from Morale only; (4) a Material ticket is worth more than a T2 card's slot (its excess is paid in kind on top, a rare find); (5) captives now cheap. Open for Claude: four skipped tests (the auto-player under the new economy: a company to week 30, the Farm after the Mess Hall, seed 3's wood in week 4; and the T2 board's Material share of Unknowns, ~0.33 off its weight).

## Next

The designer's playtest of a NEW GAME on this build.
