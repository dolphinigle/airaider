---
id: D-0251
title: Merc names come from the engine's lists, not the AI
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0149]      # partial: only who writes the name
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0149 has the recruit call write the merc's name along with the description and image details. The designer finds the AI's names uncreative.

## Decision

Everything in D-0149 stands except who writes the name: **the engine deals merc names from the docs' name lists, never the AI.** The designer: "NAME shouldnt be by ai (pls put by docs) since AI isnt creative at it. instead should probably look at v3 naming scheme. but yea later."

The name scheme itself is still open: start from the v3 naming scheme (in `docs/archive/v3/`, brought in through a later decision with `sources:`). Not built yet ("later").

## Consequences

- The recruit call stops writing `name`; it still writes the description and the image details (D-0149) and gets the dealt name as input.
- The engine's fallback lists (`NAMES` in `v4/src/engine/data/mercgen.ts`, six per race) become the real source and must grow a lot, per race and per human people.
- Seeds then fix a merc's name too, AI on or off.
