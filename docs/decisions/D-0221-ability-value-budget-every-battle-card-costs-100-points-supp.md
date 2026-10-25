---
id: D-0221
title: Ability value budget: every battle card costs 100 points; support cards lose the attack rider
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, playing v4 (2026-10-25): "there is sever balance issues with the skills. i think you need to math most of them or create a balancing guide for the skills. i.e., the baseline is a 0cd attack from 1-2 hitting 1-2 is 100% damage. An attack that gives 2 strength is equivalent to what (its equivalent to 100% damage but since it "takes time" it gets stronger, so giving 3 strength is good). An attack that only hits slot 1 from 1-2 can be 110% since it has a drawback. each turn fo cooldown can add 10%. Mos fot eh problematic attacks are those that has the "also attack at 70%" those maths are way off, probably just remove the also attack part. but yea balance it" · "rmb this is prototype so no need to be too detailed on things. the goal is to get the concepts/designs right though so for balancing definitely plan that / propose things you are unsure to me".

The 267 abilities were sized one by one (D-0204 port). Examples of what is off: Lightning Bolt 160% at cooldown 1, from the back, into any rank; Back-Rank Shot 130% at 0 cooldown; every pure support card also makes a 70% attack (D-0121 → D-0173), so Embolden Ally is worth about 170% a turn.

## Decision (proposed)

**Every battle card is worth 100 points, plus what its drawbacks pay.** A point is 1% of a standard hit (D-0115).

- **Baseline:** a 0-cooldown card used from 2 ranks, reaching 2 foe ranks, one target = 100.
- **Drawbacks and perks change the budget:**
  - reach: each "from" rank or target rank fewer than 2 is +10 points; each one more is −10;
  - cooldown: +10 a round;
  - limited uses: 1 a fight +50, 2 a quest +80, 1 a quest +120;
  - costs on yourself: each bad token +20, stress +2 a point, HP +1.5 a % of max HP.
- **Area:** a card that hits every target in its ranks splits 120% of its budget between them (2 targets 60% each, 3 targets 40%, 4 targets 30%).
- **What the effects cost**, in points:

  | effect | points |
  |---|---|
  | damage | the % itself |
  | Strength, Block, Vulnerable on a foe, Weak on a foe, Dodge | 50 a copy |
  | Bless | 30 a copy |
  | Keen | 25 a copy |
  | Haste, Slow | 15 a copy |
  | Stun | 60 |
  | Marked, Taunt, Guarded, Riposte, Stealth | 10 a turn |
  | a push or pull on a foe | 20 |
  | your own step | 0 |
  | heal or shield | the % itself; area: half, as now |
  | Bleed, Burn, Poison | their total over every tick |
  | cleanse | 30 |
  | ally stress −5 | 25 |
  | ally acts again | 100 |
  | a payoff on a condition (vs Marked, on kill) | half its value |

- **Delay:** what pays off on a later turn (buffs, statuses, stacks, setup) counts ×⅔. That makes a pure 0-cooldown buff 3 Strength (3 × 50 × ⅔ = 100), the designer's example.
- **Support cards lose the attack rider** (supersedes the rider in D-0121 → D-0173; D-0215 already removed it from Move Ally). A support card spends its whole budget on support.
- **Out of scope:** ability mods stay on top, as the upgrades a star buys. Foes keep their threat budget (enemies.md).

Working (Claude): an engine script scores every ability against this table and lists the ones more than 15% off; the retune moves the numbers (power, copies, cooldown), never the card's concept.

## Consequences

- When accepted: design/mercs.md gains the budget table (replacing the rider line), the abilities are retuned, the balance sims re-run.
