---
id: E-0636
title: End-of-week screen concept art for v6: several layouts from scratch
date: 2026-12-23
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Which end-of-week screen, designed from scratch, tells the player what matters about the week and nothing else?
verdict: the settled mock and two pictures (pt 2167), what the week changed and no advice, few words  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 2130): v5's end-of-week screen is bad, much of its information is not useful, design several options from scratch. A layout the designer picks, and a short list of what it shows, settles it.

## Setup

What a week can produce is read from v5 (`v5/src/engine/types/core.ts` WeekReport, `week/topics.ts`); its layout is not used. The screen sits between the quest's reward screen and the next week's paper (ui-ai.md, "The weekly path"), so it repeats neither. A survey of how other games end a turn (`research-week-end.md`), then one picture an option on the Codex sub (E-0633's `draw.sh`), drawn over the accepted fort and rarity finals, read by Haiku, shown on a new tab of the Quest concept art page.

## Result

**Survey** (`research-week-end.md`, an Opus web survey of 25 games; most screen layouts are from the agent's memory and marked so): what earns a place is a named person changed, something fixable next week, Prestige nearing its prize, one rare event, net gold; not every good, skill XP, output per building or averages. One view that fills itself in over 2 to 3 seconds, no pages to click.

### Round 1: five designs, one week's facts

`make-r1.py` (a zero-context Opus reader's 13 points fixed first), `draw-r1.sh`, `page-r1.py`; page tab "End of week, round 1"; `samples/`. **R1A** night over the fort, the news in the rooms; **R1B** the evening in the Mess Hall; **R1C** the company's cards, the changed ones risen; **R1D** the star of the week; **R1E** a strip of four painted moments. The same facts in all: four level-ups, one held back by Morale, one hurt, one newcomer, a faction gift, gold, Prestige toward the next prize, two goods about to run out, two or three lines. Claude's cut of v5's list, told to the designer in chat, no ruling yet.

A Haiku check: every word and number right in all five, all seven people by their own facts, all adults who can be made out. Trouble is easy to miss in A, B and E (one red mark); D's red-edged row reads best; A's top-centre shield may hold crossed swords.

### Round 2: nothing the paper already tells (pt 2134)

The designer: "pls read the newspaper first. this should not overlap (too much) with it". The paper's small news (E-0553 `small.py`) already tells who joined, gifts, ties, buildings, the hurt and healed and the quest; its PLAIN list leaves out ordinary level-ups, gold, Morale and things to fix. So the newcomer, the gift and the injury went, with **B** (too near the paper's moment of the week, sprites in a room) and **E** (too near its story pictures). `make-r2.py`, `draw-r2.sh`, `page-r2.py`: **R2F** the ones who grew, a splash panel each; **R2F1** the same in a quiet week, one level-up; **R2C** the company's cards cut down; **R2A** night over the fort cut down; **R2G** pay day. No zero-context reader this round.

Haiku: every quoted word right (G has an extra "Pay Day" title), all adults; A's glow and amber notes came out weak; the "to fix" list is small in F, C and G. The designer: "none of them feels informative?" (pt 2135). The content goes to the designer as a list before round 3 is drawn.

Then: "tehyre get old after 100 weeks?" (pt 2135).

### Round 3: a clickable mockup (pt 2136)

`mock/` (open `index.html`; `build-img.py` first, it copies the game's faces and icons into `img/` and `pics.js`, both gitignored), page https://claude.ai/artifact/WyEUKv1y1bVtdzX2YnXSNR. `sim.js` runs a small made-up company (not the game's numbers) so that every shortage has a real cause; a fix picked on the screen is carried out, and the next week says whether it worked ("Solved", "Still short", "Not needed"). Content, Claude's proposal: gold with what came in and went out and ten weeks of it; Prestige and the weeks to the next prize; who levelled, who is next, who is held back and by what; each problem by its root (what runs out and when, why, what it does, one fix); last week's changes and their results. A first level 10, 15 or 20 in the company gets a full-screen moment. Three layouts of the same weeks: **A** check-up in three columns, **B** the fort's board (each workplace a tile), **C** causes (a row a problem: cause, problem, effect, fix), which shrinks to one strip in a calm week.

Measured: `try.cjs`, 100 weeks of four companies with a stand-in player: 0.9 to 1.4 problems a week, 21 to 38 calm weeks, the same problem list two weeks running 5 to 15 times. `shot.cjs`: nothing overflows in 100 weeks of the three layouts, no page errors, a picked fix is reported the week after. Haiku's first look: C the clearest; unnamed numbers, faint text and unnamed level-ups, fixed since.

### Round 4: layout A, without the paper's news (pt 2140)

The designer picked A; gold, Prestige and the level-ups are good, "has no job" is not. v5's report (`v5/src/engine/week/topics.ts`) sorted against the paper (E-0553 `small.py`):

| v5's section | In the paper or elsewhere, so out | Stays on this screen |
|---|---|---|
| Level ups, skill ups | nicknames for mastery | levelled up, next week, held back and by what |
| Prestige | a fame step | the bar, the gain, weeks to the next prize |
| The quest | result, finds, who came home hurt (the MVP is on the reward screen) | its gold |
| Work and rest | healed; no job (the End Week popup) | who is in bed, only as a shortage's cause |
| Needs and stock | a week without food or drink | what runs out, when, why, one fix |
| The company | joined, left, escaped, ties, loans, requests; Market buys are the player's own click | |
| Around the base | built, first goods made, gifts, events, seasons | |
| The week's scenes | the moment of the week | |

In the mock: B and C removed (in git before this round), falling gold is a line in the gold panel, the better-beds fix sits under Held back, the right column is only what is running out. `shot.cjs`: 100 weeks, nothing overflows, no page errors, none of the paper's words found on the screen.

### Round 5: no suggestions, comments, a thrall company (pt 2146)

Out: the fix buttons, "Your changes" and its verdicts ("Solved"), "Enough again". "Close to level up" (three quarters of the way, with a small bar) replaces next week's list. A stand-in player runs the company between the weeks.

- **Thrall company** (`sim.js`, kind `thrall`): 20 thralls, 3 Thrall masters, a Handler, 3 on quests. Rules as in base.md "Terror" and captives.md: Control is 4 x the masters' work, Defiance by the thrall's level (`P.captives.defiance`), short Control scales every thrall's Terror; captives trained least work left first, sold trained at the price of their star. The stores and the rest are made up.
- **Comments** (`lines.js`): at most four a week, each under its fact, never two by one unit; six merc voices and four thrall dispositions, written by hand after prompts.md Part 3 (Claude's; in the game the AI writes them, as v5's report does). The Newspaper view puts two comments on each of E-0553's finished small news.

Measured (`shot.cjs`, 100 weeks each): nothing overflows, no page errors; 2.8 (mercs) and 3.1 (thralls) comments a week, about 260 different ones, the most repeated 3 to 4 times. `try.cjs`: four companies of each kind.

Haiku's look: every comment fits the fact it stands under; uneven news tiles, small level tags and the unexplained Control line fixed; the pasted characters are off the news pictures (the paintings already show the people). **Five of v5's shared characters may read as under age** (Haiku, on the mini sprites, faces and three on the full art) and left the mock: elf woman thrall Artistry, elf woman thrall Alchemy, southerner woman thrall Artistry (sprites), dragonkin woman thrall Smithing (splash and face), catfolk woman Survival (face only). To redraw or clear by the designer's eye; the v6 set is drawn new anyway.

Then (pt 2150): the average Morale (and Terror for thralls) with its change, under Prestige, as v5's top bar has them. A fuller report (causes, who moved) was built and dropped before it was shown.

Then (pt 2151): each with a bar to its next goal, the level the average will be enough for, on the game's own Morale and Terror tables.

### Round 6: fewer words (pt 2152)

The content is approved ("ok looks good"). No headings; icons for where gold came from and went; an hourglass with a number for weeks; a padlocked face with its Morale or Terror; a shortage's cause as pictures (the building, the face in bed, the snowflake, the building that uses more). About 8 (mercs) and 11 (thralls) words a week are left beside the comments. Once the designer agrees, it is drawn as the concept picture.

Approved (pt 2153), with the change always shown beside Morale, Terror, Control and Defiance. A cold read by Haiku caught two misreadings, fixed: "▲ 7" on a level-up card (now "Lv 7") and "▼ 85" for the week's gold (now "−85").

### Round 7: the pictures (`make-r7.py`, `draw-r7.sh`, `page-r7.py`)

Drawn from the approved mock: `mock/frame.cjs` shoots one fixed week per company (merc: seed 7, week 40; thrall: seed 46, week 66), attached first for layout and content, with two accepted screens (fort-1-busy, midquest-1-fight) for the finish. Shown on the mock page's Pictures tab: R7M (the mock painted), R7M2 (the level-ups much bigger), R7T (thrall company). Haiku's check: every number and sentence right in all three, nobody reads under 20; it finds R7M2 easier at a glance. Off: Corr the catfolk man looks like a wolfkin (R7M, R7M2); R7M2 adds the four names on its cards; in R7T Brugha reads as a man, Selene is ambiguous, and the captives' gate icon looks like pillars. Waiting for the designer's pick; the fixes are drawn as edits on the picked look.

Also found: `buildings/<name>.jpg` is a sheet of four tiers, so the mock had shown four buildings squeezed into one; it now uses `-t3.jpg`.

### Round 8: back on the mock, skills shown (pt 2155)

The pictures wait. Level-up cards show the skills that rose (icon and new level); units whose second skill rose without a new level get a small row below. In the mock 70% of units have a second skill: about 3 level-ups and 1.7 lone skill rises a week. Fixed: a finished lesson raised a level without a card. 

Then (pt 2157): a skill that rose without a level-up is a smaller card in its own panel; "close to level up" is gone; Prestige, Morale and Terror each have a graph of the last ten weeks, gold has none. Over 100 weeks something is left out for want of room in 1 week (merc) and 3 (thrall) in the middle column. Morale and Terror stand side by side (pt 2159), and every graph then fits in all 100 weeks.

### Round 9: the quest, the side quests, the net per building (pt 2160)

At the top of the right column, only in a week with one: the quest (its picture, Won or Lost, the squad with injuries and weeks, gold and a prize) and the side quests done (goods, a lent merc or a captive, an arrow, the gold); the gold panel's flag row is their sum. Along the bottom, beside Next Week: every production building with its good and the week's net (made less used). Captives and held-back people stop at four, lone skill cards at five, then "…". The mock's squad stays home after an injury, so about 25% of weeks have no quest. All fits in 100 weeks of both companies, except one graph in one thrall week and a few of the last held-back or skill cards in the fullest weeks.

Fixed right after: the nine building tiles were piled on one spot (a style name shared with the Newspaper view), which the fit checks did not see and Haiku's look did. `mock/overlap.cjs` now checks 100 weeks of both companies for tiles lying on each other.

An injured squad member stands out (pt 2162): red frame, broken heart, hourglass with the weeks; Haiku reads who and how long at once.

"Won" is gone from the quest, one of the squad carries an MVP tag; "Lost" stays (pt 2164).

### Round 10: settled, and drawn again (pt 2166; `make-r10.py`, `draw-r10.sh`)

One of the squad comments on the quest, in about three of four quest weeks (`lines.js` SAY_QUEST, SAY_WHERE). Two pictures from the mock: RAM (merc, seed 42, week 25) and RAT (thrall, seed 15, week 57), the level-up cards the bright heart as in R7M2; every number and sentence of the prompts was compared with the mock's page text by code.

Shown on the mock page's Pictures tab (`page-r10.py`), waiting for the designer. Haiku: every number and sentence right in both, nine tiles in order, MVP and injury marks there, nobody under 20. Off: RAM: the catfolk man in bed looks like a wolf, Halla has Sigrid's face; RAT: Orsa the orc reads as an elf, Ember has no dragonkin features, the rags tile shows a chest, the captives panel is half empty. In both the building tiles are rooms seen from the front, not from above (as the fort shows them).

## Verdict

Accepted (pt 2167): the clickable mock's content and the two pictures RAM and RAT, now `docs/img/concept-art/screens/week-1-merc-company.jpg` and `week-2-thrall-company.jpg`, with the screen's rules in [concept-art.md](../../docs/design/concept-art.md) section 5. The small drawing slips listed in round 10 were left in. Lessons: drawn layouts were judged uninformative twice, while a clickable mock with 100 weeks of made-up play settled the content in an evening; a screen's words can mostly become pictures if a fresh reader checks it cold; a fit check does not see tiles piled on each other (`mock/overlap.cjs`); draw from a screenshot of the mock and compare every number of the prompt with it by code.

## Next

The quest screens again with side quests on them (pt 2160), then the building screen (pt 2149).
