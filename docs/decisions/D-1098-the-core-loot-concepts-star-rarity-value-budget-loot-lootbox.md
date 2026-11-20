---
id: D-1098
title: "The core loot concepts: Star, Rarity, Value, Budget, Loot and Lootbox"
status: accepted
date: 2026-11-21
decided-by: designer
supersedes: []
amends: [D-1089, D-1092]
superseded-by:
evidence: []
sources: []
---

## Context

Before the rarity table and the loot tables (step 4 of [loot-and-values-plan.md](../design/loot-and-values-plan.md)), the designer opened the core loot concepts to define them first.

## Decision

The designer, verbatim (2026-11-21):

> "ok next: we need to DEFINE core loot concepts first. Lets define them. First, there are STARS. then, there are RARITY, third, there are LOOT, and four, LOOTBOX. anything i miss?"

Claude suggested Value (the gold a thing is worth, what loot is counted in) and Budget (what a source hands the loot engine, the source deciding the gold split and any lean). Level could fold into Star or Value. The designer, verbatim:

> "ok VALUE is fine. and BUDGET too."

1. **The core loot concepts are six: Star, Rarity, Value, Budget, Loot and Lootbox.** Each one's definition is set with the designer next, one at a time.

The designer asked how loot is made from a budget. Claude described the settled pull (D-1092) and proposed the budget alone as the input: every value is pegged to a level, so a row's minimum and maximum budget do the level's gating. The designer, verbatim: "ok good."

2. **Loot takes a budget, no tier or level**: a row's minimum and maximum budget gate it; the rarity draw reads its source's difficulty (point 3).

Claude proposed base odds from D-0973's weights and an "increased rarity" per source. The designer, verbatim:

> "or rather, easy quest caps its rarity at rare. medium at epic. hard at legendary, nightmare at mythic. same for requests too. --"

3. **The difficulty caps the rarity**: easy up to Rare, medium up to Epic, hard up to Legendary, nightmare up to Mythic; requests the same. Claude's reading: a word takes its "+" tiers (Rare includes Rare+; Mythic includes Mythic+ and Mythic++), and the odds below the cap are the base weights (D-0973), rescaled.

## Consequences

- The definitions are recorded here as the designer gives them, then gathered in a loot design page.
