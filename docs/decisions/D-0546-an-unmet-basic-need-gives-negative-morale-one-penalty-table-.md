---
id: D-0546
title: "an unmet basic need gives negative Morale: one penalty table for Food, Drink, Hygiene and Clothing"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-11
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # widens D-0307's Food penalty (D-0449 item 3, D-0456 item 2) to the other basic needs; Food itself is unchanged
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0194]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Claude described to the designer what a shortage does today: only "no Food" costs Morale (D-0307, P.morale.foodPenalty −2, kept by D-0449 item 3 and D-0456 item 2); a Hygiene or Clothing shortage (and a Drink one, apart from the leave ladder) only meant "no Morale from that need". The designer replied (2026-11-11), verbatim:

> agree, it should give negative morale when unfulfilled

So an unfulfilled basic need gives negative Morale, not just zero. The designer gave the ruling; the build readings below are Claude's (the coordinator's brief: one rule, one table, prototype-small), so the record is `decided-by: claude`.

## Decision

1. **One table** replaces `P.morale.foodPenalty`: `P.morale.unmetPenalty = { Food: 2, Drink: 2, Hygiene: 1, Clothing: 1 }`, the Morale a merc loses for each of those needs its week leaves unmet. Food keeps today's 2; Drink 2, Hygiene 1 and Clothing 1 are starting values for the balancer.
2. **Unmet means the merc got none of that need's goods this week** (its goods all out of stock; a merc on a ration draws the tier-1 good whatever its ticks, D-0450's floor). A ration drawn before the need's building stands counts as met (D-0451: no building is not a shortage, only no goods), so the opening weeks carry no new penalty. Met free (D-0406) is met; any Morale from the need is met.
3. **Food keeps its own reading, unchanged:** Food is unmet whenever it gives no Food Morale, the ration eaten before the Mess Hall serves included (D-0307, D-0449 item 3 "stays as it is", D-0456 item 2). Claude kept it so the brief's "today's Food behaviour is unchanged" holds and the opening's first Morale step (the Mess Hall lifting a merc from −2 to Lv 2, BT-002) stays. Applying rule 2 to Food too would be the one-rule version; it is a design change to the opening and is left to the designer.
4. **Medicine has no penalty** (not in the table): its shortage already has its own effect, the wounded do not heal (D-0451), and the rule would not fit "a wounded merc with no Medicine" trivially. Entertainment has no ration and no penalty.
5. **Thralls: no change.** They draw no basic rations (only their dreads) and take no penalty.
6. **Engine:** consumeNeeds records each merc's unmet needs (`Merc.unmet`), setMorale subtracts the table for each, and every read goes through it: moraleParts (`unmet` replaces `food`), the projection (previewWeek's `unmet`, previewMorale), moraleSources (one penalty row a need, "No Drink −2", "No Clothing −1", after the positives), the Needs screens (GUI and text: an "UNMET this week" note naming the mercs), the merc card's own-Morale line, and End week and the Week plan (an "unmet: Drink −2 Morale (…)" clause on the existing short-for-the-needs warning; no new warning kind).
7. **No new leave rule:** only Food and Drink make a merc leave (D-0426, D-0449); the penalty is Morale only.
8. **The auto-player** (a sensible player): it bought a Hygiene or Clothing ration at the Market only once the need's building stood, because the shortage "cost nothing" (D-0458). It now buys them like the other rations (`rationBuyFor`), since the shortage costs Morale.

## Consequences

- Morale-economy change: benched in E-0194 against main.
- Design pages base.md, mercs.md and balance.md state the table; the Food line is the table's Food entry.
- No save migration (D-0498): an old save's mercs have no `unmet` until their first End week.

## Options considered

- Penalty when the need gives no Morale (rule 3 for every need): rejected, it would give −1 Hygiene and −1 Clothing from week 1, before any building, against D-0451's "rations before the building count as fulfilled".
- Rule 2 for Food too: the simplest single rule, but it removes the opening's Food penalty (a design change to the opening); open for the designer.
- A Medicine penalty for a wounded merc with no Medicine: not taken, its own shortage effect already covers it.
