---
id: E-0072
title: v5 visible building upgrade costs
date: 2026-11-04
status: done
type: playtest
question: Are building upgrade costs readable and present for buyable, locked, owned and maxed nodes?
verdict: Yes; every upgrade retains a readable cost line, with correct next/final-copy pricing in both UIs.
decisions: [D-0356]
commit: 9ac46872 plus this change
---

## Question

Verify the reported missing cost using GUI and actual CLI, retaining unchanged engine prices and gates.

## Setup

Seed 179772, AI off. Actual CLI builds Library, adds named fixture resources/Prestige, buys Effectiveness, then T2/T3 and the capped Scribe slot. Inspect prices before and after purchase.

From root:

```sh
./v5/node_modules/.bin/tsx --tsconfig v5/tsconfig.json experiments/E-0072-v5-visible-building-upgrade-costs/check.ts
```

With agent Vite at 5199 (scratch proxy 5198), run `node experiments/E-0072-v5-visible-building-upgrade-costs/gui.mjs`. Browser sets AI off and aborts `/ai/`. Raw logs/screenshots/fixtures ignored.

## Result

- Actual CLI: owned Effectiveness retains its cost; locked Tier 3 shows next cost; fully owned Scribe slot retains final-copy cost.
- Browser: every upgrade button has one visible price, including owned/maxed/locked cases; price contains Prestige/gold and uses at least 13px text. Material/seed text continues through shared `costText`. Costs have their own contrasting block; reasons stay separate.
- Maxed-tree screenshot inspected. Typecheck and production build pass; no economic changes or new unit tests for the display-only fix.
- AI off, no paid calls. Agent server stopped; protected designer ports untouched.

## Verdict

Prices no longer disappear after purchase and are readable before purchase. Fully owned nodes display final-copy cost under current rules, not a claimed historical receipt.
