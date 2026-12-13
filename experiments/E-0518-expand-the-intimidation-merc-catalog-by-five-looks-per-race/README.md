---
id: E-0518
title: Expand the intimidation merc catalog by five looks per race
date: 2026-12-13
status: done
type: lab
question: Can 45 new Intimidation concepts reach recruits while retaining existing assignments and valid fresh preparation?
verdict: All 45 additions can be selected and prepared, with all 92 original looks still assigned and the exact earlier selection as fallback.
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

## Verdict

An additive map can expand a shared work skill without changing the previous art while new sets are pending. Fresh art enters the supervised queue under D-1258 through D-1260.
