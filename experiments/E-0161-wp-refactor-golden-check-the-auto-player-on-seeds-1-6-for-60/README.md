---
id: E-0161
title: WP refactor golden check: the auto-player on seeds 1-6 for 60 weeks
date: 2026-11-10
status: done
type: sim
question: Can a deterministic golden file prove the WP refactor (D-0492, D-0498) keeps today's output, Prestige, Morale, needs, gold and stock at default settings?
verdict: Yes. The auto-player replays bit-for-bit (6 seeds x 60 weeks, 3 snapshots a week, 1e-6); v5/test/wp-golden.test.ts passes on the pre-refactor tree and names the differing paths when it fails.
decisions: []
commit: 52efdf5d
---

## Question

The WP refactor (every building's key number from one `buildingWp` function, D-0492) must keep today's numbers at default settings, except the one intended change: a built Prestige building keeps a small base value unstaffed (D-0490). Without a golden file made before the first engine change, "same numbers" is a claim. Would an auto-player replay be deterministic enough to serve as that golden? If it were not (two runs of the same seed differing), the harness would need a narrower check (fixed states instead of full games) and the refactor's proof would be weaker.

## Setup

- Commit: 52efdf5d (branch `code/wp-refactor`, nothing changed in `src/`), AI off, default `policy.ts` habits and profile, `newGame({ seed })`, `choices` + `autoPick` + `step` until 60 weeks are in `history`.
- `v5/test/wp-golden-gen.ts`: the generator. `npx tsx test/wp-golden-gen.ts --write` writes `v5/test/wp-golden.json`; `--dump <seed> <week> [start|end|done]` prints one snapshot.
- Seeds 1-6, 60 weeks. Per week W three snapshots: `start` (first plan-phase state), `end` (the End week pick: after the player's actions, before the week resolves) and `done` (right after the week resolved, results screen).
- A snapshot holds, rounded to 1e-6 with keys sorted: gold; the stock of every good; per built building `base.output[name]`, `eff`, tier; Prestige held, in use, per-source (`prestige.sources`) and each entry's cost, disabled and eff; per merc Morale, Morale level and every need score.
- The JSON keeps a sha1 hash (12 hex) per snapshot for all 60 weeks and the full snapshot for weeks 1, 2, 5, 10, 20, 40, 60 (453 KB in all).
- `v5/test/wp-golden.test.ts`: replays each seed, compares every hash, and for the weeks with full values prints the differing paths (`buildings.Library.output: 1.879572 -> 1.379572`); for other weeks it names the `--dump` command. `WP_GOLDEN_SEEDS=1,2` runs a subset.
- Run: `flock .../heavy.lock npx vitest run test/wp-golden.test.ts` (about 5 min for 6 seeds, one fork).
- An engine function map for the next stage is in `v5/test/wp-golden.md`.

## Result

- Generated from the untouched tree, then replayed in a separate process by the test: 6 of 6 seeds, all 60 x 3 hashes identical. No seed got stuck.
- Mutation check: a changed golden hash made the test fail with the seed, week and kind; a changed full value showed `buildings.Library.output` and `gold` as the differing paths.
- A first generation keyed the `start` snapshot wrongly (the End week `go` step resolves the week while `s.week` still shows it, so the results state overwrote the start); fixed to "first plan-phase state of the week" and regenerated before any engine change.
- Cost: about 50 s a seed, so the full check is about 5 min; use the seed subset while iterating and the full run before each commit that touches the engine.

## Verdict

The replay is deterministic, so the refactor can be held to the golden. Any difference fails the test. The only reason to regenerate the file is the intended Prestige unstaffed base value (D-0490): the next stages should regenerate it once, in the commit that adds that value, with a decision saying so, and check that the diff is limited to Prestige buildings that were unstaffed.

## Next

Stage 2: write `buildingWp` and make the listed readers use it, keeping this test green.
