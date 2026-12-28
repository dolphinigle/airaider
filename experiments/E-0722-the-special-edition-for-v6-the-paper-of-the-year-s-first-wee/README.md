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

Whole screens, 1672 x 941, on the Codex subscription ($0, `draw.sh`). `base.py` puts the accepted spring paper and the accepted company week's News column together; the front is an edit of that with only the middle, the edition line and one row changed, and `merge.py` pastes only those places back, so the rest is the accepted paper to the pixel. The boss's hall and squad come from `screens/midquest-11-quest-complete.jpg`. Haiku reads. Page: the tab "The special edition" of https://claude.ai/artifact/CwrTd3mJZh6bN8vhW5fDmH (E-0720 `mock/page.py`); its READ MORE and Back work.

## The design (*Claude's*, inside point 3425's frame, to be judged)

- **The front is the usual paper** (`front-1`): masthead, week, week tiles, News, This Week, Coming Up, To the Hold. The middle, where the week's event stands, has a ribbon with the year, the greatest thing of the year large with a short line and a comment, the best thing of each season as a small picture, and READ MORE.
- **The year's own page** (`inside-1`): a column a season under its part of one landscape, each with its best story large and two small ones; under them four people of the year by a plain count (most foes beaten, most goods made, most levels gained, most wounds), six numbers, and Back to the Paper.
- **Which stories:** the rarest of each season, so a quiet season still has some. **Nothing new to draw for the game:** a story shows the picture and cast its own event had that week.
- *In the pictures only:* the names, numbers and stories. The week and the tiles' four weeks a season are the accepted paper's; the year stays 12 (point 3415).

## Result

- **`special-1`, turned down (point 3425):** a page of its own with News, This Week and the week counter gone. It started from the year and not from the usual paper.
- **`special-2`:** the year whole in the paper's middle, without a button; overtaken by READ MORE before it was shown.
- **`front-1` (its `m` file is the merged one) and `inside-1`,** first try each, waiting for the designer. Haiku: every word right, no seams, everybody a grown adult, nothing malformed or cut off. Weak: inside, the bottom band is the tightest part and the large pictures came out about 1.8:1, not 3:2.
