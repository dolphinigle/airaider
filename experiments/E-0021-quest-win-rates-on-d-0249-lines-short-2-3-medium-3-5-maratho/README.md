---
id: E-0021
title: "Quest win rates on D-0249 lines (Short 2-3, Medium 3-5, Marathon 5-8 with a healing point)"
date: 2026-10-25
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Are D-0249's lines winnable, and if not, which part (fight count, the boss, healing) is the wall?
verdict: The boss is the wall. A fresh squad of 4 won bosses only 78 / 63 / 43% at Lv 3 / 5 / 8; boss HP 1.5 → 1 pack and escort 0.75 → 0.5 lift that to 98 / 85 / 78% (now the build). Lines with a boss after 3 fights still win under 10% (Medium Lv 5+); a 25% heal cap barely helps; recovery between fights is the remaining lever (D-0172, the designer's).
decisions: [D-0249, D-0117]
commit:
---

## Question

D-0249 shortened lines and gave the Marathon a healing point. E-0020 showed every line with a boss after 3+ fights near 0%. Is that the fight count, the boss, or healing? If D-0249's lines reach roughly Short 80%+, Medium 50%+, Marathon 30%+ for the cautious auto-player, they stand as they are.

## Setup

`v4/test/balance/quests.ts`, 40 quests per row, fresh skirmish squad at the quest level, decent-player policy, no HP back between fights, checks left out, a `???` a hallway half the time. The healing point sets every living merc to full HP. Variants (outputs in `out/`):
- `d0249.md`: as built.
- `d0249-noretreat.md`: no retreat at all (wins against wipes).
- `scratchpad boss.ts` (numbers below): one boss fight, fresh squad of 4, no retreat, 40 seeds, Lv 3 / 5 / 8, at several boss sizes.
- `boss1.md`, `boss1-noretreat.md`: boss HP 1 pack, escort 0.5.
- `boss1-heal25.md`: the same plus heal cap 25%.

## Result

| line (Lv) | as built | no retreat | boss 1 pack, escort 0.5 | + heal cap 25% |
|---|---|---|---|---|
| Short 1 / 3 (2 fights) | 88 / 88% | 93 / 93% | 88 / 88% | 88 / 90% |
| Short 5 (3 fights) | 58% | 85% | 58% | 63% |
| Short 8 (room + boss) | 5% | 5% | 20% | 35% |
| Medium 3 (3 fights) | 60% | 85% | 60% | 63% |
| Medium 5 / 8 (3 + B / 4 + B) | 0 / 3% | 3 / 3% | 8 / 10% | 8 / 3% |
| Marathon 3 / 5 / 8 (heal midway) | 18 / 0 / 3% | 28 / 5 / 3% | 38 / 8 / 5% | 43 / 10 / 8% |
| all Short / Medium / Marathon | 59 / 21 / 7% | 69 / 30 / 12% | 63 / 26 / 17% | 69 / 24 / 20% |

One boss fight, fresh squad of 4:

| boss setting | Lv 3 | Lv 5 | Lv 8 |
|---|---|---|---|
| 1.5 packs, escort 0.75 (was) | 78% | 63% | 43% |
| 1.2 packs | 90% | 83% | 58% |
| 1 pack | 93% | 83% | 73% |
| 1 pack, escort 0.5 (now) | 98% | 85% | 78% |

- Rooms with a fresh squad win 100% at every level. Bosses were far over size: since the ability-budget retune (E-0019) squads hit less, and bosses were never re-sized.
- With no retreat, losses become wipes (3–4 deaths a quest), so the auto-player's caution is not what loses these quests: the fights do.
- Attrition is steep: 3 hallway fights already cost a quarter of the wins (Short 5: 58%, 85% without retreats), and a boss after them finishes the squad.
- A 25% heal cap helps little: most random squads carry no strong healer. Re-run with every squad carrying an equipped ally heal (`--healer`, 25% cap, `out/heal25-healer.md`; designer: assume each squad has healing): Short 83 / 88 / 73 / 38%, Medium 60 / 10 / 3%, Marathon 38 / 15 / 8%; all 70 / 24 / 20%. A healer lifts Short Lv 5 (58 → 73%) but not a boss after 3 fights.

## Verdict

Boss HP 1 pack, escort 0.5 and a 25% heal cap are now the build (D-0117's working numbers; Claude's). D-0249's Short and the Lv 1–3 lines are fine. Medium from Lv 4 (3 + boss) and the Marathon from Lv 4 stay under about 10%, because a boss after 3 fights with no recovery kills the squad. The levers left: a heal between fights (D-0172 removed it; the designer's), fewer fights before the boss, a second healing point, or lighter hallways. The level slope (P8, Lv 8 always worst) adds to it.

## Next

The designer picks the recovery lever (NOW 16). Then Claude re-sizes hallways to the win targets (Grand Plan cluster 11).
