---
id: E-0121
title: B3 cheaper entry to the pens: Captive Quarters and the Captives' Yard build at tier 1 (BT-011 early rungs)
date: 2026-11-08
status: abandoned           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: "With Captive Quarters and the Captives' Yard built at node tier 1 (2 WP + 25 gold each, cells from 10 gold; was tier 2: 3 WP + 120 gold, cells from 40), does the normal player stop trailing the ignoring player on rungs 5-25?"
verdict: "stopped when D-0449..D-0453 changed the baseline"
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 58d23e64 + D-0448 (working tree)
---

## Question

After E-0116 to E-0120 the ignoring player still pays rungs 5-20 about 20% sooner (rung 10: week 18 against 23). Not the Smithy pull (E-0117), not recruit dilution (E-0120). What is left early is the pens chain itself: Captive Quarters (weeks 7-15) and the Yard (weeks 8-28) each cost 3 WP of wood and 120 gold at `P.base.buildTier` 2, and the cells' copies price from the tier-2 row (1 WP + 40 gold), in weeks when income is 60-200 gold a week; thralls come only later (0-6 at week 20, 1-10 at week 30). The number test: both at buildTier 1 (balance.md lists 'captive buildings ... 2'; the Training Pit, Torture Chamber, Colosseum stay 2). It touches only the normal player (the ignoring player never builds them). Kept if the ignore/normal ratio at rungs 5-25 rises by 0.05 or more on the median against E-0116 with rungs by week 120 not lower, and every pass line holds. Dropped otherwise. Findings touched: E-0108 (ignore sooner early), E-0039 (hands, not goods, walled cells).

## Setup

From v5/, AI off, working tree with D-0448: `npx tsx ../E-0115-…/b3-bench.ts --seeds 8 --weeks 120 --set 'base.buildTier={"Smithy":3,"Icehouse":4,"Shrine":4,"Ritual Site":4,"Pyre":4,"Laboratory":4,"Captive Quarters":1,"Captives' Yard":1,"Torture Chamber":2,"Training Ground":2,"Training Pit":2,"Colosseum":2,"Contracts Office":2}'` (seeds 1-8), control E-0116.

## Result

None: the balance workflow was stopped before the bench finished (raw/ holds only the header line).

## Verdict

Abandoned: stopped when D-0449..D-0453 changed the baseline (the opening, the economy, the Research UI). No conclusion; the pens' build tier stays 2.

## Next

Re-ask on the new baseline if BT-011's early gap remains after D-0449..D-0453.
