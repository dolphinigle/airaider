---
id: D-0844
title: A Job's who-label is icons, as relics use
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0842]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0842 labels every Job with who can take it; Claude's first brief gave the label as words ("mercs or thralls", "mercs only", "thralls only"). The designer, 2026-11-16, verbatim:

> job indicating who it can take can just use icons like relics

## Decision

In the GUI a Job shows who can take it as icons, in the way a relic's icons are shown: one icon for mercs, one for thralls; a Job shows the icon of each kind it takes. The words stay as the icon's label for the text UI and the tooltip, and where a unit is refused a Job the reason is still said in words.

## Consequences

- This amends D-0842's form only; the three cases and where they show are unchanged.
