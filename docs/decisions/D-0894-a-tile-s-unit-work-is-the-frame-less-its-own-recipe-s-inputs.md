---
id: D-0894
title: A tile's unit work is the good's frame less its own recipe's inputs, so a recipe with no inputs pays the whole frame
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0893 (designer): "by increasing meat WP it automatically make it less effective". Read in the engine (`base/tree.ts` `unitWork`): a good's unit work is ONE number for every building and recipe, the tier frame (`P.base.goodValueWp`) less its FIRST source's first recipe's inputs. Meat's first source is the Pasture (fed vegetables), so the Hunter's Lodge pays the Pasture's reduced work and draws no feed: the Lodge is the better meat building whatever meat's tier. The designer's reading needs the work to follow the recipe.

## Decision

With one tile per recipe (D-0871), a tile's unit work is **the good's tier frame less that recipe's own inputs** (at least `P.base.minUnitWork`). A gathered source with no inputs pays the whole frame.

- The Lodge's meat (no inputs) pays the tier-3 frame a unit; the Pasture's meat pays the frame less its feed. The Pasture is cheaper in work, the Lodge needs no feed.
- Every good with several recipes follows the same rule: oil from flowers or fish, iron over wood or coal, gruel from grain or mushrooms. A recipe with cheaper inputs pays more of its own work.
- A good's value (D-0800, the cheapest way to make it) is unchanged in form; it reads the cheapest recipe's inputs plus that recipe's own work.

## Consequences

- No per-building number (D-0892 withdrawn by D-0893).
- Built with the goods build; the builder reports each good whose recipes' unit work now differ.
