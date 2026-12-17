---
id: D-0578
title: Natural weapons is dealt to every race; for non-beastfolk it is a mid-fight transformation
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0577]            # e.g. [D-0003]
superseded-by: D-0580  # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0577 (claude, the same day) limited the Natural weapons fight style to wolfkin, catfolk and dragonkin after the designer asked whether it was dealt to everyone. Told so, the designer answered (2026-11-13, verbatim):

> eh i think its fine. for non beastfolk it can be things like mid-fight transformation. see abomination from darkest dungon

## Decision

**Natural weapons is dealt to every race, as the combat overhaul first built it.** D-0577's race limit is withdrawn before it was merged. For a human, an elf or an orc the style reads as a mid-fight transformation (the reference: the Abomination in Darkest Dungeon, a man who shifts into a beast to fight); for the beast races it is their own claws, fangs and tail.

Style is flavour only (D-0556 item 13c): no rule changes. The fight call's prompt is left as it is; the AI names the weapon from the style and the merc.

## Consequences

- No style has a race row; the style deal does not read the race.
- Unit art: a non-beastfolk merc whose style is Natural weapons is drawn as a transformation (for the unit art session's specs). Unarmed and Natural weapons stay two styles.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
