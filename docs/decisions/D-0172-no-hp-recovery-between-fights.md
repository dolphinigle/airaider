---
id: D-0172
title: "No HP recovery between fights"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0121, D-0165]
superseded-by: D-0173            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0016]
sources: []
---

## Context

D-0121 (Claude, from the E-0012 sims) gave every merc 15% of max HP back after each fight, standing in for Darkest Dungeon's camping and food, as the quest's attrition dial; D-0165 used it to lift a merc off Death's Door. In E-0016's first quest the designer, 2026-10-24: "the 15% hp recovery after each fight should be deleted".

## Decision

Everything in D-0121 (support rides the merc's own attack, ally heals ×0.8 with no cooldown, foe speeds by role) and D-0165 (Death's Door, injuries, deaths, wipes) stands except:
- **No HP comes back between fights.** HP lost in one fight carries to the next node; only heals (abilities, items) restore it during a quest. Every merc still starts a quest at full HP (D-0163).
- **Death's Door after a fight** (Claude's working call, Darkest Dungeon style, for the designer to confirm): a merc stays on Death's Door, at 0 HP, until healed above 0.

## Consequences

- Attrition across a quest is now set by fight count, foe damage and the squad's healing. D-0121's sims found the attrition target and the boss odds can't both hold without some recovery, so quest length, healing and boss sizes need a fresh look in the balance pass (Darkest Dungeon also has camping on long quests).
- Healers matter much more; a squad with no heal grinds down over 2–3 fights.
- design/quests.md and design/enemies.md say it.
