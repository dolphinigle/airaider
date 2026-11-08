---
id: D-0464
title: A unit's star is read from its skill stars, not the other way round; the ticket star guarantees a skill, higher-star tickets grow common as the game goes (RimWorld potential)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes:               # on acceptance: the merc-star tilt of D-0298 item 3 (mercs.md Star and Skills); the ticket-star-as-floor of D-0304 changes meaning to "a guaranteed skill star"
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0030]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Today a unit's star (1★ to 5★) is rolled first (ticket floor plus the pull ladder) and then tilts every skill-star roll (q = 0.4 x 4^((star - 1)/4), mercs.md Star and Skills, D-0298). The designer finds that the star "kinda dictates how viable they are" and "doesn't feel good".

## Decision

Designer, verbatim (2026-11-08, in order):

> btw after consideration, pls rebalance the characters and captives this way: like in rimworld, youd ideally want units that have POTENTIAL, but realizing the potential is hard. This is already done via the morale system, but the flaw right now in our system is the star system. because units have stars, the star kinda dictate how viable they are. It doesnt feel good. I think we should rework it ala rimworld, where you CAN get a good unit at start, just that as game progresses, the chance of getting gooder units improves. The HARD part is always raising them to be one. So maybe reverse the star? i.e., instead of unit star DETERMINING their skill stars, the other way around? skill star DETERMINES the unit star? and the higher rarity tickets just guarantees that the unit have at least one skill with at lest that star? what do you think?

> it doesnt feel good to replace units. REPLACING relics is fine on the other hand so the material ticket system is fine.

> so im not asking you to make every initial units an "end game" unit, just follow what rimworld does is good i think

> the system of "raising it to the ticket valuE" is bad. instead, it should randomly choose one skill, and it REMOVES the chance of it rolling antyhing lower than that star. so for instance, say the original probabilty is 5% 4% and 0.5% 5*. then it becomes 90% 4* and 10% five star

> if we do it your way the probably isnt skewed hard towards the five star

> as the game progress it just naturally gives more higher rarity ticket so it resolves iself

> yea unit star is just best skill star -- as principle, unit star is for "display/flavor purpose only"

> and should have NO IN GAME EFFECT, unlike material stars

Claude's reading (PROPOSED; every number is a placeholder for the balancer, D-0321):

1. **Skill stars roll on their own, with one fixed curve.** Each starred-skill slot's star comes from the existing 1½★ to 5★ weights at the lowest tilt (q = 0.4), no longer tilted by the unit's star and not tilted by anything else. Progression comes from the tickets, not from the curve: as the game progresses the board, Inn and Market naturally give higher-star tickets more often (quests.md Board star roll, Inn rows), and each ticket's star is a guarantee (item 3). With no guarantee, about 20% of units hold a 3★+ skill, 3% a 4★+, 0.3% a 5★ (Claude's calculation from the D-0345 slot counts), so a good unit is possible at the start but rare, never the norm.
2. **The unit's star is the best skill star, for display and flavor only** (designer: "yea unit star is just best skill star -- as principle, unit star is for 'display/flavor purpose only'"). It has **no in-game effect at all** (designer: "and should have NO IN GAME EFFECT, unlike material stars"; a Material's star is real, it becomes Craftsmanship): no rule, price, odds, cap or board reads it. Mechanics read the skills themselves: the ability mod count reads the battle skill's own star, the sell value and recruit price are built from the unit's skill stars (the balancer's formula, replacing the one star price), art keys on the highest-star skill (as today), the skill caps read each skill's star. The star shows on the card, in lists and on the reveal, and in the art and words.
3. **The ticket star is a guarantee by truncation, not by raising.** A ticket of star S picks one of the unit's rolled skill-star slots at random and rolls that slot only among stars of at least S: the odds below S are removed and the rest are renormalized (the designer's example: a slot with 4★ 5% and 5★ 0.5% becomes about 90% 4★ and 10% 5★). The other slots roll normally, so a lucky roll may also exceed S elsewhere. The skill that gets the guaranteed star is whichever the existing pick steps hand that slot to (the engine hands rolled stars to the picks at random, mercs.md Skills item 6). Nothing is ever lifted after the fact, so the guaranteed slot keeps the natural tail above S (a raise would pin it at exactly S). At the fixed curve (q = 0.4) a 4★ ticket's slot rolls 4★ 64%, 4½★ 26%, 5★ 10% (Claude's calculation). The reveal's pull ladder (quests.md) climbs S as before.
4. **Realizing the potential stays the hard part.** A star only sets how high a skill's level can climb (4 levels a star plus 1, mercs.md); recruits join at Lv 1 with levels earned by XP, Morale and time, so a veteran with levels beats a fresh high-star recruit for a long time. The balancer must hold that line: weeks to reach half a star's cap are measured, and the tilt rises slowly (BT).
5. **Units are not replaced.** The lever is Skill Star-up (D-0308, listed later): raise a skill's star on a unit worth keeping. Relics and the Material ticket system stay as they are (replacing relics is fine, designer). Whether Skill Star-up is built now, and its price, are open below.
6. **Captives use the same generator** (D-0428) and so the same rule; the starter roster keeps the player's character rolled with a 4★ battle skill guaranteed (was a 4★ unit) and two plain recruits.

**Acceptance (2026-11-08), verbatim, after playing the ticket puller mock (E-0127) built on this record:** "ok its good. go and implement"

## Consequences

- Build, after the tenths stage (D-0457) and before the balance pass: generator (stars independent on one fixed curve, the truncation guarantee), readout everywhere the unit star is read (pricing, art key, mods, tickets, AI deal prompts, card, CLI), params, tests, bench columns (peak star at hire, weeks to half cap).
- Pages touched on acceptance: mercs.md (Star, Skills), quests.md (ticket star, Inn rows), combat.md (mod count), balance.md, balancer-todo.md, NOW.md.
- Ignore old saves (D-0449).

## Options considered

- Keep the unit star as an input (today): the star decides viability; rejected by the designer.
- Skill stars as the unit's star plus a narrow offset: a 1★ unit never holds a 3★ skill, so a low star is an auto-dismiss (E-0030).

## Not decided (open holes)

- Skill Star-up: built now or later, its price (gold and goods, not Prestige, each step dearer), and whether it can lift any skill.
- How fast higher-star tickets become common over the game (the board and Inn star odds, the balancer), and the price of a ticket once the star is a guarantee.
