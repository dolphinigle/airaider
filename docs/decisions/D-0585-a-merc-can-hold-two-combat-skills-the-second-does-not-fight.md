---
id: D-0585
title: A merc can hold two combat skills: the second does not fight
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The combat overhaul gave a merc 0 or 1 combat skill, and that skill is its class (D-0556 item 1, D-0561 item 3). D-0584 made the fighting style a trait on the footing that a merc has one combat skill. The Laboratory's Mage needs Magic and the Shrine's Priest needs Spirit (D-0574), so with one combat skill each, a base's Magic and Spirit workers are also its only Magic and Spirit fighters. The designer, 2026-11-13, verbatim, in order:

> also just checking, its possible that the combat skill are not a merc's highest skill, correct?

> actually i took it back. a merc can have several (at most two) combat skills. the 2nd just have no COMBAT effect. but things like magic/spirit can have out-of-combat effect

> so they can have several style traits (at most two)

## Decision

**A merc holds 0, 1 or 2 combat skills. Only the first fights; the second has no combat effect. Each has its own style trait, so a merc has at most two style traits** (designer). This changes D-0556 item 1 and D-0561 item 3 on the count only, and D-0584 on "one style trait".

The details are Claude's reading (build):

- **Which one fights:** the one with the higher star (a tie: the first rolled). It is fixed for life, as stars are. The player does not switch it (open: a switch would be one button later).
- **The fighting skill** is everything the overhaul built: the class, the move, the mods, a Magic merc's element, the fight call, the matchup chips, the art key.
- **The second combat skill** is a skill with a star and a level and a style trait, and nothing else: no move, no mods, no element, no place in a fight, the estimate or the matchups. It counts wherever a skill is asked outside a fight: a Job that needs it (the Laboratory's Mage: Magic; the Shrine's Priest: Spirit), a skill check, a ticket, a buyer, a relic quality. A second Melee or Ranged skill does little today; that is allowed.
- **Style traits:** one for each combat skill, dealt from that class's list (race rules as D-0580). A style trait is tied to its class ("Unorthodox" is in every list, and a merc is not dealt the same style name twice). The fight call names the weapon for the fighting style only; the second style keeps no skin.
- **The recruit roll:** `P.roster.battleCount` 50 / 50 for 0 / 1 becomes 50 / 35 / 15 for 0 / 1 / 2 (a number for the balancer). Each combat skill takes one starred-skill slot. The founder keeps exactly one, never Spirit. A ticket may lean two.
- **Shown** in both UIs: the second skill sits in the skill list like any skill with a short mark that it does not fight; both style traits sit with the traits, the fighting one first.

## Consequences

- About one recruit in seven can staff the Laboratory or the Shrine without being a Magic or Spirit fighter (15% hold two, and the second is Magic or Spirit about half the time).
- `v5/src/engine/roster/index.ts` (the roll, the art key), `params.ts` (`battleCount`), the merc card in both UIs, `docs/design/mercs.md` and `combat.md`. The fight code reads the first combat skill only, as it does now.
- The roll's rng draws change: the golden is regenerated, and one quick bench runs on the merged tree.
