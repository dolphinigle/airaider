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
- **One value for a thing that stands on many screens** *(Claude's names)*: `PersonView` (the card and the row of every list of people, 3714, 4173; as built, it was `UnitCard` and `UnitRow` here), `GoodCard`, `BuildingPlateView` with its `SeatView`s (a room's plate on the Jobs layer and screen), `PlaceView` (what a place says to somebody in hand), `LootCard`, `QuestNotice`, `RelicCard`, `EffectLine`, `SpokenLine`.
- **`SpokenLine`, wherever somebody speaks:** who, the text, its expression (one of 19, 3879), and whether it can be heard. The expression gives clip, face and pose. Two ways to play it, and the view says which: **comments beside each other** (paper, special edition, report): all show, one by chance is heard each time the screen is opened, never the same person twice running, a press on a face plays theirs (3890, 3894). **A conversation** (a quest's start, mid-quest, leaving, homecoming): one at a time, in order, each is heard (3891). Which comment is heard is the screen's own chance and stands nowhere.
- **`Outside`:** the fort's land, season, this week's weather, and the player's flag. Asked by every picture that shows the outdoors or a flag. The hour is the screen's: always day, and one night in about 7 seconds as a week ends.
- **No Power anywhere** (2414).
- **Not in the state:** what is open, picked, filtered, sorted; animations; what was looked at. The few of these that a save keeps (the Market's tier switches, the goods bar's opened rows, the last sorting) lie on the session's `Desk`; no module reads it.

*"Opens" in the last column is no command, only a way to another screen. All commands with their modules: [all-words.md](all-words.md).*

## On every screen

| Piece | Shows | Reads | Sends |
|---|---|---|---|
| Top bar | week and season, next raid; Prestige tier, gold, free Prestige with the way to the next prize; manpower, Morale; Terror, captives, Control against Defiance; injured, about to leave | Calendar, Events, Prestige, Stock, Work, Needs, Units, Captives, Week (forecast) | opens |
| A good's popup | stock, weeks it lasts, who makes and uses it, its chain | Stock, Work, Needs, Fort, Trade, Week (forecast) | opens; it only informs (3658) |
| A trait's popup (4104) | what it is, what it changes, the building it helps in, what it clashes with, who has it | Units, Fort | opens; it only informs |
| Every other popup (4121) | [popups.md](../popups.md) has the list and what is on each | the module that owns the thing | opens; it only informs |
| Left menu | every place with its number (how many wait), its lock and what opens it | Fort, Finds, Quests, Trade, Records, Factions, Prestige | opens |
| A prize, wherever one is won | the loot card and what it is for | the module that owns the thing | |
| A unit's card, and **the card or row of every list of people** (4173; one component, only paper, corner and last line change): Roster, captive list, Mail Room, teaching, who stays | the same facts everywhere | Units, Needs, Relics, Work, Vacation (the hammock), Captives (recovering), Retirement (a letter's home), Relations, Epithets | opens |
| Dragging a unit | every place green with what they would add, or why not | Work, Needs, Trade, Quests; `If` | `GiveJob` (also swaps), `TakeOffJob`; `Seat`; `Lend`; `GiveRelic` |
| The general dialog | a question before what can't be taken back | the command's refusal and its loss | the command asked about |

## Before the game

