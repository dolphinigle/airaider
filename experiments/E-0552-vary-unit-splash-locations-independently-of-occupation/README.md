---
id: E-0552
title: Vary unit splash locations independently of occupation
date: 2026-12-17
status: done
type: lab
question: Can the concept maker stage the same job in distinct places and detect a repeated venue despite different prose?
verdict: 49 gladiators use 15 places across four combat skills. All sprite prompts are unchanged.
decisions: [D-1253, D-1273]
commit: 0090f6187
---

## Question

The designer said “for thrall backgrounds, i notice many are arena only??? pls vary the backgrounds? even for arena thralls it can be varied wildly right? colosseum, jungle fight, their cells, etc” and “pls add to the pose/concept maker to vary the location and add a variety checker for it too”.

## Setup

At the stop, 229 of 560 recovery jobs had terminal receipts. All 49 combat rows in the E-0550 list were still unprepared. Each had different prose but described an arena, which the earlier test required. Keep the gladiator role, kit and sprite drills. Choose the place separately and match the splash action to it. Check the actual catalog, rendered production prompts and unchanged sheet bytes. No additional draws or vision calls.

## Result

The 49 staged thralls have 15 settings. Five are in jungles, four each in colosseums, cells, mines and coastal scenes. The rest use salt flats, moors, canyons, flooded temples, ships, rooftops, manors, frozen lakes, graveyards and catacombs. The four skills use 9–12 locations apiece. No race and gender combination repeats a location across these 49. Each has a matching splash action. A woman with a mace stands with her ankles close together in a cell, the afternoon light revealing a crown scratched in the wall. A caster braces a carved seal against a blow above a rain-soaked jungle bridge.

The builder keeps previously drawn and prepared rows. E-0550’s original checks reproduce its historical catalog. For brand new IDs the shared dealer chooses distinct compatible places for siblings and preserves required props. The checker groups aliases such as arena and amphitheatre. These are authoring constraints chosen for this cohort. Require at least 12 families overall, no more than five rows per family, at least eight places per class and no more than two of any one place per class. A landmark check ties the 15 labels to the scene text. This checks art direction, not the generator’s eventual visual interpretation.

The production splash prompts changed from 681–777 to 676–770 words. Every matching sheet prompt is byte-identical at 1,076–1,614 words. The audit checks 49 full prompt pairs. A text-only Luna read covered the jungle and part of the cell example. The cell’s full setting and ankle restraint were also checked in the prompt text. No new vision pass or additional draws.

## Reproduction

- Run `node v6/tools/thrall-looks/build-table.mjs --check` and `node v6/tools/merc-looks/build-splashes.mjs --check`.
- Run `v5/node_modules/.bin/tsx experiments/E-0552-*/check-scenes.mts --save` for the distribution, prompt pairs and negative fixtures. The checker rejects an arena with several different names, missing tags, relabeling an arena as jungle, and 49 differently described colosseums. The fresh-location dealer was also exercised with 12 gladiators, eight smiths and 20 archers. It kept the required props and gave deterministic results in reverse input order.
- The offline handoff fixture `check-locations-v2.py` runs against the original E-0548 seal. It preserved two started jobs and verified scratch preparation and the new snapshot’s write-once behavior. The real handoff found zero started combat targets and rendered all 49.

## Live queue

The E-0548 monitor and recovery service continue. The service now uses `thrall-locations-v2.py run` with the policy digest from E-0548’s `raw/recovery-v2/thrall-locations-v2.env`. Snapshot SHA-256 `701d09492c86a4051fa5e15ce59aaf2f5f7c9f1648eb7cb9ace766dae3b685c1`. Keep the previous snapshot, the launchers, capture, evidence and queue. Do not repeat either snapshot or start another worker. Only new preparations for these 49 IDs receive changed prompts. Existing jobs retain their saved inputs.
