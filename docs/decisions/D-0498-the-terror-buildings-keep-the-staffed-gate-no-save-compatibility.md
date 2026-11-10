---
id: D-0498
title: The Terror buildings keep the staffed gate; no save compatibility before the first release; the work-point refactor goes ahead
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-10
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

After D-0495 (a Morale building serves unstaffed) I asked the designer three questions. Their answers, 2026-11-10, verbatim:

> (1) yes. (2) this is up to u. ignore "save compatibility" pls i havent even got a game that im attached yet. (3) up to u. terror works a little differently i think since for morale its "mandatory" but terror is optional so pick which one is better for balance/roleplay.

(1) was "build the WP refactor now". (2) was whether to merge the night branch into main. (3) was whether the Terror buildings (the thralls' dreads) also serve unstaffed.

## Decision

1. **The work-point refactor is built next** (D-0492, [wp-model.md](../design/wp-model.md)): one `buildingWp` for every building, Prestige buildings keep a base value unstaffed (D-0490), then a balancer re-bench.
2. **The night branch was merged into main** (Claude's call, the designer's "up to u"): its code was only the auto-player's habits; its D-0483 and D-0484 became D-0496 and D-0497.
3. **The Terror (dread) buildings keep the staffed gate** (Claude's pick, the designer's "up to u"). Morale is mandatory (every merc needs it to level), so its buildings serve from the goods alone (D-0495). Terror is optional: a player chooses to keep thralls, and the Torture Chamber and its kin are that choice; their worker (a thrall master, in the roleplay) is what turns captives into dread, so a dread needs one. An unstaffed dread building would also hand Terror to every thrall for free and remove the thrall master's job.
4. **No save compatibility** until the designer has a game they are attached to: engine changes need no migration code, and old saves may break. Agents do not write migrations; the records say when a change breaks old saves.

## Consequences

Agents building the refactor may change state shapes freely. A migration written only to keep an old save loading is waste until the designer says a game matters.
