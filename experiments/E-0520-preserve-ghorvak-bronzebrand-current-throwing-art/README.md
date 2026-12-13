---
id: E-0520
title: Preserve Ghorvak Bronzebrand current throwing art
date: 2026-12-13
status: done
type: playtest
question: Can Ghorvak’s selected dragonkin axe-thrower art join the shared thrall options with its exact source and concept retained?
verdict: Preserved the exact dragonkin axe-thrower set as a sixth shared Ranged thrall option and retained its concept.
decisions: [D-1103]
---

## Question

The designer, verbatim: "ghorvak bronzebrand". Apply the standing art-selection instruction in D-1103 point 1369 to his latest completed full set, `c1110-mxm11iy1`. This builds on E-0510 and the finding that approved live art can extend shared options without discarding earlier looks.

## Setup

Preserve nineteen delivered WebPs, effects, exact source spec, native PNGs, rendered prompts and existing read receipts. Add the grey-green dragonkin axe thrower as `dragonkin-man/thrall-ranged-6` for Unruffled, retaining the five earlier choices. Keep his written look in the thrall catalog and the live inspiration table. Validate exact copies, catalog delta and rebuild retention, then typecheck, run the affected shared/deal tests and decode the actual shared files through the browser player. No drawing, recutting or new vision call.

## Result

Added `dragonkin-man/thrall-ranged-6` from `c1110-mxm11iy1`, at the original 194 cm. Assets commit: `3a60429d`. All nineteen WebPs and the effects sidecar are byte-identical to the selected live set. The full original specification is delivered beside them. Native images, rendered prompts, look/deal, reports and existing read results are snapshotted in raw/. `promotion.json` records the export hashes.

The selected splash retains its original alpha maximum of 253; all other images have alpha 0–255. Format, dimensions and effects frame sizes pass the exact-reuse check. Historical work-B edge/scale, attack-edge and splash-edge/portrait-square flags remain recorded as source provenance. This is the designer’s selected version, without a new automatic quality approval, recut or pixel change.

The canonical concept and inspiration row retain the grey-green scales, pale jade throat and belly, half-lidded jade eyes, swept-back horns, brow scar, bara build, rolled shorts, linen bandages, collar/leash, paired hatchets, unruffled personality and training-yard vignette. Catalog pose and vignette stay separate. The delivered spec preserves its original palette verbatim, including two blank hex values. The inspiration row resolves those blanks using the existing dealt dull-green and faded-rust palette values; this is an implementation choice for future inspiration only.

The five previous options, every existing concept and all other disposition mappings remain unchanged. Only dragonkin-man / Ranged / Unruffled selects the addition. `verify.py` checks this against baseline `d391283a1`. The full table builder retains the new approved record exactly. It also recomputed 196 pre-existing stock specifications from newer inputs; those unrelated changes were excluded from this promotion, preserving the shipped concepts. The generated candidate remains in raw/ for comparison. The mapping and approved-addition audit contain only this new option.

V5 typecheck and all 20 affected tests (`shared-merc-look.test.ts`, `unitart/deal.test.ts`) pass. Production browser lookup selects the shared base; all nineteen images decode, and the effects and written spec load (`raw/browser.json`, `raw/browser.png`). No engine suite, play-through, WP golden, bench, image generation or fresh vision call was run. No prompt text changed.

D-1103 point 1524 records the selection under point 1369’s standing instruction.

## Verdict

Ghorvak’s exact selected art is another shared male dragonkin Ranged thrall option, with his written concept available for future inspiration and all earlier choices retained.
