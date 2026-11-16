---
id: D-0848
title: Over the manpower limit costs 6 supported levels a point; how the soft cap is built
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0356]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0839 (designer) made the manpower limit a soft cap; D-0840 (claude) put the penalty on the level Morale (Terror) supports, `P.prestige.manpower.overLevels` levels a point over, with the size the balancer's. D-0843 set a thrall at 0.5, D-0845 six Jobs mercs only, D-0847 the limit 8 + 0.4 a rung. The Opus builder (branch `code/manpower-soft-cap`, merged at 2fd6b1923; suite 909/909, golden re-based) ran E-0356: a company kept one point over against one kept at the limit, seeds 1-6 to week 60, at overLevels 5, 6 and 8.

## Decision

1. **`overLevels` = 6.** At 6 every seed earns less quest gold one over (6% to 41% less) and is worse on at least three of quest gold, gold, work level and rungs. At 5, seed 3 sat over 20 weeks and came out even on quest gold with two more rungs. At 8, four seeds ended with the whole company at work Lv 1. The balancer keeps the final say.
2. **One function, `supported(m)`** (`roster/index.ts`), takes the penalty off; the skill cap, working level, level-up click and auto level-ups, XP bar, quest odds and work all read it. The penalty is stored on each unit (`Merc.over`), refreshed after every command and before Morale is set at End week (as equipped relics are kept). Captives never carry it.
3. While over, the next level's Morale need is shown moved up by the levels lost, everywhere, the Report included.
4. The way back names the Prestige rung that brings the company within; hires say "dismiss a merc", the thrall upgrade "sell a thrall", End week both when there are thralls; with thralls present the line reads "everyone's Morale and Terror". Over the limit the web top bar shows the cost and moves the breakdown to its tooltip; the text header's "FULL" reads "at the limit".
5. Free-recruit and caravan events still treat "at the limit" as a full house. The auto-player never goes over (only the player's own hire or upgrade can), so it has no dismissal habit.

## Consequences

- Known, not fixed: the Morale list opened from the unit-card popup renders behind it; the Pens warning offers "sell a thrall" when mercs caused the overage; max HP drops with the working level while over; with the limit in 0.4 steps, 0.2 over costs 2 levels.
- At week 20 the two players play alike on most seeds: rooms wall the opening, so no `overLevels` reaches it.
- Not checked: phone width, `test/gui` scripts, the bench's Manpower table end to end, the Research tree's limit panel and the Report while over in the browser.
