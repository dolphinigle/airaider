---
id: D-0790
title: "Song of Syx style decay: goods and gold lose a small share of their stock each week"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Nothing in v5 limits a hoard: goods and gold pile up late (gold piled to four figures in several benches; the late game needs sinks, BT-005, BT-006). The designer, 2026-11-16, verbatim: "add song of syx style of resource "decay", including gold (inflation decay), with perishable decaying more. decay is percentage happens at each week. it should be very small so its not noticable early game but becomes more noticable at end game (you cant hoard too much, song of syx did this perfectly i think) (can have some ENDGAME tier research options that slows decay, e.g., a repeatble -10% decay up to max 80% or something (but its endgame!!!!)"

## Decision

Designer's:
- Each week every good in stock and the gold held lose a percentage of what is held (gold's is inflation). Perishables lose more than other goods.
- The percentage is very small: not noticeable early (small stocks), noticeable in the end game (a hoard cannot grow without bound).
- An ENDGAME research option slows it: repeatable, about −10% decay a level up to about −80%.

The fitting (Claude's; every number the balancer's, D-0645):
1. **When:** as the week resolves, after the week's making, use and pay are counted, on what is left. Stocks are already fractional; gold loses a whole number (rounded down, so a small purse loses nothing).
2. **Three rates, one table** (`P.base.decay`): gold 1% a week, goods 1%, perishable goods 3%, as first values for the overnight bench (E-0350) to tune against the designer's "not noticeable early".
3. **Perishable** is a flag on the good in the data: the food and drink goods (what the Food and Drink needs draw that is eaten or drunk, and their edible inputs: vegetables, grain, meat, fish, fruit, milk, bread, meals, cheese, sweets, feasts, juice, beer, wine, tea, liqueur and the like; not water, woodenware, pottery or glassware).
4. **The research:** one repeatable node, each level −10% of the decay (goods and gold alike), eight levels (−80%), opening only at the last tier of the building it lives in, priced on the endgame scale. Which building's tree holds it is the builder's proposal.
5. **In the open (D-0637, text-UI parity):** the goods breakdown (D-0740) and the Base report show each good's decay and the gold's as their own line, in both UIs. No other stock decays (Prestige, Unknowns, relics, Materials, XP).

## Consequences

- Production set to a stock target keeps a trickle going to hold the target; a bought stock shrinks if unused.
- A percentage of the stock: equilibrium stock is weekly surplus ÷ rate, so the rates set how big a hoard can get; the bench reports the late stocks and gold with and without it.
- The reference run is re-based; a new game is needed.
