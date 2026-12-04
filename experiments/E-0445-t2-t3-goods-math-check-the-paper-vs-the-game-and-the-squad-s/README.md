---
id: E-0445
title: T2/T3 goods math check: the paper vs the game, and the squad's goods at the Market markup
date: 2026-12-04
status: done
type: research
question: Is the T2/T3 goods math right, and does the game charge what the paper says?
verdict: The paper adds up and the game carries its numbers, but from T2 the table has no goods slack and never prices buying the squad's goods back at the Market (×2 at T2, ×3 at T3), which costs about 80% of a T2 week's progress gold and about 130% of a T3 week's.
decisions: []
commit: 9eb88ec1f
---

## Question

The designer (2026-12-04, D-1103 log): "can you check the math for T2/T3? is it correct? because im really struggling to keep up with goods demands. just making sure is all." And: "(im not complaining btw, its fine for hard difficulty to be this crazy, just want to make sure the nubmers are correct is all)". This is paper only: no bench and no played run (balance.md section 1).

## Setup

- `node tools/balance-table.mjs --check` lists the paper's indicators.
- `node tools/balance-apply.mjs --dry-run` compares the game's params.ts with the derivation.
- `markup.mjs` in this folder reads the derivation's rows and prices the squad's week of goods at the Market's goods markup (`GOODS_MARKUP` 1.5 / 2 / 3 / 4 by tier), set against the row's progress.

## Result

1. **The paper adds up.** The only indicators are R38 (thrall dread at Lv 5-6), R87 (the ladder's reward rows) and the apply drift. Production equals consumption on every row.
2. **The game carries the paper's goods numbers.** The dry run differs in 9 keys: start.gold, start.stock, base.cost.half (rounding), morale.traitMorale (the same values), the ladder's rungs and boxes, roster.levelWeeks (21.11 vs 21.22), quest.unknownKinds and quest.worldPerRung (rounding). None of them is a goods draw or a recipe; `data/balance.json` (111 goods) is already right. A Morale item draws `morale.levelWp` 0.379 / 1.239 / 2.664 / 5.513 WP a week at spending level 1-4. That is pegged to a merc's WP at each tier's middle level (×3.27 / ×7.03 / ×14.5 against Lv 3), so it is the same share of a merc's week at every tier's middle.
3. **There is no slack from T2 on.** The surplus share is 25% at Lv 6 and 0% from Lv 7. Morale takes 74% of company WP at Lv 7-11 and 64-71% at T3; Prestige takes the rest. A merc's own Morale goods jump from 49% to 74% of its WP between Lv 6 and Lv 7 (T2 spending levels). Any worker below the row therefore shows as a shortage: a Job skill under the merc's level (2.5★ needed at Lv 11), Effectiveness under target, a toggle or tier step not bought, an idle or moving worker.
4. **The squad's goods at the markup are not in the table.** By R1 and D-1103 point 614, the squad's week counts as goods production; in play the squad brings gold, and the player buys its share of goods at the Market. The table pays that share 1:1 out of the quest's 1x part and never prices the markup:

| Lv | Tier | Squad's goods a week (WP, 3 x merc WP) | Markup | Extra gold a week (WP) | Progress a week (WP) | Extra / progress |
|---|---|---|---|---|---|---|
| 7 | T2 | 14.2 | 2 | 14.2 | 17.9 | 79% |
| 9 | T2 | 20.1 | 2 | 20.1 | 24.2 | 83% |
| 11 | T2 | 27.0 | 2 | 27.0 | 32.4 | 83% |
| 12 | T3 | 32.0 | 3 | 64.0 | 51.3 | 125% |
| 14 | T3 | 43.2 | 3 | 86.4 | 65.5 | 132% |
| 16 | T3 | 56.1 | 3 | 112.2 | 84.2 | 133% |
| 17 | T4 | 66.4 | 4 | 199.3 | 181.3 | 110% |

A T2 player who quests every week and buys the missing goods spends about 80% of the week's progress gold on the markup. At T3 the markup costs more than the whole week's progress. This holds only if the goods bought are the item's own tier; lower-tier goods at a lower markup would cost less, and no rule says which the player buys.

## Verdict

The numbers are right by the rules as written: the paper is consistent, and the game charges what it says. Two things make T2/T3 tight, both by design: no goods slack from Lv 7, and the squad's goods bought back at the tier's markup, a cost the table leaves out by D-1103 point 614. That second one is large enough that, on paper, questing every week and buying the goods at the Market makes no progress at T3. Whether that is right is the designer's call; it went to balance.md section 6 as question 42.

**The designer's answer (2026-12-04):** "ok i think its fine. difficlty settings should fix that i think." Kept as the Hard game's squeeze; the lower settings (FT-036, point 906: each step lowers the Morale cost) ease it. Question 42 is settled.
