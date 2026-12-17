---
id: E-0554
title: Compare splash pose variety before and after full art
date: 2026-12-17
status: done
type: lab
question: Did switching to full art reduce distinct actions or remove mid-work and mid-swing poses?
verdict: Repeated gladiator drills predated full art. All 190 unstarted splash actions now differ, with 12 silhouettes and eight viewpoints.
decisions: [D-1273]
commit: 4e2b9a492
---

## Historical scope

[E-0555](../E-0555-review-individual-splash-compositions-across-the-roster-like/README.md) replaced the shape and camera constraints with the original merc cross-table review. Only nine requests had started. Use the new guide for all future work. The historical audit reads the catalog at `0b60902a6`.

## Question

The designer asked “pls check: with the full art thing are the poses also as varied as before? before we have many weird poses, like mid swing sword, mid work, etc”.

The designer clarified “no not the pose
the splash pose” and “the splashes you generate are samey compared to when i ask opus to make them”. The reference is “pls read the table detailing how the units were made for the original pass of merc splashes. that table is the gold standard, but missing vignette/background image”.

## What changed

`scope.py` pairs each E-0208 character twist, personality and kit with the matching final E-0213 splash. There are 540 distinct descriptions for 540 mercs, 80 explicitly low. The expanded E-0354 set has 810 for 810, 86 explicitly low. The same job can mean a completely different gesture. One smith blows soot off an upturned helm, another crouches to cool a lucky charm for a recruit. The original writer planned silhouettes within each table, then reviewed the same role across races. Carry that through to the new painted settings.

Comparing the first action clause at E-0501, immediately before D-1273 and at 4e2b9a492 shows the 283 gladiator rows went from 116 distinct actions to 16 and then 65. A gladiator pass had copied a few equipment drills into the splash before the full-art switch. The merc rows shared many action descriptions but did not change at the switch. The 1,225 noncombat thralls kept 165. The offline prompt also asked for a chest-height camera and a face turned to the viewer in every scene.

At 4e2b9a492, 63 installed combat cutouts and 107 installed combat paintings each used just 16 core actions. Noncombat had 113 across 328 cutouts and 118 across 332 paintings. WebP alpha is a proxy for delivery type. `gallery.mjs` placed 12 original mercs beside 12 pairs of thralls with the same skill and action text across delivery types. One subscription Luna medium read of the combined gallery saw a clear action or distinctive gesture in 4, 3 and 1 respectively. It highlighted the airborne dual blades versus two grounded fighters. This small comparison mixes identities, roles, gear and restraints. It cannot isolate the effect of the full background. No Astra vision or image generation for this comparison.

## New directions

The stopped E-0548 queue left 190 untouched source holds with no admitted splash, comprising 44 combat-class and 146 other thralls. Other jobs already have their splash or a saved request. Two authors revisited their proposed actions against the merc tables. An independent text review made 17 further corrections for reach, kit, expression or character. See the [shared authoring guide](../../v6/tools/merc-looks/splashes.md), action and trade tables at `0b60902a6`.

The 190 actions span 141 work moments, 29 combat moments and 20 quiet ones. All 129 represented groups have distinct views and body shapes within the revised siblings. The camera can look up, down, from near profile or eye level, on either side. An orc animal handler perches sidesaddle on a rail with ankles together and wrestles a strap through its buckle. A swordswoman springs across a canyon gap, slashing a reed screen diagonally. The prompt puts the moment first, leaves her gaze free and still frames the entire figure, gear and face. A cold Luna text read correctly identified the actions and cameras. We clarified the full-body line and specified painted space for lowered poses.

These checks concern the directions. They do not guarantee the resulting paintings follow them. Run the makers with `node v6/tools/thrall-looks/build-table.mjs --check` and `node v6/tools/merc-looks/build-splashes.mjs --check`. Run `v5/node_modules/.bin/tsx experiments/E-0554-*/check-splashes.mts --save --frozen` on the production host. Omit `--frozen` without the sealed runtime. The test renders all 190, checks live and frozen prompt equality, unchanged expression and restraint clauses, unchanged settings, identical sprite sheets, a future merc fixture and negative variety cases. The previous E-0552 audit now reads its historical result at 4e2b9a492.

The median splash prompt rose from 701 to 707 words. Ranges were 638–770 and 641–775. Sprite prompts are byte-identical at 1,076–1,701 words. The square layout, four portraits, complete background, clothing, identity, equipment, all 14 sprite poses, all mappings and previously prepared requests stay intact. New merc and thrall IDs need their own authored splash before either builder will accept them.

## Production

The E-0548 service uses `thrall-splashes-v3.py run` and the policy in `raw/recovery-v2/thrall-splashes-v3.env` under E-0548. Its SHA-256 is `9167a0473a6efab0acb9d5a033210c54796eacd5e33d1bbcd241649f1e0d9207`. Preserve the three snapshots and launchers, the original runtime, the bridges and the digest-bound direction helper. Never repeat the snapshot. The bridge changes only new splash instructions and their manifest before admission. Sheet-only jobs use the original splash. No new jobs or additional calls were added. The first live Sol request for orc-man/thrall-smithing-5 matched both tested prompts and the new policy. Use the E-0548 service and monitor for continuation.
