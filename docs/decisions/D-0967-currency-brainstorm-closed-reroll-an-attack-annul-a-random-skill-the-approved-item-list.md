---
id: D-0967
title: The currency brainstorm closes: reroll an attack, annul a random skill; the approved item list
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

For the last brainstorm round the designer asked me to look over the whole game. I proposed:
- exalt an attack (add one mod, up to a maximum);
- forget a chosen skill;
- a death ward;
- raise a ticket's level;
- reroll which Type a relic slot asks for.

The designer, 2026-11-17, verbatim:

> for ability it should instead reroll the entire mods, using the same "probability" for mods (ie higher stars = more mods). it can increase/reduce number of mods. should igve it a new name. basicaly "reroll" the ability. forget a skill should be like orb of annulment, remove a RANDOM skill. so its high risk. and very rare. Death ward bad, remove. raise ticket level bad. reroll type of slot bad. ok good otherwise. save and record the list of approved items and ready for /compact .

## Decision

1. **Reroll an attack.** It rerolls all of a fighter's attack mods with the usual odds, where a higher star gives more mods, so the count can rise or fall. The attack gets a new name.
2. **Annul a skill** (the Orb of Annulment). It removes a random skill, so it is high risk, and it is very rare.
3. **Cut:** the death ward, raising a ticket's level, rerolling a slot's Type.
4. **The brainstorm is closed.** The approved list is the one below. It still has no values, drops or sources (D-0962, D-0964).

**The approved items.** Every item has a star (D-0963).

*Unit items, for mercs, captives and thralls:*
1. **Raise a skill's star**, up to the item's star. Forms:
   - specific (one named skill);
   - generic (any skill the player picks, very rare);
   - random (nothing happens if the skill is already at or above the item's star);
   - volatile (50% up, 50% down), specific or generic.
2. **Add a skill.** Forms:
   - conditional: a combat skill if the unit has none, a non-combat skill if it has fewer than 3;
   - the added skill's star is rolled on its own, and the rarer version leans toward more stars;
   - volatile (even rarer): adds one skill, removes a random one, on any unit.
3. **XP for a skill**: specific, generic or random. The item's star sets the XP it holds. The soft cap makes it safe.
4. **Tome of experience**: XP for the unit's own level.
5. **Attribute trade**: +1 to one attribute and −1 to another. The odds tend to flatten the attributes, but by luck it can skew them further.
6. **Healing potion**: heals an injury.
7. **Reroll an attack**, as point 1 above.
8. **Annul a skill**, as point 2 above.

*Ticket items, for recruit, captive and Material tickets. A ticket used on loses its pre-roll and rolls at its opening (D-0964):*

9. **Heavy reroll** (Chaos), with a star floor. Its steering variant rerolls with a lean.
10. **Reroll the stars and keep the skills** (Divine), and its pair, **reroll the skills and keep the stars**.
11. **Exalt a ticket**: adds a random lean, up to a maximum number of leans.
12. **Reroll gender**, **reroll race**: cosmetic, common and cheap.
13. **Material currencies** (forge.md rule 8): Reforge, Lift, Add.

*Relic items:*

14. **Relic recombinator**. The result gets a new name. A relic is never rerolled.

*Shards*: any item can also come as fragments that make up a whole item.

*Elsewhere:* battle tonics, the items a unit carries on a quest, are FT-015. Timed base buffs, designed with the weekly events, are FT-016.

## Consequences

- [docs/design/currency.md](../design/currency.md) holds this list as its approved item list.
- Next, per FT-010's process:
  - what each use raises (half a star or a whole one);
  - which skills each item works on;
  - whether the cap rises with the star;
  - then sources and counts, the designer's call, probably Prestige tier rewards first.
