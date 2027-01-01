---
id: E-0776
title: "Inside the Holiday Room and the Mail Room: their screens as a mock, their goals, and the building tree with both"
date: 2026-12-31
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: What does the player see and do when they click the Holiday Room or the Mail Room, and where do both stand in the building tree?
verdict:
decisions: [D-1103]       # points 4154 to 4167
commit:
---

## Question

D-1103 point 4161, the designer: "the concept art is for the UI. i.e., what hapepns when you click holiday room AND mail room"; "will have to redo the research tree concept art". Their word settles it.

## Setup

No drawing. The accepted frame of every building's inside (E-0678's page), the one row for lists of people (E-0773), the Roster's people with their splashes, v6's own leisure sprites, finished icons (E-0670). `nice python3 mock/build.py [code]` builds `raw/play/`; `node mock/look.cjs h3 m2 "h3+.k[data-idle]"` shoots cases (`+` clicks first) and lists what sticks out; `node mock/page.cjs` plays the whole page; `mock/see.sh` lets Haiku look (run the node ones through `../E-0674-*/heavy.sh`). Cases: `CASE` in `mock/room.js`.

Page: https://claude.ai/artifact/4PnsuvVJsEidBZvvE1t2t8 (slug `1b7a0d57-b142-4a47-ab66-3b9ec7ee8b91`).

**The tree:** E-0685's mock changed (`TREE`, `LINES`, `LABEL` in `game.js`; the two buildings in `data.js`, by hand: `data.mts` does not know them). Its pictures are unpacked from `airaider-splash/pages/build/p*.json` into `mock/play/i/`; the new signs are E-0670's `raw/cut/standin-*`, made by `signs.py` `lay`. `node mock/lines.mjs`: all clean, 55 buildings.

## Result

**The Holiday Room is accepted (point 4167):** "holiday room ui is good. make sure they also cant level". Its pictures: `docs/img/concept-art/holiday-guide/`. The rest is *Claude's, to be judged:*

- **Holiday Room:** those on vacation stand in the room in their leisure pose. At the right a big card each with the weeks they have been away, over it what a vacation does (−90% goods, wage is paid, can't level); places of later tiers show their numeral. Under the room, where workers stand elsewhere, the other idle people. Press or drag an idle one onto a card to swap. A thrall wears a padlock until *Thralls Welcome* is bought; two thralls share one place as half cards.
- **Mail Room:** the room is a low band; under it the accepted row (traits, attributes, skills), "Retired" or "Your mercs", by level or newest, one press on a skill shows who has it. At the right the card of the one picked, their epilogue, and what rehiring takes: next week, a bed, half their Morale fading over 16 weeks. *Retire* and *Rehire* stand in every row and can be taken back until End week. Full: cut contact with somebody, or dismiss for good; both ask first.
- **Upgrades:** a row a tier with what it gives.
- **The tree:** Market, Relic Room, Hostel; from the Hostel to the Training Hall, the Mail Room and the Holiday Room.
- **The goals** are in E-0696 `paths.py`, so in goals.md: 56 now, 208 points with the start's 40.

*Standing in:* the rooms (Common Room, Contracts Office), the strips (Common Room, Scriptorium), prices, tier names between ("Cozy", "Sunny"; "Busy", "Pigeon"), four example epilogues, all weeks.

**The retired as letters (point 4168):** `prompts/letters-1.txt`, painted on Codex on 31 December with the mock (`m2+[data-row="25"]`) and the Roster's painting attached: `raw/pics/letters-1.png`, 1672 × 941, tab 1 of the page; waits for the designer. Haiku: every word and number right but Dagg's take-back arrow is missing; reads as letters, cute; the figures came out chibi, so three of them look younger than in the mock. The mock has the same layout to click; its lives and epilogues are stand-ins (the epilogue is folder 4's, v6-todo B60).

**The second painting (point 4173):** `prompts/letters-2.txt`, with the first painting, the new mock and the six sprites attached: `raw/pics/letters-2.png`. Haiku: every word right, six different letters, normal grown-up proportions.

**Checks:** nothing out of its box or on other text; every button of `page.cjs` does its sum right. Haiku found one short woman (168 cm) young-looking beside the big men in the room; a taller one stands there now. A splash has a key-coloured line at its right edge when cut at the full width: the mock cuts 8 px.

## The pictures to draw, planned (points 4191, 4192)

Every name, room, icon, strip, woodcut, goal drawing and decoration of both buildings, as rows and finished prompts in the style of the sets they join: [pictures/HOWTO.md](pictures/HOWTO.md). The designer's page: https://claude.ai/artifact/EAo2ozTpyQHQv4H6rXjfzx (slug `6aa4dd3f-8db0-4bb5-98c6-317f49b28ec9`, `pictures/page.py`). A fresh Opus reader held the rows against the 53 other buildings: 14 faults, mended. `go.sh` stops until the designer's yes. **"Morale stays" is out of the mock** (4192): the two Holiday Room facts left beside −90% goods are the wage and the levels.

## Next

1. The designer's yes to the names and pictures; then HOWTO.md "Before drawing" 1 and 3, folder 2 told, and from 6 January the drawings.
**The pictures, 1 January 2027 (points 4292 to 4302): all drawn, accepted, cut and filed.** 16 rooms and the winter one, 2 sheets of boxes, 4 icons, 2 strips, 4 woodcuts, 2 goals, 2 decorations. What the designer changed: the Holiday Room half outdoors was tried and refused ("indoor holiday room looks better"); the Mail Room "a lot messier" but "NOT broken" (the first messy one had a crooked pigeon house), and no letters hanging on strings; the decoration of "Old friends" is a mailbox instead of a pigeon house (E-0740 `all20`, `pick20.py`). *Learned:* words of disorder (crooked, burst, tipped over) draw broken things; for a mess say how MUCH there is and that the furniture is whole.

