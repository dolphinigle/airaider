---
id: D-0810
title: Mercs and thralls share one housing limit; a thrall counts 0.8 of a merc
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Minutes after setting separate caps for rooms (4 / 8 / 12 / 15 / 17) and cells (2 / 2 / 4 / 8 / 10) in D-0809, the designer went on, 2026-11-16, verbatim:

> i feel best is to allow choice, i.e., the "merc pool" and "captive pool" use the same limit ish. e.g., a thrall is 0.8 a merc

> to allow more playstyles, e.g., no thralls and mostly thrall playstyles

## Decision

**Mercs and thralls draw on one housing limit, and a thrall takes less of it than a merc** (designer; "e.g." 0.8), so a company with no thralls and a company of mostly thralls are both playable. This replaces D-0809 point 2's separate cell caps once built; D-0809's room numbers become the shared limit, and its points 3 (a steep soft cap past the top) and 4 (adding against improving) carry over to the shared limit.

The fitting is Claude's, to be corrected by the designer; the numbers are the balancer's:

1. **One limit, in merc-sized places:** mercs + `P.base.thrallHousing` (0.8) x thralls may not pass it.
2. **The limit by tier is D-0809's room ladder:** 4 at build, then 8 / 12 / 15 / 17, then the soft cap. It reads the **higher** of the Dormitory's tier and the Captive Quarters' tier, so a thrall company grows by upgrading the Quarters and a merc company by upgrading the Dormitory; neither has to buy the other's tiers.
3. **Rooms and cells are still bought one at a time**, each in its own building, and the price of the next one rises with the housing already used, whichever kind it is.
4. **Captives in the pens stay outside the limit** (free stock, D-0428); only thralls count.
5. The screens that sell a room or a cell show the shared limit and what is used (for example "Housing 13.4 of 15: 9 mercs, 5.5 from 7 thralls... " written plainly; the wording is the builder's).

## Consequences

- At the top tier: 17 mercs and no thralls, or for example 5 mercs and 15 thralls. Mercs alone can quest, so a thrall company fields a small squad and lives on its home output: the balancer checks both ends win.
- Built with D-0809 points 3 and 4 in the next bench round; until then the game runs on D-0809's separate numbers.
- Open for the designer: whether the limit should read the higher of the two buildings' tiers (as above), or one building's.
