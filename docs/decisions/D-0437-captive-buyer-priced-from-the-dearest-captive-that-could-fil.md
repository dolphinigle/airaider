---
id: D-0437
title: Captive buyer priced from the dearest captive that could fill it, and a captive worth more than the price is not a fill (S4 review fix)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0428 item 6 and requests.md say a Captive buyer pays "a fixed price above the Market floor". Stage S4 priced the ask from the floor at the ask level. For an ask built on a captive it used that captive's star and Unknown level. For a common-skill ask it used 1★ and the roster's median level. A captive's own floor (`captivePrice`) uses its own star, its own Unknown level and its best BASE skill in any skill. The S4 review found many fills paying below the floor of the captive that filled them. With seed 8, three 2★ captives from Lv 3 Unknowns (one with Lore 6) and 300 boards, 72 of the 111 offer and captive pairs paid below that captive's floor. Examples are a 2★ captive filling a common-skill ask priced at 1★, and a Lore 6 captive filling a Nature ask. This record is Claude's reading of how to keep the price above the floor. It is not a design ruling. Every number stays a placeholder for the balancer (BT-011).

## Decision

- **The price base is the dearest captive that could fill the ask in time.** When a buyer is dealt, the floor at the ask is the highest `captiveFloorAt(c, level)` among the captives in the pens that hold the skill and the condition and that the Pit reaches the level with in time (`captiveReach`). That floor is R(its star, its Unknown level) x (1 + perSkill x (max(best BASE skill, ask) - 1)). If no captive in the pens could fill it, the base is a fresh 1★ captive's floor from an Unknown at the roster's median level, as before. The price is still captiveMult x that floor, x captiveCondMult with a condition, x the pay factor, held under maxMult (`captiveBuyerPrice(floor, cond, factor)`).
- **A captive whose Market floor is not below the price does not fill the buyer.** `captiveMatches` and `captiveNear` (the latter using the floor at the ask) leave such a captive out, so every fill pays above the floor of the captive that leaves. This covers a captive kept after the deal, or one trained higher in another skill. Both UIs list these captives as "worth more at the Market" (`captiveDear`). The price stays fixed and stamped when dealt (D-0405).

## Consequences

Captive buyers pay more when the pens hold higher-star captives or captives with a high best skill. A captive that would sell for more at the Market is never sold to a buyer at a loss. The test `captives.test.ts` checks that every listed fill pays above that captive's `captivePrice`, using the review's own setup. requests.md ("Captive buyer", built notes) and ARCHITECTURE.md say this.

## Options considered

- Pay max(price, captiveMult x the filler's floor) at fill time. Rejected: the buyer's price would then depend on which captive fills it, and D-0405 stamps the terms when the offer is dealt.
- Only the "not a fill" guard, with no repricing. Rejected: most common-skill asks would then list no fill at all, because they were priced at 1★.
