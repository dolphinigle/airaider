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

Round 1 (2026-12-22): the readers' 44 fixes (`fix-r1.py`: cross-proofing (plank gate, rayless sun disc, rounded headstones, the knight's spear, a tent for the rest node, a crown for the chalice, a healer for the priestess), adult wording for the small figures, the text rule "in this description", the lead picture as a 5:2 banner, pins in the open band, five route nodes) went in before drawing. All three drew first try (about 2 minutes each). Samples: `samples/N1c.jpg` (the paper), `samples/Q1b.jpg` (the board), `samples/Q2.jpg` (the briefing).
- **Haiku reads:** every quoted label spelled right on all three, no garbled text; the grey strokes stand in for the rest. Everyone adult. Layout as asked: the paper's twelve calendar tiles, the lead picture across the left column, This Week and Coming Up on the right; the board's four posters (Medium glowing, its route lit to pin 2, a leader line to each pin); the briefing's two mercs and the empty dashed seat, the Power bar 190 toward 240, the five-stop route and the chest, seven tray cards with the catfolk's lifted toward the seat.
- **Fixed after drawing:** the paper's two banner poles by the gate had crossbars (a + each): a pixel patch left a faint bar, so an edit (`prompts/N1p.txt`) made them pennant poles, blended back with `softbox.py` (N1c), clean on a zoomed read. On the board a tiny four-point glint on the Easy ribbon and a stray letter "T" on the Hard poster's faction tab were painted out with `patch.py` (Q1b).
- **Off from the prompt:** the briefing's skeleton knight is a third skeleton with a spear, barely taller and not glowing; the orc holds a club, not an axe; the healer's head covering reads as a shawl (not a nun's veil).
- On the Quest concept art page as the tab "Screens, round 1" (https://claude.ai/artifact/5Wi1xdTFkGcrPEXomZgMrp), for the designer's look.

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
