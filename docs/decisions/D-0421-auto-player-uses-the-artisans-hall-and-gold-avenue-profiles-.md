---
id: D-0421
title: Auto-player uses the Artisans' Hall and gold-avenue profiles (D-0403, D-0409, E-0068): craftAct plays the desk, avenue weights are policy knobs
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0425            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0100]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Job 6c of the overnight run (E-0068: a new gate needs the auto-player to value it) teaches `src/cli/policy.ts` to use the Artisans' Hall (D-0403, D-0409, D-0419, D-0420) and gives the bench the BT-009 profiles. D-0409 asks that "speccing to one and ignoring the rest and speccing a little into everything" both work, so the bench needs a way to play each. These are tooling and policy choices, not design rulings.

## Decision

1. **The desk.** `craftAct` (policy.ts, base chain after the Contracts Office) identifies unknown Materials, then plays the best craft the shelf can make. `deskPlan` takes every open request the Artisans' BASE skill gates in, asks the engine's own `suggestSet` for its set, and keeps those whose pay is at least `HABITS.craftMargin` (1.3) times what the Materials would sell for, nets at least `craftMinNet`, and is delivered within `craftEtaWeeks` (3) at the Artisans' labour. It makes the one with the most net gold per WP of labour (labour is the Hall's scarce resource) with tab, select, Suggest a set, Craft. With nothing to make it buys the one stall Material (or two for one request) that lets the shelf fill a request at that margin, selling the least valuable unused Material first when the shelf is full. It keeps `craftSpend` times the wage reserve in gold.
2. **Reroll is rare.** Only a bonus ask short by at most `rerollGap` (1 star of the average), and only with an orb already owned when the bonus's 25% is worth `rerollWorth` (0.5) of an orb; the pick without the quality is rerolled. An orb is bought only when the bonus is worth `orbBuyWorth` (4) orbs and gold stands above `orbSpare` weeks of wages (a reroll lands about one time in four).
3. **Staffing.** The Artisan slot ranks `artisanBusy` (84, above the goods makers) while craft work waits (a craft queued, or an open request the shelf can fill at the margin for which someone on the roster has the BASE skill: `workWaiting`), else `artisanSlot` (56). It takes the unit with the best BASE level in an open wing's skill and never a unit with none (the Job's "any craft skill" would draw a Cook who cannot meet any Pieces gate); a further Artisan (a bought slot, at most `maxArtisans`, 3) goes first to a hand with a wing skill the placed ones lack, because a request is gated by the BASE skill of its own type (a lone Crafting Artisan is gated out of two thirds of the Pieces board). Nothing reads the Jobs as they stand (the first attempt did and looped: assign, unassign).
4. **Goals.** Research of the Hall is `hallResearch` (64) once the roster has `hallMercs` hands and a unit holds a Pieces skill; the Market's research is lifted with it (Materials and orbs are bought there). The Goods and Inspirations wings, Fourth request and Larger shelf are goals only after the desk is proven (`wingAfterCrafts` crafts delivered in the last 8 weeks and the queue dry two weeks running) and, for a wing, a unit holds its skills. An Artisan slot is a goal while `wantArtisans` exceeds the slots (two weeks of backlog, or a roster skill the lead Artisan lacks) and all current slots are filled.
5. **Avenue profiles (BT-009).** `HABITS.avenue = { warRoom, office, hall }`; `PROFILES` and `setProfile(name)`: `spread` 0.75 each (the default), `quest` War Room 1.25 only, `requests` Contracts Office 1.25 only, `craft` Hall 1.25 only. A building's upgrade nodes (tier step, special upgrade, effectiveness) score a set amount times its weight and are never wanted at weight 0; the research of the Office and the Hall is 0 at weight 0 and 20 higher at an all-in weight. They are policy knobs, never engine changes. `bench --profile spread|quest|requests|craft` sets one and prints gold in a week by avenue per seed and by 30-week band.

## Consequences

The default auto-player now researches, builds and staffs the Hall (spread), so older bench numbers are not comparable (the Hall changes the rng stream from its first deal). Params stay in `engine/params.ts`; the new habits are `HABITS` in policy.ts. ARCHITECTURE.md (auto-player, bench) and tests in `test/policy-craft.test.ts` follow. Open for the balancer: every habit above, the Hall's pay and labour (see the overnight questions), and the Contracts Office, which the bot still uses rarely (about 6 gold a week).

## Options considered

Staffing by the Job's own skill ("any craft skill", effective level): rejected, it filled the Hall with units that hold no Pieces skill and every request was gated out. A fixed Artisan priority: rejected, it left the Artisan at a Workshop while crafts waited (a WP of craft labour paid about 60 gold against the peg's 10). Buying orbs for every bonus: rejected, expected value is negative at a quarter chance.
