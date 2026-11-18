---
id: D-0329
title: The Market sells a small stock without a Trader; premium tickets at the Trader are the late gold sink
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-03
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # amends D-0300's "buying needs the Trader" (D-0300 stands otherwise)
amends: [D-0300]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0043]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0043's playtests found two Market problems. First, buying needs the Trader at work (D-0300). Playtest 8 swapped a worker in and out about 8 times to shop. Playtest 9 left the Trader at the stall for good. Second, gold piled up from week 20–32 with nothing big to buy (1,000–3,400 g), and the exit bench still has gold as the wall on 2 of 12 seeds. The stall already sells Unknowns (tickets) at the roster's median level, but only about seven wares a week.

## Decision

The designer (2026-11-03): "trader has to stand before you can buy: i think shoudl allow SMALL amount of items to appear in market without trader. also for late game gold sink, should be tickets in traders".

1. **Without a Trader, the stall still sells a small stock.** Buying works with no Trader at work, but only from a few wares. With a Trader, the stall opens its full list and its quality rises with the Trader's output (D-0300 stands for that). Working (Claude):
   - the small stock is 2 of the week's wares, the plain 1★ recruit Stranger, and the always-stocked goods in the smallest bundle (5 units);
   - the balancer sets the counts.
2. **Tickets at the Trader are the late game's gold sink.** With a Trader at work, the stall also sells premium tickets: Unknowns (recruit, captive, relic, material) better than the week's wares, at a higher price, with more of them as the Market's tier rises. Gold then always buys a shot at a better squad. Working (Claude):
   - a premium ticket drops at the roster's top level, with its floor star a row or two up from the week's wares;
   - it is priced at about 3–5× its value, against the usual 2×;
   - there is 1 per Market tier;
   - the balancer sets the numbers against the gold pile from week 20.

## Consequences

- quests.md's Market section changes: "buying needs a Trader" becomes the small stock without one and the full stall with one. So do its build checklist and base.md's Market lines.
- The Trader's Job still matters: it opens the full list, raises quality and opens the premium tickets.
- Late gold has a use that feeds the itch (better recruits), not only goods. The bench's gold-wall and gold-pile lines should be re-read after it.
