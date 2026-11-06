---
id: D-0406
title: Weekly events: a first list of 18 one-week conditions on existing systems, dealt by a small director with a none weight, spacing and calm after hard weeks
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-11-06
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0099]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Next item in the redesign queue after D-0405. D-0372 (accepted by the designer, since superseded in part by D-0389 but its event ruling stands) says: "event is like in darkest dungeon, at start of week, starting from week 3-5? not from start definitely." D-0370: events are orthogonal to requests, "for making it more rewarding to do certain stuffs". D-0368: bad events should create a plan adjustment or a use for reserves, not only subtract money. No Darkest Dungeon research existed. E-0099 researched it (71 DD town events, about 65 DD2 Kingdoms events, 55 or so other games, directors and telegraphing): see experiment notes A, B, C, findings, and docs/reference/weekly-events-games.md.

## Decision (proposed; the designer has not ruled)

1. **What an event is:** a one-week condition shown at the start of the week before planning, bending one existing system (gatherer output, a need's drain, the Market, Contracts Office pay, Crafting desk demand, Infirmary, Inn, Training Ground, quest board). It re-prices a choice the player already makes and never adds a task. Engine picks type, target, effect and tier; the AI writes only the title and one flavour line.
2. **Rules that never bend:** no permanent loss, nothing taken before the player can act, selling always works (D-0301), a bad event always carries an engine-written answer line naming the player's own stock and matching people or buildings, and no raids, disease or betrayal in this list.
3. **First list (placeholders, 18):** Wet Week (flip: Farm −50%, herbs +50%), Rich Seam (coal +50%), Wild Growth (wood +50%), Heat Wave (Drink drain ×2), Cold Snap (Clothing drain ×2), Festival Week (Entertainment met free), Washed-Out Road (Market stock −50%, no premium tickets), Travelling Merchant (rare Materials stall), Shortage of X (Supply orders for one good +50%), Garrison Levy (merc loans +50%), Collector in Town (relic buyers +25%), Wedding Season (one craft category +30%, targeted), Visiting Surgeon (Infirmary ×2), Mercenary Caravan (+1 recruit ticket), Quiet Road (no ticket), Drillmaster's Visit (program pace ×1.5), Foul Weather (foes +10% power), Favourable Omens (quest gold +25%). Six bad, twelve good. Twins (for example Dry Spell) can be added at no new rule cost.
4. **Director (placeholders):** nothing in weeks 1 and 2; scripted good event week 3 and scripted bad event week 5; afterward two independent rolls a week (bad about 30%, good about 45%) each with a none weight; at least 2 weeks between bad events; at least one event every 3 weeks; skip the bad slot the week after a lost quest, an injury or debt; pick only events whose building or roster fits, weighted by fit, cooldown about 8 weeks, no repeat on one target within 4 weeks; magnitude in tiers by Prestige or week.
5. **Presentation:** fixed order, tag, title, flavour line, effect lines, answer line; optional one-line forecast marked "likely". Plain text and a GUI banner that highlights the matching slot or stock.
6. **Balance later.**

Page and director simulator: https://claude.ai/artifact/XKFY1WeTxBxUQRn9jMqxgi

## Consequences

If accepted: a new design page (events) and loop.md's weekly path gain the event banner; base.md and the order, crafting and training pages note which system each event bends; balancer gets an events item. Seasons, chains and recurring town characters are later layers. Density at one a week is the riskiest point (DD shows about one in 8 to 10 weeks, mostly good) and needs a playtest.

## Open questions for the designer

1. Dense (two independent slots, recommended) or sparse like Darkest Dungeon? 2. A one-line forecast of next week (recommended yes)? 3. About a quarter of events naming a person or building from the start (recommended yes)?
