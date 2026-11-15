---
id: D-0787
title: The Market's plain recruit ticket is priced at the threat level
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Market always stocks one plain 1★ recruit Stranger (`restockMarket`, `v5/src/engine/roster/index.ts`). Its ticket is made at level 1 whatever the week, so it costs `P.quest.marketMarkup` × R(1★, Lv 1) = 40 gold all game; the stall's other Unknowns are made at the roster's median level and its premiums at the top level. The designer, 2026-11-16, playtesting, verbatim: "market recruit ticket price is too cheap later on the game. i think you want to scale the recruit level by threat level or something"

## Decision

The Market's plain recruit ticket is made at the threat level (the world level the board's quests are made at, before D-0750's easing: skipping quests does not cheapen it). Its price follows from the value every Unknown already has (R rises `P.quest.unknownValue.perLevel` a level): about 64 gold at threat 5, 94 at 10, 154 at 20. No new number.

The fitting is Claude's on two points, the designer may overrule:
- **The recruit still joins at Lv 1** (D-0468 item 2, the designer's: "Recruits join at Lv 1 and earn their levels"). A unit ticket's level sets its price, not the unit's level, as on every other unit Unknown. The designer's "scale the recruit level" is read as the ticket's level; asked in chat whether they meant the recruit itself.
- **The Inn's weekly ticket stays at level 1**: it is paid for with work, not gold.

## Consequences

- The balancer keeps the final say on how steep (D-0645): if the price is still light against late gold at the one bench, `perLevel` is shared with every Unknown, so the lever is a markup of its own for this ware, added only then.
- The dice order does not change; the reference run moves where the auto-player buys the recruit (gold spent), so it is re-based.
