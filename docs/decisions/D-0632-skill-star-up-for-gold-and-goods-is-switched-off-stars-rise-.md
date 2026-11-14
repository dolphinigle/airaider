---
id: D-0632
title: Skill Star-up for gold and goods is switched off; stars rise only by a very rare endgame item, not built yet
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0468 (designer): players hate replacing units, so starting characters should be able to last to the end game, and growth is hard. D-0474 (Claude's readings) built that as Skill Star-up: once the Library stands, any held skill rises half a star a step, up to 5 stars, for gold and goods (80 gold and 4 WP of goods for the first step, each step ×1.6); the GUI shows a ⬆ "Raise <skill>" button beside each skill, and the auto-player buys star-ups. The designer met the button in the 2026-11-14 playtest, verbatim:

> what is this "raise xxx" button???? / next to the skills?

> YOU CAN RAISE STARS???? ISNT THAT BROKEN?

> it should be via a very very rare item in endgame that we havent implemented isnt it?

## Decision

(designer) **Raising a skill's star for gold and goods is wrong. A star rises only through a very, very rare item in the end game, which is not implemented yet.**

Claude's build, the designer may overrule:

- **Skill Star-up is switched off:** one number, `P.starUp.on` (false). With it off the engine lists no star-up choice, both UIs show no Raise button or line, and the auto-player never buys one. The code stays for the rare item to use later (FT-010 in `docs/future-todo.md`).
- The golden is regenerated (the auto-player bought star-ups in it) and one quick bench against main shows what losing star growth does to win rates, deaths and gold (gold loses a sink); numbers are tuned only if the bench shows a break.
- D-0474's star-up readings are superseded by this where they conflict; D-0468's goal (units can last) stands and is served for now by levels, training and relics.

## Consequences

- Stars are fixed at the roll until the rare item exists: the roll and recruiting matter more.
- No save change: a skill already raised keeps its star.
