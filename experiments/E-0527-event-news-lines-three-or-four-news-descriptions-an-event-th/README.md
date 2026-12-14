---
id: E-0527
title: Event news lines: three or four news descriptions an event, the AI's dealt description and the offline text
date: 2026-12-14
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one Opus call write three or four distinct, plain news lines for 20 list events at a time, fit to ship as the paper's text and the AI's dealt description?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 1564): the paper showed a take's picture line ("one farmhand knelt...") as the event's text; "event descriptions should be rewritten, and each should have 3-4 possible descriptions and engine deals randomly to the ai". The lines ship as the offline text and the AI's input (samples.md rule 1), so they must read as finished news: what happened and what it means, the cast by slot, no numbers, no picture talk. A pilot that reads as captions, repeats one sentence four times, or breaks the slots would change the brief before the full run.

## Setup

- `news.py` (Opus through the local claude CLI, `MAX_THINKING_TOKENS=0`, system prompt `writer.md`, 20 events a call): `pilot` (20 events, two a family by a seeded shuffle) → `raw/pilot.json`; `all [--jobs 2]` → `raw/b-*.json`; `merge` → `v5/src/engine/data/pools/event-news.json` with the code checks (3-4 lines, 10-45 words, no digits, only the event's slots, no he/she for a named cast).
- Each event is sent as its id, title, good or bad, stars, family, cast slots ({faction}/{other} where its triggers bind them) and its one-line description (`ai`).

## Result

**Pilot (2026-12-14):** 20 events, 80 lines, 0 code-check problems, one call. Samples in `samples/pilot.json`, for example IT-081 "Drunk on a Dare": "Someone bet that {A} would not drink the company's Healing potion. {A} did, felt nothing, and the Inventory lost a potion the squads may badly need." The four lines of an event lead with different parts (the deed, the cause, a detail, the result). Waiting on the designer's read before the full run (2,137 events, about 107 calls).

## Verdict

(after the full run)
