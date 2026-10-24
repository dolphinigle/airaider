---
id: D-0116
title: Foe stars and mods are paid from the threat budget; elites are opt-in
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24          # the day it got its current status
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0206          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0012]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-10-23: "enemies have stars" and "higher-star enemies get mods, like Path of Exile monster mods". E-0012 priced stars and mods in the combat sim (`exp/x4`, `x4-verify`, `round2-brief.md`). A star that adds strength on top of the budget works like a hidden level increase: about −6 quest points per +1 threat.

## Decision

**Stars get stranger, not bigger:**

| star | HP | damage | mods | measured threat |
|---|---|---|---|---|
| 1★ | ×1 | ×1 | 0 | 1 |
| 2★ | ×1.1 | ×1.15 | 0 | 1.27 |
| 3★ | ×1.15 | ×1.15 | 1 | 1.55 |
| 4★ | ×1.25 | ×1.15 | 2 | 2.0 |
| 5★ | ×1.3 | ×1.15 | 3 | 2.4 |

- **A star is paid from the pack's threat budget.** A starred foe means fewer or weaker foes beside it, so stars change how a fight plays, not how hard it is.
- **Stars on top of the budget appear only as an opt-in elite fight:** shown in advance, skippable, and paying more (about +30% reward per +1 threat).
- **Reward follows the measured threat**, never the star count.
- **The mod list and its threat prices:**
  - Brutal 1.3
  - Hasted 1.25, Commander 1.25, Bulwark 1.25
  - Enraged 1.2, Charging 1.2
  - Mender 1.15, Warded 1.15, Armored 1.15
  - Regenerating 1.15, in level units
  - Vampiric 1.15, never on a big body
  - Riposting 1.3 (strikes back at 25%), never on a big body
  - Volatile 1.4 (half a hit on death)
  - Steadfast 1.05
  - Dreadful, Treasure
  - Relentless: bosses only.
- **Mod rules:**
  - at most 1 damage mod per foe;
  - a big body gets at most 1 sustain or defense mod;
  - a mod's effect is sized on the 1★ body and the level, never on the star;
  - all damage multipliers on one foe share a +60% cap;
  - mods are dealt blind, never chosen to counter the squad;
  - a mod never cancels the weakness of its foe's family;
  - Fodder gets no stars or mods;
  - mods are priced by their worst case, not only by their average.
- **Cut:** Executioner and Splitting.

## Consequences

- An elite is a 3-5★ foe inside a priced pack. A boss is not a 5★ elite (D-0117).
- The mod list is engine data. The AI never picks mods (D-0120).
