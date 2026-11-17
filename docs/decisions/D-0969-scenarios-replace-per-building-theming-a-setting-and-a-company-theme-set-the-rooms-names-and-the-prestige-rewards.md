---
id: D-0969
title: Scenarios replace per-building theming; a setting and a company theme name the rooms and shape the Prestige rewards (a to-do, FT-017)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The player can theme each building. The AI reads the theme and sets:
- the Job's title and flavor;
- 0 to 2 wanted traits;
- the Style the building's relic slot wants.

Renovation rewrites a theme for a cost (D-0299, D-0303, D-0308; base.md "Theme"). This is built.

The designer, 2026-11-17, verbatim:

> also add a todo (after v5 or at the end of v5): scenarios. retire the "per building themeing", this replaces it. for example, scenario can be that your setting is an abandoned prison and the mercenary theme is military company. so your rooms are themed after the keyword (eg kitchen becomes field kitchen), and since its abadndoned perison, the prestige rewards become mostly captive tickets (prisoners found inside the prison still alive). this is for adding replayability. should allow ai to generate the settings too

## Decision

1. **Per-building theming is retired.** Scenarios replace it.
2. **Scenarios are a to-do, FT-017,** for the end of v5 or after. A scenario is a setting (an abandoned prison, say) plus a company theme (a military company, say). Its purpose is replayability.
3. **The rooms take their names from the scenario's keywords.** For example, the Kitchen becomes a field kitchen.
4. **The setting shapes the Prestige rewards.** In an abandoned prison they are mostly captive tickets, since prisoners are found alive inside.
5. **The AI can generate settings too.**

## Consequences

- [docs/future-todo.md](../future-todo.md) FT-017 holds the to-do.
- Per-building theming is still in the code: the building card's theme menu, Renovation, and the AI's building-theme call. Claude's lean is to remove it in a later build as a small cut. Without the theme, a relic slot's wanted Style is dealt by the engine, as it already is with the AI off. When to remove it is the designer's call: now, or when scenarios are built.
