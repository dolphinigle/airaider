---
id: E-0501
title: Varied splash action scenes across merc and thrall look tables without regenerating art
date: 2026-12-11
status: done
type: lab
question: Can work and combat action plus separate authored vignettes broaden the full shared splash tables without changing existing art or sprite rules?
verdict: All 6410 looks have separate pose and vignette columns; independent review and merged code checks pass with existing art preserved
decisions: [D-1254, D-1255, D-1256]
commit: 119650706
---

## Question

The designer requested work and mid-attack poses as another dimension of variety, then vignettes in most table entries. They accepted the E-0502 pictures and asked: "ok pls update the entire concept / splash etc table with vignettes. it should be a separate column. so the splash now has two things: the pose and the vignette". Existing art stays unchanged; new settings may cover nearly the full panel and fade near its edges.

## Setup

D-1254 to D-1256 preserve the exact rulings. Reuse the live session's ArtSpec.vignette string and writer/edit plumbing from D-1103 points 1400–1401. E-0041 supplies the fixed-style and pose-variety lessons; E-0487 supplies source preservation; docs/design/samples.md applies before changing prompts. The bounded E-0502 trial is a separate record: this table pass makes no more image or vision calls.

One Sol authors source builders, per-ID scenery and pose changes, deterministic catalogs, the full CSV and audit. Another integrates canonical prompt fields and renders the complete changed prompt variants, preserving sprite rules and reporting word counts. An independent read-only Sol verifies exact tables, exports, prompts and frozen original sources. The unreviewed first draft and earlier captures remain in raw/draft-reports-v1 and raw/before-v1, not as competing current tables.

## Result

All 6,410 concepts now have separate nonblank pose and vignette columns: 4,520 merc and 1,890 thrall rows. The [complete table Page](https://chatgpt.com/space/page_eb399e3b7d6c81919a5212a03edceaf1) has a preview and the exact 3,499,741-byte CSV. [Table export](table-export.md) gives the local CSV and reproducible commands; audit.json and concept-diff.jsonl record every changed field and retained-art evidence. CSV SHA 9e1398bd75c4f870a65825f1c5d9eb9ca8d0792e67911fad505fc04c7808a1c4 was confirmed on upload and Page readback.

There are 4,821 broad painted settings and 1,589 compact settings. Every 882 merc group and 378 thrall group has at least two settings. The diversity floor changes a deal only when an entire group converges to one setting; no group ID is patched. 593 splash poses changed: 361 working and 232 combat moments. The other 5,817 poses remain exact. Quiet moments remain varied. All mappings, identities, clothes, equipment, complexion/fur/scales, restraints and sprite motions are unchanged. Stock and the two designer-approved options gain a proposed vignette column only, preserving their original specs and images. Both JSON files remain below 10 MB.

The canonical future spec has poses.splash for the action and vignette for the painted setting; no scenery is appended to the pose. The default is broad, fading at a narrow outer rim, with compact authored settings respected. Full-body and low-posture framing remain readable; face portraits have no vignette. The sheet uses the splash only for the character design and follows its own named cell props. A changed concept never queues a redraw. Later first-attempt generation needs a fresh source capture; the stopped frozen E-0499 runtime is not silently reused.

All 5,258 renderable prompt pairs match their frozen final index in raw/render-v5/index.json (SHA 6ac367467ba6007b487be7bed397b6d8563ef933d902d2c173c0446549c6ae7a); the post-freeze v6 recapture matches. Every sheet prompt remains byte-equal through the same renderer. The live 74-file capture and its before/after word counts are in raw/live-prompt-render-v4. It records Firoz look writer 2812→2864 words, sprite-only writer 1797 unchanged, splash 704→753 and sheet 1530→1526; system instructions and archival concise examples remain exact. The full catalog ranges are in table-export.md. The sheet's four-word reduction only clarifies reference gear versus named cell props; sprite ink, opacity, FX, grid and motions remain unchanged.

The [independent review](../../docs/reference/splash-vignette-table-review-2026-12-11.md) passes all 6,410 CSV/diff rows, all 5,258 prompt pairs, 32 changed and 14 retained sampled concepts, the complete field cold read and 426 frozen runtime /38 stock-media paths plus original pilot inputs/images. No review blocker remains. E-0502 image receipts remain exact, including their historical automated fade holds and measured alpha disagreement; the designer accepted the pictures. No broader/larger image set was drawn.

## Verdict

The complete authored tables and independent review pass. The merged v5 typecheck, isolated offline preparer typecheck, and 21 focused parity/spec-check/look-edit tests passed. Builders and full exported/renderer invariants passed; no broad game suite or balance bench was needed. Existing pixels and sprite poses remain unchanged. This pass adds no image generation beyond the separately accepted E-0502 trial.

## Next

Generation remains held. Any later authorized first-attempt continuation uses the new separate vignette field in fresh preparations and preserves all earlier images and uncertain attempts. E-0499/merc-handover.md gives the untouched subset and source/version requirements. The full CSV and preview are delivered on the linked ChatGPT Page.
