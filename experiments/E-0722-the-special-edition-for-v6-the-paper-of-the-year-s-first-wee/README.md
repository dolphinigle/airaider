---
id: E-0722
title: "The special edition for v6: the paper of the year's first week tells the year before (concept art)"
date: 2026-12-28
status: running
type: lab
question: "What does the paper of the year's first week look like, when it tells the year before in place of the week's event?"
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 3419): the first week of the year has no events; its paper is a special edition whose main body details the last year's exploits. E-0719's `year-1` was a first try that nobody judged; it read as a poster, with no story in words.

## Setup

One whole screen, 1672 x 941, on the Codex subscription ($0, `draw.sh`), drawn from two accepted ones: `screens/paper-2-company-week.jpg` (the paper) and `screens/midquest-11-quest-complete.jpg` (the main story's hall, squad and boss). Prompt: `prompts/special-1.txt`. Haiku reads. Page: the tab "The special edition" of https://claude.ai/artifact/CwrTd3mJZh6bN8vhW5fDmH (E-0720 `mock/page.py`).

## The design (*Claude's*, to be judged)

- **The frame is the usual paper:** the masthead over a landscape of all four seasons, "SPECIAL EDITION", a ribbon with the year; the twelve week tiles, which in this week are exactly the new year, three a season; Coming Up; To the Hold.
- **The year takes the News column and the centre:** the greatest thing of the year large, with its story in words and a comment by one of those who did it; under it the best thing of each season, one line each. So a quiet season still has its story, and there are always five (v5's `reviewLines` is 5). Which: the rarest memory of the season, as v5 picks them.
- **Nothing new to draw for the game:** each story shows the picture and cast its own event had that week; a quest shows its place with its squad and the beaten boss. A click opens the story, as in every paper.
- **Four people of the year,** each by a plain count: most foes beaten, most goods made, most levels gained, most wounds.
- **The Year in Numbers:** quests won, gold earned, Prestige, who joined, raids beaten.
- **The week's own small news waits for the next paper,** and so does anything else due in this week.
- *In the picture only:* the names, numbers and stories.

## Result

**`special-1`** (206 s, first try), waiting for the designer. Haiku: every word and number right, twelve tiles in the right seasons, everybody a grown adult, nothing malformed or cut off. Weak: the four award cards are cramped and their last line is small (about 10 px); the main picture came out about 2:1, not 3:2; the season lines sit close to the bottom edge.
