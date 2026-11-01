---
id: D-0289
title: v5 prototype: Loop Hero-style autobattles for squad picking per quest
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-28
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0025, E-0027, E-0028]              # experiments behind it, e.g. [E-0002]
sources: [archive/v4/design/base.md (tickets and the pull ladder), archive/v4/design/mercs.md (stars), archive/v4/design/equipment.md (gear)]               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer (2026-10-28), after weighing it twice: "i think loop hero is better. our battle system has spiraled out of control i think. the gist of the loop hero system is going back to what we are trying to build: a squad mgm game. right now darkest dungeon isnt a \"build squad to tackle thigns\", its \"buld a squad that can tackle everything\". auto battle i think partially fix this. for example, say a quest against undead. then in autobattle we want heroes who deal holy damage to go there. ok anyways this is for v5."

The doubt first raised and then set aside: "loop hero is too simple. its core mech is altering the fields AROUND the hero in that game. here we just watch". The answer: the player's choice moves from inside the fight to before it, picking the squad for the quest. That is the squad game D-0002 set out to build. findings.md already holds that watching is fine when the build decides it.

Later the same day (2026-10-28), more v5 ideas, for the Friday design pass: "Key concepts: auto battles, one quest per week. \"idle\" heroes get assigned jobs in home. We have a \"homebase\" system. Probalby grid. Example: three quests offered. One is against undead, who is physical resistant. So my two handed guy i put to work in quarry this week mining for Building Material. I sent my mage, a knight to protec, and a healer for the quest. Autobattle: each unit has skills, each on cooldowns (eg 3s 6s 9s), they get fired once their cooldown is over (autobattle style)."

The designer's framing (2026-10-28): "in a sense, it is a \"turn based rimworld\"": a colony of people with jobs at home, played a week at a time instead of in real time.

## Decision

**The next prototype (v5) tries a Loop Hero-style battle**, to compare with v4's turn-based fights for fun. **Everything about combat below is a draft** (designer, 2026-10-30: "the combat is all draft"); combat is designed after the core game. **The combat pass is D-0293**, which replaces the combat bullets below where they differ:
- **Fights are full autobattles**: the player does not act inside a fight.
- **Each merc uses 2 skills, one picked from each of its skill lines** (designer, 2026-10-29; this replaces the earlier draft of three skills, one basic and two on cooldowns). **A skill line's base skills are simple.** Two-handed, for example: Cleave deals 80% of Power as damage to ALL foes, and Overhead Swing deals 110% to one foe.
- **Every skill has at least one mod, and mods are impactful**: one deals half the damage and turns the other half into Bleed, another changes the damage type.
- **Stats are of the autobattle kind** (attack speed and the like).
- **Skills run on timed cooldowns** (3s, 6s, 9s) and fire on their own as soon as they are ready.
- **One quest a week.** The board offers a few (three); the squad goes on one.
- **Mercs keep v4's traits and skills**, and skills also cover home work (Mining) (designer, 2026-10-28).
- **v4's star system probably continues** (designer, 2026-10-28: "i like the star system from v4"): a merc's star, skill stars that set mod odds, and trait stars as rarity (archive/v4/design/mercs.md §Stars).
- **Captives and relics are planned for v5** (designer, 2026-10-28). Captives take over home jobs as the game goes on. Early on, a few miners are enough, and mercs mine on their idle weeks. Later, mercs are worth more in the field, so the player brings back captives to work the mines instead. What relics do is open.
- **A quest is a series of battles and skill checks** (designer, 2026-10-28), so the squad needs answers for both the fights and the checks. **Each quest is a mini roguelite**, a sequence of battles and decisions (2026-10-29). Example of a choice between two rooms: in one, every foe deals 20% more damage for the rest of the quest; in the other, they deal 50% more, but the quest pays one extra item when it is completed. **How a quest plays** (designer, 2026-10-30): the sent mercs (A, B, C) walk from the left of a 2D scene, and events come one after another: foes appear and an autobattle runs; they win; they find loot; they meet an obstacle; and so on. **Most of it resolves on its own**, skill checks included. **The player decides at branches** (the elite fight or the normal one) **and presses Retreat** before the squad is hurt too badly. **A retreat keeps what was found plus a share of the reward for the fights cleared** (Claude, from E-0027 and E-0028: a retreat that forfeits everything is never chosen; with a share it is fair and gets used). Later, **some buildings give the player skills to use in real time during a quest** (designer, 2026-10-30).
- **Mercs who stay home work jobs** at the homebase, which is probably a grid: a quarry worker mines Building Material that week. A merc benched for a bad match-up still earns.
- **The worked example:** of three quests, one is against undead, who resist physical damage. The two-hander works the quarry this week; a mage, a knight to protect and a healer take the quest.
- **The goal is squads built for the quest, not for everything.** A quest shows what it holds (undead), and the player sends the mercs who answer it (holy damage). Foes are still answered through damage types and weaknesses, not foe-class cards (D-0231).

v4 is finished first; this is not built in v4.

