---
id: D-0453
title: Research is one screen with tabs, and every good gets an endless gold-only output boost
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # amends D-0307 and D-0300 (where upgrades are bought; what repeatable nodes cost) and carries out BT-008's endless track without crafting's Refinement
amends: [D-0307, D-0300]       # backfilled 2026-11-18 from the text
superseded-by: D-0454     # the layout mock's approver only (Claude, not the designer); item 4 for unlimited-Job slots: D-0455; the rest stands
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Two problems from the designer. Buying upgrades means opening each building's card and its upgrade view, one building at a time, which is annoying. And gold lacks sinks: BT-005, BT-006 and BT-008 all ask for something the player always wants to spend gold on, and the endless "Refinement" track BT-008 imagined belonged to the dropped crafting (D-0425), so nothing endless exists now.

## Decision

Status: ACCEPTED 2026-11-08 (designer rulings stated directly). Claude's readings are marked; every number is a placeholder for the balancer.

### Designer rulings, verbatim (in order)

> also for research needs to be reworked a bit: instead of an upgrade button for each building in their respective places, the research ui should be centralized with tabs. because having to click building then upgrade to view each one is annoying. ALSO i think the base efficiency upgrades (eg +20% efficiency) that has unlimited but increasingly expensive number of itmes it can be clicked (balancer should ddecide if its diminishing or not) should NOT cost prestige -- its a key gold sink.

> the base efficiency upgrade should be PER RESOURCE for even more sinks

> eg +20% wood production

> the alyout should mock first before u implement. in general less tabs = better. wide tree is good as long as its clearly a tree. -- the concept is: prestige is ultimately LIMITED so unlimited ugrades shouldnt cost prestige.

(Later the same day. Reading: the Research layout is mocked and approved by the designer before it is built; as few tabs as possible, a wide tree is fine when it reads clearly as a tree; the principle behind item 3: Prestige is ultimately limited, so unlimited upgrades must not cost it.)

### The design (Claude's reading)

1. **One Research screen, with tabs, holds every purchase.** The Research screen becomes the single place to buy every building and every upgrade (tier steps, slots, rooms, yields, toggles, specials, relic slots, and the new boosts below), so no building card needs an upgrade button. Reading, superseded by the designer's last ruling (fewest tabs, a clear wide tree, mock first): the layout is settled by a mock, not by this text. Starting point for the mock: one tree screen with as few tabs as possible and the Output boosts shown beside the tree. Inside a tab each building shows its mini tree (D-0307): nodes with their cost, a Buy button and why it is locked. A building's card keeps showing its status, tier and Jobs, with a link to its tab; it no longer has its own upgrade list. Both UIs: the GUI has the tabs; the text UI has `show research [tab]` and the same buy choices (text-UI parity).
2. **An endless output boost for every good a building produces** ("PER RESOURCE for even more sinks", "eg +20% wood production"). Every good a gathering or making building produces (wood, water, vegetables, herbs, linen, gruel and so on) has its own repeatable node at that building, opened once the building makes that good: each copy raises that one good's output at that building by a percent (placeholder +20% of base per copy; additive or compounding, and whether the percent shrinks with copies, is the balancer's: "balancer should decide if its diminishing or not"). It stacks with the building's Effectiveness E (D-0300) and does not change the Jobs' work points or other goods.
3. **It costs gold, never Prestige** ("should NOT cost prestige -- its a key gold sink"). Each next copy costs more than the last (placeholder: base gold by the good's tier times a growth per copy; the curve is the balancer's, BT-008: the next purchase about 4 to 8 weeks of that tier's surplus, no steep exponential). Reading: gold only, no goods or seed (the single sink is gold). There is no cap on copies.
4. **What stays as it was:** the tier steps and Effectiveness upgrades per tier (they cost Prestige and goods, D-0307), worker slots and rooms (still repeatable with their Prestige cost), yields, toggles and specials. Only the new boosts are Prestige-free. If the designer wants slots Prestige-free too, that is a one-line change; not assumed.
5. **Balancer duty (BT-005, BT-008):** there is always something the player wants to spend gold on: with one boost per good, a base with many goods has many sinks at once. The balancer tunes cost growth, percent per copy and diminishing returns so gold neither piles up nor makes boosts mandatory, and checks hoarding and the Prestige ladder against the stronger economy.

## Consequences

- Build with the D-0449 to D-0452 build: the Research screen with tabs in both UIs; building cards lose their upgrade lists; the per-good boost nodes in the engine (state counts per building and good, cost, output multiplier in production), choices and ids in ARCHITECTURE.md; the auto-player buys boosts as its gold sink (HABITS); bench shows gold spent on boosts; design pages base.md, prestige.md (research), balance.md, ui-ai.md (Research row) updated.
- BT-008 gets its endless track here; BT-005 and BT-006 get their always-available sink.
- Risks: production inflation (more goods per week through boosts) shifts every goods balance and the need baskets; needs a full economy re-bench.

## Options considered

- One generic efficiency boost per building: replaced by the designer's per-resource version ("even more sinks").
- Boosts costing Prestige: rejected by the designer.
- Crafting's Refinement: dropped with crafting (D-0425).

## Not decided (open holes)

- Percent per copy, cost growth, diminishing returns, caps on a good's multiplier if any (the balancer).
- Whether slots and rooms should also become Prestige-free.
- The layout (tab count, tree shape, where the boosts sit): decided by a mock the designer approves BEFORE the GUI is built.
