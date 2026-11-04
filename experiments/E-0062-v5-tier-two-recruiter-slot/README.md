---
id: E-0062
title: v5 tier-two Recruiter slot
date: 2026-11-04
status: done
type: sim
question: Does the Inn require a paid tier-two Recruiter slot before it can staff and recruit?
verdict: T1 recruiting blocked; a paid T2 slot enables it; migration, disable and GUI/CLI checks pass.
decisions: [D-0347]
commit: 7fa80624 + D-0347 changes
---

## Question

The designer corrected the earlier unbuilt-Inn request to delaying its Recruiter slot beyond T1. Verify that the Inn stays built, T1 blocks the slot and assignment, T2 offers its paid first slot, staffing recruits, disabling the parent stops it, and old saves cannot keep a free slot.

Findings cross-check: E-0044 showed that making a basic flow depend on staffing can add chores; here the designer explicitly requests an earned recruiter unlock. Keep the existing slot tree and shared active counts, with no additional recruitment rules. The full balance round remains backlog.

## Setup

Ledger first-slot note and shared slot logic; focused base/integration/save checks, actual offline CLI walkthrough, GUI rendering and existing suites. No AI calls. Raw transcripts/screenshots stay in raw/.

Rerun from repo root:

```sh
./v5/node_modules/.bin/tsx experiments/E-0062-v5-tier-two-recruiter-slot/verify-cli.ts
```

In `v5/`: `npm test -- test/base.test.ts test/engine.test.ts test/integration.test.ts test/quest.test.ts test/roster.test.ts`, `npm run typecheck`, `npm run build`, `npm run -s port-data`. The shared GUI script in E-0063 checks both Inn states too.

## Result

**158 tests pass**, including new coverage for T1 assignment/purchase rejection, T2 first-slot purchase, staffing output, disabling/re-enabling the parent and old-save migration without RNG/input mutation. Existing auto-player integration grows the base, hires and levels units over 30 weeks; 40-week walks on two seeds keep every command legal with nonnegative stocks.

Actual CLI at seed 179772: the Inn starts built, Recruiter `0/0 [slot 1 at T2]`. No slot purchase or assignment at T1. Build Library, buy Inn T2, buy Recruiter slot 1, assign, end week: **one Inn Stranger**. The script grants resources explicitly as an offline fixture, then executes the listed actions through the actual CLI. Transcript and GUI fixture states in gitignored raw/.

GUI checks show the T1 locked Recruiter/T2 tree node and the staffed T2 card. The old free slot is removed on load and excess workers unassigned; purchased copies persist. Other Jobs still receive their first slot with Build. The auto-player uses shared active-slot counts and values earning the first Recruiter.

Typecheck and production build pass. Regenerating ported data preserves the single intended ledger note change. Current founder seed requirements remain valid. No AI calls and no full balance bench.


## Verdict

Ship the corrected request: Inn remains prebuilt, recruitment is earned through its paid T2 slot. Existing upgrade disable and staffing behavior cover the gate without another recruitment rule.
