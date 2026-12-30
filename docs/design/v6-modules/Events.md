# Events

*On paper, before any code (E-0752). What a page holds: [README.md](README.md). Where a line and [v6-rules.md](../v6-rules.md) disagree, the rules win. "v5 `x`" means a file in `v5/src/engine`; "`P.x`" a key in its `params.ts`; "the list" is `experiments/E-0553-*/table/final`, counted by hand for this page. A bare number is a point of D-1103.*

Uses: all modules above it in the foundations' table.

## 1. In one sentence

Every week the newspaper brings one kind of news: what must come (raiders, debt collectors, runaways), else the next in the queue, else one at random, and each does something to the company; **the player never chooses anything in it** (D-1261).

## 2. Owns

| Part or table | Fields | Why it is kept |
|---|---|---|
| `Queue` (by number) | the event, or the group it is drawn from; who and what it is about (faction, second faction, tier, epithet, unit); the week it came in | waits for weeks |
| `Shown` (by number) | week, event, which of its stories, cast (`A`, `B`), faction, good; what it did, in amounts | "not again for 20 weeks"; the paper and the Library's Journal chapter |
| `Running` (by number) | the effect, whom or what, how much, from week, to week | bonuses that hold for the week |
| `Threats` (by number) | kind (raid, debt, escape), who, the quest card's id, last week, how it ended | the card is Quests'; what follows is here |
| `Clocks` (part) | the week the next raid comes, or none; the week of the last escape | thrown once, then waits |

## 3. Commands

**None.** The player answers by playing: takes the quest card, guards the fort, pays the debt with favour.

## 4. Calls

| Call | Does | Who asks |
|---|---|---|
| `Enqueue(event or group, about)` | puts it at the end of the queue | own ears |
| `NewsOf(week)` | the stories of the week with cast and effects | Records, Views |
| `ThreatsSettled`, `RunningOver`, `ThreatsComing`, `EventsCome` (change) | part 8 | Week |

**Its own words** for the shared languages are in part 9: conditions `BuildingJustOpened`, `DayIs`, `RaidIsComing`, `RaidWasLost`, `JustEscaped`; effects `BonusForAWhile`, `Escape`.

## 5. Facts

| Tells | With |
|---|---|
| `EventCame` | event, story, slot, cast, what it did |
| `EventEffectOver` | what ran out |
| `RaidWarned`, `RaidCame`, `DebtCollectorsCame`, `UnitEscaped` | who, the card, its last week |
| `RaidHit` | gold asked, gold taken, Morale |
| `UnitLost`, `UnitCaughtAgain` | unit |

**Hears from below,** and only writes a row in `Queue` or `Threats`:

| Fact | From | Enqueues |
|---|---|---|
| `BuildingBuilt` | Fort | the building opens (Embassy, Warehouse, Prison, Inn); others are small news of Records |
| `TierReached` | Prestige | that tier's event |
| `FirstReady` | Factions | that first time; `mayraid` |
| `RelationBrews`, `RelationDue`, `RelationOver` | Factions | brewing, start, end |
| `EpithetEarned`, the first of its kind in this game | Epithets | that epithet's event |
| `WeddingDue` | Relations | the wedding of these two, by their peoples (45); the player's own to the front of the queue. Effect `Marry` |
| `PregnancyDue`, `BirthDue`, `BirthdayDue`, `ReturnDue` | Relations | that event, by the parents' peoples (81), the child's gender and people (18), people (9), gender and people (18). Effect `ChildGoesOn` |
| `QuestGone` | Quests | a threat's card was won, lost or left |

## 6. Numbers others may raise

| `Stat` | Basis | Limits | Who raises it today |
|---|---|---|---|
| `EscapeGap` | 36 weeks | none | three upgrades of tier 3 (Torture Chamber, Pillory Hall, Watchtower): +12 each |

**What Events raises in others,** while a row in `Running` holds:

| Effect | Whose `Stat` | Limits |
|---|---|---|
| a building's output | Work's `OutputTimes`, whom = the building: any building where people work (a farm, the Embassy, the Inn ...). It multiplies what comes out after Effectiveness; it is never added to Effectiveness (D-1103 point 3985) | never below −100% or above +300% |
| somebody's work | Work's `UnitWork`, whom = one, two, mercs, thralls, squad, guards, everybody | the same |
| a need free, slower, faster | Needs' `Takes`, whom = mercs or thralls; free: Needs' `MeetFree` | not below 0 |
| a quest's pay; stronger foes for more pay | Quests' `QuestGold`; `FoeHp` and `Reward` | the card is dealt with it |

