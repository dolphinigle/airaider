---
id: D-0998
title: Quests rebalanced for battle items: whole-pack search, coatings off for the fight, harsher mods at even threat, softer resists, new budgets and easy pay
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0371]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0993 items 6-7 (the designer: "let balancer work, especially ask it to balance the new goods values in particular, and to completely
rebalance quests with these very big changes"). E-0370 left the pack barely used (2 of 167 medium and hard quests packed) and a squad's
odds on a card near 2% or 98%, so the right pack added 10-15 points. E-0371 measured each card's break-even enemy budget (the budget where
the squad wins half its runs; `b50.ts`): the cards' spread for one squad (sd 0.25-0.4 in log budget) was wider than the whole pack's lift
(+0.15), and the right pack lifted barely more than a wrong one (+0.12): the coatings turned a mod off only on the foes their carrier hit,
the mods cost little, and Single target and Swarm sat far apart (-0.44 against +0.21 on hard).

## Decision

Numbers and habits only (the balancer's, D-0645); every designer ruling stands. All in `P` and `v5/src/cli/policy.ts`, each citing E-0371.

1. **The auto-player packs like a player (policy `packFor`):** the whole pack, not merc by merc: it tries the softener alone, every merc
   an item that answers the card, every merc a general item, swaps from the best (two passes), then drops each item whose own share of the
   odds does not pay its goods. A greedy one-item-at-a-time pick could not find two answers that only win together. **The pack also picks
   the squad:** each finalist squad of `bestSquad` is packed and the best packed one goes.
2. **Coatings: "the foe's mechanic is off for the entire fight" (D-0983) is read literally:** a coating carried into a fight turns its mod
   off on every foe for the whole fight (was: on each foe from the carrier's first hit). Its +30% still reads the card's mods. The item
   texts say "no foe heals / dodges / has thorns this fight".
3. **The mods bite, at even threat:** Regenerating 4.5% -> 9% of max HP a second; Evasive's cut 75% -> 90%, renewed every 4 -> 2.5 s;
   Thorns 40% -> 100% of the foe's hit. `modThreat` refitted on the break-even budget so each mod's cards sit alike (Swarm 1.18 -> 1.5,
   Single target 0.95 -> 0.86, Evasive 1 -> 0.96, Thorns 1 -> 1.09, Regenerating 0.9 -> 0.745). An unanswered mod now costs a hard card
   about a third of its break-even budget; the counter gives it back.
4. **Softer resists** (a source of spread items cannot answer): typeResist 0.5 -> 0.7, typeImmune 0 -> 0.35; Weak stays 1.5.
5. **Budgets:** enemy easy 1.9 -> 1.7 (the harsher mods), medium 3.0 -> 3.4, hard 3.4 -> 3.3, nightmare 3.0 -> 2.9; easy pay 2.5 -> 3.2
   (easy cards carry the early weeks now that a medium card wants a pack); item upkeep `P.items.share` 0.12 -> 0.08 (a pack is mostly three
   items, often bought at the stall's 2x); the auto-player's `injuryCost` 0.5 -> 0.4 (it is a share of the easy budget, which rose).
6. **A death-aware choice:** `HABITS.deathCost` 0 -> 8 (a merc the shown odds expect to die costs 8 easy quests' pay): the harder packed
   hard quests killed 1.9 mercs per 100 weeks on held-out seeds and 2 of 3 starters in one game; with it 0.6, every starter alive, rungs
   unchanged.
7. **The world clamp:** `worldClampDown` 2 -> 1: with the rungs behind the squad late, every card sat two levels under it and read
   93-96% in weeks 81-120, so no pack mattered.

## Consequences

- The odds against the artifact's targets, the bench and the held-out confirm: E-0371. The empty column stays well above the targets'
  ~10%: the cards' spread for one squad is wider than the whole pack's lift, so a budget that leaves an empty squad at 10% also leaves the
  right pack near 35-45%. **Open for the designer** (E-0371, balancer-todo BT-014): a lower empty share needs bigger item effects
  (D-0983's numbers) or less card variety (squad composition against the card); the build keeps the packed odds playable instead.
- Fights with Regenerating, Evasive or Thorns unanswered are harder to watch through (more healing, more dodged hits); the clock still ends
  a stalled fight.
