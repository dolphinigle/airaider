---
id: D-0914
title: E-0362 rebalance: masters planned from the first captive under the Warden; the new goods table is on budget unchanged; numbers kept
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0362]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-11-17, verbatim:

> then a proper re-budgeting/rebalancing now that we've swapped gods around.

> for the rebudgeting/rebalance, while the main thing that changed were goods economy, it should do it for the game as usual

> shouldnt the "no intimidation" thing get solved with inn targeted search?

> it didnt do any paper balancing for the new goods?

E-0362 was an Opus balancer's run. It did a paper budget of the new goods table, then auto-player and engine changes, then confirmation runs: 6 seeds x 120 and seed 1 x 240, default and thrall company.

## Decision

1. **The paper budget passes with the goods data unchanged.**
   - Every need item, dread item and toggle draws its tier's WP (D-0791), the new rows included.
   - The 0.5 work floor is where 46 of 75 goods sit; a tier-3 good made from a tier-3 and a tier-2 input always passes its frame. `P.base.minUnitWork` 0.5 and the 1 / 2 / 4 / 8 frame stay.
   - Meat at 4 WP is D-0893's tier-3 frame; the "about 2" came from the withdrawn D-0892.
   - Salt, mushrooms, clay and parchment sit on their frames, and their yield nodes cost as their tier's peers.
2. **Masters are planned from the first captive under the Warden** (`HABITS.mastersAhead`, `innForMasters`). Once the Captive Quarters, the Warden's place and a captive exist, the Inn's Wanted notice names Intimidation and the hire is kept, not dismissed as the weakest. Each needed master is kept, and a room is bought for one. The Inn is researched while masters are short, and the Torture Chamber once a break is seated.
3. **"Finish what it started" counts only research that isn't dimmed** (`HABITS.buildableOnly`). Prestige-dimmed research had blocked the Torture Chamber.
4. **The auto-player's ration plan counts the thralls' five basics** (`HABITS.thrallRation`, D-0903).
5. **An unstaffed tile reads "No hands"** (`tiles.ts`), not "Needs : nobody here has it".
6. **Kept:** hard's enemy budget 2.8 (2.85 moved the shown odds within noise) and `P.forge.need` (73% of forges meet their need in weeks 61-120).
7. **Rejected:**
   - a chain-planning habit (wanting a good's recipe inputs): rungs 21 / 31 against 21 / 33, one game stalled at week 60;
   - scoring need-tier steps by whether their items can be served.

## Consequences

- **Medians against main** (6 x 120):
  - Default company:
    - rungs at 60 / 120: 22 / 34 → 21 / 33;
    - weeks Morale-walled: 18% → 16%;
    - weeks with thralls unhandled (sum of 6 games): 45 → 17;
    - mean Morale at 120: 30.2 → 36.3.
  - Thrall company:
    - rungs: 19 / 29 → 16 / 28;
    - weeks Morale-walled: 30% → 30%;
    - weeks unhandled: 280 → 249.
  - Hard's shown odds, weeks 41-80: 66.2% (default) and 69.4% (thrall company).
- **Seed 1 x 240:** default rungs 52 → 57.
- Every Morale tier is reached (tier 4 from week 75-110). Seed 1 makes salt and serves Food tier 3 from week 70; on main it never made salt.
- **Put to the designer:**
  - the meal's meat recipes cost 7.5 WP against a 5.5 meal;
  - the salt-chain goods are bought at the Market by the default player;
  - hard's odds sit above the 50-62% window;
  - the Discipline's tier-1 row is all wood (0.3 a week);
  - winning over is rare at the manpower limit.
- **Still off:**
  - the thrall company holds 8-10 thralls on one master after week 90;
  - gold sits idle after week 120;
  - linen runs out late in thrall-heavy games.
