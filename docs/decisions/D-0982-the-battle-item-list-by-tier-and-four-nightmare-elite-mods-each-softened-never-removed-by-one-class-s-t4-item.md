---
id: D-0982
title: The battle-item list by tier, and four nightmare elite mods, each softened (never removed) by one class's T4 item that uses an essence and a second good
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0981 set the tier identities of the battle items the Arsenal unlocks (D-0978): T1 between fights or general buffs, T2 reactive, T3 damage types, T4 counters to the nightmare's elite mods. The Quest Rework artifact (https://claude.ai/artifact/R8vjg8Nqgz79xNqdFC8QYB) v8 drew items for each tier. The designer, 2026-11-18, verbatim:

> T1 keep: Bandages, whetstone, padded jack (+10% HP instead). T2: Map (parchment) (+30% instead), Healing draught (potion) (once per QUEST, heal 50% when below 50% is good), smelling salts. T3: one group unlock per offensive class: Fire Bomb, Frost Bomb, Lightning Bomb, Spirit Bomb, Chaos Bomb (ranged ability user only, adds extra attack of each element, unlcoked together). Scroll: Explosion, Scroll: Arcana (magic ability user only, both unlocked together, adds extra attack that uses the element of the caster's main attack) (one for swarm, one for boss fights). Coating: Venom, Coating: Paralysis (melee only, deals extra damage to regenerating/dodging/... enemies and makes enemy stops healing / dodging / ...). Charm: melee, magic, ranged (+x% damage to frontliner melee, midliner magic, or backliner ranged damages) -> the buffer. T4 should be unlockables each softening one specific enemey elite mod -- elite mod cannot be fully mitigated and are the main reason nightmare quests are scary. for example, elite mods can be: Undying (rise again to 100% hp), ironclad (take 60% less damage), frenzied (dobule attack speed), and herculean (deal double damage). each countered by an unlockable, and each unlockable requires ONE specific class. so MELEE gets Armorpiercer for dealing with ironclad (reducing it to 30% less damage), RANGED gets smoke (reducing extra damage from doubled to 30%), spirit gets calming incense (30% attack speed only), and magic gets undeath ward (rise again only to 30% hp). you can have each of these consume TWO goods instead. all the T4 should consume essence with another goods. pls propose

## Decision

1. **T1:** Bandages, Whetstone, Padded jack (+10% HP).
2. **T2:** Map (parchment, +30% on checks), Healing draught (potion; once a quest, heals 50% when the carrier drops below 50% HP), Smelling salts.
3. **T3, one group unlock per offensive class:**
   - **Bombs** (Ranged only, unlocked together): Fire, Frost, Lightning, Spirit and Chaos Bombs, each an extra attack of its element.
   - **Scrolls** (Magic only, unlocked together): Explosion (for swarms) and Arcana (for bosses), each an extra attack in the caster's main attack's element.
   - **Coatings** (Melee only): Venom and Paralysis, extra damage to regenerating, dodging and similar foes, and the foe stops healing, dodging and so on.
   - **Charms** (the buffer): Melee, Magic and Ranged, +x% damage to the frontline Melee, the midline Magic or the backline Ranged.
4. **T4 items soften one elite mod each; no elite mod is ever fully mitigated.** Elite mods are the main reason nightmare quests are scary. The four:
   - **Undying** (foes rise again at 100% HP): Magic's **Undeath ward**, they rise to 30% HP only.
   - **Ironclad** (foes take 60% less damage): Melee's **Armorpiercer**, 30% less.
   - **Frenzied** (foes attack twice as fast): Spirit's **Calming incense**, 30% faster only.
   - **Herculean** (foes deal double damage): Ranged's **Smoke**, 30% more only.
5. **Each T4 item needs one specific class to carry it and uses two goods: an essence and one other good.**

## Consequences

- Cut from the artifact's v8: Trail rations, the Smoke bomb, the Warding charm, Thorn wraps, the Powder bomb, the Shuriken, the Flash powder, the essences as T3 items, and v8's five elite mods and their counters.
- The goods for each item, the numbers marked x and the open readings (who carries a Charm, whether a T4 item works for the squad) are Claude's proposal in the artifact, for the designer to review.