## 7. Worked out

| Value | Of |
|---|---|
| `Worth(star)` | rule 11: 3 / 6 / 12 / 25 / 50% of the company's week |
| `RaidClockRuns`, `MayRaid` | rules 15, 19 |
| `EscapeOpen` | rule 20 |
| `QueueLength` | for tests; the player isn't told what waits *(Claude's)* |
| `Fits(event)` → who could be `A`, `B`, which faction, which good | its conditions |

## 8. In the week

| Step | What | After | Dice |
|---|---|---|---|
| `ThreatsSettled` (end of the week) | a card won, lost, or left on its last week: rules 16 to 21 | the quest is home, wages paid | no |
| `RunningOver` | effects whose last week this was go | all that read them | no |
| `ThreatsComing` (next week) | raid clock, debt collectors, escapes | the new week began; Factions, Prestige and escapes' numbers stand | yes |
| `EventsCome` | rule 1; each does what it does, at once | `ThreatsComing`; before Quests deals its board and Trade its requests | yes |

**None of them is in the forecast.** What a running effect does to this week's output is in it, since it was shown when the week began.

## 9. Content

| Table | Rows today | Fields |
|---|---|---|
| `four.jsonl` | 5,759: 61 must, 355 queued, 5,343 random | id, slot, star, good or bad, conditions (`when`), effects (`does`), four stories |
| `one.jsonl`, queued part | 369: epithets, brewing and others | the same with one or two stories |
| `fame.jsonl` | 342: tiers 2 to 20 × 9 countries × kind faction or other | tier, country, stories |
| `one.jsonl`, small news | 747 | **Records'**, not here |
| Sizes by star | below | today in v5 `data/events-list.json` |

A story: who it is written for (men, women, both; `A` and `B` a man or a woman), title, text, picture, each one's face. **Cast:** none (whole company), `A`, or `A` and `B`; each a merc or a thrall. (No captive, 1632.)

**The conditions these rows use** (0 to 6 a row, mostly 1 to 4). They are the words of the shared language; the number is how often.

