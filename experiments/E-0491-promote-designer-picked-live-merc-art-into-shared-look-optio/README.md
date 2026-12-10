---
id: E-0491
title: Promote designer-picked live merc art into shared look options
date: 2026-12-11
status: done
type: playtest
question: Can a designer-approved live merc set become an additional shared option with its exact concept retained for future inspiration?
verdict: Added the selected grey-wolf set as a seventh heavy two-hander option, preserving exact art and future inspiration.
decisions: [D-1103]
commit: 667b227ac
---

## Question

The designer, verbatim:

> i am currently playthroughing the game in /1/v5. As i playthrough, some arts i like i may ask u to put in the game yea? start with: Blider stonepaw rowanpelt's art, put as another option for two hander wolfkin male. each time i ask u to do this, do add the looks/concept into the table as well for future inspirations.

On identifying the grey wolf with the black half-cloak, gold-edged harness and oversized greatsword:

> yes grey wolf oen

Promote the latest matching saved set `m1-mxhupjj0`, named Blidger Rowanpelt in the source. Keep the original six wolfkin male Two-handed heavy choices. Add the exact look to the canonical concept table and the live inspiration pool. Existing lessons call for preserving identity, exact delivered bytes and source evidence; no regeneration is needed.

## Setup

Copy all 19 delivered WebPs and the effects sidecar under `wolfkin-man/two-handed-heavy-7`, with the exact written spec. Snapshot native PNGs, original inputs and existing read receipts in raw/. Retain historical check flags as provenance; the designer selected this version, so this promotion does not claim a fresh automatic quality pass. Check dimensions, alpha, effects sizes, byte hashes, shared selection and future table rebuild retention. No new image or model calls.

## Result

`wolfkin-man/two-handed-heavy-7` is installed from `m1-mxhupjj0`. All 19 WebPs (splash, four portraits and fourteen sprite frames) and the effects sidecar are byte-identical copies. The written spec is retained alongside the shared exports; native PNGs, original prompts, look/deal inputs, run log and existing reads are snapshotted in raw/. Assets commit: `8dcf39bb`.

The delivered source is 192 cm. Every sprite and portrait has alpha 0–255; the accepted splash’s original alpha is 0–254. This promotion keeps that splash unchanged and records this precise exception rather than declaring that it passes the stricter offline generation gate. Dimensions and all effects frame sizes pass. Historical source flags (hurt touching its source-cell edge, leisure size and weapon/feet placement) remain in the concept provenance; this is the designer’s selected art, not a new automated quality approval.

The six prior style IDs and their fallback assignment string are unchanged. Only the assignments for `cool guy` and `born leader` now select slot seven. Every other style table matches the previous catalog. The concept and complete appearance, costume, equipment and colours are added to `looks.json` and the live wolfkin-man inspiration table (45 → 46 rows). No prompt text changed. The builder retains the added option and a second rebuild is byte-identical.

V5 typecheck and all 17 tests in `shared-merc-look.test.ts` / `unitart/deal.test.ts` pass. The production browser lookup selects the new base, and all 19 images decode from the shared asset paths. The saved browser receipt and view are in raw/. No game-engine file changed; no full engine suite, WP golden, bench, AI call, regeneration or new visual review was run.

D-1103 point 1369 and AGENTS.md record the standing instruction to preserve both the approved art and the concept/inspiration row for each later request.

## Verdict

The selected grey-wolf greatsword captain is an additional shared option, with all earlier options retained and the concept available to future look writers. Exact source evidence remains available for later repairs without redrawing this approved version.
