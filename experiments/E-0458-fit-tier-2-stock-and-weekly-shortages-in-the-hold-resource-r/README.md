---
id: E-0458
title: Fit Tier 2 stock and weekly shortages in the hold resource rail
date: 2026-12-05
status: done
type: playtest
question: Can the player see every projected shortage at Tier 2 within the existing left rail?
verdict: All six named shortages and all 22 distinct rows fit at 1280 × 720.
decisions: [D-1103]
commit: 30314ca35
---

## Question

At Tier 2 the designer had to scroll to work out what needed fixing. Can a shorter rail show each shortage by name while retaining stock, forecast, and the route to Stock?

## Setup

Use a seed 179772 company in planning, week 20, on the base. Build the seven need buildings, Workshop and Work Yard at tier 2 with t2 researched. Stock every good through tier 2 at 18. Set wood, water, linen, herbs, vegetables, meat, fish, planks and hides to 0.2. Assign the first merc to the Workshop's first job. Load this save using Continue, close the week's paper, and measure the resource panel on the hold in Chromium with AI disabled. Compare with the parent build at the same viewport.

## Result

The forecast named vegetables, water, wood, linen, herbs and hides. All six appeared at the top at desktop widths. Pressing a shortage opened Stock with that good highlighted. The hold panel stayed 214 px wide and its content shrank from 907 px to 534 px. At 1366 × 768 and 1280 × 720 all 22 distinct stock rows fit. The old panel showed 18 and 15 of its 28 rows respectively, including duplicate single-good ration rows. At 1024 × 650, 19 of 22 rows fit and all six shortages were visible. At 420 × 800, the seven-ration phone strip remained 48 px tall.

[Before](samples/before.png) · [After](samples/after.png)

## Verdict

Give the player the individual shortage names first. Pair single-good rations in the desktop rail and keep detailed Stock one press away. Grouped rations and goods retain their disclosure controls.
