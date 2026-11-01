---
id: D-0296
title: v5 battle skills: v4's weapons and magic as archetypes, a damage type and shapes
status: accepted          # proposed | accepted | rejected | superseded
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

**Scope** (designer, 2026-10-30: "ok go and draft 3 skills for each. buff/debuff token list is good enough for now, combat isnt the main focus of v5 so we dont need to spend to much time on it yet. 3: yup skip. 4: skip, boss is meant for climax moments not a \"have to have answer\" thing."):
- **Each battle skill has 3 abilities** (the low end of D-0294's 3–4).
- **The token list is good enough for now:** Weak, Weak+, Strength, and Dark's cancel-the-next-heal. Combat is not v5's main focus.
- **The support skills and the cut skills wait** (Doctor, Defender; the nine Claude proposed as traits).
- **Boss is for climax moments, not a threat that needs an answer** (D-0295). Slayer stays a mod.
- Skipped too: how many battle mods a fight picks, the generic threat mods, when squads grow.

**Claude's draft: 3 abilities for each skill** (the first is the one above). Baseline 100% to one foe every 5s = 20%/s; E-0029 found area strong in 3-foe fights and the utility abilities under-priced, which is balance. Numbers are balance.

| Skill | Ability | Effect | Cooldown | %/s, 1 foe |
|---|---|---|---|---|
| Two-handed | Cleave | 80%, 50% to every other foe | 6s | 13 (+8 per other foe) |
| | Big Cleave | 70% to every foe | 7s | 10 per foe |
| | Overhead Smash | 250% (slow hit) | 12s | 21 |
| Polearm | Sweep | 60% to every foe | 5s | 12 per foe |
| | Impale | 100% to the front foe and the one behind it | 6s | 17 (×2 with 2+ foes) |
| | Whirl | 30% to every foe, twice | 6s | 10 per foe |
| Weapon and Shield | Shield Bash | 70%, Weak+ on the foe | 5s | 14 + token |
| | Shield Wall | 40%; the merc takes 30% less damage for 4s | 6s | 7 + defense |
| | Bulwark | 50%, Weak on every foe | 6s | 8 + tokens |
| Dual Wield | Flurry | 40% | 2s | 20 |
| | Rend | 35%; the foe can't heal for 3s (wound) | 2s | 18 + wound |
| | Twin Strike | 30%, twice | 3s | 20, 2 hits |
| Single Weapon | Lunge | 90%, can't be dodged | 5s | 18 |
| | Parry | 70%; +30% dodge for 3s | 5s | 14 + dodge |
| | Precise Thrust | 140%, can't be dodged | 8s | 18 |
| Unarmed (passive: +X% dodge) | Jab | 40% | 2s | 20 |
| | Combo | 25%, three times | 4s | 19, 3 hits |
| | Sidestep Kick | 60%; +30% dodge for 2s | 3s | 20 + dodge |
| Shooting | Aimed Shot | 160%, can't be dodged | 9s | 18 |
| | Volley | 50% four times, each at a random foe | 8s | 25, spread |
| | Snipe | 120% to the last foe in line, can't be dodged | 7s | 17 |
| Throwing | Crippling Knife | 45%, Weak on the foe | 2.5s | 18 + token |
| | Knife Fan | 30% three times, each at a random foe | 3.5s | 26, spread |
| | Bola | 40%, Weak+ on the foe | 3.5s | 11 + token |
| Fire Magic | Fireball | 120% Fire, 40% to every other foe | 8s | 15 (+5 per other foe) |
| | Firebolt | 45% Fire | 2s | 23 |
| | Inferno | 90% Fire to every foe | 12s | 8 per foe |
| Frost Magic | Ice Lance | 220% Frost | 10s | 22 |
| | Frost Nova | 50% Frost to every foe, Weak on each | 8s | 6 per foe + tokens |
| | Ice Shards | 30% Frost three times, each at a random foe | 4s | 23, spread |
| Lightning Magic | Chain Lightning | 40% Lightning three times, each at a random foe | 5s | 24, spread |
| | Spark | 30% Lightning | 1.5s | 20 |
| | Thunderstrike | 200% Lightning to a random foe | 8s | 25, random |
| Holy Magic | Blessed Strike | 80%, Strength on an ally | 5s | 16 + token |
| | Rally | 50%, Strength on every ally | 7s | 7 + tokens |
| | Consecrate | 40% to every foe, Strength on an ally | 7s | 6 per foe + token |
| Dark Magic | Hex | 90% Chaos, cancels the foe's next heal | 5s | 18 + token |
| | Curse | 60% Chaos, Weak+ on the foe | 5s | 12 + token |
| | Drain Life | 80% Chaos; heals the merc 30% of it | 6s | 13 + heal |
| Animal Companion | (wolf) Bite | 50% | 2.5s | 20 |
| | (bear) Maul | 150% | 8s | 19 |
| | (hawk) Swoop | 35%, can't be dodged | 2s | 18 |

Claude's notes: every skill now has at least two shapes, so two mercs with the same skill can answer different things (a Fire mage with Firebolt answers Evasive, one with Inferno answers Swarm). Each magic has a fast, a slow or area, and a random or token ability, so magic varies in shape as ruled. Wound now has two homes (Rend, Hex's token). Animal Companion's three are the pets the AI assigns.

