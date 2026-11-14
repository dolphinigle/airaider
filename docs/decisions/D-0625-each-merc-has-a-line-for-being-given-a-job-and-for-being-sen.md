---
id: D-0625
title: Each merc has a line for being given a job and for being sent on a quest, written when it is generated
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0218]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The recruit call writes three spoken lines per merc when it is generated: the greeting, the card line and one remark. The designer, playing the 2026-11-14 build, verbatim:

> (2) each merc should have a dialogue for when: - assigned to a job. - assigned to a quest. and what other scenarios? pls suggest here to me. these should be generated when the merc is generated at start

Claude suggested four more (hired, leveled up, hurt, unhappy). The designer, verbatim:

> hired: no. its onlys een once then never seen again, not worth it. same with leveled up, thats just an end of week comment that ai generated. same with hurt. same with unhappy.

## Decision

(designer) **Each merc has a line for when it is assigned to a job and a line for when it is assigned to a quest, generated when the merc is generated. No hired line (seen once, not worth it); no level-up, hurt or unhappy lines (those are the end-of-week comments the AI already writes).**

The rule behind the cut, as Claude reads it: a pre-written line is worth it only for something the player does to that merc again and again, and only where no AI comment already covers it.

Claude's build, the designer may overrule:

- **The recruit call writes them** (mercs only, never captives or thralls), in the plain register of D-0620 / D-0621, three to seven words each: TWO for a job and TWO for a quest, so a line heard every week does not wear out; the game shows one by hash of the week. One short instruction line in the prompt (the simple-prompt rule): the lines are not about any one job or quest, since they are reused.
- **Shown** as the merc's speech bubble at the moment of the assignment (the Jobs screen when it is put in a slot; the squad picker when it is added to a quest), and as an event line in the text UI (`Name: "..."`). Looks and flavor only: no rule reads them.
- **AI off (and until the reply lands):** a small stock table by the merc's first personality trait, plain lines.
- Starters get them from their reveal call like the other lines.

## Consequences

- The recruit prompt grows by one instruction line and four short outputs; its word count is reported with the build.
- New game needed for mercs to have the lines (older mercs fall back to the stock lines).
