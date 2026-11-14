---
id: D-0628
title: Ending the week asks for confirmation, showing the job distribution and the expected gain and loss
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The End Week button ends the week at once. The Week plan screen (D-0405) already lists every unit by activity (quest, working, teaching, studying, resting, on loan, idle) with warnings, and the Stock screen shows what each good is expected to gain and lose. The designer, playing the 2026-11-14 build, verbatim:

> end of week after pressing should ask confirmation, and it should show the job distributions and expected gain/loss

## Decision

(designer) **Pressing End Week asks for confirmation first, and the confirmation shows the job distribution and the expected gain and loss.**

Claude's build, the designer may overrule:

- **A confirmation popup** on End Week: Confirm (the default, Enter) and Back (Esc). Nothing ends until Confirm.
- **The job distribution:** the Week plan's lanes as faces under each activity, with a count; idle units stand out; this week's warnings (the plan's alert cards) as one compact row.
- **Expected gain and loss:** gold (income less wages and upkeep) and each good that changes this week, as made / used / net with the stock after, a short good in red; read from the engine's existing forecasts (no new rule, no second calculation).
- **Text UI:** the same summary printed when the week is ended, with a confirm step (a second `end`), so both UIs match.
- UI only: the engine's `endWeek` command and the auto-player are unchanged.

## Consequences

- One more click a week; the popup is the last look at idle hands and shortages.
