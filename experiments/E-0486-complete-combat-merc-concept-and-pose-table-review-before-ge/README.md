---
id: E-0486
title: Combat merc concept and pose variety audit before generation
date: 2026-12-10
status: done
type: research
question: Do the existing six-look combat concepts and pose plans provide meaningful variety and suitable archetype assignments?
verdict: Concept variety is broadly sound; pose handling and some archetype assignments have concrete issues, so the existing table is retained without a blanket pass
decisions: []
commit: 85af0dec8
---

## Question

The designer clarified the requested scope, verbatim: "i dont need to revise it, but you should check the varieites etc". Audit the existing concept and pose tables, including semantic repetition and archetype fit. Preserve existing designs and images. Generation remains paused during this audit.

## Setup

Read-only Sol reviews of current catalog, style mapping, rendered pose plans and prior E-0484 audit. Deterministic full-table counts plus concrete semantic spot-checks. No image generation, paid API or vision calls. Earlier findings on per-table repetition, animation motion and template semantics inform the review. Any proposed corrective edits are reported separately.

## Result

All 504 groups / 3,024 mapped slots have been covered. Current concepts and poses are unchanged. Sol performed textual/structural checks; no image or vision calls were made.

- Every group has six distinct briefs and splash directions, three to five body families and four to six wardrobe families.
- Exact face prose repeats within 116 groups. Dark palettes are heavily black, with distinct accent/gear treatments.
- Strong archetype mismatch samples include Northern men's Dual wield villain assigned to a gentle grain harvester and Northern women's Holy villain assigned to an earnest paladin despite more suitable existing concepts.
- Kit-normalized motion checks expose 35 groups where all five non-stock slots share the same attack and wind-up family. Common animation directions alone are not a failure.
- Rendered pose plans contain 31 launcher-as-throw and 29 worn-kit-as-handheld instructions. Another 31 floating-kit directions merit review for conflict. Six groups repeat serious movement across all five non-stock looks and three repeat victory. Full IDs and scope are in the reports below.

See [concept audit](concept-audit.md), [pose audit](pose-audit.md), and their reproducible scripts. Source fingerprints are in [source-hashes.json](source-hashes.json); full counts and rendered slots are in `raw/`.

Generation stopped cleanly. Its final checkpoint published saved, verified results before the audit. Already generated art, preparation files and previous receipts are retained. Old retained briefs can differ from the current renderer, so the current-table audit does not retrospectively certify or reject those images.

## Verdict

Keep the current concepts. The audit finds useful variety but does not give the pose table a clean pass. Targeted future corrections should address launcher and worn-kit handling, weaker archetype fits, and repeated facial identity before expanding production. Common idle/walk instructions and shared style-appropriate strikes are not automatic failures. This audit makes no catalog, assignment or prompt changes. Generation remains paused after reporting, with previous art preserved.
