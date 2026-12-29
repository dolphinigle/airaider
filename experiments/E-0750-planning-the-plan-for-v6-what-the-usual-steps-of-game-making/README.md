---
id: E-0750
title: "Planning the plan for v6: what the usual steps of game making are, and which we still need after v5"
date: 2026-12-29
status: running
type: research
question: Which of the usual steps of game making does v6 still need, now that v5 exists, and what must be planned before the first code?
verdict:
decisions: []
commit:
---

## Question

The designer wants the planning itself planned: a big, high-level to-do list, checked against how games are usually made ("eg vertical slice still needed or no with v5?"). Shown as an artifact first, then ruled on.

## Setup

Read: grand-plan.md, v6-todo.md, v6-rules.md, D-1230, D-1232, D-1268, the Final Game Blueprint. Eight web searches; the pages below were opened and read by an agent. Sizes: `du` of assets, airaider-splash-v6 and airaider-enemies-v6 (20 + 20 + 13 GB). The page: `page.html` (its pictures are the six accepted fort tiers).

## Result

**The proposal, waiting for the designer:** https://claude.ai/artifact/KhmRM6VULTD9xCxFKe4P1n (six stages, twelve planning jobs, nine usual steps with yes or no, four questions).

- **A vertical slice: yes, one week, small.** v5 already answers what a simulation game must know first: all systems connected, however rough ([Building Simulations 4](https://www.gamedeveloper.com/production/building-simulations-part-4-the-connected-systems-playable)). Left for the slice: the engine, the final look without lag, our speed. It is D-1230's first milestone, split in two: bare bones first, then finished.
- **Slices mislead in system-heavy games:** advice for one slice may stop being true when the next system joins ([Hedberg](https://www.hedberggames.com/blog/challenges-of-vertical-slices)); such games go broad and rough ([GDKeys](https://gdkeys.com/game-development-process/)). So after the slice comes the whole game, rough, before any polish.
- **A schedule before the first finished piece is a guess** ([Cerny's Method](https://www.slideshare.net/holtt/cerny-method), a slide deck).
- **AI coders keep a rule when a test checks it** ([Levy Street](https://levystreet.com/research/building-games-with-ai/), self-reported).
- **Steam** (its own pages, 2026-12-29): the Next Fest of February 2027 is cancelled; the next is 14 to 21 June 2027, sign-up until 25 April; one per game; a public page and demo needed. A Coming Soon page must stand two weeks at least.
- **Found on the way:** no record of anybody but the designer playing v5; about 50 GB of pictures and sound on the disk, with no ruling on how big the game may be.

Weak spot: apart from Steam's pages these are makers' opinions, not measurements.

**Round 2 (point 3842):** the designer found six stages and twelve jobs inefficient, reminded that v5 exists and that its problem was lag, and dropped the slice; the AI is in on release day. The page became three tabs: the order (seven steps), how it is built, open questions. The first round is `page-round1.html`. The implementor's document: [v6-build.md](../../docs/design/v6-build.md).

**The holes (an Opus reader over all rules, screens and v5's code; the main ones checked by hand):** 17 found. Six put right at once (which source wins, whole numbers against rates, the longer year in three texts, the Relic Room before the Warehouse in the goals, chests opening together, decorations give no bonus); "Lucky Boot" (a Mythic prize from a skill check, which v5's cap of 40% of the reward may rule out: let a Mythic find ignore the cap) and removing a foundation that others stand on (only when nothing depends on it) are the builder's, noted in v6-build.md; eleven went to the designer and are answered (points 3845, 3847).

**The estimate** (`estimate/`; the designer asked for a better way): on a copy of v5, the only luck in a fight is the critical hits, each enemy's first strike and (off in the game) its form. So one fight without luck was tried in place of 64, and the enemy strength at which it tips from won to lost was looked for.

- **As the answer it fails.** 180 squads and quests of two games, half to fit and half to test: on the 10 quests that were really open (5 to 95%), off by 16 points on average, 34 at worst; 64 test fights: 4 and 8. True chance: 400 fights.
- **As a sorter it is useful.** 41 others, enemies half as strong again as the tipping point: 2% won on average, 25% at most; a third weaker than it: 95% on average, with one odd case at 12%. So the edge must be wide, and anything doubtful is played out.
- **Most quests are not open:** 80 of 90 in the test half were above 95% or under 5%.
- **Cost under load** (the machine was busy): 64 fights 18 to 22 ms a card in v5, one 1 ms.
- *Weak spot:* the automatic player got only to easy quests of one fight with one or two mercs. To be tried again on v6's own fights in step 3.

**v5's structure:** 54 of the 135 files in `v5/src/engine` import each other in one ring (value imports, types left out).

## Verdict

Open until the designer has read the page.

## Next

On their word: the accepted list becomes a document in docs, grand-plan.md's phases follow it, and the planning jobs start.
