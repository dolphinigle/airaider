---
id: D-0404
title: Split captives into Prisoners (stock, Drill and Orders) and Thralls (workers), starting from six core issues; trim D-0389 to a first slice
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-06
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0428            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0028, E-0042]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Designer, verbatim: "start from the core issues" (asked to design the thrall/prisoner rework, the third item of the redesign queue in NOW.md). D-0389 (accepted) and D-0390 (accepted) already settle roles, Docile, BASE skills and the XP cap; this record does not change them. It trims D-0389 to a first slice and names the problems it solves.

Core issues found in today's game: (1) a captive is "a merc that can't quest", both merchandise and cheap worker, so after keep-or-sell nothing is left to decide; (2) captives fill labor slots and idle mercs (E-0028); (3) nothing to invest in: sale is R x (1 + 0.15 x level), skills do not change price, and the shipped Training Pit gives a captive character XP only, never skill XP (roster/index.ts Trainee branch); (4) no buyer wants a particular captive; (5) Terror is invisible upkeep for something that never works (E-0042); (6) D-0389 brings too many concepts at once.

## Shelved by the designer (2026-11-06), verbatim

> ok thrall rework i think postpone first. current system is fine i think. it doesnt sound very fun. shelf it.

Status stays `proposed` (postponed, not rejected): the current captive system stays as shipped, D-0389 stays accepted but unbuilt, and nothing below is to be built. Reopen only if the weekly-gameplay problem still needs the captive pipeline after the crafting bench and request board are played. The six core issues listed in Context are still true and are the starting point if it is reopened.

## Decision (proposed; the designer has not ruled)

1. **Two roles, as D-0389.** Prisoners are stock in Holding (no work, no Terror, no wage). Thralls are workers with one cell and Terror. Existing captive workers become Thralls on load and keep everything.
2. **Holding is the Captives' Yard** (4 pens, +4 a tier; its Keep dread feeds Thrall Terror only). Captive Quarters stay thrall cells. No new building. Alternative: a new Holding building.
3. **One Pit seat, one verb.** Training Pit: Trainer (Intimidation) + a prisoner seat (1, upgrade 2, as D-0389 section 5). Break-in is the first lesson (fixed work points, needs Intimidation, sets Docile). Drill then converts the trainer's work points into skill XP in one chosen skill: 20 XP x trainer output a week (the shipped Trainee rate). No explicit teacher-student pairing in slice 1: staffed Trainer plus seat is the pairing.
4. **Sale price reads skill:** R x (1 + 0.15 x (best BASE skill - 1)) replaces the captive-level term, so Drill is worth a little on its own.
5. **Prisoner Orders** (on the Contracts Office board, after the thin slice): a buyer names a BASE skill level (and later a trait or sex) and pays the floor price plus 1.5 x the trainer gold the drill costs (10 gold per work point, D-0391 peg). Plain sale adds almost nothing (R is 20 gold at 1 star), so orders are the whole reason to train. The engine offers an order only if a prisoner's talent star cap allows it (4 levels a star + 1, floor 5, D-0298).
6. **Induction:** one Break-in's worth of work points plus a free cell; Thrall starts Lv 1, EXP 0 (D-0389 default); one-way.
7. **Deferred:** pairing, competitions, War Room leanings (touch open D-0357), variable prices.

Real numbers (shipped skillXpToNext, 20 XP x output a week): skill 3 = 52 XP (3 / 2 / 1 weeks at output 1 / 2 / 3); skill 5 = 168 XP (9/5/3 weeks at output 1/2/3); skill 7 = 380 XP (19/10/7); skill 10 = 948 XP (48/24/16). Break-in cost is a proposed starting number (3 weeks of a 1-output trainer), not measured.

Mock and live calculator: https://claude.ai/artifact/AEQFs4XDZbZXFpTpG7eF2c

## Consequences

If accepted: design/mercs.md (Captives), training.md, requests.md and base.md (Captives group, Training Pit) are rewritten to this slice; balancer BT list gains pens, Break-in WP, order premium and seat count. Build order: slice 1 role split and Holding with a backed-up save migration; slice 2 Pit Break-in, Drill and skill-based price (playable with no orders); slice 3 Prisoner Orders, induction, thrall loans. No code until accepted.

## Open questions for the designer

1. Holding in the Captives' Yard (recommended) or a new building? 2. One Pit seat for Break-in and Drill (recommended, upgrade to 2)? 3. Skill-based sale price (recommended) or keep level-based?
