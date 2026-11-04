---
id: E-0067
title: v5 weekly forecast moved into Stock
date: 2026-11-04
status: done
type: playtest
question: Does Stock show current weekly forecasts in its existing goods table, with the separate Base panel removed?
verdict: Yes; existing Made / wk and Used / wk columns forecast current work, with net/after, while Base stays uncluttered.
decisions: [D-0351]
commit: 681d36ca plus this change
---

## Question

Verify the corrected location and existing-table integration (D-0351). Builds on E-0066’s shared accurate preview; historical flows must not masquerade as this week’s forecast.

## Setup

Seed 179772, AI off. `check.ts` creates an explicit offline Work Yard/Workshop/Library fixture and drives actual CLI show/Stock commands. Historical wood flows are set to 999 made / 888 used; actual forecast is 1 made / 1 used. No AI calls.

From root:

```sh
./v5/node_modules/.bin/tsx --tsconfig v5/tsconfig.json experiments/E-0067-v5-weekly-forecast-moved-into-stock/check.ts
```

Browser reads the resulting raw fixture. Start Vite with `AI_PROXY_PORT=5198 npm --prefix v5 run -s vite -- --host 127.0.0.1 --port 5199 --strictPort`, then `node experiments/E-0067-v5-weekly-forecast-moved-into-stock/gui.mjs`. AI is off and `/ai/` aborted. Raw fixtures/screenshots/logs ignored.

## Result

- Actual CLI: no separate forecast on Base; existing Stock rows show forecast made/use/net/after and Prestige/wages. Historical sentinel values never appear as current results.
- GUI: only one goods table, with Stock, Made / wk, Used / wk, Net, After and Made at. Wood shows 10 stock, 1 made, 1 used, net 0, after 10. Removing its Work Yard worker updates that same row to 0 made, 1 used, net −1, after 9.
- Base panel removed; forecast summary appears with the goods table. Desktop/390px fit, internal table scroll on mobile, no page overflow or browser errors. Mobile screenshot inspected.
- Typecheck and production build pass. No engine changes or new unit tests for the display move; the shared calculation retains E-0066 verification.
- Agent test port 5199 stopped; protected designer ports untouched; no AI spend.

## Verdict

Stock’s existing per-week columns are now the forecast the designer expected. D-0351 replaces D-0350’s Base placement while retaining its calculation and accuracy principles.
