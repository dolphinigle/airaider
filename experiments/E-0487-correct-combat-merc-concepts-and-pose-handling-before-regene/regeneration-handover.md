# Regeneration handover

## Stop condition

Do not generate images in E-0487. The designer will compact, then explicitly ask for regeneration. E-0450 `raw/draws/pause` records this requirement. The production service is stopped and E-0473's timer remains disabled.

## What remains authoritative

Combat has six concepts per race/gender/fighting-style group, 504 groups total. Existing images, raw native PNGs, candidates, prepared prompts/specs/templates, review receipts, installed media and registry entries remain available. Earlier style provenance stays in `v6/tools/merc-looks/render-status.json`; old-style full-set rerolls remain deferred unless requested. Work-skill production remains paused.

Fresh splashes and faces use the accepted E-0483 rich painted transparent rendering through the current live splash renderer. Sprite sheets use its opaque flat-magenta template, bold ink and effect-free physical poses; key the result with the current magenta keyer. Avoid the explicit archival concise-preview branch. Splash and face visual review stays pending. Sprite height, effects anchors and visual quality stay one combined Luna medium subscription call per generated asset version, after code checks.

## Resume with corrected inputs

Use E-0487's final per-ID instruction-change evidence to separate splash/face identity changes from sprite-only instruction changes. Verify final source/prompt hashes before deciding the new batch. A changed instruction is not evidence that an existing image visibly fails.

`prepare.ts` preserves complete existing work directories and `production.py` skips already-prepared inputs. Simply restarting the old queue can therefore reuse stale prompts. For an explicitly requested replacement, prepare into a fresh version-specific directory and freeze its ID, role, prompt, source, reference and template hashes. Preserve the old directory intact. Native pairs, holds, candidates, attempt markers and unresolved provider responses require receipt-aware recovery; do not overwrite or silently retry them.

Use the ordinary undrawn selector only for genuinely never-drawn IDs with fresh preparation. Replacement generation must use the explicitly approved replacement set and versioned directories. A sprite-only replacement should reference the kept splash unless a corrected face identity or separately approved splash fix requires a new reference. Do not repeat an old receipt against changed pixels or prompts.

Separate generation/review from publishing replacements. Publish only the exact new reviewed files with their matched metadata. Retain the previous game-ready assets and registry provenance while arranging a versioned replacement; do not overwrite the shared canonical store blindly. Keep the current stable installer lock and media-before-registry checkpoint order.

## Evidence

E-0486 records the original shortcomings. E-0487 records corrected instructions, deterministic counts, source hashes, rendered prompts, independent review and validation. Read `docs/now/2.md` and the final E-0487 verdict before resuming. No images have been generated to validate the new directions yet.
