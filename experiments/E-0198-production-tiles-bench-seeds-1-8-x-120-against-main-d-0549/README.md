---
id: E-0198
title: Production tiles bench: seeds 1-8 x 120 against main (D-0549)
date: 2026-11-13
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do production tiles (D-0549; placeholder prices, the Auto node, the re-priced boosts) keep the opening, deaths, leaves and rung pacing of main, with tiles at 8-15% of the gold spent at home and the gold wall not deepened?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0549, D-0551]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0549 (accepted) turns production into paid tiles that the workers' work fills (Base WP = min(work, workable tiles)), adds a paid Auto
node, compounds the worker slot price and re-prices the boosts as an end-game Prestige-and-gold sink. It moves gold, WP and Prestige, so
per AGENTS.md it gets the bench on the tuning seeds against a baseline of main. Lines (report; the balancer owns the numbers): deaths
and Food/Drink leaves near main; first rung weeks 2-4 on at least 6 of 8; rungs at week 120 against main (within 10% on most seeds: path
noise); the gold wall's depth (the bench's per-seed median and share deeper than 3 weeks); tiles' share of the gold spent at home (aim
8-15%); the production work no tile took, by 30-week band. Grossly off (the economy stalls): the smallest params fix and one re-bench.

## Setup

- New: branch `code/tiles` (worktree `/home/irvan/airaider-tiles`), slices 1-3 (commits da317abd, a0938651, 2de76c9e) plus the bench
  dump's tile fields. Baseline: main 165968e1 (`git archive 165968e1 v5` into the scratchpad, node_modules symlinked).
- `run.sh`: `npm run -s cli -- bench --seeds 8 --from 1 --weeks 120 --dump raw/<tag>.json`, normal player, AI off, serial under the heavy
  lock. The dump gains `sp` (gold spent at home that week), `tg`/`bg` (tile and boost gold so far), `uw`/`rw` (production work no tile
  took, and the workers' work) and `gg` (the gold wall's depth).
- `summarize.mjs <tag> base-s1-8` (E-0194's plus the tile tables). `golden-check.mts` (OLD=baseline v5): the first differing WP-golden
  week per seed, with the new tree's tile plans there.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
