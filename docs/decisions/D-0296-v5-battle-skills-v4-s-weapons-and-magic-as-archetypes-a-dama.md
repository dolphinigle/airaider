---
id: D-0296
title: v5 battle skills: v4's weapons and magic as archetypes, a damage type and shapes
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-10-30
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: [archive/v4/design/mercs.md (battle skills and damage types)]
---

## Context

D-0294 ruled that a battle skill starts as an archetype: its damage type and the shapes its abilities take (Two-handed: always Physical, area or a slow hit). The answer shapes are Area, Focus, Fast hits, Slow hit, Sure hit and Wound (D-0294, D-0295); defense is Power, not an answer (D-0294). Claude mapped v4's 31 battle skills onto them. The designer's ruling, 2026-10-30:

"polearm: area. weapon and shield: defensive (eg -x% damage taken to self or -x% damage dealt debuff on enemy on their next hit). dual wield: fast hits, wound. single weapon: sure hit, dodge. unarmed: fast hits, dodge. shooting: sure hit, focus. throwing: fast hits, debuffs. fire: fire damage. Frost magic: ice damage. Lightning: Lightning damage (the magic ones should have varied skills). Holy magic: physical damage (remove holy dmage), buffs. Dark magic: chaos damage. animal companion is good, like before its a bag of mixed stuffs depending what pet the ai assigns. remove berserk, executioner, stealth, alchemy, beast blood, ancient blood for now, we can add them later if we need."

## Decision

**Weapons** (Physical):

| Skill | Archetype |
|---|---|
| Two-handed | area or slow hit |
| Polearm | area |
| Weapon and Shield | defensive: less damage taken by the merc, or a debuff so the foe's next hit deals less |
| Dual Wield | fast hits, wound |
| Single Weapon | sure hit, dodge |
| Unarmed | fast hits, dodge |
| Shooting | sure hit, focus |
| Throwing | fast hits, debuffs |

**Magic:**

| Skill | Archetype |
|---|---|
| Fire Magic | Fire damage |
| Frost Magic | Frost (ice) damage |
| Lightning Magic | Lightning damage |
| Holy Magic | Physical damage, buffs |
| Dark Magic | Chaos damage |

- **A magic skill is its damage type, and its abilities vary in shape** ("the magic ones should have varied skills").
- **Animal Companion stays**, as in v4: a mixed bag that depends on the pet the AI assigns.
- **Removed for now:** Berserk, Executioner, Stealth, Alchemy, Beast Blood and Ancient Blood. They can come back if needed.
- **Damage types: Physical, Fire, Frost, Lightning, Chaos**, v4's five. There is no Holy damage, and Dark Magic deals Chaos. This replaces Claude's draft in D-0293.

Claude's notes, for the designer's ruling:
- **Dodge, defensive and buffs are Power** (D-0294), so Single Weapon, Unarmed, Weapon and Shield and Holy Magic carry fewer answers. Unarmed answers only through fast hits; Weapon and Shield answers nothing, so it is the tank who adds Power to whichever squad needs it most.
- **Debuffs** (Throwing) and **buffs** (Holy Magic) need their own short list, like the mod list.
- **Not yet ruled:** Doctor and Defender (Claude proposed keeping them as support skills that add only Power); and Survivor, Precision, Warfare, Leadership, Performance, Dirty Fighting, Retaliation, Concentration and Carousing (Claude proposed cutting them into traits).

**The designer's rulings on the draft** (2026-10-30: "weapon and shield shouldnt be 50% less, too op. maybe 30% less. the dodge bonus like from unarmed should just be passive skills attached to it, like how some mods are passive skills attached to the skills. the debuff should be tokens like in v4, but a lot weaker. like weak is 15% less damage, weak+ is 30% less damage. chain lightnig: deal 40% three times target randomly -- RANDOM TARGETING is a good idea, we should do more. its strong vs single target enemy but weak vs large amount of enemies. by defualt targeting is targeting from front-to-back. enemies too. holy should give token buffs like strength (+15% damage on next hit). same dark should also be tokens like (negate next heal)."):
- **Buffs and debuffs are tokens, as in v4, but much weaker**: a token works on the next hit and is spent. Weak: the foe's next hit deals 15% less; Weak+: 30% less. Strength: the next hit deals +15%. Holy Magic gives buff tokens like Strength; Dark Magic gives debuff tokens, like one that cancels the foe's next heal.
- **Shield Bash's cut is 30%, not 50%** ("too op"): Weak+.
- **A skill can carry a passive**, as some mods are passives attached to an ability: Unarmed's dodge bonus is its passive, not part of an ability.
- **Random targeting is good; use more of it.** Chain Lightning hits a random foe 3 times: strong against a lone foe, weak against many.
- **By default an attack targets front to back**, foes' attacks too. **The player sets the squad's order, as in v4** (designer, 2026-10-30: "squad order for unit yes player set it like in v4"), so the front merc takes the foes' hits first.
- **Evasive becomes an enemy-only cut of the next hit** (D-0295), which fast hits answer.

