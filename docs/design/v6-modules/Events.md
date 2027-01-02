# Events

*Built on 1 January 2027 (6.6): `v6/packages/simulation/Events`. What a page holds: [README.md](README.md). Where a line and [v6-rules.md](../v6-rules.md) disagree, the rules win. "v5 `x`" means a file in `v5/src/engine`; "`P.x`" a key in its `params.ts`; "the list" is `experiments/E-0553-*/table`, counted anew on 31 December. A bare number is a point of D-1103.*

Uses: all modules above it in the foundations' table.

## 1. In one sentence

Every week the newspaper brings one kind of news: what must come (raiders, debt collectors, runaways), a merc who retired or came back, else the next in the queue, else one at random, and each does something to the company; **the player never chooses anything in it** (D-1261).

## 2. Owns

| Part or table | Fields | Why it is kept |
|---|---|---|
| `Queue` (by number) | the fact that happened, whole; the week in which it is heard of first; its rank (rule 2; the player's own wedding right behind the MUST). The event is found only when its turn comes | waits for weeks |
| `Told` (by number) | a `NewsStory`: week, event, which of its stories, the fact behind it, cast (`A`, `B`, and `C`, a child), what else its words name (a land, another faction), and what it did, each as a line to read with its weeks; the AI's own title and text, if it told it (`InWords`) | the paper and the Library's Journal |
| `LastTold` (by event) | the week | "not again for 20 weeks", without going through the years |
| `Running` (by number) | whose number (a `Stat`), the bonus with whom it is for, its last week | what holds for some weeks. What lies on the quests of the board (Blood Moon, a land in danger, a bounty ...) stands in Quests' `Lying`, not here |
| `Threats` (by quest) | `Raiders` (which enemy), `Collectors` (which faction), `Runaway` (who) | the card is Quests', and says itself how long it stands; what follows is here |
| `Clocks` (part) | the week the next raid comes; the week of the last escape | thrown once, then waits |

## 3. Commands

**None.** The player answers by playing: takes the quest card, guards the fort, pays the debt with favour.

## 4. Calls

| Call | Does | Who asks |
|---|---|---|
| `StoriesOf(week)`, `NewsStory(id)` | what the paper told, with cast and effects | Records, Views |
| `ThreatOf(quest)` | none: a quest like any other | Views, Records |
| `ThreatsCome`, `NewsComes` (steps) | part 8 | Week |

**Its own words** are in part 9. It has no condition of its own: "a raid is coming", "was lost", "has just escaped" are `Told` with its facts. The language of what an event does, `Outcome`, has 22 kinds; that of threats three.

**Where what stands:** `Coming/` which event comes and who plays in it (`NewsToCome` has one line for each fact that is news: its rank, whether it still holds, what it brings); `Doings/` what it does; `Threats/` raids, debts, escapes; `Content/` the rows and their rules. *A new outcome:* its record in `Content/Outcome.cs`, a line in `Module.cs` and in `Doings/Doing.cs`, its words in `text/en/events.json`; forget one of the first two and the tests say so (`NothingForgottenTests`). *A new fact that is news:* a line in `NewsToCome.cs` and its rows.

## 5. Facts

| Tells | With |
|---|---|
| `EventCame` | the story; all else stands in it |
| `EventWoreOff` | what ran out |
| `RaidCame`, `CollectorsCame`, `UnitRanAway` | who, the card |
| `RaidWarned` | who; they attack at the end of this week |
| `FortFell` | a threat's card was lost or left: who comes, how much gold they take. Told next week, as a MUST |
| `FortPlundered` | wanted, taken, what each merc feels about it |
| `UnitCaughtAgain` | unit. Whoever is gone for good: Units' `UnitLeft`, *escaped* |

**Hears from below,** and only writes a row in `Queue` or settles a threat:

| Fact | From | Is news of |
|---|---|---|
| `BuildingBuilt` | Fort | the building opens (Embassy, Warehouse, Prison, Inn); others are small news of Records |
| `TierReached` | Prestige | that tier's event, which pays its reward |
| `FirstReady` | Factions | that first time; *may raid* |
| `RelationBrews`, `RelationDue`, `RelationOver` | Factions | brewing, start, end |
| `EpithetEarned`, the first of its kind in this game | Epithets | that epithet's event |
| `WeddingDue` | Relations | the wedding of these two; it marries them |
| `ExpectingDue`, `BirthDue`, `BirthdayDue`, `ReturnDue` | Relations | that event, by the peoples rule 10 names; the child goes on |
| own `RaidCame`, `UnitRanAway`, `FortFell`, and *Claude's:* `CollectorsCame` | | a MUST |
| `QuestGone` | Quests | nothing: a threat's card was won, lost or left |
| `UnitLeft` | Units | nothing: nobody looks for a runaway who is gone |

**A fact without a story still happens** *(Claude's)*: it brings what it brings, and the paper goes on to the next. So two men have their son before folder 2 has written how.

**Not by hearing:** who retired and who came back is asked of Retirement (`NewsOfRetirement`) in `NewsComes`. It never enters the queue.

## 6. Numbers others may raise

| `Stat` | Basis | Limits | Who raises it today |
|---|---|---|---|
| `EscapeGap` | 36 weeks | none | three upgrades of tier 3 (Torture Chamber, Pillory Hall, Watchtower): +12 each |

**What Events raises in others,** while a row in `Running` holds. Its line says "News of week 12":

| Effect | Whose `Stat` | Limits |
|---|---|---|
| a building's output | Work's `OutputTimes`, whom = the building: any building where people work (a farm, the Embassy, the Inn ...). It multiplies what comes out after Effectiveness; it is never added to Effectiveness (D-1103 point 3985) | Work's |
| somebody's work | Work's `UnitWork`, whom = each of them; everybody: the whole game. "Guards" are whoever works where Control comes from *(Claude's)* | the same |
| a need free, slower, faster | Needs' `Takes`, whom = the need; free: Needs' `MeetFree` | not below 0 |
| the pay of this week's quest; its foes stronger for more pay | Quests' `QuestGold`; `FoeHp` and `QuestGold`, for everybody: it is the quest the squad goes on, whichever that is | one week; no event takes more than all of the pay |

## 7. Worked out

| Value | Of |
|---|---|
| `WorthOf(star)` | rule 11: 3 / 6 / 12 / 25 / 50% of the company's week |
| `Queue()` | the order of rule 2. The player isn't told what waits *(Claude's)* |
| `RowsFor(fact)` | the events that can tell of it |
| `Casts.Find(event)` | who plays in it and by which story, or nobody: rule 9 |
| `Random events` by star and side | sorted once a game |

## 8. In the week

| Step | What | After | Dice |
|---|---|---|---|
| *Quests'* `OldCardsGo` (end of the week) | takes off what nobody went on and whose last week this was; Events hears `QuestGone`: rules 16 to 21 | side quests lapsed | no |
| `ThreatsCome` (next week) | raid clock, debt collectors, escapes, the warning | the new week began, duties are over | yes |
| `NewsComes` | what is over ends; rule 1; each does what it does, at once | `ThreatsCome`; before Quests deals its board and Trade its requests | yes |

**None of them is in the forecast.** What a running effect does to this week's output is in it, since it was shown when the week began.

## 9. Content

| Table | Rows today | Fields |
|---|---|---|
| `final/four.jsonl` | 7,337 (1 January 2027): 91 must, 356 queued, 6,890 random; the category events, disasters, recovery, pairs, homes and the two new buildings are in it | id, slot, star, good or bad, conditions (`when`), effects (`does`), four stories; `weight` *(comes with the import, rule 8)* |
| `final/one.jsonl`, queued part | 1,118: 749 of the family (pregnancy, birth, first birthday, return, wedding), 369 of brewing, starts and ends between factions, first times and *may raid* | the same with one or two stories |
| **Retired; came back** | 2 rows of our own, no list: 3★ for every purpose (4214). Title, letter and comments come from Retirement's `RetirementNews` and `Epilogue`; the picture is the home with the merc's own sprite in it | |
| `final/fame.jsonl` | 342: tiers 2 to 20 × 9 countries × kind faction or other | tier, country, stories |
| `final/one.jsonl`, small news | 758 | **Records'**, not here |
| Sizes by star | below | today in v5 `data/events-list.json` |

A story: who it is written for (men, women, both; `A` and `B` a man or a woman), title, text, picture, each one's face. **Cast:** none (whole company), `A`, or `A` and `B`; each a merc or a thrall. A captive only in the five escapes (`e0059`, `e1045`, `e2496`, `e3853`, `e5104`); never in a random event (1632). **A story may be marked `off`** with the reason: it never comes again (4011), but stays in the list with its picture. Today one: the fourth of `e6501`, a wedding of two thralls.

**What a row of v6 holds** (`content/events/events.jsonl`, all of these in one table, 8,723 rows; the converter: `tools/content/week_news.py`, its words `events.py`; built 1 January 2027, 6.1a):

| Field | What |
|---|---|
| `comes`, `star`, `side`, `weight` | must, queued or random; good or bad, or neither (the fact decides); in hundredths, 100 where nothing is said |
| `after` | the fact that puts it into the queue, as a condition about that fact: `Told`, and Factions' `ToldOfRelation` for wars and pacts. None: it is random, or a must, which its own system brings |
| `when` | asked when it is to be shown |
| `cast` | `A`, `B`: merc, thrall, captive, either, retired. Somebody may be cast whom no story names: it is asked that they are there, or they get something |
| `family` | which step, and whether the child is a girl or a boy, where the stories say it. Each of its stories has `fits`: the peoples it is written for. It has no conditions: the two are found by what happens to them |
| `does` | below. **What the fact behind it brings by itself doesn't stand in a row:** a raid's card and the gold it takes, the hunt for a runaway, a faction's first gift, a family's moods |
| `romantic` | the parts the player's own character and whom they love are never cast in (E-0767) |
| `remark` | what somebody says of it under the front of the paper: a moment of E-0684 "paper/", and, where it happened to one of the two, that they say it themselves and with which moment *(Claude's: `tools/content/front_remarks.py`; if they are gone, anybody who isn't in the story says the other)* |
| `stories` | for each: who `A`, `B`, `C` are, man or woman, or the crowd that is seen; poses; `off`; `notForAvatar`, `onlyForAvatar` (the epithet *Lustful*). A story's number is its place in the row, for its picture and its words (`big/en/events/`); so none ever leaves a row |

**No story for a man, or none for a woman,** only where a row asks for looks: a story tells how somebody looks. A man with a woman's body type isn't there to be cast.

**The conditions these rows use** (0 to 6 a row, mostly 1 to 4). They are the words of the shared language; the number is how often, counted on 1 January 2027 over all random, must and queued rows.

| Word in the list | Asks | Values | Word in v6, and its owner |
|---|---|---|---|
| `kind` 6,165 | what `A`, `B` is | merc, thrall | Units `StandingIs` |
| `past` 2,126 | background | 38 | Units `HasBackground` |
| `personality` 1,875, `temper` 109 | trait | 24, 4 | Units `HasTrait` |
| `body` 664 | body, looks, type, mark | 26 | Units `HasTrait` |
| `disposition` 572 | a thrall's | 31 | Units `HasDisposition` |
| `people` 454, `have_people` 39 | race of `A`; any here | 9 | Units `IsOfPeople`, `PeopleHere` |
| `job` 607 | works at | 42 buildings | Work `WorksIn` |
| `have_skill` 21 | anybody of ours, merc or thrall, knows it; nobody is named | 21 skills | Units `PeopleHere` with the skill |
| `life` 222 | in the squad, new here, no work this week, on a loan, in a lesson, has a job; high or low spirits; levelled up, master of a skill, five stars, first kill; badly hurt, knocked down on the quest; a year here, only one of their people; escaped; still recovering from having been our captive (12 rows, 4110, 4118) | 19 | Quests `WasInSquad`, `FellOnQuest`; Units `IsNew`, `HereForWeeks`, `JustLevelledUp`, `HasMasteredSkill`, `HasStars`, `IsHurt`, `OnlyOneOfTheirPeople`; Work `HasJob`, `IsAwayFor` (a loan); Training `IsInLesson`; Needs `SpiritsAre`; Epithets `FirstKillJustNow`; Captives `IsRecovering`; Core `Told` with own `UnitRanAway` |
| `epithet` 272 | was earned, first time | the 107, some by skill or people | Core `Told` with Epithets' `EpithetEarned` |
| `bond` 143 | `A` and `B` are | friends, best friends, rivals, sworn enemies, lovers, engaged, married, exes, siblings, parent and grown child | Relations `AreTied` |
| `building` 348, `opens` 24, `switch` 99 | stands, opens now, a toggle is on | 55, 4, toggles | Fort `BuildingStands`, `ToggleIsOn`; Core `Told` with `BuildingBuilt` |
| `have_thralls` 49, `many_thralls` 77, `captives_in_training` 55 | | | Units `PeopleHere`, `ThrallsAreMany`; Captives `TrainsAnybody` |
| `stock` 47, `gold` 25 | low, high; rich, nearly broke | goods | Stock `RunsLow`, `HasPile`; Needs `IsRich`, `IsNearlyBroke` |
| `use` 109, `need` 41 | a need is met with this good; goes well or badly | | Needs `GoodIsUsed`, `NeedWasMet`, `NeedWasMissed` |
| `quest` 194, `quest_at` 360, `quest_against` 83 | this week's, won, lost; the place; the enemy | 360, 27 | Quests `QuestWas`, `QuestWasAt`, `QuestWasAgainst` |
| `season` 240 | | 4 | Calendar `SeasonIs` |
| `weather` 22 | where this week's quest was | 11 | Quests `QuestWeatherWas` |
| `day` 29 | holy day, feast, fight night | 3 | no condition: no such day exists in the game, the event itself says it is one *(Claude's)* |
| `land` 174, `region` 18 | the fort's land kind, its country | 14, 9 | Factions `LandIs`, `CountryIs` |
| `favour` 90, `debt` 9, `envoy` 11 | of faction `f` | hates us, cold, friendly, trusts us, honours us | Factions `LikesUs`, `SendsFirstEnvoy`; Core `Told` with own `CollectorsCame` |
| `relation` 162, `brewing` 60 | between `f` and `g` | six shapes | Factions `InRelation`; `ToldOfRelation` |
| `famous` 25 | tier | | Prestige `TierAtLeast` |
| `raid_coming` 60, `raid_lost` 12 | by whom | 6 raiders | Core `Told` with own `RaidCame`, `FortFell` |
| `vacation` 4 | is on vacation | | Vacation `OnVacation` |
| `retired` 47 | somebody is retired (4 rows, nobody named); or lives in this home, and is `A`, named (43 rows, one a home) | 43 homes | Retirement `SomebodyRetired`, `RetiredLivesIn`. **The only words that see somebody who isn't here** |
| `any_of` 3 | one of two | | Core `AnyOf` |

**The effects** (326 rows have none, 653 two, one nine). None names an amount: rules 11 and 12 work it out. An `Outcome` says only what is done and to whom; the rules hand it to the module that owns it.

| Word in the list | Does | `Outcome` in v6; whose it then is |
|---|---|---|
| `good` 2,053, `gold` 768 | up or down; one named good | `MovesGood`, `MovesGold`; Stock `Gain`, `TakeUpTo` |
| `work` 720, `output` 504 | a week's work or output, up or down | `MovesWork`, `MovesOutput`; a running effect on Work's `UnitWork` or `OutputTimes` |
| `need` 680 | free, faster, slower | `MovesNeed`; Needs `MeetsFree`; a running effect on Needs' `Takes` |
| `morale` 592, `terror` 156 | a mood for one, both, mercs, thralls, squad | `MovesMorale`, `MovesTerror`; Needs `GivesMood` |
| `mood` 1,272 of the family events | the parents' moods. *The weeks that stand in the list are out of date; they hold as [family.md](../family.md) says (4030)* | not in the row: the family's step brings it, as Relations' rules say |
| `bond` 427 | become friends, lovers, rivals | `TiesThem`; Relations `BecomeTied` |
| the family events | a wedding; a child's next stage | their `family`; Relations `Marry`, `ChildGoesOn` |
| `xp` 218, `training` 36 | skill XP: in the skill the row names, for everybody who knows it (21 rows, `who: skill`), else in the main skill of whoever it names *(main skill: Claude's)*; whoever can learn nothing just now, as on vacation, has their part all the same and it is lost, and the story doesn't name them; captives' training sooner or later | `TeachesThem`, `MovesTraining`; Units `GiveXp`, Captives `MovesObedience` |
| `recovery` 12 *(new, 4106 to 4118)* | a former captive, merc or thrall, recovers sooner or later: 4 weeks at 1★, 8 at 2★, off the weeks left or added to them; with fewer left they have recovered at once. A longer recovery never brings back more than was lost at first *(Claude's)* | `MovesRecoveryOf`; Captives `MovesRecovery` |
| `injury` 4 *(new, 4317)* | one wound for A or B; its star: [events.md](../events.md) row 48 | `HurtsThem`; Units `Wound` |
| `heal` 1 *(new, 4329)* | one wound of all that mercs and thralls have, each as likely; asks `SomebodyIsHurt`, also new; nobody on the run counts *(Claude's)* | `HealsSomebody`; Units `Heal` |
| `need_goods` 17 *(new, 4084, 4129)* | takes a part of every good that meets one need of the mercs or the thralls: half of what is held at 4★, 90% at 5★ (point 4131) | `RuinsGoodsOfNeed`: Needs' `ItemsServed` says which goods, Stock's `TakeUpTo` takes |
| `building_goods` 52 *(new, 4084, 4129)* | the same for every good made at one production building. The `output` row beside it in the same event has its own size, below | `RuinsGoodsOfBuilding`: Work's recipes say which goods, Stock's `TakeUpTo` takes |
| `recruit` 166, `captive` 119, `relic` 80, `lootbox` 81 | one, unopened. 36 name the people: a sure lean. 18 name the faction it comes from. One of several may surely have one of these skills (`OneOf`: the Hostel's two, one with Leadership). **Whether each is a man or a woman is the telling's (`Story.Brings`), as its picture shows them** (4420). A captive only once the Prison stands | `BringsFind`; Finds `AddCovered` |
| `skill_item` 71, `potion` 48 | one; 21 name the skill, else thrown. It may have a star of its own, half ones too; the event's is whole | `BringsItem`; Items `GiveItem` |
| `quest_pay` 158, `quest_harder` with `quest_pay` in the same row 14 | this week's quest, whichever the squad goes on | `MovesQuestPay`, `HardensQuest`; running effects on Quests' `QuestGold`, and on `FoeHp` and `QuestGold` (its loot is dealt by then) |
| `quest_harder` without `quest_pay` 4 (Blood Moon: e6572, e6573, e7096, e7097), `quests_weary` 5 (Dread Fog) | all quests. **Same word in the list, another thing** | `LaysOnQuests`; Quests `BeginQuestCondition` |
| `land_harder` 43, `land_pay` 42 | a land in danger, a land's good week. The row names a kind of land; the game picks one of the map's lands of that kind, never a city, all equally likely *(Claude's)*, and the text names it as `{land}` | `LaysOnQuests` with the land's kind |
| `enemy_harder` 37, `enemy_pay` 37 | an enemy on the rise; a bounty on one enemy | `LaysOnQuests` with the enemy |
| `region_favour` 27 | won quests in that faction's region bring extra favour with it | `LaysOnQuests` with the country; Factions pays (its rule 28) |
| `faction_quests` 9 | every new card of this week's board comes from that faction | `FillsBoard`; Factions `AllQuestsFrom` |
| `extra_quest` 84 | a card beside the board, with a sure reward | `BringsQuest`; Quests `AddCard`, Trade `AddRequest` |
| `raid_quest` 10, `escape` 8, `may_raid` 3, `blueprint` 23 | a raid's card; `A` is gone, a card to catch them; a faction's first times | not in the row: rules 16, 19, 21, and Factions' `GiveFirst` |
| `favour` 190 | one faction, any, the country's | `MovesFavour`; Factions `AddFavour` |

## 10. Rules and tests

Every worked example is worked out by hand from the code, the list and its numbers.

**Which event comes** (3433)

1. **At the start of the week the first line that gives something wins:** every MUST that is due, together, and **with them or alone whoever retired or came back** (4214); else the first in the queue; else one at random. *(Claude's)* With a MUST beside it: half each; one retired and one came back: half each; all three: the MUST large, the two as one story "One leaves, one returns" in the other half; with two MUST the two are a band under them (Records part 9). *Test:* a raid and an escape due, three in the queue: both are shown, the queue still holds three.
2. **MUST never waits. The queue is first come, first shown;** what comes in during the same week in this order: a building opens, the Embassy opens, a new tier, a faction's first times, a faction may raid, brewing, start, end, an epithet, a wedding, a child's event. *Test:* tier 3 and an epithet in one week: the tier this week, the epithet next.
*Test:* Dagg retired, a birth waits: the paper has Dagg, the birth comes the week after.
3. **What an event brings comes with it, never before.** (3435) *Retiring and coming back are done already and bring nothing.* *Test:* the first gift of the Elves is ready in week 12, two others wait before it: the chest lies in Fortune in week 15, not earlier.
4. **When its facts are gone by then, it is dropped; what it held is handed over anyway, but never a wedding or a child's step** *(Claude's; "do whatever is simplest", 3435)*. For these two Relations' `StillDue` is asked. *Test:* a birth waits; the mother leaves: the row is dropped, and the next in the queue is shown that same week.
5. **In the year's first week (`FirstWeekOfYear`) only a MUST comes, or a merc who retired or came back,** in the place a MUST would take (4214). The queue waits, nothing is thrown. (3419, 3434)
6. **At random only from Prestige tier 4 on, by the highest tier reached** *(highest: as v5's `reached`)*. (1631)
7. **After an event that lasts several weeks the next week has no queued and no random one.** (1631) Who retired or came back is told all the same. *It acts on those of 3★ and more that rule 12 lets last. Test:* a land is in danger for three weeks from week 30, 4★: week 31 has a MUST or nothing, week 32 an event as usual, so two such things can run beside each other.

**A random one**

8. **Star: 50 / 25 / 12 / 6 / 3% for 1★ to 5★, and 4% nothing. Good 60%, bad 40%.** (`listShares`, `listGood`) **Then every event of that star and side that fits is equally likely, but for its weight** (3984, 3985). No reward is thrown, and no share of rewards kept.
   - **`weight` stands in the event's row,** 1 or less. Only outliers have less: goods gained or lost come to 25% of the good (bad) events of every star, gold to 15% at 4★ and 5★, "a building makes more, less" and "a land in danger" to theirs ([events.md](../events.md) "Planning new events", 6). An event with two effects has the lower one. `weights.py` works them out from the whole list into `final/weights.json`; it is to be run again whenever the list grows, and once more at the import.
   - *(Claude's)* Built as: all of that star and side in an order thrown by weight; the first that fits. That is the same as weighing only those that fit, and asks few of them. Weights are whole hundredths.
   - None fits: the other side; then a star lower. (v5 `list/fire.ts`) *Test:* 5★ bad and none fits, 5★ good fits: that one.
   - *Test:* of good 4★ three fit: gold 0.27, goods 0.21, a recruit 1: they come in 18, 14 and 68 of 100 draws.
9. **It fits when all conditions are true and its cast can be found; and it is not one shown in the last 20 weeks (1★, 2★) or 50 (3★ to 5★).** (`listRepeat`) Also: a good is given only when a building that makes it stands (Work's `CanBeMade`; 1633); something is done to a building, need or job only while it is there (1557); a faction only once the Embassy stands (1579), also as the enemy of a bounty *(Claude's)*; **two become friends, rivals or lovers only when they are already halfway there** (3863; Relations). *Test:* a 1★ event of week 10 may come again in week 30. **The avatar, their Love Interest and their spouse are never cast in a role marked as romantic** (4001; [E-0767](../../../experiments/E-0767-which-event-roles-are-romantic-so-that-the-player-s-own-char/README.md) `roles.json`: `roles` says which of `A` and `B`, 230 events today; `stories` which stories of five epithet events the avatar never gets: they get another that fits them). The family events have a fixed cast and are not asked. **Whoever is cast as lovers or a couple passes Relations' `MayPair`.** **Nobody who isn't here is ever cast,** but the retired one of a home's event; whoever is on vacation may be. **A cast whose story is `off` doesn't fit:** another cast is tried. Marks and `off` go into the event's row when the list is made into the game's content. *Test:* `e6501` with a female merc and a male thrall never comes, with the other three pairs it does.
10. **Which of its four stories: by the sexes of `A` and `B`:** two men the 1st, two women the 2nd, a man and a woman the 3rd, a woman and a man the 4th. **With `A` alone** one other is drawn and counts as `B`; **with nobody** two are drawn. So a man alone gets the 1st or the 3rd. (1586, 1754)
   *(Claude's)* A queued fact has several rows or stories sometimes: first one that wasn't told lately. Somebody is cast for `A` and `B` by dice among all that fit.
   **The family events** (4011; [family.md](../family.md) "The events"; E-0553 `family_events.py`):

   | | Chosen by | Stories | `A`, `B` |
   |---|---|---|---|
   | Pregnancy | people of the father × of the mother | 2, by dice (4022) | father, mother |
   | **Ritual,** in the pregnancy's place for two of one sex (4259, 4264) | the two peoples, in either order, 45 | 1 for two men, 1 for two women | as at the wedding |
   | Birth | peoples of the father × the mother × the child, 153 (4027) | 1; for a girl or a boy by its row | father, mother |
   | **Birth, two of one sex** | the two peoples, in either order, 45; **never the child's people** (4279) | 1 for two men, 1 for two women; it goes on with their ritual | as at the wedding |
   | First birthday | the same three, 153 (4028) | the same | the same |
   | **First birthday, two of one sex** | the two peoples, 45; never the child's people | 1 for two men, 1 for two women | as at the wedding |
   | Return | people of one parent × of the child: of the two parents, one by dice; if one has left, the other (4025) | the same | that parent |
   | Wedding | the two peoples, in either order | 4, by the sexes, as above | `A` is the one of the event's first people; both of one people: the lower id *(Claude's)* |

   `{C}` is the child's given name: the birth's story says it already, and it exists, since the baby is rolled just before `BirthDue` is told (4032). **At a birth of the avatar's child the opened event has the two name boxes** (Relations' `NameChild`, 4033); `{C}` follows what is typed, in the story and in every line about it. No child is ever cast or stands as a figure. *The stories for two of one sex (270: 90 rituals, 90 births, 90 first birthdays; 4279) are in the list with their pictures: E-0553 `one.jsonl`, e8296 to e8430, three rows of their own ("A ritual for a child, two of one sex, by the two peoples" and the two after it), the 1st story for two men, the 2nd for two women; the return's are those of everybody, since it shows one parent.* **They never say the child's people, so the event's line under the story does** (son or daughter, people, name). **The avatar's couple of one sex gets the ritual and the first birthday of two mercs, but at the birth one of the 162 of the avatar's child, like any avatar** (the designer, 4285): by husband or wife, the spouse's people and the child's people. *Until a story is there, the check of content names the hole; the rule never falls back to a story of a man and a woman.* *Test:* a male avatar and his husband, an elf; the child is an orc: the ritual of two men for their two peoples, then the avatar's birth "husband, elf, orc" with the name boxes. *Test:* an orc man marries an elf woman: event `fw42`, elf and orc; so she is `A`, and the story is the 4th.

   Which story of a new tier comes hangs on the country the fort stands in and whether its faction likes us (3322, FT-128).

**How much**

11. **1★ to 5★ are worth 3 / 6 / 12 / 25 / 50% of the company's week.** The week C in WP: 11 / 85.5 / 283.5 / 859 at level 3 / 9 / 14 / 19 and between them along straight lines on a log scale, as a table of one row a level in content (v5 `list/give.ts` `companyWeekAt`); the level is that of the world. Gold × 10; goods ÷ the good's value; favour ÷ 0.5. *Test:* level 9: 1★ gold 85.5 × 3% × 10 = 25.65, so 26; 2★ favour 5.13 ÷ 0.5 = 10; 2★ goods 5.13 ÷ 0.19 = 27. Level 14: 3★ gold 340.
12. **What acts for a time has a size by star,** below. *(The table worked out in v5 from rule 11's shares; it stands, 3863. About 30 new texts from 3★ up say "this week" where the effect lasts longer: the words are to be mended, C46.)*

| | 1★ | 2★ | 3★ | 4★ | 5★ |
|---|---|---|---|---|---|
| a building's output | 10% | 100% | 80%, 2 weeks | 100%, 3 weeks | 100%, 6 weeks |
| a building's output, in an event with `building_goods` (4084) | | | | 25%, 1 week | 50%, 2 weeks |
| one unit's work | 30% | 70% | 70%, 2 weeks | 100%, 3 weeks | 100%, 6 weeks |
| two units' work, each | 15% | 35% | 70% | | |
| everybody's work | | 6% | 12% | 12%, 2 weeks | 25%, 2 weeks |
| a need free | | | 1 week | 2 weeks | 4 weeks |
| a need slower | 0.9 | 0.5 | 0.5, 2 weeks | | |
| a need faster | 1.1 | 1.5 | 2 | 2, 2 weeks | 2, 4 weeks |
| the quest's gold | 20% | 40% | 80% | 160% | 300% |
| one unit's skill XP at level 9 | 26 | 51 | 103 | 214 | 428 |
| Morale, Terror | 2 or 3 | 2 or 3 | | | |
| a recovery, sooner or later (4108) | 4 weeks | 8 weeks | | | |
| what lies on quests: weeks (3974, 3979) | | 1 | 2 | 3 | 4 |
| extra favour for each quest won in the region, at level 9 | | 10 | 21 | 43 | |

**How what acts on several is shared out** *(Claude's; the star fixes what the event is worth, 3863)*: work of several = one unit's row above ÷ how many they are, never less than everybody's row; everybody's at 1★: 3%. A need is free for one week at 1★ to 3★. Two outcomes of one kind and one way in the same event share the worth evenly. A captives' training event is worth its part of C as obedience work, shared by all in training.

**An event's mood** *(Claude's)*: 3 points for one week, one of four kinds that say how it feels: *Good news*, *Sad news*; *A scare*, *Takes heart* for Terror. "Everybody's" Morale is the mercs', since thralls have none. The player reads the mood's name, not its points: a mood point is worth more the higher somebody's level.

**An extra quest** *(Claude's)* is a card beside the board for this one week, the hardest that is offered but no nightmare, and its prize comes on top of its ordinary loot (Quests' `Besides`).

**A quest that is harder for more pay** *(Claude's, for the balancer)*: its foes are as much stronger as it pays more.

**How strong** a Blood Moon, a Dread Fog, a land in danger and the like are stands in Quests rule 7; the star only makes them last longer. The extra favour is rule 11's favour of that star *(Claude's; [events.md](../events.md) row 43: "the size is still to set")*. Skill XP for several is shared evenly among them *(Claude's: the star fixes what the event is worth)*. *Test:* 2★ at level 9, four of ours can cook: 51 ÷ 4 = 13 XP each.

Morale is worth nothing in rule 11's sense (events.md, rows 36 to 38). An unopened recruit, captive, relic or chest has the event's star. Captives' training moves by 1★ 3%, 2★ 6% of C; an extra quest is 2★ or 3★ only.
    **A big disaster takes a fixed part of the goods, whatever they are worth** (D-1103 point 4131: "4* should be half, 5* should be 90%"): half of what is held of each good at 4★, 90% at 5★. No upper limit by the star's worth: 4084 had one, and the designer's shares replace it. *Test:* 5★ on the Smithy with 40 iron and 10 steel: 4 and 1 are left.
13. **Nothing is taken that isn't there:** gold and goods end at 0. (D-0406) *Test:* 26 gold to lose, 10 held: 10 gone. **Never by an event:** Prestige, a finished relic, a trait, prices, a sale's pay. (events.md "Removed") **A wound may be given since point 4317; its star is worked out: events.md row 48.**
14. **An event's change to work acts on that unit's share of the building's output.** *Test:* two alike at the Farm make 40.00 grain; one with +30%: 46.00.

**Raids** (`P.threats`)

15. **The clock runs while held Prestige is 84 or more (or would be, with everybody home), or any faction has less than 0 favour.** The first raid comes in the week it starts running, then **21 to 27 weeks after the last, 24 on average** (4235; v5: 15 to 21, `raidEvery`). Who: bandits, slavers, rogue soldiers, tribal raiders, wild beasts, greenskins. (609, 2701; `raidFromHeld`) While the clock doesn't run none comes; one that was due meanwhile comes in the week it runs again. (v5 `threats.ts` `weekThreat`) *84 is what v5's last paper has (`lists.json`, `raidFromHeld`); its params still say 83.*
16. **A card for 4 weeks, this one counted; one try.** At most medium, at the world's level; fought at home, in the fort's own rooms. In its last week the small news warns; not for debt collectors. (1711) *Test:* comes in week 20: may be fought until week 23.
17. **Left or lost, the raiders come: a MUST the week after.** They take gold: 1.4 times what the card pays (its loot counted in gold), never more than there is; and every merc is *Raided*: −10 Morale, down to −40 by the share that couldn't be paid; it fades over 8 weeks. *Test:* pay 300: 420 gold. With 500 held: 80 left, −10. With 210 held: 0 left, half unpaid: −10 − 30 × 0.5 = −25. **Whoever takes what the story names takes that first** (part 12, 5).
18. **Won: nothing more.** The card pays like any quest.

**Debt collectors**

19. **While favour is −10 or below, 1 in 21 a week for each such faction, so about every 24 weeks** (4237; the card's other 3 weeks count; v5: 1 in 15, `debtChance`) that has its *may raid* event behind it and no card standing. (488, 490, 900; the event first: Factions rule 26) Their own soldiers, at the hardest open difficulty except nightmare; odd in 30%; 4 weeks. It pays no favour, and the debt stays. *Left or lost costs the same as rule 17* (v5 `raids.ts`).

**Escapes**

20. **From tier 4, while a captive or a thrall is held:** the first 36 weeks after the last one (12 more for each of three upgrades) none; then 1 in 24 a week. (1790) *Test:* last in week 10, two upgrades: the earliest in week 70.
21. **Whoever escaped is off the job at once; a card for 3 weeks, at most medium.** Won: back, as before. Left or lost: gone for good. (`P.threats`) Who: anybody held, at even odds; never by a random event (1632).
22. **Threats don't wait for each other.** Several MUSTs in a week are shown together. (3433)

**What openings give**

23. **The Embassy's opening: +10 favour with the faction of the people that most mercs are of.** (v5 `firsts.ts`) The other openings (Inn, Warehouse, Prison) give what their row says.

## 11. Changed from v5

- **None of v5's events** come over (2308); every event has written texts; with the AI on, it retells them (1484; [Asks.md](Asks.md)).
- MUST above the queue; in v5 a raid waited for a week without another event.
- One threat a week: gone.
- Single "moments" of mercs in the week's end: gone.
- "Coming up", rumours and the Market shut by an event: not in the new list.
- The raiders are v6's own six, Greenskins among them (2701).
- Raiders come every 21 to 27 weeks, not 15 to 21 (4235); debt collectors about every 24, not 18 (4237).
- Which event comes: v5 throws the reward first; v6 only star and side, then all alike but for the outliers (3984).
- Weddings, pregnancy, birth, first birthday and return are events (4001 to 4017).

## 12. Doesn't fit yet

**The texts are not mended: "minor event. ignore." (the designer, 4063).** *Claude's:* so the import leaves out what can't happen or gives nothing: 79 rows. 59 events name goods that are gone (wands, fine wands, winterwear and the like), 8 a need the other side has, 5 a loan (1 below), 5 pieces of news the first use of such a good, 2 pieces of news new friends and rivals (3484). `week_news.py` names them all each time it runs. And the small news of the wedding stays out (4011).

1. **"On a loan" can't be true when events come** (5 rows, left out). Loans end with the old week, and the new week's aren't given yet. *Smallest mend:* these five ask who was lent out in the week that ended, and Work keeps last week's `Duty` rows one week longer.
2. **"High spirits" has no measure** (6 rows). No source says from which Morale or Terror on. *(Claude's)* They ask that the spirits are not low; a number of its own may come with the balance.
3. **"This week's quest has stronger foes and pays more" has no size** (8 rows): rule 12 has none, and no source either. To be set at the balancing.
4. **Two older rows, settled at the import.** `e1647` is a land in danger that names no land ("the plains of the Orc Horde"); it has the land kind *Savanna*, which the Horde's two open plains are; its words fit no other land *(so the pick is held to the Horde's)*. `e5719` (Lustful) has two stories of its own for the avatar. Who is in a romance has been read again over all events since e6741: 19 more rows (E-0767).
5. *Mended (Claude's):* **4 of the 12 "the raid hit us" stories name goods** (meat, bread, furniture, armaments). In these the raiders take such goods first, in equal parts of what they came for (`RaidersTake`), the rest in gold. Collectors take gold, without a story (6).
6. **There is no story for a lost fight against debt collectors,** and the raid's stories speak of "this week" while the card stands four. To the todo of the texts.

*(Claude's)* **6,890 random rows, asked every week:** they are sorted once by star and side; the order is thrown, then checked one by one until one fits, the rare conditions of each row first. **Hearing can't begin a step,** and the first card of a raid must come with its story: so everything a fact causes waits as a row until `NewsComes`, which asks the owners (Factions' `GiveFirst`, `BeginRelation`, `EndRelation`; Prestige's `GiveTierReward`).

## 13. Questions for the designer

None. *(Settled, 3863: the sizes and lengths of rule 12; "famous" is Prestige tier 14, *Famous*; "many thralls" is at least as many thralls as mercs, and at least 4.)*
