---
id: E-0733
title: "The Market's All goods tab made readable: two layouts to click"
date: 2026-12-29
status: running
type: lab
question: How does the Market show every good for sale so that each can be read at a glance?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 3699): "we need to redo the "all goodds" section of the market one. its not readable." The old tab (E-0679, point 2762) has up to 113 goods at once on tiles 88 px wide: no names, the numbers over the pictures, and a price on every tile although it is the same for a whole tier.

## Setup

`python3 mock/build.py` lays the tab out anew in E-0679's working Market; `node mock/look.cjs 4-all,a:6 4-all,b:2 ...` (through E-0674 `heavy.sh`) measures and takes pictures; `python3 page.py` makes the page: https://claude.ai/artifact/SrWHwAdjMwgW3uqRLhw387 (slug `d15df68a-098b-421c-b8ff-a08895c227b4`), which also shows E-0732's four screens with carved bars beside the old ones. No drawing, no cost.

- **A, a building at a time:** the sixteen makers in a column (as in v5, point 1340), each with how many of its goods are short; the picked one's goods as big cards: name, "have 2, need 12", the buy button with its price; −, +, +1wk once in the basket.
- **B, a tier at a time:** the tiers as tabs with their one price; all goods of the tier as named cards, up to about 34; a press puts one in the basket.

A third, everything in view with names, does not work: 113 goods leave tiles of 120 x 50 px and most names are cut.

## Result

Nothing cut or over the edge in either, from tier I to all six tiers and in winter. Haiku read five goods right in each; it took "week 12" for a date, so the cards say "need 12", as the tab "Short this week" does.

**Claude's pick: A,** the way v5's Market is walked through already.

## Verdict

Waits for the designer.
