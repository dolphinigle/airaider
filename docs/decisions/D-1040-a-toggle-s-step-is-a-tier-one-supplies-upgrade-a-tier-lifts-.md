---
id: D-1040
title: A toggle's step is a tier; one supplies upgrade a tier lifts a building's toggles; the War Room's and the office's W
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-1023, D-1026]
superseded-by:
evidence: []
sources: []
---

## Context

Balance pass 1 builds the toggle steps (D-1023, D-1024) and the War Room's and Contracts Office's toggles (D-1026). Four points were open in the rulings when the engine was written.
- D-1023 point 1 says a toggle's lowest step "is the toggle's own tier and gives +25%". Its consequences and the split (balance-numbers.md, "The target split over the sources") say a building at its peak runs 35 + 35 at Lv 16 and 45 + 45 + 45 at Lv 21. A tier-3 toggle starting at 25 would give 35 + 25.
- D-1023 point 2 says "the step to tier N is a tier-N upgrade on that building". It does not say whether each toggle has its own upgrade.
- D-1026 point 4 sets the War Room's W as "its squad's base WP". The quest reward is shown on the board before a squad is picked.
- D-1026 point 4 sets the office's W as "its side income at 0 Effectiveness". The engine holds no such number.

## Decision

1. **A step is a tier, and its size is the tier's.** Net 25 / 35 / 45% at the tier 2 / 3 / 4 step (`P.base.toggleNet`). A toggle starts at its own tier's step, so a tier-3 toggle starts at 35 and a tier-4 toggle has the one step, 45. This gives the split's 70 at Lv 16 and 135 at Lv 21 on the ledger's toggles as they stand.
2. **One upgrade a tier lifts every toggle of the building,** as a need's servings upgrade does for its goods (D-0931). "Fine supplies" (tier 3) and "Lavish supplies" (tier 4) sit on each building that has an output toggle of a lower tier. Each is priced as any other upgrade of its tier, Prestige included. The player then raises each toggle with its + on the building's card.
3. **The War Room's W is the base work of its squad as the company can field it:** the two best mercs by level, three once Squads of three runs, each at `workW(level)`. It does not follow the squad picked this week. The toggle's Effectiveness is then the same when the board is dealt, when the squad is picked and when the week runs, and the draw is paid every week the toggle is on.
4. **The Contracts Office's W is a number by its tier,** `P.base.officeW`. It starts at the key table's side incomes at each tier's middle level ÷ (1 + that row's Effectiveness): 2 / 6.2 / 18.3 / 34.6 WP. The balancer re-derives it.
5. **The step is stored apart from on and off** (`BuildingState.toggleLevels`), so a toggle switched off keeps its step.
6. **The screens say "its work before effectiveness"** for the base WP, since no screen says "WP".

## Consequences

- base.md "Toggles" and "Open details" read this way.
- `P.base.toggleMod` and `toggleInputShare` are gone. `toggleNet`, `toggleShown` and `officeW` replace them.
- A building whose toggles are both tier 3 (the Workshop, the Tailor, the Shrine, the Laboratory) runs 70 at tier 3 like the others. The Hunter's Lodge, with a tier-2 and two tier-3 toggles, runs 105 at tier 3; the ledger's tiers are the balancer's to move.
- The War Room's toggles cost their goods in a week with no quest. The player lowers or switches them off, as on any building.

## Options considered

- **A step counted from the toggle's own tier** (every toggle starts at 25): the literal reading of D-1023 point 1. It misses the split's totals, which the designer gave first.
- **An upgrade for each toggle's each step:** more purchases for the same control. The Needs screen, which the designer named as the model, has one upgrade a tier.
- **W from the squad picked this week:** the board's rewards would move as the squad is picked, and a week with no squad would hide the toggle's Effectiveness.