**Shapes and targeting** (designer, 2026-10-30: "yes remove foresight just use evasive. boss doesnt necessarily sit at the back it depends on the boss. no random targeting is usually a BAD thing. drop focus as shape yes, replace with random targeting. its good if only 1 enemy since it just means they target the main one always."):
- **Random targeting is usually a drawback**, so an ability that targets at random is priced stronger for it. Against a lone foe the drawback vanishes: it always hits that foe. **It replaces Focus as a shape** and is the answer to Single target. (This narrows "RANDOM TARGETING is a good idea, we should do more": more of it as a priced drawback.)
- **Focus is dropped as a shape.** The answer shapes are now Area, Random targeting, Fast hits, Slow hit, Sure hit and Wound.
- **Foresight is removed**; Evasive covers it (D-0295).
- **A boss's place in the line depends on the boss.**

**Claude's first draft: one ability for each skill**, to test the system (designer, 2026-10-30: "draft one ability each first then tell me. goal is to test if this system works well enough"). Baseline: 100% to one foe every 5s (20% a second); the numbers are balance.

| Skill | Ability | Effect | Cooldown | %/s, 1 foe → 3 foes |
|---|---|---|---|---|
| Two-handed | Cleave | 80% to the target, 50% to every other foe | 6s | 13 → 30 |
| Polearm | Sweep | 60% to every foe | 5s | 12 → 36 |
| Weapon and Shield | Shield Bash | 70%; Weak+ on the foe (its next hit deals 30% less) | 5s | 14 |
| Dual Wield | Flurry | 40% | 2s | 20 |
| Single Weapon | Lunge | 90%, can't be dodged | 5s | 18 |
| Unarmed | Jab | 40%; Unarmed's passive: +X% dodge | 2s | 20 |
| Shooting | Aimed Shot | 160%, can't be dodged | 9s | 18 |
| Throwing | Crippling Knife | 45%; Weak on the foe (its next hit deals 15% less) | 2.5s | 18 |
| Fire Magic | Fireball | 120% Fire to the target, 40% to every other foe | 8s | 15 → 25 |
| Frost Magic | Ice Lance | 220% Frost | 10s | 22 |
| Lightning Magic | Chain Lightning | 40% Lightning 3 times, each at a random foe | 5s | 24, spread |
| Holy Magic | Blessed Strike | 80%; Strength on an ally (its next hit deals +15%) | 5s | 16 + the token |
| Dark Magic | Hex | 90% Chaos; a token on the foe that cancels its next heal | 5s | 18 |
| Animal Companion | (a wolf) Bite | 50% | 2.5s | 20 |

What the draft shows (Claude):
- **Fast hits don't answer Evasive.** Dodge is rolled per hit, so ten small hits lose the same share as one big hit; they only smooth the luck. Either Evasive is answered by sure hits alone (fast hits then answer Foresight), or Evasive changes, e.g. it dodges hits above a size, or it dodges one hit every few seconds.
- **Single target and Swarm are one axis**: area loses against a lone foe and single-target abilities lose against five. Focus needs no shape of its own; every single-target ability has it.
- **No shape answers Boss**; only the Slayer mod does. A slow hit or Focus could.
- **Thorns and Foresight work as written**: Thorns hurts a 2s ability 2.5 times as often as a 5s one; Foresight eats 75% of a 220% Ice Lance but only of one 40% Flurry.
- **Wound has one home so far** (Hex); Dual Wield's wound ability is its second.
- (The table above carries the designer's rulings.)

## Consequences

- Five damage types make 15 type battle mods (Weak, Resistant and Immune to each, D-0295), and 4 conversion targets for each ability (D-0294).
- Open: each skill's 3–4 abilities; the magic skills' shapes; the buff and debuff list; the support skills and the cut ones.
