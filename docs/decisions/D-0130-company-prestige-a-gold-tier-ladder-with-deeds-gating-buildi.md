---
id: D-0130
title: "Company Prestige: a gold tier ladder with deeds, gating building levels and better quests"
status: superseded         # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0134     # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0013]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-10-24: "need one key gold sink that progressively increase. Like a "prestige tier" -- something to dangle for players to chase". E-0013 C found gold piling up late in the campaign. Claude proposed Company Prestige; the designer answered "yea good enough. ok".

## Decision

- **Company Prestige** is one tier ladder for the whole company, bought with gold. Each tier costs about 1.6× the last: Tier II ≈ 5 quest pays, Tier V ≈ 20, Tier X ≈ 150.
- **A tier also needs a deed,** such as beating a boss quest at Lv 5 before buying Tier IV. Gold alone can't skip ahead.
- **The next tier is always shown:** its cost, its deed, and what it unlocks.
- **Each tier unlocks:**
  - building levels (no building goes above the company tier, so prestige gates the other sinks);
  - better quest stars (high-star quests show up more often; this is where "buildings raise star spawn rate" lands);
  - better merchant stock;
  - a title and banner (Sellswords → Free Company → Iron Company → … → Legendary Company).
- **It is v4's long-term goal.** The full game's real goal comes later.

## Consequences

- E-0013's economy rerun prices the tiers, the deeds and what each tier unlocks.
- Per-merc prestige (v3's rooms that cap level, D-0052) stays out of v4. It may return as a second ladder.
