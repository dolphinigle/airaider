---
id: E-0483
title: Merc look correction pilot with painted splashes and distinct magenta sprite poses
date: 2026-12-10
status: done
type: lab
question: Can eight corrected merc looks retain the painted splash style and show clear, purposeful differences across their sprite poses?
verdict: Eight subscription trials deliver the corrected splash and sprite style with distinct poses; source-edge warnings and two visible details remain for review
decisions: []
commit:
---

## Question

The designer, verbatim: "compacted. realign yourself and update main to latest. then im going to ask u to pilot the merc looks fix again, there were a big style mistake. specifically, your splash was using the "strong outlien" style but its updated not to since it clashes. the poses also have some redundancies and stuffs? so pls check, then pilot few tests (eg 8 mercs or something) so i can take a look if it looks good or not, on chatgpt pages. as usual, use subscription to generate images"

## Setup

Astra audits the prompt drift and recommends eight existing looks. Sol draws through the built-in Codex subscription image tool. Luna medium reads images after code checks. The pilot reuses the accepted transparent splash style and opaque magenta sprite workflow from the live game. Existing production is paused between phases and its restart timer is disabled. Source art and completed registry entries are preserved.

Findings cross-check. E-0437 restricts the ink line to sprite art. E-0462 establishes opaque magenta sheets and effect-free poses for sharpness. E-0448 and E-0450 show that paired motion needs explicit arm, leg or tool movement and delivered-size review. The pilot tests these lessons together.

## Result

**Eight looks, 16 initial subscription image calls, no retries or edits.** Sol drew all eight original transparent RGBA splash-and-face images and all eight opaque RGB magenta sprite sheets between 15:48:56 and 16:01:03 Jakarta on December 10. Native images remain unchanged. The live magenta key supplied alpha for the cutter. Every look exported 19 full-resolution WebPs, for 112 sprite poses, eight splashes and 32 portraits.

The frozen offline copy had restored obsolete splash ink, transparent sprites and short painted attack effects. Fresh inputs now reuse the current live renderer. The wrapper selects transparency by image role and the cutter accepts both keyed opaque sheets and archived alpha sheets. The template builder reproduces the full-size magenta guide. Explicit archival concise previews retain their recorded wording.

Pose corrections apply to their source classes. Work B uses the mechanical end of the same task instead of the splash gesture. Serious differs from the raised idle pose. Natural claws and transformed limbs stay anatomical. Crossbows use arbalest handling. Shield polishing and wire winding remain one task across their paired frames. E-0473 seed data carries the authored work corrections as well as the generated table.

All sixteen final prompts passed a zero-context Luna subscription read. Word counts are 645–737 for splash prompts and 1,438–1,514 for sprite sheets. Scoped TypeScript checking and 24 existing parity/pipeline tests passed, including opaque keying to all fourteen frames. The keyer smoke check preserved cyan and original source bytes. No engine suite or bench was needed for this art-tooling change.

| Look | Delivered assets | Duplicate pairs | Delivered clipping | Visual review |
|---|---:|---:|---:|---|
| northerner-man/cooking-4 | 19 | 0 | 0 | Pass |
| wolfkin-man/crossbow-3 | 19 | 0 | 0 | Pass |
| catkin-man/natural-weapons-2 | 19 | 0 | 0 | Pass |
| dragonkin-man/polearm-2 | 19 | 0 | 0 | Neutral/happy portraits similar |
| catkin-woman/cooking-5 | 19 | 0 | 0 | Pass |
| dragonkin-woman/lightning-magic-2 | 19 | 0 | 0 | Pass |
| easterner-woman/weapon-and-shield-2 | 19 | 0 | 0 | Thin sabre hard to read in active poses |
| southerner-woman/beast-form-2 | 19 | 0 | 0 | Pass |

The dragonkin's initial outfit flag referred to the designer-approved clothed bulge. The exact gallery read confirmed opaque coverage. The expression issue remains.

**Native source QA still holds.** All eight native reports retain cell-edge warnings, and the wolfkin report also retains a portrait-edge warning. Separate foreground diagnostics found zero top/side contact by the sprite figures and zero delivered canvas clipping. Exact gallery reads found every figure intact. The original warnings and failed publication verdicts remain in the records. No pilot was registered as installed, and bulk production remains paused pending review and resolution of source QA.

The paired silhouettes show measurable separation. Idle changes 18.84–33.01%, walk 34.19–43.94%, work 16.55–27.10%, rest 5.26–37.62%, wind-up/attack 75.18–90.82%, and idle B/serious 19.24–32.85%. These measurements support the visible action checks. The three matched earlier looks all increase work-pair and idle-B/serious separation. Individual animation quality remains for the designer to judge.

**The final gallery has 35 images.** Every merc has a splash PNG, four-face board, labeled pose board and looping preview. Three looks also have a matched earlier splash comparison. The wide attack keeps the same pixel scale and anchor as the other frames. Luna read the exact display assets. All 112 pose labels were checked against their target rasters.

A first read of transparent WebPs reported colored streaks hidden under alpha-zero pixels. PNG previews clear RGB only at alpha zero. Every alpha byte, every visibly nonzero RGBA pixel and composites on black, white and grey are byte-identical to the delivered source. Fresh Luna reads found no visible colored debris. Native sources and WebPs remain untouched.

The Page is https://chatgpt.com/space/page_ef3f5bbca0608191a4770a2c23215b34. All eight headings and 35 persistent image references were verified by reading the saved Page. Its live visual layout could not be inspected through this session's tools.

Rerunnable gallery export is `python3 experiments/E-0483-*/gallery.py`. Inputs and exact prompts are in `raw/<look-id>/`; measurements in `raw/final-delivery-audit.json` and `raw/old-new-motion.json`; display paths in `raw/gallery-manifest.json`; pixel proofs in `raw/gallery-alpha-proof.json` and `raw/gallery-label-proof.txt`; exact display reviews in `raw/gallery-*-review-*.txt`; upload receipts in `raw/page-uploads.json`.

## Verdict

The eight trials demonstrate the corrected splash rendering and readable, distinct sprite actions. The designer can judge the full set on the Page. The pikeman portraits, the shield fighter's thin blade and native source-edge QA remain open. All drawing and finite QA workers exited. Bulk timers stay disabled.
