---
id: D-0295
title: v5 battle mods: the foes' archetypes a fight picks, each with its answer
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-10-30
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []
---

## Context

D-0293 left the enemy traits to design with the mods; D-0294 put the ability mods' answers off until the foes are known ("we'll come back to this after enemy CATEGOREIS"). Claude proposed eight quest enemy archetypes after Loop Hero, each with one answer, in opposed pairs (Swarm vs Giant, Evasive vs Thorns). The designer's ruling, 2026-10-30:

"giant: just write as single-target. completely lacks other foes. most quests have like 2-4 foes. swarm is 5. single target is 1. -- evasive good. btw these are actually \"battle mods\" i think. game will pick a few. so add the weak-to-xxx archetypes for each element. and resistant/immune-to-xxx for each element too. remove warded, its replaced byt he above. remove brute. remove commanded. add boss: has a dangerous boss. thorns good. regenerating good. good enough for now i think. pls note in the design doc this is allowed to be increased, and that we also need more of the \"generic\" monster mods later thatjust increase their threat budget (eg +20% damage)."

## Decision

**Battle mods** describe a fight's foes. The game picks a few for each fight, and each one asks for an answer that a merc's abilities either give or don't (D-0293: on hard quests the squad must answer them or lose).

**Most fights have 2–4 foes.**

| Battle mod | The foes | Answer |
|---|---|---|
| **Swarm** | 5 foes | Area: hits all or several foes |
| **Single target** | 1 foe and no others | Random targeting (D-0296) |
| **Evasive** | the next hit on them deals 75% less, renewed now and then (enemy only) | Fast hits, or hits that can't be dodged |
| **Thorns** | every hit that lands hurts the attacker | Slow hits |
| **Regenerating** | heal fast | Wound: hits that stop their healing |
| **Boss** | one dangerous boss among them | none needed: a climax moment (designer, 2026-10-30: "boss is meant for climax moments not a \"have to have answer\" thing"); Slayer stays a mod |
| **Weak to X** | one for each damage type | Deal X |
| **Resistant to X / Immune to X** | one of each for each damage type | Deal another type |

- **The list may grow** (designer): these are enough for now.
- **Foresight is removed; Evasive covers it** (designer, 2026-10-30: "yes remove foresight just use evasive. boss doesnt necessarily sit at the back it depends on the boss. no random targeting is usually a BAD thing. drop focus as shape yes, replace with random targeting. its good if only 1 enemy since it just means they target the main one always."). Evasive's cut is answered by fast hits and ignored by sure hits.
- **Single target is answered by random targeting**, which replaces Focus as a shape: random targeting is usually a drawback, and against one foe it always hits the one.
- **A boss's place in the line depends on the boss.**
- **Evasive is not a dodge chance** (designer, 2026-10-30: "evasive should be an enemy only thing like reduce next damage hit by 75% or something"): it is an enemy-only effect that cuts the next hit by 75%. Claude: per-hit dodge loses the same share of fast and slow hits alike, so a dodge chance could not be answered by fast hits (D-0296). As written, Evasive and Foresight are the same mod; Claude suggests merging them under Evasive, with sure hits ignoring it.
- **Foresight counters slow hits** (designer, 2026-10-30: "so enemy mod that is strong against slow hits: periodic block or foresight (every xxx seconds reduce damage of next hit by 75%) for example. add it or just put \"something for that\"."), as Thorns counters fast hits. **The shape is "fast hits", not "many hits"** (designer, 2026-10-30: "instead of many hit should be fast hits"). A periodic block is the same idea. Claude: so every ability shape (D-0294) meets a battle mod that punishes it, and one that it answers.
- **Generic battle mods are needed later**, ones that only raise the foes' threat budget (+20% damage and the like), with no answer of their own.
- **Removed:** Warded (the weak, resistant and immune mods replace it), Brute and Commanded.

Claude's notes, for the designer's ruling:
- **Boss's answer:** Protection (taunt, shield, heal), so support mercs have a job now that Brute is gone; or burst damage on one foe.
- **The damage types** are Physical, Fire, Frost, Lightning and Chaos (designer, D-0296), so there are 15 type mods.
- **Immune to X** can stop a squad dead when every merc deals X; it fits hard quests, where answers are required.
- **Opposed pairs:** Swarm and Single target, Evasive and Thorns. No merc answers both sides of a pair, which rewards a wide roster.

## Consequences

- The ability mods' answer category is built from this table: one answer for each battle mod (D-0294).
- Boss needs no answer (above). Skipped for now (designer, 2026-10-30): how many battle mods a fight or quest picks and how a quest shows them; the generic mods; more battle mods.