| Screen | Reads | Sends |
|---|---|---|
| Title | the saves, Profile | opens New company, Load, Options |
| New company, seven pages: story and difficulty; you, rolled; you, created; companions; home; name and flag; look over | NewGame (`Draft` with its `Flavor`, `PointsLeft`, `MayBegin`), Factions (the lands), Units (the people; the avatar's words can be changed here and later, 3996) | NewGame's: `NewCompany`, `PickScenario`, `PickDifficulty`, `Wish`, `Roll`, `ChooseWay`, `Choose`, `WriteSelf`, `PickHome`, `NameCompany`, `SetFlag`, `Begin` |
| The opening story | NewGame (scenario, name) | |
| Menu, Save, Load | the session, Calendar, Stock | none: the session's |
| Options (`GameOptionsView` for what belongs to the game; volumes and window are the app's own, `options.json` beside the saves) | NewGame, Units (`PeopleSettings`), Relations (`ChildrenSetting`) | `LowerDifficulty`, `NameCompany`, `SetFlag`, `SetOrientations`, `SetShownPeople`, `SetChildren`; all else is the app's |

## The fort

| Screen | Reads | Sends |
|---|---|---|
| **The fort:** rooms, people, menus with their locks, seals of the goals, row of cards, End Week | Fort, Work, Units, Quests (who is away), Training, Records (goals), Finds (how many wait), Week; **outside:** Factions (land, `Weather`), Calendar (season), NewGame (`Flag`) | `EndWeek` (opens End the week?); dragging |
| Goods bar | Stock, Work, Needs, Week (forecast) | opens a good |
| The full goods list; the Goods page | Stock, Work, Needs, Fort (what is locked), Trade | opens |
| Data view: a colour and one number a room | Work, Needs, Prestige, Units (injuries) | |
| **Build layer** | Fort, Stock, Units (can anybody work there) | `OpenPlace`, `ClosePlace`, `Build`, `AddRoom`, `Demolish`, `MoveBuilding`; Trade's `BuyMissing` (buys the goods, then builds) |
| Building tree | Fort, Prestige, Stock, Work (what it does) | opens Build with that building |
| "Smithy built!" | Fort, Work, Units | opens |
| Decorate | Fort | `PutUp`, `TakeDown`, `Flip`, `MoveStair` |
| **Jobs layer; Jobs screen** | Work, Units, Fort, Stock, Prestige, Captives, Week (forecast); `If` | `GiveJob`, `TakeOffJob`; `Paint`, `SetAuto`, `Prioritize`; `BuyTiles` |
| Toggles layer | Work, Stock, Fort | `Switch`, `SetStep`, `BuyUpgrade` |

## A building from inside

All have the room with its crew, the workers' cards and the page Upgrades. **Upgrades** reads Fort, Stock, Prestige, Work; sends Fort's `BuyUpgrade`, `Undo`, `RaiseTier`, `RaiseGoldLevel`, `BuyAuto`; `BuyMissing`. **A toggle** on any of them sends `Switch`, `SetStep`.

| Screen | Reads besides | Sends besides |
|---|---|---|
| Production (tiles) | Work, Stock | `Paint`, `SetAuto`, `MakeUntil`, `AutoMay`, `LowerLimit`; `BuyTiles`; workers |
| Need buildings, Dormitory with its Rooms | Needs, Stock, Units, Relics | `Tick`, `SetMode`, `Newcomers`; workers |
| Infirmary | Units, Work, Stock | `GiveJob` and `TakeOffJob` for its beds; workers |
| Prestige buildings | Prestige, Relics, Items | workers |
| **The Gate, the Port:** the land and the weather seen through the opening (3908, 3916, 3927). **The player's flag** hangs on the Gate at all four tiers, long banners, and in the Guild Hall at tiers 2 and 3 (3909, 3926) | Prestige; `Outside` | workers (the Gate has none) |
| Buildings of Control | Captives, Work, Needs | workers |
| Warehouse | Stock, Relics | `PutOnCombinator`, `TakeOffCombinator`; opens Inventory |
| Obedience Classroom | Captives, Trade | `SetMark`, `TrainFirst`; opens the captive list |
| Prison | Captives, Units, Needs | opens the captive list |
| Exercise Yard, Training Hall | Training, Captives, Units | opens teaching, with that lesson; nothing is stopped here (3716) |
| War Room | Quests, Fort | `SetMix`, `LookFor`, `DoNotLookFor` |
| Recruit building, Captive Market building | Finds, Work | `SetWish`; workers |
| Embassy | Factions, Work, Stock | `Paint` (a wagon to a faction); workers |
| **A faction's page** in it: its home, its envoy (and "Dismiss"), a greeting, the step's name large, the week's change with its reasons, what the steps give | Factions (`Step`, `NextWeek`, `Greetings`, `Deals`, `Lanes`, `RelationOf`), Work, Stock | the same |
| **Holiday Room** (4167): who is on vacation with their weeks, the places by tier, who else is idle and for how long | Vacation (`Places`, `IdleWeeks`), Units, Fort | `GiveVacation` |
| **Mail Room** (4168, 4173): a letter for everybody retired; opened: picture, card, the whole epilogue, what rehiring takes | Retirement (`Retired`, `EpilogueOf`, `RoomForRetired`), Units, Epithets, Relations, Fort, Work (a free bed) | `Rehire`, `CallOff`, `CutContact`; opens Memories |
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
| **Quest board:** quests with the badge of what lies on them and how many weeks it still lasts, side quests, the map | Quests (`ConditionsNow`), Trade, Factions, Events (threats), Finds (loot), Fort, NewGame (home) | `PickQuest`, `CallBackSquad`; `LetGoRequest` (reroll, 10 gold); opens |
| **Squad** with the battle items over it | Quests (chance, injury, checks), Fight (`Match`), Units, Items, Relics, Relations, Needs; `If` | `PutInSquad`, `TakeFromSquad`, `ClearSquad`, `AutoSquad`, `SendSquad`, `CallBackSquad`; `Pack`, `Unpack` |
| A side quest's drawer | Trade, Units, Captives, Stock, Relics | `Lend`, `HandOver`, `HandOverRelic`, `Deliver`, `TakeBack`, `TurnDown` |
| Leaving: the envoy and a merc's answer, shout, march, on the map | Quests (`SquadLeft`), Units, Factions (the flag), Asks (the line) | `CallBackSquad` (until End Week) |
| **Mid-quest:** the banner of a condition, rooms, fight, an item breaks a mod, check, boss, somebody goes down, a check fails | the steps Week played: Quests, Fight's `Record` (with the force of each blow), Units (looks, voices), Asks | none: all is decided |
| Quest complete, homecoming (a conversation, 3894) | the same, Finds, Epithets | |

## The week's end

| Screen | Reads | Sends |
|---|---|---|
| **End the week?** at most four big lines, the worst first; a squad that isn't full comes before all | Week (`EndOfWeek`), and from it Units, Work, Needs, Stock, Quests, Training, Trade, Events | the mending ones: `BuyMissing`, `Deliver`, `Tick`, `BuyTiles`; opens the Jobs screen (people without a job); `EndWeek` |
| **The report,** at most four comments | Records (`Report`), Prestige | opens |
| A small step of Prestige; a new tier | Prestige, Units | opens |
| **The newspaper,** and a story opened: laid out by the stars of its event, five ways, two MUST side by side, or none (4019); BREAKING on each MUST; **a merc who retired (the letter is the button) or came back** (4228); the small news; the engravings chosen for the middle, and those for spare room at the right, as many as fit; the comments | Records (`Paper`), Events, NewGame (the company's name), Calendar | opens the quest a story brings |
| **An epilogue** (4171, 4228), one tall sheet: the letter, the full card, their memories at "Uncommon and up" | Retirement, Units, Records (`MemoriesOf`) | |
| Special edition, the year's page (also the company's chronicle) | Records (`YearPage`) | |
| Old papers | Records (`Weeks`) | |
| Calendar, the year only | Calendar, Records (`ComingUp`, `Weeks`) | |

## People

| Screen | Reads | Sends |
|---|---|---|
| Roster | Units, Needs, Work, Vacation, Relics, Captives, Quests, Trade, Training | opens |
| **A unit's page:** merc, thrall, captive; with the list of relations | Units, Needs, Relics, Work, Vacation, Retirement (the check of `Retire`), Relations, Epithets, Captives, Trade, Fight; **the family:** Relations' `ChildrenNotHome` ("expecting a child with Bera", "their daughter grows up in the Elven Woods"); why somebody can't be the Love Interest | `Retire` or `Dismiss`, in one place: the button says which of the two it is; `LetGo`, `Stay`; `SendToPens`; `Convert`, `SellCaptive`; `TakeOffRelic`; on a merc Relations' `ChooseLoveInterest`, then in its place `Propose` once they are friends, and `ForgetLoveInterest`; opens |
| **Character:** story, voice, portrait, figures with the sounds of work, free time and attack (3977) | Units, Epithets, Relations (the avatar's marriage), Asks (what is running, the price), Records (`MemoriesOf`); content: the list of sounds | `Rename`, `SetArchetypes`, `SetDisposition`, `SetText`, `SetLines`, `SetVoice`, `SetAttackSounds`, `SetWorkSounds`, `SetLeisureSound`, `SetBody`, `SetHeight`, `AskLook`, `AskPoses`, `AskSplash`, `AskSheet`, `AskVoice`, `KeepLook`, `DropLook`, `WearLook`; `ShowEpithet`, `ShowNewestEpithet`; the avatar, once married to somebody of the other gender: Relations' `SetTryForAChild`; for their child still away `NameChild`, also on the opened birth story; Asks' `Drop` |
| Teaching | Training, Captives, Units, Needs, Work, Week (next week's Morale) | `Teach`, `ChangeTeacher`, `ChangeTarget`, `StopLesson`; `Convert` |
| Captive list | Captives, Trade, Units, Training, Events (a runaway) | `SellCaptive`, `KeepCaptive`, `HandOver`, `TakeBack`, `SetMark`, `TrainFirst`, `LetGo`, `Stay` |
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

## As built (`v6/packages/simulation/Views`)

- **`PersonView`:** `reading.PersonView(id)`, `.Roster()` (mercs, then thralls), `.CaptiveList()` (the newest first), all worked out once and kept. It names the room they are shown in: where they work, else the Common Room, a captive the Prison.
- **Its red stamp** (`StampView`): AWAY (quest, loan, escaped), BUSY (in a lesson), SOLD, LEAVES (gone when the week ends), with the weeks where they are known.
- **Filters and order** (`Picking`, `PickedBy`): icons of one group add up, groups narrow each other; one trait, people or gender from the funnel; whoever lacks the sorted skill comes last and is pale.
- **The teaching screen** (`TeachingView`, `LessonCard`): everybody as in the lists, with what a lesson could bring them (`Learns`); the two buildings with their places; and one lesson in full, before it begins or while it runs. **The card holds the commands of its buttons** (`Start`, `Instead`), so the page decides nothing; without a button it says why.
- **What it costs a captive to become one of us** (`RecoveryView`): one block for the teaching screen, the captive's page and the unit's own page (4095).

## Doesn't fit yet

**The family has no accepted picture of its own on two screens:** the lines about a child and the buttons Love Interest and Propose are not on the accepted page of a unit, the switch "Try for a child" not on Character ([concept-art.md](../concept-art.md)). They take the look of their neighbours until somebody draws them. **A painting of the fort when a tier is reached** is a picture the game takes (2394): it lies beside the save, not in the state; Prestige's row only says week and tier.

## Questions for the designer

None.
