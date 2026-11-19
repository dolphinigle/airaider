---
id: D-1053
title: "Derivation round 5: X1 over the needs drawn at Lv 3, the surplus named (the purchases' goods part, plus stock carried in T1), the opening by a per-good ledger, the rungs give each level its row's manpower"
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-1045, D-1048, D-1049, D-1050]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

This is the re-derivation after the 0.5 increment (D-1051) and the designer's rulings on the T1 item (D-1052). The designer caught a T1 surplus that the walkthrough never ate, verbatim: "you need to fix the table -- why is there a SURPLUS there? i thought it was LEFTOVER from the previous ones? pls recompute with this. the idea is 1-6 starts with just food, water, wood. then add herbs. then add linen (the order of herb/linen doesnt matter)" and "there can still be surplus but it has to be recomputed after the 0.5 change".

Reproduced on paper:
- **The T1 item.** X1 divided the Lv 3 row's Morale goods by all 5 basic needs while only 4 are drawn there (linen comes at Lv 5), so T1 items were sized for needs that were not yet on.
- **A hidden slice past T1.** The producers paid the purchases' goods part (D-1048 point 5) out of the Morale column, so the home cover was 66% at Lv 7.
- **Manpower.** The rungs' linear manpower gave 3 / 4 / 5 / 6 / 7 mercs at Lv 2-6 against the rows' 4 / 5 / 6 / 7 / 8. T1's Prestige rises only when the Scribe levels, so a rung placed on a linear Prestige curve waits for the next level. This is round 3's run of 4 mercs against the walkthrough's 6.

## Decision

Each item is a formula (`node tools/balance-table.mjs --trace`):

1. **X1** = the Lv 3 row's Morale goods a merc ÷ the basic needs drawn there on the walkthrough (4) = 1.64 ÷ 4 = 0.41 WP. X_t = X1 × P(mid_t) / P(mid_1): 0.41 / 1.34 / 2.88 / 5.96 WP.
2. **The surplus is a named column in every row.** Every row has Morale + Prestige + surplus = 100%.
   - In every tier, the surplus pays the purchases' goods part: PURCHASES a week × the written goods part, which is 2 WP a week in T1.
   - In T1, what is left after the goods part is stock carried. Under 0 the opening pays it (Lv 1-3); over 0 it is stock carried into T2 (Lv 4-6).
   - Past T1, Morale is the row less that part.
3. **The opening is a per-good ledger over T1.**
   - The quest's 1x part arrives in goods, spread by draw.
   - The producers work the standing makers in proportion to each good's draw less the quest's goods. A good with no opening stock (herbs, linen) is staffed first.
   - Each good's opening is its lowest point on the ledger, as gold's is. The T1 purchase is taken as written: 1 wood + 22 gold.
4. **The rungs.** A rung needs the Prestige the walkthrough holds at its week: a step at each level in T1, linear between levels from T2. Its manpower brings the limit to the row's manpower at the level reached before the next rung pays. `--check` flags a level whose rungs do not give its row's manpower when it is reached.

5. **The office's S** (`contracts.surplusWp`) is the peg on the weekly quest's expected surplus at every level. It had been the row's side column, which is 0 before the walkthrough buys the office (`WALK_OFFICE`), so a Lv 1 offer paid only its floor.
6. **The penalties and trait points are written to the hundredth.** Rounded to the tenth, half a 4.1 item became 2.1. A Depressive merc with Food and Drink then got 1.9 against Lv 2's 2, where the paper gave 2.05. This was found in the confirming run.
7. **The auto-player** (`cli/policy.ts`; balance.md section 2, the sensible human):
   - A merc whose bar is full and held by Morale pushes the merc need buildings' research and build, and need items, above other buys. Gold is saved for them, and "finish what it started" does not hold their research back.
   - The winter keep and the winter stockpile hold the fed share of the halt (`food.fedShare`: nobody fed leaves), not a whole bundle or the whole use until the thaw.
   - The Contracts Office ranks as the walkthrough buys it (Lv 2), needing no hand.

## Consequences

- T1 shares (Morale / Prestige / surplus = goods part + stock):

  | Lv | Morale | Prestige | Surplus |
  |---|---|---|---|
  | 1 | 123% | 0% | −23% |
  | 2 | 82% | 25% | −7% |
  | 3 | 80% | 20% | 0% |
  | 4 | 62% | 17% | 21% (13% + 8%) |
  | 5 | 64% | 14% | 22% (9% + 13%) |
  | 6 | 53% | 25% | 22% (6% + 15%) |

  The leftover's use: the purchases' wood, then stock carried into T2. T2 is where a merc's draw jumps to 3.06 WP at Lv 7.
- **For the designer:** the Morale share past T1 falls by the goods part (Lv 7 79 → 65%, Lv 11 74 → 69%, Lv 16 68 → 61%, Lv 21 59 → 52%). Before this it was a hidden slice. The designer earlier said "do not decrease morale share i think"; the other way is for the progress to pay the whole price (`GOODS_SHARE` 0).
- Morale to reach Lv 2-7: 2 / 6 / 10 / 14 / 20 / 24.
- The opening: 150 gold, 7.4 vegetables, 7.4 water, 16.3 wood, no herbs, no linen.
- The rungs: Prestige 15 / 16 / 20 / 21 / 26 / 27 / 32 / 77 / 78 ..., manpower +1 at Lv 2-6, +2 at each T2 level.
