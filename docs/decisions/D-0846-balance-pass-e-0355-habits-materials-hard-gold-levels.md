---
id: D-0846
title: "Balance pass E-0355: the auto-player's habits for the Torture Chamber, the masters and the Forge; Materials 20, hard 2.8, gold-level growth 1.15"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0355]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The bench on the full tree (E-0355; r0 and two rounds, 6 x 120, 12 x 60 and 3 x 240 auto games) found the Forge built on 1 of 6 seeds, thralls unhandled in 76 to 100 of 120 weeks, 41% of late gold idle, hard's shown odds above their window and Materials below D-0808's. Habits were fixed before numbers (the balancer plays a competent player).

## Decision

**Habits** (`v5/src/cli/policy.ts`):

1. The Torture Chamber is researched at 80 once a thrall stands, and is not cut for lack of a spare hand.
2. No captive is upgraded past what the master places can handle; a master place is bought once they are full.
3. The Forge is researched once two Prestige buildings stand, and is not cut for lack of a spare hand. The Forger's place ranks 92 (was 72).
4. The forge aims at the Skill an open slot of its Type wants, and goes unaimed when that is too dear.
5. Gold levels are bought on staffed Prestige and need buildings, from idle gold only.
6. The Inn's Wanted notice names Intimidation while too few mercs can be Thrall masters.
7. A nightmare in its last week is sent at 40% shown odds.
8. A playstyle switch for the bench: `--set HABITS.thralls=none|many`.

**Numbers** (`v5/src/engine/params.ts`):

- `P.quest.unknownKinds.material` 15 → 20 (Materials 14-20 → 20-30 per 100 weeks after the Forge; window 25-50).
- `P.quest.enemyBudget.hard` 2.75 → 2.8 (hard's shown odds in weeks 41-80: 67.5% → 56.6% on 6 x 120; window 50-62%).
- `P.base.goldBranch.growth` 1.25 → 1.15 (the gold-level price ran past idle gold by week 180).

## Consequences

- After: the Forge on 6 of 6 seeds (median week 18), 127 relics forged with 57% aimed, thralls unhandled 8-51 weeks of 120, idle gold 22%.
- Left open, in E-0355's Next: the Forger works at level 0 until week 120 (so `P.forge.need` is not yet judged); the thrall company never passes 12 thralls (masters, then cells); seed 3's Prestige research flip; the gap line on the slow seeds; one seed's gold wall at 23% on 3 x 240.
- The manpower numbers are D-0847.
