---
id: D-1001
title: The quest mod list (Vampiric, Venomous, Ambush, Volatile, Mirrored, Ethereal, the Swarm's Guardian) and the five Melee poisons; Spirit items are quest-wide buffs; easy quests may carry items
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

After D-1000 (mod stars) the designer asked for more mods "adjacent to the regenerating etc" and then for the counters. Claude brainstormed in rounds (2026-11-18); the designer's answers, verbatim and in order:

> good: vampiric, venomous, warded, ambush. lets brainstorm more first. more ideas pls.

> ideally we want to change spirit so spirit now counter the other half of the mod while melee (coatings) counter half of the mods

> best if we can make magic/melee/spirit all counters too indirectly

> volatile good. guardian should be the a stronger "swarm": lots of dpsers hiding behind a tank -- swarm with higher stars will have stronger guardians, encouraging multi hits. for thorns yea have two variations, one that reflect melee/ranged, one that reflect magic/spirit. ok good enough i think, show all the mods then design the "counters" and propose

> venomous should be 2/4/8/16/32. warded bad, remove. ambush should instead make mercs 1/2 slower for the first x seconds. swarm doesnt work that way, instead, swarm has a Guardian as the first enemy with high health. higher stars = higher health. so it punish teams that cannot hit back enemies. so for counters, here's the theme. Spirit items should be a quest-wide buffs. for example, a spirit item could be: Foe cannot regenerate, +10% hp to all mercs.

> melee should be inflicting debuff. for example, "melee hits inflict Poison: dealing x% extra chaos damage per second and stopping vampirism.

> ok do this for melee: venom good. for evasion coating: Paralytic Poison: extra lightning damage and cant evade. for thorns: Corrosive Poison: extra fire damage and cant thorn. for volatile: ??? Poison: extra forst damage and no burst. want a fifth posion that deal spirit damage ideally

> i dont think you have to ENFORCE no items on easy quests. its just players are encouraged not to use items because its easy. Ethereal good idea.  numbing poiton good. ok coatings done. show me the rest

## Decision

1. **The starred mods (with D-1000's Regenerating, Evasive, Thorns, Resist):**
   - **Vampiric:** foes heal a share of the damage they deal.
   - **Venomous:** foe hits poison a merc, 2 / 4 / 8 / 16 / 32% of max HP a second.
   - **Ambush:** the squad acts at half speed for the first seconds of a fight (the seconds grow with the star).
   - **Volatile:** a slain foe bursts on the front line.
   - **Thorns in two kinds:** Thorns reflects melee and ranged hits; **Mirrored** reflects magic and spirit hits.
   - **Ethereal:** foes take less physical damage.
   - **Swarm:** its first foe is a **Guardian** with high health, higher with the star; it punishes squads that cannot hit the foes behind it.
   - **Warded is out.**
2. **Melee counters are debuffs its hits inflict (coatings, all poisons):** **Venom** (extra chaos damage a second; stops Vampiric), **Paralytic Poison** (extra lightning damage; the foe can't evade), **Corrosive Poison** (extra fire damage; no thorns), **Numbing Poison** (extra frost damage; no burst on death), **Soulbane Poison** (extra spirit damage; an Ethereal foe turns solid).
3. **Spirit counters are quest-wide buffs,** each a counter plus a buff, e.g. "Foe cannot regenerate, +10% hp to all mercs."
4. **Every class counters, directly or indirectly** (Magic and Ranged through their items' own effects).
5. **Easy quests may carry items;** nothing forbids it, the player is just encouraged not to because easy quests are easy.

## Consequences

- Claude's numbers, to the balancer: Vampiric 10 / 20 / 40 / 80 / 160% of damage dealt; Ambush 3 / 5 / 8 / 12 / 20 s; Volatile 10 / 20 / 40 / 80 / 160% of the foe's max HP; Mirrored as Thorns (50 / 100 / 200 / 400 / 800); Ethereal -30 / 50 / 70 / 85 / 95% physical damage; the Guardian x2 / 3 / 5 / 8 / 12 a normal foe's HP; a poison's damage starts at 20% of the carrier's hit damage a second, 5 s after the last hit; Evasive 40 / 60 / 80 / 90 / 95% cut, back every 5 / 4 / 3 / 2 / 1 s (proposed, not yet answered).
- The poisons replace D-0983's flat coating rule (+30% vs fitting foes, mechanic off for the entire fight) and the Venom / Paralysis / Barbs coatings; every coating uses the poison good.
- The Charms (D-0982) give way to the Spirit blessings; the rest of the Spirit design, the other item tiers and the T4 name clash (the T4 softener "Coating: Corrosive" against Corrosive Poison; Claude proposed renaming the T4 one "Coating: Melting") are still with the designer.
- Easy quests get item slots (D-0997 item 3 built none, the artifact's proposal).
