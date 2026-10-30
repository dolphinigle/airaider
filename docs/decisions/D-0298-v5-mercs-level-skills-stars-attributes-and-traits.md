---
id: D-0298
title: v5 mercs: level, skills, stars, attributes and traits
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-10-30
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Smaller decision 2 (NOW.md): mercs. What is already ruled: levels 1–20, a skill's level capped by both the merc's level and its talent star (a soft cap; 5★ has none; 0★ is incapable) (D-0291); work skills universal, specialized skills rare (D-0293); two locked core abilities, one per combat skill (D-0293); a mod count by star (D-0294); attributes fixed at recruitment, small bonuses (D-0293); traits in place of passive battle skills (D-0293); skill level is the main Power lever, about +20% damage and HP a level (D-0297).

The designer opened the pass, 2026-10-30: "key concepts we have now: level, skill level (which is capped by their level), star, star on each skill, skill being some are \"global everyone have\" while some others are only if they have stars ont hes kill. My take: we also want \"late game\" skills to have a minimum star (eg dark magic is only available at 2 star or higher), and a limitation for battle skills to have at most two. any other design? also effect o level, how to level up skills, oh an dattributes too."

## Decision

- **A merc has a level, a star, and a star on each skill**; a skill's level is capped by the merc's level (D-0291) (designer).
- **Universal skills: every merc has them; specialized skills only when the merc has a star in them** (designer).
- **Late-game skills have a minimum star**: Dark Magic exists only at 2★ or higher (designer).
- **At most two battle skills per merc** (designer).

Claude's notes, for the designer's ruling:

**Stars**
- **The merc's star is a budget**: it sets the mod count (D-0294) and the odds of its skill stars, rolled once at recruitment (findings: a star that sets the odds of every roll stays true, E-0004). The card shows the merc star; the skill stars are the detail.
- **Minimum stars make late skills late for free**: higher-star recruits grow commoner over the game (D-0291), so a 2★-minimum skill shows up mid-game and a 3★ one late, with no unlock rule. Claude's tiers: common (any star), advanced (2★+: Dark, Lightning, Doctor), elite (3★+).
- **Battle skills and abilities:** two battle skills give one ability each; one battle skill gives two abilities from its pool; none gives none (D-0293). Every merc then has 0 or 2 abilities.
- **A skill star can rise, rarely** (half a star, from an event or a deed), so a veteran isn't simply replaced by a better recruit (findings open: attachment vs better recruits, E-0025).

**Level**
- **Merc level does:** caps every skill (hard); sets HP (about +20% a level, D-0297); raises Comfort need and wages (the upkeep, D-0291); and **at Lv 5, 10 and 15 deals a trait choice** (pick 1 of 3), the level-up moment that the dropped passive unlocks had (D-0293).
- **Skill level does:** scales its ability's damage (battle skills, about +20% a level, D-0297) or its work output and check odds (work skills).

**XP**
- **A skill grows by use**, as in RimWorld: a farmer's Farming, a fighter's two battle skills (both get the fight's XP), a check's tested skill.
- **Merc XP is the total of its skill XP** (one rule), plus a quest-end bonus (findings: quests as the merc XP unit, E-0008). Home work levels a merc too (D-0291).
- **Capped XP banks, never wastes:** a skill at the merc's level keeps its XP and levels the moment the merc does; a merc short of the Comfort its next level needs banks its XP until Comfort is met. A benched merc never falls behind for good (D-0293's note).
- **Past the star's soft cap, half XP a level** (D-0291's open number).
- **No skill decay**: decay punishes the wide roster the game rewards (D-0293).
- **The Training building** (NOW item 4) turns a merc's week into XP for one chosen skill, slower than use: the route for a skill the base has no job for.

**Attributes** (fixed at recruitment, small bonuses)
- **Four:** STR (Physical damage; Construction, Mining, Woodcutting), DEX (dodge; Smithing, Cooking, crafting), INT (magic damage; Doctor, Research), END (HP; Farming, hauling, the labor jobs). Social checks are a skill, not an attribute.
- **Rated −2 to +2**, most mercs 0 or ±1, each step ±5% to what it touches. Small enough that the talent star decides the job, big enough to tell two 3★ farmers apart.
- **Attributes don't steer the skill rolls**: the designer chose AI picks from engine deals over stat leans (findings, E-0009, E-0011).

**Traits** (in place of passives, D-0293)
- **1–2 at recruitment, up to 3 more from levels and events**; good and bad, as in RimWorld (Tough +HP; Glutton eats double; Greedy +wages; Night Owl; Brawler).
- **Traits don't follow the star**: a 2★ can carry a great trait, so a low star still has reasons to stay (D-0293: reward a wide roster).
- **Event traits make stories**: Scarred after a close call, Doctor's Debt after an operation (D-0291: close calls and skill rolls are the attachment).
- **Traits shape, not flat power** (D-0293's notes on passives): a trait changes how a merc plays, eats or costs; flat +damage traits make every merc good everywhere.

## Consequences

- Open: the skill list (universal, specialized, battle) and each skill's minimum star; the star-cap numbers (Claude's draft in D-0291: 4 levels a star plus 1); the trait list; captives and relics (the rest of smaller decision 2).
