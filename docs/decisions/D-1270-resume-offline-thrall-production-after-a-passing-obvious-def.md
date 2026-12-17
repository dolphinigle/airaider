---
id: D-1270
title: Resume offline thrall production after a passing obvious-defects pilot
status: accepted
date: 2026-12-15
decided-by: designer
supersedes: []
amends: [D-1259, D-1260]
superseded-by:
evidence: [E-0530]
sources: []
---

## Context

D-1259 and D-1260 left thrall production paused. D-1266 limits fresh merc and thrall visual review to obvious defects while retaining native clipping, exact export and measurement gates. The designer, verbatim: "only clips or obvious mistakes shouldnt pass???" / "ok go ahead and test. if it looks good, go ahead and do the thrall image work."

## Decision

Run eight fresh first attempts on untouched thrall looks using D-1266. Inspect actual results before deciding whether the pilot looks good. Only after a passing pilot may the same procedure continue through the remaining untouched cohort, up to 1,439 looks.

Use subscription image generation and one combined Luna-medium review for each eligible sheet, with zero paid API calls. Use disjoint worker assignments, a single publisher and receipt-bound unattended recovery under D-1259 and D-1260. Preserve prior art, frozen inputs, receipts and holds.

## Consequences

The pilot is authorized immediately. Bulk remains conditional on the observed pilot results. Existing art and already-requested reviews retain their original versions.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
