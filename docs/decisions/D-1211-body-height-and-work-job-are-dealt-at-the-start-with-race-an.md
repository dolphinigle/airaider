---
id: D-1211
title: Body, height and work job are dealt at the start with race and gender, from the art table's golden distribution per race and gender; the look fields and poses are filled only when the player regenerates the unit's image
status: accepted
date: 2026-12-02
decided-by: designer      # the rulings are the designer's (D-1103 point 858); the height drawn from the table rows of the dealt body is Claude's reading of "same with height", flagged
supersedes: []
amends: [D-1209]
superseded-by:
evidence: [E-0429]
sources: []
---

## Context

D-1209 had the engine deal body and work type with the look, at regenerate time. E-0429's deal weighted the body by the art table's row counts, then leaned it by the merc's body traits (Fat, Skinny, Strong, Weak, Tough, Nimble) with multipliers an agent chose, and took the height from the 10th-90th percentile of the table's heights for that body, shifted by Tall or Short. None of those weights came from a record.

## Decision

The designer, verbatim: "body that engine deals should be from the same golden distribution we had in the table generation. per race." / "per combinatino fo (race, gender)" / "and body is engine dealt at start, together with the race etc" / "same with height" / "same with height, work job" / "look family, clothes, gear, colours, poses are not filled at start, and only filled if player decides to refresh the units image".

- **Dealt at the start, with race and gender (the recruit's deal), and stored:** body, height and work job.
  - **Body:** from the art table's body quota for that race and gender (E-0354 `quotas-v4.json`, the counts the table was generated to; 45 per table).
  - **Height:** from the same table's heights for that race and gender. Claude's reading, flagged: a height of one of the table's rows with the dealt body (all of the race and gender's rows if none has it).
  - **Work job:** the work pose's trade, dealt with the rest.
- **Filled only when the player regenerates the unit's image:** look family, clothes, gear, colours and poses (suggested by the engine, picked or written by the AI, as D-1209). Not at the start.
- The body traits no longer lean the body or height; the agent-chosen trait multipliers are dropped.

## Consequences

- E-0429 `deal.py` deals body and height this way.
- Open for the designer: body traits (Fat, Skinny, Tall, Short) are dealt separately and can now contradict the dealt body or height; and what a new merc shows before its first regenerate.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
