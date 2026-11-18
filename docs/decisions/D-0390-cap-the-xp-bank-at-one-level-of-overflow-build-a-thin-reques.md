---
id: D-0390
title: Cap the XP bank at one level of overflow, build a thin request slice first, and design several ways to earn gold
status: accepted
date: 2026-11-06
decided-by: designer
supersedes: []
amends: [D-0389]       # backfilled 2026-11-18 from the text
superseded-by:
evidence: []
sources: []
---

## Context

Claude reviewed Codex's request/prisoner/training design (D-0362 to D-0389) and reported seven problems; the designer answered each. **This decision amends D-0389 and takes precedence over it where they differ; everything in D-0389 not named here stays in force.** D-0389 itself is immutable, so read it together with this record. The living pages (design/mercs.md, training.md, requests.md) are updated to match.

Claude's seven points, in order: (1) D-0389's EXP rule lets real level reach cap+1, which contradicts "real level capped by morale … otherwise wage can get out of control"; the simpler reading is real level never exceeds the cap and the XP bar holds at most one level of overflow. (2) Scope grew from small weekly requests to a rewrite of roster, progression, training and acquisition. (3) The prisoner/thrall split is costly. (4) Training has no numbers and overlaps the Training Ground. (5) Competitions, variable relic prices and commissions are early variants. (6) Leanings touch the unresolved D-0357. (7) Design pages contradict each other.

## Designer rulings, verbatim

> (1) your solution (xp bar can hold one overflow) is what i meant, for both real level and skill level. (2) thats fine. the overall issue with playtesting is there isnt "much gameplay" between weeks, so this is attempting to fix it. youre right that codex is dumb on this though. (3) thats fine. i think this is necessary for gameplay variety. although i think the KEY APPROACH is that there should be several ways the player can pursue for money, instead of being shoe-horned to requests. So right now, the key ways are: (1) requests, (2) quests, and (3) thrall training. ideally we have more so that player can get golds via several ways and can CHOOSE how theyd like to play out first. this is like in rimworld where you can trade, you can do quests, etc. i think you want to suggest here or to design this part first. (4) this will be designed, the core question now is the previous one: adding mroe "gampelay". (5) yea tuning is tuning. (6) ok. (7) docs should be pdated.

## Decision

1. **XP bar holds one level of overflow, for real level and for every skill.** Real level (and each skill's level) never exceeds what Morale/Terror supports at the moment of levelling; the level-up click stays gated as today. XP may fill the bar for the next level and then stops; nothing banks beyond one full bar. Real level is therefore at most the support cap, except after support later drops: then the earned real level and its XP stay, effective level (HP, usable skill) follows support, wages follow real level, and no further XP accrues until support catches up. **This replaces D-0389 §3's "real level can reach cap+1 (cap 5 → real 6)" and its worked example, and the skill-level equivalent in §4.** The aim is the designer's: encourage raising Morale/Terror instead of grinding XP.
2. **Intent of the whole feature:** the playtest problem is little gameplay between weeks. Requests, the captive pipeline and training exist to add weekly decisions; the scope is accepted for that reason.
3. **Build a thin slice first** (Claude's recommendation, accepted by "thats fine"): Contracts Office with the simplest request types, then play it; the captive/prisoner/training/leaning features follow in later slices once the designer sees what the slice lacks. The prisoner/thrall split stays in the design as necessary for variety, to be built after the slice.
4. **Design first: several chosen ways to earn gold** (D-0391, proposed). Requests, quests and thrall training are the three current ways; the designer wants more, so the player can choose how to play, as in RimWorld (trade, quests, and so on). This is designed before further request detail.
5. **Tuning stays tuning.** Competitions, variable relic prices, commissions, leanings and training numbers are tunables/variants, not blockers; they are added after the slice.
6. **Docs are updated** (design pages, NOW.md, balancer BT-007) in the same commit.

## Consequences

- design/mercs.md, training.md, requests.md and balancer-todo BT-007 carry the corrected XP rule. NOW.md is rewritten short and points here first, then D-0389 for the rest.
- Code (not yet written for any of this): the XP gain function clamps the bar at one full level above the current level; skill XP likewise. Existing saves with banked XP above that need an explicit, backed-up migration, never silent deletion.
- D-0389's "cap 5 → real 6 then stop" example is void. Do not implement an allowance above the support cap.
