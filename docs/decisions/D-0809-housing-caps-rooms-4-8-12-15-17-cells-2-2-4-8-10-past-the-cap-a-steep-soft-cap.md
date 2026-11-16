---
id: D-0809
title: "Housing caps: rooms 4 / 8 / 12 / 15 / 17, cells 2 / 2 / 4 / 8 / 10; past the cap a steep soft cap; adding bodies must compete with improving them from mid game"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0353]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Dormitory held 4 rooms at build and up to 8 / 12 / 16 / 20 by tier, the Captive Quarters 2 cells and up to 4 / 8 / 12 / 16 (`P.base.dormRooms`, `P.base.cells`; numbers of an early balance round, E-0039, never the designer's). In the bench the auto-player has 18 mercs by week 60 and 20 by week 120, with 13 thralls. Asked what the caps were, the designer ruled over several messages, 2026-11-16, verbatim, in order:

> why 20/16 instead of 20/10? is that balancer asing that or what?

> so we have this thing right where in late agme its more about optimizing units not adding more. is that a thing here too? so in mid game that should start coming into plays, e.g., relic finds become valuable

> ok i think 20/16 is fine but do instruct balancer to make the cost harder to fulfill or something, so that player is incentivized to optimize units too starting mid game.

> not just "oh no i need manpower just buy" always, it should be a combination of both

> i still feel 20 is kinda too large.

> id do something like: 4 at build, then 8/12/15/17 (the "20" is for endgame stuff, and it should be really really expensive. there hsould therotetically be no hard cap just soft cap).

> thrall id do like: at build 2. tier 1 cap: none (captives unlikely to happen in tier 1). tier 2: 4. tier 3: 8. tier 4: 10

## Decision

1. **Rooms** (designer): 4 at build, then up to **8 / 12 / 15 / 17** by Dormitory tier. `P.base.dormRooms` [4, 8, 12, 15, 17].
2. **Cells** (designer): 2 at build, no more at tier 1, then up to **4 / 8 / 10**. `P.base.cells` [2, 2, 4, 8, 10].
3. **No hard cap on rooms, a soft one** (designer): past 17 a room can still be bought at tier 4, each one "really really expensive": the endgame's 18th to 20th merc and, in theory, beyond. Claude's fitting: the existing rising room price continues past the cap times a steep growth of its own (`P.base.extraRoomGrowth`, one number, the balancer's; starting 2 a room), so a 20th room is a late chase and a 21st is possible and absurd. Whether cells get the same is the balancer's read; the designer named rooms.
4. **From mid game, adding a body must compete with improving the ones you have** (designer: "a combination of both", not always "i need manpower just buy"). The balancer's directive: the price of the next room or cell rises so that, from about the second tier on, it is weighed against a relic, a Forge upgrade, a level's Morale or a building upgrade, and neither always wins. The bench reads it as roster size by week (fewer than today's 18 at week 60 and 20 at week 120, the last rooms late), the share of gold and goods that goes to bodies against improvements by 30-week band, and relic slots filled.

## Consequences

- Points 1 and 2 go in as numbers now (with the balancer's merge); points 3 and 4 are the next bench round's work (the soft cap needs a small rule in how room upgrades are offered).
- Fewer hands: every line that assumed 20 mercs and 16 thralls moves (need buildings staffed, Prestige held, quest squads, the trap seeds). The next bench re-reads them.
- With Materials every two to four weeks (D-0808) and the Forge (D-0802), the things to improve a unit with now exist in number; this record makes them worth choosing.
