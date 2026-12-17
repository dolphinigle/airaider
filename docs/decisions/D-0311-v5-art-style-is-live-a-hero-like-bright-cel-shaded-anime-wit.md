---
id: D-0311
title: v5 art style is Live A Hero-like: bright cel-shaded anime with attractive kemono-friendly characters; captives stay v4-style tickets
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0033]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0033's first sheets used v4's Darkest Dungeon style (D-0199). The designer, 2026-11-01: "(1) artstyle we no longer want darkest dungeon like in v4. we want something like Live a Hero -- somethign that allows hot characters, especially since we have wolfkin (furries) and stuffs. (2) that thing is too much for v5. v5 wants core concept first. the captive thing , i think system of tickets from v4 where ticket can have text is \"good enugh\"." Item (2) answers Claude's question on D-0310: should a quest's family set its captives?

## Decision

- **v5's art style is Live A Hero-like** (designer): bright, cel-shaded, anime mobile-RPG art that allows attractive characters, kemono and furry races included (wolfkin and the like). Darkest Dungeon's grim style is dropped for v5.
- Sprite prompts describe the style in plain words (bright saturated colors, clean lineart, soft cel shading, attractive heroic characters, kemono-friendly) rather than naming the game. The method and the cheap model stay (D-0209, D-0210, E-0033).
- **v4's merc sprites are in the old style**, so v5 regenerates mercs in the new style too, on the same cheap model and when the build needs them. This replaces D-0310's line "Mercs reuse v4's merc sprites as they are" (Claude).
- **Captives stay tickets** (designer): a captive comes from a v4-style ticket that carries text, not from the quest's family. Linking captives to the family is not in v5.

## Consequences

- The v5 sprite set is regenerated, mercs and foes, at about $0.004 a sheet.
- D-0310 stands, except for that merc-sprite line.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
