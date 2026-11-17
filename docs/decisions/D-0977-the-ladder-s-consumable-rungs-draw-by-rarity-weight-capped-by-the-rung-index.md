---
id: D-0977
title: The ladder's consumable rungs draw by rarity weight, the reachable tiers capped by the rung index; each rung's consumable is fixed by the seed and shown in advance
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0369]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0976 (the designer, 2026-11-18, verbatim): "for sources, do not let them drop yet, instead, make them exclusively prestige rewards for now. pls interweave them into prestige rewards (replace the generic boring rewards like the wood rewards or gold rewards etc). pls respect the rarity to put them appropriately." It left how a rung's rarity is drawn and every number to Claude and the balancer. The ladder's cycle was gold, goods, gold, prize (prestige.md "The ladder"); about 35 rungs are paid by week 120 and 50 to 55 by week 240, so the ladder pays far fewer consumables than D-0972's counts a game (100 to 210).

## Decision

1. **The three small rungs of each cycle pay one consumable each** (`P.prestige.ladder.cycle` item, item, item, prize). The prize rungs (relic, captive, recruit) stay. Gold and goods rungs are gone.
2. **A rung's consumable is drawn by rarity:** a tier by its weight, then one catalogue entry of that tier at even odds (a family at one star, whole or half), then its skill for a specific form.
   - **The weights** (`P.inventory.tierWeight`) are the midpoints of D-0973's smoothed counts a 240-week game: Common 58, Common+ 34.5, Uncommon 20, Uncommon+ 15, Rare 11.5, Rare+ 7.5, Epic 5, Epic+ 2, Legendary 1, Legendary+ 0.1, Mythic 1/67.5, Mythic+ 1/100, Mythic++ 1/147.5. So the ladder hands out the commons often and the rare tiers in their proportions.
   - **The reachable tiers rise with the rung:** rung k draws only tiers up to floor(capBase 2 + capPerRung 0.2 × k) (`P.inventory.capBase`, `capPerRung`). Uncommon from rung 1, Rare from rung 10, Epic from rung 20, Legendary from rung 30, Mythic from rung 40, Mythic++ from rung 50: Legendary and above come only on late rungs, at their tiny weights.
3. **Each rung's consumable is fixed by the game's seed and the rung** (its own dice stream, never `s.rng`), so the next rung names it in both UIs ("Raise Cooking 3★ (Epic)") as the prizes are named, and a reload or the foresee copy pays the same one.
4. **The Warehouse's key event** draws one Uncommon from the same catalogue (`P.inventory.giftTier`, the artifact).
5. **Before the Warehouse stands** a rung's consumable is kept and its line says "kept until you build a Warehouse".
6. **No compensating number for the lost gold and goods** unless the bench shows a stall or a wall (E-0369).

## Consequences

- prestige.md "The ladder" describes the new cycle; currency.md lists the ladder as the only source for now.
- The weights and the cap are the balancer's; the counts D-0972 and D-0973 set stay the target for when the other sources open.
