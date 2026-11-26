---
id: D-1126
title: "Events part 1 built: conditions as one list, events with star and class through one postEvent, the forecast's rumours, the week's paper, the calendar with years, the director's reviewed pools"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-27
decided-by: claude        # the design is the designer's (D-1103 points 467-497; docs/design/events.artifact.html and its Event list tab, tools/event-list.py); how the engine does it, and the choices and placeholders listed below, are Claude's
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

D-1103 point 498: build v5's designed systems overnight. This is Events, part 1: the framework (conditions, events with a star and a class, one posting door, the forecast, the week's paper, the calendar with years) and the director's pools as the designer reviewed them (point 478: production, needs, quests, the Market and visitors, rumours, the calendar, the milestones). Part 2 (D-1127: threats, merc moments, company mood, the company's notices) builds on it. The designer, verbatim: "need classification i think? some are big events, some are minor like A and B becoming lovers and should not show as popup" (point 468); "yes forecast needs to always come true, and needs to be displayed in the "beginning of week" screen (new screen?), that list weekly events, etc, like a newspaper" (468); "i disagree with star determining class. they should be separate" (470); "i think we want an EFFECT system or something (pls name it), e.g., for example, say -50% production. thats basically a "debuff" affecting the company right? ... events SPAWN those, so its two separate mechs???" (472); "conditions: doesnt have the "whether it fades". moodlet giving thing is not condition" (476); "turning winter into an event/condition is a good idea ... for higher tiers, events should be "scary", like in rimworld" (478).

## Decision

