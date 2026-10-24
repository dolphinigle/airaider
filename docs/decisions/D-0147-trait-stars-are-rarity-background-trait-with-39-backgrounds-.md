---
id: D-0147
title: "Trait stars are rarity; background trait with 39 backgrounds in five stars"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0068, D-0146]
superseded-by: D-0148      # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

D-0068 gave every trait a star that scaled its passive a little. Claude proposed a background trait modelled on Fort of Chains (`src/scripts/data/traits/traits_background.ts`: one background per unit in four rarity tiers, rarer tiers giving bigger skill bonuses). The designer, 2026-10-24:
- "background is ok i think fort of chains have a good."
- "for traits we earlier wanted traits to have stars. but i think right now we kinda just want to assign stars as their "rarity" instead of having the traits varyfing by stars."
- "agree with yours. tier should be stars though"

## Decision

Everything in D-0146 stands (personality effects, 1–3 personality traits, body sizes, the known gap) except its star lines, restated here.

**A trait's star is its rarity.** Each trait has one fixed star, 1★–5★; its effect never scales. Rarer body traits and backgrounds are better or more special; a personality pair's star is flavor rarity only (both ends are mirrored trade-offs). Race and gender stay starless (D-0111).

**Rolling** (Claude's working odds): a draw lands on 1★ 50%, 2★ 30%, 3★ 13%, 4★ 5%, 5★ 2%, then on a trait of that star. A higher merc star shifts the odds toward rarer stars. This replaces D-0146's "the merc's star leans Strong and Tough". The top stat still leans its matching body end; body axes still roll one end or neither.

**Stars:**

| Kind | 1★ | 2★ | 3★ | 4★ | 5★ |
|---|---|---|---|---|---|
| Body | Weak, Frail | Tall, Short, Fat, Skinny | Strong, Tough | | |
| Marks | Scarred | | Sharp-eyed | | |
| Personality | Brave/Craven, Calm/Wrathful, Kind/Cruel, Gregarious/Quiet, Stubborn/Fickle, Temperate/Greedy | Humble/Proud, Patient/Reckless, Chaste/Lustful | Zealous/Cynical | | |
| Background | 16 (below) | 9 | 6 | 4 | 4 |

**Background: one per merc**, a trait with a star and no passive. It is the image's clothing and the description's anchor.
- **It makes 3 skills likelier** in the recruit's skill deal (the material-trait rule, D-0139: raises odds, never guarantees).
- **A 3★ background lifts those skills' stars by ½★, a 4–5★ background by 1★** (cap 5★). Skill stars set XP gain and ability-mod odds (D-0067), so a rare background is better at its thing without touching coins (D-0040).
- **It leans personality** (a Knight is more often Brave, a Thief more often Greedy), and **race leans background** (elves toward Scholar and Mystic, orcs toward Thug and Mercenary). Same rule: more likely, never guaranteed.

**The backgrounds** (Fort of Chains' list without its slavery and sex backgrounds), each with the 3 skills it leans:
- **1★:** Soldier (Polearm, Weapon and Shield, Warfare) · Pirate (Dual Wield, Carousing, Intimidation) · Laborer (Two-handed, Athletics, Survivor) · Woodsman (Two-handed, Survival, Shooting) · Thug (Unarmed, Intimidation, Dirty Fighting) · Sailor (Throwing, Athletics, Carousing) · Nomad (Shooting, Survival, Animal Companion) · Thief (Dual Wield, Stealth, Thievery) · Servant (Stealth, Cooking, Persuasion) · Bandit (Throwing, Dirty Fighting, Intimidation) · Clerk (Lore, Streetwise, Engineering) · Merchant (Persuasion, Streetwise, Leadership) · Farmer (Polearm, Animal Companion, Cooking) · Entertainer (Performance, Throwing, Persuasion) · Cook (Cooking, Carousing, Doctor) · Drifter (Dirty Fighting, Streetwise, Survival)
- **2★:** Mercenary (Berserk, Executioner, Carousing) · Monk (Unarmed, Concentration, Survivor) · Hunter (Shooting, Survival, Animal Companion) · Informer (Stealth, Streetwise, Perception) · Artisan (Smithing, Engineering, Alchemy) · Sage (Lore, Persuasion, Leadership) · Priest (Holy Magic, Doctor, Leadership) · Apprentice (Fire, Frost or Lightning Magic, Concentration, Lore) · Artist (Performance, Persuasion, Perception)
- **3★:** Adventurer (Athletics, Perception, Survival) · Smith (Two-handed, Smithing, Survivor) · Wildman (Unarmed, Berserk, Survival) · Engineer (Shooting, Engineering, Alchemy) · Scholar (Lore, Concentration, Alchemy) · Healer (Doctor, Holy Magic, Alchemy)
- **4★:** Knight (Weapon and Shield, Defender, Leadership) · Noble (Single Weapon, Leadership, Persuasion) · Assassin (Stealth, Executioner, Alchemy) · Mystic (Dark Magic, Concentration, Lore)
- **5★:** Royal (Single Weapon, Leadership, Persuasion) · Crime Lord (Dirty Fighting, Intimidation, Streetwise) · Demigod (Holy Magic, Leadership, Defender) · Mistwalker (Dark Magic, Stealth, Lore)

## Consequences

- D-0068 and D-0146 are superseded. D-0111 stands. D-0039's kinds gain background.
- The "background" weighting assumed by D-0017, D-0035 and D-0093 is now defined.
- Icons for backgrounds and per-background personality and race leanings are Claude's to fill in at build time.
- Still open: the description line and image line (after all traits, designer).
