---
id: D-0871
title: A production tile runs one recipe, picked with the good; tea and meal recipes trimmed; mushrooms gathered at the Hunter's Lodge
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A tile making a good with several recipes draws from the first recipe in the goods list whose inputs are all in stock (`base/tiles.ts`): a hidden priority the player never sets or sees. Claude offered a per-recipe allow toggle. The designer, 2026-11-16, verbatim, in order:

> i think the current system is fine. i think just need ability to allow/disallow recipes for auto assign. for items with multiple recipes (eg oil from flower or fish), how do you choose which one?

> ok thats not good. I think what you want to do is have multiple versions of a production building when multiple recipes exist. eg for oil, you can make a flower -> oil tile or a fish -> oil tile. what do you think? worst offerender is meal with 4 recipes right? any other bad offenders?

Claude agreed and listed the 13 goods with several recipes: meal 4, tea 3, the Pasture's milk, wool, meat and hides 2 each (fed vegetables or grain), and 2 each for games, parchment, basic clothes, fine clothes, iron, oil and spirits. The designer, verbatim:

> (1) change tea: disable the herb + water + milk recipe. (2) for meal: change recipe to either vegetables + meat + fish, or vegetable + mushroom + fish or vegetable + meat + mushroom. Add new hunter lodge item: mushrooms. add new recipe for beer: mushroom + pottery works too. what else do you think mushroom can be used for?

## Decision

1. **One tile, one recipe.** A good with several recipes at a building is several tile picks, one per recipe ("oil ← flowers", "oil ← fish"). A tile draws only its own recipe's inputs; short of them it is skipped as now. Both UIs name the recipe on the tile and in the picker. The Auto tiles research places the recipe tile whose inputs are in stock, the cheaper first (Claude's reading).
2. **Tea:** herbs + juice, or herbs + honey. The herbs + water + milk recipe goes.
3. **Meal:** vegetables + meat + fish, vegetables + mushrooms + fish, or vegetables + meat + mushrooms. Fruit leaves the meal.
4. **Mushrooms,** a new good gathered at the Hunter's Lodge (Hunter, Survival). Tier 2, raw, perishable, food (Claude's reading, as fish and meat); in winter it is not gathered, as the Lodge's other food.
5. **Beer:** grain + pottery, or mushrooms + pottery.

## Consequences

- The picker grows where recipes are many; the Pasture's feed (vegetables or grain on four goods, 8 tiles) is the largest and is left as it is until the designer rules.
- Fruit keeps juice, wine and the Food need's tier-2 serving; it loses the meal.
- Mushrooms' other uses are open (Claude's suggestions put to the designer). Their tile price, skill gate and value are the builder's and the balancer's, from the same rules as every gathered good.
- `design/base.md` (the Hunter's Lodge row, the meal line "any three of vegetables, meat, fish and fruit", the winter food list) follows this record. D-0869 (meat and hides only at the Pasture; the Herbalist Lodge) is put back to the designer: this record keeps the Hunter's Lodge by name.
