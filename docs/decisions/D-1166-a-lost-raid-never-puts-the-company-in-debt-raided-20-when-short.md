---
id: D-1166
title: A lost raid never puts the company in debt; Raided is −20 when the company is short
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-29
decided-by: designer      # D-1103 point 670
supersedes: []
amends: [D-1127, D-1153]
superseded-by:
evidence: []
sources: []
---

## Context

A raid left by its deadline, or lost, takes 2x its pay in gold (D-1153, D-1103 point 638). Under point 515 a company holding less paid all of it and went into debt. The designer ruled against the debt (point 670).

## Decision

- **The take is capped at the gold held.**
  - The raiders, and a faction's debt collectors, take `min(2x the pay, the gold held)`.
  - The company never goes below 0 from a raid.
- **When the company is short, the moodlet is heavier.**
  - If the company holds less than the full take, every merc gets Raided at `P.threats.raidedShort` (−20) instead of −10.
  - It fades over the same 8 weeks.
- **The words say so.**
  - The card's stakes read: "... −10 Morale points, fading over 8 weeks; −20 if the company holds less than that".
  - The headline reads: "took all the company held, N gold of the M they came for ... (−20 Morale points, the company was left bare ...)".
- A debtor faction's debt stays either way, as before.

## Consequences

- The paper does not model raid losses, so `--check` is unchanged.
- Wages can still go into debt (D-0298); only the raid no longer does.
