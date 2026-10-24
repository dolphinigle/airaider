---
id: D-0151
title: "Endgame gear chase: rare materials and mod luck, not material level"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0014]
sources: []
---

## Context

While E-0014 priced gear, the designer stated the intended shape of the gear chase, 2026-10-24: "the overall "balance" is that at end game the chase changes from finding high level materials to finding rare materials then forge and PRAY for good series of mods."

E-0014 A (combat sim) supports it: a kit lagging 1 level costs about 1 point of win rate, 2 levels about 3–5, 4 levels 15–26; each mod adds about 2 points on a 3★ quest and 4 on a 5★ quest, and 4 mods each still leave 5★ quests short of trivial (81–87%).

## Decision

**The gear chase changes phase:**
- **Early and mid game:** the chase is material **level**. Mercs outgrow their kits, so the player reforges to keep up (kit lag).
- **Endgame** (mercs at their practical cap, about Lv 10): material level stops mattering. The chase is **rare (high-star) materials**, forged and rerolled in hope of **a good series of mods**: more mods, and mods that fit the merc's build.
- The endgame forge is a gamble the player chooses to keep taking: an open-ended sink beside the Legendary Prestige tiers (D-0134). 4–5★ materials stay rare enough that a good roll feels like a jackpot.

## Consequences

- E-0014 B prices the forge for both phases and checks the shift shows up.
- Mods carry the late-game power curve; their sizes (D-0138, working) must keep a full kit strong but never trivializing (balance pass).
