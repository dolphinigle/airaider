---
id: D-0331
title: One 4★ starter; every merc has exactly two battle skills, weak generic ones filling the gaps
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-11-03
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # amends D-0298 (starter stars; 0/1/2 battle skills) and D-0293/D-0308 (a merc with no battle skill stands idle)
superseded-by:
evidence: []
sources: []
---

## Context

The designer (2026-11-03): "(1) the starting roster should have ONE four star -- in real game itll be the character the player created. (2) for characters with less than TWO battle skills, add generic, weaker battle skills so that every character has exactly two. you should design 3-5 of those weak battle skills. same as before it gets proposed to the ai. pls propose these abilities. it should be weak (maybe half budget of normal? or 2/3? what do u think) propose first."

findings.md: v3/v4 fixed dead turns "by squads of 3 … not by a fallback attack" (E-0015, D-0157). This is a fallback attack, but a chosen, skinned, weak one, and it answers a different problem: half the mercs stand idle in a fight.

## Decision

### 1. One 4★ starter (the player's character)
- One of the 3 starters is a 4★ merc; the other two stay 1★. It is rolled like a recruit at 4★, so its skill stars and mod counts tilt up.
- It is one of the two fighters and stands first in the roster.
- Everything else about the starters stays as it is (Lv 1, exactly 2 with a real battle skill).

### 2. Weak battle skills fill every merc to two
- **Every merc has exactly 2 battle skills.** The real roll (0/1/2 at 50/10/40%) stays. Each empty slot gets a **weak battle skill**.
- **Budget: half, 50%/s** (Claude's pick over 2/3). The order stays clear:
  - a non-fighter does 2 × 50 = 100%/s, the same as one real ability;
  - a one-skill fighter does 150%/s;
  - a full fighter does 200%/s.

  At 2/3, a non-fighter (133) would outdo what a one-skill fighter does today (100).
- **Weak skills are unstarred (1★) and roll no mods.** A 1★ skill's soft cap is level 5, so they fall further behind as the merc levels. They gain XP in fights like any battle skill, and they never become a merc's top skill.
- **Proposed to the AI as before:**
  - the reveal deal holds 2 more weak skills than the empty slots need (4 of the 5 for a non-fighter, 3 for a one-skill fighter);
  - the AI picks, and it skins and renames them like any ability;
  - with the AI off, the engine picks at random.
- **Each weak skill has one ability.** Prices follow combat.md's budget table. All are Physical.

| Weak skill | Ability | Cooldown | Effect | Worth |
|---|---|---|---|---|
| Brawling | Quick Strike | 2s | 100% hit | 50%/s |
| Cudgel | Heavy Strike | 8s | 400% hit | 50%/s |
| Rock Throwing | Random Hits ×2 | 4s | 2 × 125% at random foes (×0.8) | 50%/s |
| Dirty Fighting | Weakening Quick Strike | 4s | 140% hit + Weak on the target | 35 + 15 = 50%/s |
| Bracing | Guarding Strike | 5s | 200% hit; passive −10% damage taken | 40 + 10 = 50%/s |

## Consequences

- mercs.md, combat.md and loop.md change:
  - "a merc with no battle skill stands idle, 0 Power" is gone;
  - Power counts the weak abilities;
  - the starter rule adds the 4★.
- **Squads:**
  - every merc in a squad adds damage, so check-only picks cost less;
  - Bracing gives a non-fighter a reason to stand in front.
- **Old saves:** fill the empty slots on load (engine pick).
- **Balance:** a bench re-run is needed. The 4★ starter and the extra damage both make the opening easier, and the quest odds shift.
