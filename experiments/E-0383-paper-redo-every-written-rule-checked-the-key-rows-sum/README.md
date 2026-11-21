---
id: E-0383
title: The paper redone with every written balance rule checked; the key rows sum to production
date: 2026-11-22
status: running
type: sim
question: Does the paper (tools/balance) follow every written balance rule, and once each miss is fixed in the formula, do the derived numbers (the T1 item draw at the Lv 3 row first) come back to what the rules give?
verdict:
decisions: [D-1100]
commit:
---

## Question

In the NEW GAME playtest of the loot rework (D-1100) the designer found the T1 item draw at 0.2 WP a merc-week (was 0.45). The cause: since E-0380 (D-1087, 2026-11-20) the key rows leave the squad's WP out of consumption (quests stopped paying goods; the squad's quest WP became gold and nothing turned the gold left past the purchases back into Morale goods), so a row's consumption is short of the company's production by the squad's WP (Lv 3: 6.0 of 10.3 WP), and X1, read at the T1 middle row (Lv 3, the averaging rule, D-1052, D-1053), fell. The designer, verbatim: "THE FUCK? that rule is incorrect? show me the core balancing table? didnt we mention we are balancing on the AVERAGE? i.e., T1 is 1-6, and use level 3 numbers, etc???", "did you miss this? is this not written???", "can you ensure this does not happen again?", "THE AVERAGING RULE IS THERE BUT YOU MISSED IT???", "can your ebalance paper and pen properly, that is a VERY CONCERNING miss. ensure you dont miss anything else."

So: a zero-context audit of the paper against every written rule (balance.md sections 0 and 3, balance-numbers.md "Root targets" and its fixed rows, D-1040 to D-1100), every miss fixed in the formula, re-derived and applied, then a second fresh audit. A miss the audit finds that no written rule settles is listed for the designer, not guessed.

## Setup

- The build: `/home/irvan/airaider-fix` (fix/inline) with D-1100 built (flat gold share, two draws, odds tables, base odds).
- A new `--check` indicator `sum`: every key row's consumption (Morale + Prestige) = manpower x merc WP (fails at Lv 1-21 before the fix).
- Audit 1 (fresh Opus agent, read-only): brief `brief-audit1.md`. Fix pass. Audit 2 (fresh, read-only).

## Result

## Verdict
