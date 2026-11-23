---
id: E-0392
title: Hits in steps: the fight paper's step waste, derived and checked on paper
date: 2026-11-23
status: done
type: sim
question: E-0390's real sim runs normal fights at 11.4 s against the paper's 10 and loses ground at every difficulty; which line of the paper is wrong, and what is its derived correction?
verdict: "R89's kill time read damage as continuous while the sim lands it a hit every 2 s; the generator now takes the steps' expected waste out (overkill, both sides' phase, the falls; D-1111): on paper the share is back to 0.99 and the 2-fight edge centred (3-fight 4-7% off, cause open), and the real sim wins every easy, medium and packed hard quest and 10/12 packed nightmares, no tunable moved"
decisions: [D-1111]
commit:
---

## Question

The designer (D-1103 point 173), verbatim: "after which, i want u to fix all the above, including generating a SECOND SET of batch api for sample sprites, as well as fixing/tuning the numbers above a little." "The numbers above" are E-0390's: medium 9/12 (E-0387: 12/12), hard with the counter packed 11/12, nightmare packed 6/12 (8/12), normal fights 11.4 s against 10 s.

The rule (balance.md section 0; memory "derive, never patch"): reproduce the failure on paper, find the wrong formula line, derive its correction, check it on paper, and at most one confirming run at the end. No seed loop, no solver.

What would change our minds: if the paper's step model does not reproduce E-0390's 11.4 s, the cause is elsewhere and nothing is changed.

## Setup

- `steps.py` (pen-and-paper, no engine): E-0387's `paper.py` lines (deal, build, derive, the edge table) played three ways:
  1. **continuous**: E-0387's `fight` (the paper as it stands);
  2. **stepped, as built**: the engine's timing rules on the same line: ticks of 0.1 s; the mercs all first use at the first tick after 2/3 of their cooldown, then every cooldown; each merc hit is its damage a second × the cooldown on the front foe; each foe first acts at its cooldown × 2/3 × (1 − a uniform draw), then every cooldown, its hit its damage a second × its cooldown on the front merc; mercs act before foes in a tick; overkill is lost on both sides (`hurtFoe`, `hurtMerc` cap the damage at the HP left). A foe's cooldown is its ability's (an archetype's pool, uniform; slow 2×, quick ½×);
  3. **stepped, with the correction** (below).
