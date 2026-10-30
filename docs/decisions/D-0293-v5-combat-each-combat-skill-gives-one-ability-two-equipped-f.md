---
id: D-0293
title: v5 combat: each combat skill gives one ability, two equipped, fired on cooldown
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-10-30
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: [archive/v4/design/mercs.md (battle skills and their mods)]
---

## Context

The combat pass (NOW.md, smaller decision 1), opened 2026-10-30. D-0289 holds the draft so far: full autobattles, 2 skills a merc, timed cooldowns, impactful mods. The designer's concept for the pass, 2026-10-30:

"units have all the \"dumb\" skills like farming etc, and they can (randomly/rarely) get specialized skills. This includes COMBAT skills. [...] they then give the units a battle ability. a unit can equip two. each has a cooldown (in seconds) (battle is live), and will be auto used when their cooldown is up. [...] Two-handed skill. same as v4 we will skin this [...] it has an ability called Cleave, which is \"deal 80% physical damage and 50% to all the other enemies\" with xxx cooldown. It has another ability, e.g., \"Big cleave\" which is \"deal 70% physical damage to all enemies\". Which ability they get is random. has mods too like in v4 but simpler since the combat is \"simpler\". then say it has a secondary battle skill, e.g., holy magic with \"Healing blow\": \"Deal 80% damage and heal 40% of it\".. then they can equp both and just fire them as their cooldown is up. if both are fired at the same time they get \"queued\" so animation doesnt stack (but the cooldown still used) (basially 'gcd\"). key designs: we DONT want to allow micro-ing merc skill to fit each quest. i.e., say a merc has a dark and physical skill, then swapping depending on the enemy is an annoying design. so either we just have at most two abilities, or, swapping an ability should take 2-3 weeks in training."

## Decision

- **Work skills are universal; specialized skills are rare** and come randomly. Combat skills are specialized skills (designer).
- **A combat skill gives a battle ability**, rolled at random from that skill's pool: Two-handed gives Cleave (80% physical to the target, 50% to every other foe) or Big Cleave (70% physical to all foes). Holy Magic gives, for example, Healing Blow (80% damage, heals 40% of it). Cooldowns are open (designer).
- **A merc equips two abilities** and each fires on its own as soon as its cooldown (in seconds) is up. The fight is live (designer).
- **A global cooldown queues abilities that come up together**, so their animations never stack (designer).
- **Abilities have mods as in v4, but simpler** (designer).
- **Combat skills are skinned as in v4** (the AI names them for the merc); the skins belong to smaller decision 2, mercs, captives and relics (designer).
- **No per-quest loadout micro** (designer): the player picks the merc for the quest, never the merc's abilities. Either a merc has at most two abilities, or swapping one takes 2–3 weeks of training.

Claude's recommendations, for the designer's ruling:
- **Both:** one ability per combat skill and at most two combat skills, so most mercs have exactly their two and nothing to swap. A rare third combat skill (or a rerolled one) swaps in only through 2–3 weeks at a training building, as a build choice, never a quest-by-quest one.
- **The gacha moves into mods:** with one ability per skill, skill levels reveal mods (working: at skill levels 5, 10 and 15, odds by the skill's star) instead of new abilities. This keeps v4's reveal ("the abilities gacha is very fun", findings.md) without a loadout.
- **Bases in one skill differ in shape** (one target, splash, all foes), so the roll matters by quest: Big Cleave for swarms, Cleave for an elite. That is the squad-picking hook.
- **The cooldown restarts when the ability fires**, so a queued ability loses only the global cooldown's wait.
- **Every merc has at least one combat skill** (v4: a weapon or magic skill always), else a merc can't fight; captives have none.
- **Between abilities, a merc auto-attacks** at its attack speed (open: or the abilities are the only actions and their cooldowns are short).

## Consequences

- A merc's two abilities and their mods are its whole combat identity; squads are built from mercs, not loadouts.
- Retraining is a slow, costly build choice that fills a training building's slots.
- Open: cooldown values, the global cooldown's length, the mod list, the auto-attack, squad size.
