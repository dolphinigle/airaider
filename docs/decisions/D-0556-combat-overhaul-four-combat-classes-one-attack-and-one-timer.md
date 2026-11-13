---
id: D-0556
title: Combat overhaul: four combat classes, one attack and one timer per unit
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # on acceptance it replaces the combat parts of D-0293, D-0294, D-0296, D-0331, D-0332, D-0333 (listed under Consequences)
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0202]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-11-13, verbatim:

> ok i think we want to do the combat overhaul. right now we have way too many combat skills and thats very confusing. Instead, combat should just be divided to several skills, e.g., "melee (str), ranged (dex), black magic (int), white magic (cha)". the two abilities per unit design didnt work clearly, so lets just make only one -- for ones with combat skills, based on that, for ones without, based on their highest skill with penalty. we still want to let ai let the units have "archetypes", e.g., two handed swords, etc -- probably via skinned abilities. same with magic, we probably just skin them. unsure if we want to also add trait to the unit, e.g., say they have a melee (str) skill, then they get one of the weapon traits (Eg two handed, etc). here's the core issues with combats that we want to resolve: (1) its not readable at all, the combat part. pls looka t loop hero, loop hero is relatively readable. (2) the combat skills DOESNT MATTER what the shape is to player.

Then, after the compact: "ok lets do the combat redesign. first you think hard, decide as best as you can, then propose via an artifact" and "keep the goals in mind. also if you feel there are other issues other than the ones i list do list them".

Earlier (2026-11-11): "the combat skills doesnt work. the reason: there really is no functional different from user perspective for the different weapon types."

This record is Fable's proposal (the core tenet: Fable decides core design). **It is `proposed`: the designer accepts, changes or rejects it.** The proposal page with a live toy fight: https://claude.ai/artifact/76GPffhhYsXkNxiHK2NQqq (source in `docs/mocks/combat-overhaul/`). The survey behind it is E-0202.

**Goals held to** (from D-0289, D-0293, D-0467, D-0468 and the standing rules): the game is picking the squad for this quest; a fight is mostly a stat check with a little strategy; a wide roster wins; the player watches the quest and can follow it; mercs are grown, not replaced; prototype (one number over a rule, delete over add); the AI is flavour and facts show as data.

**Problems** (the designer's two, then Fable's five):

1. The fight cannot be read (16 to 41 events a second on screen; Loop Hero shows 2 to 3).
2. A skill's shape makes no difference to the player.
3. The difference does not live on the skill: each of the 15 skills deals one of three abilities and the shape sits on the ability, so the skill's name predicts nothing.
4. Every ability is priced to the same damage and every foe is the same, so in a plain fight every merc is the same merc; differences show only against five quest traits, at 10 to 30%.
5. Nobody has a role: everyone hits the front foe, nobody protects, nobody heals.
6. Ability mods are a second invisible layer (up to 5 per ability, about 10% each).
7. The odds number picks the squad and never says why.

## Decision

1. **Four combat skills, each a class with one rule that shows.** A merc has 0 or 1 combat skill, never 2.

   | Class | Attribute | Its one attack | Built in | Rhythm |
   |---|---|---|---|---|
   | Melee | STR | hits the front foe | Tough: takes 25% less damage | steady |
   | Ranged | DEX | shoots the front foe | never dodged (ignores Evasive); never touches (no Thorns) | fast, small |
   | Black magic | INT | hits every foe | its element is its damage type (Fire, Frost, Lightning, Chaos) | slow, big |
   | White magic | CHA | hits the front foe, weaker (Holy: never weak, never resisted) | heals the most hurt merc for a share of the hit | medium |
   | No combat skill | best skill | one plain hit on the front foe at half strength, at the merc's best skill level | none | steady |

