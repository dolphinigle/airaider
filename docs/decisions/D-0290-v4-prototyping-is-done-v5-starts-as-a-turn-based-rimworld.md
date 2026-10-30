---
id: D-0290
title: v4 prototyping is done; v5 starts as a turn-based RimWorld
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-30
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer (2026-10-30): "we are going to mark v4 prototyping done, and now aim for v5. Key component in v5 design is designing the non-cobmat part of the game. The combat, we will try the autobattler version. [...] the vision i have right now is Turn based Rimworld with bits of Songs of Syx balancing principles and autobattler (like loop hero maybe) combat and skill checks."

v4 (D-0198 → D-0202) built a playable game. Its lesson: the core loop failed, not the combat: one all-round squad of 4 cleared everything (findings.md; D-0289).

## Decision

**v4 prototyping is done.** The code stays playable in `v4/` and is frozen at tag `v4-final`.

**v5 is the next prototype: a turn-based RimWorld**, with:
- **Song of Syx balancing principles** for the economy: home jobs maintain and build, and quests bring what home can't (D-0289).
- **Autobattler combat** (Loop Hero-like) **and skill checks** inside quests (D-0289).
- **The key design work is the non-combat part**: the base, jobs, the week, the economy. Combat tries the autobattler and gets checked early (D-0289's design order).

**How v4 carries into v5** (the way D-0002 handled v1–v3, but nearer):
- v4's design pages move to `docs/archive/v4/design/`, frozen. `docs/design/` restarts for v5.
- v4's accepted design decisions are history, not v5 law. A v4 idea enters v5 through a v5 decision that cites it, as D-0289 does for traits, skills and stars.
- Process and tooling rules stay in force: records (D-0001, D-0003, D-0005), one engine with a text UI (D-0201), the AI model (D-0124), cheap images (D-0209), cheap-model prompts (D-0278). The pillars "mechanics carry the fun" (D-0004) and "dark world, light voice" (D-0006) stay until ruled otherwise.
- findings.md stays whole: v4's lessons are what v5 checks every idea against.
- v4's open questions and its still-proposed records (D-0286, D-0287, D-0288) close with v4 unless a v5 decision brings them back.

## Consequences

- vision.md, NOW.md, CLAUDE.md and the root README are rewritten for v5. The grand plan stays the road to Early Access, now through v5.
- Early ideas met before: D-0026 (v4's first week) already tried "autobattles and pure coin-flip skill checks" and was superseded, so v5 should say early what makes its autobattle different (squads per quest, D-0289).
