---
id: D-1239
title: Keep the terrain music playing for the whole watched quest in v5
status: accepted
date: 2026-12-04
decided-by: designer
supersedes: []
amends: [D-1234]
superseded-by:
evidence: []
sources: []
---

## Context

The designer asked, verbatim: "music still missing on quests?" The browser player previously cued music on the first fight beat, leaving the approach, travel and skill checks with ambience alone.

## Decision

Start the terrain recording when the watched quest opens. Keep it playing across rooms, checks, fights and loot, then switch back to the hold rotation when the quest presentation closes. A raid at home uses Stronghold.

## Consequences

The browser routes music from the quest on screen, even when the simulation has already resolved the outcome. The existing ten recordings, levels and credits apply.