2. **One attack and one timer per unit,** mercs and foes alike. No second ability, no queue, no random targets: every single-target attack hits the front foe.
3. **The weapon or school is a skin** the AI picks from a short engine list per class (the 15 old skills become the list) and names. A skin changes the name and look only. The one exception is the black mage's element, which is its damage type.
4. **Weapon traits: not in the first build** (Fable's answer to the designer's open question). If two mercs of a class feel too alike in play, add one trait per fighter, each one visible rule (drafts: Great weapon also hits the foe behind for half; Shield takes 40% less; Twin blades twice as fast for half the hit; Crossbow slow heavy bolts).
5. **Cut:** the 15 skills and their 47 abilities, the 5 weak abilities, ability mods, tokens (Weak, Weak+, Strength, Strength+, Block+, no-heal, haste), per-ability passives, and the fight-wide STR damage and DEX cooldown bonuses (the attribute works through its class skill; CON still gives HP).
6. **Kept:** levels, stars and the attribute factor on a skill; HP, injuries, Retreat; damage types and foe families; the six quest traits; crits; the played-out odds; foes as one attack on a timer hitting the front merc.
7. **Quest traits point at classes,** shown as chips on the quest card and beside each merc in the squad picker: Swarm wants Black magic; one big foe wants Melee and Ranged; Evasive wants Ranged; Thorns hurts Melee and no-skill mercs; Regenerating wants focused damage; Weak and Resist want the right element. White magic pays on every long or hard quest.
8. **The fight screen follows Loop Hero:** fixed places; an HP bar and an attack bar per unit; each class moves its own way (lunge, arrows, an element-coloured wave, a bolt plus a green heal number); 2 to 3 actions a second at 1x, a normal 3-v-3 fight about 20 s and a boss about 30 s; one number per hit sized by importance; a reason tag when a rule fired; a result card with damage dealt, taken and healed per merc. This replaces `docs/design/combat-readability-proposal-2026-11-11.md` and keeps its "do first" items.
9. **Numbers are the balancer's.** On paper the one attack is worth the old two together (200%/s) and the no-skill attack the two weak ones (100%/s), so the foe table by level holds; then one quick bench. Starting prices: Melee about 160% with Tough, Ranged 180%, Black magic 70% to each foe, White magic 110% plus a heal of a fifth of the hit.

**Questions put to the designer:** (1) cut ability mods (it reverses the 2026-10-30 ruling "core abilities keep mods")? (2) weapon traits later, not now? (3) the player picks their own character's class at the start of a new game? (4) does any class read wrong, mainly White magic as hit plus heal and Black magic as slow hit-all?

## Consequences

- On acceptance it replaces the combat-skill parts of D-0293 (two locked abilities), D-0294 (mods), D-0296 (the ability list, shapes and tokens), D-0331 (weak abilities), D-0332 (battle skill attributes) and D-0333 (Berserk), and `docs/design/combat.md` and the battle-skill parts of `mercs.md` are rewritten.
- Touched outside the fight: recruit rolls (battle count 0/1, the class deal, minimum stars), tickets' skill leans, the founder's guaranteed combat skill, relic umbrellas Combat and Magic, the squad-size rule, fight XP, unit art keys, and the AI prompts (the ability calls fold into the recruit call).
- A new game is needed after the build (no save compatibility, D-0498).
- Build order after the designer's go: (1) rules and text UI, one Opus builder, economy check level; (2) the stage, UI only; (3) the designer plays; then weapon traits if wanted.

## Options considered

- **Weak and Resist pointing at the four skills instead of damage types** (a four-icon triangle): simpler, but it drops "fire against undead" and leaves the black mage's school a pure skin. Lost to keeping the settled family table (D-0310).
- **Weapon traits in the first build** (two per class): supported by E-0202's patterns 3 and 5, but it puts twelve things to learn where four are still unproven. Deferred, with the drafts ready.
- **Ranged hitting the back foe:** a visible difference, but with identical foes it only spreads damage, a hidden penalty. Lost to front-first targeting for everyone.
