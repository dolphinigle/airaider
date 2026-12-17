---
id: D-0637
title: No hover-only facts; End week popup shows unmet goods, quest and workplaces; unit faces twice the size
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer's first playtest notes of the 2026-11-15 feedback session, verbatim: "the end week unmet goods should show whats unmet without hovering? in general needing to show when hovering is bad? for the work should show whos on quests and whos on each work place. ALSO this is a general rule but the square photos should be bigger everywhere, the unit icons. theyre too small. probably enlarge the height/width by 2x each?"

The End week popup (D-0628) showed a short-goods warning as icons whose names and amounts sat in a hover tip, and its Quest and Working lanes as rows of small faces with the quest and the workplace in a hover tip.

## Decision

1. **General rule: a fact the player needs is on screen without hovering.** A hover tip may add detail; it is never the only place a needed fact shows. Applied now to the End week popup; other screens follow as the playtest meets them.
2. **The End week popup names what is unmet:** each short good with its name and have / need, in the open.
3. **The End week popup shows who is on the quest (with the quest's name) and who is at each workplace** (the Working lane grouped by building, each with its icon and name).
4. **General rule: unit faces (the square portraits) are bigger everywhere, about twice the width and height.** Claude's reading for the build: the two small sizes double (32 to 64 px, 56 to 112 px); the larger sizes grow as far as each screen holds, never smaller than the small ones.

## Consequences

- UI only: no rule, no save shape, no golden change. `docs/design/ui-gui.md` follows where it names face sizes or the popup.
- Rows and lists that held many small faces get taller; each screen's layout is checked in a browser after the size change.
- The text UI already prints these facts as words (`do end`).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
