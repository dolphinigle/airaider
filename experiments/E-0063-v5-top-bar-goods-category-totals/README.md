---
id: E-0063
title: v5 top bar goods category totals
date: 2026-11-04
status: done
type: sim
question: Do the top bars show correct readable goods-category sums without double counting?
verdict: Correct category sums in both top bars; desktop/mobile readability and overflow checks pass.
decisions: [D-0348]
commit: 7fa80624 + D-0347/D-0348 changes
---

## Question

The designer wants summed key stock categories at top, including food and Work Yard goods. Verify known totals, first-source attribution for multi-source goods, rounding only after summing, zero/visible category rules, and GUI/CLI parity.

Findings cross-check: E-0051 establishes readability-first grouped presentation; carry that principle into a compact goods row with exact breakdowns rather than individual top-bar goods clutter. Counts are actual stock units, so do not imply they are interchangeable consumption or building value.

## Setup

Shared stockSummary helper, GUI top bar and text header. Focused summary checks, offline CLI, production build and desktop/mobile browser checks with AI disabled and /ai/ blocked. No paid calls, no designer ports touched.

Rerun from repo root, after E-0062's CLI script creates its fixtures:

```sh
./v5/node_modules/.bin/tsx experiments/E-0063-v5-top-bar-goods-category-totals/check.ts
node experiments/E-0063-v5-top-bar-goods-category-totals/gui.mjs
```

The browser script expects an agent Vite at 5199, started in `v5/` with `AI_PROXY_PORT=5198 npm run vite -- --host 127.0.0.1 --port 5199 --strictPort`. It disables AI and aborts /ai/ requests. The test server was stopped after verification.

## Result

The fixture produces **Food 6.6; Farm 0.3; Work Yard 15; Mine 7; Workshop 17; Other 0.5**. Sum of all groups equals all stock units. Meat is counted once despite multiple producers. Woodenware stays in Workshop, outside edible Food. Two 0.14 stocks yield 0.3 when rounded after addition. Empty new-game stock still shows Food, Farm and Work Yard; unopened empty producer groups stay hidden. The actual offline CLI prints the exact same header as the shared helper.

GUI stress fixture: all 71 goods at 1.25 units. Food reads **16.3**, Work Yard **3.8**, and hover text lists its wood/water/sand. Every group uses one membership per good. At 1366px the category totals fit one extra compact row. At 390px they wrap within the viewport. Browser checks verify both Inn states, totals and tooltip components, with no page errors.

The first browser harness waited on the title screen; it now presses Continue after loading each fixture. Mobile then exposed an implicit grid column/header-control minimum width of 482px. A constrained app column and wrapping header controls fix the page at **390px for a 390px viewport**. The existing upgrade tree retains its internal horizontal scrolling. Desktop/mobile screenshots were inspected directly. Raw outputs: summary.json, cli.txt, gui-results.json and desktop/mobile PNGs, all gitignored.

Typecheck and final production build pass. No production, consumption, pricing or AI behavior changes. No paid calls or protected-port changes.


## Verdict

Ship the requested category sums in both top bars. The individual Stock screen and GUI hover retain the breakdown; these are item-unit totals rather than a gameplay resource conversion.
