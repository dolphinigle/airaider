---
id: E-0655
title: The covers' second, more creative version: four styles on five trades
date: 2026-12-25
status: running
type: lab
question: Which style of a more creative cover fits beside the accepted cloaks, for easy and hard trades alike?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer wants two versions of each cover, one a cloak and one "more creative", such as heavy nondescript armour with a hood, "in the same style so it doesnt clash" (D-1103 point 2316), and wants looks demonstrated first. The picked style becomes a column of the table of all 31 kinds. A style that works for the fighter but turns into a costume for the cook or the negotiator is out.

What earlier rounds of E-0650 taught: own gear was liked but too detailed (pt 2241); nothing cheesy, no hats made of props (pt 2237); legs that vanish at the reveal look odd (pt 2247), so whatever is worn must fly off whole.

## Setup

`compose.py` writes the prompts and `jobs.txt`; `drawall.sh jobs.txt` draws them on the Codex subscription (E-0650's `draw.sh`). Each sheet: the accepted 3-star standing cloak at the left as the ruler, then four styles in one order (*Claude's*): **A** heavy gear with a hood, **B** a long coat and a blank mask, **C** wound in cloth, **D** a mantle of something wondrous. Five trades: Melee, Magic, Cooking, Wolfkin, and Negotiation as the hard one, which has no accepted cloak (its ruler is the plain stranger). `cut.py` cuts them and stands each row in the foyer.

## Result

## Verdict

Open.
