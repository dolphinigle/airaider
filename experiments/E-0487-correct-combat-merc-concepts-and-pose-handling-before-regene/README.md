---
id: E-0487
title: Correct combat merc concepts and pose handling before regeneration
date: 2026-12-10
status: done
type: lab
question: Can targeted concept and pose corrections resolve E-0486 issues while preserving the approved splash style and existing art?
verdict: Targeted concept and pose corrections pass independent Sol review, prompt reread and affected checks; generation remains paused for compaction
decisions: []
commit: 1692eefd0
---

## Question

The designer, verbatim: "go ahead and make corrections etc, once you are satisfied and it passes subagent review let me know, then ill compact u then ask u to regen them with the new fixed instructions (ie splash quality etc0".

Correct E-0486 equipment handling, pose variety, repeated facial directions and weak archetype fits. Preserve the six concepts per combat group and all existing art. Verify the accepted rich transparent splash style and crisp opaque magenta sprite style. Generation stays paused until a later explicit request after compaction.

## Setup

Two Sol builders with non-overlapping file ownership, followed by a separate read-only Sol review and a fresh prompt-reader review. Full catalog structural and semantic audits plus rendered prompt checks. No image generation, paid API or vision calls. E-0486 demonstrates why kit-normalized motion and physical equipment handling must supplement text uniqueness; E-0483 supplies the accepted splash/sprite style baseline.

## Result

The final correction candidate passed independent Sol full-table review and a separate prompt-contract reread. No art was generated or visually certified.

### Concepts

- 124 face briefs changed across the 116 duplicate-face groups. Exact duplicates are now absent within every six-look group. The source's actual complexion, coat pattern or scale coloration is preserved for all 124 edits, including fantasy rows with blank structured complexion metadata.
- 300 eligible archetype assignments changed across 274 groups. The two reported villain mismatches now select the hook-sword grinner and masked oracle. The six concept IDs and order, eligibility, old fallback digits, body/wardrobe/palette/kit and stored work content remain intact.
- Two isolated rebuilds produced identical catalog and mapping bytes. The catalog has 4,518 records and is 9,952,371 bytes.

### Poses and final prompts

- Corrected launchers, worn casting kit, floating props, staff-slings, joined-cord bolas, secondary gear placement and long-weapon carry. Audited all 450 non-stock Ranged looks through their resolved paths.
- The flagged all-five repetitions in serious, victory and strikes are eliminated. Work retains distinct endpoint pairs, including hand motion when weighing coins. Sentry rest shows body/arm movement. Solid task props remain; sprite poses request no airborne sprays or painted emissions.
- The common sheet instructions now allow actual supporting contacts, lifted feet, natural movement around a ground anchor, kneeling attacks, steady support gear, and required worn/stowed/grounded materials. The template reach marker guides aim and placement.
- All 2,520 combat prompt pairs retain the accepted splash/sprite style-policy lines. Transparent richly rendered splashes have no sprite ink line; opaque magenta sheets keep ink and the effect-free rule. Final splash ranges are 621–758 words; final sheet ranges are 1,291–1,475 words, previously 1,402–1,580.
- The full preparation audit renders 3,745 non-stock specs. All 3,024 combat slots are audited. After removing the shared sheet wording changes, 1,080 looks change sprite design only and 360 change splash and sprite inputs; the remaining 1,080 have common sheet wording changes alone. Those are instruction differences, not automatic redraw orders or evidence of visible defects in existing art.

### Review and preservation

Independent review found and cleared complexion drift, omitted slingstaff/bolas handling, carry and work-emission conflicts. The separate prompt reader found and cleared physical-support, ground-contact and work-motion ambiguities. The final review binds to exact source and prompt hashes.

The installed registry, archived renderer, existing media, and 134 E-0450 plus six E-0483 retained receipt references remain unchanged. Production and its older timer are inactive; the manual pause requires a later explicit request after compaction. One-call Luna sprite review remains unchanged.

See [concept corrections](concept-corrections.md), [pose corrections](pose-report.md), [independent concept evidence](review-concept.json), [independent final review](review-poses.json), and [final prompt-reader review](prompt-reader-final-review.md). Full per-ID prompt hashes, roles and old/new values are in `raw/concept-change-manifest.json` and `raw/pose-change-manifest.json`. The earlier reader report records resolved preliminary findings; the final review supersedes it.

### Validation

Full v5 typecheck passed. Scoped art-renderer typecheck passed, including preparation, work motion and prompt wrappers. The scoped config accepts existing untyped JavaScript imports; the full v5 check retains project strictness. An initial expanded scout included older experiment builders and exposed their pre-existing strict-index/JS-import typing issues; these are outside v5's configured typecheck and were not expanded into unrelated cleanup. Affected tests passed: three files and 31 tests in 42.86 seconds (`unitart/parity`, `unitart-pipeline`, `shared-merc-look`), with every AI/image call stubbed. No engine suite, golden replay or economy bench is warranted for this art instruction/tooling pass.

## Verdict

The corrected instructions pass the independent reviews and deterministic audits. Preserve the current art and stop for compaction. Regenerate only after the designer's next explicit request, using the [versioned-input handover](regeneration-handover.md). Visual quality and realized motion must be assessed on the later generated sprites; this text/code pass cannot certify images that have not been drawn.
