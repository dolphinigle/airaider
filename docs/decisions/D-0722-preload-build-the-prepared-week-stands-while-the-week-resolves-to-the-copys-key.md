---
id: D-0722
title: Preload build: the prepared week stands while the real week resolves to the copy's key; step 8 draws from the week's own stream
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0721 (part 1) prepares next week on the foresee copy at the End week click and throws it away after a Retreat, "or anything else that makes the real resolved week differ from the copy's". It did not say how that is detected, how the copy's ids stay unique once the real week makes ids of its own (the Reward screen's reveals), or which random stream the adopted week leaves behind.

## Decision

1. **Validity is a key.** Right after the copy resolves the week it records a key: the rng stream, the id counter, the week, gold, stock, Prestige held, each unit's id, level, XP, HP, Morale and injury count, and the Unknowns' ids (`week/prep.ts` prepKey). Right after the real week resolves (settle; with nobody away, the click itself) the same key is taken; a mismatch throws the prepared week away. Any difference in play draws different dice, so a Retreat always breaks it; a late AI answer that moved a fact the week reads (a theme's relic Style) breaks it through gold, stock or Prestige. The Reward screen comes after the check, so its hires, keeps, passes and reveals never throw it away (D-0721's one-week lag).
2. **The prepared ids are reserved:** once the key matches, the real id counter jumps to the copy's counter after its next-week start, so ids the real state makes later (a Material identified on the Reward screen) never collide with the prepared quests, wares, offers and tickets.
3. **Step 8 draws from the week's own stream,** seeded by the seed and the week, both on the copy and when the week is made at the report. The main stream never draws for it, so adopting leaves s.rng as it was (the designer's "the real stream does not draw for adopted parts") without the next week's play reusing the very dice that dealt the board.
4. **Week 1's board is shown from the start,** so its quest calls write text only (D-0721 part 2 applied as written; before, its picks landed while it stood on the board).

## Consequences

- The dice order changes: the WP golden re-based (week 1 identical on all six seeds, the first difference at week 2), a new game needed.
- End week costs one more week resolution on the copy (the quest itself is still played once on a copy).
- A prepared week never names a unit, so nothing in it can point at a unit the Reward screen removed.
