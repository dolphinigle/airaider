---
id: D-0199
title: "Fight sprites in v4: a few placeholder images in Darkest Dungeon style, generated once and reused"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0043]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: [archive/v3/UI.md §5]
---

## Context

D-0043 (proposed) wanted one AI-painted image per pose, as in Darkest Dungeon; v4-scope left sprites out. The designer, 2026-10-24: "we want fight sprites in v4 but placeholders, so you can just generate a few with the openai token we have. in darkest dungeon artstyle. then just use them everywhere instead of re-generating."

## Decision

- **v4 fights show sprites: a few placeholders in Darkest Dungeon's art style**, generated once with the OpenAI key and **reused everywhere**, never generated per merc or per fight.
- Working (Claude):
  - a small fixed set (about 15–20): merc silhouettes by weapon style and foe silhouettes by role, plus a boss; each unit shows the sprite for its style or role;
  - generated once at build time with OpenAI's image model (an asset step, not a game call; D-0124's text model stays `gpt-6-luna`), committed under `v4/` as assets;
  - the text UI shows the emoji instead (D-0123).

## Consequences

- The GUI gets a Darkest Dungeon look at a fixed, one-time cost. Per-merc portraits stay for the real game.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
