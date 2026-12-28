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

- `mock/look/`: the look screen, a clickable mock. Two pages as in v5, never both at once: Portrait (17 lines of words, four faces) and Figures (14 poses). For each: new words, paint, or both; old beside new, keep one. "His real words" and "the longest words possible" test the room. `python3 mock/pack_look.py [code]`.
- `mock/teach/`: the teaching screen, a clickable mock. Left: who learns, with the usual picker. Top right: the Training Hall and the Exercise Yard, each with its running lesson. Middle: **the ladder**, levels 1 to 20, on which the pupil and all who could teach stand on their own level; press a teacher, press the level to reach. Below: who teaches, what comes of it, how many weeks. Captives: Make a thrall, or Win over. `python3 mock/pack_teach.py [code]`.
- `prompts/`, `draw.sh` (Codex, 1672 x 941): Silvan's new art for the look mock, the end of week report with a finished lesson, the calendar with years to turn, and a past week opened.
- `node mock/shot.cjs <page> <out> <steps.json>`: every state shot and measured for overflow; the shots read by Haiku. `python3 mock/page.py`: the page.
- Lesson lengths and Morale's limit use v5's formulas (training.md) on the Roster mock's people; the weeks of Win over and all AI credit prices are Claude's stand-ins.

## Result

Page: https://claude.ai/artifact/CwrTd3mJZh6bN8vhW5fDmH (tabs: New look, Teaching, A lesson ends, Calendar, AI credit). Waiting for the designer.

## Next

The designer's word on each tab; then the artist paints the accepted ones and they go to concept-art.md.
