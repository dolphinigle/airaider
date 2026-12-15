---
id: E-0537
title: Preserve Kislolf Rustlope current hideworker art
date: 2026-12-16
status: done
type: playtest
question: Can Kislolf’s selected male wolfkin Survival set become another compatible shared option with exact source art and concept retained?
verdict: Preserved Kislolf’s exact wolfkin hideworker set as another Survival/Menacing option with its concept available for inspiration.
decisions: [D-1103]
---

## Question

The designer, verbatim: "(add art for kislolf rustlope)". Apply D-1103 point1369’s standing selection instruction to the latest complete run c1893-mxoznl1t, retaining its predecessor splash run c1893-mxozlv5x. Build on E-0533 and the finding that designer-picked live art can extend shared options without discarding existing looks.

## Setup

v5 PROTOTYPE: core-game art selection only. Preserve nineteen exact WebPs, effects, full written source spec, native PNGs, rendered prompts and existing read receipts. Add wolfkin-man/thrall-survival-6 for Menacing, retaining the first five looks and every unrelated mapping. Keep its written concept in the thrall catalog and live inspiration table. Validate exact hashes, alpha/geometry/effects, builder retention, additive catalog/mapping deltas and production-browser loading. No drawing, recutting or new vision call; no full engine suite, golden, play-through or bench.

## Result

Added wolfkin-man/thrall-survival-6 for Menacing from latest completed full set c1893-mxoznl1t at the original190cm. The nineteen WebPs and effects sidecar are byte-identical, and the complete original specification is delivered beside them. Assets commit28aa8ae76. Full native sources, original prompts, written look/deal, report and existing reads from that run and its predecessor splash run c1893-mxozlv5x are snapshotted in raw/. promotion.json records all twenty-one delivery hashes; native-sources.json records the original PNG hashes. Local source preservation is complete; no cloud transfer or deletion was performed.

The retained concept is a severe captured hunt-priest/knight-templar wolfkin with wheaten-buff fur and cream muzzle/belly, critical hazel eyes, nicked ear, shoulder scar, bara build, open sackcloth tunic, whole rust shorts, hunting knife, whetstone case and bone charm. Heavy restraints remain the low iron collar/broken chain, separate manacles and chain-threaded rawhide chest harness, compatible with Menacing. The kneeling hidework splash and wind-scoured drying-hide yard vignette remain separate; all fourteen rendered cell descriptions remain intact. The full source spec also retains its standing fish-dressing work pose, rather than rewriting it to match the splash.

Splash alpha remains0–254 and neutral face0–253; all other images retain0–255. Geometry, effects sizes and exact copies pass. Source flags for rest/rest-B touching cell edges and the splash touching an edge/line remain recorded provenance under the designer’s selection. No fresh automatic quality approval, pixel correction or recut is claimed.

The full table builder retains the approved concept exactly and produces zero unrelated concept differences; its complete candidate is preserved in raw/rebuilt-looks.json. verify.py confirms exact delivered bytes/spec, all prior concepts and pool rows, and only the new Survival/Menacing mapping. All five previous looks and every unrelated mapping remain unchanged.

Production browser lookup selects the new shared option and all nineteen images decode; effects and spec load (raw/browser.json and browser.png). The test server used isolated port5499, its own cache, AI-off storage and blocked AI routes; it was stopped afterward.

Final typecheck and all20 affected tests pass (shared-merc-look.test.ts and unitart/deal.test.ts) after merging main6ee2d7804. The initial typecheck found only a tracked world-map fixture omitted by the sparse checkout; restoring that fixture resolved it. Full engine suite, play-through, golden, bench and fresh vision calls were skipped for this media/data-only change.

D-1103 point1595 records this selection.

## Verdict

Kislolf’s exact current art is another compatible male wolfkin Survival option for Menacing. His written look and source specification remain in the shared catalog and live inspiration table, with the original five choices and all other mappings retained.
