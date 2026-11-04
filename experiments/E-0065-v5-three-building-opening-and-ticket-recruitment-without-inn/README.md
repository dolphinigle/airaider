---
id: E-0065
title: v5 three-building opening and ticket recruitment without Inn
date: 2026-11-04
status: done
type: playtest
question: Does the three-building opening guide Library construction and allow ticket recruitment without an Inn?
verdict: Yes; both UIs guide the Library, ticket hiring works without Inn, and building the Inn supplies its T1 worker slot.
decisions: [D-0349]
commit: 8cc4f10f plus this change
---

## Question

Verify D-0349 while the designer continues playtesting. Build on E-0064’s ownership-aware idle labels and E-0063’s shared stock totals. Preserve existing saves and current founder seeds.

## Setup

AI off throughout; no paid calls. Seed 179772, actual CLI commands, with an explicit quest recruit ticket injected for the ticket test and resources added only for the later Inn build. The opening Library is built using original starting resources.

From repo root:

```sh
./v5/node_modules/.bin/tsx --tsconfig v5/tsconfig.json experiments/E-0065-v5-three-building-opening-and-ticket-recruitment-without-inn/check.ts
```

The GUI script reads those raw fixtures. Start Vite on agent port 5199 with `AI_PROXY_PORT=5198`, then run `node experiments/E-0065-v5-three-building-opening-and-ticket-recruitment-without-inn/gui.mjs`. It sets AI off and aborts all `/ai/` requests. Screenshots and logs live in ignored `raw/`.

Relevant checks from `v5/`: `npm test -- test/base.test.ts test/engine.test.ts test/roster.test.ts test/quest.test.ts` (150 tests); `test/integration.test.ts` (8 tests, run in the first combined pass); `npm run -s typecheck`; `npm run -s build`.

## Result

- All 158 relevant tests pass after updating historical fixtures to explicitly build Farm/Inn. The first combined pass exposed the obsolete opening and T2-slot expectations; those fixtures were updated and the affected 150 tests rerun successfully. Integration’s eight tests passed with the new runtime on the first pass.
- Real CLI: exactly Dormitory, Work Yard and War Room start built; Library recommendation appears; original funds build Library; recommendation clears. Reveal and hire from a quest ticket work without an Inn. Build Inn at T1, assign Recruiter, end week: one Inn Stranger.
- Save migration tests cover both the locked first slot and an already-paid/staffed slot; staffing/buildings and saved RNG are preserved, the obsolete upgrade/Prestige claim is removed, migration is idempotent and never mutates input.
- Founder 179772 remains a Strong 4★ wolfkin male using Two-handed art.
- Browser: desktop 1366px and mobile 390px show the three rooms and Library guidance; direct Build Library works; no page overflow; no-Inn hiring succeeds; staffed T1 Inn shows no old gate. No browser errors. Mobile screenshot inspected.
- Typecheck and production build pass. Protected playtest ports untouched; agent Vite stopped after verification.

## Verdict

D-0349 is ready for playtesting. The new layout applies to new games; ongoing saves retain their buildings and receive the included Recruiter slot on load. No full balance sweep was needed or run.
