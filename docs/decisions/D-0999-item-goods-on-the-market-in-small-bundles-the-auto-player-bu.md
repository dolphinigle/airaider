---
id: D-0999
title: Item goods on the Market in small bundles, the auto-player buys and packs for them; the Contracts Office pays more; gold levels and boosts ramp as gold sinks
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0371]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0370: every battle item takes a T3 good (D-0983, the designer's), and the base makes none before about week 100 while the medium card
opens early. The Quest Rework artifact (section 4) says "The Market sells goods, so gold can still pack a quest", but the stall stocked
T3 goods only by chance and in bundles of 5-6 (about 500 gold when a medium quest paid about 430). D-0993 item 7: quests optional, gold
also from the Contracts Office and relic sales, quests still the best road; the office paid 1-3% of gold (E-0368, E-0370). BT-008, the
designer 2026-11-18, verbatim: "i see they make some of the "repeatable" research options really cheap and affordable early game. they
should ramp up much higher, theri intent is GOLD SINK. for example, i just upgraded war room, costing 60g. next tier only costs 69??? isnt
that too op for a "free" passive effect?"

## Decision

1. **The stall stocks every unlocked battle item's goods** in a standing bundle of `P.roster.marketItemQty` 2 units (about two medium
   packs), no Trader needed, at the usual 2x (Claude's reading of the artifact's sentence; one line in `restockMarket`).
2. **The auto-player's habits:** it keeps two packs' worth of each carried item's goods (`HABITS.itemPacks`), bought at the stall ahead
   of the goal's saving (a pack turns a lost card into a won one); researches the Arsenal once the War Room stands; buys Medium quests once
   an item is unlocked (before, an unpackable medium card took an easy card's place); wants an unlock whose goods the stall sells.
3. **The Contracts Office pays more:** every Supply bundle x2 (T1-T4: 4-8 / 6-16 / 8-24 / 12-32 WP), a Merc loan's fee 1.5 -> 3 x W(level)
   x the peg (a loaned week near a medium goer's share, with no risk and no pack).
4. **Repeatable gold sinks ramp (BT-008):** a gold level 60 g x1.15 -> 150 g x1.5 (150, 225, 338, 506, 759, 1,139 ...); an output boost
   100 -> 150 g (x1.5 a copy, as before).
5. **Consumable values and drops (D-0996) stay as built:** 4 WP x1.75 a rarity tier (Common 4, Uncommon 12, Rare 38, Epic 115,
   Legendary 352), a hard card 25% and a nightmare 50% on a win, mostly Uncommon. The engine reads the value nowhere yet (no selling, no
   pricing into the pay), so there is nothing to balance it against; at Uncommon a drop is about 1-3% of a hard quest's pay.

## Consequences

- The gold roads by band and the held-out confirm: E-0371. The office stays a small road for the spread player (it takes the Supplies it
  holds goods for and loans no merc); a company that specs into it reads in E-0371's requests-profile run.
- A gold level now pays back in hundreds of weeks: it is a sink for idle gold, as the designer asked, not an investment.
