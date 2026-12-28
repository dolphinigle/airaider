---
id: E-0718
title: A hundred epithets for v6, the hard achievements: what exists and many new ones
date: 2026-12-28
status: done              # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: Which about 80 more deeds earn an epithet, now that epithets are also the game's hard achievements?
verdict: "106 in all, 86 deeds: what the player can work towards, a check or a win that goes against who somebody is, and one enemy boss for each background"  # one line, filled in when done: the answer
decisions: [D-1103]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 3328. The pilot events were "very, very good" (point 3320), so the designer wants more epithets, around 100; each is also a hard achievement: "have a merc get the xxx epithet".

## Setup

Page: https://claude.ai/artifact/CM8Rj57DeyKxCC9gM7qUzH (slug `5be3fa2e-fc05-40ad-8781-e29e33ce92e6`), three tabs: new ideas, the 18 agreed, the 77 turned down before. A tap picks one, a button copies the picks. `page.py <out>` builds it from `table/new.py`, epithets.md and achievement-ideas.md.

## Result

**Round 1, answered in point 3339: ten picked**, with changes (Wouldn’t Hurt a Fly on Nightmare, Patchwork with two injuries), Jack of All Trades at level 18, and a new one, won without the battle item made against the boss (the Hard Way, *Claude's name*): 30 agreed, in [epithets.md](../../docs/design/epithets.md). What was not picked: achievement-ideas.md, "From the fifth list". It was: 107 new deeds in ten groups, all *Claude's draft*. What was accepted in E-0712 was one big win in spite of who somebody is, or loud luck; counters, work records and love by itself were turned down. So the lens here is **who they are against what they beat**: a work skill against a kind of enemy (17), a personality or body trait (25), a people (11), an old life (6), a fighting style (7), against the odds (14), luck and embarrassment (9), thralls (8), for somebody else, always in a fight (5), the long road (5).

Rules read for it: boss types and their looks (enemy-types.md), traits, backgrounds, injuries (mercs.md), the elite Undying (rises once), Gate and Wound checks (quests.md), a recruit waits three weeks, a squad always has a merc in it.

*Claude's defaults, not asked yet:* the working name becomes the achievement's name, the person's real nickname stays written for them; the workers' group counts on Hard too, everything else on Nightmare; each is once a game; a deed that earns two epithets gives both, one a week, the rarest first.

**Round 2, waits for the designer** (`table/new2.py`), 77 new, all *Claude's draft*:
- **One for each of the 24 personalities:** four agreed, 20 new, 17 of them away from quests or without a Nightmare.
- **Old lives against monsters:** every background against its own enemy type on a Nightmare, all 36 types used once. There are 38 backgrounds, so soldier shares with officer and thug with jailer.
- **Life in the fort:** 21, nothing to do with quests.

Jack of All Trades (six skills at level 18): 4,696 XP a skill, about 14 weeks of lessons under a level 20 trainer, but only where the stars allow it. A 1★ skill's cap is level 12 and XP past it falls to a tenth, then a thirtieth and on, so its way to 18 never ends; each of the six needs about 3.5★ or more, raised with items. Asked: would four skills do?

**Round 2, answered in point 3346:** the Show-Off, Never Sat Down and Nothing Left to Learn picked, the last with a level 20 skill; a new one from the designer, a weaker skill at level 20 before the best one (the Wrong Talent, *Claude's name*). The rest was not *earned*: what is pure chance and out of the player's hands gives no epithet. The backgrounds against enemies wait for a few new backgrounds. Each skill's mastery counts by itself, so 54 + 38 backgrounds = 92.

**Round 3, waits for the designer** (`table/new3.py`): 25, each one something the player can work towards: the 18 personalities that have none yet (the designer: "we want one per personality right"), and 7 more.

**Round 3, answered in point 3354:** All Theory (Melee only), Raised Their Voice, For Rent and Just One More (ten items that change the person) picked, and the designer's own: a relic with three 5★ mods, all useful (Made for Them), and five 5★ skills (Too Much Talent). 40 deeds; 60 with the skills apart; 98 with 38 backgrounds.

**Round 4, waits for the designer** (`table/new4.py`): one for each of the 14 personalities still without one.

**Round 4, answered in point 3355:** Steady Hands, Even the Dog Likes Them and Only Looked at the Monster picked: 101 in all. The way for the rest: a skill check that goes against who they are, no skill twice.

**Round 5, waits for the designer** (`table/new5.py`): the last 11 personalities, each with its own skill.

**Round 5, answered in point 3356:** Trusted the Science, Sang From the Heart, Picked the Lock and Follow Me, I’m Honest picked: 105 in all.

**Round 6, waits for the designer** (`table/new6.py`): the last 7 personalities, new pairs from the 8 skills still free (Athletics, Cooking, Crafting, Mining, Nature, Smithing, Survival and Tailoring).

**Round 6, answered in point 3360:** Took a Step Back picked: 106 in all, 18 of 24 personalities. The last six may stay without.

**Round 7, waits for the designer** (`table/new7.py`): ten ideas for the last six, without skill checks.

**Round 8, waits for the designer** (`table/new8.py`): one for each of the 39 backgrounds, against all 36 enemy types on a Nightmare; Skeletons, Bandits and the Orc Horde twice. The backgrounds are final, with one new: Beast Handler (point 3362).

**Rounds 7 and 8, answered in point 3363:** 30 of the 39 backgrounds picked; the last six personalities stay without.

**Round 9, waits for the designer** (`table/new9.py`): the other nine backgrounds with new enemies; Courtier against the Elven Woods is the designer's.

**Round 9, answered in point 3368:** seven of the nine picked: 85 deeds, 105 in all. **Round 10, waits for the designer** (`table/new10.py`): two ideas each for Thug and Nomad.

**Round 10, answered in point 3371:** neither; the designer gave the enemies, the thug against the Soldiers (Resisting Arrest) and the nomad against the Tribesmen (Just Passing Through). **Final: 107.**

**After (point 3376):** Thug and Bandit became one background, Outlaw, which keeps Same Old Gang against the Bandits; Resisting Arrest is gone. **106.**

## Next

The events (FT-163), the names with the AI off for the 68 newer deeds, and the Guild Hall's bonus (full at 10, set for 18).
