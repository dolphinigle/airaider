---
id: D-0583
title: Class passives by place in the squad: Melee stronger at the front, Ranged stronger behind
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The combat overhaul (D-0556) gives each class one rule (Melee Tough, Ranged never dodged, Magic hits every foe, Spirit helps). The squad's order only decides who is hit: foes hit the front merc, the first living one. The designer, 2026-11-13, verbatim:

> the battle styles should have minor passives. for example, melee is +10% damage when at front, -10% when at back. ranged is opposite. magic doesnt have it.

## Decision

**The classes get a small passive by the merc's place in the squad** (designer):

- **Melee:** +10% damage at the front, −10% behind.
- **Ranged:** −10% damage at the front, +10% behind.
- **Magic:** none.

The details below are Claude's reading (build), the designer may overrule any of them:

- **The front** is the first living merc, the one the foes hit. Every other living merc is behind. It is read at each attack, so when the front merc falls the next one fights at the front from then on. A merc alone is at the front.
- **Spirit and the plain hit: none**, as Magic (the designer named no passive for them; a Spirit at the front is already never healed).
- One number a class: `P.fight.classes.<class>.front` (Melee 0.1, Ranged −0.1): damage × (1 + front) at the front, × (1 − front) behind. It multiplies the hit, so a Spirit-style share of a hit would follow it; counters and cleaves follow their hit.
- Shown as data, not prose: the class rule line on the merc card in both UIs, and a small up or down chip by each merc's slot in the squad picker so a reorder shows what it changes. The fight log and the stage need no new tag.
- The estimate (the auto-player's squad search) counts it, and the auto-player tries orders with it.
- "Battle styles" is read as the four classes, because the example is by class. The flavour styles (Polearm, Bow and the rest, D-0576) keep no rule. Open with the designer: whether each flavour style should carry its own minor passive later.

## Consequences

- The squad's order now matters for damage as well as for who is hit: a Melee front with Ranged behind is the natural squad.
- A Ranged merc alone fights at −10% and a Melee merc alone at +10%: this helps the slow Melee moves alone and trims Ranged, the fastest class alone (E-0207 solo table).
- It moves class parity (three Melee net about −3%, three Ranged about +3%), so it is built inside the pre-playtest balance pass (D-0582) before the foe hits are tuned.
- `docs/design/combat.md` class table; `P.fight.classes`; `fight/sim.ts`; the estimate; both UIs' merc card and squad picker.
