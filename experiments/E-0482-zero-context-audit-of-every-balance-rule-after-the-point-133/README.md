---
id: E-0482
title: Zero-context audit of every balance rule after the point-1334 re-apply
date: 2026-12-10
status: done              # planned | running | done | abandoned
type: judge               # sim | playtest | lab | judge | research
question: After the point-1334 re-apply, does the paper do what every written balance rule says, and do balance.md's Status lines match the paper?
verdict: The Core Balancing Table is right (every column sums at all 21 levels) and no paper formula breaks a rule; balance.md had 12 rule-text misses and 42 stale Status lines, all verified and fixed; one paper check (R105) could never fire and now does; one paper misread (the Warehouse's tier) is left for the designer because fixing it moves a designer-pinned law by 0.1%; six questions went to section 6 (points 53-58).
decisions: []
commit:
---

## Question

The designer, 2026-12-10: "can you check and verify that the core balancing table is correct", then "do check these and fix if things are wrong, just make sure the fix is correct because you have tendency to fix something that was correct into something wrong". balance.md section 1 step 5 asks for a fresh zero-context audit of the whole rule list after a pass. A miss would show as a rule the paper does not follow or a Status line whose numbers the paper no longer gives.

## Setup

- Repo at 99a297e57 (after point 1334). Brief: `brief.md` (E-0383's audit brief, updated). Two fresh Opus agents, read-only: A took section 3 lines 94-509 (R1-R49, R103-R105, R118-R125) and section 4 (the key table); B took section 3 from R50 and section 6's settled points. Reports: `report-A.md`, `report-B.md`.
- A third fresh agent verified every claimed number itself against the paper (the plain table, `derive()` dumps, `quest()` calls) before editing balance.md text only, and listed where the auditors were wrong or incomplete.
- Claude checked the two code findings (A2 R105, A3 R5) himself.

## Result

- **The key table:** clean. The doc's block is the paper's output; manpower, the shares, production = consumption, Prestige, the surplus sign all sum at every row (A).
- **The paper's formulas:** none breaks a written rule (B: "No paper formula is wrong"; A: the key table and R1-R49 hold).
- **Rule-text misses, fixed in balance.md:** R42's multipliers (still 1.75-2.5x; D-1169's 2.15-3.05x), R1's Reads formula (before the Morale staff), the seeds (gone since point 1293; R79, the tunables list, section 6 point 45), R78's finished first relic (point 1168: tickets), R55's wage (0.33: the first whole gold at Lv 3, not 2), R61's binding box case, R66's scales, R72's anchors (15 / 30%, not 20 / 45%), R93's Bandages (+25 / +12.5%) and R94's damage (101 to 179), R114 / R115 (the paper prices the capped take and Raided −20 since point 1276).
- **Stale Status lines:** 42 across both halves and section 6 (points 2, 7, 21, 23, 35, 41), all re-read from the paper; the verifier corrected four auditor values (R45 Lv 9 18.12; R36's line 374; R124's cause; R56's measure).
- **R105 (code):** the paper overwrote each biome's lowest point with the dips left from the written opening (always 0), so its check could never fire and the winter block printed 0s. Fixed: the zero-stock runs' lows (vegetables 3.85-4.15, water 4.38-5.35, wood 5.83-7.47 WP); no number moves, the check passes.
- **R5 (code):** the paper reads the Warehouse at tier 2 (D-0968) though the engine's is tier 1 since point 311. Reading tier 1 moves the decay share at Lv 1-6 (2.01% → 1.93%) and R124's pinned law values by 0.1% (1.239 → 1.24, 2.664 → 2.665, 5.513 → 5.515), plus the ladder's prices a little. Tried, then reverted: the law is the designer's; section 6 point 55.
- **For the designer (section 6 points 53-58):** 9 of T1's 34 weeks show no progress since point 1310's T1 hold of 2 (point 652's goal); mid-tier Prestige waits have no bound; the Warehouse tier; the raid's purse reading; the Embassy lanes' 1.1 workers; Lv 21's split (steps 30 / gold 40 against the designer's 40 / 30).

## Verdict

The balance is in order as the designer left it: the table and the formulas follow the rules. What drifts is prose: every re-derive since 2026-12-09 left Status lines quoting older numbers, which a reader takes as current. A fresh audit after each apply catches them; the Balance Book now shows the same text, so stale lines are visible to the designer too.

## Next

The designer's answers to section 6 points 53-58.