Built as the Events page says. Code: `v5/src/engine/events/` (`data.ts` the tables, `read.ts` the conditions, `director.ts` the director and the week's start, `post.ts` postEvent, `paper.ts` the paper, the calendar view and the Conditions panel, `banner.ts` the headline popup), `types/events.ts`, `P.events` in `params.ts`, `calendar.ts` (dates), the CLI screens `paper`, `conditions`, `calendar` (`cli/screen.ts`), the web `screens/Paper.tsx`, tests `test/events.test.ts` (rewritten), `test/key-events.test.ts`, `test/event-screens.test.ts`.

**1. Conditions (one list).** `conditions(s, week)` is the list in force: name, buff or debuff, what it changes, its weeks, its source event. It is read, not copied: the director's and the milestones' events spawn theirs (each event row carries its condition), read off the events that happened (`s.events.active` this week, `past` before it), so the same condition again refreshes (its newest spawn's weeks stand) and different ones add up, never below zero. Winter is the calendar's condition (Winter Comes; the halt weeks); a relation event between two factions (D-1124) is listed as the factions' condition (+0.5 of their work a week, their 8-12 weeks). Any other system spawns one with `spawnCondition(s, id, weeks)` (refresh on the same id and target; part 2's door). What a condition can change: a building's goods (`outputMult`), a need's use rate (`drainMult`) or met free (`needFree`, the thralls' three included), the Market closed (`marketClosed`), the quests' foes, rewards (the card's loot budget), gold and the squad's starting HP, all quests or one region's (`questStamp(s, q)`, `startHpShare`). Moodlets stay their own system. The "why": `outputWhy` ("Shallow Vein +10%, Shaft Collapse −50%") on the CLI building card with the goods before and after, each quest card names its conditions (`Quest.conds`, CLI and web), the Needs line names the need's condition, the Market says MARKET CLOSED. The Conditions panel lists buffs and debuffs apart (CLI `show conditions`, web).

**2. Events and postEvent.** Every event row has its star (its size and its memory's rarity through D-1121's starTier) and its class (headline, news, notice) apart; a poster (director, calendar, milestone, relations, factions); its forecast; the condition it spawns; what it gives; its fixed title and line. `postEvent(s, {...})` is the one door: it writes the log entry (`s.events.log`: the paper and the calendar read it), its memory (kind `event`, the whole company or its people; a rumour and a Relationships notice write none, the notice's `tie` memory stands), one merc's comment on a headline (a merc at the building it bends, else one by hash) and the step's `event` line. Routed through it: the director's and milestones' events, the calendar's (Winter Comes 2★ headline, Spring Returns 1★ news, The New Year 1★ news), D-1123's `postRelationshipNotice` (its class and star: notices, the wedding a headline, Engaged/Divorced/Kin in chains news), D-1122's `deliverReward` (a lane gift: news, its star the prize's) and D-1124's `postRelation` (a relation event's forecast a 3★ headline, its start 3★ news, a conflict's end 2★ news, an alliance's 1★). `PostedEvent.deals` is the hook for part 2's work on the board.

**3. The forecast.** The director draws `P.events.leadWeeks` (2, the longest forecast) weeks ahead, each drawn week on its own dice stream (the seed and that week), into `s.events.ahead`; every bad event posts a Rumour (news, 1★, no memory: "Word is, next week: Shaft Collapse (Mine goods −50%, 1 week).") as far ahead as its forecast (1 week; the 4½★ catastrophes 2), and an event drawn always happens on its week. Good surprises stay hidden. A test plays six seeds for 120 weeks: every bad event had its rumour exactly its forecast before, and every rumour came true.

**4. The week's paper** (`paperView`, CLI `show paper`, web `Paper`): Front page (the week's headlines with their comment, then the news; a new year's first paper leads with "Year N in review"), This week (each condition with its answer: "Your Mine is staffed by Xiu Li; stock 12 coal."), Coming up (the next 6 weeks: rumoured events with their conditions, winter, spring, the new year, relation events starting or ending), Abroad (the factions' posts and the running relation events, before the Embassy too), In the company (the notices). The week's report is unchanged. The web shows one popup with all the week's headlines (the milestones' too: the separate key-event popup is no longer shown), then opens the paper; a week with no headline opens the paper straight away, once a week. The CLI board and base show the HEADLINES block and the paper's door.

**5. The calendar with years.** `dateText` "Year 2, Winter, week 3", `dateShort` "Y2 Winter 3" (the season's own week); the game opens Year 1, Spring, week 2 (D-0426's startAt 2). The date and the next threat (the soonest rumoured bad event or winter, `nextThreat`) on the CLI header and the web top bar; the calendar view (`yearView`; CLI `show calendar`, a 12-line list; web, 12 cells in four season bands): past weeks with their headline from the chronicle, this week's headline, the weeks ahead with what is announced, the long conditions' spans. The New Year's review: the year's rarest memories (`P.events.reviewLines` 5).

**6. The director's pools, as reviewed** (135 events): production 91 (the Event list's 12 buildings x 7, and D-1070's Apothecary, which the list leaves out: it keeps its four and takes the three new shapes), only on built buildings; needs 18 (the thralls' three only while thralls are held); quests 14 (Blood Moon foes +40% rewards +40%, its extra foe cut; Dread Fog half HP rewards +30%; six regional dangers foes +25% rewards +25% and six boons gold +25%, by the quest LOCATION's biome read from locations.json; Foul Weather, Favourable Omens, Hero's Welcome cut); the Market and visitors 12 (Market Closed, the stall empty for the week; Windfall Cart worth 1-2 mercs' WP a week at the world level, growing with Prestige; recruit, Material and captive tickets in a plain 2★, a rarer 3★ and a rare 4★ version, each needing its room, the Forge or a free cell; Refugees 2-3 recruits at the easy quests' odds; the Merchant, Caravan, Quiet Road and Found Cache cut); the calendar 3; the milestones 3 (The Inn Opens, The Warehouse Opens, The Embassy Opens: +10 favour with the faction of the race most mercs are, a random one on a tie; Market Day cut). The pacing is kept (two rolls a week, spacing, cooldowns, the calm, the scripted weeks 3 and 5).

**7. The auto-player** (`cli/policy.ts`, two habits of a sensible player, not tuned): it reads the paper, stocking each ration a week further (`HABITS.closedMarketWeeks` 1) when Market Closed is rumoured for next week; and a Food or Drink short of this very week's draw is bought with the winter keep too (the keep exists for food; seed 7 had held 128 gold for a 150-gold winter bundle while its company starved, and seed 6 lost three mercs to thirst). Over seeds 1-10 x 30 weeks one company still empties (seed 7: about 100 gold cannot buy the first winter's food at ×2; the old events' free-Food weeks had carried it), against none before: the opening's winter money is the final balance pass's (open question 3).

### Claude's choices (implementation and readings)
1. **Conditions are read off their events**, not kept as a second list (no state to drift; the prepared week carries them; a test that clears `s.events.active` clears this week's). Other systems' conditions go in `s.events.conds`.
2. **Two weeks ahead for every event** (the longest forecast), so one schedule holds the pacing rules; a bad event is drawn only as far ahead as its forecast reaches (none for the week itself on a catch-up draw).
3. **The calm** (no bad roll after a hard week) reads the last resolved week when a week is drawn, so it calms the week drawn then (two ahead): forecasts must come true, so a drawn bad event is never taken back.
4. **Market Closed never lands in a winter week** (D-0426's "no double halt", one rule): the Market is winter's answer for food. A first run had seed 7's company starve when it closed on the first winter week.
5. **"Rewards +N%"** scales the card's whole loot budget (gold half and pull) when the board fills it; `Quest.rewardMult`.
6. **A regional danger's sky:** Blizzard snowfall, Sandstorm sandstorm, Floods rain on its region's cards (presentation only, like Blood Moon's night and Dread Fog's fog).
7. **A milestone takes its target first;** a hidden good event drawn for the same target that week gives way (one event a target a week).
8. **The thralls' met-free** now meets the thralls' need (the old guard kept thralls out of Need Met Free; their needs have their own keys).
9. **A relation event is a buff** in the list (it brings more work).
10. **Comments with the AI off:** a template by what the event does ("The Mine will be slow this week. We can buy what we're short of."). The fixed line stands as the flavour.
11. **The prepared week (D-0721):** its start's posts are carried into the real log on adopting, and the start's memories are written once on the real state (`rememberStart`), since the copy's chronicle is dropped.
12. **Gift stars:** a lane gift's star is its unit's, a race blueprint 3★, a T5 blueprint 5★, a pull 1★.

### Placeholders (no formula; for the final paper balance pass), all in `P.events`
- `weights`: the new types' weights. Foul Weather's 3 went to `regionBad`, the Quest Boon's 3 to `regionBoon`; the free recruit's 2 and the free Unknown's 1.5 to the three free tickets' `freeTicket` 3.5; Refugees 2 (the Caravan's half of the cut Market-good 4); the new shapes one step scarier each at the existing mild-to-strong ratio 3/8: bad `outputHuge` 1.125, `outputDisaster` 0.42; good `outputHuge` 0.42, `freeTicketRare` 1.3, `freeTicketTop` 0.49.
- `minWeek`: −100% from week 15, the 4½★ catastrophe from 20, the good +100% from 15 (the existing gates' 10 / 15 / 20 steps).
- `scariness` (−100% tier 2, the catastrophe 3) and `scarinessWeightCurve` [1, 1, 1, 1] (the existing sketch's flat curve).
- `ticketSteps` { rare 1, top 2 } (a rarer ticket's star odds one or two difficulties above the board's hardest open one) and `ticketTier` { rare 2, top 3 } ("mid" and "high" Prestige as the tier of the world level the rungs reach).
- `reviewLines` 5 (display only).
- Claude's names for the Apothecary's three new events: Poisoned Stock, Herbalist's Year, The Apothecary Burns.

Every other number is the page's or a D-1103 point's (−10/−50/−100%, 4 weeks, ×2, +40%, half HP, +30%, +25%, 1-2 mercs' WP, 2-3 refugees, +10 favour, forecast 1 and 2 weeks, 6 weeks of Coming up, the 12-week year) or an existing param reused.

### Not built (part 1 scope or left)
- **The AI-written flavour line and comment:** no new AI call; the templates above stand (the AI-off path). A call needs its prompt and the zero-context reader check (AGENTS.md); left for a tone pass with the designer.
- **Conditions on the Inn's recruits and on one faction's quests:** no part-1 event uses them (Quiet Road is cut), so no stat was added.
- **"Late game mostly scary":** the existing scheme gives later gates and lower weights to the scary shapes, so the late pool holds more of them, but the bad and good rolls stay independent and their chances fixed; making the late game mostly bad by count needs a week-dependent weight, which no existing formula gives (open question 1).
- Threats, merc moments, company mood and the company's notices (part 2, D-1127), special quests' deadlines on the calendar.
- No browser check: the web screens only typecheck.

## Consequences

- Every seed's weeks move from week 2: the director's dice are their own stream now, so the board's week stream no longer feeds it, and the pools changed. The WP golden is regenerated (test/wp-golden.test.ts says why).
- The old one-week effects are gone: `merchantStall`, `quietRoad`, `eventMarket`, `foeExtra` from events (Blood Moon's extra foe).
- `calendarView().label` is the date ("Year 1, Spring, week 2"), with `short`.
- `ScreenName` gains `paper`, `conditions`, `calendar` (choice ids of the same names on the base, the board and each other; ARCHITECTURE.md).
- design/events.md (the old D-0406 page) lags; the Events page and this record are the build's truth.

## Open questions

1. Should the late game be "mostly scary" by count (a week ramp on the bad roll's chance or the good roll's), or is "scarier events come later and rarer" enough?
2. Should a forecast drawn before a hard week be calmed (taken back)? Built: forecasts always come true, so the calm shifts to the week drawn then.
3. The first winter on a poor opening: with the old pools' frequent free-Food weeks gone (Need Met Free is one of nine good types now), the auto-player's seed 7 cannot afford the winter stall. For the final paper pass (the opening's winter gold), not changed here.

## Sample for the designer

Text game, seed 1: `new --seed 1`, `auto --weeks 20`, then `show paper` (week 21, the first winter week), `show calendar`, then `auto --weeks 3` and `show paper` (the new year). Engine-written lines, the web screens show the same reads.

```
Y2 Winter 1 (Year 2, Winter, week 1) · NOW: Winter: no food is gathered (Farm, Pasture, Hunter's Lodge) until week 24, 3 weeks left
THE WEEK'S PAPER · Year 2, Winter, week 1 (week 21)
FRONT PAGE
  [BAD] Winter Comes ★★: The first snow falls. The fields, the pastures and the woods give no food until spring.
    Isabel Ashford: "Winter's here. I hope we stored enough food."
THIS WEEK (the conditions in force)
  + Cold war: +0.5 of the two factions' work a week (Merc loan requests) (6 weeks left; from Cold war between Wolfkin Tribes and Eastern Empire)
      Their quests and requests come more often (see the board, the Contracts Office and Factions).
  - Winter: Farm, Pasture, Hunter's Lodge: food goods −100%; the Market's food ×2 (3 weeks left; from Winter Comes)
      Food in stock: 6.1 vegetables, 0.7 fish; the Market sells food at ×2.
COMING UP (the next 6 weeks)
  Y3 Spring 1 (in 3 weeks): Spring Returns: Winter's condition ends
  Y3 Spring 1 (in 3 weeks): The New Year: Year 3 begins; Year 2 in review

CALENDAR · Year 2 (Year 2, Winter, week 1, week 21)
  Y2 Spring 2    week 13           headline: Windfall Cart
  Y2 Spring 3    week 14           headline: Market Closed
  Y2 Summer 2    week 16           headline: Overgrowth · Cold war (weeks 16-26)
  Y2 Autumn 1    week 18           headline: Flooded Yard · Cold war (weeks 16-26)
  Y2 Autumn 2    week 19           headline: Feast Day · Cold war (weeks 16-26)
> Y2 Winter 1    week 21           headline: Winter Comes · Cold war (weeks 16-26) · Winter (weeks 21-23)

THE WEEK'S PAPER · Year 3, Spring, week 1 (week 24)
YEAR 2 IN REVIEW
  Roxana Golzar and Jory Ember became rivals (a bad time at the base).
  Gunnar Koval joined the company: a 2★ recruit from the Market.
  Pell Crane and Isabel Ashford became friends (a good time at the base).
FRONT PAGE
  News: Spring Returns: The thaw comes: the gatherers bring in food again.
```

From the golden tests (`test/events.test.ts`, seed 7 with Shaft Collapse drawn for week 9): week 8's paper carries the rumour "Word is, next week: Shaft Collapse (Mine goods −50%, 1 week).", and week 9's front page "[BAD] Shaft Collapse ★★: The Mine is in real trouble this week: half of what it would make is gone." with Xiu Li's "The Mine will be slow this week. We can buy what we're short of." and This week's answer "Your Mine is staffed by Xiu Li; stock 12 coal." The Mine's card: "CONDITIONS on its goods: Shallow Vein +10%, Shaft Collapse −50% (its goods 2 → 1.2 at last week's work)". A regional danger: Blizzard and Blood Moon on a tundra card stamp foes ×1.65, rewards ×1.65; a marsh card only Blood Moon's ×1.4. The Embassy Opens on seed 3 (two easterners and an elf): "Eastern Empire favour +10 (The Embassy Opens): 0 → 10."
