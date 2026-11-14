---
id: D-0593
title: Reward popups for special thresholds: a Prestige rung reached and level-ups
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

When Prestige reaches a ladder rung, the week's report prints one line with a gift icon ("Prestige 20 reached: ..."). A merc that levels up at the week's end (D-0544) glows in the report's XP strip with a small "Lv 4 → 5" chip. Neither stops the player. The designer, 2026-11-14, playtest feedback, verbatim:

> the prestige reward should be a "popup" i think. in general for special thresholds like that, including level ups, should be a popup.

> so more "rewardin".

## Decision

(designer) **A Prestige rung's reward is a popup. In general a special threshold, level-ups included, is a popup, so it feels rewarding.**

The details are Claude's (UI build); the designer may overrule any of them:

- **When:** as the end-of-week screen opens, before the report is read: first one popup a Prestige rung reached this week, then one popup for the week's level-ups. Each shows once (a reload does not replay it) and closes on its button, a click outside or Escape.
- **Prestige rung popup:** "Prestige N reached", the reward large (its picture or icon, its name, what it is), a short burst behind it, and the next rung under it ("next: ◆ M: ..."). A big prize rung is louder than a small one.
- **Level-up popup:** "Level up!", one card a merc that levelled this week (several mercs share ONE popup, never a chain of popups): the merc's art in the celebrate pose, "Lv 4 → 5", and what the level gave (the numbers the engine already has for the level-up preview: HP and the rest).
- **What counts as a special threshold now:** a Prestige rung and a merc's (or thrall's) level-up. A skill level-up stays a chip on the report (it happens most weeks). Others can join later with the same popup.
- The report keeps its lines and chips under the popups, and the text UI keeps its lines (it prints them at the top of the report already).

## Consequences

- One or two extra clicks on the weeks something was earned; none on a plain week.
- UI-only apart from any stored display field the popup needs: typecheck and the affected tests, no golden, no bench.
