---
id: D-0869
title: Meat and hides come only from the Pasture; the Hunter's Lodge becomes the Herbalist Lodge (herbs, flowers, honey, fish)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0868 withdrew the joint meat-and-hides hunt (D-0867): "i think it will break the auto assign". In the goods table, only meat and hides come from two buildings: the Pasture (fed vegetables or grain) and the Hunter's Lodge (gathered, no feed). The Lodge's were strictly cheaper (1 WP a unit against 2), so the Pasture's were dominated. The designer, 2026-11-16, verbatim:

> i think we want to fix it though. meat and hide are the only two resources with two separate ways to generate them right?

Claude confirmed and offered three splits. The designer, verbatim:

> i think we should move meat and hide to pasture, and rename hunter lodge to herbalist lodge. what other goods do you think herbalist lodge should produce?

Claude proposed herbs (kept), flowers (from the Farm), honey (from the Pasture) and fish (kept; the one off-theme good). The designer, verbatim:

> like thematically

Claude's reading: the designer likes the proposal as themed, so it stands as proposed, fish kept.

## Decision

1. **Meat and hides come only from the Pasture,** fed vegetables or grain, one good at a time, as the Pasture makes them now. The Lodge's meat and hides sources go.
2. **The Hunter's Lodge is renamed the Herbalist Lodge.** Its Job and skill stay (the Hunter, Survival); the Job's name follows the building if the builder finds "Hunter" reads wrong (Claude's lean: Forager).
3. **The Herbalist Lodge makes:**
   - **herbs** (kept);
   - **flowers** (moved from the Farm; the Farm keeps vegetables, grain, flax and fruit);
   - **honey** (moved from the Pasture, still made from flowers);
   - **fish** (kept).
   Every good still has one source building.
4. **Winter:** herbs and flowers are not food and are still made. Fish and honey are food and stop, as the Lodge's food did. The calendar's halt list keeps the Lodge for its food goods.

## Consequences

- Meat now always takes feed: its value (D-0800, the cheapest recipe) rises from about 1 WP to about 2, and meals, feasts and beasts with it. A builder's quick check reads food supply, hungry weeks, and meat and hides stock; the balancer may lower the Pasture's feed if food walls.
- The Pasture keeps milk, wool, meat, hides, fertilizer and beasts; beasts eat meat from the same building.
- Every rename follows: names, the ledger, the tile prices (`"Hunter's Lodge:hides"`), the research tree, both UIs, the AI's building words, the docs (`design/base.md` table rows; the starting-stock note). Saves need no migration (D-0498).
