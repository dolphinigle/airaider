---
id: D-0313
title: v5 images: gpt-image-2 at low on its smallest size for character splashes and sprite sheets, with the crisp anime prompt
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0312]            # e.g. [D-0003]
superseded-by: D-0314   # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0033, E-0035]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0312 put v5 character images on `gpt-image-1-mini` at medium (about $0.013 an image). E-0035 then found two things. A crisp anime style line removes the colored-pencil look. And `gpt-image-2` at low on its smallest size (640x1024; mini allows only 1024 and up) draws polished splashes and three-pose sprite sheets for about $0.004, better than mini at high ($0.034–0.05). The designer, 2026-11-01: "ok sounds good, gpt-image-2 low looks excellent. lets use that. save and record."

## Decision

- **Game-generated character images use `gpt-image-2` at `low` on its smallest size** (designer):
  - the merc's splash (its photo) at **640x1024**, about $0.004;
  - battle sprite sheets (three poses: idle, attack, hurt; mercs, and foes per family, D-0310) at **1024x640**, about $0.0046 a sheet;
  - so about $0.009 a merc.
- **Never `medium` or `high` on gpt-image-2 for game images:** its cost climbs steeply (medium about 7x low; high about $0.21 for a 1024 square). The rest of D-0209 stands: price every batch first; only images made once and reused may use pricier settings.
- **Prompts use E-0035's shape** (`experiments/E-0035-*/run.mjs`, `sprite.mjs`): Use, Subject, Style, Background, as short labeled lines. The style line is "modern anime cel-shaded illustration with smooth clean digital coloring. Crisp, sharp, clean lineart with controlled line weight. Flat color blocks with hard-edged cel shadows… Vivid saturated colors", on a flat magenta background keyed out by `split.py`. Sprite sheets ask for small figures with wide margins.
- **The style target** stays the Live A Hero-like look (D-0311). E-0035's run C splash and run E sprite sheet are the new reference samples.

## Consequences

- Images cost about $0.009 a merc; a 100-recruit roster is about $0.90.
- CLAUDE.md's image rule now names gpt-image-2 at low on its smallest size.
- D-0312 is superseded.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
