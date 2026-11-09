---
id: D-0417
title: Weekly events implementation (D-0406): dealt at the start of each week before the board, type then target by fit, read by the other systems through one module
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0406 (accepted) fixes what the events are, the numbers (placeholders) and the director's shape. It leaves open where in the weekly path the roll happens, what "fit" and "none weight" mean in code, and how each system reads an event. These are engine choices.

## Decision

1. **Where.** `startNextWeek` calls `drawEvents` right after the week number advances and before `nextWeekQuest`, so the board, the Inn and the Market of the week already see its events. Weeks 1 and 2 are never dealt (newGame deals nothing). State is `s.events = { active, past }` (plain JSON: ids, the week, an optional note for one-shot gifts); the tables are code (`src/engine/events/data.ts`). `upgradeSave` adds the field to an old save.
2. **Randomness.** Only `s.rng`, in a fixed order: the bad roll (its chance, then type, then target), the good roll, then a forced pick. A seed and its commands replay the same events.
3. **Director.** Week 3 a scripted good pick (no none), week 4 nothing, week 5 a scripted bad pick, from week 6 two rolls (`P.events.perRollChance`: a bad and a good, each then a weighted pick among the type weights plus a `noneWeight` entry). The bad roll is skipped inside `spacing.badGapWeeks` of the last bad event and for `calmWeeks` after a hard week (`WeekLog.hard`: the run was wiped or failed, a merc was hurt or died, or gold below 0). If no event came in `spacing.maxQuietWeeks` weeks, a good one is forced. One event per target a week (a building, a need, `quest`, `market`, `inn`, `infirmary`); a target is not hit again within `targetRepeatWeeks`; an event dealt within `cooldownWeeks` has its weight times `cooldownCut`. The scripted week-5 event ignores the calm.
4. **Type, then target.** The design's weights (8, 6, 4, 3 ...) are per type; the director picks the type (a bad type's weight times `scarinessWeightCurve[scariness]`, a type with no target left or before its `minWeek` is out), then a target among that type's events by fit (0 to 1: a bad event needs a staffed building, a built need, a Market, an Inn that recruits, someone hurt; a good Output event on an idle building has fit 0.25; a free recruit and the Caravan want a free room). So 15 buildings do not make Output events fifteen times likelier.
5. **Reads.** Every effect is read through `events/read.ts` (no state change, no import of another system): `outputMult` scales the goods `produce` makes, never `base.output` (the building's work output, i.e. the Crafting desk's labour: crafts exempt); `drainMult` and `needFree` in `baskets`; `questStamp` stamps `foeMult`, `foeExtra` and `goldMult` on each board card when the board is made (so odds, foes and gold agree); `startHp` for Dread Fog (the run and the shown odds); `surgeonMult` in the Infirmary; `quietRoad`, `merchantStall`, `eventMarket` at the restock. Foes: `foeMult` scales the foes' HP and damage like a battle mod's threat; Blood Moon's extra foe grows the fight's totals so each foe keeps its strength.
6. **Need Met Free** waives the building's staffing (it must be built and not dark), switches every owned item ON whatever the toggle or the unit's access says, draws nothing, and counts each item at its tier points. The player's toggles are untouched, so they are back when the week ends. **Washed-Out Road** keeps every other ware (the plain recruit stays) and drops the premium tickets. **Travelling Merchant** gives a stall even with no Market, every ware at full size and without a Trader. **Visiting Surgeon** doubles both the Doctor's and the Patients' healing. **Wandering Sellsword**, **Mercenary Caravan** and **Found Cache** give an Unknown ticket at the Inn's floor-star odds (the reveal climbs the star), **Windfall Cart** a bundle of one of the base's goods worth `freeGoodsWp` WP.
7. **Flavour.** The title and a one-line flavour come from the table (the fallback in D-0406). No AI request kind was added: it needs a prompt, a checker and tests for a line the fixed table already supplies, and the AI is off in all balance work. The banner (effects and answer lines, with the player's own stock and people) is engine text, recomputed from the state each time (`eventBanner`, `bannerLines`).

## Consequences

Both UIs show the event states (review fix): the Market screens list the Merchant's stall with its Buy buttons even with no Market built and say "every ware sells with no Trader" instead of "small stock only" that week; the Needs screens show "met free" and "draws x2"; a need met free is not flagged NOT SERVED and not counted as lost in the away-cost preview, since it serves unstaffed. Tests in `test/event-screens.test.ts` (GUI screens render to static markup).

Balancer knobs: `P.events` (perRollChance, noneWeight, spacing, calmWeeks, scarinessWeightCurve, weights, minWeek, magnitudes, cooldowns). Tests in `test/events.test.ts`. The auto-player does nothing special: it reads the odds and stock as shown. The streams of every game change from week 3 (the event draws), so old bench numbers are not comparable.
