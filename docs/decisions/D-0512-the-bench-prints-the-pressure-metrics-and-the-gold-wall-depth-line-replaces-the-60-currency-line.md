---
id: D-0512
title: The bench prints the pressure metrics, and the gold wall depth line replaces the 60% currency line
status: accepted
date: 2026-11-10
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0160, E-0166]
sources: []
---

## Context

The pressure design (docs/design/pressure-design-2026-11-10.md; Fable's full text §C and §D item 2) needs numbers that say whether the player is ever uncomfortable, and the bench printed none of them. The old in-step currency line ("no single currency is the wall in more than 60% of blocked weeks", balance.md §2) failed on gold for the held-out seeds (E-0160: seed 103 at 67%, walls about 1 week of income deep). That line punishes the thing the designer wants: gold that the player wants (BT-005). A shallow gold wall is a want, not a stall. The bench tooling is Claude's call; the pressure design lists this item as one of Claude's calls.

## Decision

Bench tooling only (v5/src/cli/bench.ts); the game is unchanged.

1. **Replace the 60% currency line** in balance.md §2 and in the bench's pass lines with the **gold wall line**, on every seed: (a) in the weeks whose goal is short of gold, the gold shortfall alone in weeks of net income (the goal gap's gold part: shortfall over the gold reserve ÷ the last 4 weeks' gold income net of wages) is over 3 weeks in at most 20% of those weeks; (b) the goal is short of gold in over 60% of weeks 13-120. The denominator of (a) is the gold-walled weeks, not every blocked week: the line is about how deep a gold wall is when there is one. A week with no net income has an infinite depth and counts as deep.
2. **Print the pressure metrics** in a new Pressure section: per seed, the gold walls' count, median depth and deep share, and the gold-wanted share; by 30-week band over all seeds, the share of mercs at the Morale gate (a merc under the top level whose level equals the level its Morale supports, so its next level waits on Morale), the quests taken, their win % and their hard share; idle gold after week 120 (a week ending over 2,000 gold while the goal is not short of gold, the pressure design's sim A definition).
3. The other currency shares stay printed per seed ("walls (of N blocked wk) Prestige / gold / goods") as information, not as a line.

## Consequences

- E-0166 is the baseline on tuning seeds 1-8 x 120. No tuning in this stage.
- The Morale gate, quest band and idle-gold numbers are targets from the pressure design (25-40% at the gate from week 31; idle under 5%), printed but not pass lines until a tuning stage holds them.
- No auto-played week changes: the WP golden is untouched.
