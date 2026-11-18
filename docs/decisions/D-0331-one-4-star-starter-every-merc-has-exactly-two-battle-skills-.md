---
id: D-0331
title: One 4★ starter; every merc has exactly two battle skills, weak generic ones filling the gaps
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-03
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # amends D-0298 (starter stars; 0/1/2 battle skills) and D-0293/D-0308 (a merc with no battle skill stands idle)
amends: [D-0298]       # backfilled 2026-11-18 from the text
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
- It stands first in the roster.
- **Only the 4★ is sure to have a real battle skill.** The other two roll their battle count like any recruit. The designer (2026-11-03): "with this combat change you can drop the requirement that two has battle skills at start. only guarnatee one." … "or rather the 4* is guaratneed". The 4★ has two real battle skills (designer: "the 4* rolls TWO battle skills"). This replaces D-0298's "2 of the 3 starters can fight".
- Everything else about the starters stays as it is (Lv 1).

### 2. Weak abilities fill every merc to two
The designer's rulings on the first draft (2026-11-03): "one skill fighter should GET an ability too, one of the weak abilities. (2) the weak abilities should be named by ai so their names above should be generic. (3) half is good. they are "based" on the strongest star skill (and second setrongest). for example, miner is based on the miner skill and scales based on that. small fast hit, one big hit, two hits on random foes are all good. the other twos hould be: one cleave, and one debuff with weaker."

- **Every merc has exactly 2 abilities.** The real battle-skill roll (0/1/2 at 50/10/40%) stays, and each missing ability is a **weak ability**:
  - a one-skill fighter gets 1 weak ability;
  - a merc with no battle skill gets 2.
- **Budget: half, 50%/s** (designer: "half is good").
- **Each weak ability is based on a non-battle skill and scales with it:**
  - the first weak ability takes the merc's highest-star non-battle skill, and the second takes the next highest (designer: "miner is based on the miner skill and scales based on that");
  - ties go to the higher trained level, then to ALL_SKILLS order (Claude).
  - **Its level** is that skill's effective level, trained plus gear decimals, like a battle skill's. The skill's attribute factor is left out, because STR, DEX and CON already act in the fight (Claude).
  - **Training:** a fight trains the base skill at the fight's rate, as it does a battle skill. Work and checks train it as before. Without this, a one-skill fighter's weak ability would stay at Lv 1, because fighters quest rather than work (Claude, after review).
- **Generic names; the AI skins them, as before:**
  - the engine deals three of the five for each weak slot, and the AI picks and names it for the merc and the base skill (a miner's Quick Strike might read "Pick Jab");
  - a merc's two weak abilities are different;
  - with the AI off, the engine picks at random.
- **No mods. All five are Physical** (Claude).

| Ability (generic) | Cooldown | Effect | Worth |
|---|---|---|---|
| Quick Strike | 2s | 100% hit | 50%/s |
| Heavy Strike | 8s | 400% hit | 50%/s |
| Random Hits ×2 | 4s | 2 × 125% at random foes (×0.8) | 50%/s |
| Two-Foe Attack (cleave) | 6s | 200% to each of the first two foes (1.5×) | 50%/s |
| Weakening Strike | 4s | 140% hit + Weak on the target | 35 + 15 = 50%/s |

## Consequences

- mercs.md, combat.md and loop.md change:
  - "a merc with no battle skill stands idle, 0 Power" is gone;
  - Power counts the weak abilities;
  - the starter rule adds the 4★.
- **Squads:**
  - every merc in a squad adds damage, so check-only picks cost less;
  - work skills gain a fight payoff: a 5★ Miner hits harder than a 1★ one.
- **Old saves:** fill the empty slots on load (engine pick).
- **Balance:** a bench re-run is needed. The 4★ starter and the extra damage both make the opening easier, and the quest odds shift.
