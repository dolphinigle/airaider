---
id: E-0411
title: "The goods paper pass: every key re-derived on the goods rework's content"
date: 2026-11-28
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does the paper (tools/balance) re-derive every key on the goods rework's content (112 goods, 7 needs with Quarters, 2/4/4/4 thrall options, materials by line, the unlimited stall) with every rule passing and the opening walkthrough clean?
verdict:                  # one line, filled in when done: the answer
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
- Suite 1: 22 failed (6 golden, the rest pinned numbers and seeded snapshots); policy-winter failed: the auto-player built no Farm by week 12 on seeds 1 and 5. On paper: every Halls/Yard cost pays half in clay, nothing the company starts with makes it, the opening's clay was the bare minimum of a plan that named one more purchase (the water yield) than the rate, and the auto-player wanted only the NEXT cost tier's materials (`tierMaterials(top + 1)`), so it never made clay: a clay soft-lock (the clay yield and the Market both cost clay). Fixes: the walkthrough buys the Work Yard's clay yield at Lv 1 (`WALK_MATERIALS`) and counts its eight named buys by Lv 2 (rate six); the auto-player wants its own tier's materials too (policy.ts wantedGoods / nowGoods). Opening now 7.15 veg / 9.42 water / 10.1 wood / 3.05 clay / 0 stone, 130 gold. policy-winter passes.
- A zero-context audit agent (Opus) was run on the rule list (balance.md step 5); its findings below.

## Result

(filled at the end)

## Verdict

(filled at the end)
