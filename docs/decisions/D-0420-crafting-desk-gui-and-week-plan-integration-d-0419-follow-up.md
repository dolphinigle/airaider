---
id: D-0420
title: Crafting desk GUI and Week plan integration (D-0419 follow-up, Job 6b): plain desk screen, read helpers for both UIs, plan kind craft and a desk link
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0425            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0098]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Job 6b of the overnight run: D-0419 shipped the Crafting desk engine and a text screen; the GUI showed it through the generic Stub. The specs (D-0403, D-0409) fix the desk's rules and the E-0098 mock its flow. Open were the screen's layout, where the numbers come from so both UIs show the same facts, and how the Week plan sees the Artisans. These are implementation choices.

## Decision

1. **The GUI screen** (`src/web/screens/Crafting.tsx`, routed as `craft`) follows the mock's three columns: the week's client requests, the bench (three slots, sum bars per element, Craftsmanship readout, Suggest a set, Clear, Craft), and the Materials shelf over the Market stall; tabs per wing across the top (a locked wing is a disabled tab naming the upgrade that opens it); the Craft queue below. Plain working screen: every button sends the listed choice, a button the engine did not list is disabled with the reason (the engine's own text), and no number is computed in the UI.
2. **Read helpers, one source for both UIs** (exported from `engine/index.ts`): `etaWeeks` / `queueEtas` / `etaText` (weeks until a craft is delivered at the Artisans' labour as it stands, the queue ahead done first; also in the `kf` choice's preview), `requestGate` (the tier gate's need, best and ok), `buyBlock` / `orbBlock` (why a Market purchase is refused), `traitText` (a trait's rule), `groupedMats` (the shelf by element, amount then star), and `BenchEval.stars` (each pick's effective star, the trait counted). The text desk uses the same helpers, and gained: bench slots, each pick's effective star, the trait legend for the shelf, the ETA on the bench and each queued craft, and the reason a stall Material or orb cannot be bought.
3. **Week plan:** a unit in the Hall's Artisan Job is the new kind `craft` ("crafting at Artisans' Hall: n in the queue (x WP to go)"). Warnings (each with a fix link to the desk): the Hall has no Artisan at home (queued crafts get no labour), and the Artisans' labour goes unused because nothing is queued (naming the requests the shelf can fill). `WeekPlan.links` always offers the desk once the Hall is lit; its choice is `wf<n>` numbered after the warnings (GUI: a button in the screen head; CLI: a "-> wfN: open the Crafting desk" line).
4. **Texts:** "a armor" fixed ("an armor").
5. **GUI check:** `test/gui/craft-save.ts` + `test/gui/craft.mjs` (Playwright on 5199, AI proxy blocked): open the desk from the base, Identify, pick a fillable request, Suggest a set, Craft it, see the Artisan as crafting on the Week plan, End week, find the delivery in the report; no console errors. Screenshots go to the gitignored `test/screens/` (about 200 KB each, not kept in experiments).

## Consequences

ARCHITECTURE.md lists the new reads and the plan links. Crafts still do not touch the weekly Output events. Nothing about rules or numbers changed.
