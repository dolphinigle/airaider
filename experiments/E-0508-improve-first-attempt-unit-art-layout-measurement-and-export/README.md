---
id: E-0508
title: Improve first-attempt unit art layout measurement and export procedure
date: 2026-12-12
status: running
type: lab
question: Can targeted generation layout and combined measurement fixes improve first-attempt unit art acceptance while retaining genuine defect checks?
verdict: Procedure diagnosis and implementation in progress; bulk new draws are being drained before a bounded fresh pilot
decisions: []
commit: 305317363
---

## Question

The designer clarified the task, verbatim: "what i want u to do is to FIX the procedure" / "so future ones have better success rate". This pass prioritizes future first-attempt generation and delivery. It is not a bulk redraw or a blanket acceptance of previously held art.

## Setup

Use E-0506/hold-diagnosis.md and its immutable ledger as the baseline: at the last frozen audit 40/138 complete pairs passed, with 98 holds. Fifty stopped before vision (frame contacts, outer guide lines, source edges, alpha ceilings, relative-size coflags); 29 failed wide-attack coordinates, 13 visual/size checks and six read/schema checks. Four alpha cases originate in the exact native left splash crop (maximum254), not an encoder losing native255. Whole-image255 belongs to the portrait column. The initial explanation calling this encoder loss was incorrect.

Gracefully drain E-0505 and E-0506 at existing safe boundaries, retaining admitted pairs and receipts and disabling old future schedules. Separate Sol workers implement generation layout/prompt/crop fixes and combined-read/FX/export fixes. Code checks and saved-receipt replays come first. Preserve meaningful clipping, gear, identity, proportions, motion and restraint checks. Every generated asset version still gets at most one combined subscription Luna-medium vision call. Save original uncut images, complete prompts, specs, reference order, native and derived hashes, and all read receipts. Paid API budget is zero; new production uses subscription image generation.

Before any prompt changes, read docs/design/samples.md and the prior art prompt lessons. Render every changed full prompt variant, record word counts, and obtain a zero-context field review. Author a bounded representative fresh first-attempt pilot only after offline checks and coordinator review, with preserved successful and held outcomes. Compare the pilot with the frozen baseline without claiming a small sample establishes a universal rate. Resume bulk only with fresh versioned captures of exact untouched or proven partial inventory and the tested procedure, never by mutating frozen old queues.

## Result

Pending. Implementation, exact changes, tests, rendered prompts and pilot receipts will be recorded here and linked named subreports.

## Verdict

Pending first-attempt evidence. No quality gate has been disabled and no old hold is automatically cleared.

## Next

Finish safe drains, implement and review the procedure changes, run the bounded fresh pilot, assess first-attempt results and publish passing sets before resuming verified new production.
