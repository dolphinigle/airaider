---
id: D-0410
title: Rename the Performance skill to Artistry
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-06
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Inspirations group (D-0403) names Lore, Roguery and Artistry, but the 14 specific skills (D-0298, mercs.md) have Performance, not Artistry. Claude had proposed testing painting and statues with Performance.

## Designer ruling (2026-11-07), verbatim

> Artistry is the new name for Performance, fix the docs and change it.

## Decision (accepted)

The skill **Performance (CHA) is renamed Artistry (CHA)** everywhere: the skill list, the Common Room's Entertainer Job (Artistry, 4), the 2-star minimum tier row, backgrounds that list it (Entertainer), the skill glyph and AI skill glossary (broaden "song and show" to cover painting and statues). Its attribute (CHA), star minimum (2★) and abilities do not change. Existing saves must migrate: the old key `Performance` loads as `Artistry`, with a backup. Old accepted decisions and archived records still say Performance; they are history and are not edited.

## Consequences

Docs updated now (design/mercs.md, base.md, crafting.md). Code, data tables, prompts, the glyph and tests are renamed as overnight job 0 on the night branch, with the save migration, before any other job. Run `npm run port-data` after the docs change so the generated tables agree.
