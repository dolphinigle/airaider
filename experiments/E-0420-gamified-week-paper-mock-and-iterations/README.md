---
id: E-0420
title: Gamified week paper mock and iterations
date: 2026-11-30
status: done              # planned | running | done | abandoned
type: playtest            # sim | playtest | lab | judge | research
question: Can the week's paper show every fact it shows today as cards, chips, faces and pages, with its merc comments written by the AI ahead on a call that already runs?
verdict: Yes. Every fact stays in the open on a labelled page. The paper drops from 2.4-2.5 to 1.0-1.6 desktop views a page (and from 3.1-3.3 to 1.7-2.4 phone views). The comments ride on the week report's call; a Haiku sample wrote plain lines ("Winter is here. No food till spring.").
decisions: [D-1187]
commit:                   # the D-1187 build commit on the side branch
---

## Question

The designer, D-1103 point 764 (verbatim): "the end of week rework for ui is good. now do the same for the week paper. in particular week paper has merc dialogue but it seems to be fixed and not ai generated?" Then point 765: "just rmb they should all piggyback into other prompts".

A rebuild fails in any of these cases:

- a fact visible today goes missing, or ends up only in a tooltip;
- the comments need a call of their own;
- the paper opens before its comments are written.

## Setup

- **Saves:** `v5/test/gui/paper-save.ts <path> <seed> <from> <to>`. The auto-player keeps the busiest paper in the week range (headlines with a comment count double). Three saves were used:
  - Seed 1, week 33: Wandering Sellsword and Winter Comes, each with a comment; a solo moment; Winter in force; three coming items; a moment; four company notices.
  - Seed 6, week 45: Winter Comes and Dry Logs; the Work Yard staffed by four; a moment; two notices.
  - Seed 1, week 24: Raiders Sighted and A Holy Day; Year 2 in review.
- **Shots and measures:** `v5/test/gui/paper.mjs --save <path> --out <dir> --tag <name>`.
  - It runs at 1366x768 and 420x860, with reduced motion, the AI off and every `/ai/` request aborted.
  - Vite ran on 5199 with `AI_PROXY_PORT=5198` and its own cache dir.
  - It shoots every page and reports each page's height in views and its characters. It also checks for sideways scroll, overlapping cards and the comment bubbles per headline.
  - The before shots used `Paper.tsx` and `paper.css` from main over the same engine.
- **Prompt:**
  - Rendered with `npm run -s cli -- prompts`: `v5/test/prompts/report-paper.txt` (a week-1 report with Winter Comes added as a paper speaker).
  - One zero-context Opus reader parsed it.
  - Answered once by Haiku (the Claude stand-in) from the real week-8 report of seeds 7 and 1 (`.tmp` scratch script, not kept).

## Result

**The comment call.** The report call carries the paper's headlines as extra speakers. In the real week-8 request of seed 7:

```
n4: Ines Holt (plain), who hears the bad news "Winter Comes": The first snow falls. The fields, the pastures and the woods give no food until spring.
```

Other headlines seen in seeds 1 and 7 over 60 weeks, in the words the model gets:

- `"Raiders Sighted": Bandits are gathering to raid the fort`
- `"Flooded Yard": The Work Yard is in real trouble this week: half of what it would make is gone`
- `"Lights in the Sky": Green and violet lights ripple over the fort all night. Nobody wants to go to bed. Everyone: Lights in the Sky`
- `"The Warehouse Opens": The new Warehouse opens its doors, and a trader leaves a gift on its first shelf`

The first draft handed the whole line and what the event gave. That draft leaked a ticket's signs ("Stranger ★: a newcomer [no leans]") and a milestone's how-to paragraph. Two fixes followed:

- a sentence holding an engine sign or a number is dropped;
- the line is cut at about 120 characters, keeping its first sentence.

Haiku's answers, seed 7: "Winter is here. No food till spring." (serious). Seed 1: "No food from the land until spring." (serious). They sat beside the report's own lines, such as "I finally levelled up." and "My ears are still ringing."

**The zero-context reader** read every field as meant. Its notes:

- "their own entry below" is clumsy, and a piece of news is not "their own". Fixed: "about the entry after their name".
- The tense of "The first snow falls" against the week ending. Left as it is, since it is not contradictory, as it said.
- The same merc speaking twice. The report call already allows that (a merc in two sections), and "Each remark stands alone" covers it.
- "won the job" and "promising" in the report's own notes. Out of scope.

The prompt's user part is 589 characters on a plain week and 741 with one headline; a headline adds about 25 words.

**Before** (`shots/before-desk-s1w33.png`, `shots/before-phone-s1w33.png`): one page.

- Seed 1, week 33: 2.52 desktop views, 3.21 phone views, 1669 characters.
- Seed 6, week 45: 2.39 and 3.08 views.
- Seed 1, week 24: 2.47 and 3.25 views.

Where it read as a document:

- Each headline was a heading plus a full sentence. A ticket's line read "Free recruit: Stranger (recruit) ★½: a stranger, whittles while waiting [● Guaranteed 1½★ Crafting 🪚] (see Unknowns)."
- Each condition was a sentence and an answer sentence ("Your Work Yard is staffed by Dara Marsh, Solveig Berg, Ivar Novak and Gareth Crane; stock 1.1 wood, 1.1 water, 5.2 clay.").
- Coming up and In the company were bullet lists of sentences.
- The moment sat below an empty "Abroad" at the bottom of a two-and-a-half-view scroll.

**Round 1** (`shots/round1-desk-s1w33-front.png`):

