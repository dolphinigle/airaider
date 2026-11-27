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

## Result

(filled at the end)

## Verdict

(filled at the end)
