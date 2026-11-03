---
id: E-0047
title: v5 Desperate Attack haste worth (D-0333)
date: 2026-11-03
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: What is Desperate Attack (200% hit every 5s, below half HP all the merc's cooldowns twice as fast) worth in the fight sim, against D-0306's 85–115%/s budget?
verdict: About 110%/s on a lone or front merc against even foes (haste ≈ 70 vs the 60 sketch); 120 in front of a squad, 75 in the back, 50 in easy fights. In budget on the main case; numbers kept.
decisions: [D-0333]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0333 prices the haste at 60%/s (sketch: it doubles the merc's output for the ~30% of a fight spent below half HP), so Desperate Attack sits at 40 + 60 = 100. The sim measures it before use (D-0306). If it lands far outside 85–115, the hit size is tuned.

## Setup

`haste.mts` (run from `v5/`: `npx tsx ../experiments/E-0047-v5-desperate-attack-haste-worth-d-0333/haste.mts`), on the D-0333 build. A bare merc: base damage 10/s, 100 HP, no crit, dodge or mods. Its other ability is Animal Companion's Heavy Strike (100%/s, 8s). Against 3 plain foes (timer 3s, the form roll on), 4,000 seeded fights each. A loadout's output = damage dealt ÷ fight seconds, in %/s of base. Desperate Attack's worth = what it adds over the merc without it, scaled so the reference (Dual Wield's Quick Strike, 100%/s) adds 100. Every merc has two abilities (D-0331), so the two-ability case is the real one.

## Result

| Case | Below half HP (share of fight) | Desperate Attack worth |
|---|---|---|
| Solo, even foes (700 HP, 3/s; the reference wins 64%) | 49% | **110.5%/s** |
| Solo, the merc always falls (foes unkillable) | 49% | 110.5%/s |
| Solo, easy foes (300 HP; the reference always wins) | 8% | 51.4%/s |
| Squad of two, even foes, Desperate merc in front | 55% | 122.6%/s |
| Squad of two, even foes, Desperate merc in the back | 25% | 76.2%/s |
| One ability only (degenerate: no merc has one) | ~49% | 59%/s |

The reference adds 99.4%/s in the even case, so the measure is sound. A merc that fights to the end spends about half the fight below half HP, not 30%, so the haste is worth about 70%/s there, not 60. It is worth little in fights the merc wins easily and on a back merc the foes rarely reach.

## Verdict

Desperate Attack measures 110%/s in the decision's own case (a merc against equal foes), inside 85–115. The 200% hit and the 60%/s price stand; no tuning. It runs hot in front of a squad (~120) and cold in the back (~75), which fits a frontline berserker.

## Next

If benches show front Berserkers over budget, cut the hit to 175% (35%/s) or price the haste at 70.
