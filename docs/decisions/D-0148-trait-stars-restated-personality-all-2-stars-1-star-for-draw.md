---
id: D-0148
title: "Trait stars restated: personality all 2 stars, 1 star for drawbacks; 25 backgrounds, x1.5 leans"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0147]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

D-0147 made a trait's star its rarity and added backgrounds from Fort of Chains. The designer, 2026-10-24:
- "pesronality should all be two stars. 1 star is generally for the "drawback" ones."
- "give me the backgrounds first, i dont think we want all of them, some are weird like demigod" · "remove drifter, wildman, exiled prince. need a doctor background too. then pls check if this covers all the skills or soem skills require backgrounds?"
- "no need to restrict yourself to only 3 skills per background" · "umm start with a list that makes sense first. dont overstretch each at start"
- "it should only make the skills more likely but NOT that much" · "like 1.5x or 2x at most"
- "should add a commander background then or military officer." · "cultist out" · "Add wizard background 4*"

## Decision

Everything in D-0147 stands (a trait's star is its rarity, the effect never scales; race and gender starless; background is one starred trait per merc, no passive, the image's clothing; it leans personality and race leans background) except what is restated here.

**1★ is for drawbacks.** Body: 1★ Weak, Frail; 2★ Tall, Short, Fat, Skinny; 3★ Strong, Tough. Marks: 1★ Scarred, 3★ Sharp-eyed. **Every personality trait is 2★.** Backgrounds start at 2★.

**Rolling** (Claude): D-0147's star odds (1★ 50%, 2★ 30%, 3★ 13%, 4★ 5%, 5★ 2%), renormalized over the stars a kind actually has, shifted toward rarer stars by the merc's star.

**Every lean is ×1.5** (Claude, inside the designer's "1.5x or 2x at most"): a leaned skill, background, personality or body end counts 1.5 times an unleaned one. A Soldier gets Polearm in an 8-skill deal 37% of the time instead of 27%. This replaces D-0147's split-lean rule. No skill needs a background; every legal skill keeps its base odds.

**Skill-star lift:** a 4★ background lifts its leaned skills' stars by ½★, a 5★ by 1★ (cap 5★).

**The 25 backgrounds** (Fort of Chains' list, trimmed), each with the skills it leans:
- **2★:** Soldier (Polearm, Weapon and Shield, Defender, Warfare) · Farmer (Polearm, Animal Companion, Athletics, Cooking) · Hunter (Shooting, Animal Companion, Survival, Perception) · Thief (Dual Wield, Stealth, Thievery, Streetwise) · Sailor (Single Weapon, Carousing, Athletics) · Laborer (Two-handed, Survivor, Athletics) · Thug (Unarmed, Dirty Fighting, Intimidation) · Bandit (Throwing, Dirty Fighting, Intimidation, Survival) · Merchant (Persuasion, Streetwise) · Entertainer (Performance, Throwing, Persuasion) · Cook (Carousing, Cooking)
- **3★:** Mercenary (Two-handed, Executioner, Carousing) · Monk (Unarmed, Concentration, Survivor) · Priest (Holy Magic, Doctor, Lore) · Apprentice (Fire, Frost and Lightning Magic, Concentration) · Smith (Two-handed, Smithing) · Doctor (Doctor, Alchemy, Lore) · Scholar (Concentration, Alchemy, Lore) · Engineer (Shooting, Engineering) · Officer (Warfare, Leadership, Single Weapon)
- **4★:** Knight (Weapon and Shield, Defender, Leadership) · Noble (Single Weapon, Leadership, Persuasion) · Assassin (Stealth, Executioner, Alchemy) · Witch (Dark Magic, Alchemy) · Wizard (Fire, Frost and Lightning Magic, Concentration, Lore)
- **5★:** none yet.

## Consequences

- D-0147 is superseded. design/mercs.md §Traits carries this record.
- Unleaned: Precision, Retaliation, Berserk. Thin: Holy Magic (Priest), Dark Magic (Witch). They roll at base odds.
- "Officer" is a working name (the designer offered Commander or military officer).
- Per-background personality leans, race leans and icons are Claude's to fill in at build time.
