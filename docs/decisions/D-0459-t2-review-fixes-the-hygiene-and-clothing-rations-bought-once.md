---
id: D-0459
title: T2 review fixes: the Hygiene and Clothing rations bought once their building stands, the Hunter's herbs above the goal's makers when Medicine runs short, and the older save migrations removed
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # amends D-0458 items 6 and 7 and its "Old saves" paragraph
amends: [D-0458]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0125]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The review of stage T2 (D-0458) found two problems. First, the auto-player never bought the Hygiene and Clothing rations, even once their building made a short one cost Morale, and on seed 3 the Medicine stock ran out for 15 weeks (E-0124). Second, the build's task applied the designer's "ignore OLD SAVES" (D-0449) as "delete migration code that served only saves from before", but D-0458 kept the older migrations. T1 already changed state shapes without a migration (D-0456), so a save from before this night's work no longer loads correctly anyway. The kept steps only patched an older save part of the way.

## Decision

**The auto-player (policy.ts HABITS, a player's habits, not params):**
1. Amends D-0458 item 7. `rationBuyFor(s, need)`: Food and Drink 2 weeks, Medicine 1.5 weeks as before, and Hygiene and Clothing 1.5 weeks **once their core building stands** (the Bathhouse, the Laundry). Before that the bare ration scores no Morale (D-0456 item 1) and a short one costs nothing, so it is not bought. The quest-drop bonus (D-0452 item 3) reads the same weeks.
2. Amends D-0458 item 6. While Medicine holds under twice its buy weeks, the herbs maker's first hand ranks just below `HABITS.rationShortSlot.Medicine` (92), above the goal's makers (90). Otherwise it ranks below `rationSlot` (90) as before. On seed 3 the only Hunter had carried wood while the herbs ran out. Ranking him above the makers at all times starved the wood (E-0125), so the higher rank applies only while Medicine runs short. Medicine's buy weeks are unchanged: in E-0124 the shortage came from no stall standing, not from a late buy.

**Old saves (amends D-0458's paragraph):** the save migrations are removed: `engine/migrate.ts` (the D-0331 to D-0431 renames and reshapes, `migrationNotes`), `upgradeSave` and its steps in `engine/index.ts`, the loaders' backup-and-note path (the CLI `.bak-<n>` file, the GUI's backup key and start-screen note), `test/migrate.test.ts` and each test file's old-save cases. A save loads as it was written. The prototype is not in players' hands (D-0449's reading of "ignore OLD SAVES").

## Consequences

- E-0125: no-medicine weeks over six seeds fall from 19 to 8 and quests won stay 93%. Seed 3 ends somewhat smaller, and the fighters' Morale wall fails on it (51%).
- A save from before the night's build no longer loads correctly (as D-0449 allows). The designer's live saves stay on the main checkout until the merge.
- New test: the auto-player buys the stall's linen with the Laundry standing and not before.

## Options considered

- Herbs above the goal's makers at all times: fixed Medicine but starved seed 3's wood (12 ladder rungs against 21).
- Buying Medicine sooner (the review's suggestion): on seed 3 no stall stood in the herbs' empty weeks, so it changes nothing there.
- Pushing a linen source harder before the Laundry: a sensible player gains nothing from it. Linen before the Laundry is the balancer's question (D-0458 Consequences, T3).
