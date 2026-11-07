---
id: D-0425
title: Crafting dropped for now: the Artisans' Hall work is removed from v5; the spec is shelved
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0403, D-0409, D-0419, D-0420, D-0421]            # D-0403 and D-0409 are the designer's; D-0419 to D-0421 are the implementation records of the removed code
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0100]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The overnight run built the Artisans' Hall and the Crafting desk (Jobs 6a to 6c, D-0419 to D-0421) and the auto-player to play it. The designer slept on it and ruled the crafting system overbuilt for the game's goal.

## Designer ruling (2026-11-07), verbatim

> after a night sleep i realize we are overcoding the crafting system. dont you agree? our goal is TURN BASED RIMWORLD. the fun is from unit interactions, etc. crafting is irrelevant.

> Contract office is great, week plan is great. lets drop crafting altogether for now.

> revert the crafting stuff completely then just focus on this and esp. balancing.

## Decision

1. **Crafting is dropped for now.** The Artisans' Hall, the Artisan Job, Materials, the Crafting desk (text and GUI), the craft engine, data and params, the craft hooks (Week plan activity, events, research and Library tree, AI request kinds) and the auto-player's Hall logic are removed from v5. The old forge (own gear from Materials and the Smithy), the Crafting work skill and the existing skill workshops stay as they were.
2. **The spec is shelved, not deleted:** `docs/design/crafting.md` carries a SHELVED banner; the code of the three commits (2f29b9ee, 04b11465, ef611af0) lives at the tag `archive/crafting-2026-11-07`. D-0403 and D-0409 are superseded; D-0419, D-0420 and D-0421 (the implementation records of the removed code) are superseded too. D-0407 and D-0408 were already superseded by D-0409.
3. **What survives from D-0409:** the gold avenues are now **the War Room (quests only; the Inn and the squad are general) and the Contracts Office**. Spec = upgrades costing Prestige held plus mostly gold. The Contracts Office is unlocked by Library research (which holds Prestige while on); every upgrade holds Prestige while on, with the gold share dominant. Specialist (all-in one avenue) and spread (a little of both) must both work (balancer, BT-009, now two avenues: quest, requests). Fights being unreadable is still left alone. Inspirations skills (D-0409 point 5) go with crafting.
4. **Kept:** Contracts Office, Broker and Week plan (non-craft activities), Training Ground, weekly events, the Artistry rename, the XP overflow, and the balance A commits (D-0422 to D-0424).
5. **Focus now:** the designer's direction is turn-based RimWorld, the fun in unit interactions; the work is balancing.

## Consequences

BT-009 loses the craft avenue (bench profiles: spread, quest, requests). `design/crafting.md` and the NOW overnight plan are shelved/updated. The `--profile craft` bench option and the `craft` gold column are gone. Saves written by the night branch with a `craft` state are not supported.
