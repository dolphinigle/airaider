---
id: D-0820
title: The four human races cover every human look; their looks widened
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0819]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0819 set the looks of the four human races. Asked whether the four cover a gacha roster's human characters, Claude named likely gaps in the wording (Slavic or Russian, Mediterranean and Latin, Arabian and Indian looks). The designer, 2026-11-16, verbatim:

> what about humans? are these four covering all characters in say nikke?

> ok i think these four should cover. pls update the table then, eg adding slavic/russian to northerner. then suggest names for each. rmb we want names that the AI can understand when we offer the choices to them

## Decision

**Four human races, no fifth** (designer); each one's look is widened so that together they take in every human look (the designer's example: Slavic and Russian under the northern one; the rest of the widening is Claude's, to be corrected):

| Race (working name) | Look and naming | Linked Style |
|---|---|---|
| Northerner | Nordic and Slavic or Russian; cold-climate looks | Rustic |
| Westerner | European, from medieval to Mediterranean (Greco-Roman, Latin) | Medieval |
| Easterner | Japanese, Chinese or Korean | Japanese |
| Southerner | desert (Arabian-style included), beach, tribal and looks of that kind; skin often but not always tanned or brown, never black | Tropical |

No real-world region names the Southerner (D-0819, kept). A modern or uniform outfit with no cue of a people is not a race matter: it comes from the archetype and background.

**The races' names are to be re-chosen so a cheap AI model understands them bare, in a list of choices** (designer). Claude's proposal, waiting on the designer: **Northfolk, Westfolk, Eastfolk, Southfolk**. Reasons: the compass word carries the look; "-folk" matches catfolk and wolfkin and reads as a fantasy people; and the plain "-erner" words carry modern American meanings a model may follow (a Southerner of the American South, an Easterner of the East Coast, a Westerner as a modern Western person or a cowboy). The working names above stay in the code until the designer picks.

## Consequences

- The recruit's AI call and any list of races offered to the AI use the chosen names; the short look gloss rides only where the prompt has room.
- The engine keeps one label table for the races so a rename is one line.
- A census of a gacha roster's human looks against the four is running as a check on the wording (results to E-0354 or a note here's successor).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
