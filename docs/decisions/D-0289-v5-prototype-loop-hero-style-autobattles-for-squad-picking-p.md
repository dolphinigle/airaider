---
id: D-0289
title: v5 prototype: Loop Hero-style autobattles for squad picking per quest
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-10-28
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer (2026-10-28), after weighing it twice: "i think loop hero is better. our battle system has spiraled out of control i think. the gist of the loop hero system is going back to what we are trying to build: a squad mgm game. right now darkest dungeon isnt a \"build squad to tackle thigns\", its \"buld a squad that can tackle everything\". auto battle i think partially fix this. for example, say a quest against undead. then in autobattle we want heroes who deal holy damage to go there. ok anyways this is for v5."

The doubt first raised and then set aside: "loop hero is too simple. its core mech is altering the fields AROUND the hero in that game. here we just watch". The answer: the player's choice moves from inside the fight to before it, picking the squad for the quest. That is the squad game D-0002 set out to build. findings.md already holds that watching is fine when the build decides it.

## Decision

**The next prototype (v5) tries a Loop Hero-style battle**, to compare with v4's turn-based fights for fun:
- **Fights are full autobattles**: the player does not act inside a fight.
- **Each merc equips three skills**: one basic attack and two skills with cooldowns. A cooldown skill can carry a condition for when it fires.
- **Stats are of the autobattle kind** (attack speed and the like).
- **The goal is squads built for the quest, not for everything.** A quest shows what it holds (undead), and the player sends the mercs who answer it (holy damage). Foes are still answered through damage types and weaknesses, not foe-class cards (D-0231).

v4 is finished first; this is not built in v4.

## Consequences

- The fun moves to the board and the barracks: reading a quest, picking its squad, building mercs who answer different threats.
- Quests must say enough up front to pick for (D-0288's ticket lines point the same way).
- The kits of D-0286 are much simpler under three skills; much of v4's card work is not carried over.
- Open for v5: what the player does during a fight, if anything; how many mercs a squad sends; how much a quest reveals.
