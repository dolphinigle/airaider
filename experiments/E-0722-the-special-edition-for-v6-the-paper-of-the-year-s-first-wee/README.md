---
id: E-0722
title: "The special edition for v6: the paper of the year's first week tells the year before (concept art)"
date: 2026-12-28
status: done
type: lab
question: "What does the paper of the year's first week look like, when it tells the year before in place of the week's event?"
verdict: "Accepted (points 3440, 3494): the usual paper with the year before in its middle; READ MORE opens the year as a newspaper that scrolls down, type and room by the stars, with small news boxes; the same page is the company chronicle."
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

- **The front is the usual paper.** The middle has a printed headline with the year, the greatest thing of the year large, the four people of the year, the best thing of each season as a small picture, and at the foot a merc's comment beside READ MORE (point 3444). READ MORE and TO THE HOLD are blocks of black printer's ink with a pointing hand, as old papers have; TO THE HOLD changes so on every week's paper.
- **With something unavoidable (a raid, a debt collected, an escape):** it has the main story's place, as in any week, and the year is a band under it: headline, READ MORE, the four people.
- **The year's page scrolls to the right** (wheel, drag, arrow keys, the two hands, a press on a season). First the four people and six numbers; then a column a week: its event large, its small news under it by picture and title only (point 3440), and a line for each quest done with what it paid, or Lost; a week without an event gives the large place to its rarest small news. A press on a story opens it large. The first year has 11 weeks, since the game opens in the second week of spring.
- **People of the year,** by a plain count: most foes beaten, most goods made, most levels gained, most wounds.
- **Nothing new to draw or write for the game.** "The first win at each difficulty", "a new building stands", "a merc joins", "the first time we beat each enemy" and the rest are small news in the final list already.
- **Figures stand a little outside their picture** at its bottom left (point 3441), in the mock; the painted fronts still have them inside.
- *In the mock only:* the small news' titles are stand-ins (the list's are being rewritten); names, numbers, which week has what; "Raid Beaten", "The Lucky Boot" and "New Friends" on the front are not in its year; the front's week tiles show four weeks a season (the accepted paper's; the year stays 12, point 3415).

## Result

