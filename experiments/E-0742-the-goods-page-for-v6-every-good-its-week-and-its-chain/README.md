---
id: E-0742
title: The Goods page for v6: every good, its week and its chain
date: 2026-12-29
status: done           # planned | running | done | abandoned
type: playtest                 # sim | playtest | lab | judge | research
question: "What should the Goods page look like, so that a player sees what is missing this week, and why?"
verdict: "One list of all goods by building, each building with its week, sorted and filtered at the top; the chain belongs in the good's popup. Accepted (point 3809)."
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 3747: v6 has no page of its own for goods. There are the goods bar, the full list by building (point 2504) and a good's popup (point 3663); v5 has a screen "Stock" with what makes and uses each good. What does a page of its own add?

## Setup

- `python3 mock/econ.py`: three example companies (week 3, 40, 90) whose week adds up; recipes and uses are v5's, the amounts made up. A good that lacks one of its parts is made less, so every shortage has a true cause.
- `python3 mock/build.py OUTFOLDER`: the page in 11 files, with E-0731's popup and pictures and the Market's sheet (E-0679).
- `node mock/look.mjs OUTFOLDER` (through the heavy lock): pictures of 13 views, then every layout, sorting and good measured for spills and overlaps, about a minute or two.

## Result

Round 1, waiting for the designer: https://claude.ai/artifact/CpbumEhtNkUQdZ7mR8VxAD (slug `5fb9ff0e-b0b5-452c-9c95-cd26ae4651a2`).

1. **The week:** cards sorted into Out or short, Running out, Growing, Steady, Not used; what is missing stands with the good that is to blame for it. Also by building and by tier.
2. **The chain:** one good, all it is made from at the left, all it goes into at the right, a red line back to what is missing.
3. **The storehouse:** all goods on shelves, more of them drawn the more there are.

All three: a press opens the good's popup, small icons light up what is used for Morale, Terror, toggles, other goods, quests or building, the eye shows the locked goods. *Claude's pick:* 1 as the page with 2 as its second tab.

Measured: no overlap and nothing over its box in any layout at any week, all 198 chains. Two blind looks by Haiku: marks that covered names in a full company became symbols; after that no fault.

Round 2 (point 3798), the same page: one list by building, each building with its week's sum; filters on top (out or short, running out, growing, steady, not used; the tier; what it is used for); the chain at the foot of the popup of every good. The three layouts of round 1 are in git (`git log -- mock/play`). `mock/look.mjs` measures the list under 17 filters, with and without the locked goods, and all 121 popups at the three weeks.

Round 3 (point 3803): a sort button (workplace, tier, name, stock, weekly change), a press on a group's heading closes or opens it, two tiny buttons for all of them; the same two on the fort's goods bar (E-0733 `mock/fort.html`, measured with `node mock/fort.cjs 3:open 4:open`). `mock/look.mjs` now measures every order, with all, none and half of the groups closed.

## Verdict

**Accepted (point 3809): "looks fine. saven and record."** Of three layouts the plainest one won, a filterable list by building; the chain was liked as a picture but moved into the good's popup. `node mock/save.mjs PAGEFOLDER` took the pictures `screens/goods-1..5`. The rules: concept-art.md "The Goods page".
