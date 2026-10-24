---
id: D-0154
title: "No crafting bench restated: no drawback-free narrow reroll; rerolls are endgame drops"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0153]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

The designer clarified D-0153 and the reroll currencies (D-0152), 2026-10-24: "the reroll ones pls note they are mostly endgame items. if you discover before endgame it should be a very very rare and not-reasonably-farmable drop. for "no craftinb ench", it means i was against a no-drawback reroll item that rerolls just one aspect of the skill, since that way you can just roll the skills one by one until yuou get a perfect one".

## Decision

Everything in D-0153 stands (usable is reachable, maxed is luck; the Merchant never sells the very rare currencies) with the principle made precise:

**What "no crafting bench" forbids:** a drawback-free reroll of one narrow aspect. Such an item lets the player lock the good parts and roll the rest one by one to perfection. So every reroll is **broad** (it rerolls a whole set at once: all of a kit's mods, all of a skill's ability mods, the whole seed) **or carries a drawback** (D-0152's spill onto a second target), and the narrow ones get both. Skill Swap is narrow (one skill), so its spill is what keeps it legal.

**Rerolls are endgame items.** They drop at endgame quests; before endgame a reroll is a very, very rare drop that can't reasonably be farmed. Claude's working gate: reroll drop odds are near zero below quest level 9 and 4★ (about one per campaign at most before then), and rise at endgame level and stars.

## Consequences

- D-0153 is superseded. D-0152's rerolls already fit (broad plus spill); the gate is a drop-odds rule for the sims.
- Every future upgrade idea is checked against this: narrow and drawback-free is out.
