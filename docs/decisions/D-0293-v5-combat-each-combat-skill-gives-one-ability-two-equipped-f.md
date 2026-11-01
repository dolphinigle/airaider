---
id: D-0293
title: v5 combat: each combat skill gives one ability, two equipped, fired on cooldown
status: accepted          # proposed | accepted | rejected | superseded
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

**The designer's rulings on Claude's first answer** (2026-10-30): "no abilities gacha is irrelevant for this i think. you can make them give passive battle skills instead, the core skills shoudl stay. i think in this case lets stick with locking the two core skills. then they ALSO have a customizable \"passive battle skills\", maybe 1 at start then can unlock to 4 as game progresses (eg through loyalty quests or something). these should be ai-created from choice, think of a blank skill with mods from v4. [...] coodlwon restart when ability fires yea. not every merc has combat skill, now that our focus isnt purely combat. between abilities they just stand still. the \"auto attack\" is the abilities. the core conept: healing should be rare, with atuobattle we want damage to always outdamage heals. pls check loop hero for enemy design".
- **Two core abilities, locked.** No ability gacha: a merc's core abilities never change.
- ~~**Passive battle skills**~~ **dropped** (designer, 2026-10-30: "actually lets keep 5 as before, but DITCH PASSIVE SKILLS ideas. i think traits work better"): no passive battle skills; merc traits take that role (smaller decision 2). The dropped idea was the customizable layer: 1 at the start, up to 4 unlocked over the game (for example through loyalty quests). Each is made from a choice, like a blank v4 skill with mods, and the AI creates it.
- **A cooldown restarts when its ability fires.**
- **Not every merc has a combat skill**: the game is no longer only about combat.
- **No auto-attack.** Between abilities a merc stands still; the abilities are the attacks.
- **Healing is rare, and damage always outpaces healing** (core concept).
- **Enemies follow Loop Hero's design** (to work out).

**The shape of combat** (designer, 2026-10-30, on Claude's notes: "yup so combat is mostly just stat check, with a little of strategy now. exactly what we want i think, a lot easier to balance. we want damage types too. and accuracy/dodge too."):
- **Combat is mostly a stat check, with a little strategy**, which is easier to balance. The strategy is in picking the squad.
- **The core abilities keep their mods** (designer, 2026-10-30: "core abilities keep mods [...] to make them more varied/exciting"), rolled with the ability and locked with it, so two mercs with the same Cleave still differ. Passives have mods too.
- **Damage types stay**, with foe resistances and weaknesses. (The list is ruled in D-0296: Physical, Fire, Frost, Lightning, Chaos.) Claude's first draft: v4's Physical, Fire, Frost, Lightning, plus Holy and Dark (the designer's examples) in place of Chaos.
- **Dodge only, no accuracy** (designer, 2026-10-30: "remove accuracy, we only have dodge. \"accurate\" attack just have mdos that make it always land or something"): a foe's or merc's dodge is its chance to avoid a hit, rolled per hit. An accurate attack is a mod (this hit can't be dodged). Multi-hit abilities answer evasive foes; one big hit is a gamble against them.
- **Squad size grows 1 → 2 → 3** (designer, 2026-10-30: "lets start at 1-3 (early quests are like 1 unit, later grows to 2, then 3)"): early quests take one merc, later ones two, then three.

**Levels and the Power check** (designer, 2026-10-30: "ability level affect its damage directly, so it should behave similar with skill checks, you wan tto \"match level\" to defeat enemies. key diff though, skill checks are usually testing one or two skills. combat is like \"power\" check so solvable with more."):
- **An ability's level scales its damage directly.** As with skill checks, the squad has to match the quest's level to win.
- **A skill check tests one or two named skills; a fight is a Power check**, so more of anything solves it: more levels, more mercs, more damage.
- **On harder quests, the squad has to answer the foes' traits, or it loses** (designer, 2026-10-30: "i think the \"enemy trait works as discount\" is the other way around. For harder quests, you want to match it otherwise youll lose. Harder = higher level / higher stars? its undecided its balancer's task."). Easy quests can be won with Power alone; on hard ones Power is not enough without the match. What makes a quest harder (level, stars) is balance. The ability's level is its combat skill's level, capped by merc level and star like work skills (Claude, from D-0291).

**The goal is to reward a wide roster** (designer, 2026-10-30): no merc answers everything, so the company that keeps many different mercs wins more quests. Locked abilities, trait-gated hard quests and home jobs all serve it. Claude's notes: the limited merc slots (D-0291) make it a choice of which answers to keep; and a benched merc must not fall behind for good (work XP, D-0291; banked XP), or the player levels only one squad.

**Stats** (designer, 2026-10-30: "mercs will have stats too (str etc) which are not improving every level, static from start, and just give small bonuses to things"): mercs have attributes (STR and the like), **fixed at recruitment**, never raised by levels, each giving **small bonuses**. The list and what each touches (combat, work, checks) belong to smaller decision 2, mercs.

Claude's notes, for the designer's ruling:
- (Passives dropped, above; these four notes are moot.) **A passive is made once and stays**, like the core abilities; changing it costs weeks of training or a rare currency. A passive that swaps freely brings back the per-quest micro.
- **Passives shape the core abilities; they don't add flat power**: Cleave also Bleeds, +30% against undead, the first ability fires at the start of the fight. Flat +damage passives make every merc good everywhere, which is v4's failure (D-0289).
- **"AI-created from choice":** the engine deals a blank passive's mods (budget-priced, as in v4) and the player picks; the AI only names it. Free AI mechanics failed (findings.md, E-0003). Without the AI, the engine's name stands, so the core works without AI.
- **Passive unlocks need a core route too**, such as merc levels 5, 10 and 15; loyalty quests are AI content for later.
- **A merc with no combat skill can still go on quests** for its checks (a Doctor, a Scout), at a cost: it stands in the fight doing nothing.
- **HP carries over between a quest's fights.** With damage always ahead of healing, a quest is attrition, the rare healer is worth something across a whole quest, and Retreat is a real choice.
- **Enemies as Loop Hero builds them:** each foe is a stat profile plus one trait, and each trait asks for an answer that a merc's two fixed abilities either give or don't. Swarm (many weak foes: area damage), heavy hitter (Skeleton: slow, huge hits; kill it fast), evasive (Harpy, Ghost: many small hits), sustain (Vampire, vampirism: burst damage), revive (undead: holy damage), counter (punishes many small hits), a buffer that shields the others (target it first), plus a quest modifier that turns healing into damage (Loop Hero's Swamp). A quest shows its foes' traits, and the player picks the mercs who answer them.

## Consequences

- A merc's two locked abilities and its traits are its whole combat identity; squads are built from mercs, not loadouts.
- Open: the enemy trait list, the ability mod list (D-0294) and the battle mods (D-0295), designed together (designer, 2026-10-30); when squads grow to 2 and 3. Cooldowns and other numbers are balance.
