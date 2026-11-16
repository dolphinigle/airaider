---
id: D-0840
title: Over the manpower limit, everyone's Morale (Terror) supports fewer levels; not a Prestige penalty
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0839 (designer) makes the manpower limit a soft cap with "a HEAVY penalty on morale or prestige", "sufficiently heavy to disinsencitive alsways exceeding it". The choice between the two and the penalty's form were left open.

## Decision

1. **The penalty is on Morale.** For every manpower point over the limit, the level each merc's Morale (each thrall's Terror) supports drops by `P.prestige.manpower.overLevels` (start: 3), rounded up: levels lost = ceil(points over × overLevels), floor Lv 1. One merc over: 3 levels; one thrall over (0.75): 3; two mercs over: 6.
2. **It applies at once**, from the moment the company is over, and ends the moment it is back within the limit (a Prestige rung paid, a merc dismissed, a thrall sold). There is no free week.
3. **It is shown as one line** in each unit's Morale (Terror) list ("Over the manpower limit by 1: supports 3 levels fewer"), on the top bar while over, and as a warning on the hire and the thrall upgrade before the click.
4. **The auto-player does not go over by choice.** The builder runs one comparison (a company kept one point over against one kept at the limit) and sets `overLevels` so that sitting over is clearly the worse game. The balancer keeps the final say on the number.

Why Morale and why in levels:

- The level Morale supports caps every skill at once (work and quest checks) and stops level-ups, so the whole company feels it the week it happens. That is the Stellaris shape: everything gets worse in proportion to how far over you are.
- A flat Morale loss would be crushing in the opening (Morale 0 to 5 carries Lv 2 to 9) and nothing late (Morale 60 to 165). A percentage would be nothing in the opening (Morale near 0) and heavy late. Supported levels are the same weight all game, with one number.
- Prestige was not chosen: paying the next Prestige rung is how the player gets back under the limit, so a Prestige penalty would make the way out harder the further over the company is, and a fall in Prestige held already makes every cost read "short of Prestige".

## Consequences

- `manpowerFits` no longer blocks; `joinBlock` checks rooms and cells only. The blocked line becomes a warning.
- Every reader of "the level Morale supports" (the skill cap, the level-up click, the XP bar, the Morale list, the week's projection) goes through one function that takes the penalty off.
- Mercs whose level sits well under what their Morale supports feel a small overage less; the balancer checks this against the "always over" comparison.
