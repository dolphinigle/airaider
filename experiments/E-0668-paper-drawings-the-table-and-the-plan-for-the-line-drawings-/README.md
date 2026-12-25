---
id: E-0668
title: "Paper drawings: the table and the plan for the line drawings behind a unit's facts"
date: 2026-12-25
status: running
type: lab
question: How are the line drawings behind a unit's facts designed and drawn, one for each race, gender, skill or style, and kind?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The drawings behind a unit's facts (FT-127, [art-on-paper.md](../../docs/design/art-on-paper.md)) are now one for each (race, gender, skill or fighting style, merc / thrall / captive) (D-1103 point 2490). What does the table hold, who writes it, what is the prompt, and what does it cost?

## Setup

A proposal only: nothing is written by the table's writer and nothing is drawn yet. The page (`page.html`): https://claude.ai/artifact/KhvYTXzwHRmJWvWSKHgdaJ. Its 16 sample rows are Claude's, to show the shape of a row; the real writer never gets them.

- **Count:** 1,566 = 810 mercs (9 x 2 x 45: 17 work skills, 28 styles) + 378 thralls (9 x 2 x 21) + 378 captives (the same 21). The groups are the unit table's own (E-0564 `tables/<race>-<gender>/rows/<group>.json`), so the writer sees the four or five people a drawing stands beside and what they carry.
- **A row:** animal (of the race), thing of the job, plants, the picture in one plain sentence. The rest of the prompt is fixed text by kind, E-0663 `compose14.py`'s. One table, no second pass. A captive uses the thrall's row in its own state, so 1,188 rows.
- **Told to the writer:** the job is easy to guess; it makes sense at a glance (a real animal, wears nothing, holds no tools like a person); vary what it does, the angle and the thing; men's and women's feel different.
- **Several animals a race** (*Claude's*): wolves, cats and dragons stay with their own races; the pools are on the page.
- **A captive's animal goes to the lower left** (*Claude's*): the two buttons cover it at the right; the lower left is the emptiest paper on both captive pages.
- **Steps:** three tables (wolfkin men, elf women, Western men), 12 drawings on the real page, the other 15 tables, the variety check (code counts, one read a gender), then all.
- **Cost:** $0.108 a drawing on the API (E-0663): 12 for $1.30, all $169, over the budget of $80; so the bulk on the Codex subscription (resets 2026-12-30).

## Result

Waiting for the designer: animals for elves, orcs and humans too? Is the row right? May the three tables be written and 12 drawn?
