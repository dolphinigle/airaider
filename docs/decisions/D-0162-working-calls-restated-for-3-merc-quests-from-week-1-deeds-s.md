---
id: D-0162
title: "Working calls restated for 3-merc quests from week 1: deeds, starters, downed mercs, pulled results, skill XP"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0158]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0015]
sources: []
---

## Context

D-0161 (designer) made every quest take at least 3 mercs from week 1 and dropped the tutorial, so D-0158's deeds and squad dealing no longer fit. E-0015 run 3 (10 weeks) also hit three more engine questions. Adjustable in playtest.

## Decision

Everything in D-0158 stands (week order, check threshold, ticket nodes, stress sizes, its small rules) except:
- **Deeds:** II win 2 quests · **III win 5 quests** (unlocks squads of 4, about week 5–6, so the roster has time to grow; run 3's "4 quests" brought squads of 4 at week 4 with a roster of 4) · IV win a 2★ Medium quest · V beat a boss quest at Lv 5 · VI–X beat a boss quest at Lv 6–10, starred from VII. Progress counts from the game's start (D-0160).
- **The board deals squad size at the cap:** 3 from week 1, 4 from Tier III.
- **Starters** are rolled like recruits (1★–2★, free), dealt so that at least two of the three can act from rank 1 or 2.

Added:
- **A downed merc gets up after the fight** at the breather's 15% of max HP, carrying the injury, and stays in the squad.
- **A pulled recruit or material waits** in its building until the end of the next week, then leaves; unpulled tickets keep.
- **Skill XP** follows E-0010's working model (skill level capped at merc level, 2× catch-up below it, level-ups at quest end), so used battle skills sit at about the merc's level; numbers wait for the balance pass.

## Consequences

- D-0158 is superseded. design/base.md, design/quests.md and design/mercs.md cite D-0162 where they cited D-0158.
