---
id: D-0509
title: the WP golden is regenerated for D-0508 (the Contracts board dealt without a Broker), its only cause
status: accepted
date: 2026-11-10
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0161, E-0162]
sources: []
---

## Context

After the merge of D-0508 into main (3840286e), the WP golden check (`v5/test/wp-golden.test.ts`, E-0161; last regenerated in step B, E-0162) failed on all six seeds. The golden is a regression net for the work-point numbers, so it may only be regenerated when the difference is what an intended change explains (its header asks for a decision saying why).

The night balance habits are NOT a cause: that merge (03182ec3) is an ancestor of the WP branch (52efdf5d), so the step-B golden already plays them. Between c8c43629 (the WP refactor merge, where the golden passed) and 3840286e only D-0508 touches `v5/src` (`engine/contracts`, the deal-on-build in `engine/index.ts`, a comment in `cli/policy.ts`).

Check (in a detached worktree at c8c43629 and on 3840286e, the same script per tree: the End week snapshot hash and the Contracts Office per week):

| seed | first differing snapshot | the office's first week | old rule that week | new rule |
|---|---|---|---|---|
| 1 | week 44 end | 44 | no board (built that week) | board dealt on build |
| 2 | week 41 end | 41 | no Broker: no board ever | board dealt, no Broker |
| 3 | week 45 end | 44 | no Broker: no board ever | board dealt at 44; the snapshot first moves at 45 |
| 4 | week 42 end | 42 | no board (built that week) | board dealt on build |
| 5 | week 22 end | 22 | no board (built that week) | board dealt on build |
| 6 | week 55 end | 55 | no board (built that week) | board dealt on build |

Every week before the office stands matches the golden (start, end and done hashes). On seed 5 the whole week-22 End week snapshot differs in one field only, a Prestige entry id (`pe541` -> `pe544`): the three offers dealt on build advance the id counter. From there the games differ through the offers taken (gold, stock).

## Decision

Regenerate `v5/test/wp-golden.json` with `npx tsx test/wp-golden-gen.ts --write` from 3840286e plus the views.test.ts fixture fix (no engine change). The golden now holds D-0508's games.

## Consequences

- The golden again guards the WP numbers from this tree on; the next regeneration needs its own reason in a decision.
- `WP_GOLDEN_STANDING=0` no longer replays the step-A file byte for byte past each seed's office week (that file predates D-0508); before it, it still does.
