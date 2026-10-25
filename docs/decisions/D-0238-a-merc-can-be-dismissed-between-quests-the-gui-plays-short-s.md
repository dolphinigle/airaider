---
id: D-0238
title: A merc can be dismissed between quests; the GUI plays short synthesized sound effects
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, playing v4 (2026-10-25): "need a way to dismiss a merc" · "game is pretty fun though. can you add basic sound effects? in particular clicking attacking etc".

## Decision

- **A merc can be dismissed between quests** (week or shop phase) from its merc screen: it leaves for good with its kit, the bed frees, no refund. Not a merc in the planned squad, not during a quest, never the last living merc. The GUI asks to confirm on the page.
- **The GUI plays short sound effects**: clicks, arming a card, swings, hits (louder for bigger hits, sharper on a crit), misses, coin ticks, heals, blocks, statuses, Death's Door, deaths, turns, rounds, win and loss stingers, level-ups. They are synthesized in the browser (no audio files), scaled to the playback speed (none at Instant), with a mute toggle and a volume slider remembered per browser.

Working (Claude): the command is `dismissMerc` (`dismiss` already lets a pulled recruit or material go); sounds live in `v4/src/web/sound.tsx`.

## Consequences

- design/base.md (Barracks) carries the dismiss rule.
