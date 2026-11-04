---
id: E-0069
title: v5 Prestige sources menu
date: 2026-11-04
status: done
type: playtest
question: Can both UIs show where held Prestige comes from and how this week’s staffing changes it?
verdict: Yes; accessible source rows match the held snapshot and shared forecast, with working navigation and mobile layout.
decisions: [D-0353]
commit: 15a122b6 plus this change
---

## Question

Verify D-0353’s source menu. Builds on E-0026’s useful resource breakdowns and E-0066’s shared, non-mutating home-week forecast. Current totals must use the same stored source snapshot as held Prestige, rather than a fresh estimate with a different timing.

## Setup

AI off, seed 179772. Actual CLI opens Prestige before Library; builds Library using initial resources; explicitly grants a starter Lore as a fixture, then assigns Scribe through a listed choice. Open the menu, inspect sources, return and resolve the week.

From root:

```sh
./v5/node_modules/.bin/tsx --tsconfig v5/tsconfig.json experiments/E-0069-v5-prestige-sources-menu/check.ts
```

Browser loads the resulting raw fixture. Start Vite with `AI_PROXY_PORT=5198 npm --prefix v5 run -s vite -- --host 127.0.0.1 --port 5199 --strictPort`, then run `node experiments/E-0069-v5-prestige-sources-menu/gui.mjs`. It sets AI off and aborts `/ai/`; raw logs/screenshots/fixtures are ignored.

Checks: engine and week-preview tests (21 total), typecheck, production build. No parallel heavy checks.

## Result

- Actual CLI menu works from board/base, including before the Library. Current held 9 is from standing buildings. After Library and Scribe assignment, expected held 32 = buildings 12 + Library 20; end-of-week resolution matches 32.
- Two new meaningful tests cover the snapshot versus forecast, nonmutation, and board/base navigation including Back. All 21 targeted tests pass.
- Browser opens through the top-bar Prestige total and Base menu. Each source row and both totals match the shared engine breakdown. Back works; desktop/390px mobile fit without page overflow; no runtime errors. Mobile inspected.
- Typecheck passes after the new screen file was created. Production build succeeds with Vite’s nonblocking monolithic-bundle warning (501.80 kB before gzip); no unrelated optimization included.
- Designer ports untouched; agent 5199 stopped. No AI spend or economic-rule changes.

## Verdict

The source menu makes held Prestige inspectable while clearly separating its last-recount snapshot from the expected result of this week’s staffing. GUI and CLI use the same read helper.
