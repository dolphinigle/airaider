---
id: D-0452
title: The starting stock holds the tier-1 ration good of every need but Entertainment: Food, Water, Herbs, Clothing and Wood
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # amends D-0449 item 2 and D-0451 items 0 and 2 (what the starting stock holds)
amends: [D-0449]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0449 started the game with a stock of Food and Water; D-0451 added a few Herbs and made every need but Entertainment draw a ration with no building. The designer named the full list.

## Decision

Status: ACCEPTED 2026-11-08, the designer's ruling stated directly. Claude's reading marked; sizes are the balancer's.

### Designer ruling, verbatim

> starting stock includes herbs, food, water, clothing, wood

**Later the same day, verbatim (the purpose of the stock and the rations):** "(so player is \"pressured\" to start making them)"

> (and make quests that reward them initially more useful)

### The design (Claude's reading)

1. **The starting stock holds one tier-1 ration good for every need but Entertainment:** Food (the tier-1 Food good, vegetables as D-0449's pages read it), Water (Drink), **Herbs** (Medicine), **Clothing (linen, the Clothing need's tier-1 good in the ledger)** and **Wood** (Hygiene's hot bath). Entertainment's tier 1 is a room with no goods, so it has none.
2. **Purpose (designer, above): the stock is a clock.** It runs down on purpose, so the player is pressured to start producing each good (wood, Farm, water, Hunter's Lodge, linen) before it runs out. The balancer sizes each stock so that, with no producer, it lasts a few weeks (Food and Water first, since they make mercs leave) and tunes the opening's first Jobs against it (BT-005, BT-006).
3. **Quest rewards (designer, above): early quests pay these goods usefully.** Reading: in the opening the goods a quest pays out lean toward the five ration goods (wood, Food, Water, Herbs, linen), in amounts that matter against the rations, so a quest is one answer to the clock. This tapers as production comes online. The reward mix and amounts are the balancer's (BT-005, BT-006).
4. Each need draws its ration from this stock from week 1 with no building (D-0451). Sizes: enough for a few weeks of the starters' rations, then the Work Yard (wood), the Farm, a water source, the Hunter's Lodge (Herbs) and a linen source keep it up. The balancer sizes the stock in the opening re-bench so a sensible player has runway but the starting Jobs matter (D-0450's reason). Wood is also the opening's build material: the balancer checks the ration does not eat the first buildings.
5. If the designer meant "clothing" as a finished garment (basic clothes, tier 2) rather than linen, that is a one-line change to the placeholder; flagged here.

## Consequences

- The build of D-0449, D-0450 and D-0451 uses this list (params P.start stock). Design pages base.md, loop.md, balance.md state it when updated.
- Wood doubling as the build material is the main balance risk (BT-006).

## Options considered

- Food and Water only (D-0449): widened by the designer.

## Not decided (open holes)

- Stock sizes; whether the Clothing ration is linen or basic clothes.
