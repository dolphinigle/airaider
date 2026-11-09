---
id: D-0411
title: Save migration for the Artistry rename: whole-word rename plus backup on load
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0410 renames the skill Performance to Artistry and says existing saves must migrate with a backup. The designer: "dont worry about backwards compatiblity, you can delete any existing saves", so the migration is kept cheap.

## Decision

`engine/migrate.ts` renames every whole word `Performance` to `Artistry`, in object keys and in strings, anywhere in the save (mercs' skills, jobs, goals, requests, AI requests, history). `upgradeSave` runs it first when the save text names the old skill, so both loaders get it. Before migrating, the CLI copies the file to `<save>.bak-<n>` (first free n) and writes the migrated save back; the GUI copies the localStorage save to `airaider.v5.save.bak-<n>` and stores the migrated one (`loadSave` in `web/App.tsx`). Art sheets were renamed `performance-*.webp` to `artistry-*.webp` (the art key is the skill slug). Test: `test/migrate.test.ts`.

## Consequences

Whole-word matching also renames the word in free text (a name or an AI line that says "Performance"); accepted for a prototype. A save file imported through the GUI is migrated in memory only (the file on disk is its own backup).
