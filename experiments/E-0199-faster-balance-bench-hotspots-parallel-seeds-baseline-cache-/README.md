---
id: E-0199
title: Faster balance bench: hotspots, parallel seeds, baseline cache, quick tier (identical output)
date: 2026-11-13
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can the balance bench run much faster for prototyping without changing a single result?
verdict: Yes. Full 8 x 120 21:42 -> 5:33 (3.9x), the new --quick (seeds 1-2 x 60 + seed 1 x 120) 1:46 against 4:28 for the old code, a cached baseline 0.75 s; every dump byte-identical and every report identical but the timings.
decisions: []
commit: 31b1387b
---

## Question

The designer: "can you make the bench faster for prototyping?" Later: "its fine to make the balancer less robust for playtesting"
and the quick shape "maybe 1-2x 60 and 1x 120". The bench played seeds serially on 1 of 4 cores and every experiment re-ran the
main baseline. Hard rule: speed must not change a result.

## Setup

- Branch `code/bench-fast` from 0da1a229 (code/tiles head). Old = `git archive 0da1a229 v5` in the scratchpad.
- Every run under the heavy lock, AI off. The machine was shared with other jobs (a Python batch and codex calls on the other
  cores), so parallel per-seed times carry contention.
- Scripts here: `old1.sh` (old timings, profile, dumps), `new2.sh` (proofs, golden, timings), `new3.sh` (late-game profile),
  `new4.sh` (baseline cache), `cmp.sh` (dumps byte-compared, reports compared with the per-seed seconds and the speed/wall lines
  stripped), `prof.mjs` / `callers.mjs` (cpuprofile self time and caller chains), `clonecheck.mts` (the new clone against the
  JSON round trip on 579 real states, seeds 1-2 x 25 weeks: 0 mismatches, deep-strict and key order).

## Result

**Profile, seed 1 x 60, old (37.6 s CPU):** the JSON deep clone 19% self (step 4.7 s, projectHome 2.3 s); `choices()` listed twice
a step (the bench's and step's legality check, 3.7 s), each listing building End week's previewWeek (a projectHome); `foodPinch`
recomputed per candidate by pinchSource (2.9 s); the rest spread over the auto-player and the fight sim.

**Fixed (commit 5ca1254b):** `clone` walks the data (exactly JSON's copy: undefined fields dropped, undefined in arrays -> null,
non-finite -> null, -0 -> 0, same key order); `step(input, cmd, listed?)` takes the caller's choices (the bench passes its own);
`foodPinch` memoised per state like rationDraws. After: seed 1 x 60 35.9 s -> 24.6 s wall; per seed-week 0.60 -> 0.41 s at 60
weeks; seed 1 x 120 171.8 s -> 87.3 s serial (late weeks gain most).

**Parallel and tiers (commit 31b1387b):** `--jobs N` (forked children, advanced IPC serialization, longest task first, results in
task order), `--quick`, `--full`, `--baseline <commit>`.

| run | old (serial) | new |
|---|---|---|
| seed 1 x 60 | 35.9 s | 24.6 s (--jobs 1) |
| seeds 1-3 x 60 | 1:53 | 1:21 (--jobs 1) |
| seeds 1-4 x 40 | 49.8 s | 39.6 s (--jobs 1), 22.2 s (--jobs 3) |
| --quick (1-2 x 60 + 1 x 120) | 4:28 (old code via the cache miss, serial) | 2:23 (--jobs 1), 1:46 (--jobs 3) |
| full 1-8 x 120 | 21:42 | 5:33 (--jobs 3) |
| --quick --baseline, cached | - | 0.75 s |

**Identical-output proofs (all pass):** dumps byte-identical and reports identical but timings: seeds 1-3 x 60 old vs new
(--jobs 1); seeds 1-4 x 40 old vs new at --jobs 1 and 3; --quick at --jobs 1 vs 3; full 1-8 x 120 old serial vs new --jobs 3
(338,134-byte dump, 187-line report); the quick's seed 1 x 120 entry equals the old full's seed 1; `--quick --baseline 0da1a229`
(old code, parts run and joined) equals the new --quick in dump and report. The WP golden test passes unchanged (6 seeds x 60).

**Left (late-game profile, seed 1 x 120, 102.6 s with the profiler):** activeNodes 10% self (called from unlockedGoods, slotOpen,
servedItems inside projections and the auto-player), the auto-player's own code 9%, the step clone 8% (6.4 s), attrTenths 5%
(effLevel in staffing). Memoising these needs a state-version signal the engine does not have (projections mutate their copies),
so they stay. The quick tier's wall is seed 1 x 120 alone (~100 s at --jobs 3).

## Verdict

The bench is 3.9x faster on the full run and the prototype pass (`--quick`) takes under 2 minutes with a free cached baseline,
with no result changed. Use `bench --quick` against `bench --quick --baseline main`; `--full` only on request.

## Next

If the quick pass must drop further: memoise activeNodes per settled state (needs a guard against tests that mutate step
outputs), or a lighter step clone.
