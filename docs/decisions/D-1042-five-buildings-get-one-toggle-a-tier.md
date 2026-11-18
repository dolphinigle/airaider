---
id: D-1042
title: "The Hunter's Lodge, Workshop, Tailor, Smithy and Training Ground toggles: one a tier"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-0303]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

The Effectiveness split (balance-numbers.md "The target split over the sources") counts one toggle a tier from tier 2 on a production building: 25 at Lv 11, 35 + 35 at Lv 16, 45 + 45 + 45 at Lv 21 (D-1023, D-1040). Six production buildings' toggles in the goods ledger (`docs/production-chains.html`) did not sit one a tier: the Hunter's Lodge T2 / T3 / T3, the Workshop, Tailor, Shrine and Laboratory T3 / T3 / T4, the Smithy T3 / T4 / T4. Those buildings missed the split at the tier with no toggle.

## Decision

The designer was shown the table and said, verbatim:
- "shrine and laboratory are fine because they are endgame buildings. lets fix the rest. propose fixes."
- On the proposal: "smithy is deifnitely misplaced stone, fix it. beasts to hunter lodge is good. leather to workshop is good. soap is a mistake yea, soap is T2."

The toggles, as accepted:

| Building | Tier 2 | Tier 3 | Tier 4 |
|---|---|---|---|
| Hunter's Lodge | Snares (rope) | Cage Traps (cages) | Hunting Hounds (beasts), new |
| Workshop | Leather Aprons (leather), new | Iron Tools (iron tools) | Steel Tools (steel tools) |
| Tailor | Fulling (soap), moved down from tier 3 | Patterns (parchment) | Steel Needles (steel tools) |
| Smithy (opens in tier 3) | none | Smith's Gloves (gloves) and Whetstones (stone), moved down from tier 4 | Fire Forge (fire essence) |
| Training Ground | Training Dummies (planks), new | Armed Drills (practice weapons) | Steel Drills (steel tools) |

- Hunting Gloves (the Lodge) and Blueprints (the Workshop) are dropped. That was Claude's part of the proposal, shown to the designer in the same table.
- The Shrine and the Laboratory stay tier 3 / 3 / 4.
- **The Training Ground.** The designer was asked "do you want T2 Training Dummies (planks) added and Manuals dropped, or leave it as it is?" and said, verbatim: "yes do that." Manuals (parchment) is dropped.

## Consequences

- **D-1043 amends this record** (the same day): parchment is a tier-2 good, so Blueprints and Manuals are the Workshop's and the Training Ground's tier-2 toggles (Leather Aprons and Training Dummies are not added); the Tailor's tier-3 toggle is Iron Needles; the Smithy's Whetstones became Casting Molds on clay. The table above is as first accepted.

- `docs/production-chains.html` is changed and ported to `v5/src/engine/data/ledger.json` (`npm run port-data`). The toggle draws in balance-numbers.md are re-derived.
- The Production Chains artifact is republished from the page after the merge.
- A save that holds a dropped toggle's node is not migrated (no save compatibility before the first release).
