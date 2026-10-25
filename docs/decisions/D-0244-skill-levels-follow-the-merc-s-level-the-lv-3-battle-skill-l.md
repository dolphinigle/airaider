---
id: D-0244
title: "Skill levels follow the merc's level; the Lv 3 battle skill lags 1, the Lv 5 check skill lags 2; no skill XP"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0175, D-0237, D-0012, D-0069]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

Skills had their own XP (D-0012, D-0069), banked at quest end and capped at the merc's level (E-0010, D-0175, D-0237). The designer, 2026-10-25, after playtesting: "skill leveling does not work, not fun and certianly not impactful. change it like this: skill levels with your main level. So we want something to happen at each level, so we can do this: at level 3, you are given a choice between 3 battle skills to learn (like before, just say they learn in the merc company), the battle skill starts from LEVEL TWO and you are given its first and second abilities immediately. the other skills should be at level THREE> so this skill lags by 1 level each time (eg at level 10, your other skills at level 10 but this is at level 9). this is also so that at every ODD level you get to learn one abilities and every EVEN level you get to learn two abilities. At level 5, you learn a new non battle skill from a choice of three -- this skill level again starts at level THREE, so it lags by two points instead. Therefore training hall is the only way to level now, which is what we wants i think."

## Decision

Everything in D-0012 and D-0069 stands except that skills have no XP of their own and a skill's star no longer sets an XP gain. D-0175 and D-0237 are replaced.

- **No skill XP.** A skill's level is set by the merc's level, so a Training Hall level-up is the only way skills grow.
- **The two starting battle skills and the two starting check skills sit at the merc's level.**
- **The Lv 3 battle skill** (a pick of 1 of 3, as before, "learned in the company") **lags one level:** it starts at skill Lv 2 with its first two abilities, and is Lv 9 when the merc is Lv 10.
- **The Lv 5 check skill** (a pick of 1 of 3) **lags two levels:** it starts at skill Lv 3.
- **A battle skill gives an ability at skill levels 1, 2, 4, 6, 8 and 10** (Claude's reading of "every odd level one ability, every even level two": with the lag, that needs abilities on even skill levels). Each battle skill pre-rolls six abilities (D-0104).
- Skill level stays capped at 10; the merc's cap is 12.

What each merc level gives (abilities are new cards):

| merc Lv | gives |
|---|---|
| 1 | 2 cards (one per starting battle skill) |
| 2 | 2 cards |
| 3 | pick a battle skill, which comes with 2 cards |
| 4 | 2 cards |
| 5 | pick a check skill, plus 1 card |
| 6, 8, 10 | 2 cards |
| 7, 9 | 1 card |
| 11 | the Lv 3 battle skill's last card |

Claude's working calls:
- After a star-up resets the merc to Lv 1, a learned skill's level is the merc's level minus its lag, never below 1.
- INT's increased XP now applies to merc XP only.

## Consequences

- A check skill's star now does nothing. That question goes to the designer (NOW.md).
- Ability cards come faster and more steadily: a Lv 10 merc has 6 + 6 + 5 cards to choose four from, where before it had 5 + 5 + 4.
- design/mercs.md and the engine (`career.ts`, `mercgen.ts`) follow this.
