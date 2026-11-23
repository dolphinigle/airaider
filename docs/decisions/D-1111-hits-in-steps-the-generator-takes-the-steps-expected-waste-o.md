---
id: D-1111
title: "Hits in steps: the generator takes the steps' expected waste out of the dealt line (R100 step 5)"
status: accepted
date: 2026-11-23
decided-by: claude
supersedes: []
amends: []
superseded-by:
evidence: [E-0390, E-0392]
sources: []
---

## Context

The designer, verbatim (D-1103 point 173): "after which, i want u to fix all the above, including generating a SECOND SET of batch api
for sample sprites, as well as fixing/tuning the numbers above a little." "The numbers above" were E-0390's report after the one
ability build (D-1109): medium 9/12, hard with the counter packed 11/12, nightmare packed 6/12, normal fights 11.4 s against 10.

The rule is to balance on paper and fix the formula line, never by seeds (balance.md section 0). E-0392 reproduced E-0390 on paper.
E-0387's own lines were played under the sim's timing rules: normal fights 11.41 s, 18% more damage than their share, last fights lost.
The wrong line was R89's kill time, tᵢ = Cᵢ ÷ Y, which reads damage as continuous. The sim lands it a hit a cooldown:
- **The mercs (all on the Attack at 2 s):** they first act at the first tick after 2/3 of the cooldown, 1.4 s, so they start 0.4 s
  late against half a cooldown. Every kill but the last wastes half a merc hit of overkill.
- **The foes:** their first act is uniform in the first 1.33 s, so on the same 2 s cooldown they always hit before the mercs' first use.
  A foe dying at a merc use has dealt 0.55 s more than the paper's d × t.
- **The mercs' falls:** a felled merc loses 0.27 s of its bar, and every fall but the last wastes about half the killing foe hit.

Shortening the normal cooldown is no fix. R94's whole numbers need a hit every 2 s or slower.

## Decision

**R100 step 5: the generator takes the steps' expected waste out of the dealt line.** The stepped line then plays the paper's in
expectation: the same length, the same share, the same edge. Every number is an expectation over the sim's own timing rules, and nothing
is fitted (`fight/steps.ts`, a port of E-0392 `steps.py` `correct`).
- **Foe HP:**
  - Each foe after the first loses half a merc hit, the overkill on the foe before it.
  - Front first, the line loses N × Y × the mercs' 0.4 s offset.
  - In the last fight, back first, it loses (n − 1) × Y × the merc fall waste, weighted by each foe's damage.
- **Foe damage × g.**
  - The lead l = Σ d × the foe's lead at its cooldown lands on the front merc. At the wipe edge, each fall but the last spills its overkill
    w (half the size-biased foe hit) onto the merc behind it.
  - A normal fight: the lead is part of its share D = s × N × X, so g = D ÷ (D + l).
  - The last fight: R100's closed-form edge k = 2 Σ (n − j + 1) hⱼ ÷ (N (Z + 1)) is linear in the squad's state. With the lead and the
    overkill moved into the state, g = 1 ÷ (1 − n ((n − 1) w ÷ 2 − l) ÷ (S × X)), with S = Σ (n − j + 1) hⱼ.
  - The edge's (n − j + 1) weights carry what a flat damage count misses: a hit that fells the front merc early costs its damage for the
    rest of the fight.
- **The phase constants** (s), at the sim's dt 0.1, opening 2/3 and the 2 s Attack. Each foe's own cooldown is used; off the tick grid
  it has its own, e.g. Quick's 1.834 s: lead 0.19, fall waste −0.05.

  | Constant | at a 1 s cooldown | at 2 s | at 4 s |
  |---|---|---|---|
  | A foe's lead | 0.05 | 0.55 | 0.58 |
  | A merc's fall waste, by its killer's cooldown | −0.07 | 0.27 | −0.04 |

  The mercs' offset is 0.4.

No tunable moved: `edgeMargin` 0.85, `fightShare` 15%, the 2 s cooldown, the opening and the fight lengths are as they were.

## Consequences

**On paper (E-0392, 1,800 normal fights and 300 quests of each shape):**
- Normal fights deal 0.99 of their share, against 1.18 as built. They last 9.75 s mean: they end on the 2 s grid, at 9.4 or 11.4.
- At `edgeMargin` 0.85 the balanced squad wins 97-99% with 1.7-2.0 downs, against the continuous paper's 100% with 1.94-2.00. As built it
  won 31-69% with 1.3-2.7 downs.
- **The residual:** at the bare edge, 2-fight quests sit at 45-47% against the paper's 52%, centred (median 0.994 of the foes'
  damage). 3-fight quests sit at 69-74%, and the audit below finds the 3-fight edge 4-7% off, its sign following the line's shape.

**The fresh audit (Opus, zero context):**
- Confirmed: the port, the 1/2/4 s constants (recomputed by hand), the algebra for g, and that nothing numeric is fitted.
- Its corrections:
  - **Off-grid cooldowns, fixed:** the sim fires each act at the first tick after an unrounded timer, so Quick's 1.834 s and Fast's cooldowns have their own constants. For example the lead is 0.19 s, not 0.23.
  - **The 3-fight edge is off by 4-7%, and its sign follows the line's shape.** This experiment's lines lean to the mercs (mean 1.04-1.07); the audit's equal-damage lines lean to the foes (0.96). The cause is not found; the "early front fall" story is unverified.
  - **Normal fights:** 0.99 of the share and 9.75 s mean, because the volley count is pinned (T is a multiple of the 2 s cooldown, and the roll is only ±5%). The uniform phase behind the mercs' ½-cooldown offset does not hold.
- **Known approximations:**
  - The foes' lead at a fall instant is about 0.31 s at 2 s, not the 0.55 at a death.
  - w and the fall waste average over all foes, the dead ones included.
  - The fall waste comes off the back foes.
  - D ignores the roll and the leeway (≤ 1% in g).
  - The squad size N stands for the mercs alive.
  - The merc side assumes the balanced squad on the 2 s Attack.
  - Keen, Ethereal, Ironclad, Ambush, Smelling salts and Frenzied are not modelled.
- **The method, flagged:** the model's structure was corrected three times against the stepped paper check: Z − 1 kills, the edge's weighting, the phase lock. Each was a derivation fix, but each was found with that check's seed runs.

**The confirming run (report only):** E-0390's quests on the corrected generator. Easy wins 12/12 (was 7/12), medium 12/12 (9/12), hard
with the counter packed 12/12 (11/12), and nightmare packed 10/12 (6/12). Downs run 0.4-1.75 a quest. With the counters missing, hard
wins 1/12 and nightmare 0/12, as designed.

The golden is regenerated, and the two R100 rule tests now subtract `stepHp`.
