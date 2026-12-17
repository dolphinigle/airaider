---
id: E-0550
title: Dark fantasy designs for undrawn recovery looks
date: 2026-12-17
status: done
type: lab
question: Can the still undrawn thralls carry a distinct dark fantasy design in both outfit and setting without changing any existing art?
verdict: All 210 eligible designs have distinct clothing details and full painted settings. Other looks, poses and assignments are unchanged.
decisions: [D-1253, D-1273]
commit: 63a0f527d
---

## Question

The designer said “btw do fix the table: not enough dark fantasy esque designs. pls update the ones we havent made yet”. Give these characters specific visual ties to their trade and the darker parts of their world. Keep their identities, expression, build, work, combat, clothes coverage and bindings intact.

## Setup

The E-0548 v2 queue drained at 214 of 560 terminal receipts. Freeze the list of 210 thralls whose first splash was held, with no admitted splash, no installed set and no replacement directory. Preserve 135 other unstarted rows with an existing splash, one prepared job, previous attempts and every completed set. No merc qualifies. Use a distinctive garment detail that survives at sprite size and a related setting on the painted splash. Keep the action separate. Check the rebuilt catalog against the previous revision, every target against its actual rendered prompts, and the original assignment and pose tables for drift. No extra image or vision calls.

## Catalog and prompt checks

Run from the repository root with `node v6/tools/thrall-looks/build-table.mjs --check` and `v5/node_modules/.bin/tsx experiments/E-0550-*/audit.mts --save`. The audit compares to the pre-edit catalog in `63a0f527d`. It renders both production prompts for each affected look with the inset gear profile. The optional save writes only to the ignored experiment directory.

Each of the 210 designs has a different garment detail and setting. The 49 combat scenes stay in the arena. The first drafts relied on printed emblems and often repeated the action in the scene field. The second pass used actual materials, bindings and garment construction and gave the setting its own description. The Northern smith has giant sinew along her tunic edges and a blue forge beneath a frost giant’s jawbone. A Western arena magician wears a broken halo of shroud cloth against a fresco of erased saints. The Southern nature worker wears coral toggles in a greenhouse built inside a fossil reef.

Across 21 skills, the median splash prompt went from 692 to 704 words and the median sheet from 1,148 to 1,158. Splash prompts range from 638 to 777 words and sheet prompts from 1,076 to 1,702. The roster, all 11,340 disposition assignments, pose pairs, restraints and retained art are unchanged. The existing table audit continues to report 94 distant disposition matches and four restraint quota deviations.

## Handoff

The text-only Luna reader checked a complete smith and arena melee pair for coherence. Automated checks cover all 210 and verify the exact square canvas, 3:4 left panel, outfit in both prompts, scenery confined to the splash, and unchanged lines outside the setting and clothing. The sealed runtime rendered all 210 with the same word ranges as the current builder. No gallery or second vision pass.

The service now invokes E-0548's `resume-catalog-v1.py` with the digest in `raw/recovery-v2/thrall-catalog-v1.env` under E-0548. The one-time snapshot already ran. The policy SHA-256 is `681cd9640843adbe35ae4c4b009b8db9b2e5ed0299098eb7dd767d29704c53f3`. It binds the sealed recovery capture, target list, source catalog, launcher and bridge to the 210 exact rows. Only fresh full replacements receive the new concept. A prepared job keeps its saved request, even across restarts. The scratch test `check-catalog-v1.py` exercised a preparation, wrong source hash, already-started ID, and unrelated edit. Preserve the original worker, runtime and capture. Use the E-0548 monitor and service for normal restarts.

The new launcher loads worker helpers before entering the previous run function. During the first start, the helpers inherited system Node and the TypeScript loader exited before the first new concept could be prepared. The unit now selects Node 22 before importing the worker. A clean service environment rendered all 210 rows. The first attempt published the six pending sets and made no request against the new table.
