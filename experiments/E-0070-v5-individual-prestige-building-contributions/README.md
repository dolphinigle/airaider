---
id: E-0070
title: v5 individual Prestige building contributions
date: 2026-11-04
status: done
type: playtest
question: Do named Prestige contributions match their source totals and preserve the distinction between current and expected?
verdict: Yes; itemized buildings/upgrades/relics and Prestige-building portions match the shared source calculation and correct recount snapshots.
decisions: [D-0354]
commit: 2025c9c6 plus this change
---

## Question

Verify the requested precision without inventing a breakdown for old snapshots. Builds on E-0069’s separate held/expected sources and E-0066’s shared forecast.

## Setup

AI off, seed 179772. `check.ts` drives the actual CLI through menu navigation, Library construction, Scribe assignment, Effectiveness purchase, then resolution and another recount. A named explicit relic fixture opens a slot and places a 3★ Test seal in the Library without buying the full tier-two chain; no art or AI calls.

From root:

```sh
./v5/node_modules/.bin/tsx --tsconfig v5/tsconfig.json experiments/E-0070-v5-individual-prestige-building-contributions/check.ts
```

Browser reads those raw fixtures. Start Vite with `AI_PROXY_PORT=5198 npm --prefix v5 run -s vite -- --host 127.0.0.1 --port 5199 --strictPort`, then run `node experiments/E-0070-v5-individual-prestige-building-contributions/gui.mjs`. It sets AI off and aborts `/ai/`; fixtures/logs/screenshots are ignored.

Tests from root: `npm --prefix v5 test -- test/week-preview.test.ts test/base.test.ts test/engine.test.ts`, then typecheck/build sequentially.

## Result

- 83 tests pass; typecheck and production build pass. Two new cases cover named contributions summing to their parent sources, exclusion of newly built rooms from the old snapshot, compatible old saves and snapshot detail becoming available at recount. Existing economic tests remain green. Build keeps the existing nonblocking bundle-size warning.
- Actual CLI opening detail: Dormitory 3, Work Yard 3, War Room 3. After construction, Library’s standing contribution is 0 current / 3 expected. Named Effectiveness and relic-slot upgrades each contribute 1; Test seal at Library contributes 3.
- Library operating contribution splits into building tier/effectiveness 10, Scribe work 10.85, unique bonus about 0.219, displayed as a rounded source 21.1. Expected held is 38 after rounding down the combined sources, matching the resolved week. The following recount shows Library standing 3 current / 3 expected.
- Browser: Buildings standing is expanded by default; upgrade/relic/Library groups expand to the expected names and exact formatted amounts. Collapse works, 1366px/390px fit, mobile inspected, no runtime errors. The test uses exact cell-name matching to distinguish Library from its upgrade labels.
- Work was interrupted by the designer’s power outage after code/test completion. Changes survived; the final actual CLI and browser checks were resumed successfully. Agent Vite stopped, protected ports untouched, no AI spend.

## Verdict

Named source itemization answers “which buildings?” without falsely attributing new construction to past held Prestige. Totals and detail come from one calculation; saved snapshots retain the historical breakdown, with honest missing-detail handling for older saves.
