---
id: E-0508
title: Improve first-attempt unit art layout measurement and export procedure
date: 2026-12-12
status: running
type: lab
question: Can targeted generation layout and combined measurement fixes improve first-attempt unit art acceptance while retaining genuine defect checks?
verdict: Avoidable geometry and review failures corrected; merc continuation viable, thrall restraint visibility still unresolved
decisions: [D-1258]
commit: 305317363
---

## Question

The designer clarified the task, verbatim: "what i want u to do is to FIX the procedure" / "so future ones have better success rate". This pass prioritizes future first-attempt generation and delivery. It is not a bulk redraw or a blanket acceptance of previously held art.

## Setup

Use E-0506/hold-diagnosis.md and its immutable ledger as the baseline: at the last frozen audit 40/138 complete pairs passed, with 98 holds. Fifty stopped before vision (frame contacts, outer guide lines, source edges, alpha ceilings, relative-size coflags); 29 failed wide-attack coordinates, 13 visual/size checks and six read/schema checks. Four alpha cases originate in the exact native left splash crop (maximum254), not an encoder losing native255. Whole-image255 belongs to the portrait column. The initial explanation calling this encoder loss was incorrect.

Gracefully drain E-0505 and E-0506 at existing safe boundaries, retaining admitted pairs and receipts and disabling old future schedules. Separate Sol workers implement generation layout/prompt/crop fixes and combined-read/FX/export fixes. Code checks and saved-receipt replays come first. Preserve meaningful clipping, gear, identity, proportions, motion and restraint checks. Every generated asset version still gets at most one combined subscription Luna-medium vision call. Save original uncut images, complete prompts, specs, reference order, native and derived hashes, and all read receipts. Paid API budget is zero; new production uses subscription image generation.

Before any prompt changes, read docs/design/samples.md and the prior art prompt lessons. Render every changed full prompt variant, record word counts, and obtain a zero-context field review. Author a bounded representative fresh first-attempt pilot only after offline checks and coordinator review, with preserved successful and held outcomes. Compare the pilot with the frozen baseline without claiming a small sample establishes a universal rate. Resume bulk only with fresh versioned captures of exact untouched or proven partial inventory and the tested procedure, never by mutating frozen old queues.

## Result

Both old queues stopped safely; production-drain.md binds 3,044 untouched IDs and one deferred original pair awaiting its first review. No old draw schedule remains. layout-procedure.md records inset ground and silhouette space, scale-consistent reference figures, plain outer canvas and proportional splash fade margins. All 5,258 legacy prompt pairs remain byte-exact. New sheets are 116 words shorter. combined-review.md records the dedicated attack crop with invertible coordinates, unchanged geometric thresholds, crop-proven alpha-only export handling, and bounded read parsing. All four combined prompt variants are 250 words shorter; existing receipts and legacy prompts replay unchanged. prompt-review.md records the zero-context Luna read and the anatomy ambiguity it caught and resolved. Final prompt read verdict is PASS.

The merged v5 typecheck and 21 focused parity/spec-check/look-edit tests passed. Offline native fixtures preserve real edge/ground/gear failures. Exact coordinate transforms, four native crop alpha proofs and serialized export-tamper rejection passed without provider calls. No broad game suite or balance bench was necessary.

pilot-run.md and pilot-looks.json bind eight new looks selected before seeing any art: four mercs and four thralls spanning body, gender, kin, weapon and work cases. Exact frozen plan631c977c0ede7a7d37d2d920d8193c29406e8c5c8bac929efafacd9000a930b5 and preflight0baae5c490c4e45f2287d3b8711d4aec55542888b4d43c3f1def44943f97e6ec passed the live-style offline wrapper. The durable bounded pilot started its first actual subscription source request at Dec11 18:44:59.497689UTC (Dec12 01:44:59WIB). No rerolls or new bulk run are authorized by this pilot. All eight source pairs and eight single combined reads completed. None failed native layout or wide-attack coordinate validation. Four mercs returned passing booleans, but one orc merc's notes contradicted its motion flags; only three were unambiguous. The contradictory row was separately withdrawn while retaining all media and original outcomes. All four thralls were held for kit, clothing/restraints or anatomy. This pilot does not establish a production-ready thrall procedure. Preserve original receipts and outcomes; contradictory passes are excluded or withdrawn with separate evidence rather than rewriting their original results.