- The strip, then three page tabs: Front page, The world, The company.
- Headline cards with chips, the line small, and the comment bubble.
- News tiles; condition rows with chips, a hand of staff faces and goods chips; Coming up rows with a week chip and the effect chips; notice tiles with faces.

The front page came to 1.35 views. Rough spots:

- the solo moment's tile was too narrow (its line in a thin column);
- the notices were still bare sentences;
- on the phone, "The company" overflowed its tab, and the strip took three columns and 400 px.

**Round 2:**

- Tiles widened to 340 px.
- A notice got a bold label and icon by kind ("➕ Joined", "⛓️ Captive taken", "🚪 Left"), with the kind's icon standing in for a unit since gone.
- The tabs became Front page, World and Company.
- The phone strip went to four weeks a row with short empty cells.

**Round 3:** the World and Company pages set their cards side by side on a wide screen (1.35 → 1.11 and 1.42 → 1.19 views). The first try overflowed the phone sideways (429 > 420), fixed with `minmax(min(400px, 100%), 1fr)`.

**Round 4** (seed 1, week 24):

- Raiders Sighted had no chips. A threat now gets "⚔️ camp on the board", "📅 by W27", "🪙 −270 if lost" and "🙂 −10 Morale if lost", and its Go ▸ opens the board.
- A Holy Day had none either. A mood event now gets "🙂 +5 Morale" and "📅 2 wk".

**Round 5, the fact audit:** three facts had been left to an icon or dropped in the chips, so the banner's chips now name them:

- the need ("Entertainment ×2 use", "Food free");
- the region ("📍 quests in the north (tundra, taiga)");
- winter's gatherers and the Market's price ("Farm, Pasture, Hunter's Lodge food −100%", "🛒 Market food ×2").

A need's condition also names its serving building ("🏠 served by the Mess Hall").

**After** (`shots/after-desk-s1w33-front.png`, `after-desk-s1w33-world.png`, `after-desk-s1w33-company.png`, `after-phone-s1w33-front.png`, `after-desk-s1w24-front-raid-review.png`, `after-desk-s6w45-world.png`, and `after-desk-s1w34-world-need.png` for a need's condition: "Entertainment ×2 use", "🏠 served by the Common Room", "1.6 smokeleaf"):

| page height in views | before (one page) | Front page | World | Company |
|---|---|---|---|---|
| seed 1 w33, desktop (768) | 2.52 | 1.28 | 1.11 | 1.19 |
| seed 1 w33, phone (860) | 3.21 | 1.94 | 1.72 | 2.05 |
| seed 6 w45, desktop | 2.39 | 1.21 | 1.24 | 1.11 |
| seed 6 w45, phone | 3.08 | 1.87 | 1.95 | 1.81 |
| seed 1 w24 (a year's review, a raid), desktop | 2.47 | 1.57 | 1.03 | 1.14 |
| seed 1 w24, phone | 3.25 | 2.37 | 1.65 | 1.78 |

Each page carries the strip (about 200 px on a desktop). There was no sideways scroll, no overlapping cards and no console errors at either width. Every headline with a comment showed its bubble. `test/gui/moment.mjs`, which opens the pages now, passes: the scenes play, skip and hold, the strip matches Coming up, and the comments are faces with their bubbles.

**Fact checklist.** ✓ means visible in the open or on a labelled page one click away, never only in a tip.

- ✓ **Head:** the date and the week number.
- ✓ **The strip of 12 weeks:** unchanged and still first (point 618).
- ✓ **Year N in review, each line:** a card first on the Front page.
- ✓ **Headlines:** each title, its stars and good/bad (icon and colour).
  - Its line and what it gave, small on the card.
  - Its effect and weeks as chips (now with the need, the region and winter's gatherers and price named).
  - A threat's camp, deadline and stakes as chips (the full stakes in the line).
  - Go ▸.
  - The comment: the merc's face, first name and line, written ahead by the AI or the template.
- ✓ **News:** each title and line; a solo moment's merc (its scene) and moodlet (chips); a gift's line.
- ✓ **"A quiet week: no headlines."**
- ✓ **This week:** each condition's name and buff or debuff (▲/▼, colour), its effect (chips) and its weeks left (chip; the sentence's "this week" reads "1 wk").
  - Its source, small.
  - Its answer: staff as faces with their names, or a red "nobody works it". The stock as goods chips. The need's serving building. Winter's food in stock and the Market's price. For the Market closed, a region's quests or a faction's work, the sentence.
  - "No conditions in force."
- ✓ **Coming up:** each item's week, how far ahead, icon, title, stars, and its effect as chips (a rumoured event) or its text (the seasons, the New Year, a deadline's stakes, a wedding, a faction's relation).
  - The calendar date ("Y1 Winter 2") was not on the web paper before either; the text UI prints it.
- ✓ **Abroad:** each line, and "All quiet".
- ✓ **The moment of the week:** the names, the scene, the line, the opinion change and the tie.
- ✓ **In the company:** each notice's stars and line, now with its faces and a label by kind. "Nothing new."

The text UI is unchanged (`paperLines`): the comments it prints are the same line the AI wrote.

## Verdict

The paper reads as a game screen. The coming weeks come first, then a front page of headline cards with chips and a merc's face, the world as chips and faces, and the company as tiles. No fact was lost, and three facts the old chips left to an icon are now named. Each page is at most 1.6 desktop views; the single page used to be 2.4-2.5. The comments are AI-written ahead, on the week report's call, with no new call. Built as D-1187.

## Next

- The year's first paper (a five-line review) is the tallest front page; the review could become a row of memory tiles.
- A threat card still prints its full stakes sentence under its chips.
- The headline's own line is still the event's fixed words; if it should be AI-written, it would ride on the same call (point 765).
