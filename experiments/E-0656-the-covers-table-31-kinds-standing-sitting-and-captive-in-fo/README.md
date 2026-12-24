---
id: E-0656
title: The covers' table: 31 kinds, standing, sitting and captive, in four star versions
date: 2026-12-25
status: running
type: lab
question: Do 31 kinds of cloak, planned side by side, all differ, name their trade and stay believable?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The set of covers (concept-art.md section 5, "Opening an unknown") needs a table before pictures (D-1103 points 2228, 2266, 2316, 2318): 21 skills, 9 races and a plain one, each with a standing cloak, another sitting cloak, four star versions, a cage and a bond. If kinds look alike in words, or read as costumes, they are rewritten before anything is drawn.

## Setup

- `table.py`: the source and the checks (repeats of things, seats, hints, cages and bonds; colours, the first two of each cloak, mean distance under 13; words to avoid). Writes `table.json`. Written by the session (Opus) in one pass, all kinds side by side; `drawn` marks what E-0650 has as accepted pictures, whose texts describe them.
- A fresh Opus reader compares all 31 against the rules.
- Page (tab "The table"): https://claude.ai/artifact/JXaFWPTkZqWstqgrZ8rkgG, built by `build.py` from E-0655's `page.html`.

## Result

Running.

## Verdict

Open.
