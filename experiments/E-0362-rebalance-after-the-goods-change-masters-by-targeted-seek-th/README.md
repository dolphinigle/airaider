---
id: E-0362
title: Rebalance after the goods change: masters by targeted seek, the goods re-budget, the whole game's usual pass
date: 2026-11-17
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: After the goods build (D-0871 to D-0904, E-0361) and the Warden (D-0857, D-0902, E-0360), which habits and numbers bring the thralls' masters, salt and the upper Morale tiers, wood, home production and the Prestige ladder back to E-0357's shape, and does the whole game still pass its usual lines on both playstyles?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-11-17, verbatim: "Then next, implement the goods change, then a proper re-budgeting/rebalancing now that we've swapped gods around." and "for the rebudgeting/rebalance, while the main thing that changed were goods economy, it should do it for the game as usual". On the Warden's masters, verbatim: "shouldnt the "no intimidation" thing get solved with inn targeted search?"

E-0361 left: the default auto-player never makes salt (bread, cheese, bath salts, dye, roast out of reach); the thrall company Morale-walled 42% of 120 weeks (17% before); wood out more often (the thralls' ration, D-0903); home WP and rungs down (seed 1 x 60 261 against 350 WP; seed 1 x 120 35 rungs against 40); meat at 4 WP; five goods at the 0.5 work floor; decayed 17-62% of made. E-0360 left thralls with no Thrall master 14-28 weeks in 3 of 4 games, and winning over never firing. Balance for competent players: a failure a sensible human would not hit is a habit to fix in `policy.ts`, not a number to bend (BT-012's player model). What would change our minds: a habit fix that a sensible player would make but that costs the Prestige ladder (then the trade-off is a number's, and we look for it); the upper Morale tiers still unreached with the chain planned (then a price or a frame is wrong).

## Setup

Worktree `/home/irvan/airaider-rebal`, branch `code/rebalance-2026-11-17` from main c3aa8d1d3. Baseline b0 = the same bench on c3aa8d1d3 (detached worktree `/home/irvan/airaider-rebal-base`). AI off. Every bench under the machine's heavy lock, `--jobs 2`.

- `round.sh <label> [k=v,...] [srcdir]`: copies the code to a scratch snapshot first (edits during a round do not leak in), then seeds 1-2 x 60 and seed 1 x 120, default and the thrall company (`HABITS.thralls=many`), via `r.sh`. Raw in `raw/` (gitignored).
- `sum.mjs raw/<label>-<seeds>-<weeks> ...`: one line per game (rungs, Morale-walled, mean Morale, hard's shown odds wk 41-60, gold, deaths, thralls/masters, weeks unhandled, decayed/made, home WP, ration weeks out, quests won).
- Diagnostics (single seed): `masters-trace.ts` (thralls, masters, Intimidation hands, the Inn's notice, met Intimidation recruits and what became of them, captives over the win-over bar), `salt-cands.ts` (the Workshop / Mine / Kitchen candidates), `tiers-sum.ts` (per need and dread, the first week each tier's goods were drawn and the weeks drawn), `staff.ts` (hands by building, Prestige sources). From E-0361: `goods-sum.ts`, `dump-sum.mjs`; from E-0357: `manpower-sum.mjs`.

## Result

(in progress)

## Verdict

## Next
