# Views

What each screen shows and what the player can do there.

**Sources:** [concept-art.md](../concept-art.md), the accepted screens (named there by the same titles) with "For every screen"; for each module its own page here. "(n)" is a point of D-1103. *(Claude's)* marks what I settled for the builder. This page is the list of screens only (E-0752).

## In one sentence

For every screen there is one view: a plain value put together from the modules' worked-out values, the same for the game and for the text game. **It owns nothing, decides nothing, tells nothing.** It may read every module.

## What holds for all

- **A view is asked with what is open** (which unit, which filter, what is being dragged) and gives back everything the screen shows, with every button's command and, if it can't be pressed, the reason in a few words.
- **What would change** (dragging somebody, picking a squad, a relic, an upgrade) comes from `If` with the same command the button sends. Never a second formula.
- **What the player may see beforehand** never comes from dice. End the week? and the week's changes come from Week's `Forecast`.
- **The view never says why somebody should do something,** it only leads there: a page has a button to the screen that belongs to it (3713).
- **One value for a thing that stands on many screens** *(Claude's names)*: `UnitCard`, `UnitRow` (Roster, captive list, teaching, 3714), `GoodCard`, `BuildingPlate`, `LootCard`, `QuestNotice`, `RelicCard`, `EffectLine`.
- **No Power anywhere** (2414).
- **Not in the state:** what is open, picked, filtered, sorted; animations; what was looked at. The few of these that a save keeps (the Market's tier switches, the goods bar's opened rows, the last sorting) lie on the session's `Desk`; no module reads it.

*"Opens" in the last column is no command, only a way to another screen. All commands with their modules: [all-words.md](all-words.md).*

## On every screen

| Piece | Shows | Reads | Sends |
|---|---|---|---|
| Top bar | week and season, next raid; Prestige tier, gold, free Prestige with the way to the next prize; manpower, Morale; Terror, captives, Control against Defiance; injured, about to leave | Calendar, Events, Prestige, Stock, Work, Needs, Units, Captives, Week (forecast) | opens |
| A good's popup | stock, weeks it lasts, who makes and uses it, its chain | Stock, Work, Needs, Fort, Trade, Week (forecast) | `BuyGoods`; opens |
| A unit's card | the same facts everywhere | Units, Needs, Relics, Work, Relations, Epithets | opens |
| Dragging a unit | every place green with what they would add, or why not | Work, Needs, Trade, Quests; `If` | `GiveJob` (also swaps), `TakeOffJob`; `Send`; `Lend`; `GiveRelic` |
| The general dialog | a question before what can't be taken back | the command's refusal and its loss | the command asked about |

## Before the game

| Screen | Reads | Sends |
|---|---|---|
| Title | the saves, Profile | opens New company, Load, Options |
| New company, seven pages: story and difficulty; you, rolled; you, created; companions; home; name and flag; look over | NewGame (`Draft`, `PointsLeft`, `MayBegin`), Factions (the lands), Units (the people) | NewGame's: `NewCompany`, `PickScenario`, `PickDifficulty`, `Wish`, `Roll`, `ChooseWay`, `Choose`, `WriteSelf`, `PickHome`, `NameCompany`, `SetFlag`, `Begin` |
| The opening story | NewGame (scenario, name) | |
| Menu, Save, Load | the session, Calendar, Stock | none: the session's |
| Options | NewGame, Units (`PeopleSettings`), Profile | `LowerDifficulty`, `NameCompany`, `SetFlag`, `SetOrientations`, `SetShownPeople`; all else is the Profile's |

## The fort

| Screen | Reads | Sends |
|---|---|---|
| **The fort:** rooms, people, menus with their locks, seals of the goals, row of cards, End Week | Fort, Work, Units, Quests (who is away), Training, Records (goals), Finds (how many wait), Week | `EndWeek` (opens End the week?); dragging |
| Goods bar | Stock, Work, Needs, Week (forecast) | opens a good |
| The full goods list; the Goods page | Stock, Work, Needs, Fort (what is locked), Trade | opens |
| Data view: a colour and one number a room | Work, Needs, Prestige | |
| **Build layer** | Fort, Stock, Units (can anybody work there) | `OpenPlace`, `ClosePlace`, `Build`, `AddRoom`, `Demolish`, `MoveBuilding`; Trade's `BuyMissing` (buys the goods, then builds) |
| Building tree | Fort, Prestige, Stock, Work (what it does) | opens Build with that building |
| "Smithy built!" | Fort, Work, Units | opens |
| Decorate | Fort | `PutUp`, `TakeDown`, `Flip`, `MoveStair` |
| **Jobs layer; Jobs screen** | Work, Units, Fort, Stock, Prestige, Captives, Week (forecast); `If` | `GiveJob`, `TakeOffJob`; `Paint`, `SetAuto`, `Priority`; `BuyTile`, `BuyTiles` |
| Toggles layer | Work, Stock, Fort | `Switch`, `SetStep`, `BuyUpgrade` |

## A building from inside

All have the room with its crew, the workers' cards and the page Upgrades. **Upgrades** reads Fort, Stock, Prestige, Work; sends Fort's `BuyUpgrade`, `Undo`, `RaiseTier`, `RaiseGoldLevel`, `BuyAuto`; `BuyMissing`. **A toggle** on any of them sends `Switch`, `SetStep`.

| Screen | Reads besides | Sends besides |
|---|---|---|
| Production (tiles) | Work, Stock | `Paint`, `SetAuto`, `MakeUntil`, `AutoMay`, `LowerLimit`; `BuyTile`; workers |
| Need buildings, Dormitory with its Rooms | Needs, Stock, Units, Relics | `Tick`, `SetMode`, `Newcomers`; workers |
| Infirmary | Units, Work, Stock | `GiveJob` and `TakeOffJob` for its beds; workers |
| Prestige buildings, Gate | Prestige, Relics, Items | workers |
| Buildings of Control | Captives, Work, Needs | workers |
| Warehouse | Stock, Relics | `PutOnCombinator`, `TakeOffCombinator`; opens Inventory |
| Obedience Classroom | Captives, Trade | `SetMark`, `TrainFirst`; opens the captive list |
| Prison | Captives, Units, Needs | opens the captive list |
| Exercise Yard, Training Hall | Training, Captives, Units | `StopLesson`; opens teaching |
| War Room | Quests, Fort | `SetMix`, `Target`, `DoNotDrop` |
| Recruit building, Captive Market building | Finds, Work | `SetWish`; workers |
| Embassy | Factions, Work, Stock | `Paint` (a wagon to a faction); workers |
| Contracts Office | Trade, Work | opens the quest board; workers |
| Arsenal, Supply Room | Items, Stock | none: read only (2970) |
| Market's building | Trade | opens the Market |

## The Market

| Screen | Reads | Sends |
|---|---|---|
| Market: Running short, All goods, closed, winter | Trade, Stock, Needs, Work, Calendar, Week (forecast) | `BuyGoods` with the whole basket as one list ("Add all" too: the view makes the list); `StockUp` |

## Quests

| Screen | Reads | Sends |
|---|---|---|
| **Quest board:** quests, side quests, the map | Quests, Trade, Factions, Events (threats), Finds (loot), Fort, NewGame (home) | `PickQuest`, `ClearSquad` (Call back); `LetGoRequest` (reroll, 10 gold); opens |
| **Squad** with the battle items over it | Quests (chance, injury, checks), Fight (`Match`), Units, Items, Relics, Relations, Needs; `If` | `Send`, `BringBack`, `MoveInSquad`, `ClearSquad`, `AutoSquad`; `Pack`, `Unpack` |
| A side quest's drawer | Trade, Units, Captives, Stock, Relics | `Lend`, `KeepHome`, `HandOver`, `Keep`, `AimAt`, `Deliver`, `KeepGoods`, `LetGoRequest` |
| Leaving: shout, march, on the map | Quests, Units, Asks (the line) | `ClearSquad` (Call back, until End Week) |
| **Mid-quest:** rooms, fight, check, boss, somebody goes down, a check fails | the steps Week played: Quests, Fight's `Record`, Units, Asks | none: all is decided |
| Quest complete, homecoming | the same, Finds, Epithets | |

## The week's end

| Screen | Reads | Sends |
|---|---|---|
| **End the week?** at most four big lines, the worst first; a squad that isn't full comes before all | Week (`EndOfWeek`), and from it Units, Work, Needs, Stock, Quests, Training, Trade, Events | the mending ones: `BuyMissing`, `Deliver`, `Tick`, `BuyTiles`; opens the Jobs screen (people without a job); `EndWeek` |
| **The report** | Records (`Report`), Prestige | opens |
| A small step of Prestige; a new tier | Prestige, Units | opens |
| **The newspaper,** and a story opened | Records (`Paper`), Events | opens the quest a story brings |
| Special edition, the year's page (also the company's chronicle) | Records (`YearPage`) | |
| Old papers | Records (`Weeks`) | |
| Calendar, the year only | Calendar, Records (`ComingUp`, `Weeks`) | |

## People

| Screen | Reads | Sends |
|---|---|---|
| Roster | Units, Needs, Work, Relics, Quests, Trade, Training | opens |
| **A unit's page:** merc, thrall, captive; with the list of relations | Units, Needs, Relics, Work, Relations, Epithets, Captives, Trade, Fight | `Dismiss`, `LetGo`, `Stay`; `SendToPens`; `MakeThrall`, `WinOver`, `SellCaptive`; `TakeOffRelic`; on a merc Relations' `ChooseLoveInterest`, then in its place `Propose` once they are friends, and `ForgetLoveInterest`; opens |
| **Character:** story, voice, portrait, figures | Units, Epithets, Relations (the avatar's marriage), Asks (what is running, the price) | `Rename`, `SetTitle`, `SetArchetypes`, `SetDisposition`, `SetWords`, `SetVoice`, `SetBody`, `SetHeight`, `SetBackgroundShown`, `AskLook`, `AskPose`, `AskSplash`, `AskSheet`, `AskVoice`, `KeepLook`, `DropLook`; `ShowEpithet`, `ShowNewestEpithet`; the avatar, once married to somebody of the other gender: Relations' `SetTryForAChild`; Asks' `Drop` |
| Teaching | Training, Captives, Units, Needs, Work, Week (next week's Morale) | `Teach`, `ChangeTeacher`, `ChangeTarget`, `StopLesson`; `MakeThrall`, `WinOver` |
| Captive list | Captives, Trade, Units, Training, Events (a runaway) | `SellCaptive`, `HandOver`, `Keep`, `AimAt`, `SetMark`, `TrainFirst`, `LetGo`, `Stay` |
| Morale; Terror | Needs, Stock, Units, Relations, Relics, Captives, Fort | `Tick`, `SetMode`, `Newcomers` |

## Things and finds

| Screen | Reads | Sends |
|---|---|---|
| Fortune | Finds | `OpenFinds` |
| The reveal, chests too | Finds, Units, Relics, Items | `OpenFinds` was sent already; `GiveRelic` |
| Who stays | Finds, Units, Work (beds, manpower), Captives | `Hire`, `Capture`, `TurnAway` (Dismiss, Let go), `UndoTurnAway` |
| Relics | Relics, Units, Needs; `If` | `GiveRelic`, `TakeOffRelic`, `SellRelic`, Items' `UseItem` (orbs) |
| Inventory, using an item | Items (`Choices`), Units, Relics | `UseItem`, `SellItem` |

## Prestige, goals, the player's own

| Screen | Reads | Sends |
|---|---|---|
| Prestige menu, a tier's painting | Prestige, Fort, Work | |
| Goals: list, card, finished | Records (`GoalsNow`) | `FollowGoal`, `DropGoal`; opens where a step is done |
| Achievements | Epithets (the list), Profile | |
| **Journal,** ten chapters and the map | Profile; Fort (which chapters are open); NewGame (home) | none: "looked at" is the Profile's |
| AI credit | the session, Asks | none: the session's |

## Rules for every screen

- **Rounded numbers:** 9.2 reads 9, the details show 9.2, and an amount above zero that would round to 0 reads "<1" (3744). One function of the screens' kit does it.
- **Achievements stay hidden until the first one is earned, in any game** (3729): the Profile knows.
- **A quest has one piece of music from its first room to its last** (1837).
- **AI credit:** packs of $5, $10, $20, $40 and $100, no key of the player's own (3479): [ai-credit.md](../ai-credit.md). The accepted page has three switches for the AI's uses (3476); which kinds of requests hang on which: [Asks](Asks.md).

## Doesn't fit yet

Nothing. **A painting of the fort when a tier is reached** is a picture the game takes (2394): it lies beside the save, not in the state; Prestige's row only says week and tier.

## Questions for the designer

None.
