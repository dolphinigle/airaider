---
id: E-0715
title: "The Roster for v6: everybody, mercs and thralls, on one screen (concept art)"
date: 2026-12-28
status: running
type: lab
question: What does the screen with everybody in the company, mercs and thralls, look like in v6?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 3294): "do the roster screen, concept art it first" / "this is used for both merc and thralls i think, but not captive. captive is separate".

**What only this screen can do** (*Claude's*, from v5's `Roster.tsx`, points 1490, 1491): everybody at once and comparable. The fort's row of cards shows about 15 to 27 at a time with one number each, the unit picker answers one question (who for this?), the unit page shows one person. Here: who is best at a skill, who is unhappy, hurt or without work, who can level or waits on Morale or Terror.

It must hold 50 people (D-1271) without scrolling the screen.

## Method

As for the journal (E-0708): the artist designs the first pictures. `art.py` writes the attached boards (`raw/ref/`: four accepted screens for the feel, 32 mercs and 16 thralls with v6 faces, level, rarity, building; Hesk large; the skill icons; the same people as v5 sprites) and `prompts/*.txt`; `./draw.sh <a line of jobs.txt>` draws on the Codex subscription, 1672 x 941, $0. `page.py` builds the page.

## Result

**Round 1, three ideas** (*Claude's*): `cards-1` everybody as cards, the picked one large; `roll-1` the muster roll, a row a person; `yard-1` the company itself standing in the yard.

Page: https://claude.ai/artifact/6qdnmeSyxj86tiAszExeYQ (slug `2f4810fd-90f7-4cce-ba4e-796487cac059`). Waiting for the designer's pick. Haiku's look: all 48 people counted in A and C, B shows twelve rows a list and runs on; no wrong words. Weak: "no job" cannot be told in A and C; the small marks need clearer pictures in the mock; in C the bubbles cover heads in the rank behind, and two or three mercs wear little. Checked before drawing: one thrall's face read young (catkin-woman artistry), her look is changed in `art.py` for later pictures.
