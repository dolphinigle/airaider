---
id: D-0422
title: Balance A: remove the blanket building Prestige, build the Prestige ladder, keep the Library staffed (D-0363, D-0366, D-0367; BT-001, BT-005)
status: accepted
date: 2026-11-07
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0101]
sources: []
---

## Context

D-0363 approved removing the blanket 3 held Prestige per standing building; D-0366 and D-0367 asked for a Prestige ladder (a 3★ recruit ticket first, around weeks 2 to 3, then frequent small gold, wood and captive-ticket rewards) with thresholds and quantities left to the balancer. The code still had `P.prestige.perBuilding` 3 and no ladder. Taking the 3 away alone broke the game under the auto-player: with no Prestige for a standing base, the only source is a staffed Prestige building, and (1) no starter was sure to hold Lore, the Library's Scribe skill, so a roster with no Scribe earned nothing; (2) the one Cook-Scribe went to the Mess Hall (Food ranks 96, the Library 94), the Library sat empty, held fell to 0 and nothing ever restarted (a seed sat 60 weeks at Prestige 0, Lv 1, 2,700 gold); (3) once the base had grown, held sat level with in use and a seed was 91% Prestige-walled for 100 weeks with 80,000 gold unspent. Implementation and number choices are the balancer's (D-0367).

## Decision

1. **Blanket Prestige removed** (D-0363): `P.prestige.perBuilding` 0; the "Buildings standing" source is not listed while it is 0.
2. **Offset in the real sources, not a new blanket:** a staffed Prestige building holds `14 x tier + 28 x sum W x mods / max slots` (was 10 and 20). Upgrades (1 each) and relics are unchanged.
3. **The ladder** (`engine/base/ladder.ts`, `P.prestige.ladder`): rung k sits at Prestige held `22 + 10 k + 0.5 k^2` (22, 33, 44, 56, 70, 85 ...). Rung 0 pays a 3★ recruit Unknown; rungs 1, 2, ... cycle gold (20 + 6 k), wood (6 + 2 k), a 2★ captive Unknown, gold, wood, a 2★ recruit Unknown. A rung pays once, on the weekly recount (step 3b), in order, so one big jump pays every rung it crosses; a fall in held takes nothing back (held is held, not accumulated). `state.base.prestige.rungs` counts paid rungs; a save without it counts the rungs at or under its held as paid, silently. The report lists each payment; the top bar (GUI) and the header (text) show the next rung and its reward from week one. Tickets carry `from: 'prestige'`.
4. **Starters:** `P.start.starterSkills` is `['Lore', 'Cooking', 'Leadership']` and a skill held only by the founder (who quests and whose Job idles) is handed to a starter who stays home. The staffed Library is the opening's first Prestige source (28 at W 1): rung 0 is the reward for building and staffing it, not for the starting base (held starts at 0).
5. **Auto-player (E-0068):** a Prestige building that holds up what is in use ranks `prestigeHoldSlot` 98, above the need servers (Food 96); a Prestige building's research or build ranks `ladderPush` 25 higher while the first 2 rungs are unpaid.

## Consequences

Measured in E-0101 (12 seeds x 30 weeks for the ladder, 4 seeds x 120 weeks for the pass lines): the first rung pays at the end of week 1 on every seed (the Library is built and staffed in week 1; the bench's player does not wait), rungs 1 to 4 in week 3 (the second Prestige building), then weeks 7, 12 and 15 (medians). Median held at weeks 5 / 10 / 20 / 30 is 71 / 109 / 164 / 277, against 60 / 85 / 156 / 276 with the blanket (that bench is the baseline of E-0101; the early weeks are higher because the auto-player now builds the first Prestige sources first), and 1,332 at week 120 against 1,073. Prestige is no longer the wall (6 to 13% of blocked weeks, was 8 to 37%); gold and goods are (30 to 56%, 32 to 61%). The first rung comes at week 1 rather than weeks 2 to 3, because a staffed Library alone is worth 26 to 28: raising `ladder.first` to about 30 moves it to week 2 to 3 but needs the second Prestige building, which the designer may prefer. design/balance.md and prestige.md are updated; the Prestige screen no longer lists "Buildings standing".

## Options considered

Keep a smaller blanket (1 a building): rejected, D-0363 removes it. Offsetting through `perUpgrade` 1.5: made every tier-1 upgrade Prestige-positive. A first rung at 25 to 30: the Library alone then falls short for a W 0.85 Scribe.
