---
id: D-1007
title: Pressure never eases; early it comes from low skill and low WP, later the growing output is funnelled into new goods needs
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

BT-015: the need draws are too small (a 6-merc squad eats 0.2 vegetables a week), so the early game lost its pressure. The designer ordered the next balance pass to focus on it, 2026-11-18, verbatim:

> go ahead and do the quest changes, then balance, with the focus of returning the early game pressure we had before. we want pressure throughout game if possible.

> so the key etenet is this. early game pressure because effectiveness and wp are low (level 1 mercs). over time it eases since mercs become more skillful, effectivness rises, and more goods are produced. but these become funneled into new goods needs, e.g., toggles, etc, so the prsesure hsould ideally never ease.

> if player struggle early game thats good as longa s progress is made still.

> the previous version (prior to the quest changes) had good early game pressure.

> where i always need the extra water etc

> liek building toggles or morale toggles etc.

Claude then read "the previous version" as the build before the quest rework and guessed the quest changes had eased it another way. The designer, verbatim:

> no, the main change was that previously the mercs draw a lot higher needs, instead of this measly 0.2 food per week. previously it was like 1.0 food per week for 5 mercs or something

> balancer needs to adjust things to compensate, e.g., right now each additional skill give 0.3 extra wp. they can adjust this if needed

> the numbers arent the target, the target is scarcity.

Claude offered the measures (stock cover in weeks kept short, shortfalls, forced trade-offs, progress kept); the designer, verbatim:

> the "stock stay short" to clarify is "stock short WHEN nobody is producing".

> progress metric isnt necessarily prestige, can be new upgrades bought, etc. do take care to distinguish the ones meant for late game (eg repeatable gold purchases) and ones for mid games (eg upgrading to next tier buldignf for slight efficiency boost)

## Decision

1. **Early pressure comes from low skill:** Level 1 mercs work at low effectiveness and earn low WP, so the needs bite from the start.
2. **Growth eases it on its own:** mercs grow more skilful, effectiveness rises, more goods are produced.
3. **Struggling early is good, as long as progress is still made.** Progress is not only Prestige: new upgrades bought and the like count. Each purchase is judged against the stage it is meant for: late-game ones (e.g. repeatable gold purchases) and mid-game ones (e.g. a building's next tier for a slight efficiency boost) are kept apart.
4. **The reference feel is the earlier, bigger need draws,** where the player always needed the extra water and the like: the designer recalls about 1.0 food a week for 5 mercs, against today's 0.2 for 6. **That number is a reference, not the target: the target is scarcity.**
6. **The balancer compensates elsewhere** so the economy can carry the bigger draws, for example the WP each additional skill gives (now 0.3), adjusted if needed.
5. **New goods needs absorb the surplus:** the extra output is funnelled into new goods needs (building toggles, Morale toggles and the like), so **the pressure should ideally never ease.**

## Consequences

- The balance pass after the mod build (D-1000 to D-1006) tunes to this: need draws felt in units from week 1 (BT-015), and each tier's new needs and toggles priced so that the growing output stays spoken for.
- The big draws went with D-0936 (E-0368: a Morale point's price fixed at itemWp = c x tier, c = 0.025 WP), not the quest rework; before it the rations drew about 0.15-0.2 a merc-week (D-0452). Restoring them means raising the draws in units, then re-tuning Morale's price, the Morale-walled window and the WP sources (skill WP and the like) so a run still progresses.
- The bench should report pressure across the run, not only at the start. **Scarcity is read as stock cover with production stopped:** the weeks the stock of each need would last if nobody produced it stays short, so the needs must keep workers on them; a player who staffs the needs is not meant to be always running out.
