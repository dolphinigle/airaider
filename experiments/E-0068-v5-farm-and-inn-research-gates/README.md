---
id: E-0068
title: v5 Farm and Inn research gates
date: 2026-11-04
status: done
type: playtest
question: Are Farm and Inn unavailable to build until researched through the Library in both UIs?
verdict: Yes; Library research precedes construction in both UIs, with compatible saves and normal recruitment afterward.
decisions: [D-0352]
commit: c6a45797 plus this change
---

## Question

Verify D-0352’s research gates while preserving Library guidance, T1 Recruiter slots and ticket use without Inn. Builds on E-0065’s opening flow and E-0067’s shared Stock forecast.

## Setup

AI off, seed 179772. Actual CLI new game with the unchanged six wood; build Library with original resources, then add explicit fixture resources for two subsequent buildings. Research Farm/Inn using their ordinary costs, then build them.

From root:

```sh
./v5/node_modules/.bin/tsx --tsconfig v5/tsconfig.json experiments/E-0068-v5-farm-and-inn-research-gates/check.ts
```

Start Vite at agent port 5199 with `AI_PROXY_PORT=5198 npm --prefix v5 run -s vite -- --host 127.0.0.1 --port 5199 --strictPort`, then run `node experiments/E-0068-v5-farm-and-inn-research-gates/gui.mjs`. Browser sets AI off and aborts `/ai/`. Fixtures/logs/screenshots stay in ignored raw/.

Relevant tests: base, engine and integration; typecheck; production build. Run heavy checks sequentially.

## Result

- Actual CLI and browser: neither room appears in initial Build; build Library, research each, then build each. Inn has its included T1 Recruiter slot. Browser has no runtime errors; research screenshot inspected.
- New migration tests remove unbuilt former free unlocks without mutating input or RNG, are idempotent, and preserve built rooms, paid research and established descendant branches.
- First test pass exposed two fixtures assuming no prior research claims, and auto-player seed 3 failing to hire within 30 weeks. Fixtures now account for their paid Farm/Inn research. The bot now values researching the newly gated recruitment source; no gameplay costs/rules were adjusted for the bot.
- Final base 60 + integration 8 pass; engine 15 passed in the initial run (83 relevant tests total). Integration covers two 40-week legal walks, sane resources and a 30-week growth check with hires/level-ups. Typecheck/build pass.
- Starting stock remains six wood; Library build price unchanged. No full balance sweep or AI calls. Protected designer ports untouched; test server stopped.

## Verdict

Farm and Inn now use the ordinary Library research/build flow. D-0352 supersedes only the earlier free research unlocks while retaining the rest of the three-room opening and Inn/ticket behavior.
