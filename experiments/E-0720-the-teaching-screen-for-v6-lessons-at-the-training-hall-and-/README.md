---
id: E-0720
title: The teaching screen for v6: lessons at the Training Hall and the Pit
date: 2026-12-28
status: running
type: lab
question: How do the last screens look when they hold all the game has, a merc's new look, teaching, a lesson's end and the calendar?
verdict:
decisions: [D-1103]
commit:
---

## Question

E-0719 drew the last screens. The designer sent back the merc's look (no room for what v5 has, pt 3393) and the teaching (its own menu, pt 3385), wants a lesson's end inside the end of week screen (pt 3386) and a calendar that shows past and future (pt 3394). The year in review waits (pt 3395).

## Setup

- `mock/look/`: **the Character screen** (working name, pt 3404), a clickable mock: four pages to browse, and an Edit button that turns every field on. `python3 mock/pack_look.py [code]`; steps `mock/char.json`.
  - **Story:** name, epithet (pick one of those earned), archetype or a thrall's disposition, body type, height, "in a few words" (v5's persona), the life story, background, weapon and attack with the names they go by.
  - **Voice:** the recorded voice (six sounds to hear, 141 voices to pick), way of speaking, and what the unit says at eight moments. The lines are E-0684's own; another archetype brings its own lines, what the player wrote stays.
  - **Portrait** (17 lines of words, four faces) and **Figures** (14 poses), as in v5 never both at once. For each: new words, paint, or both; old beside new, keep one.
  - **Colours** (pt 3409): three real colours with names, from a grid of 89 or by typing one of 6,766 names (`names` and `grid` in `data.js`, made from E-0564's palettes); the paper's woodcut (E-0663's masks, art-on-paper.md) takes them at once. **Prices** are ranges, Claude's stand-ins.
  - **Fields:** all of v5's (`EditField`, `v5/src/engine/types/roster.ts`). New in v6: lines for "Taken into the company", "Now and then in the fort", "Put to bed hurt". v5's speech samples are now "When you visit", since v6 shows those lines on the unit's page (*Claude's*). Left out: the avatar's title (your own character only), Morale and skills (the unit's page), relations and memories (later, the company history).
  - Silvan's and Tala's stories, epithets and names for weapon and attack are Claude's examples.
- `mock/look-sound/`: **the Character screen with the sounds of its figures** (30 December, point 3940): `clips.py` cuts the sounds, `nice python3 -B mock/look-sound/pack.py [code]` packs `raw/look-sound/`, `check.cjs <page dir> <shots dir>` presses every one of the 422 sounds (all good). Waits for the designer: https://claude.ai/artifact/WmeqfX3LFpx8Y8XiiU9eT9
- `mock/teach/`: the teaching screen, a clickable mock. Left: who learns, with the usual picker. Top right: the Training Hall and the Exercise Yard, each with its running lesson. Middle: **the ladder**, levels 1 to 20, on which the pupil and all who could teach stand on their own level; press a teacher, press the level to reach. Below: who teaches, what comes of it, how many weeks. Captives: Make a thrall, or Win over. `python3 mock/pack_teach.py [code]`.
- `prompts/`, `draw.sh` (Codex, 1672 x 941): Silvan's new art for the look mock, the end of week report with a finished lesson, the calendar with years to turn, and a past week opened.
- `node mock/shot.cjs <page> <out> <steps.json>`: every state shot and measured for overflow; the shots read by Haiku. `python3 mock/page.py`: the page.
- Lesson lengths and Morale's limit use v5's formulas (training.md) on the Roster mock's people; the weeks of Win over and all AI credit prices are Claude's stand-ins.

## Result

(That page belongs to the other Claude account: from this one it is not found; made anew when needed.) Page: https://claude.ai/artifact/CwrTd3mJZh6bN8vhW5fDmH (tabs: Character, Teaching, A lesson ends, Calendar, AI credit). **The Character screen is accepted (point 3412)**; pictures `mock/guide.json`, notes in concept-art.md "Character". **The calendar is accepted (point 3415)**, notes in concept-art.md "The calendar". Teaching, a lesson's end and AI credit wait (point 3405).

## Next

The Character screen first (pt 3405); the designer's word on it; then the artist paints the accepted ones and they go to concept-art.md.
