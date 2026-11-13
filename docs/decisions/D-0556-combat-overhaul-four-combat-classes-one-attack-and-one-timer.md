---
id: D-0556
title: Combat overhaul: four combat classes, one attack and one timer per unit
status: accepted          # proposed | accepted | rejected | superseded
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

**Questions put to the designer (version 1):** (1) cut ability mods (it reverses the 2026-10-30 ruling "core abilities keep mods")? (2) weapon traits later, not now? (3) the player picks their own character's class at the start of a new game? (4) does any class read wrong, mainly White magic as hit plus heal and Black magic as slow hit-all?

### Version 2 (2026-11-13), after the designer's first answers

The designer, verbatim:

> ok lets work on the combat proposal. the "try it" is nice, thats the pace we want i think or close to. (1) we want to keep the named ability etc from v5. so while you have an overall theme, we still want each one to be offered a choice. basically keep v5 version but have a wider variety of selection. so the weapon choice makes sense. probably also want engine to give ai selection of weapon style they can pick from and ai can pick one? (2) healing could be VERY broken so that has to be properly managed. for example, one way is that haelers cannot be healed themself. what do you think? also there should no any pure healing otherwise a fight can go on forever -- if an enemy heals, they should have ramping damage for instance. the Pick chcaracter class at start is after v5. character creation is almost "final thing" we make in game making.

**Settled by these answers (designer):** the toy's pace is the target; a dealt choice stays (the engine deals weapon styles, the AI picks one and names the move); healers are not healed and there is no pure healing; picking your own character's class waits until after v5.

**Changes to the Decision above (Fable, still proposed):**

