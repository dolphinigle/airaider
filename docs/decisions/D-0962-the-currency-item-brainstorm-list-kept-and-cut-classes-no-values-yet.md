---
id: D-0962
title: The currency item brainstorm: which Path of Exile classes are kept, their variants, and which are cut (no values or drops yet)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

After D-0961 the designer asked to list Path of Exile's currency by class and pick our analogues. I listed sixteen classes (raise the tier, add, small steady gain, reroll everything, reroll the numbers, remove, steer the gamble, lock, see before use, corrupt, jackpot, respec, raise the ceiling, inherit from fodder, slots, duplicate) with Path of Exile, Fire Emblem Heroes and RimWorld examples. The designer, 2026-11-17, verbatim:

> to be clear; now we're just brainstorming item ideas. do not assign values to them / drops yet. (1) ok good idea. for this: have both the generic version (very rare), e.g., "raise any skill to up to x* rarity), and a specific (raise skill X to up to x* rarity). also have a volatile version that is 50% chance to raise and 50% to lower). (2) add is good, i think we decide eg "add a combat if not have one yet" and "add a non combat if less than 3 non combat skills" and roll the rarity independently. RARER version leans twoards having more stars. Very rare, like regal orbs / exalted orbs. the volatile version adds a skill and also remove a random skill, and works for any set of skills they have (no limits like <= 3, even rarer) (3) xp granting item should be PER skill. good idea. since we are SOFT CAP this is safe no need for limit etc. should be like facetor lens: it has number of XP in it, and the value depends on it. probably best just use star system for it (eg 5* xp item grants tons), etc. (4) heavy rerolls good idea on tickets. same should have rarity that basically rerolls it with eg minimum 4*. (5) yes good idea. same wants rarity too. should have an analogue that instead rerolls the skills instead but keep the stars. (6) should have one that rerolls the gender, and another that rerolls the race. relatively common and cheap since its just cosmetics. (7) add/remove trait bad, not yet. (8) lock before gamble too OP for now, skip. hinekora, corrupt too. jackpot also remove. (12) regret orb no need for now. (13) raise ceilig bad, we alreayd have star system. (14) no. (15) yes good idea for rerolling relic type. should be very rare. (16) no. -- add a "recombinator" for relics too like in path of exile. rmb this still in brainstorming

## Decision

**This is a brainstorm list.** No item has a value, a drop rate or a source yet. The kept ideas:

1. **Raise a skill's star** up to the item's rarity, in three forms:
   - generic: any skill (very rare);
   - specific: one named skill;
   - volatile: 50% raises, 50% lowers.
2. **Add a skill**:
   - with a condition: "a combat skill, if the merc has none"; "a non-combat skill, if it has fewer than 3";
   - the added skill's star is rolled on its own; a rarer version leans toward more stars;
   - very rare, like Regal or Exalted Orbs;
   - volatile (even rarer): adds a skill and removes a random one, on any merc, with no condition.
3. **XP for one skill**, one kind per skill:
   - like a faceter's lens, the item holds an amount of XP;
   - its star sets the amount (a 5★ item grants tons);
   - the soft cap makes it safe, so it needs no limit.
4. **Heavy reroll of a ticket** (Chaos): a whole new result. Its rarity sets a floor, for example rerolled at 4★ or better.
5. **Reroll a ticket's stars, keeping its skills** (Divine), with a rarity too. Its pair: **reroll a ticket's skills, keeping their stars**.
6. **Reroll gender** and **reroll race**: cosmetic, so relatively common and cheap.
7. **Reroll a relic's Type** (Chromatic): very rare.
8. **A relic recombinator**, as in Path of Exile.

**Cut for now:** add or remove a trait ("bad, not yet"); lock before a gamble ("too OP"); see before use (Hinekora's Lock); corrupt; jackpot; respec ("no need for now"); raise the ceiling (the star system is the ceiling); inherit from fodder; duplicate.

## Consequences

- The volatile versions of 1 and 2 are gambles used on a merc: a skill can fall, or a random skill can be lost. They refine D-0961 point 1, where items that raise a merc are risk-free: the plain versions stay risk-free, and the volatile ones are a chosen risk.
- [docs/design/currency.md](../design/currency.md) holds the list as its brainstorm section.
