---
id: D-1262
title: Event values: a star's value is the inverse of its chance (3 6 12 25 50 percent of the company's week at shares 50 25 12 6 3), 60 percent good, a net of +1.5 percent
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-1261]                # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-1261 asked for a system that values an event against the Core Balancing Table before any event content is designed. Claude's first draft doubled a star's value per star. The designer ruled on the values, the shares, the lists and the net, verbatim, in order:

- "i diasgree with doubling. instead, you should DERIVE its wp from the event rarity distribution. For example, say a 5* event chance is 1%. then it should be 100x more powerful than a 1* event. ALSO pls note this is a guideline, for eaxmple, a production boost is unclear how much it gives so just estimate with it and assign the star appropriately. i think 5% of cmpany week is fine. some effect that gives things (eg free item) should grow, the ones that give effectiveness things hsould just be flat."
- "for example, say a group work + x%. say its for a particular race, then just assume the race are evenly distributed and use that as the balancing number."
- "share of event: 50 25 12 6 3 or something like that should be fine."
- "pls add note to the every reward that if you come up with new stuffs you should propore seadding it"
- "star should be constant regardless of tiers."
- "there should be a bunch of 1* events with very minor effects too like increaed morale"
- "ok change the value to: 3%, 6%, 12%, 25%, 50%"
- "also note that conflict is also events"
- "do remember that most "effect" can have positive and negative"
- On the rewards: "finished relic event remove." / "prestige granting or reduction remove" / "market price remove" / "sale price remove." / "injury remove" / "free treatment remove" / "captive escape should ONLy b the quest thing thats recoverable." / "purchase discount remove" / "trait gained/lost remove" / "building closed remove" / "manpower limit remove"
- On the triggers: "gender/orientation remove from triggers" / "injuries remove" / "epithete remove" / "pls note pairs etc should be more flxexible. eg traits doesnt have to be clashing. but ing eneral keep to MAX three required trigger. for example: a clumsy merc at kitchen is 2 triggers."
- "good share is w/e u decide. frequency is right"

## Decision

The full design is [design/event-design.md](../design/event-design.md). In short:

1. **Shares and values.** An event of star 1-5 comes on 50 / 25 / 12 / 6 / 3% of weeks (an event on 96% of weeks from week 10). It is worth 3 / 6 / 12 / 25 / 50% of the company's week (the Core Balancing Table row at the company's level). Each star carries about the same expected value, 1.5% of the company's week a week.
2. **The net.** 60% of the value is good (Claude's pick, the designer: "w/e u decide"), so the net is +1.5% of the company's week. A good event and its bad twin share a star, and nearly every effect has both.
3. **Guidelines for valuing.**
   - Gifts (items, Unknowns, goods, gold) grow with the company. Effectiveness and output effects are flat.
   - An event's star is constant at every tier. A flat effect's star comes from its average value over the four tier middles.
   - A group effect is valued on an even spread (one race of 9 is 1/9 of the company).
   - Many 1★ events are minor (Morale-only, 0 WP).
   - Estimates are fine where the value is unclear.
4. **Rewards.** The list is open: a new reward or penalty is proposed and valued before any event uses it. The designer's removals hold. A captive escapes only as today's recoverable escape card.
5. **Triggers.** An event needs at most three, in any mix: "a Clumsy merc at the Kitchen" is two. Pairs and groups combine freely. The designer's removals hold.
6. **Faction conflicts** (D-1124's six shapes) are events, valued and counted in the net, on their own clock.

## Consequences

- balance.md section 3.14 gets the rules that check the net across every event class when events are built; today's director rows are re-starred by value (event-design.md).
- The Dread Hum (a mood event on one gender) loses its trigger with gender: it goes, or touches a random half of the company.
- Next: event content (the unit events, the new plain events such as A Travelling Herbalist's Healing potion), written to these values, shown to the designer before it is built.
