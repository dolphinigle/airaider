---
id: E-0365
title: Whole-game balance pass on the spine: own-budget items (D-0927), value frame, home goods, hard 3.0, win-over, late gold
date: 2026-11-17
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With each item drawing its own tier's X (D-0927), every recipe worth its good (D-0915), home goods the norm (D-0916), a harder hard (D-0917) and winning over at the limit (D-0919), and the guide's off-budget places worked on, does the whole game play well enough on both companies for the designer to playtest?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-11-17, verbatim (via the coordinator): "then you have the leash for balancing so i can playtest agn after its sufficiently balanced." This is the whole-game pass by `docs/design/balance.md` section 3, ending at its done-test ("everything feels playable"). Work items in order: D-0927 (each item its own X; X re-derived on paper), D-0915 (the value-frame patch), D-0916 (home share of the upper Morale goods), D-0917 (hard at 3.0), D-0919 (the win-over patch), the guide's other off-budget places (late quest pay and idle gold, gold levels and boosts, Effectiveness by building, the thrall company's late masters, late linen), then the rest as a normal pass.

The coordinator's working calls on the guide's recommendations: gold gets its own ledger, prices hang off a building's tier, the 2★ reading of the spine's skill stays (skill XP and star caps untouched), tier 4 is the balancer's to judge, and the bench prints two spine reads (a production hand's work against the spine at the mean level, the Effectiveness its workers stand in).

What would change our minds: a step that costs the ladder (rungs at 120 down by more than the seeds' noise of 3-5 on 6 seeds), breaks a pass line, or leaves either company behind is rejected, whatever line it buys.

## Setup

Worktree `/home/irvan/airaider-bal3`, branch `code/balance-2026-11-17b` from main 31817ee21. AI off, no OpenAI key. Every bench runs on a frozen copy (`snap.sh`) under the heavy lock, `--jobs 3`.

- `paper-x.ts`: X per tier on paper (D-0927): a merc's basket with every need to tier T on, points, the step cost of a Morale point, the share of the anchor level's spine, upkeep by level, a thrall's dreads; the split basket's numbers beside it. `cd v5 && npx tsx ../experiments/E-0365-*/paper-x.ts [x1,x2,x3,x4[,dreadDraw]]`.
- `r.sh` (one run), `six.sh` (6 x 120, both companies), `confirm.sh` (6 x 120 and 1 x 240, both companies), `snap.sh` (the frozen copy, from a commit or the worktree).
- Baseline: `confirm.sh main 31817ee21`.

## Result

### 1. D-0927 on paper: X per tier