- **`special-1`, turned down (point 3425):** a page of its own with News, This Week and the week counter gone. It started from the year and not from the usual paper.
- **`special-2`:** the year whole in the paper's middle, without a button; overtaken by READ MORE before it was shown.
- **`front-1` and `inside-1`: "looks good", with changes (point 3429):** no ribbon, no plaques, the people on the front, and the page to scroll through everything.
- **`front-2`, `raid-1` and the scrolling page,** waiting for the designer. 42 stories, every week fits its column, no broken picture, every button works. Haiku: the raid front clean; the figures with their white edge look like stickers (the accepted paper's way, point 2056).
- **Round 3:** the front accepted (point 3440). The year's page redone: titles only, quest lines, figures outside the pictures; `front-3` and `raid-2` add a merc's comment (points 3444, 2017; `merge3.py`). Every week fits (551 to 796 of 800 px), no broken picture, both tabs work. Haiku: every word right, no seams; two small figures looked too young and were swapped.
- **Round 4 (points 3445 to 3447), waiting for the designer:** each quest a picture made from the game's own art (v5's rooms `v5/public/loc/*/*/cut/room-*`, the units' and enemies' figures), plain lines at each week's foot, the list's real titles (point 3439), a switch between years. A week is two columns now, 510 and 280 px. Years 2 and 3 in the mock are the first year's weeks in another order. The quests' names and enemies are the final list's (E-0683), their places the nearest v5 room.
- **Round 5 (point 3450):** round 4 was "too busy": small events' titles and the quest's name went from the pictures to the paper under them.
- **Round 6 (point 3451), waiting for the designer:** room by stars. `game.js` `pack()` lays a week into columns of 800 px (940, 640, 510 or 280 wide): the 5 stars alone, then 4, the quest, 3; the 2 stars and the lines go into the free foot of a wide column, or a narrow one; what is left makes the pictures taller. The sample year got more 1-star events and one 5-star event, nearer to the real chances (50 / 25 / 12 / 6 / 3).
- **Round 7 (point 3458), waiting for the designer:** a newspaper's layout: headlines on the paper, stories in columns with a large first letter, rules between columns; small news and events under 3 stars one size. `pack()` tries the small articles at a wide column's foot or in a narrow column and keeps what leaves the least empty paper.
- **Round 8 (point 3460), waiting for the designer:** the event on top, the fight a small sideways article, headline type by stars (19, 24, 33, 54, 66 px; on top 46 at 3 stars, 64 at 4; a 5-star page 92).
- **Round 9 (points 3463, 3464), waiting for the designer:** the page scrolls down, far larger, `pack()` and its columns are gone; 5 stars the whole screen, 4 the page's width, cards two or three across. The first year is 27,700 px at 1672 wide, about 31 screens; the seasons in the bottom bar jump. The same page is the company's chronicle (`?old`: the third year, seven weeks in).
- **Round 10 (point 3467), waiting for the designer:** loud and quiet split hard: black bands from 4 stars, colour from 3, brown ink and four in a row under that. Tested by a fresh reader on the whole year shrunk to thumbnails (`raw/look/tiny.png`).
- **Round 11 (point 3470):** the page's layout is good. The lines at a week's foot became printed notices; they wait for the designer's look.
- **Round 12 (point 3474), waiting for the designer:** the foot as small woodcuts with the mercs' sprites, the week's name in a woodcut of its season. Two sheets on Codex, $0: `prompts/notice-scenes.txt` (six scenes, drawn with woodcuts.md's sepia sample attached) and `prompts/season-strips.txt` (four bands, drawn with the scenes attached); `pack_year.py` `ink()` cuts them out.
- **Round 12's answer: "terrible".** Woodcut scenes with a sprite in each are out (`prompts/notice-scenes.txt` stays only for the cart of sold goods).
- **Round 13 (points 3477, 3478), waiting for the designer:** small squares with a big word, a printed portrait (`pack_year.py` `face()` brings every portrait to one middle tone) and one fact; the people of the year as large sprites with speech bubbles.
- **Round 14 (points 3482, 3483), waiting for the designer:** the people of the year in a woodcut frame (`prompts/frame-woodcut.txt`, stretched as a border image). The small news handed to Codex with a loose brief (`prompts/notices-brief.md`, `concepts.sh`, $0): 1 Portrait Register, 2 The Procession, 3 Type and Faces, 4 Three Columns (`raw/pics/notices-1..4.png`). The page keeps the old squares until one is picked.
- **Round 15 (point 3486), waiting for the designer:** Codex's four are out ("not great"). Built in the mock: a bordered box a category, its word in the border's top line. The busiest week (six boxes, nine people) stands on one line.
- **Round 16 (point 3487):** the boxes stand; Codex draws four ways to make them beautiful (`prompts/boxes-brief.md`, `concepts-boxes.sh`, $0), `raw/pics/boxes-1..4.png`.
- **Round 17 (point 3489):** look 2, Carved Ribbons, is picked and built: one ribbon that stretches (`border-image`, its two ends kept) and seven emblems, cut from one sheet by `pack_year.py` `loose()`. The busiest week is 1,396 of 1,412 px wide.
- **Round 18 (points 3492, 3494): accepted.** The small news box is one table, `KIND` in `mock/year/game.js` (`?box` shows every kind, a week with twelve level-ups, and three kinds for later); six more emblems, `prompts/ribbon-pieces-2.txt`, the iron collar among them for MADE THRALL if the barrel is swapped. Filed in `docs/img/concept-art/special-edition-guide/`.
- **After it (point 3496):** NEW RELIC shows the relic itself; everything else is settled. The newspaper list page is the next job, an experiment of its own.
