---
id: D-0245
title: "With squads of 4 the board offers one Short, one Medium and one Long quest; lines grow with quest level and pay grows with length and risk"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0173]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0019]
sources: []
---

## Context

The board dealt 3 quests whose length followed squad size (3 mercs: Short only, D-0173) and level and stars (Long likelier higher up, E-0013). Lines were fixed: Short `F C F`, Medium `F C F ? R`, Long `F C F ? F R B` (D-0131). The pay factor was Short 0.55, Medium 1, Long 1.8. The designer, 2026-10-25: "quests as you progress should get longer -- you are offered three quests each turn -- one should be a short quest, another medium, another long. The medium and long are way riskier so their reward must be a lot greater. [...] Short quest should scale in length -- at level <= 3 for eaxmple (maybe pick the number) it has two battles, after level 4 it has three battles, maybe four at later level or three with a boss. Same with medium/hard, make them longer as they become more difficult. the prize should scale correspondingly."

## Decision

Everything in D-0173 (D-0131's quest structure as carried through D-0157 … D-0173) stands, "squads of 3 get Short only" included, except the fixed lines and the length odds.

- **Once squads are 4 (Prestige II, D-0236), every week's board has one Short, one Medium and one Long quest.** Before that, with squads of 3, the board shows three Short quests. The designer, 2026-10-25: "initially though the board should only show short quests -- until you get more than three mercs per quest (aka prestige 2? prestige 3?)". Squads of 4 come at Prestige II today (D-0236).
- **Lines grow with the quest's level, Short included.** Short has 2 fights up to Lv 3 and 3 from Lv 4, then 3 plus a boss or 4 later on. Medium and Long grow the same way and stay well ahead of Short.
- **Medium and Long are much riskier, so they pay much more.** The prize grows with the line's length and with a risk factor on top.

Claude's working numbers (to be balanced by sim; the designer may move them). They count fights, with B for a boss:

| quest Lv | Short | Medium | Long |
|---|---|---|---|
| 1–3 | 2 | 3 | 4 + B |
| 4–6 | 3 | 4 + B | 5 + B |
| 7–9 | 3 + B | 5 + B | 6 + B |
| 10+ | 4 + B | 6 + B | 7 + B |

- **The line:** one check after every two fights. Medium has one `???` node, Long two. The last fight before a boss (or the last fight of a line without one) is a 4-rank room.
- **Pay:** value V = P(L) × star factor × 0.25 × fight count (a boss counts 2) × risk factor (Short 1, Medium 1.25, Long 1.5). At Lv 1 that gives 0.5 / 0.94 / 2.25 of P(L); before, it was 0.55 / 1 / 1.8. A boss still always drops a ticket.
- **Merc XP grows the same way:** a quest's XP × its V factor ÷ the Medium's. The level curve still counts on-level Medium quests.
- **The three levels** (top, median, bottom merc, D-0131 → D-0173) are dealt to the three lengths at random.

## Consequences

- Medium quests are already the weak spot (E-0019: on-level Medium wins 48%), and longer lines with no HP back between fights add attrition. Fight sizes and healing get re-tuned by sim. Darkest Dungeon answers long dungeons with camping and provisions; whether we want that goes to the designer (NOW.md).
- The deed quest (D-0134) keeps its own length rule.
- design/quests.md carries the table.
