---
id: D-0294
title: v5 ability mods: same count per merc by star, about +10% each, in categories
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-10-30
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: [archive/v4/design/mercs.md (the AI picks from a deal), archive/v4/design/ability-budget.md (mods and Hunter mods)]
---

## Context

The combat pass (D-0293) left the ability mod list open, to be designed with the enemy traits. The designer opened it with the core abilities' mods, 2026-10-30:

"for the attacking abilities (like cleave), i think we want three or four per battle skill. AI is given like three then asked to pick one, same as v4. the skills should all have the same number of mods which is rolled at start, same rule as v4 (higher stars = more likely to have mods). each mod adds an avearge of 10% damage, and have at most five mods (roughly speaking, number of mods is \"equal\" to its star, but skewed a bit. FIVE mods should be extremely rare). zero mod only possible if the skill is one or one and half star. [...] damage conversion that also add 8% damage, cannot convert to own type of damage. a pure +10% damage. heal 10% of the damage dealt. deal 20% of damage to all other enemies. -20% dodge chance to enemies (the \"conditional\" ones should be stronger since they are \"useless\" against wrong targets). deal 10% as bleed (need to do this mech later, but probably follow path of exile. e.g., bleed is damage over time for the next 5s. its just flavor and even more \"enemeis weak to xxx\"), ok i realize this falls into categories, so lets do categories instead. first is damage type conversion. second is pure damage. third is extra effectiveness against certain content. we later need to do the enemy design, which we have to design the battle skills and enemy types so that certain skills are effective against certain enemy types (for example, aoe attacks effective against swarms)."

## Decision

- **A battle skill has 3–4 attacking abilities.** The engine deals three; the AI picks one, as in v4. Without the AI, the engine's pick stands.
- **The abilities have the same number of mods, rolled at the start**, by star as in v4: higher stars make mods likelier.
- **The mod count is roughly the star, skewed:** at most 5, and 5 is extremely rare. Zero mods only on a 1★ or 1½★ skill. (The designer tried v4's cap of 4 and went back to 5 the same day: "actually lets keep 5 as before".)
- **A mod is worth about +10% damage on average.**
- **Conditional mods are stronger**, since they do nothing against the wrong foes.
- **Mods come in categories:**
  1. **Damage type conversion:** turns the hit to another type and adds 8% damage. Never to the ability's own type.
  2. **Pure damage:** +10% damage.
  3. **Extra effectiveness against certain content:** each one answers some foes. Examples:
     - 20% of the damage to every other foe (swarms).
     - −20% dodge chance on the foes it hits.
     - (10% of the damage as Bleed: dropped with damage over time, below.)

**The designer's rulings on the categories** (2026-10-30: "conversion should also have that change damage to dot damage, eg conversion to bleed, poison, etc. the answer should just be answer for each category that we'll make later. the leech 10% go to pure."):
- **Conversion also turns damage into damage over time**: to Bleed, Poison and the like, as well as to another damage type.
- **The answers are one answer for each enemy category**, made later with the enemy design.
- **No damage over time** (designer, 2026-10-30: "hmm actually dots cause unnecessary complexity i think. remove it."): no Bleed, Poison or the like, on conversions or anywhere else. Conversion turns damage into another damage type only.
- **+10% crit chance is a mod** (designer, 2026-10-30: "i want to add: +10% crit chance"), so v5 fights have crits. Claude: at a ×2 crit it is +10% damage on average, a pure mod; the base crit chance and multiplier are balance.
- **Leech (heal 10% of the damage dealt) is a pure mod.** Healing stays rare: 10% of the damage is far below any foe's damage.
- **The ability and enemy designs are made together**, so that certain abilities beat certain enemy types: area attacks beat swarms.

Claude's notes, for the designer's ruling:
- **Which star sets the count?** Claude: the merc's star. The count is rolled once, and both core abilities get it; it is the merc's "rarity you can see".
- **The AI picks the mods from a deal too**, as in v4: the engine deals count + 2 fitting mods, and the AI picks the count. Without the AI, the engine's pick stands.
- **Price a conditional mod by its reach:** about 10% ÷ the share of fights it works in. One that works in a third of fights is worth about +30% there. This is v4's Hunter rule (+80%) made milder, since v5 mods stack up to 5.
- **Answers are effects, not foe names:** "20% to every other foe" beats swarms, never "+30% against undead". This keeps D-0231 (a card never works only against a foe class).
- **At most one conversion mod per ability.** A second one would undo the first.
- **Mod count odds**, a draft for the balancer (% for each count):

  | Star | 0 | 1 | 2 | 3 | 4 | 5 |
  |---|---|---|---|---|---|---|
  | 1★ | 50 | 50 | | | | |
  | 1½★ | 20 | 65 | 15 | | | |
  | 2★ | | 60 | 35 | 5 | | |
  | 2½★ | | 25 | 55 | 20 | | |
  | 3★ | | | 55 | 40 | 5 | |
  | 3½★ | | | 20 | 60 | 20 | |
  | 4★ | | | | 60 | 39 | 1 |
  | 4½★ | | | | 20 | 77 | 3 |
  | 5★ | | | | | 90 | 10 |

## Consequences

- A merc's mod count is a visible part of its worth, and mods are the main way two mercs with the same ability differ (D-0293).
- Open: the full mod list per category, designed with the battle mods (D-0295); passives are dropped (D-0293); the answer for each battle mod (D-0295), after the archetypes (designer, 2026-10-30: "we'll come back to this after enemy CATEGOREIS"); the abilities of each battle skill.
