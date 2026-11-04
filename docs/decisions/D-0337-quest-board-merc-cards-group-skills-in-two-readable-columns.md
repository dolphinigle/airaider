---
id: D-0337
title: Quest-board merc cards group skills in two readable columns
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0050]
sources: []
---

## Context

Designer: "also the "your mercs" cards at the bottom is very cluttered. pls reorganize it"

Clarification: "the skills should be like a two column thing instead of separted by <.> for example (or other easier-to-read alternative)("

Readability beats atmosphere (shared rules, D-0320). The current cards flatten battle abilities, work skills, vitals and Job into dense inline text.

## Decision

- Group each quest-board merc card into identity, vitals, battle abilities, work skills and standing Job.
- Show battle abilities and work skills as two-column grids, one named skill per cell with its stars and level. Keep ability names beside their skills, including weak abilities.
- Use the same groups in the squad picker, so selecting a quest keeps the layout familiar. The text UI lists work skills in two aligned columns.
- Preserve all information and existing actions. Keep cards readable before a quest is selected.

## Consequences

Update `docs/design/ui-ai.md`, both UIs, and the affected AI transport checks. Verify offline with fake transports and AI blocked in browser checks. No engine or balance rule changes.
