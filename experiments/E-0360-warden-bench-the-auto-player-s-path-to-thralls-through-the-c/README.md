---
id: E-0360
title: Warden bench: the auto-player's path to thralls through the Captives' Yard's Warden
date: 2026-11-16
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the instant 50-gold upgrade gone and the Warden the only way to a thrall (D-0857, D-0859), how many thralls and masters do the default company and the thrall company reach by week 60, at what rungs, against E-0357's h2?
verdict: At the first slope (11.25) the Warden left the default company no thralls by week 60; at D-0902's 6.25 it breaks 4 a game (h2 8 and 4) at 25 and 24 rungs (h2 27 and 24), the thrall company 3-4 at 19-21 rungs (h2 26 and 22); the next wall is Thrall masters (nobody holds Intimidation, 0 masters in 3 of 4 games)
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: code/captive-warden (w0 at e5b2f5801, w1 with the habit change after it)
---

## Question

The Captives' Yard's Warden (D-0857, D-0859) replaced the instant upgrade (a free cell and 50 gold) as the only way to a thrall: a merc locked home for 1 to 10 weeks per captive, its pace set by its Intimidation (break) or Negotiation (win over) against the captive's Resistance (the Forge's need table by star, x1.5 to win over). The auto-player's thrall path changed with it (buy the Interrogation Room once the pens hold captives, staff the Warden place for the order the company wants, seat a captive whose forecast is within `HABITS.wardWeeks` 4, a thrall company 8; never lock a fighter the quest needs; send a thrall back to the pens when over the limit with masters short). Economy check level (a rule change that moves the thrall path): seeds 1-2 x 60, default and `--set HABITS.thralls=many`, against E-0357's h2 (default s1 18/18.8 used/limit, 2 masters / 8 thralls, 3 weeks unhandled, 27 rungs; s2 17/17.6, 1/4, 7, 24; thrall company s1 16/18.4, 3/12, 11, 26; s2 13.5/16.8, 1/7, 38, 22). What would change our minds: rungs at 60 falling more than a couple on either playstyle (the Warden's locked weeks cost the ladder), or thralls collapsing to 0 on every seed (then the auto-player's threshold, or the slope, is the designer's question).

## Setup

Branch `code/captive-warden` (worktree `/home/irvan/airaider-warden`) from main 2221d763a, merged with main cecd442e7 (no engine change in the merge). AI off. `r.sh <label> 2 60 [--set ...]` (E-0357's, `--jobs 2`), raw in `raw/` (gitignored); `manpower-sum.mjs` (E-0357's) reads the dumps for rungs and thralls/masters at 60; the bench's pens line counts captives broken (`cUp`), won over (`cWin`) and sent back (`cBack`). Runs: w0 (default habits), w0many (`HABITS.thralls=many`). Also a text-UI play (seed 7, `auto` to week 71, then a manual Warden, seat, weeks, back to the pens; below).

## Result

Seeds 1-2 x 60. Per game at 60: used/limit manpower, masters/thralls, weeks thralls went unhandled, rungs; captives broken / won over / sent back over both seeds.

| run | seed 1 | seed 2 | broken / won / back |
|---|---|---|---|
| E-0357 h2 default | 18/18.8, 2/8, 3, 27 | 17/17.6, 1/4, 7, 24 | (upgraded instantly for 50 g) |
| E-0357 h2 thrall company | 16/18.4, 3/12, 11, 26 | 13.5/16.8, 1/7, 38, 22 | |
| w0 default (seat at 4 weeks or fewer) | 17/17.6, 0/0, 0, 24 | 17/17.2, 0/0, 0, 23 | 0 / 0 / 0 |
| w0 thrall company (4 weeks) | 10/15.6, 0/0, 0, 19 | 8/16.4, 0/0, 0, 21 | 0 / 0 / 0 |
| w1 default (8 weeks, the Inn seeks the order's skill) | 17/17.6, 0/0, 0, 24 | 17/17.2, 0/0, 0, 23 | 0 / 0 / 0 |
| w1 thrall company (10 weeks) | 11.5/14.4, 1/3, 1, 16 | 10.5/15.6, 0/3, 18, 19 | 6 / 0 / 0 |

- **Why so few:** a single-seed trace (`diag`, seed 1 thrall company, weeks 10-60): the Yard stands by week 20 and its Interrogation Room by week 40, the pens hold 3-4 captives of 2½-3★, and the company's best Intimidation is 1.0 (nobody holds the skill: it is a specific skill, 1½★ or more). A Warden at skill 1 works about 0.9-1.0 against a Resistance of 3.5-4.3: share 0.23-0.29, 9-10 weeks a captive. At the brief's 4 weeks no captive ever qualified (w0). E-0357's thralls came from the 50-gold upgrade, which needed no skill. In the text-UI game (seed 7, week 71) the best hand was Intimidation 0.9 too: Dara Greaves (1½★) took 8 weeks (work 1.0 of 2.2).
- **w1's habit change** (a captive is seated within 8 weeks, 10 in a thrall company; the Inn's Wanted notice names the order's skill while no hand gets under that): the default company still breaks none (its captives sit at 9-10 weeks and it sells 19 of them); the thrall company breaks 3 a seed and pays for it in rungs (16 and 19, against w0's 19 and 21 and h2's 26 and 22): its Warden is a merc held home 10 weeks, and seed 2 had no Thrall master for its 3 thralls (18 weeks unhandled).
- Winning over never fired: it needs a free room under the limit and a captive above the last three recruits' stars, and the default company sits at the limit 34-41 weeks of 60.
- Default-company rungs fall 3 and 1 against h2 (24 and 23 against 27 and 24), with no thralls; its manpower is all mercs (17 at the limit).
- **Text UI, end to end** (seed 7 save, auto to week 71): assigned Leif Dahl as Warden on the Yard's card (`as6b25`); the card listed each pen captive with its forecast and refusals ("Isabel Thorne ★★★½: break too strong for this worker: needs work 1.1"); `bk1444` seated Dara Greaves (about 8 weeks, with the manpower warning); the Roster showed "LOCKED: breaking Dara Greaves, 0 of 8 weeks"; eight End weeks (the auto-player kept the lock) reported "1 of 8 weeks" ... "7 of 8 weeks", then "Leif Dahl broke Dara Greaves: a thrall in a cell (Lv 1, under Terror)"; `pb1444` sent her back to the pens ("a captive again, its skills and traits kept").

- **D-0866, folded in after the bench (the coordinator's request; the brief named E-0358, which the art session took, so it is recorded here):** the Colosseum's Gladiator works at Melee, any thrall may take it, one without Melee works at the unskilled floor. Checked on seed 1 x 60, default and thrall company, with the w1 habits (`colo.ts`, scratch): the Colosseum is never built by week 60 on either (0 and 3 thralls), so its Prestige did not move (0 before and after; the Gladiator's skill reads nothing until the Colosseum stands, so the games are the same). It moves only once a company holds thralls enough to build it.
- **After the bench:** the policy read the Yard's Warden as its worker Job, so the Yard's own upgrades (its Keep items) scored as an unstaffed building's; fixed (`hasWorkerJob`) after w1, before the golden. Not re-benched.
- **GUI** (`test/gui/pens.mjs` on 5199, AI off): the Pens screen's Warden panel, Break with its forecast, the lock (the panel, the captive card's note, the locked buttons' reasons written), and Unlock with its confirm all ran; the script then stopped at its Captive buyer step, which fails on main too (`pens-save.ts` deals no fillable buyer any more; it now warns instead of throwing).
- **WP golden** (re-based on the final tree): the first change is an End week snapshot on every seed: seed 1 week 22, 2 week 27, 3 week 29, 4 week 51, 5 week 39, 6 week 33; none stuck. Seed 6's week 33 is the Interrogation Room bought; the others are the weeks a captive was no longer upgraded for 50 gold (no Yard pick of the new code that week, so the old instant upgrade is what left). Before the staffed fix seeds 2 and 3 first moved earlier (26, 27): the Yard's upgrades scored as unstaffed.

### D-0902: the slope softened to 6.25 (round w2, 2026-11-17)

The designer picked a gentler slope: weeks = 1 + 6.25 x (1 - share), so 100% takes 1 week and 20% takes 6 (was 10); the 20% floor, the Resistance table and winning over's x1.5 stay. The auto-player now seats any captive not refused (`HABITS.wardWeeks` 6, the slope's longest; the separate thrall-company limit is gone). Same shape as w0 / w1: seeds 1-2 x 60, default and `HABITS.thralls=many`, code at the D-0902 commit merged with main.

| run | seed 1 | seed 2 | broken / won / back |
|---|---|---|---|
| E-0357 h2 default | 18/18.8, 2/8, 3, 27 | 17/17.6, 1/4, 7, 24 | (instant upgrade) |
| w1 default (slope 11.25) | 17/17.6, 0/0, 0, 24 | 17/17.2, 0/0, 0, 23 | 0 / 0 / 0 |
| **w2 default (slope 6.25)** | 18/18, 1/4, 6, **25** | 17/17.6, 0/4, 28, **24** | 8 / 0 / 0 |
| E-0357 h2 thrall company | 16/18.4, 3/12, 11, 26 | 13.5/16.8, 1/7, 38, 22 | |
| w1 thrall company (slope 11.25) | 11.5/14.4, 1/3, 1, 16 | 10.5/15.6, 0/3, 18, 19 | 6 / 0 / 0 |
| **w2 thrall company (slope 6.25)** | 11.5/15.6, 0/3, 14, **19** | 10/16.4, 0/4, 27, **21** | 7 / 0 / 0 |

(Per game at 60: used/limit manpower, masters/thralls, weeks thralls went unhandled, rungs.)

- **Thralls by week 60:** default 4 and 4 (w1: 0 and 0; h2: 8 and 4); thrall company 3 and 4 (w1: 3 and 3; h2: 12 and 7).
- **Rungs at 60:** default 25 and 24 (w1: 24 and 23; h2: 27 and 24); thrall company 19 and 21 (w1: 16 and 19; h2: 26 and 22). The default company is back within 2 rungs of h2 and level on seed 2; the thrall company recovers 2-3 rungs on w1 but stays 2-7 under h2.
- **The new wall is the masters:** with thralls arriving, 3 of 4 games hold 3-4 thralls on no Thrall master (handled 0% at week 60; 14-28 weeks unhandled), because nobody holds Intimidation (the Thrall master Job needs the skill; the Warden does not, it works at the floor). E-0357's masters came from the hands the old fee path left free; here the Warden is the one Intimidation-flavoured place and the Inn's Wanted notice brings recruits at 1½★ and level 1. A balancer's item (the master habit, or the seek), not this change's.
- Winning over still never fired (the default company sits at the manpower limit most weeks; a captive must beat the last three recruits' stars).
- **WP golden** re-based: first changes seed 1 week 23 done, 2 week 33 done, 4 week 54 done, 5 week 49 done, 6 week 34 done (a seated captive converting sooner); seed 3 unchanged; none stuck. Full suite before the re-base: only the golden's five seeds failed (914 of 919 passed); the re-based golden passes.

## Verdict

The rule plays as written; the numbers make thralls rare. With no merc holding Intimidation (or Negotiation) early, the Warden's first captives take 8-10 weeks each, so a default player reaches no thralls by week 60 and a thrall company 3, against 4-12 under the old instant upgrade, and the thrall company loses rungs. Kept: w1's habits (8 / 10 weeks, the Inn seeks the order's skill). Not tuned here (the brief: the balancer's): the slope, the floor, the Resistance table and the Interrogation Room's tier.

## Next

For the coordinator to put to the designer (core design): is a first thrall around week 50-60 at 8-10 locked Warden-weeks what D-0857 meant ("at 20% it should take 10 weeks"), or should a skill-1 Warden reach a 2-3★ captive faster (a gentler slope, Resistance by a lower table, or captives' Resistance counting their trained skills)? Then one round against that number.