- Quest shapes as E-0387's `spread.py`: easy Lv 1 (1 merc) and Lv 6 (2 mercs), medium Lv 11, hard Lv 16 (2 and 3 fights), nightmare Lv 21; 300 seeds each, one draw of the foes' phases a line.
- Run: `python3 steps.py [edgeMargin]` from this folder (0.85, the game's margin; 1.0, the bare edge). Outputs are in `samples/steps-*.txt`.
- Diagnostics, each a flip point per line (the foe-damage factor where the squad stops winning), never a tuning loop:
  - `edgediag.py` and `decomp2.py` split the steps by side.
  - `inter.py` splits them by the quest's fight count.
- The one confirming run: `confirm.ts` (E-0390's, the paths moved), from `v5/`: `flock /tmp/airaider-heavy.lock npx tsx ../experiments/E-0392-*/confirm.ts`. The output is in `samples/confirm.txt`.

## Result

**1. The paper reproduces E-0390.** Played under the sim's timing rules, E-0387's own lines give:
- Normal fights at 11.41 s mean (E-0390's 11.4) dealing 1.18 of their share.
- The last fight's edge at 0.90-0.95 of the foes' paper damage.
- At margin 0.85 the balanced squad wins 31-69% of quests with 1.3-2.7 downs. The continuous paper gives 100% with 0.98-2.00.

**2. The wrong line is R89's kill time** (tᵢ = Cᵢ ÷ Y, damage as continuous). The derivation is in D-1111. In short, each side's damage over a life is its continuous damage shifted by its phase, less the overkill at every kill but the last. The pieces:
- **Merc overkill and late start.** With these taken out of the HP, merc-side steps alone sit on the paper's edge at 1.000-1.006.
- **A first try that overshot.** It counted Z kills, not Z − 1, and dropped the normal fights to 9.4 s.
- **The foes' side, and the phase lock.** Measuring its terms against the no-fall kill times overshot by 8%. It needed the edge's own weighting, R100's closed-form k, which is linear in the squad's state. Then the phase lock:
  - Mercs and most foes share the 2 s cooldown.
  - A foe's first act, in 0-1.33 s, always lands before the mercs' 1.4 s, so the uniform-phase lead (0.28 s) was wrong.
  - The exact expectation over the sim's timing gives 0.55 s, and a merc's fall waste 0.27 s.
  - With those, the 2-fight quests' edge centres at 0.994.

**3. The correction on paper** (300 seeds a shape; normal fights n = 1,800):

| | normal: share dealt | normal: length | quests at margin 0.85: won | downs |
|---|---|---|---|---|
| continuous paper | 1.000 | 10.00 s | 100% | 0.00 / 0.98 / 1.94 / 1.94 / 2.00 / 2.00 |
| stepped, as built | 1.180 | 11.26 s | 67 / 69 / 51 / 60 / 31 / 32% | 0.33 / 1.31 / 2.48 / 2.38 / 2.69 / 2.68 |
| stepped, corrected | 0.989 | 9.75 s | 99 / 99 / 98 / 98 / 98 / 97% | 0.01 / 0.93 / 1.70 / 1.78 / 1.94 / 1.97 |

The shapes, in order: easy Lv 1 (1 merc), easy Lv 6 (2 mercs), medium, hard 2 fights, hard 3 fights, nightmare. At the bare edge the corrected last fight wins 45-47% of 2-fight quests (paper 52%) and 69-74% of 3-fight quests.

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

**4. The confirming run (the real sim, report only).** E-0390's quests on the corrected generator:

| Difficulty | Won | Downs a quest | HP left | Fight length mean (range) | E-0390 | E-0387 |
|---|---|---|---|---|---|---|
| easy | 12/12 | 0.42 | 42% | 8.3 s (5.4-13.4) | 7/12 | 7/12 |
| medium | 12/12 | 1.42 | 30% | 14.0 s (9.4-25.4) | 9/12 | 12/12 |
| hard, counter packed | 12/12 | 1.33 | 34% | 13.1 s (9.4-21.4) | 11/12 | 12/12 |
| hard, counter missing | 1/12 | 3.25 | 0% | 17.1 s | 0/12 | 0/12 |
| nightmare, counters packed | 10/12 | 1.75 | 24% | 11.4 s (7.4-23.4) | 6/12 | 8/12 |
| nightmare, counters missing | 0/12 | 3.50 | 0% | 35.5 s | 0/12 | 0/12 |

Easy's old losses (E-0387: "big hits in a short two-merc fight") were this same step waste. The run predates the audit's off-grid cooldown fix, which moves only foes with the Quick mod or a Fast star (a lead about 0.05 s smaller). It is not rerun: one confirming run.

## Verdict

**The paper's damage was continuous where the sim's comes in steps** (R89's kill time). The generator now takes the steps' expected waste out of the dealt line (D-1111, `fight/steps.ts`): the overkill, both sides' opening phase, and at the wipe edge the falls. The phase constants are exact expectations over the sim's timing, and nothing is fitted or tuned. On paper: share 0.99; the 2-fight edge is centred, while the 3-fight edge is 4-7% off with a shape-dependent sign and no cause found (the audit). In the real sim the balanced squad wins every easy, medium and packed hard quest and 10 of 12 packed nightmares, at 0.4-1.75 downs. No tunable moved.

## Next

- **Nightmare packed, 2 losses:** losses there have been the Ironclad / Undying shapes since E-0387, still not on paper.
- **The 3-fight edge residual (4-7%, sign by line shape, cause open):** look into it only if the playtest shows 3-fight quests off. The audit's leads: the lead at fall instants, and where the fall waste comes off.
- **`edgeMargin` 0.85 sits on a band boundary:** on the continuous paper the balanced squad has 1.94-2.00 downs at 0.85, the edge between 1 and 2 injuries (E-0387's "1 down from × 1.17-1.18"). That is the designer's open point 5.
