---
id: E-0194
title: unmet basic needs give negative Morale bench
date: 2026-11-11
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does an unmet basic need's Morale penalty (D-0546, Food 2, Drink 2, Hygiene 1, Clothing 1) keep the opening, deaths, leaves and rungs of main, and is each penalty felt but carried in under 40% of merc-weeks after week 20?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0546]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-11-11): an unfulfilled basic need "should give negative morale when unfulfilled" (D-0546). Before, only Food had a penalty; a Hygiene or Clothing shortage only meant no Morale from that need. This moves the Morale economy (the gate), so per AGENTS.md it gets a small bench against main. Lines: no Food/Drink leaves, hungry merc-weeks after week 12 near 0, deaths per 100 weeks within 0.5 of main, first rung weeks 2-4 on at least 6 of 8, rungs at week 120 within 10% on at least 5 of 8 (path noise: report, do not tune), the Morale gate share by 30-week band (report; the pressure target is 25-40%), and the merc-weeks carrying each penalty by band. A penalty carried in more than 40% of merc-weeks after week 20 would be crushing: the verdict then names the one number to lower (not changed here).

A quick look before the bench (seed 1 x 30) showed the auto-player leaving Clothing unmet for every merc from week 7 on: its habit bought a Hygiene or Clothing ration only once the need's building stood, "while its shortage costs nothing" (D-0458). With the penalty that premise is gone, so the habit now buys those rations like the others (policy `rationBuyFor`; a sensible player would, balance-for-competent-players). Seeds 1-2 x 40 then carried a penalty only in weeks 1 (Food, the ration before the Mess Hall, as before) and 7 (seed 1, linen out one week).

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