The next iteration foregrounded exact written outfit, kit and restraints, resolved generic implement aliases, and introduced one mandatory null-or-reason visual map so notes cannot contradict flags. Both earlier receipt formats remain exact. The second four-look cohort returned one unambiguous merc pass and three thrall holds: one celebration-frame hold later proven to be detached divider fringe, one ambiguous structural/material identification of visible cuffs, and one missing kit/restraints plus anatomy hold. Its eight native images and three real Luna calls remain preserved. No old image was reviewed again.

Inspection found the clean visual strip reduced each full 640×512 canvas to150px high, making worn parts only a few pixels wide. The final prospective grounded-visual-v1 replaces Image1 with horizontal alpha-cropped, common-scale clean exports and outside labels, capped at1.15MP. The checked cases render at1536×672, with silhouettes about227–254px instead of117–130px. Delivery WebPs do not change. A sidecar binds all14 inputs, transforms and final PNG; the receipt binds explicit image order. Attachment counts remain5normal/6withanatomy and one combined Luna call.

Restraint checking follows D-0913/D-1253 and the existing game-size outfit rule: readable pieces, count, placement, links, signature and visible material family; tiny ties, stitching and grain may be indistinct. Missing or wrong pieces/links and unclear basic structure still hold. The earlier ambiguous LIGHT receipt stays held; it cannot retroactively establish a pass. The final two-look fresh LIGHT/MIDDLE cohort generated its four source images, then stopped before vision on native edge holds. Native RGB inspection proved three detached divider pixels in LIGHT and 34 in MIDDLE, rather than clipped figures. The earlier Doctor also had four already-masked guide pixels separated from its sole by two transparent rows. divider-blend.md and check-divider-blend.py bind source color, registration, whole-component and clear-gap proofs; all three offline replays passed, all seven real-art or ambiguous negative fixtures still held, and every other pixel and original PNG stayed exact. Only fresh admitted-sheet hashes opt into this cleanup. No provider calls were made for these code replays.

After cutter commit f15385156, the final two retained pairs passed the bounded recovery preflight (plan753eaed252d157c597d8fbc689ddc0874a6163aa1fadbe411aeb3104af3a9d96). Each has its original source pair, nineteen gated exports and five ordered combined-review attachments. The two FIRST reads ran from20:45:19 to20:47:00UTC through the sole recovery runner: exactly two actual gpt-6-luna receipts, zero image calls, zero passes. TerminalSHA c978f79dfe277671d330beb4a3b12b3ea5f4bb5d4f7e329eafc9afb1677f037d and receipt-indexSHA c75ed43f7bcca4c5967a2c6914cdaa5a69b3df2b8d5cb9d1ca6b80b8dc1dbd3e bind the result. Both independently held unclear restraint visibility. LIGHT additionally returned ten FX advisories (haft head/base metadata); its native/height and primary wide-attack anchors passed. MIDDLE returned zero FX advisories. Neither is installed or reread.

The saved answers also exposed a reviewer scope error: generic requirements demanded separate combat gear for a tool attack and a floor tether on unlinked LIGHT cuffs. The authored LIGHT attack uses its bread peel and neither rest names a floor tether; MIDDLE uses mortar/pestle. A prospective criterion correction must bind attack items and rest links to the actual spec/pose. Original receipts and independent restraint uncertainty remain held. This correction does not establish a thrall pass.

Across all bounded cohorts: fourteen new characters, twenty-eight native images and thirteen actual combined vision requests. Four of five mercs were unambiguously accepted and media-first published; zero of nine thralls passed. One earlier Doctor never reached vision. No generated image was reread. The zero-provider production smoke rebuilt both final copies, reproduced exact divider/layout/receipt evidence and saved holds, checked all3,030 untouched IDs and one future preparation per kind. Source-native cleanup and clearer review evidence are proven; improved overall thrall acceptance is not. Continue the tested merc subset and keep thrall bulk paused rather than spending the remaining subscription on an unproven run.

## Verdict

Adopt the source-bound tooling corrections in D-1258. They remove proven processing and review-scope errors while retaining real quality holds and the one-call budget. The small merc sample supports cautious continuation; the thrall sample does not establish reliable generation of visible restraints. Preserve every original source and held receipt; do not clear uncertain art or redraw it automatically.

## Next

Finish the prospective authored-scope fixture and merc-only capture smoke, commit and push the tested procedure, then start fresh merc production. Thralls remain paused with their retained sources; any later source-design trial needs a separate bounded record and a new image version, never a second vision call on these images.
