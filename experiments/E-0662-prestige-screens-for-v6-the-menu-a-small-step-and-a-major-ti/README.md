---
id: E-0662
title: "Prestige screens for v6: the menu, a small step and a major tier reached"
date: 2026-12-25
status: done
type: lab
question: What does the player see when they open Prestige, reach a small step of its ladder, and reach a new named tier in v6?
verdict: "Accepted: a menu with one row and one framed picture of the player's own fort a tier, a small popup for a step, the mercs in a gallery for a new tier; the AI painting is a romantic oil from a short, free brief"
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 2388): concept art of "what happens when you open the prestige menu, and what happens when you reach a new SMALL prestige ttier and a new MAJOR prestige rung".

## Setup

- From v5 (`screens/Prestige.tsx`, `StandingUp.tsx`, `engine/base/ladder.ts`, `P.prestige.ladder`): Prestige is a level held, some of it in use; 104 steps, each with a reward; 21 named tiers (nine more locked), tier N makes the quests Lv N; a new tier brings +1 manpower, and its gift comes with the tier's own event in the paper (point 1630). A small step has no celebration of its own in v5 (point 1980); a new tier has a full screen (point 1185).
- One example through all pictures, off v5's own ladder: tier 8 Reputable, 186 held, steps 160 / 169 / 178 taken, 189 / 200 ahead, tier 9 Respected at 212 (Lv 8 to 9, manpower 14 to 15). The end-of-week picture is week 25's: 124 reached (a 2-star lootbox), next 133. Where the 186 comes from (gate 70, library 48, exhibition hall 42, guild hall 18, relics 8) is an example.
- `mock/road.py` builds the ladder's stretch from the game's own art (`raw/refs/road.png`); `compose.py` writes the prompts and `jobs.txt`; `api.py` draws them (GPT Image 2.6 Sunburst High).

## Result

Round 1, ten pictures. The menu: `p1-menu-a` a road of loot cards, `-b` a mountain climbed, `-c` a gallery with a painting for each tier, `-d` the fort with the rooms that earn it lit, the road below. A small step: `p1-step-a` in the end-of-week screen, the card springing out of the Prestige bar, `-b` falling from the top bar as the week opens; neither stops the player. A major tier, full screen: `p1-tier-a` the crowd at the gate, `-b` a painting of its own for each tier, `-c` the name spreading over the land, `-d` a tapestry in the hall.

The page: https://claude.ai/artifact/Y8M1Y8ypMff2twWTcLZG2J (slug `fc11d603-905a-4c8f-a040-b384d6b1e277`, version `1798189100-154e`; `page.py`). $0.77, first try. Haiku: every number, card and word right on all ten. Off, to fix on the picked ones: `menu-d` shows the relics' "8" four times; `menu-c`'s "Respected" plate is too dim; in `tier-a` one small figure far back may read as a child, and the quest paper grew stars; `tier-d`'s two facts are small; `step-b`'s card hides the Smithy's name. The two step pictures are whole redraws: merge only the changed spot into the accepted screen once picked.

**Round 2 (point 2391): working screens.** On the same page (version `1798190179-5cff`, `page2.py`, round 1 kept on its last tab), built in HTML from painted parts (`compose2.py`, `jobs2.txt`: two rooms, a frame, a cloth, eight item pictures, ten tier paintings) and the game's own art (`mock/art.py`; pictures in `raw/play-art`). In all $1.59.

- **The menu** (`mock/play/menu.html`): v5's whole ladder (`mock/ladder.mts`: 104 steps, box rungs, 21 tiers, nine locked), scrolled up and down from the tier the company is in; "Earlier" opens the past ones; a small button jumps back to now. Each tier has its painting (menu C's idea), covered by a cloth until reached, the next one half uncovered. **A** has the steps under each other beside the painting, with names; **B** one row a tier, about three on the screen. At the left Prestige held, where it is earned, which production buildings have it in use, and what is free.
- **A small step** (`step.html`): a small popup over the fort: the Prestige reached, the loot card, the new manpower when there is any, "Take". Two steps in one week share one popup.
- **A major tier** (`tier.html`): the company's own mercs, their celebrate sprites from the v6 sheets at their real heights (`mock/mercs.json`, E-0646 / E-0658), in a room of its own. **A** the gallery where the tiers' paintings hang: the cloth falls off the new one. **B** the hall's great stairs, no painting. Also A late in the game with 36 mercs.
- *Claude's:* the tier paintings are seen through the company's eyes, so nobody of the company is in them and one offline painting a tier fits every company.
- Checked: Haiku on every screen (numbers, overlaps, feet, faces), `mock/click.cjs` for the clicks. Known: the king of tier 20 holds a crown and wears one; in the crowd of 36 some mercs hide others.

