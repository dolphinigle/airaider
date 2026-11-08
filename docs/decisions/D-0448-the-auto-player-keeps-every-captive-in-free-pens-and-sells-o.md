---
id: D-0448
title: The auto-player keeps every captive in free pens and sells one only to make room for a better one (keepCaptiveStar 2 to 0)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0438]      # item (2) only, the pens sell habit (keepCaptiveStar 2); the rest of D-0438 stands
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0115, E-0116]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

B3 (BT-011, D-0428). The auto-player sold every captive under `HABITS.keepCaptiveStar` (2 stars) that no open Captive buyer wanted, the week it arrived, and upgraded the best of the rest into any free cell. E-0115: the pens ended a week with captives in 0-48 of about 100 weeks after the Yard (0 on 2 seeds), Pit lessons ran on 3 of 8 seeds (519 skill XP), and Captive buyers were filled 49 times. Pens cost nothing (D-0428 item 3: free stock with a cap), and a Captive buyer pays about five times a floor sale (E-0107: 313 against 59 gold), so selling a weak captive at once is a habit a sensible player would not have. This is a player habit (policy.ts), not a game number.

This replaces D-0438 item (2) and nothing else of D-0438. D-0438 rejected this option because the pens would fill with 1★ stock no buyer prices above its floor. E-0116 answers that: with captives kept, open buyers find fills (Captive buyers filled 49 to 109) and the Pit trains the kept stock toward them (Pit lesson XP 519 to 5,247), so floor sales fall from 203 to 36 instead of rising. A full pen still makes room through `captiveReplace`.

## Decision

`HABITS.keepCaptiveStar` 0: the auto-player keeps every captive while a pen is free. With the pens full, the existing `captiveReplace` habit sells the weakest captive no buyer wants for a better one, else sells the Stranger. Upgrading the best worker into a free cell and the Pit's lesson plan are unchanged.

E-0116 (seeds 1-8 x 120, AI off, against E-0115): weeks ending with captives in the pens after the Yard 0-48 to 26-108 of about 100 (7 of 8 seeds most weeks); Pit lesson XP 519 to 5,247, on 8 of 8 seeds; Captive buyers filled 49 to 109; captives sold at the floor 203 to 36; upgraded 98 to 110; gold from captives net of tickets 5.1 to 30.7 a week; the Contracts Office 26.9 to 66 gold a week. Every pass line holds, and the pile line now passes (longest 6 weeks, was 11 and 12 on seeds 7 and 8). Rungs by week 120: median 45 to 43 (seeds 52 47 45 41 46 48 36 40 to 50 48 42 40 43 43 44 46). The ignoring player falls further behind from rung 30 (ratio 1.2 at rungs 30-40, was 1.0-1.2). Deaths 2.5 to 2.6 per 100 weeks.

## Consequences

- The pens hold stock between weeks, so Captive buyers find fills and the Pit teaches (BT-011's "does anyone train captives", D-0428's hollow worry).
- v5/ARCHITECTURE.md's pen-habit line now says "keep while a pen is free". No game rule or number changes.
- Captive buyers become a visible part of the Contracts Office's gold (BT-009).
