---
id: E-0697
title: Battle items for v6: giving one to a merc, and the Arsenal, as concept pictures
date: 2026-12-27
status: running
type: lab
question: How does the player give a merc one battle item, and what does the Arsenal show?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Item 4 of the key list (D-1103 point 2879). The designer: "lets finish the small ones: battle items next."

## Setup

Contents are v5's (22 items, `battleItems.ts`; the picker in `Board.tsx`; the Arsenal in `Building.tsx`; prices and goods from `mock/costs.mts`). `python3 mock/assets.py` gathers accepted pieces, `node mock/plan.mjs ab` makes the plans `raw/plan/a.png`, `b.png` from `mock/index.html`, `draw.sh` has the artist paint the whole page (`prompts/give2`, `arsenal2`; Codex, 1672 x 941, no money, 161 and 177 s).

- **Giving an item:** the item box is already on the accepted squad screen (`screens/quest-2-assignment.jpg`). A press on it turns the unit list at the right into that merc's items, in the same place; the helmet button goes back. Each card: the good it takes, the item, what it does, and on a red seal the chance to win with it. The item that beats a threat of this quest comes first, "Beats" and the threat's icon. What another merc carries (one rope or map a quest) shows their seat's number; what is short can be bought there (point 1479); a counter with nothing to beat is faded.
- **The Arsenal:** a building sheet without workers. Rows I and II are for everyone, then a row for each class with its three counters and its tier IV item; the material of a class's items stands under its sign, as all of them use the same one. The three counters are unlocked together (D-0982), so they are one dashed plate with one button.
- *Claude's, to be judged:* all of the layout, the seal on each card, "Beats". *In the pictures only:* the odds, the stocks, what is unlocked. The room at tier III is the painter's, after `place-rooms.md`; the rooms are E-0691's.

## Result

**Round 1** (https://claude.ai/artifact/8XtoJai3Ap2Re8HfzQHnzv, slug `3d0034a0-8d02-4e5c-b37a-d076c07ff283`, page `mock/page.html`). A first pair (`give`, `arsenal`) came from plans with an arrow and a percentage in place of the seal and a red stroke through what an item beats: Haiku could read neither, so both were changed. `mock/lay.py` lays the notice's own Thorns icon over a wrong one -> `raw/pics/give-final.png`. Haiku against the plans: words and numbers right, nothing cut off, everybody adult. Known: on the Arsenal the names of the wards and blessings sit close to the Unlock bar. Shown; waiting for the designer.
