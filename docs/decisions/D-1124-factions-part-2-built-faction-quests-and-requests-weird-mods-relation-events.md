---
id: D-1124
title: "Factions part 2 built: the faction-or-not roll on quest cards and office offers, leans, the free favour, the Favour loot row, weird mods, relation events"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-27
decided-by: claude        # the design is the designer's (D-1103 points 386-408, 429, 488-490; docs/design/factions.artifact.html); how the engine does it, and the readings below, are Claude's
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

D-1103 point 498: build v5's designed systems overnight. This is factions, part 2, on top of D-1122 (favour as a good, the Embassy, the ladder, the lanes, each faction's loot table): faction quests and requests, the free favour bonus, weird mods and relation events, as designed on the Factions page ("Faction quests", "How a faction deal is rolled", "Weird mods", "Relation events: six shapes", "Quests move favour") and ruled in D-1103 points 386-408, 429 and 488-490.

## Decision

**What is built** (`v5/src/engine/factions/deals.ts`, `factions/relations.ts`, `P.factionDeals`):

1. **The faction-or-not roll** (points 402, 405, 407; `rollDeal`). Each quest card the board deals and each Contracts Office offer first rolls whether it is a faction deal. At the cap the odds are 1 × 2/3 ÷ 4 = 0.167 a card and 1 × 1/3 ÷ 3 = 0.111 an offer (about one deal a week, quests to requests 2 : 1). Below the cap they are scaled by (the summed weights) ÷ 4. The faction is then picked by weight: 1 from favour 10, +1 at 40, 160 and 640, so 4 at the top (`dealWeight`). A faction below 10 deals nothing, and nothing is dealt before the Embassy. In both cases no die is drawn, so a game without factions plays exactly as before. The difficulty stays whatever the card rolled.
2. **Relation events add deals** (points 387, 390, 391, 405). A running event adds 0.5 deals a week, spread over this week's slots of its kind: military over the quest cards, trade over the office offers (dealt as a Supply), intelligence over the office offers (dealt as a Merc loan). One of its sides past 10 is picked at even odds; favour is ignored.
3. **Leans ×5** (points 401-402, 429; `leanPick`). Three rolls weigh the faction's favoured rows ×5: a check's skill among the curio's options (inside the check lean's existing squad, roster, any steps), a loan's skill, and a Supply's good. The weird mod's answer is leaned the same way (5 below). Difficulty, enemy type and starred mods are not leaned.
4. **Pay** (points 398-399, 402). A faction quest pulls its loot half from its faction's own table (`factionLoot`, D-1122), with the War Room's ticks as on any quest. That table gains a **Favour row** at Common, weight 1, which takes the budget left at 5 gold a point. The favour is given as the faction's favour good (a goods drop under its favour key). The **free favour** is stamped when the deal is made and paid on a win only, outside the budget: 10% of a quest's budget, 30% with a weird mod, 10% of a request's surplus S. A lost quest pays none and costs none, and leaving a card costs nothing. A faction request pays what it takes in gold (a Supply's goods at their worth, a loan's merc week) plus S as a pull from the faction's table, stamped when dealt. Its free favour is paid on delivery (a Supply) or when the loan is worked. Offers still stand one week.
5. **Relation splits** (point 489). While the deal's faction is a side of a running event, its free favour is scaled:
   - conflict: ×1.5 to the side and ×−1 to the other side (15% / 45% and −10% / −30%);
   - alliance: ×0.5 to each ally (5% / 15%).

   This applies to every deal of that faction during the event, whichever roll dealt it, and to its requests too.
6. **Weird mods** (points 402-407). Half of all faction quests (any difficulty) carry one, on top of every other mod and taking no counter slot. The answer is one of 26, the 17 non-battle skills and the 9 races, rolled with the faction's skills and race ×5. In the fight (`weirdMerc`, applied in `fightLine`), the squad deals ×0.6 and a merc that answers hits ×4 on top (×2.4). A skill answer fights at its ability level in X; a race answer hits with its own skill. The shown odds, the run and the auto-player's estimates all read it. The card says "needs: Negotiation" or "needs: an elf".
7. **Relation events** (points 387-393, 488; `relationWeek`, week step 7g):
   - Each week there is a 1-in-24 chance of a new event while fewer than 2 are forecast or running. Its pair is two factions in no event, and its shape is one of six (kind × stance), all at random.
   - It is forecast 3 weeks ahead (it starts the 4th week after the report that announces it) and runs 8-12 weeks (rolled).
   - When it ends, a conflict names a winner (flavour only).
   - Events run before the Embassy too, as news; their work is "no faction" then, which deals nothing extra.
   - The dice are their own stream (seed + week), never `s.rng`.
   - Every announcement (forecast, start, end) goes through one hook, `postRelation`. Today that hook writes a line in the week's report and an info event; the events system can re-route it to its paper and calendar.
