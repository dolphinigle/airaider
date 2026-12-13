---
id: E-0518
title: Expand the intimidation merc catalog by five looks per race
date: 2026-12-13
status: done
type: lab
question: Can 45 new Intimidation concepts reach recruits while retaining existing assignments and valid fresh preparation?
verdict: All 45 first attempts finished, with 28 installed and 17 held. All 92 prior looks remain assigned.
decisions: [D-1265]
commit:
---

## Question

Can the art catalog add five genuinely different Intimidation concepts per race, with lead archetypes for each, while keeping every existing look and the recruit's original fallback?

## Setup

From the repository root, run `v5/node_modules/.bin/tsx experiments/E-0518-*/audit.ts`. The audit compares the expanded catalog and resolved mappings with `c8c661942`, checks identity and assignment coverage, and renders 45 splash and 45 inset sprite prompts into a fresh directory under `raw/`. Run `node v6/tools/merc-looks/build-splashes.mjs --check` for deterministic splash authoring. Run `npm run -s typecheck` and `npm test -- test/shared-merc-look.test.ts` from `v5`. These commands make no provider requests.

## Result

- The catalog gained 45 distinct looks and retains all 92 original Intimidation looks. Each race gains five, alternating a three-to-two split across men and women. Each addition has 10 assigned canonical archetypes. All 2,295 existing eligible combinations still resolve, 450 select an addition, and all 92 prior looks retain their own direct assignments. The exact base mapping is preserved, including both designer-approved looks.
- The table has 18 work, 16 action and 11 quiet splashes. There are 36 broad painted settings and nine compact settings. A Northerner ice warden probes a frozen fjord crossing, an Orc claim binder holds an uncertain boundary beside a lime-road shrine, and a Dragonkin fire marshal shuts an incense vault vent.
- All 90 prompts prepared with the inset layout. Splash prompts have 643–709 words and sheet prompts have 1,191–1,254 words. Settings and splash poses appear only in splash prompts. The sheet prompts retain their ink, effects and magenta background instructions. The deterministic splash rebuild passes and retains approved and individually authored rows.
- A second reader caught a tail instruction that absorbed the preceding body description and swatches that fell back to taupe. The new rows now delimit body and tail descriptions, bind each color name to an explicit swatch, and use the renderer’s compact framing cue on nine settings. The final prompt audit checks the exact tail cue on all 15 tail-bearing looks, all 135 palette swatches and all 45 vignette framings.
- The E-0473 style rebuild retained all 45 authored rows verbatim. The E-0450 historical rebuild retained the same rows using its original `b3197e515` archetype data. With the current roster, the historical builder stops at the newer Brainwashed temperament before writing its tables.
- Typecheck and all 11 focused tests passed. The runtime tests cover an installed addition, a pending addition, a new set with absent files, the exact earlier shared set, stock fallback and the existing designer-approved work art.

## Production result

The priority run used four workers and the `obvious-defects-v1` review policy. All 45 looks reached a terminal result on Dec 13 by 16:48:47 UTC. The queue saved 90 source request receipts and 43 combined review receipts. Twenty-eight passed and were installed. Seventeen remained held: two at native gates, eleven on standing scale, three on wide-attack anchors and one on invalid review JSON.

| Race | Installed | Held |
| --- | ---: | ---: |
| Northerner | 3 | 2 |
| Westerner | 3 | 2 |
| Easterner | 3 | 2 |
| Southerner | 3 | 2 |
| Wolfkin | 2 | 3 |
| Catkin | 4 | 1 |
| Elf | 3 | 2 |
| Dragonkin | 2 | 3 |
| Orc | 5 | 0 |
| **Total** | **28** | **17** |

Final publication at 16:53:35 UTC was verified on both repositories. Media commit `b593ffc03f23fe6739aa52c02135d6c3869ff33b` and registry commit `c6cbea3d977e99936c0fe8c4ce3638c65d681f02` contained the 28 sets. The [production proof](../E-0508-improve-first-attempt-unit-art-layout-measurement-and-export/raw/v9-production-proof/final-publication.json) reconciles all 45 outcomes and verifies 588 exact remote delivery files. All held inputs and receipts remain available. The four-worker queue continued processing ordinary mercs, with new saved receipts after the final priority result and an independent monitor check at 16:53:30 UTC.

## Verdict

An additive map can expand a shared work skill without changing the previous art while new sets are pending. The first pass installed 28 distinct additions through the supervised queue.
