---
id: D-1266
title: Future offline merc and thrall visual reviews flag clearly visible defects
status: accepted
date: 2026-12-13
decided-by: designer
supersedes: []
amends: [D-1258]
superseded-by:
evidence: [E-0508]
sources: []
---

## Context

The designer, verbatim: "ok make the flag less strict. flag only obviously incorrect stuffs like extra limbs etc." / "cliping etc should correctly be flagged. but minor pose issues dont bother just flag the ones that are really apparent".

The Dec 13 E-0508 saved-receipt audit counted 612 terminal merc looks, including 199 verified and 413 held. Visual findings were the only gate on 290 holds and accompanied failed standing-scale landmarks on 15 more. Motion, authored kit and outfit findings across the visual holds covered 292 distinct looks, with overlaps. These counts describe the old reviewer and pipeline decisions.

## Decision

For future offline merc and thrall combined reviews, apply `obvious-defects-v1` to visual findings. Flag clearly visible defects in the reviewed exports. Use five categories: obvious anatomy defects or impossible poses, visible clipping of the figure or its clothing or held gear, missing or corrupted sprites, unmistakably wrong character, and visible violations of the project’s SFW rules. Minor pose, clothing and kit differences pass. Exact duplicate sprites across distinct required actions still hold in code. Subtle A/B differences pass. For a visual defect, name the exact frame and describe the visible evidence. Use null when clear or uncertain.

Keep the source-bound code and exact-export gates, real clipping checks, standing-height and FX/anchor outputs and validation, structured response validation, and receipt rules. The authored gear and restraint specification still governs source preparation. Run them within the existing single combined first Luna-medium review per generated asset version. Keep malformed or incomplete review evidence subject to the existing validation rules.

## Consequences

Version and freeze the policy for new eligible first reviews. Preserve the old policy and receipts on historical captures, existing holds, and already requested reviews. Existing holds keep their status. The amendment authorizes zero repeat vision calls, rerolls, automatic hold clearing, or changes to already published art.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