8. **Debt reader** (points 488, 490): `factionsInDebt(s)` lists the factions at or below `P.factionDeals.debtLine` −10, for the events system's Debt Collectors.
9. **The card** (point 397). Every faction deal names its envoy:
   - The foot reads "Brought by Bryn, emissary of Elven Woods". The envoy's name is a hashed first name of the faction's race; the AI renames the envoy when it is on.
   - A request's client is the envoy: "Tiare, trade captain of Southern Isles, wants ...".
   - With the AI off, a faction quest's hook is a per-faction template in the style of the roster's sample line (`factionHook`).
   - With the AI on, the quest card call gets the faction's name, the first sentence of its story, how its work arrives, its voice and its sample line. It writes the hook in the envoy's voice and names the envoy (`envoy` field).
   - In the web board, a faction card gets a top band in its banner's two colours and its name, the foot, the weird mod and the favour. A "no faction" card stays plain. The web Contracts notice gets a faction line.
10. **Screens** (text UI):
    - The board card shows "Brought by ...", FACTION, the free favour (and the event's shape), and the WEIRD MOD with its answer and which squad mercs answer it.
    - Each office offer shows FACTION, its envoy and its free favour. Once factions are open, a factionless card or offer says "No faction".
    - The Factions screen (both UIs) shows each faction's deal weight, the deal odds now and at the cap, and the running and forecast relation events.
11. **Auto-player** (`cli/policy.ts`, a habit, not tuned): the free favour a quest pays to the faction it lobbies (`HABITS.embassyFaction`) counts its worth in gold toward the quest's value. A cost to that faction counts against it.

**Claude's readings and choices** (engine, not design):
- **Odds:**
  - The page's fixed per-slot odds (0.167, 0.111) hold whatever the board's card count. An event's 0.5 a week is divided by this week's actual slot count, so it really adds 0.5.
  - An event's deal picks the slot's kind (trade a Supply, intelligence a loan). An office that cannot deal that kind (tier 1, Supply only) takes none of an intelligence event's deals.
  - A faction is in at most one event at a time.
- **Free favour:**
  - Rounded to a tenth of a point (favour is fractional). Whole points zeroed the Lv 1 deals.
  - The event split applies to any deal of a side during the event, not only those the event dealt (point 489 says "a side's quest"). It applies to requests too, as one rule.
- **The Favour row:** weight 1 (a plain row) and price 1.
- **Weird mod:** a skill answer drops the improvised half. "Hits with its level in X in place of its battle skill" is read as X fighting as if it were the merc's battle skill. That matches the page's par-strength math (3 × 0.6 + 2.4). The fight trains X.
- **Relation event timing:** an event counts toward the cap of 2 from its forecast. Its id is `rel<week>`, so it never touches the shared id counter.
- **Hook templates:** the AI-off templates per faction are Claude's wording.
- **Prompt:** the quest prompt grew from about 95 to 156 words with a faction. A zero-context reader parsed it; it flagged that a model might copy the sample job, so the sample now reads "The voice in another job".

**Placeholders**: none new. Every number is from the page or a D-1103 point (0.167 / 0.111 derived from point 407's one a week, point 402's 2 : 1 and the page's 4 cards and 3 offers; ×5, 0.5, 0.6, ×4, 10 / 30 / 10%, ×1.5 / ×−1 / ×0.5, 1/24, 2, 3, 8-12, −10). The auto-player's lobbied-favour habit is a habit, not a game number.

**Not built:**
- **The Broker's Hall's captive and relic requests carry no faction.** They are standing, player-set requests, not rolled weekly. So the leans on a captive request's skill, race, trait and background and on a relic request's Style have no deal to lean yet, and an intelligence event's "captive sales" and a trade event's "relic requests" are dealt as office loans and Supplies only.
- **Faction rewards' recruits and captives:** they are of the faction's race (D-1122), but their traits and backgrounds are not leaned to its favours.
- **Other pieces:** the gpt-image card art, debt raids (the events system's) and relation events' effects beyond work and favour.
- **No browser check:** the web panels only typecheck.

## Consequences

- With no faction at favour 10 or more, the board and the office draw exactly as before. Relation events use their own dice. So a game without an Embassy plays unchanged, and so does the WP golden test (the full suite passes).
- `fightLine` takes the quest's weird mod. Anything that builds a fight line from a quest should pass `q.faction?.weird`.
- A loan offer can now carry stamped `pay` (a faction loan). `payWords` and `resolveContracts` read it.
- design/: the Factions page needs no change; the readings above are on record here.

## Open questions

1. Should the Broker's Hall's captive and relic requests also roll faction-or-not? If so, its standing requests add to the one-a-week total.
2. Should the event split scale requests too, as built, or only quests (point 489 names quests)?

## Sample for the designer

Seed 7 auto-played to week 41, then given the Embassy, favour (Elven Woods 170, Orc Horde 45, Western Kingdom 650, Eastern Empire 12), a running War (Elven Woods vs Orc Horde) and a forecast Trade alliance (Western Kingdom and Southern Isles). From `show board`, `do q3 a1 a3 ok`, `do end yes`, `do goall`, then `show factions`:

```
 Q3 EASY · Clear the forbidden library · Lv 3 · squad 2 · target Power 43 · Gargoyles · weak Physical (x2), resists Lightning
     By royal decree of His Majesty the King: the company is hereby called upon to clear the gargoyles from the forbidden library. A fitting reward shall be paid.
     Brought by Gareth, knight of the court of Western Kingdom. FACTION Western Kingdom · free favour on a win: +2.1 Western Kingdom favour, +2.1 Southern Isles favour
     WEIRD MOD (needs: Negotiation): the squad deals 40% less damage; a merc with Negotiation hits x4 (x2.4 in all), fighting at its Negotiation level · your answers: Sela Thorne
(an earlier week's cards in the War)
     Brought by Ines, emissary of Elven Woods. FACTION Elven Woods · free favour on a win: +7.9 Elven Woods favour, −5.3 Orc Horde favour (War)
     WEIRD MOD (needs: a wolfkin): the squad deals 40% less damage; Wolfkin mercs hit x4 (x2.4 in all) with their own skill
     REWARD on a win: 77 gold + 5 Elven Woods favour   (the Favour row: favour converted from the budget)

The run (Sela Thorne: an improvised Smithing fighter, Power 8, answering with Negotiation):
    Sela Thorne    dealt    89 · taken    21 · healed    0 · HP 78/99
Quest over: win, 50 gold banked, 0 drops.
Western Kingdom favour +2.1 (Clear the forbidden library): 322.7 → 324.8.
Southern Isles favour +2.1 (Clear the forbidden library): 0 → 2.1.
  HOME Sela Thorne · 👑 MVP · 75% of the damage · 2 kills
    Sela Thorne: Negotiation +1.6 (fight), 4/5

show factions:
Work: each quest card (16.7% now, 16.7% at the cap) and each Contracts Office offer (11.1%, 11.1% at the cap) may be a faction's; a faction's pick weight is 1 from 10, +1 at 40, 160, 640. A won faction quest pays 10% of its budget as free favour (30% with a weird mod), a request 10% of its surplus.
Relation events (at most 2 at once; about one in 24 weeks):
  RUNNING War: Elven Woods and Orc Horde, weeks 41-50, 2 left. Both sides bring combat quests; a side's quest pays its faction 15% of a quest's budget (45% with a weird mod) as free favour and costs the other side 10% of a quest's budget (30% with a weird mod).
  RUNNING Trade alliance: Western Kingdom and Southern Isles, weeks 45-55, 7 left. Both sides bring Supply requests; an ally's quest pays each ally 5% of a quest's budget (15% with a weird mod) as free favour.
2. Western Kingdom [banner #1f3a5f / #d9b44a: a gold lion on blue] · Western human · favour 283.7 · deal weight 3 (worth 141.8 WP) · step 160, next 320

From the golden tests (test/faction-deals.test.ts), relation news on seed 5:
week 14: News: Northern Jarldom and Western Kingdom are heading for a military alliance; it starts in week 18 and lasts to week 27. Both sides will bring combat quests.
week 17: News: the military alliance between Northern Jarldom and Western Kingdom begins next week (to week 27).
office: Tiare, trade captain of Southern Isles, wants 1 wood for 13 gold.   (FACTION Southern Isles · free favour when done: +0.1)
```
