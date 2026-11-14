---
id: D-0627
title: The AI picks each end-of-week speaker's expression
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Every unit's art has four faces (neutral, happy, serious, shocked; D-0565). The end-of-week report shows two to four mercs each saying one line the AI wrote (D-0320, D-0600), beside their face. The designer, playing the 2026-11-14 build, verbatim:

> for the dialogues, do ask the ai which expression it want to use. so not all use the base expression. (end of wek dialogue)

## Decision

(designer) **For the end-of-week dialogue, the AI is asked which expression each line uses, so not every speaker shows the base face.**

Claude's build, the designer may overrule:

- The report call returns, for each speaker, the line and a `face`: one of neutral, happy, serious, shocked. One short clause in the prompt (the simple-prompt rule): the face that fits the line.
- The report bubble shows that face. A missing or unknown value shows the face the game picks today for that kind of note (the fallback, and the AI-off behaviour).
- Looks only: no rule reads it. The same field can be added to the quest bubbles later if the designer wants it there too.

## Consequences

- The report reply's shape changes from one string a speaker to a line and a face; the check accepts the old string form as a line with the fallback face.