| Word in the list | Asks | Values | Word in v6, and its owner |
|---|---|---|---|
| `kind` 4,941 | what `A`, `B` is | merc, thrall | Units `StandingIs` |
| `past` 1,722 | background | 38 | Units `HasBackground` |
| `personality` 1,179, `temper` 73 | trait | 24, 4 | Units `HasTrait` |
| `body` 557 | body, looks, type, mark | 26 | Units `HasTrait` |
| `disposition` 514 | a thrall's | 34 | Units `HasDisposition` |
| `people` 365, `have_people` 39 | race of `A`; any here | 9 | Units `IsOfPeople`, `PeopleHere` |
| `job` 418 | works at | 42 buildings | Work `WorksIn` |
| `life` 183 | in the squad, new here, no work this week, on a loan, in a lesson, has a job; high or low spirits; levelled up, master of a skill, five stars, first kill; badly hurt, knocked down on the quest; a year here, only one of their people; escaped | 18 | Quests `WasInSquad`, `FellOnQuest`; Units `IsNew`, `HereForWeeks`, `JustLevelledUp`, `HasMasteredSkill`, `HasStars`, `IsHurt`, `OnlyOneOfTheirPeople`; Work `HasJob`, `IsAwayFor` (a loan); Training `IsInLesson`; Needs `SpiritsAre`; Epithets `FirstKillJustNow`; own `JustEscaped` |
| `epithet` 271 | was earned, first time | 106 | Epithets `HasEpithet` |
| `bond` 110 | `A` and `B` are | friends, best friends, rivals, sworn enemies, lovers, engaged, married, exes, siblings, parent and grown child | Relations `AreTied` |
| `building` 189, `opens` 24, `switch` 99 | stands, opens now, a toggle is on | 51, 4, toggles | Fort `BuildingStands`, `ToggleIsOn`; own `BuildingJustOpened` |
| `have_thralls` 52, `many_thralls` 77, `captives_in_training` 47 | | | Units `PeopleHere`; Captives `HoldsCaptives` (in training) |
| `stock` 47, `gold` 25 | low, high; rich, nearly broke | goods | Stock `RunsLow`, `HasPile`; Needs `IsRich`, `IsNearlyBroke` |
| `use` 109, `need` 41 | a need is met with this good; goes well or badly | | Needs `GoodIsUsed`, `NeedIs` |
| `quest` 188, `quest_at` 360, `quest_against` 83 | this week's, won, lost; the place; the enemy | 360, 27 | Quests `QuestWas`, `QuestWasAt`, `QuestWasAgainst` |
| `season` 204 | | 4 | Calendar `SeasonIs` |
| `weather` 22 | where this week's quest was | 11 | Quests `QuestWeatherWas` |
| `day` 29 | holy day, feast, fight night | 3 | own `DayIs`, always true: no such day exists in the game, the event itself says it is one *(Claude's)* |
| `land` 140, `region` 18 | the fort's land kind, its country | 14, 9 | Factions `LandIs`, `CountryIs` |
| `favour` 90, `debt` 9, `envoy` 11 | of faction `f` | hates us, cold, friendly, trusts us, honours us | Factions `LikesUs`, `MayCollect`, `SendsFirstEnvoy` |
| `relation` 162, `brewing` 60 | between `f` and `g` | six shapes | Factions `InRelation`, `RelationIsBrewing` |
| `famous` 25 | tier | | Prestige `TierAtLeast` |
| `raid_coming` 30, `raid_lost` 12 | by whom | 6 raiders | own `RaidIsComing`, `RaidWasLost` |

**The effects** (1,072 rows have none, 54 two, one nine). None names an amount: rule 11 works it out.

| Word in the list | Does | Word in v6, and its owner |
|---|---|---|
| `good` 2,538, `gold` 503 | up or down; one named good | Stock `Gain`, `TakeUpTo` |
| `work` 679, `output` 101 | a week's work or output, up or down | own `BonusForAWhile` on Work's `UnitWork` or `OutputTimes` |
| `need` 230 | free, faster, slower | Needs `MeetFree`; own `BonusForAWhile` on Needs' `Takes` |
| `morale` 453, `terror` 161 | a mood for one, both, mercs, thralls, squad | Needs `GiveMood` |
| `bond` 203 | become friends, lovers, rivals | Relations `BecomeTied` |
| the family events (171, being written) | a wedding; a child's next stage | Relations `Marry`, `ChildGoesOn` |
| `xp` 167, `training` 38 | skill or merc XP; captives' training sooner or later | Units `GiveXp`, Captives `AddObedience` |
| `recruit` 126, `captive` 98, `relic` 66, `lootbox` 71 | one, unopened | Finds `AddCovered` |
| `skill_item` 37, `potion` 31 | one | Items `GiveItem` |
| `quest_pay` 126, `quest_harder` 8 | this week's quest | own `BonusForAWhile` on Quests' `QuestGold`; on `FoeHp` and `Reward` |
| `quests_harder`, `quests_weary` (new, point 3971) | all quests: foes +40%, pay +40%; the squad starts at half health, pay +100% | own `BonusForAWhile` on Quests' `FoeHp`, `StartHp`, `Reward` |
| `land_harder`, `land_pay` (new, point 3971) | quests in one land, which the game picks and the text names as `{land}`: foes +25%, pay +25%; gold +40% | the same on that land's cards; Quests `EnsureLand` |
| `extra_quest` 82, `raid_quest` 10 | a card beside the board, with a sure reward; a raid's card | Quests `AddCard`, Trade `AddRequest` |
| `favour` 103, `blueprint` 23, `may_raid` 3 | one faction, any, the country's, all nine | Factions `AddFavour`, `GiveFirst` |
| `escape` 8 | `A` is gone, a card to catch them | own `Escape` |

## 10. Rules and tests

Every worked example is worked out by hand from the code, the list and its numbers.

**Which event comes** (3433)

1. **At the start of the week the first line that gives something wins:** every MUST that is due, together; else the first in the queue; else one at random. *Test:* a raid and an escape due, three in the queue: both are shown, the queue still holds three.
2. **MUST never waits. The queue is first come, first shown;** what comes in during the same week in this order: a building opens, the Embassy opens, a new tier, a faction's first times, a faction may raid, brewing, start, end, an epithet, a wedding, a child's event. *Test:* tier 3 and an epithet in one week: the tier this week, the epithet next.
3. **What an event brings comes with it, never before.** (3435) *Test:* the first gift of the Elves is ready in week 12, two others wait before it: the chest lies in Fortune in week 15, not earlier.
4. **When its facts are gone by then, it is dropped; what it held is handed over anyway, but never a wedding or a child's step** *(Claude's; "do whatever is simplest", 3435)*.
5. **In the year's first week (`FirstWeekOfYear`) only a MUST comes.** The queue waits, nothing is thrown. (3419, 3434)
6. **At random only from Prestige tier 4 on, by the highest tier reached** *(highest: as v5's `reached`)*. (1631)
7. **After an event that lasts several weeks the next week has no queued and no random one.** (1631) *It acts on those of 3★ and more that rule 12 lets last.*

**A random one**

8. **Star: 50 / 25 / 12 / 6 / 3% for 1★ to 5★, and 4% nothing. Good 60%, bad 40%.** (`listShares`, `listGood`) Then all of that star and side in an order thrown by dice; the first that fits. None fits: the other side; then a star lower. (v5 `list/fire.ts`) *Test:* 5★ bad and none fits, 5★ good fits: that one.
9. **It fits when all conditions are true and its cast can be found; and it is not one shown in the last 20 weeks (1★, 2★) or 50 (3★ to 5★).** (`listRepeat`) Also: a good is given only when a building that makes it stands (Work's `CanBeMade`; 1633); something is done to a building, need or job only while it is there (1557); a faction only once the Embassy stands (1579); **two become friends, rivals or lovers only when they are already halfway there** (3863; Relations). *Test:* a 1★ event of week 10 may come again in week 30. **The avatar, their Love Interest and their spouse are never cast in a role marked as romantic** (4001; [E-0767](../../../experiments/E-0767-which-event-roles-are-romantic-so-that-the-player-s-own-char/README.md) `roles.json`: `roles` says which of `A` and `B`; `stories` which stories of an epithet's event the avatar never gets). **Whoever is cast as lovers or a couple passes Relations' `MayPair`.** Both go into the event's row when the list is made into the game's content.
10. **Which of its four stories: by the sexes of `A` and `B`:** two men the 1st, two women the 2nd, a man and a woman the 3rd, a woman and a man the 4th. **With `A` alone** one other is drawn and counts as `B`; **with nobody** two are drawn. So a man alone gets the 1st or the 3rd. (1586, 1754) Which story of a new tier comes hangs on the country the fort stands in and whether its faction likes us (3322, FT-128).

**How much**

11. **1★ to 5★ are worth 3 / 6 / 12 / 25 / 50% of the company's week.** The week C in WP: 11 / 85.5 / 283.5 / 859 at level 3 / 9 / 14 / 19 and between them along straight lines on a log scale (v5 `list/give.ts` `companyWeekAt`); the level is that of the world. Gold × 10; goods ÷ the good's value; favour ÷ 0.5. *Test:* level 9: 1★ gold 85.5 × 3% × 10 = 25.65, so 26; 2★ favour 5.13 ÷ 0.5 = 10; 2★ goods 5.13 ÷ 0.19 = 27. Level 14: 3★ gold 340.
12. **What acts for a time has a size by star,** below. *(The table worked out in v5 from rule 11's shares; it stands, 3863. About 30 new texts from 3★ up say "this week" where the effect lasts longer: the words are to be mended, C46.)*

| | 1★ | 2★ | 3★ | 4★ | 5★ |
|---|---|---|---|---|---|
| a building's output | 10% | 100% | 80%, 2 weeks | 100%, 3 weeks | 100%, 6 weeks |
| one unit's work | 30% | 70% | 70%, 2 weeks | 100%, 3 weeks | 100%, 6 weeks |
| two units' work, each | 15% | 35% | 70% | | |
| everybody's work | | 6% | 12% | 12%, 2 weeks | 25%, 2 weeks |
| a need free | | | 1 week | 2 weeks | 4 weeks |
| a need slower, faster | 0.9, 1.1 | 0.5, 1.5 | times 2 | times 2, 2 weeks | times 2, 4 weeks |
| the quest's gold | 20% | 40% | 80% | 160% | 300% |
| one unit's skill XP at level 9 | 24 | 48 | 97 | 200 | 400 |
| Morale, Terror | 2 or 3 | 2 or 3 | | | |

Morale is worth nothing in rule 11's sense (events.md, rows 36 to 38). An unopened recruit, captive, relic or chest has the event's star. Captives' training moves by 1★ 3%, 2★ 6% of C; an extra quest is 2★ or 3★ only.
13. **Nothing is taken that isn't there:** gold and goods end at 0. (D-0406) *Test:* 26 gold to lose, 10 held: 10 gone. **Never by an event:** Prestige, a finished relic, a wound, a trait, prices, a sale's pay. (events.md "Removed")
14. **An event's change to work acts on that unit's share of the building's output.** *Test:* two alike at the Farm make 40.00 grain; one with +30%: 46.00.

**Raids** (`P.threats`)

15. **The clock runs while held Prestige is 83 or more (or would be, with everybody home), or any faction has less than 0 favour.** The first raid comes in the week it starts running, then 15 to 21 weeks after the last. Who: bandits, slavers, rogue soldiers, tribal raiders, wild beasts, greenskins. (609, 2701; `raidFromHeld`) While the clock doesn't run none comes; one that was due meanwhile comes in the week it runs again. (v5 `threats.ts` `weekThreat`)
16. **A card for 4 weeks, this one counted; one try.** At most medium, at the world's level; fought at home, in the fort's own rooms. In its last week the small news warns; not for debt collectors. (1711) *Test:* comes in week 20: may be fought until week 23.
17. **Left or lost, the raiders come: a MUST the week after.** They take gold: 1.4 times what the card pays (its loot counted in gold), never more than there is; and every merc is *Raided*: −10 Morale, down to −40 by the share that couldn't be paid; it fades over 8 weeks. *Test:* pay 300: 420 gold. With 500 held: 80 left, −10. With 210 held: 0 left, half unpaid: −10 − 30 × 0.5 = −25.
18. **Won: nothing more.** The card pays like any quest.

**Debt collectors**

19. **While favour is −10 or below, 1 in 15 a week for each such faction** that has its *may raid* event behind it and no card standing. (488, 490, 900; `debtChance`; the event first: Factions rule 26) Their own soldiers, at the hardest open difficulty except nightmare; odd in 30%; 4 weeks. It pays no favour, and the debt stays. *Left or lost costs the same as rule 17* (v5 `raids.ts`).

**Escapes**

20. **From tier 4, while a captive or a thrall is held:** the first 36 weeks after the last one (12 more for each of three upgrades) none; then 1 in 24 a week. (1790) *Test:* last in week 10, two upgrades: the earliest in week 70.
21. **Whoever escaped is off the job at once; a card for 3 weeks, at most medium.** Won: back, as before. Left or lost: gone for good. (`P.threats`) Who: anybody held, at even odds; never by a random event (1632).
22. **Threats don't wait for each other.** Several MUSTs in a week are shown together. (3433)

**What openings give**

23. **The Embassy's opening: +10 favour with the faction of the people that most mercs are of.** (v5 `firsts.ts`) The other openings (Inn, Warehouse, Prison) give what their row says.

## 11. Changed from v5

- **None of v5's events** come over (2308); texts are written, never by an AI.
- MUST above the queue; in v5 a raid waited for a week without another event.
- One threat a week: gone.
- Single "moments" of mercs in the week's end: gone.
- "Coming up", rumours and the Market shut by an event: not in the new list.
- The raiders are v6's own six, Greenskins among them (2701).

## 12. Doesn't fit yet

1. **"On a loan" can't be true when events come** (5 rows). Loans end with the old week, and the new week's aren't given yet. *Smallest mend:* these five ask who was lent out in the week that ended, and Work keeps last week's `Duty` rows one week longer.
2. **"High spirits" has no measure** (6 rows). No source says from which Morale or Terror on. *Smallest mend:* one number in Needs, set with the texts of those events.
3. **"This week's quest has stronger foes and pays more" has no size** (8 rows): rule 12 has none, and no source either. To be set at the balancing.
4. **No event brings Blood Moon, Dread Fog or a land's danger or boon** ([Quests.md](Quests.md) part 12), though they have pictures. *Being mended (point 3971): one event each is written, and the effects have their words in part 9.*
5. **The 12 "the raid hit us" stories mostly take gold; some take meat, bread, furniture or armaments.** The rule takes gold only. Mend *(Claude's)*: such a story takes goods of the same worth first, the rest in gold.
6. **There is no story for a lost fight against debt collectors,** and the raid's stories speak of "this week" while the card stands four. To the todo of the texts.

*(Claude's)* **More than 5,700 rows, asked every week:** they are sorted once by star and side; the order is thrown, then checked one by one until one fits, the rare conditions of each row first. **Hearing can't begin a step,** and the first card of a raid must come with its story: so everything a fact causes waits as a row until `EventsCome`, which asks the owners (Factions' `GiveFirst`, `BeginRelation`, `EndRelation`; Prestige's `GiveTierReward`).

## 13. Questions for the designer

None. *(Settled, 3863: the sizes and lengths of rule 12; "famous" is Prestige tier 14, *Famous*; "many thralls" is at least as many thralls as mercs, and at least 4.)*
