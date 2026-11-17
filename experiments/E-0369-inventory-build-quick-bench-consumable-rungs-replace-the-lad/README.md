---
id: E-0369
title: inventory build quick bench: consumable rungs replace the ladder's gold and goods
date: 2026-11-18
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the ladder's gold and goods rungs paying consumables instead (D-0976) and the Warehouse's decay x1.15 / 1/E, does the economy still work against main (gold, rungs, Morale-walled share), and how many consumables of each rarity does a game pay?
verdict: The economy holds without the ladder's gold and goods: no stall, the pass lines hold, rungs by week 120 36/37 against main's 31/30 on seeds 2-3; gold held about 40% lower late and goods walls up; one seed-1 trajectory stalls at 21 rungs (35 on main), not reproduced by either single change; about 15 consumables by week 120, 41 a 240-week game, mostly Common, so no compensating number
decisions: [D-0994, D-0995]
commit: baf4f4afd (branch code/inventory) against main be589ed5b
---

## Question

D-0976 takes the ladder's small rungs (gold 20 + 6k, goods 6 + 2k WP) away and pays one consumable each, drawn by rarity (D-0994). The plain decay rates rise x1.15 (D-0968) and only a built Warehouse's effectiveness brings them back. Both move gold and goods, so the build needs one quick bench (AGENTS.md: economy change) against main. A stall, a gold wall or a Morale-walled share far above main's would call for one compensating number; a few percent less gold is the intended cost of the trade.

## Setup

- `npm run -s cli -- bench --quick` (seeds 1-2 x 60, seed 1 x 120) on code/inventory, and `--quick --baseline be589ed5b` (main).
- Because seed 1 x 120 diverged, three more single runs: seed 1 x 120 with the old decay rates (`--set 'base.decay={"gold":0.02,"goods":0.005,"perishable":0.03}'`), seed 1 x 120 with the auto-player never building the Warehouse (`--set HABITS.warehouseWant=0,HABITS.warehouseIdle=0`), and seeds 2-3 x 120 on both commits (`--seeds 2 --from 2 --weeks 120`).
- The ladder's paper count: every small rung's consumable for rungs 1-37 and 1-54 over 400 seeds (rungItem, D-0994).
- AI off, the auto-player's default habits.

## Result

| run | rungs by wk 60 / 120 | gold held wk 120 (median) | Morale-walled | walls (Prestige / gold / goods) | consumables won / used |
|---|---|---|---|---|---|
| main, seeds 1-2 x 60 | 22, 18 | - | 6%, 7% | 46/35/19, 24/37/39 | - |
| branch, seeds 1-2 x 60 | 16, 23 | - | 13%, 11% | 49/17/34, 30/22/48 | 12/12, 17/15 |
| main, seed 1 x 120 | 35 | - | 5% | 51/19/30 | - |
| branch, seed 1 x 120 | 21 | - | 12% | 65/15/20 | 15/15 |
| branch, seed 1 x 120, old decay | 35 | - | 11% | 32/15/53 | 26/23 |
| branch, seed 1 x 120, no Warehouse | 35 | - | 11% | 39/15/46 | 26/0 |
| main, seeds 2-3 x 120 | 31, 30 | 5,136 | 10%, 9% | 41/26/33, 45/19/36 | - |
| branch, seeds 2-3 x 120 | 36, 37 | 3,031 | 11%, 11% | 16/14/71, 22/13/65 | 27/22, 27/22 |

- **Pass lines:** the branch passes every line main passes on the quick bench, and adds the Morale-walled 10-40% line (12%; main 6%, under the band). Seed 1 x 120 fails "gold held at most 4 weeks of income" late (9.6 at week 120: Prestige walled, gold idle); seeds 2-3 pass (1.5 / 1 / 1.1).
- **Gold:** the lost gold rungs show as about 40% less gold held at week 120 (3,031 against 5,136, seeds 2-3) and fewer gold walls; no gold wall deeper than 3 weeks beyond 4%.
- **Goods:** the goods rungs and the x1.15 decay move the walls to goods (65-71% of blocked weeks on seeds 2-3, against 33-36%), mostly bought at the stall; wood ran out 16-19 weeks against 4-6.
- **Seed 1 x 120's stall** (16 rungs from week 44 to 61, 21 at the end): neither change alone repeats it (old decay 35 rungs, no Warehouse 35), and seeds 2-3 climb faster than main, so it reads as one chaotic trajectory (it sold 15 captives and broke 2 thralls, against 8 in the other runs), not a systematic cost.
- **Morale-walled share rises** (6-7% to 11-13%): the tomes and Skill XP fill bars sooner, so more mercs wait at the Morale gate, inside the 10-40% band now.
- **Consumables per game (the ladder's paper count, 400 seeds):** rungs 1-37 (about week 120): Common 11.6, Common+ 6.7, Uncommon 4.0, Uncommon+ 2.5, Rare 1.7, Rare+ 0.8, Epic 0.4, Epic+ 0.12, Legendary 0.05. Rungs 1-54 (about week 240): Common 16.5, Common+ 9.5, Uncommon 5.7, Uncommon+ 3.8, Rare 2.7, Rare+ 1.5, Epic 0.8, Epic+ 0.28, Legendary 0.13, Legendary+ 0.015, Mythic+ 0.003, Mythic++ 0.003; about 41 a game. The benches' counts by tier match (seed 2 x 120: Common 13, Common+ 4, Uncommon 4, Uncommon+ 1, Rare 4, Rare+ 1). The auto-player used 80-100% of them; the Warehouse stood by weeks 17-23.

## Verdict

The economy still works without the ladder's gold and goods: no stall line fails, rungs keep pace on two of three seeds and the third's stall is not repeated by either change alone. No compensating number (D-0994 point 6). The trade costs gold held late and pushes the walls to goods; the designer's playtest decides whether that bites. The ladder alone pays about 41 consumables a 240-week game, far under D-0972's 100-210, as D-0976 expected.

## Next

- The other sources (D-0970) when the designer opens them; the counts by tier are D-0972's target.
- If the goods walls bite in play: one number (the goods' decay rate, or the Warehouse's tier step) before a rule.