**No repeated hits** (designer, 2026-11-01, reviewing the 3-ability draft on its page: "whirl is terrible. we dont want \"twice\" stuffs"). An ability hits its target(s) once a use. Whirl (30% to every foe, twice), Twin Strike (30%, twice) and Combo (25%, three times) are out. Claude's replacements, one hit each, priced on D-0306's budget: Polearm **Long Thrust** (130%, can't be dodged, 7s; answers Evasive), Dual Wield **Frenzy** (35% to a random foe, 1.5s; answers Single target), Unarmed **Haymaker** (200%, 10s; answers Thorns). Open: whether the random multi-hits (Chain Lightning, Volley, Knife Fan, Ice Shards: each hit picks its own random foe) count as "twice".

**Review of the 3-ability draft** (designer, 2026-11-01: "so default is 100%/s. shield wall is bad change it to like 80% damage and a permanent -10% less damage taken. sidestep kick bad. just add a 10% permanent dodge cahcne. dark magic hex bad, just say enemy cannot heal for 3s. drain life bad, just give strength to self or ally. animal companion should have more, like five. and dont \"name\" it like that we want ai to pick the name. name it generically like fast attack etc. animal companion should have a buffing ability and a debuffing ability too. and a random enemy x times hit. again dont forget the principle, we want to keep combat simple-ish in this version", then "so no crazy synergies etc"):
- **Combat stays simple in v5: one idea per ability, no synergies.**
- **Abilities have plain generic names** (Quick Strike, Heavy Strike, Attack All Foes, Random Hits…) for what they do; the AI names them in game (as v4's D-0243). The same label on two skills is the same shape with that skill's numbers.
- **Defensive effects are permanent and small:** Shield Wall becomes 80%/s plus permanently 10% less damage taken; Sidestep Kick a permanent +10% dodge. Claude applied the same to Parry (the class, not the instance). **Permanent means fixed** (designer, 2026-11-01: "guarding attack just be clear, the permanent is NOT per hit. its like 10% less hit, permanent, from the first second, and never change all the prmeannet stuffs are like that"): a permanent effect is on from the fight's first second and never stacks or changes; using the ability adds nothing to it. **It is a passive** (designer: "its basically a PASSIVE skill"): an ability can carry a passive, as a skill can (Unarmed's dodge), priced the same way.
- **Hex:** the foe can't heal for 3s, nothing else. **Drain Life:** Strength on the merc or an ally instead of the heal.
- **Animal Companion has five abilities**, generic, including a buffing one, a debuffing one and random hits ("a random enemy x times hit"). This answers the open question above: **random multi-hits stay**, since each hit picks its own foe; "twice" means repeated hits on the same target.
- The full set, fixed to D-0306's budget (every ability 90–105%/s), is on the abilities page (docs/battle-abilities.html). **Approved** (designer, 2026-11-01: "ok looks good. you can save and record.").

## Consequences

- Five damage types make 15 type battle mods (Weak, Resistant and Immune to each, D-0295), and 4 conversion targets for each ability (D-0294).
- The 3-ability draft is reviewed and approved (2026-11-01). Later (designer: combat isn't v5's main focus): more tokens, the support skills and the cut ones.
