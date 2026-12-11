---
id: E-0501
title: Varied splash action scenes across merc and thrall look tables without regenerating art
date: 2026-12-11
status: running
type: lab
question: Can work and combat action broaden splash variety across the full shared catalogs without changing existing art or sprite rules?
verdict: Designer accepted the two-splash trial and requested full separate pose and vignette columns; final table review in progress
decisions: [D-1254, D-1255, D-1256]
commit: ea9100e9d
---

## Question

The designer wants occasional real work and combat action in merc and thrall splashes, alongside quieter poses. The full tables may change, but no images are to be regenerated. D-1255 additionally requires authored vignette proposals in most rows, including quieter poses, from small surroundings to larger painted room or outdoor fragments with objects. A default renderer instruction alone is insufficient. Verify concept variety, physical job/weapon fit and prompt compatibility without drawing.

## Setup

D-1254 and D-1255 preserve the designer's exact instructions; the other live session's shared vignette rule is D-1103 point 1400. E-0041 supplies the earlier lessons: varied poses with the accepted style kept word-for-word; complete figures and their props stay inside the splash crop. E-0497 distinguishes delivered drawings from accepted sprite sets. Read docs/design/samples.md before prompt edits.

One Sol edits the authoritative merc/thrall table sources, rebuilds the tables, records per-ID splash differences and audits action categories/phases, silhouettes, support props and group diversity. A second Sol updates conflicting live writer/image instructions and renders touched variants, preserving sprite rules and reporting prompt word counts. A final independent zero-context reader checks the resulting table sample and complete prompts. Checks are code-only; no paid API, subscription image or vision request, image edit, reroll or runtime art replacement.

Preserve all frozen E-0492/E-0497/E-0499 inputs, captures, native files and receipts. The stopped merc queue is held while its terminal inventory is recorded; changing a table does not restart it or enqueue existing art for redraw. Full catalog review includes merc work skills and fighting styles and thrall top skills, retaining their current mappings, thirty dispositions, kin appearance, complexion, restraint and hotness rules.

## Result

The designer accepted the E-0502 images and resumed the full catalog pass under D-1256. The full-catalog drafts remain unreviewed until the final source and prompt audit passes. draft-checkpoint.md, draft-audit.json and draft-concept-diff.jsonl preserve the current state and per-ID authored changes. Explicit proposed settings occur in 1,032 of 1,530 merc work looks, 2,057 of 2,486 merc fighting-style looks, and 1,253 of 1,890 thrall looks. Archived merc combat fallback rows retain their original art and have 31 explicit staged rows of 504. Existing mappings and retained art are unchanged. Merc whitespace is compacted; both catalogs remain below the repository's file cap.

The stored action remains separate from splashScene.setting and splashScene.props. Their current render-time join is the pre-separate-field contract. The other live session is adding a canonical vignette field; on integration, keep poses.splash as the pose and map the authored setting/props into that field. Do not silently rewrite the frozen trial inputs to match a later schema.

The draft table rebuilds reproduce the recorded bytes, the thrall table audit retains all 11,340 disposition mappings, and 4,385 affected prepared prompts were captured without image calls. Sprite prompts from baseline and revised concepts match through the same renderer. The independent reader found and authors corrected early physical and variation issues; full-catalog final review remains pending. The bounded E-0502 trial has separate independent prompt preflight and is authorized to draw two fresh splashes only.

## Verdict

Pending.

## Next

Finish the entire table with separate pose and vignette columns, broader painted settings alongside smaller variants, canonical ArtSpec.vignette integration and independent review. The E-0502 pictures remain unchanged; this authoring pass makes no more image calls or redraws.
