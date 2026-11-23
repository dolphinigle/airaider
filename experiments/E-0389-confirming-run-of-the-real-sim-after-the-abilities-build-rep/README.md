---
id: E-0389
title: Confirming run of the real sim after the abilities build (report only)
date: 2026-11-23
status: done
type: sim
question: After the abilities build (D-1109), how does the real sim play E-0387's confirming quests (wins, downs, HP left, fight lengths by difficulty), report only?
verdict: Report only. Against E-0387's run the mercs lose ground everywhere (medium 12/12 to 9/12, hard packed 12/12 to 11/12, nightmare packed 8/12 to 6/12, easy 7/12 both); normal fights run 11.4 s against their 10 s. Cause, in the math, not tuned - the merc's Attack now hits once every 2 s (the page's normal cooldown), so a fight ends at the next use after the HP runs out and the first use comes at 1.33 s; the paper's lambda reads damage as continuous.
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

The run (commit on `code/abilities` after the merge of fix/inline, so the Greenskins leanings are in), summary against E-0387's
Build 3 run of the same quests:

| Difficulty | Won | Downs a quest | HP left | Fight length mean (range) | E-0387 |
|---|---|---|---|---|---|
| easy | 7/12 | 1.25 | 16% | 11.4 s (8-14.8) | 7/12, 1.08, 20% |
| medium | 9/12 | 2.17 | 17% | 15.8 s (11.4-27) | 12/12, 1.58, 27% |
| hard, counter packed | 11/12 | 1.83 | 19% | 16.0 s (11.4-30.2) | 12/12, 1.5, 28% |
| hard, counter missing | 0/12 | 3.42 | 0% | 17.3 s (7.4-40) | 0/12 |
| nightmare, counters packed | 6/12 | 2.42 | 10% | 13.0 s (9.4-22.6) | 8/12, 2.08, 16% |
| nightmare, counters missing | 0/12 | 3.00 | 0% | 39.4 s (20-57) | 0/12 |

Every quest line is in `raw/` (not kept); the per-quest table printed by `confirm.ts` reruns it exactly.

**Why the mercs lost ground (traced, not tuned).** The only change to the merc in this run is its cooldown: E-0387's balanced merc
fought at 1.2 s (front Melee) and 1.5 s (Ranged), the Attack ability at `P.foes.cooldown` 2 s, at the same damage a second. Two
things follow, both from hits landing in steps:
- **The fight ends at the next use after the foes' HP runs out.** Normal fights end at 11.4 s far more often than any other length:
  1.33 s (the opening, 2 s × ⅔) + 5 uses × 2 s, the sixth use, where the foes' HP was a little over five uses of the squad's damage.
  The waste is about half a cooldown a kill: ~1 s at 2 s against ~0.6-0.75 s at 1.2-1.5 s.
- **The first use comes later:** 1.33 s against 0.8 s and 1.0 s.
The paper's fight length (λ, E-0387) reads the squad's damage as continuous, so a 10 s fight runs 10 s on paper and about 11.4 s in
the sim; the foes deal their damage a second for the extra time, which is the extra downs and the lost boss fights. The Foe
Archetypes page prices this whiff only for Heavy Attack (its 5%, c = 2 s); the normal Attack at the same c = 2 s pays it too. Not a
code error: the engine plays the page's cooldown. A paper question for the balance pass (the normal cooldown, the whiff, or λ's
step), not moved here.

## Verdict

Report only (the designer's rule: balance on paper, never by benching). The abilities build plays; the merc side lost a few points
of each difficulty's wins because every merc now fights at the page's 2 s normal cooldown and the paper's fight length reads damage
as continuous. Flagged for the paper (balance.md R102's check is "not on paper yet"); no tunable moved.
