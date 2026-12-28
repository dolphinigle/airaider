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

- **The front:** whole screens, 1672 x 941, on the Codex subscription ($0, `draw.sh`). `base.py` puts the accepted spring paper and the accepted company week's News column together; each front is an edit of the one before, and `merge.py` pastes only the changed places back, so the rest is the accepted paper to the pixel. `title.py` sets the big picture's title as type (the painter wrote "Fals").
- **The year's page:** a working mock, `mock/year/`; `mock/pack_year.py` takes its stories, texts and pictures from the final event list (E-0553 `table/final/`) and the people standing on them from v5's figures; `mock/look_year.cjs` checks and photographs it.
- Haiku reads. Page: the tabs "The special edition" and "The same with a raid" of https://claude.ai/artifact/CwrTd3mJZh6bN8vhW5fDmH (E-0720 `mock/page.py`).

## The design (*Claude's*, inside points 3425, 3429 and 3434, to be judged)

- **The front is the usual paper.** The middle has a printed headline with the year, the greatest thing of the year large, the four people of the year, the best thing of each season as a small picture, and READ MORE. READ MORE and TO THE HOLD are blocks of black printer's ink with a pointing hand, as old papers have; TO THE HOLD changes so on every week's paper.
- **With something unavoidable (a raid, a debt collected, an escape):** it has the main story's place, as in any week, and the year is a band under it: headline, READ MORE, the four people.
- **The year's page scrolls to the right** (wheel, drag, arrow keys, the two hands, a press on a season). First the four people and six numbers; then a column a week: its event large, its small news under it with their pictures and whole texts; a week without an event gives the large place to its rarest small news. A press on a story opens it large. The first year has 11 weeks, since the game opens in the second week of spring.
- **People of the year,** by a plain count: most foes beaten, most goods made, most levels gained, most wounds.
- **Nothing new to draw or write for the game.** "The first win at each difficulty", "a new building stands", "a merc joins", "the first time we beat each enemy" and the rest are small news in the final list already.
- *In the mock only:* names, numbers, which week has what; "Raid Beaten", "The Lucky Boot" and "New Friends" on the front are not in its year; the front's week tiles show four weeks a season (the accepted paper's; the year stays 12, point 3415).

## Result

- **`special-1`, turned down (point 3425):** a page of its own with News, This Week and the week counter gone. It started from the year and not from the usual paper.
- **`special-2`:** the year whole in the paper's middle, without a button; overtaken by READ MORE before it was shown.
- **`front-1` and `inside-1`: "looks good", with changes (point 3429):** no ribbon, no plaques, the people on the front, and the page to scroll through everything.
- **`front-2`, `raid-1` and the scrolling page,** waiting for the designer. 42 stories, every week fits its column, no broken picture, every button works. Haiku: the raid front clean; the figures with their white edge look like stickers (the accepted paper's way, point 2056).
