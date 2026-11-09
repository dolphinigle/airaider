---
id: D-0474
title: X3 build readings: Skill Star-up at the Library, half a star a step for gold and the cost-rung goods, the auto-player's sink and the BT-012 bench columns
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0131]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0468 (designer, accepted 2026-11-08: "players HATE replacing units", "the fun is seeing them grow. the GROWTH is hard") makes Skill Star-up (D-0308) the path that keeps any unit worth keeping: "Skill Star-up (D-0308) and training give a path for any unit, so no low-star unit is a dead end". D-0308 Q9 had deferred it ("defer postgame"); D-0464 listed it as an open hole: "built now or later, its price (gold and goods, not Prestige, each step dearer), and whether it can lift any skill". The night run's stage X3 builds it on top of X1 and X2 (D-0472, D-0473). The decisions leave the unlock, the step, the numbers and the auto-player's habit open; these are the engine's readings (implementation choices; every number a placeholder in `P.starUp` for the balancer, BT-012).

## Decision

1. **The step is half a star**, the stars' own step (1★ to 5★ in half steps, D-0291), one skill at a time, up to 5★ (D-0298's note on a Skill Star-up: "raises a skill +½★"). The UI line reads "Raise Doctor to 3★: cost".
2. **Any held skill** of a merc or thrall, common skills at 1★ included (D-0464's "whether it can lift any skill": yes, the simplest reading of D-0468 item 3). Not a skill the unit lacks. **Captives in the pens have none:** they are stock to train and sell (D-0428), not grown units, and a star-up there would only be a sale-price arbitrage.
3. **The Library unlocks it** (`P.starUp.building`). Of the two buildings named for the stage, the Library is the natural home (learning) and is on every player's path (bought in week 1 or 2); the Training Pit belongs to the semi-optional Captives group (BT-011), so a player who ignores the pens would have no path, against D-0468.
4. **The price is gold and goods, never Prestige, each step dearer:** gold `P.starUp.gold` 80 for the step to 1½★, × `goldGrowth` 1.6 each half star above (80, 128, 205, 328, 524, 839, 1342, 2147); goods `P.starUp.wp` 4 WP × `wpGrowth` 1.6 the same way (4 to 107 WP), paid in the base's cost-rung materials (`P.base.costMaterials`) of the target's tier: 1½–2★ T1 wood, 2½–3★ T2 wood, 3½–4★ T3 planks or stone, 4½–5★ T4 iron or clay. It is a base `Cost` (prestige 0), paid with base's `pay` and checked with `shortOf`, so its words are `costText`'s. Nothing refunds it (D-0308 Q28).
5. **The skill keeps its level and XP** (D-0298's note: "the skill keeps its level, unlike v4's merc Star-up"); the star lifts its soft cap and its XP rate past the cap and its worth (`unitWorth`). The unit's star follows as a readout (D-0464 item 2), and the art follows the highest-star skill (artKey). A battle skill's ability and mods were dealt once at the reveal and stay; weak abilities keep their base skills.
6. **Choices and screens:** on a merc's or thrall's card in planning, `su<k>` (k: the skill's place in ALL_SKILLS) is listed only when its step can be paid; `starUpRows` gives every row with its cost and why it waits (opens with the Library, short of gold or goods) for both UIs: the CLI merc card prints them, the GUI's merc card has a Skill Star-up box under the skills table. Event `starUp` (with its gold), tally `starUp` (the bench counts it as small progress: it is capped at 5★, not an endless buy).
7. **The auto-player** (`starUpAct`, after the Market and before the output boosts: those pay back gold, this grows the units) raises a **used** skill (its Job's skill or a battle skill it fights with, `lessonWeight` 2+) whose BASE level is within `HABITS.starUpCapGap` (2) of its star cap, the cheapest step first and a skill at its cap first. Gold kept: the gold reserve, the ration base's, a pinch's next source's, `HABITS.starUpKeepWeeks` (2) of wages, and the top goal's gold, except for a skill at its cap while the top goal is not short of gold (the star stops that skill now, so it is bought like a goal). Goods kept: the top goal's own materials and a pinch's next source's (`keepsGoods`). Measured (seeds 1-4, 60 weeks): keeping the top goal's gold always and 6 weeks of wages bought none; keeping it only while saving and 4 weeks bought 5-15 a seed but cost 3 to 7 Prestige rungs by week 60; the chosen rule buys 5 / 10 / 6 / 8 and costs 0 / 2 / 0 / 0 rungs.
8. **Bench (BT-012):** a "Units are grown, not replaced" section per seed (star-ups and their gold, share of the gold spent at home, first week, target stars; the starting roster alive at the end and questing in the last 10 weeks; dismissals; deaths) and the median table's `stUp stUpG`.
9. **Saves:** no new state field (a tally key and an event only); old saves load as written (D-0449).

## Consequences

- mercs.md gains "Skill Star-up" and build checklist item 29, and drops it from "Not in v5"; combat.md, loop.md and quests.md drop their "later" lines; balancer-todo.md BT-012 records the tooling and the first read; ARCHITECTURE.md the ids, hooks, tally, auto-player and bench.
- The price and the habit are the balancer's (BT-012). The first read shows mostly 1★ common skills raised to 1½★ (workers at the Work Yard and the Farm), few battle skills: the habit may want a fighter's battle skill first.
- If the designer wants Skill Star-up held to after v5 as D-0308 Q9 said, `P.starUp.building` can name a building never built, or the choice can be removed; nothing else depends on it.

## Options considered

- The Training Pit as the unlock: semi-optional (BT-011), so the ignoring player could never grow a unit; rejected.
- A whole star a step: twice the jump, and the half-star cap table would skip rows; rejected for the stars' own step.
- A Prestige part in the price: ruled out by D-0464's frame ("not Prestige").
- A per-skill goods list (herbs for Doctor, iron for a weapon skill): more rules for the same sink; the base's cost-rung ladder already scales goods by tier.
