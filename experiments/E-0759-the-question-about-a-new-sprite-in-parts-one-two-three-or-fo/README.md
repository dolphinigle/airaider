---
id: E-0759
title: "The question about a new sprite in parts: one, two, three or four prompts"
date: 2026-12-30
status: running
type: lab
question: Does Haiku mark a new sprite better when the one long question is asked as two, three or four short ones at the same time?
verdict:
decisions: [D-1103]
commit:
---

## Question

E-0738's question had grown to about 2,400 words, and swaying things came out shy in it (9 things found on 12 game-drawn people, 17 with a question of its own; E-0744). The designer (D-1103 point 3914): "propose what youd like to separate the prompt to. eg 2? 3? then propose what each one does and demo". If the parts agree no better with each other than the whole does with itself, only the swaying gets its own prompt.

## Setup

- `parts.py`: E-0738's own words, sorted by subject and not rewritten: **body** (points, eyes, what holds it up, others, the part that stays, what is drawn wrong), **hands** (what is held, glow, before or behind, in the air, the blow, the attack, the thing worked at), **life** (effects, what pours). Swaying is the fourth (E-0744 `swaylook.py`).
- `run.py`: 10 of E-0738's `demo16.py` people (2 drawn by the game), 3 rows each, every way read twice: whole; body + hands together; body; hands; life. 300 Haiku calls, 8 at once.
- `measure.py`: the answers of one way are merged and go through E-0738 `read.py build`. Each point is judged against the middle of the four reads of the other two ways, and against its own second read. That is agreement, not proof that a point is right.
