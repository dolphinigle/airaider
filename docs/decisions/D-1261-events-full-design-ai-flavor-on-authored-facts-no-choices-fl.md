---
id: D-1261
title: Events full design: AI flavor on authored facts, no choices, flexible unit events with rarities, about one event a week, a small positive net valued on the Core Balancing Table
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: []                # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer: "need more events i think. for example, event that gives a healing potion." / "and need a new class of events: "merc/thrall" events, e.g., event that triggers because a merc or two mercs has a specific background, personalities clashing, etc. Can be a combination of things such as merc with background working on a specific place, thralls working on specific place,etc. Just make sure they are balanced properly -- do we have a event balancing guide?" / "in general event balancing is done by making sure the "net" positive of events is not too high, and that it is based on the core balancing table" / "i think you should start from event full design, it hasnt been done. for example, do we want events to have ai written texts?"

Claude's draft (an audit of the nine event kinds, a games survey of character events, five core questions and a balance method; the artifact "Events: full design draft") found that almost no event reads who the units are, none offers a choice, and nearly every line is one fixed sentence.

## Decision

The designer's rulings on the draft, verbatim: "(1) ok agree, ai should just add flavor to it. i think moment can be removed then. Note: things like weddings etc are events. (2) events do NOT have choices. (3) unit events should be very flexible, can be one unit, multiple units, etc. have rarities, effect too. (4) the goal is about 1 event every week, the common ones often and rare ones rarely. (5) presentation: is going to be either the planned gpt images, but some should instead be sprites on location (eg the unit ones). (6) for balancing, you want NET effect to be small positive. meaning you can have strong but rare event and balanced by having an also negatively strong but rare event so they "cancel" each other out. for example, you can also have another "+10% effectiveness by <insert merc>" this week, or "+10% kitchen effectiveness" tied to merc event, etc. you SHOULD first design how to balance, e.g., what is the "baseline" values for them. Morale has no wp price: yes its fine, because its teporary morale. I think you want to first design: (1) systme on how to value an event. we want to tie this to the usual core balancing table, i.e., the expected of "WP" it gives as fraction of the row in the core balancing table. (2) the list of all possible rewards you can think off, and their "values" (3) the list of all possible triggers."

So:
1. **Text.** The engine sets each event's facts; the AI adds only flavor, steered by written pools (docs/design/samples.md), and the pool line shows with the AI off. The moment of the week goes: unit events take its job, and life events such as weddings are events.
2. **No choices.** Events never offer choices.
3. **Unit events, a new class.** Very flexible: one unit or several, each with a rarity and an effect.
4. **Frequency.** About one event a week in all; common ones often, rare ones rarely.
5. **Presentation.** Most events show the planned GPT images. Some, such as the unit events, show sprites on location instead.
6. **Balance.** The net effect of all events is a small positive. A strong rare good event can be cancelled by an equally strong rare bad one. Effects may be tied to units ("+10% effectiveness by <merc>", "+10% Kitchen effectiveness" from a merc's event). Morale counts as no WP, being temporary.

**Next, before any event content:**
- (a) A system that values an event as the WP it gives in expectation, as a share of the Core Balancing Table row.
- (b) The list of every reward and penalty, with its value.
- (c) The list of every trigger.

## Consequences

- docs/design/events.md gains the valuation system, the reward and trigger lists, and the unit-event class. balance.md section 3.14 gains the rules that check the net.
- The moment of the week (D-1123's weekly AI call) is replaced by unit events when they are built.
- No event content is built until (a) to (c) are designed and shown.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
