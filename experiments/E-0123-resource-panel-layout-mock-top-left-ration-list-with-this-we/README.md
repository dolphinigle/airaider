---
id: E-0123
title: Resource panel layout mock (top-left ration list with this week's change)
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Where does the always-visible resource panel go so it never covers play and reads at desktop and phone widths?
verdict: Variant A, a left column beside the screen (sticky under the top bar on desktop; above the screen on a phone, its rows flowing as chips); pressing it widens it in place into the per-good list, pushing the screen right, never over it.
decisions: [D-0458]
commit:
---

## Question

The designer asked (stage T2 of the night build, D-0449 to D-0452) for a RimWorld-style resource list at the top left, always visible: the five ration goods and the stock groups, each with its stock and this week's expected change, red when it will run out, expanding in place into the detailed per-good list. The designer's standing rule (2026-11-08): "the alyout should mock first before u implement"; D-0454 delegates mock approval to Claude. Which layout keeps play uncovered and stays readable at the shell's widths?

## Setup

`mock.html` in this folder: the game's top-bar colors and fonts over a stand-in screen, three layouts with sample week-4 numbers:
- A, collapsed: a 230 px column left of the screen, sticky under the top bar: five ration rows (stock, change, weeks left in a red badge when low), then the group totals.
- A, expanded: the same column widened in place to the per-good table (stock, made, used, net, after, made at); the screen moves right.
- B: a one-line strip under the top bar.

Screenshots at 1440 px and 390 px (`npx`-free: the cached Playwright headless shell), kept in the session scratchpad, not committed.

## Result

- A reads as the RimWorld list: one column, numbers right-aligned, the red badge stands out. At 230 px the "Food (vegetables)" style labels wrap to two lines; short labels (Food, Water, Herbs, Linen, Wood, as the designer named them) fit.
- A expanded pushes the screen right (never covers it); at a phone width it stacks above the screen and its "Made at" column wraps: it needs its own horizontal scroll.
- A collapsed at a phone width takes about 230 px of height above every screen; flowing its rows as chips there (B's look) keeps it to two or three lines.
- B is compact but is a second top bar, not a list; the group totals and the per-good list have no natural place to expand into.

## Verdict

Build A: a 250 px left column, sticky under the top bar, short good labels with the need in the tooltip, change and weeks left on each row, red when out or within P.food.lowWeeks; pressing it toggles the per-good table in place (its own horizontal scroll). Under 700 px it sits above the screen and its rows flow as chips. It replaces the goods line in the top bar (its group totals and per-good tooltips move into the panel). Recorded in D-0458 (T2 build readings).
