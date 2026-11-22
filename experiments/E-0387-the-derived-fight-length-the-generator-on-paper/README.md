---
id: E-0387
title: The derived fight length, the generator on paper, then built into the game
date: 2026-11-23
status: done
type: sim
question: Does R100 with the derived fight length (HP ÷ λ, damage × λ, the mix by R89's threat sum, no per-fight solve) put every dealt line on its length and on the wipe edge, and how does the built game play at the table's numbers?
verdict: The derived length (HP ÷ λ, damage × λ, the mix by the R89 threat sum, k in closed form) puts every dealt line on the wipe edge exactly on paper with no per-fight solve; built into the game in three builds (fight core, checks, counter mods and items); edgeMargin 0.85 for one injury at the balanced squad (flagged); the real sim wins medium and hard 12 of 12 with the pack, nightmare 8 of 12, easy 7 of 12 (big-hit variance in short two-merc fights); the economy around the new quests not yet re-derived.
decisions: [D-1103]
commit:
---

## Question

The designer (D-1103 point 143), verbatim: "we want everything to be derived from math, not from \"live testing\" or this \"bench\". thats not finding the root cause???" and, for when the generator is implemented, "u should figure out the root casue in the math and do that." Then the overnight scope (point 160): "simulate / implement / paper check the system, and tune it until it reaches a good playable state", the non-presentational part only (point 162).

## Setup

- `edge.py`: the plain line's edge, worked event to event (no time step): N equal mercs at the state the earlier fights leave (each normal fight deals the share s of the squad's max HP to the front merc, the survivors heal 15%), Z equal foes; the foes' damage a second at which the squad falls exactly as the last foe does (k) and the fight's length over T (λ). The derived table, by N, Z and the fights before it.
- `paper.py`: E-0386's dealing (by-version ability mods, starred mods on the leads, weights with the version bonus 0.5 a step, the roll 0.9-1.1, the spread by weight, the archetype split), with E-0386's per-fight solve replaced by the derivation (`derive`): HP = (B ÷ λ) × HP points ÷ the line's; damage = u × damage points, u matching the plain line's R89 threat sum (Σ damage × the HP at and in front of each foe). Normal fights: k = 2sN ÷ (Z + 1), λ = 1. `python3 paper.py <bonus> <seed>`.
- `spread.py`: 300 seeds × six quest shapes (easy Lv 1 alone, easy Lv 6 with 2, medium Lv 11, hard Lv 16 at 2 and 3 fights, nightmare Lv 21), continuous stepping (foes hit the front merc, mercs the front foe). A check of the formula, not a tuning loop.
- `types.json`: the 22 enemy types and their archetype leanings (D-1103 points 144-152; the leanings Claude's), the source the page and the engine share.
- `build-spec.md`: the engine build's brief (Builds 1-3).

## Results (paper)

The table at s = 15% (k, λ; the last fight, by the fights before it):

| Fights | N | Z = 2 | Z = 3 | Z = 4 |
|---|---|---|---|---|
| 1 | 1 | 0.667, 1 | 0.5, 1 | 0.4, 1 |
| 1 | 2 | 1.0, 1.5 | 0.75, 1.5 | 0.6, 1.528 |
| 1 | 3 | 1.333, 1.687 | 1.0, 1.833 | 0.8, 1.833 |
| 2 | 2 | 0.9, 1.528 | 0.675, 1.537 | 0.54, 1.559 |
| 2 | 3 | 1.133, 1.787 | 0.85, 1.907 | 0.68, 1.925 |
| 3 | 2 | 0.8, 1.562 | 0.6, 1.583 | 0.48, 1.597 |
| 3 | 3 | 0.933, 1.929 | 0.7, 2.012 | 0.56, 2.045 |

The plain line with fresh mercs reproduces R97's k and the closed forms (λ = 2N ÷ (N + 1) for one foe, H_N for N against N).

`spread.py`: every normal fight lasts exactly its 10 s and deals exactly 15%; every last fight ends on the wipe edge (all 1,800 last fights: the squad on 0 as the last foe falls; × 0.995 on the foes' damage leaves the squad 1% of its HP, × 1.005 wipes it), so matching the R89 threat sum to the plain line's at λ is exact for any dealt line in this model, not an approximation. Its length moves with the mix: 0.85-1.16 × T, mean 0.93-0.96.

### The power bands (`power.py`, `bands.py`)

A squad p × the table's damage a second against the derived lines (200 seeds a shape, continuous stepping, outcomes nearly
deterministic):

| Shape | lose | all N down | N − 1 down | 1 down | none down |
|---|---|---|---|---|---|
| easy Lv 1, 1 merc | p < 1 | p = 1 | – | – | p > 1 |
| easy Lv 6, 2 mercs | p < 1 | p = 1 | – | 1.0-1.5 | ≥ 1.5 |
| medium Lv 11, hard Lv 16 (2 fights), 3 mercs | p < 1 | p = 1 | 1.0-1.18 | 1.18-1.87 | ≥ 1.87 |
| hard Lv 16 (3 fights), nightmare Lv 21, 3 mercs | p < 1 | p = 1 | 1.0-1.17 | 1.17-1.77 | ≥ 1.77 |

At the bare wipe edge every balanced quest of 3 costs 2-3 injuries (−4 to an attribute each, a fee to heal, the 4th kills):
not playable. R95 already allows "a slight multiplier" (point 84) and says "a balanced fight may cost one": × 1 ÷ 1.18 ≈
**0.85 on the last fight's damage** (`edgeMargin`) puts the balanced squad at one injury, and a squad below 0.85 × the
table loses. Claude's reading, flagged.

### The audit (item 4, a fresh zero-context Opus agent)

Twenty findings; the core held (the k / λ table recomputed, the exact edge proved: the end state rests only on the threat
sum; the 20 pairs; every skill and loot kind on a node). Fixed, derived: the T4 on every foe (R99, not "the elites");
merc moves priced at R94's damage with their in-class parity (the class rows' %/s are written off, point 52); a
text-only mod weighs × 1.0; k's closed form, k = 2 Σ_j (n − j + 1) h_j ÷ (N (Z + 1)) (`edge.py` `k_closed`, equal to the
walk within 1e-12), so the table needs no bisection; Bandages 10% ÷ (fights − 1) a heal; the reward node chosen among
those holding a skill the lean allows; stale text (equal shares, the foe table, families, the 5a column, the Versions
rows, the sheet count, labels). Open, for the designer (balance.md section 6, points 5-9): the edge margin; a failed
deterrent eats the margin; a failed reward check lowers the expected pay; the Map's pack slot; the dealt line's length
0.93-0.96 × T. `paper.py` now follows R100 exactly (medium's elite in half the quests, the medium boss Tough only, the
fill by the type's lean); `spread.py` unchanged in result.

## Build

Builds 1-3 per `build-spec.md`, each an Opus agent, typecheck clean and the full suite green before merge.

- **Build 1, the fight core** (fix/inline 55cde6473, 7b3e7bb9b, 842fcd22e, 54bb35c9e): `data/foes.json` parsed from the Foe
  Archetypes page by `scripts/port-data.mjs` (29 abilities, 16 archetypes, 22 types, no number retyped); `fight/edge.ts`
  (the closed-form k and one walk for λ; equal to `edge.py` on every entry checked); `fight/foes.ts` the generator (paper.py
  ported; a foe's mod factor folded into its stored hit and won back by the sim, so nothing counts twice); the merc at 50 ×
  base WP HP and 5 × base WP damage, moves at R94 with their in-class parity, Magic's every-foe ½ each, no dodge; the sim
  plays all 29 abilities, seven foe ability mods, the five starred mods; the enemy type on the card; easy one elite-led
  12 s fight; the foes dealt with the card and stored on each fight node. The dead foe table and its scales removed.
- **Build 2, the checks** (code/checks fab34169a, merged 76e207bc4; D-1107 its engine choices): the check count rolled on
  the card; the prize carved from the pull (else 30% of the budget in gold); node and skill by the lean; hazards (15% HP
  each, `P.foes.fightShare`; the quest-ending fail on hard and nightmare); fights pay gold only; a treasure node after the
  boss; the old check gold rule removed.
- **The confirming run after Build 1** (the real sim, the table's balanced squad, 3 quests a difficulty and level, report
  only): normal fights 10-12 s; boss fights 13-26 s, mostly under 20; medium, hard and nightmare won with 1-2 downs (one Lv 11
  hard wipe), squad HP left 16-67%; easy lost about a third, to the sim's form factor (foe hits × e^U, U ±0.52), wider than
  the edge's margin. So `formSpread` goes to 0 (R88 / R95: a winnable quest is won for sure; Build 3).
- **The auto-player after the merge** (the golden's six seeds × 60 weeks, a look, no tuning): one seed empties its company
  by week 20 (Drink, then Food), as 2-3 of 6 did on main before tonight (NOW.md); quests won 15-59 a seed, nearly all.
- **Build 3, the counter mods and items** (fix/inline; D-1108 its engine choices): the T3 / T4 counter mods only, on every foe
  (hard one T3, nightmare one T3 and one T4, easy and medium none, no stars but the type's Resist); the counters squad-wide
  from the whole pack; the item list rebuilt (coatings, charms, ward scrolls, bombs, T4s); T1 / T2 at +10%; `formSpread` 0;
  no card level offsets; easy cards ask no boss name.
- **The confirming run after Build 3** (`confirm-build3.ts`: the real sim, the table's balanced squad with R42's pack as items,
  its own damage Y ÷ the pack, 3 quests a difficulty at Lv 6/11/16/21, report only, no tuning): easy won 7/12 (1.08 downs a
  quest, HP left 20%; all three Lv 21 quests and one each at Lv 6 and 16 wiped in the 12 s fight, now with no form factor);
  medium 12/12 (1.58 downs, 27% left); hard with its counter 12/12 (1.5 downs, 28% left), without it 0/12; nightmare with its
  counters 8/12 (2.08 downs, 16% left; the four losses all boss fights under Ironclad or Undying, Herculean and Frenzied won
  every one), without them 0/12. Normal fights 8.5-14 s with the pack, boss fights 11-25 s; without the counters fights
  ran to 17-39 s on average.


## Verdict

**The derived fight length works, exactly on paper; the mechanics are in the game for the designer's playthrough.** R97's
broken length was one wrong assumption (N mercs × the whole fight; at the edge they fall one by one, so the plain line runs
λ × T). HP ÷ λ and damage × λ, the mix matched through R89's threat sum, put every dealt line on the wipe edge in the paper's
model (proved by the audit: the end state rests only on the threat sum), with k in closed form, so no per-fight solve
remains. Normal fights last exactly T and deal exactly their share.

At the bare wipe edge a balanced quest of 3 costs 2-3 injuries, so `edgeMargin` 0.85 (R95's "slight multiplier", read off the
power bands as the start of the one-injury band) is on, flagged. The real sim, the table's squad with its pack: medium 12 of
12 and hard 12 of 12 won (about 1.5 downs a quest), hard and nightmare lose every quest with the counter missing (R99's
"devastating"), nightmare 8 of 12 with both counters (the 4 losses all under Ironclad or Undying; the T4 math checks out in
the code, the cause not yet reproduced on paper), easy (2 mercs, one 12 s fight) 7 of 12: a few big hits decide a short
two-merc fight (one Keen crit on an Execute Sniper took 43% of a merc), a granularity the continuous paper does not model.
Week 1's one-merc easy won 5 of 6. With the margin only the front merc falls, so last fights run short (boss 13-16 s at
nightmare, not 20).

Open, for the designer (balance.md section 6, points 5-9): the margin; a failed deterrent eats it; a failed reward check
lowers the expected pay (the auto-player's company empties on 1 of 6 seeds, as 2-3 did on main before); the Map's pack
slot; the dealt line's length. Also: easy's variance and nightmare's Ironclad / Undying losses; the balance paper still
models a quest as one fight and is not re-applied (`--check` 24 keys differ, 20 before; the 4 new from the dropped level
offset), so the economy around the new quests is the next pass.
