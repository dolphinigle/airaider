---
id: D-0252
title: "Each level up the player picks one of three offered stats; offers fixed by the merc's seed"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0018]      # partial: only how the third coin is chosen
superseded-by: D-0253          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0018 gives three stat coins a level, at most one per stat, led by the two talents; the third is random. A merc whose talents miss its skills (a healer without the healing stat) can't be helped. The designer, 2026-10-25: "level up should offer player a choice between three attributes randomly, it will be guarnteed to get chosen. the three attributes chosen each level is predetermiend by the character seed to prevent save scumming. This is so that if you get a healer with the wront talent you can still 'save' it a bit."

## Decision

Everything in D-0018 stands except the third coin: **the player picks it from three offered stats.** To be playtested.

- The first two coins are rolled as before (a talent, then the other talent or a random stat).
- The offer is three of the four stats those coins missed, so a level still raises three different stats (Claude's proposal, the designer agreed). A stat missing from the talents is offered 3 levels in 4.
- **Every level is fixed by the merc's own seed**, the two rolled coins and the offer alike: reloading or doing things in another order never changes them. A star-up's reset to Lv 1 replays the same offers.
- **A recruit that comes at a higher level still starts at Lv 1**, with the banked XP to level at once to its level; the player makes each level's pick at the Training Hall. (Recruits join at Lv 1 today, D-0163, so this binds once higher-level recruits exist.)

## Consequences

- The Training Hall shows the two rolled coins and three stat buttons; at Lv 3 and Lv 5 the stat pick comes with the skill pick.
- Power stays where it was (still three coins a level); only control is added.
- Engine (Claude): the merc's seed comes from the dice state at its creation, without drawing from the campaign's dice, so existing seeds keep their rosters; old saves derive it from the merc's id and starting stats. The auto-player picks the stat its main battle skill uses.
