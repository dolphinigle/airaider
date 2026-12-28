---
id: E-0712
title: "Epithets for v6: the conditions, rare enough that each first one is an event"
date: 2026-12-28
status: running           # planned | running | done | abandoned
type: research            # sim | playtest | lab | judge | research
question: Which deeds earn an epithet in v6, and how rare must they be when the first of each kind fires an event?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

FT-159. The designer: "the concept of epithet is that they should be RARE, because the first time you get them, i tspawns an event."

## Setup

Page: https://claude.ai/artifact/A2eDGR7ftwvQq5c3vvUZsP (slug `491cec91-bbc5-4c11-a613-cbdc3666c492`, version `1798437583-b4d7`, source `page/index.html`). Facts read for it: a game is about 366 weeks, one quest a week, squads of three (balance.md R9, R44); Nightmare from Lv 16, about week 215; Lv 20 about week 314, Lv 21 about week 366; an event on 96% of weeks from week 10, about 10 at 5 stars (events.md).

## Result

**First list, in chat, refused as not rare enough:** 74 conditions, many of them counters (100 quests, 10 quests for a faction, three bosses of a type for each of 36 types) that every regular fighter would reach.

**Round 1, answered in point 3265.** *Claude's draft* was:
- 30 new deeds, each a moment and not a counter: 13 quests and fights, 8 love and family, 7 captives and thralls, 2 learning.
- The aim: about 10 epithet events a game. The frequencies on the page (10 rows one game in 3, 15 one in 10, 5 almost never) are guesses, not worked out.
- Today's 43: twenty years' service stays; a skill at level 20 moves to 21; a skill at 5 stars goes. 52 kinds in all.
- The Guild Hall's bonus (FT-149) full at 10 kinds in place of all.

**Round 2, answered in the next point** (point 3265). Accepted: Lucky Boot (a Mythic prize from a skill check), the Whole Army (Nightmare only), By a Hair, First Day, Butterfingers, Thunderclap, once a game each; Late Bloomer (nothing above 3★ on arrival, now a 5★ skill) and a skill at level 21, which several people can earn. The rest: `docs/design/achievement-ideas.md`. 23 new ones proposed: 14 in a fight, 3 at a skill check, 6 at work and in learning.
- **Offline names:** two for each (gender, personality, skill or fighting style): 2 x 24 x (17 + 29) x 2 = 4,416 for level 21; the other epithets two for each (gender, personality), 96 each *(Claude's)*. Every merc has 1 to 3 personality traits (mercs.md).
- **For the builder:** in v5 a check's prize is worth at most 40% of the quest's budget (`P.quest.prizeCap`) and a Mythic draw is 0.1% on Nightmare, so Lucky Boot needs v6 to let a Mythic prize stand on a check. A Nightmare quest has 2 or 3 checks, so Butterfingers can happen.

**Round 3, on the page, waiting for the designer's picks** (point 3271). Accepted from round 2: Frying Pan, Last Word, Against the Odds (1%), the Genius. *Claude's draft*, 15 new: 8 workers, 5 thralls, 2 keepers of captives. Checked against the rules: a thrall can go back to the pens and be won over (mercs.md), an escape has a card for 3 weeks (`escapeWeeks`), raids are fought in the fort's rooms (D-1224), the lowest chance of a check is 1% (`checkClamp`), only a 5★ skill passes level 20 (star caps), a thrall never teaches a merc.
- Taken as settled unless the designer says no: personality is the 24 traits; no epithet for a 5★ skill; the Guild Hall's bonus full at 10.

## Next

The designer's picks and answers to the page's four questions; then the frequencies worked out, the name lists a deed, and the events (FT-150).
