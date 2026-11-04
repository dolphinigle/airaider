---
id: E-0066
title: v5 expected weekly gains and usage preview
date: 2026-11-04
status: done
type: playtest
question: Does the weekly preview match resolved home production and consumption without changing the save?
verdict: Yes; shared home-resolution hooks match actual weekly results and both UIs update with staffing.
decisions: [D-0350]
commit: 4dbc5b12 plus this change
---

## Question

Verify D-0350 against actual week resolution, including recipes, toggles, needs, staffing changes, make-until targets and quest absences. Builds on E-0063’s shared stock totals and the existing before-End-week Prestige projection.

## Setup

All AI off. Seed 179772 with an explicit offline fixture: three workers in Work Yard, Workshop and Library, starting stock 10 wood and 10 vegetables. The actual CLI reads the preview, then ends the week. Unit cases separately cover need consumption, Library Lamplight consuming oil, quest absence, targets and a negative Prestige change.

From repo root:

```sh
./v5/node_modules/.bin/tsx --tsconfig v5/tsconfig.json experiments/E-0066-v5-expected-weekly-gains-and-usage-preview/check.ts
```

Browser: start Vite in `v5/` with `AI_PROXY_PORT=5198 npm run -s vite -- --host 127.0.0.1 --port 5199 --strictPort`, then run `node experiments/E-0066-v5-expected-weekly-gains-and-usage-preview/gui.mjs` from root. It aborts `/ai/`, sets AI off, loads CLI-produced fixtures and uses real GUI choices. Raw fixtures/logs/screenshots are ignored.

From `v5/`: `npm test -- test/week-preview.test.ts test/engine.test.ts test/base.test.ts`; `npm run -s typecheck`; `npm run -s build`.

## Result

77 tests pass. The four preview cases were rerun after adding explicit Lamplight oil-consumption coverage and pass. Typecheck and production build pass.

Actual CLI sample:

| Item | Gain | Use | Net | After |
|---|---:|---:|---:|---:|
| Wood | 1 | 1 | 0 | 10 |
| Woodenware | 1 | 0 | +1 | 1 |

Prestige held 9 → 35 (+26); wages 6; gold 60 → 54. These match the resolved week exactly. Reading the preview leaves the saved state unchanged.

Browser verifies displayed columns and exact values, then removes the Work Yard worker through the Job board: wood becomes gain 0, use 1, net −1, after 9. Desktop and 390px mobile fit; no page or runtime errors. Mobile panel visually inspected. Initial browser assertions were adjusted for text whitespace and the existing rendered Back label; no gameplay changes were needed.

## Verdict

The preview exposes actual deterministic home flows, including gross production and consumption that cancel out in net stock. Prestige is shown as a held level with a change, not a recurring payout. Quest rewards/casualties remain explicitly uncertain. Agent test server stopped; designer ports untouched; no AI spend.