**The pitch that guides the design** (designer, 2026-10-30): "Replayable turn-based mercenary squad-building simulator with real-time ai gamemaster. Inspired by Rimworld, Battle Brothers, and Songs of Syx." It is a design compass, not store copy: each part of it must be a real system. The designer's reading of it (2026-10-30):
- **The core itch is squad building and hiring**, as in XCOM, Battle Brothers and RimWorld.
- **One game spans 100+ hours, as in Dwarf Fortress**; the goal is not many short replays. Theming switches things up within it.
- **Pacing figure** (designer, 2026-10-30): a week takes about 15 minutes of play, so 60 hours is about 240 weeks. On that scale the designer judged the core fine for long sessions. The paper tests (E-0027, E-0028) cover the first ~7 hours. Claude's flag, left open: the pressure is growth alone, so each Comfort step should bring new needs (Anno-style tiers), or the mid-game can plateau.
- **Gear probably uses v4's system** (archive/v4/design/equipment.md), with its mods widened to work, such as "+10% farming output".
- **The AI also writes quests.** Merc-related quests come later, once the core game is done.
- **An AI game master comes later** (designer, 2026-10-30): "we want the core game first. the core game should still be fun EVEN without ai."

**The core motivation is wealth** (designer, 2026-10-28: "like most of the capitalism sims etc"): the player plays to grow rich, and quests, home jobs, mercs and captives are means to that end.

**The core of the game is big numbers** (designer, 2026-10-29): each merc has **Power**, a computed number for their overall combat strength, and most things funnel into it. Decorating a merc's bedroom, for example, raises their HP, damage and so on, and so their Power. **But the core is overall improvement, not combat alone** (designer, 2026-10-30: "the Power thing is not great because it only covers combat. the IDEA is overall improvement. for example, a week is a choice, do you want to increase food production, or combat prowess, etc, but hopefully there is always something to improve"). Power stays a merc's combat number; the big number the game is about covers the whole base. **The main goal early on is raising unit levels** (designer, 2026-10-30: "the main goal is increasing unit levels. so increasing comfort etc."): a higher level needs more Comfort (D-0291), so improving the base is how units grow. **Prestige then becomes the key driver** (D-0292), and the two feed each other.

**The core gameplay loop** (designer, 2026-10-29):
1. Assign mercs to jobs and to the quest.
2. Go on the quest and (hopefully) complete it, for gold.
3. Come back and read the base report (the quarry mined so much material; the recruiter job brings tickets).

**The player watches the quest, visually** (designer, 2026-10-30): it is a visual thing, not a summary. Then comes a reward page, then the basecamp report ("Ilse farms 10 apples").
4. Do things at the base, then repeat.

**Path of Exile is an inspiration too** (designer, 2026-10-30: "path of exile should be an insperation too especially for relic/forging etc -- the \"gear\" progrsesion of path of exile is what we want"): relics, forging and gear progression follow Path of Exile. It reaches mercs and captives too, but mostly relics and forging (designer, 2026-10-30). **Later, Chaos Orb-like currencies reroll relics, and Path of Exile's core of RNG stays**: no crafting bench and no deterministic crafting.

**Quests can be aimed, but RNG stays RNG** (designer, 2026-10-30, after E-0025): a building or upgrade lets the player target rewards as in RimWorld: tick or untick reward kinds (Iron on, Relics off), and the board offers quests that pay the ticked kinds (designer, 2026-10-30). It picks the kind, never the exact item or its roll ("we want rng to stay rng ala path of exile"). **Rarity increasers work as in v4** (designer, 2026-10-30): like the pull ladder, they set the floor and the odds, and the climb stays random (archive/v4/design/base.md, the pull ladder).

**v4's ticket system probably stays** (designer, 2026-10-30; archive/v4/design/base.md, Recruiting Hall and the pull ladder), **with multi-pulls**: spend several tickets at once, then do other things while they process, instead of waiting on each pull ("waiting one by one for them was annoying").

**Home jobs and quests each supply what the other can't** (designer, 2026-10-28, taken from Song of Syx). Home jobs are needed to maintain things, and the quarry produces the Building Material that building needs. Quests are the MAIN way to get the things home jobs cannot produce. So the player eventually has to do both.

**The design order for v5** (designer, 2026-10-28): the core gameplay loop comes first, then the combat design. Combat gets checked early to see whether it works. v4's combat design was not what failed. Its core loop was: the combat did not force team building, so the player looked for 4 units that work for EVERYTHING. So v5's loop has to make each quest ask for its own squad, and the combat has to show whether it does. Combat is designed after the core game but before v5 is built (designer, 2026-10-30).

## Consequences

- The fun moves to the board and the barracks: reading a quest, picking its squad, building mercs who answer different threats.
- Quests must say enough up front to pick for (D-0288's ticket lines point the same way).
- The kits of D-0286 are much simpler under 2 skills a merc; much of v4's card work is not carried over.
- Every week is a split: the quest squad against the home jobs, so the bench is a choice too.
- How many mercs a squad sends depends on the combat design (designer, 2026-10-30).
- The gear system's detail is not core: it is designed after the core design, before v5 is built (designer, 2026-10-30).
- Open for v5: what the homebase grid holds and how jobs pay; what the player does during a fight, if anything; how many mercs a squad sends; how much a quest reveals.
