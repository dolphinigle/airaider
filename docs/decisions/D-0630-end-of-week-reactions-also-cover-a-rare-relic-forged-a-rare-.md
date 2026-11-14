---
id: D-0630
title: End-of-week reactions also cover a rare relic forged, a rare recruit or unknown, how talented a newcomer is, and a good about to run out
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0629 added six kinds of end-of-week reaction. The designer went on, 2026-11-14, verbatim, in order:

> (7) particiularly rare relic forged (8) particularly rare recruit / unknowns

> (by rare recurit its probably like talented, for captive probably valuable?)

> for xxx joined, should also inform how talented it is

> also add comment for if certain goods is going to run out in a week or two

## Decision

(designer) **Mercs also react to: (7) a particularly rare relic forged; (8) a particularly rare recruit or unknown (a rare recruit reads as talented, a rare captive as valuable); the "X joined" reaction also says how talented the newcomer is; and a good that is going to run out in a week or two.**

Claude's build, the designer may overrule:

- **Rare relic forged** (rank beside a rich quest): a relic forged this week at `P.ai.rareStar` stars or more (4): "saw a <star word> <Type> forged: <its name>"; anyone, the smith first.
- **Rare recruit or unknown** (the existing "find" note, reworded; rank as today, higher at the rare stars): by kind and star in plain words, never "ticket": a potential recruit is "promising" / "talented" / "a rare talent"; a captive "worth a little" / "valuable" / "worth a fortune"; a Material "odd" / "fine" / "rare". Also when one is met at the Inn or bought at the Market, not only from a quest.
- **A newcomer** (the existing note): its line also carries how talented the newcomer is, from its star, in the same words; another merc may speak of the newcomer too when it is a rare talent (then it counts as the rare-recruit note).
- **About to run out** (rank just under a shortage): a good the base uses whose stock, at this week's use and making, lasts two weeks or less: "the <good> will run out in a week or two"; anyone, a worker who uses it first. Read from the engine's existing stock forecast; a good already at nothing is the shortage note instead.
- Flavor only, plain stock lines, the report prompt unchanged (new "reacts to" lines, no new instruction).

## Consequences

- Extends D-0629; nothing in it changes.
