---
id: D-1209
title: A merc's look is stored on it and the player can edit it; the engine deals body and work, suggests several of everything else (look family, clothes, colours, gear, pose archetypes per slot), and the AI picks one or writes its own from the merc's details
status: accepted
date: 2026-12-01
decided-by: designer      # the ruling is the designer's (D-1103 point 848); height dealt with the body, the option counts and the trial's shape are Claude's
supersedes: []
amends: []
superseded-by:
evidence: [E-0422, E-0429]
sources: []
---

## Context

Today a merc has no art of its own: the web picks a shared v3 set by race, gender and top skill (`artKey`), so two mercs with the same three look alike, and the look (body, clothes, colours, gear, look family, height) lives on the E-0208 table row, not on the merc. E-0422's proposal page (Unit Art Pipeline, https://claude.ai/artifact/YUaNiAUBZoFiSqNp8iqJYj) proposed per-merc art with an engine-dealt look and a regenerate button; Claude showed a worked example with a "what is new" table.

## Decision

The designer, verbatim: "i want players to be able to edit these btw. engine should deal work type and body only. who and archetype is already ai picked and stored in existing right? for the new ones like colours, clothes, gear, look family, etc, engine can suggest SEVERAL, ai can pick or make their own, given the merc details like its traits, background, etc. then for pose is similar, based on the archetype, engine deals several pose archetypes for each (eg hands crossed, etc), and ai can use them or can make their own that matches its lore etc. i let u have 1$ to try these out, go ahead and update the artifact".

- **Stored on the merc and editable by the player:** the look fields and the pose lines, beside the name, height, archetype and lore. Regenerate redraws from what is stored.
- **The engine deals:** the work type and the body (and the height with the body, Claude's: from the race's range and the body).
- **Already on the merc (unchanged):** race, gender and skills from the ticket's deal; the personality archetype (D-0619: the engine deals one or two, the recruit AI picks).
- **The engine suggests several, the AI picks one or writes its own** from the merc's details (traits, background, personality, lore): look family, clothes, colours, gear.
- **Poses:** for each pose slot the engine deals several pose archetypes (for example arms crossed), chosen by the merc's archetype; the AI uses one or writes its own that fits its lore.
- **A trial with up to $1 of OpenAI:** E-0429; the results go on the Unit Art Pipeline page.

## Consequences

- The E-0208 table becomes the source of suggestion pools rather than a fixed set per merc; a pose-archetype list per slot is new content.
- Per-merc art replaces the shared sets for new mercs; D-0911's "images are generated once" for captives and thralls still holds unless the player regenerates.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
