---
id: E-0411
title: "The goods paper pass: every key re-derived on the goods rework's content"
date: 2026-11-28
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does the paper (tools/balance) re-derive every key on the goods rework's content (112 goods, 7 needs with Quarters, 2/4/4/4 thrall options, materials by line, the unlimited stall) with every rule passing and the opening walkthrough clean?
verdict: Yes. `--check` is clean on the new content, every key re-derived and applied (25 + 3 keys, the ladder rewards, all 111 goods); the T1 opening walkthrough runs clean on every biome through the winters (7.15 vegetables, 9.42 water, 10.1 wood, 3.05 clay, 0 stone, 130 gold); the suite passes. The auto-player lags the paper and empties on 2 of 6 seeds by week 20 (a habit, not a number).
decisions: [D-1139]
commit:
---

## Question

D-1136 built the goods rework with placeholders; `--check` failed 40 indicators. The designer (D-1103 point 609): "balance: just rebalance everything since goods change change everything"; point 608: "DERIVE everything and balance the goods WP production etc from the guide NEVER INVENT STUFFS, and to balance via math NOT via benching". Pen and paper only (balance.md principle 4): no bench, no auto-player, no seed run.

## Setup

The paper: `tools/balance/` and `node tools/balance-table.mjs --check / --trace / --doc` in the `fix/inline` worktree. Changes go in `tunables.mjs` (numbers) and the paper's structure where it read the old content.

## Running log (for a continuation agent)

- Start: `--check` exit 1, ~40 indicators (R80 NaN x30, R19 x7, R25, R26, R63, apply 26 keys).
- 532f8b953: the paper reads the content (tree-dump: `materialLines`, `costLine`, `basicNeeds`, `quarters`; loot.mjs every T1 good by name; derive.mjs needs/rations/materials from the content, `MKMAT` the stall's markup by each material's own tier; R19 per point 591). `WALK_ORDER` five needs (5 of 7). Left: R63, apply.
- Herbs 0.08 short on Hunter's-Lodge-down biomes: the hand choice read the work at face value; now at the biome (R105).
- 7504085e2: applied (25 keys + 3 on the fixed point), `rungs.mjs` rebuilds E-0406's rungs.json from the paper, rewards.mts re-run and written (R87), the engine's PLACEHOLDER_GOODS path removed, goods.test.ts checks balance.json covers every good. `--check` clean.
- Suite 1: 22 failed (6 golden, the rest pinned numbers and seeded snapshots); policy-winter failed: the auto-player built no Farm by week 12 on seeds 1 and 5. On paper: every Halls/Yard cost pays half in clay, nothing the company starts with makes it, the opening's clay was the bare minimum of a plan that named one more purchase (the water yield) than the rate, and the auto-player wanted only the NEXT cost tier's materials (`tierMaterials(top + 1)`), so it never made clay: a clay soft-lock (the clay yield and the Market both cost clay). Fixes: the walkthrough buys the Work Yard's clay yield at Lv 1 (`WALK_MATERIALS`) and counts its eight named buys by Lv 2 (rate six); a habit fix (the auto-player wanting its own tier's materials) was tried and reverted: policy-winter passes on the new opening with the old habit too, and seed 2 empties either way. Opening now 7.15 veg / 9.42 water / 10.1 wood / 3.05 clay / 0 stone, 130 gold. policy-winter passes.
- The zero-context audit (Opus, balance.md step 5) on HEAD 7504085: (1) the named early buys and the clay yield (already the WIP fix); (2) the pull's goods count against the goods part whatever good they are, so the stall buys nothing at T3-T4: section 6 point 26, lean keep; (3) the morale block's "6 +" cap, the old Common Room room line, the hard-coded "5 of 7" text: fixed; (4) the time block divided by PURCHASES, not the tree rate: fixed; (5) the places counted 1 WP a made unit on a cheaper first recipe: fixed to the recipe's own work (no key moved: the places round the same); (6) R36's "4.5 T2 items" is five T1 basics + 3.0 T2 items: text fixed; (7) the Embassy's toggles are DEFAULT's (ink, wine, jewelry; point 596): R19, R106 text fixed; (8) 14 stall upgrades, and the T2-T4 stall families wait on their upgrades: R40, R47 text; (9) stale status numbers in R34, R37, R42, R45-R48, R55, R61, R63, R66, R75, R87, R111, R115, R116: updated; (10) HEAL_WEEKS listed but not a tunable: removed; (11) Quarters at T1 from free hides: keep (R27).
- Suite 3/4: the remaining pinned tests updated with comments (Skill XP values, the easy rewards at their own levels, the ladder's kinds, the moodlet table, the seeded paper/faction/relations snapshots). Seed 2's relations fixture: its auto-player researches no Market and the company leaves over Drink and Food in weeks 13-18 with 230-280 gold idle (traced in the test, not benched: a habit). WP golden regenerated after the numbers were final: seeds 2 and 3 empty by week 20 (seed 3 rehires by week 40); at week 60 the companies hold 0-7 mercs at Lv 5-7, against the paper's Lv 8 and 12 manpower (week 60 is mid-Lv 8 on paper). Final suite: 1165 passed, 64 skipped, 0 failed; tsc 0.

## Result

- `--check` clean (every rule R1-R117 that has an indicator, the trace, the tunables list, the apply); `--doc` rewrote the 21 blocks; D-1139 lists every key old → new.
- Key numbers: X1 0.379 (unchanged; X_t 0.379 / 1.239 / 2.664 / 5.513), Morale to reach Lv 2-21 [0, 3, 6, 9, 13, 17, 26, 35, 44, 53, 62, 72, 83, 94, 106, 118, 135, 153, 171, 190]; the T1 peak asks 5 of 7 T1 goods; T2+ the same count as before; the thralls' Y unchanged (0.202 / 0.661 / 1.420 / 2.938); prices 21 / 182 / 719 / 3,524 gold; Prestige a purchase 1 / 3 / 9 / 21; T1 39.5 weeks (98 purchases), the game about 953 weeks; 318 rungs.
- Rules: R19 replaced (point 591); R36 settled (5 of 7, the same count from T2); R38 the lean taken; R41 with D-1076; R25/R26 the materials in the ledger; new checks `R36` and R41's held never falls. Section 6 points 21-26 for the designer.

## Verdict

The paper holds on the goods rework with no number invented: every change is a structural read of the new content or a derivation, and the choices with no formula (the walkthrough's plan, the clay yield at Lv 1, `BOUGHT` for the longer T1, the stall's use of the pull's goods) are flagged with leans. The auto-player is the open risk for play: it lags the paper and lets two seeds' companies leave with gold idle (no Market researched), a habit to fix while the designer plays.
