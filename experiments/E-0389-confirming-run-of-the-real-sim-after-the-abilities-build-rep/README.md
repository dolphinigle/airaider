---
id: E-0389
title: Confirming run of the real sim after the abilities build (report only)
date: 2026-11-23
status: running
type: sim
question: After the abilities build (D-1109), how does the real sim play E-0387's confirming quests (wins, downs, HP left, fight lengths by difficulty), report only?
verdict:
decisions: [D-1109]
commit:
---

## Question

The abilities build (D-1109) moved every merc onto the one ability set (R102). The designer's rule is to balance on paper, never by
benching, so this is a report-only run: E-0387's confirming quests replayed on the new engine. A number that looks wrong is traced to
its cause in the code or the math and reported; no tunable is moved from it.

## Setup

- `confirm.ts`: E-0387's `confirm-build3.ts` copied; the one change is the merc built as `fightMerc` builds it now: the Attack ability
  (100% on the front foe) at `P.foes.cooldown` (2 s), its hit Y × 2 ÷ 1.1 (the place passive), its damage a second Y ÷ 1.1 (its HPS),
  × the Whetstone where carried. Front Melee, the rest Ranged, no crit. 3 generated quests a difficulty at Lv 6/11/16/21; hard and
  nightmare with their counters packed (a) and missing (b).
- Run from `v5/`: `flock /tmp/airaider-heavy.lock npx tsx ../experiments/E-0389-*/confirm.ts`.

## Result

(pending)

## Verdict

(pending)
