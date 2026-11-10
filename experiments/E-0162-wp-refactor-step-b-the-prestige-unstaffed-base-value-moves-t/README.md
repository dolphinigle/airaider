---
id: E-0162
title: WP refactor step B: the Prestige unstaffed base value moves the golden
date: 2026-11-10
status: done
type: sim
question: Does the Prestige unstaffed base value (D-0500) move the golden numbers only where it should, and is it the only difference from step A?
verdict: Yes. With standingBase 0 the step-B code replays the step-A golden byte for byte (6 seeds x 60 weeks); with 0.1 the first difference is week 1 on every seed (the staffed Library +0.1 WP, +1.3 Prestige, held 26 to 27), then the auto-player's game diverges as Prestige-gated purchases shift. The golden was regenerated once.
decisions: [D-0500, D-0501, D-0502]
commit: e6ceaeba plus the step-B change (the commit that adds this record)
---

## Question

Step B of the WP refactor adds the one intended change: a built Prestige building keeps a base value unstaffed (D-0490, D-0492; D-0500). The golden file (E-0161) must therefore change. Two things to prove before regenerating: (1) the standing base is the only difference from step A (if a flag-off run still differed, the refactor had moved something else); (2) the first and the early differences are the ones the rule predicts (a Prestige building's output and Prestige share, nothing else). If the first difference were anywhere else, the change would have side effects.

## Setup

- Step A: commit e6ceaeba (golden passes unchanged, 6 of 6 seeds). Step B code: `P.prestige.standingBase` 0.1 (params.ts), `PRESTIGE_RAISES` (data/content.ts), `buildingWp` adds the standing term for Prestige buildings (base/wp.ts), `prestigeContributions` lets the work part count unstaffed and gates the tier part and bonus on `Wp.work > 0` (base/week.ts).
- Check 1: `WP_GOLDEN_STANDING=0 npx vitest run test/wp-golden.test.ts` against the step-A `wp-golden.json` (the test sets `P.prestige.standingBase` from that env variable).
- Regeneration: `npx tsx test/wp-golden-gen.ts --write` (AI off, default policy habits, seeds 1-6, 60 weeks; step-A file kept in git at e6ceaeba:v5/test/wp-golden.json).
- Comparison: `node experiments/E-0162-*/diff.mjs <step-A json> v5/test/wp-golden.json` (this folder): per seed the weeks that differ, the first difference, and the differing paths at the full-value weeks 1, 2, 5, 10, 20, 40, 60.
- All heavy runs under the flock.

## Result

- **Check 1 passes:** with `standingBase` 0 all 6 seeds replay the step-A golden (all 60 x 3 hashes). The standing base is the only change.
- **Every seed differs from week 1 on:** the first differing snapshot is week 1 `done` on all six seeds, and only 2 of 180 snapshots per seed are identical (the two before the first week resolves). The differing paths at week 1 are three, the same on every seed:
  - `buildings.Library.output`: +0.1 (1.014786 to 1.114786 on seed 1; 1 to 1.1 on seeds 3-6): the staffed Library's Base WP is now 0.1 + the Scribe's work, times its efficiency;
  - `prestige.sources.Library`: +1.3 (26.2 to 27.5 on seed 1; 26 to 27.3 on seeds 4-6): the work part is `buildingPerW` 26 x 0.1 ÷ the Job's max 2;
  - `prestige.held`: 26 to 27 on every seed (floor of the sources).
- **Later weeks diverge as the auto-player's game shifts, not by new rules:** the Prestige share of the staffed Library is 1.3 higher every week, so Prestige-gated purchases (in use against held) land a week earlier or later and the policy's choices cascade from there: by week 5 seed 1 has 21 paths different (Farm, Mess Hall and Work Yard outputs, gold, Garden), by week 10 seed 1 holds 45 Prestige from a staffed Library alone, where the old run held 104 from Garden and Guild Hall (and an unstaffed Library), and by week 60 every seed differs in 100+ paths. The golden cannot attribute those to single rules; check 1 does that job.
- Lone staffed Library: 27.3-27.5 Prestige after week 1 on all six seeds, below rung 0 at 30 (D-0478's margin held).
- Unit tests for the rule are in test/wp.test.ts (unstaffed shows the standing base, staffing adds, the Library still opens research, Prestige-short dimming scales it, PRESTIGE_RAISES covers all eight buildings and a Base-raising one grows its standing with a tier step).

## Verdict

The standing base is the only change from step A, it lands where D-0490 says, and its size (0.1) is small enough to keep rung 0 beyond a lone Library. The new `wp-golden.json` is the golden for the balancer's re-bench (BT-014): the next change to any number should be its own experiment.

## Next

The balancer tunes `standingBase` and the Morale worker's size (BT-014); the held-out verdict questions of the night balance pass stand.
