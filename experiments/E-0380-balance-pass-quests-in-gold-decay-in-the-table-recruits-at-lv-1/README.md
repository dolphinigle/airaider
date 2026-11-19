---
id: E-0380
title: Balance pass on paper - quests paid in gold with varied rewards, decay in the table, recruits at Lv 1, the recruit price from the Inn's work
date: 2026-11-20
status: running
type: sim
question: With the quest's 1x part paid in gold (bought at the stall at the markup), decay a share of every row, the recruit price from the Inn's work and recruits at Lv 1, does the key table still derive and sum on paper, every number traced to a row?
verdict:
decisions: []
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

## Result

## Verdict

## Next
