---
id: D-0412
title: The five loop.test.ts failures were stale tests, fixed in the tests; mercs.md aligned to D-0389/D-0390/D-0404/D-0405
status: accepted
date: 2026-11-07
decided-by: claude
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

Overnight job 1 (housekeeping). `v5/test/loop.test.ts` had 5 failing tests. Cause: since the Nov 4 opening change (D-0349 to D-0354, D-0352) a new game starts with three rooms and no Farm, because the Farm and Inn need Library research. The `staffed()` helper and the L16 "below 0 gold ... Market buy is listed" test assumed a Farm in `s.base.buildings`. The engine behaves as the accepted decisions say; the tests were stale.

design/mercs.md still described the pre-D-0390 rules (skills capped by the merc's level, HP unchanged under low Morale, XP kept filling while blocked) and the D-0389 Prisoner/Docile parts that D-0404 shelved.

## Decision

1. Update the tests, not the code: they build the Farm explicitly (`makeBuilding('Farm', ...)`) with a comment citing D-0352. All 324 tests pass.
2. Fix design/mercs.md to the accepted decisions only: D-0390 (XP bar holds one level of overflow for the merc and every skill; effective level, HP and usable skill follow Morale support; wage on the real level), D-0389 section 4 (skills are an independent BASE track, not capped by the merc's level; requirements read the BASE level), D-0405 (trainer slots, Contracts Office merc loan and relic buyer), D-0404 (Prisoner/Thrall, Docile, prisoner orders shelved; captives stay as shipped). No accepted decision record was edited.
3. Trim docs/NOW.md to the overnight run, a short current state, the also-in-flight list and real code-health numbers.

## Consequences

The mercs.md rules now describe the target the overnight XP-overflow job (job 2) builds; the shipped code still caps skills by the merc's level until then.
