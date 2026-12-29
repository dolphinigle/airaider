---
id: E-0733
title: "The Market's All goods tab made readable: two layouts to click"
date: 2026-12-29
status: done
type: lab
question: How does the Market show every good for sale so that each can be read at a glance?
verdict: "Divided by tier, the price once at the head, one card a good with its name and 2/12 and v5's marks for out and short; the fort's goods bar has the same marks. Accepted."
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

**Round 2 (point 3703): divided by tier it is, "have x need y" is too wordy, the "+16" beside the gold goes, "Short this week" is not good either.** One card for a good on both tabs: picture, name, "2/12" with the 2 in red when short, the bare number when nothing uses it. "Short this week" has a block a tier with that tier's switch at its head (moved off the crowded top row), and a button with the gold alone; "Add all" stands on that tab only. A press on a card under "All goods" puts the good in the basket. Long names are set smaller, never cut. Measured: 31, 60 and 75 short at once, six tiers, winter, closed, a full basket: nothing cut or overlapping. Haiku read "2/12" as have and need on every screen, unasked. Layout A is out of the mock (in git, first commit).

**Round 3 (point 3706): "should indicate the shortage and run out goods, see v5".** v5's three marks on every card of both tabs, on its upper left edge: OUT (red), SHORT (amber), the weeks left with an hourglass when under three. "Running short" (v5's name) lists all three, out first; "Add all" still buys only what this week lacks. A tier's tab counts its goods out (red) and short (amber). Past about 60 cards the words become symbols.

**The fort's goods bar** (`mock/fort.html`, `node mock/fort.cjs 3 4 3:6 4:6`; the fort behind it is the accepted picture, its painted bar blurred away): a row a building with its stock and the week's change; a closed building still shows its goods that are out (red, crossed circle) or short (yellow triangle); a press opens it in its place, a hover says the name and the numbers. *Claude's:* in the late game (31 at once) those goods shrink to pictures with their mark, and a press opens the building's goods beside the bar, so it never scrolls. Measured: nothing cut, 868 of 1,080 px used in week 14, 1,012 late. Haiku read every number and mark right on both.

**Round 4 (point 3708).** Late game: the goods in trouble stand on the bar without a box, only their mark; all goods on the bar are the finished icons with the thin paper rim (E-0670 `ID-r.webp`), as dark ones sank into it. The tier buttons carry the same marks as the goods with their number (crossed circle, triangle). The tiers' switches are back in the top row, so the cards under "Running short" have the whole width. The bar's near-black ground is the demo's only: in the game it is the accepted see-through shade over the fort. Measured again: nothing cut on ten views.

## Verdict

**Accepted (point 3711): "yup all good".** `node mock/save.cjs` took the pictures: `screens/market-1..8`, `fort-7-goods-bar`, `fort-8-goods-bar-late`. The rules: concept-art.md "The Market" and "The fort screen". A good's card says its state with a number and a mark, never a sentence; what is the same for a whole group (the price) is said once at its head.
