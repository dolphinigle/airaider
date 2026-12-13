---
id: E-0515
title: Event list rough draft: all 1,000 events by family, with a composition summary
date: 2026-12-13
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Is a rough 1,000-event list, written family by family to the event rules, about the right scope and feel for the designer?
verdict: Scope too small and gappy; the designer asked to double it (2,000+, families across the stars), framed as concepts with variations (E-0516)
decisions: [D-1261]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer: "draft the huge list of all events first, then add a summary too, e.g., "100 event one per item", "100 custom", etc. draft a rough one first so i can see if its too far or not." A rough list shows whether 500 / 200 / 100 / 100 / 100 is enough and whether the rules (points 1483-1489) hold at this size.

## Setup

BRIEF.md (the four drafting agents' brief, verbatim) and COMPOSITION.md (the per-star families). Four Opus agents wrote `list/p1-p4.jsonl`. `eligible.py` estimates the share of the list a kind of company can ever see. `build.py` builds tab 8 of the events artifact (claude.ai/artifact/EDLhaFJEoCsA2x2Ky4Rm9a); `frame.py` builds tab 9, the framework proposal with one concept a family.

## Result

1,027 events (524 / 203 / 100 / 100 / 100), 61% good, art slice 358 / mid 344 / hot 325. A company can ever see 57-87% of the list (eligible.py). Written star by star, the families had gaps: pairs, mercs and thralls only at 1★, buildings from 2★, quests stopping at 3★, Needs not at 1★, Unknowns only at 4-5★.

## Verdict

Too small for how specific events are (the designer: "i think you want to double the event count, at least, because many are very specific, e.g., only on certain biomes"; point 1498), and families must span the stars (point 1501). The framework on tab 9 followed: the list holds concepts (point 1502) with the fields of point 1503. The full list is E-0516.
