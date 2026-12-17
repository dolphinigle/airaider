---
id: D-1272
title: Recover held offline unit art after the thrall first pass
status: accepted
date: 2026-12-16
decided-by: designer
supersedes: []
amends: [D-1266, D-1270]
superseded-by:
evidence: [E-0508, E-0518, E-0530, E-0536]
sources: []
---

## Context

The designer, verbatim, "so those that do not pass should ge re-generated right?" / "why are you not doing those????" / "ok after thralls".

## Decision

After the thrall first pass finishes and its eligible deliveries are installed, run one recovery pass for the held mercs and thralls. Prioritize the 17 held E-0518 Intimidation additions within the 662 E-0508 merc holds. Include E-0530's pilot holds and excluded export, then its final production holds. Keep first-pass evidence intact.

Recover technical issues using code and existing evidence when possible. Reuse a sound splash. Regenerate a defective sheet or a missing source in a separate version. Use subscription image generation and at most one combined subscription Luna-medium read per eligible new sheet under D-1251 and D-1266. Retain the original clipping, obvious-defect, export, height and effects checks. Keep uncertain requests isolated for reconciliation.

## Consequences

This authorizes a single second attempt per affected set. Preserve previously installed art. Publish passing sets to the game and report remaining holds separately. No paid API calls, automatic third attempts, duplicate reads or changes to the active first pass.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
