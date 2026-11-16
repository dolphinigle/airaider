---
id: E-0355
title: Balance bench on the full tree: the Forge, hard and nightmare odds, manpower limits, both playstyles, the late game
date: 2026-11-16
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the Forge, the War Room upgrades, the one-try nightmare, the manpower limits and nine equally common races on main, where do the balance lines stand, is the manpower base of 6 and 0.5 a rung right for both playstyles, and what do the Forge and the late game need?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Since E-0353 the tree gained the Forge as its own building (D-0802, D-0803, D-0807), the War Room's Hard and Nightmare quests upgrades (D-0804) with the nightmare one try (D-0828), Materials weight 15 (D-0808), rooms 4/8/12/15/17 and cells 2/2/4/8/10 with soft caps (D-0809, D-0810), the overall manpower limit `P.prestige.manpower` 6 + 0.5 a rung with a thrall at 0.75 and one Thrall master per four (D-0812 to D-0816, D-0831), and nine equally common races (D-0826, D-0836). The manpower builder's one game: the limit stops a hire in weeks 3 to 5 on every golden seed and 80 of 120 weeks end at the limit. The designer waits on this bench before playtesting.

In priority order: (1) is the manpower opening too tight (nothing to do with the Inn's recruits for weeks), and what base and per-rung make the limit a pacing wall pushed with Prestige; do rooms and cells still bind; (2) do a no-thrall and a mostly-thrall company both work (the auto-player builds the Torture Chamber about week 80 and staffs one master for eight thralls: a habit first); (3) hard and nightmare odds, how often the one-try nightmare is sent and won, the upgrade weeks, whether a competent player waits inside the four weeks; (4) the Forge: need table, relics per 100 weeks, aimed share, Materials 25-50 per 100 weeks after the Forge (D-0808); (5) late gold idle (D-0829: no decay raise, no Vault fault), seed 3's Prestige flip, late tiles; (6) Market tickets seen and bought; (7) races, only if a line moved. What would change our minds: a manpower base that unfreezes the opening but leaves the limit never binding (then the per-rung, not the base, is the lever), or a playstyle that cannot reach the late game at any sensible habit (then a number of D-0816 moves, not a rule).

## Setup

An Opus balancer on `code/balance-2026-11-16d` (worktree `/home/irvan/airaider-balance`), from main 5279d61c3. Every heavy job under the machine's lock, one at a time. AI off.

- **Rounds** (`round.sh <label> b120|b60|b240|all [--set ...]`, copied from E-0353; raw in `raw/`, gitignored; `summarise.mjs` E-0353's): bench 6 x 120, 12 x 60 and 3 x 240, each `--jobs 3`. r0 the tree as it landed; round 1 (h1...) habits and the manpower search on 12 x 60; round 2 (n...) numbers, then the final on all three shapes and both playstyles.
- **Instruments added (`v5/src/cli/bench.ts`):** `--set HABITS.x=v` sets an auto-player habit like a number (the playstyle switch `HABITS.thralls=none|many`); the Manpower table's "first hire blocked" counts a met recruit waiting at the limit (the free-room clause dropped: the auto-player buys no room at the limit, so it never fired), plus a by-band line (share of seed-weeks at the limit, with a hire blocked, with the rooms and not the limit full); the dump carries `mp` (used, limit, full, blocked, thralls, masters).
- `opening.ts`: one seed week by week (mercs, thralls, manpower used / limit, rungs, rooms, the Inn, met recruits waiting, hires and passes).

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