**Round 3 (points 2393, 2394): one row a tier, its painting your own fort.** Same page (`page2.py`). The small step's popup is accepted and unchanged. The menu has a place of its own, three to choose from (`compose3.py`, `jobs3.txt`: oak gallery, stone tower, violet hall of honour): numbers on a dark slab at the left, one row a tier on a calm wall, "Earlier" on top. A tier not reached is fully draped; a reached one shows the fort as it stood then (`compose4.py`, `jobs4.txt`: ten forts, stand-ins for the game's own screenshots, from the tier finals of E-0659). A click opens it large with its week; tier 8 has the "AI paint" button with one sample (`prompts/a8.txt`, FT-120). The tier events' pictures were tried for an hour as the paintings and dropped on the designer's word. A new tier's celebration unveils the new painting again. Round 3 cost $0.67, in all $2.26.

Checks: Haiku on the ten forts: floors and rooms grow from a palisade to a palace, the oak at the left and the stream at the right in all; the width does not grow evenly (a stand-in's fault only: the real screenshots will be exact); tier 20's palace is another design than tier 9's stone fort. Haiku on the screens: gallery the most readable, hall the most splendid; the name covers the lowest fifth of the painting in the celebration. The left column crossed the gold moulding: measured (`mock/side.cjs`) and fitted to each place. The cloth's lifted corner showed the frame: its left half is mirrored now. `mock/click3.cjs`: painting opens, AI paint and back, Escape, Earlier all work.

**Round 4 (point 2399): true cross-sections.** The designer: "it should be a CROSS SECTIOn not a castle thats cut weirdly"; the rest is good. Round 3's brief had asked for "a landscape painting of a house its owners are proud of", which gave a castle's front with holes in it.
- **The forts (`compose6.py`, `jobs6.txt`, `s*.png`):** code draws each fort's plan (`raw/refs/sec-N.png`: a box a room, bands for floors and walls, cut roofs, earth), the accepted fort of E-0659 gives the look. First try (3 and 8): storeys right, rooms run together, gables closed. Thicker walls, attics open in the plan and the count of rooms a floor in words: Haiku reads all ten as clean sections, growing steadily; 5 to 7 are alike in layout.
- **The AI painting (`compose7.py`, `jobs7.txt`):** with the screenshot attached (`a8a`, `a8b`) the building and people stayed game sprites, "a game diorama". With only the plan and the rooms in words (`a8d` autumn, `a8e` night, `a8f` snow): oil paintings, clean sections, the same outline as the fort; realism 6 of 10 by Haiku, whose complaint is the small figures. Each press of "AI paint" brings another, "Screenshot" the first picture back.
- In all $3.18 so far. The other backgrounds and the great stairs are off the page (`menu.html#tower`, `#hall`, `tier.html#stair` still work).

**Round 5 (point 2400): the designer's own brief for the AI painter.** Rounds 3 and 4 told the painter too much about building and realism; the designer's text asks for beauty and keeps only the rough places of the rooms. `compose8.py`: five without a style (`jobs8.txt`, `b*`: tier 8 three times, 3, 9), six styles on tier 8 (`jobs9.txt`, `c1` romantic oil, `c2` storybook ink and watercolour, `c3` animated film, `c4` impressionist, `c5` woodblock, `c6` Art Nouveau). Haiku, beauty of 10: `c2`, `c3`, `c6`, `b3a` 8; `c1`, `c4`, `c5`, `b8a`, `b8b` 7; `b8c`, `b9a` 6. None reads as game sprites; without a style they are "a generic fantasy illustration"; storybook and Art Nouveau hit their style hardest, romantic oil and impressionist only by half. The page's "AI paint" tab shows them side by side; in the menu each press brings the next style. In all $3.74.

**The end (point 2403):** romantic oil picked, all screens accepted and saved to `docs/img/concept-art/prestige/` (`raw/look/f-*`, `open*`). In all $3.74.

**Round 6 (2026-12-26, point 2764): a few mercs comment.** The designer: "pls update the prestige up concept art, the one where the mercs are watching a portrait, so that few random mercs comments, like 5-8 comments." `mock/play/tier.html` deals a crowd (`crowd()`, another order in each row every time), finds where a bubble fits over each head (`seat()`) and picks the speakers (`plan()`); `says.js` holds a line for each of the 36 mercs (drafts), `faces.js` the faces, read by Haiku. `node mock/talk.cjs`, 200 crowds each: 6 or 7 speak at tier 9; 6 (3 times), 7 (179) or 8 (18) with 36 mercs; nothing covered in the 12 drawn of each. Haiku: 6 to 8 of 10, readable, tails right, the crowd of 36 dense. Page version `1798280709-c88f`. Next: the designer's word, then `prestige/tier-1.jpg` and `tier-2-late.jpg` anew, the notes in concept-art.md, and the lines' home for the game (a stock pool, prompts.md).

## Verdict

Accepted (D-1103 point 2403). Working screens settled in four rounds what painted pictures had left open in one. For a free painting a short brief in the designer's words, with the game's picture and one art style, beat two long ones about building and realism.

**The facing (2026-12-26, point 2768):** the mercs no longer all look right: to the right of the painting seven of eight are turned to face it, to the left one in eight looks away, in the middle half of them (`crowd()`, `l`; the face boxes are mirrored with them). `talk.cjs`: 6 or 7 speak at tier 9, 6 to 8 of 36, no faults; on the page.
