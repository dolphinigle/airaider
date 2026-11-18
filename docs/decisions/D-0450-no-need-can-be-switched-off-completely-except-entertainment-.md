---
id: D-0450
title: No need can be switched off completely except Entertainment: a merc always keeps at least one good of each need on
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # on acceptance: amends D-0449 item 1 (only Food and Drink could not be turned off) and item 5 (Herbs no longer heal HP), and D-0300's per-merc access checkbox
amends: [D-0449]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0449 made Food and Drink impossible to switch off completely. The designer then widened it to every need except Entertainment, whose tier 1 is a room with no goods (the Common Room; its goods start at tier 2, so there is nothing to keep on at tier 1).

## Decision

Status: ACCEPTED 2026-11-08 (see the acceptance below). Claude's readings are marked.

### Designer rulings, verbatim (in order)

> im thinking it might be better to just make all the needs unable to be toggled off completely (except for entertainment).

> same rule, no morale until the corresponding buidling is built

> its to add a bit of pressure AND to make the startgin jobs more meaningful.

> in this case i think you can remove the "herb for healing"

**Acceptance (2026-11-08):** the last line above answers Claude's question about Herbs being both the Medicine need's good and the healing stock (Claude also asked whether Hygiene, Clothing and Medicine should draw a ration with no building; unanswered, so Claude's recommendation stands: no, only through the staffed building). Claude's reading: the designer accepts the rule and drops Herb healing.

### The design (Claude's reading)

1. **Every need except Entertainment keeps at least one good on for every merc:** Food, Drink, Hygiene, Clothing, Medicine. The per-merc access checkbox (D-0300, "one tab per need") refuses to switch off the last good of such a need; both UIs grey it and say why. Entertainment may be switched off completely.
2. **Same Morale rule as D-0449 for every need: no Morale until the need's building is built** (and staffed, D-0300). Food and Drink are consumed from the starting stock with no building (D-0449). Reading for Hygiene, Clothing and Medicine: their goods are still consumed only through the staffed core building (D-0300), so before it stands there is nothing to switch and nothing consumed; once it stands the last good cannot be switched off. Only Food and Drink can make a merc leave (D-0426, D-0449); the other needs stay a score.
3. **Herbs no longer heal HP (designer; amends D-0449 item 5):** HP is full between quests again, as D-0305 and loop.md step 2 had it (injuries stay the Infirmary Doctor's job). Herbs stay only the Medicine need's tier-1 good. There is no Herb stock for healing and no carried HP; the shown odds read the same full start HP as before. The starting stock is Food and Water only.
4. **Why (designer, above):** a bit of pressure, and the starting Jobs (the Farm and Cook for Food, water, the Hunter's Lodge for Herbs, and later the Bathhouse, Laundry and Infirmary) become meaningful because the goods they make are always being used.
5. The rule is a gentle floor: it removes the "turn everything off to save goods" option and keeps the Morale needs a standing upkeep (E-0042: invisible upkeep was a finding about Terror; here the upkeep is shown on the Needs screen).

## Consequences

- If accepted: amends D-0449 item 1 and item 5; the build of D-0449 includes this (without the Herb healing and carried HP) (access checkbox rule for all needs but Entertainment); design pages base.md ("Access" line), loop.md and mercs.md get the rule; balance.md notes the higher floor consumption of Hygiene, Clothing and Medicine goods (the baskets D-0302 already size per merc, so the numbers stay the balancer's).
- Risk: more forced consumption late; the balancer must check goods supply against baskets (BT-006).

## Options considered

- Only Food and Drink fixed (D-0449): replaced by the designer's wider rule.
- All needs including Entertainment fixed: not possible at tier 1 (no goods) and the designer excluded it.

## Not decided (open holes)

- Whether Hygiene, Clothing and Medicine should also draw a ration with no building (reading above: no, only through the staffed building).