10. **Weapon styles replace items 3 and 4.** Each class has a pool of styles; the engine deals three from the fighter's class, the AI picks one, picks the exact weapon from that style's list and names the move. One style is one move with one visible twist (no second pick inside a style); a style never breaks its class's promise; every style of a class is worth the same on a plain fight. A merc with no combat skill gets no deal, only the AI's name.

    | Class | Styles (the twist) |
    |---|---|
    | Melee | Shield (takes 40% less instead of 25%), Great weapon (the swing also hits the next foe for half), Twin blades (twice as fast, half the hit), Spear (strikes back when hit), Berserker (hits harder the more hurt it is) |
    | Ranged | Bow (fast, small shots), Crossbow (slow, heavy bolts), Throwing blades (hits the front two foes), Longbow (picks off the weakest foe), Sling (knocks the target's attack bar back) |
    | Black magic | Fire (the biggest blast), Frost (knocks every foe's attack bar back), Lightning (half the blast, twice as often), Dark (foes it hits cannot heal for 6 s). The element is still the damage type. |
    | White magic | Holy light (heals the most hurt fighter), Nature (heals every hurt fighter a little), Ward (blocks part of the next hit on the front fighter), Song (pushes the others' attack bars forward) |

11. **Healing limits.** (a) No pure healing: a White mage's help rides on its own attack, sized as a share of the hit (designer). (b) A White mage is never healed or warded, by itself or another (designer). (c) Each fighter can be helped for only a quarter of its HP in one fight; heals and wards share it (Fable). (d) Every fight has a clock: after 30 s the foes enrage and their hits grow 5% a second; it replaces the 180 s stall Retreat (Fable's form of the designer's "ramping damage", applied to every fight instead of only healing foes). Regenerating stays the only foe heal. Toy evidence (`docs/mocks/combat-overhaul/tune2.js`): without (c), one healer gave back 58 to 71% of the damage the squad took and two gave back all of it; with (c), about a third in both cases.
12. **Consequence of 11b:** the founder's guaranteed combat skill should not roll White magic while early quests are solo.

**Questions put to the designer (version 2):** (1) ability mods: cut or keep (Fable still recommends cut; the style carries the variety)? (2) one style = one move, with no second pick? (3) the list of 18 styles (Animal Companion kept only as a White magic look)? (4) the healing shape: a quarter of HP per fighter per fight, and the clock at 30 s for every fight?

### Version 3 (2026-11-13), after the designer's answers to version 2

The designer, verbatim, in order:

> i think since here its just flavor and not mechanic, you can be more flxieble with the styles. for example, melee should have unarmed, and unorthodox too. check v5 for inspirations. black magic can have fire, forst, lightning, dark, elemental, etc. white magic is like holy, nature, faith, etc

> healing limit on (3) is bad. (4) clock is good, do that. in general it shouldnt be reached unless player is like a healer team or two healers. keep ability mods ofc it makes them exciting. delete  or nerf leech though, leech was WAY too strong.

> animal companion just delete i think

> or put animal companion in cha yea

> i think class instead of "melee", "ranged", "black magic", "white magic", maybe just put str, dex, int, and cha combat instead?

> hmm actually that sounds kinda wrong. lets keep melee, ranged, magic, and bond magic? holy magic? charisma magic? whats the last one should be?

**Settled by these answers (designer):** styles are flavour and the lists are wide (Unarmed, Unorthodox, Elemental, Faith and so on; v5's battle skills as inspiration); ability mods stay; Leech is deleted or nerfed; the per-fighter healing cap (item 11c) is rejected; the clock (11d) is in and should be reached only by healer teams; Animal Companion sits under the CHA class; the classes are named Melee, Ranged, Magic and a fourth whose name is open.

**Changes (Fable, still proposed); these replace items 5 (mods), 10 and 11:**

13. **Three separate things on a fighter.** (a) The **move** is the rule: the engine deals three from the class's pool, the AI picks one and names it (v5's flow). The 18 twists of item 10 are the moves, under plain names the AI renames: Melee: Guarded Strike, Cleaving Strike, Quick Strikes, Counter Strike, Furious Strike; Ranged: Quick Shots, Heavy Shot, Double Shot, Finishing Shot, Staggering Shot; Magic: Blast, Staggering Blast, Quick Blasts, Withering Blast; Spirit: Mending Strike, Soothing Strike, Warding Strike, Rallying Strike. (b) **Mods** stay as in v5 (count by the skill's star), with Leech deleted (Fable picks delete over nerf: it is healing outside the CHA class), mods that repeat the fighter's class not dealt to it (Accurate to Ranged, Cleaving to Magic, Warded to fighters who never touch), and mods shown as chips and as tags when they fire. (c) The **style** is flavour with no rule: the engine deals a few from a wide list per class, the AI picks one and the exact weapon or school. Melee: Two-handed, Polearm, Weapon and shield, Dual wield, Single weapon, Unarmed, Berserk, Unorthodox, Natural weapons. Ranged: Bow, Crossbow, Throwing, Sling, Firearm, Unorthodox. Magic: Fire, Frost, Lightning, Dark, Elemental, Blood, Storm, Shadow, Hex, Ancient blood. CHA class: Holy, Nature, Faith, Song, Ancestors, Runes, Moon and stars, Animal companion.
14. **A Magic merc's damage type is rolled by the engine** (Fire, Frost, Lightning, Chaos shown as Dark), shown as a chip, and the styles dealt fit it. The style does not set it. The conversion mod is how a Melee or Ranged merc gets a non-Physical type.
15. **Healing limits, final shape:** no pure healing (help rides on the attack); a CHA-class merc is never healed or warded; the clock (past it foe hits grow each second; it sits a little after a normal fight ends, so a normal squad never sees it and a two-healer squad runs into it; it replaces the 180 s stall Retreat); Leech deleted; the heal is small by budget (the balancer's line: one healer gives back about a quarter of the damage taken in a normal fight). Toy (`tune2.js`, clock at 25 s, +6% a second): one healer 21 to 32%, two about 60%.
16. **Class names:** Melee, Ranged, Magic, and Fable recommends **Spirit** for the CHA class (one word like the other three; covers holy, nature, ancestors, song and the animal companion). Runners-up: Faith, Bond.

**Questions put to the designer (version 3):** (1) the fourth class's name (Spirit?); (2) the 18 moves; (3) the engine rolling a Magic merc's damage type (against the style setting it). Also open: the art style remark of the same day (which art, what direction).

### Version 4 (2026-11-13), after the designer's answers to version 3

The designer, verbatim:

> yes i like spirit, very good. style for magic: delete storm, shadow and hex, too cheesy. spirit has: fae, holy, nature, faith, animal companion maybe? doesnt need ot kepe healing small necessarily with the itmer now. the 18 moves fine for now but i think you want the moveset to be separate per type (eg melee its own pool, etc). also for each one should add unorthodox too.

**Settled (designer):**

- The CHA class is named **Spirit**. The classes are Melee, Ranged, Magic, Spirit.
- **Style lists (these replace 13c's):** Melee: Two-handed, Polearm, Weapon and shield, Dual wield, Single weapon, Unarmed, Berserk, Natural weapons, Unorthodox. Ranged: Bow, Crossbow, Throwing, Sling, Firearm, Unorthodox. Magic: Fire, Frost, Lightning, Dark, Elemental, Blood, Ancient blood, Unorthodox (Storm, Shadow and Hex deleted: "too cheesy"). Spirit: Fae, Holy, Nature, Faith, Animal companion, Unorthodox. Every class has an Unorthodox style.
- **The heal need not be small** now that the clock is in (this drops the "small by budget" line of item 15; its size is the balancer's).
- **The 18 moves stand for now, each class with its own pool** (a merc is only dealt moves of its class; item 13a already has it so).

**Still open:** the engine rolling a Magic merc's damage type (item 14; Fable builds it so unless the designer says the style sets it), and the designer's go to build.

### Accepted (2026-11-13)

The designer, verbatim, after the compact:

> compacted. pls realign yourself (and take note theres another session running fixing spritesheets). then continue working on the combat proposal. it looks good overall. i think you can goaheadna dn implement it.

**So version 4 is accepted as it stands.** Where versions disagree the later one wins. The shape in one place:

- **Classes.** A merc has 0 or 1 combat skill and the skill is its class: Melee (STR; hits the front foe; Tough, takes 25% less), Ranged (DEX; fast shots at the front foe; never dodged; never touches, so no Thorns), Magic (INT; hits every foe, slowly, with its damage type), Spirit (CHA; a weaker hit plus help for the squad). No combat skill: one plain hit at half strength at the merc's best skill, named by the AI.
- **One attack and one timer per unit;** single-target attacks hit the front foe; no random targets.
- **On a fighter:** a **move** (the rule; the engine deals three from the class's own pool of item 13a's 18, the AI picks and names), **mods** (as in v5, count by the skill's star; Leech deleted), a **style** (flavour only, from version 4's lists; the AI picks one from a deal and names the exact weapon or school).
- **A Magic merc's damage type is rolled by the engine** (item 14; unanswered, so Fable's recommendation stands).
- **Healing:** no pure healing; a Spirit merc is never healed or warded; the clock (past it foe hits grow each second; it replaces the 180 s stall Retreat; reached only by healer teams); the heal's size is the balancer's.
- **Quest traits point at classes,** shown as chips (item 7). **The fight screen follows Loop Hero** (item 8).
- **Cut and kept:** items 5 and 6, with mods kept (version 3).

How the engine builds it (the details this record leaves open) is D-0561.

## Consequences

- On acceptance it replaces the combat-skill parts of D-0293 (two locked abilities), D-0294 (mods), D-0296 (the ability list, shapes and tokens), D-0331 (weak abilities), D-0332 (battle skill attributes) and D-0333 (Berserk), and `docs/design/combat.md` and the battle-skill parts of `mercs.md` are rewritten.
- Touched outside the fight: recruit rolls (battle count 0/1, the class deal, minimum stars), tickets' skill leans, the founder's guaranteed combat skill, relic umbrellas Combat and Magic, the squad-size rule, fight XP, unit art keys, and the AI prompts (the ability calls fold into the recruit call).
- A new game is needed after the build (no save compatibility, D-0498).
- Build order after the designer's go: (1) rules and text UI, one Opus builder, economy check level; (2) the stage, UI only; (3) the designer plays; then weapon traits if wanted.

## Options considered

- **Weak and Resist pointing at the four skills instead of damage types** (a four-icon triangle): simpler, but it drops "fire against undead" and leaves the black mage's school a pure skin. Lost to keeping the settled family table (D-0310).
- **Weapon traits left for later** (version 1's answer): the designer wants a dealt choice per fighter now, so version 2 makes the weapon style that choice (item 10).
- **A second pick of a move inside a style** (class, then style, then ability, as v5's skill then ability): it would put the shape back on a layer the player cannot see. Lost to one style = one move.
- **A ramp only on foes that heal** (the designer's example): one clock for every fight covers merc healing, Regenerating and weak squads with the same rule.
- **Ranged hitting the back foe:** a visible difference, but with identical foes it only spreads damage, a hidden penalty. Lost to front-first targeting for everyone.
