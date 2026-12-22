---
id: E-0615
title: Screen concept art: the newspaper and quest selection and assignment
date: 2026-12-22
status: running
type: lab
question: What do the week's paper and the quest board (selection and assignment) look like as the finished game's screens, painted as concept art?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer named the next concept art (D-1103 pt 1978): the newspaper and the quest selection and assignment screens; the merc moment and thralls at home are already covered by the Hold and fort concepts. Each screen is drawn as one painting of the whole screen as the finished game would show it, carrying the screen's settled content: the paper (pts 468, 1558, 1638, 1639, 1867; `v5/src/web/screens/Paper.tsx`) and the board with the briefing (presentation.md "The board", quests.md "The quest card", `Board.tsx`). The designer's verdict on each picture decides the next round.

## Setup

Round 1, `make-r1.py` writes `prompts/{N1,Q1,Q2}.txt`; `draw.sh <id> [refs]` (from E-0612) draws each on the Codex subscription (gpt-image via `codex exec`), 1672x941.
- **N1, the week's paper:** the masthead, the twelve-week calendar strip, the lead story's picture across the wide left column (a spice caravan at the gate, 3 stars), its effect chips, the merc's comment, three news cards; This week and Coming up on the right. No reference picture.
- **Q1, quest selection:** four contract posters (easy, medium, hard, nightmare), each a window onto its place with its foes and the glowing boss, over the dimmed world map with numbered pins and leader lines; the hovered card's route lit. Refs: `raw/ref-crypt-fight.jpg` (crypt-4, the quest finish), `raw/ref-world.jpg` (the game's world map).
- **Q2, assignment:** the picked poster (the Crypt) wide as the briefing stage, two mercs in their seats and one empty, the Power gauge toward the target; the route, foes and reward on the right; the unit tray with a merc card being dragged to the empty seat. Refs: crypt-4, `raw/ref-03G.png` (sprite style), the world map.
- One interface style for all three (cream parchment cards, dark oak frames, brass trim), Claude's draft for the designer to judge. A few short quoted labels are the only text; no crosses (no plus signs or X buttons); adults only.
- Checks: two zero-context Opus prompt readers before drawing; Haiku reads after (text transcription, crosses, ages, layout).

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
