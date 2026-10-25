---
id: D-0261
title: "No magic skill checks"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0100]      # partial: the magic skills leave the checkable list
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0100 lets 13 battle skills be checked, the five magic skills among them (Fire, Frost, Lightning, Holy, Dark); places deal them as check skills (Chapel Holy, Crypt Holy and Dark, Mine and Caves Fire, Bridge Frost, Caves Lightning). The designer, 2026-10-26: "i think should stop having magic checks, the stories make little snese for those".

## Decision

Everything in D-0100 stands except: **the magic skills are never checked.** Quest checks use the check skills and the non-magic checkable battle skills (Warfare, Leadership, Performance, Animal Companion, Stealth, Doctor, Alchemy, Carousing).

## Consequences

- The places lose their magic check skills; the check picker reads the skill's `checkable` flag, which the magic skills no longer carry.
- Mages still fight with magic; their checks come from their check skills and attributes.
