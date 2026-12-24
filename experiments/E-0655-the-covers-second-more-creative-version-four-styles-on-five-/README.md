---
id: E-0655
title: The covers' second, more creative version: four styles on five trades
date: 2026-12-25
status: done
type: lab
question: Which style of a more creative cover fits beside the accepted cloaks, for easy and hard trades alike?
verdict: None; the designer finds heavy gear ugly and keeps the cloak with some features (D-1103 point 2318)
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer wants two versions of each cover, one a cloak and one "more creative", such as heavy nondescript armour with a hood, "in the same style so it doesnt clash" (D-1103 point 2316), and wants looks demonstrated first. The picked style becomes a column of the table of all 31 kinds. A style that works for the fighter but turns into a costume for the cook or the negotiator is out.

What earlier rounds of E-0650 taught: own gear was liked but too detailed (pt 2241); nothing cheesy, no hats made of props (pt 2237); legs that vanish at the reveal look odd (pt 2247), so whatever is worn must fly off whole.

## Setup

`compose.py` writes the prompts and `jobs.txt`; `drawall.sh jobs.txt` draws them on the Codex subscription (E-0650's `draw.sh`). Each sheet: the accepted 3-star standing cloak at the left as the ruler, then four styles in one order (*Claude's*): **A** heavy gear with a hood, **B** a long coat and a blank mask, **C** wound in cloth, **D** a mantle of something wondrous. Five trades: Melee, Magic, Cooking, Wolfkin, and Negotiation as the hard one, which has no accepted cloak (its ruler is the plain stranger). `cut.py` cuts them and stands each row in the foyer.

## Result

Five sheets, drawn at once in 87 s, no redraws; every figure as tall as the ruler (measured 0.99 to 1.01). `cut.py` splits two touching figures (Negotiation) and dyes only the hem, since the dye took the blue night-sky mantle for the trim. Page, tab "Looks to choose": https://claude.ai/artifact/JXaFWPTkZqWstqgrZ8rkgG

One Haiku look (man or woman never told, no skin, hair or bare hand anywhere, one drawing style throughout):

| Trade | Its order | Notes |
|---|---|---|
| Melee | A, B, C, D | A plainly a fighter; D reads as a bird costume |
| Magic | D, B, A, C | D plainly magic; C reads as a mummy |
| Cooking | A, B, D, C | A plainly a cook, mitts oversized; D a scarecrow, too busy; C tells no trade |
| Wolfkin | not usable as an order | it took the sample for A, so its letters are one off and C was not described; the hide armour's bone pieces look stuck on, the wooden wolf mask reads as a real muzzle, the twigs look stuck on |
| Negotiation | C, B, A, D | A reads as a modern puffer jacket; D clownish and too busy |

*Claude's recommendation:* A as the rule, since it names the trade best; D for Magic and C for Negotiation, where A is weak. For the table: no puffy panels, smaller mitts, bone pieces built into the armour.

## Verdict

None of the four. The designer: "heavy gear looks aboslutely ugly. i think the first one is still best, cloak with some features." (point 2318). Every cover stays a cloak.
