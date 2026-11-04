---
id: E-0061
title: v5 five percent skill attribute scaling
date: 2026-11-04
status: done
type: sim
question: Does the shared five-percent factor reach work, checks, combat and displayed effective levels?
verdict: Shared five-percent scaling verified across work, checks, combat and text display; 181 tests and typecheck pass.
decisions: [D-0346]
commit: b21f3319 + D-0346 changes
---

## Question

The designer requests reducing the universal attribute-to-skill bonus from 10% to 5% per point. Verify positive/negative points, home output, check odds, real and weak battle abilities and text UI.

Findings cross-check: follow E-0043's lesson that fight odds depend on the real engine; keep the shared factor that both odds and combat read. This is a narrow parameter change, not the pending full balance bench. No new prompt work or AI spend.

## Setup

Change P.roster.skillAttr to 0.05. Update existing numerical expectations in base/quest/roster tests; fight tests already use the shared parameter. Run those four existing suites, typecheck, and the actual offline CLI at seed 179772 (STR 15) to inspect the merc card. Transcripts go in raw/.

Rerun:

```sh
cd v5
npm test -- test/base.test.ts test/quest.test.ts test/roster.test.ts test/fight.test.ts
npm run typecheck
```

From the repo root: `python3 experiments/E-0061-v5-five-percent-skill-attribute-scaling/verify-cli.py`.

## Result

**181 tests pass** across the four suites, and typecheck passes. Existing checks verify Athletics 5 at CON 12 is 5.5, at CON 8 is 4.5; worker output uses the adjusted level. Lore checks include the new factor plus INT's separate 1%. Real and weak battle abilities read the shared parameter. The existing formatted-level test verifies Mining 5 with STR 12 / INT 14 displays 5.7.

The first run passed 180/181: a generated Berserk merc's other move killed the 30 HP target before Berserk fired. Increase only that fixture's target to 300 HP so both generated abilities can fire; rerun all four suites passed. No gameplay workaround added.

Actual offline CLI seed 179772 still has the requested founder, and shows `Two-handed ★★★★★ L1 /cap 20 STR (works at 1.3 with STR 15)` (rounded from 1.25). Full transcript in gitignored `raw/cli-179772.txt`. GUI attribute percentages and working levels also read P.roster.skillAttr / the shared engine; no separate rate is hardcoded.

The game code changes one parameter and explanatory comments. Current specs/examples and affected existing expectations are updated. No AI calls, no save migration, no seed-generator changes and no full balance bench.


## Verdict

The requested 5% rate reaches every consumer of the shared skill-attribute factor. Ship D-0346; wider balance remains a playtest question.
