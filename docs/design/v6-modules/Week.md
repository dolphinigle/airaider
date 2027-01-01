# Week

The order of a week, from the press on End Week to the first morning of the next one.

Uses: all modules above it in the foundations' table.

**Sources:** v5 `engine/week/index.ts` (`endWeek`, `resolveWeek`, `startNextWeek`, `projectHome`), `week/prep.ts`, `week/plan.ts`; [v6-foundations.md](../v6-foundations.md) sections 2 and 3; [v6-rules.md](../v6-rules.md); [events.md](../events.md) "When an event comes"; [concept-art.md](../concept-art.md) "End the week?". "(n)" is a point of D-1103, FT a note of [future-todo.md](../../future-todo.md). *(Claude's)* marks what I settled for the builder. **Built** (task 3.12): `v6/packages/simulation/Week`; the list in part 8 holds in code (`Order.cs`) the lines whose systems stand, each new system adds its own.

## 1. In one sentence

One list says which module does what, in which order, when a week ends; nothing else in the game knows that order.

## 2. Owns

Nothing in the state. It owns the list in part 8 and three derived values (part 7). *(v5 kept a prepared copy of the next week, `s.prep`; v6 has no need of it, as the whole command runs at once.)*

## 3. Commands

| Command | Refused when | Costs | Taken back |
|---|---|---|---|
| `EndWeek` | only over the manpower limit, with that reason (1121; part 13); else never (2899: "End Week always works") | nothing | No |

- **A quest is picked, but the squad is not full:** the week ends without a quest, and nobody leaves (v5 `endWeek`). The page "End the week?" says so first of all.
- It runs in the background, on a reader of its own. The screens show the old state and play its facts one after another (foundations, section 3).
- While it plays, no other command of the player's is taken. *(Claude's)* Answers of the AI go in, onto the new state. Nothing can be saved until the player is back on the fort (4074). First of all `EndWeek` calls Asks' `NextRound`.

## 4. Calls

| Call | Gives | Asked by |
|---|---|---|
| `Forecast` | What this week will bring at home, if nothing is changed: every fact of the steps marked **home** in part 8 (Morale and Terror stand in `SpiritsSet`), and for everything held (goods, gold, Prestige) what there is after it and the week's page of its book | Views (End the week?, the goods bar, a good's popup, building pages, the Market's "Running short") |
| `LevelsNextWeek` | The level each unit's Morale or Terror will carry after this week: the home steps run once, with next week's level taken as this week's *(v5 projects it the same way, 1088)* | own step 1, which hands it to Needs; Views (Teaching) |
| `EndOfWeek` *(comes with its screen, task 3.19)* | The troubles for "End the week?", the worst first. Each module works out its own (Units: who leaves; Work: `WithoutJob`; Quests: a squad that isn't full, a packed battle item whose goods have since been used for something else ...); Week only orders them | Views |

Condition and effect: none.

No module below may ask these: what one of them needs is handed to it. The forecast is one derived value. It reads whatever the steps read, so placing a worker works it out again; it runs beside the game (`Ask`), and the last one stands until then. *(Claude's)*

## 5. Facts

**Tells:** `WeekEnded(week)` after the last step at home and away, `WeekBegan(week)` after the new week is dealt. *(Claude's: the screens cut the play there: quest, report, paper.)*

**Hears:** nothing. It calls the modules, one step each.

## 6. Numbers others may raise

None.

## 7. Worked out

`Forecast`, `LevelsNextWeek`, `EndOfWeek`, above. **What the forecast leaves out, and the screens must not promise:** the quest's gold and wounds, moods between people, gifts from factions, events. v5 leaves out the same.

> Its Morale is therefore "if nobody quarrels": the real step comes after the relations' step, which throws dice.

## 8. In the week: the order

**Dice:** whether the step throws. **Home:** the forecast runs it. A step is home when it throws no dice *and* doesn't hang on how the quest ended. End week runs all of them, in this order; the forecast runs the home ones, in this order. It is one list, not two. A small part of a home step that must throw (`Unseen`, foundations section 2) is passed over by the forecast.

### A. The quest

| # | Step | Module | Dice | Home | Why here |
|---|---|---|---|---|---|
| 1 | `ForeseeSpirits`: the level each unit will carry after this week (`LevelsNextWeek`) is written into Units' `Carried` | Needs | no | **yes** | First of all: lessons use the higher of this week's and next week's level (1088) |
| 2 | `SquadLeaves`: a full squad's `Duty` rows turn from *planned* to *on a quest*, the goods of its battle items are taken. A squad that isn't full is let go | Quests | no | **yes** | Before everything at home, so that nobody works at home and is on the quest too, and the squad's goods go first, as they were promised to it (D-0993) |
| 3 | `SeatLessons`: teacher and pupil of each lesson get a `Duty` (also without a quest) | Training | no | **yes** | After 2: who is on the quest or on loan can't teach. Before the work, where their seats stand empty |
| 4 | `RoomPlayed`, one step a room: checks, fights, wounds | Quests, with Fight | **yes** | no | Before everything at home, since its gold can pay the week's fees and wages |
| 5 | `SquadHome`: gold, goods, finds, favour | Quests | no | no | v5's step 1: "the quest's rewards banked" |

4 and 5 only when a squad left.

### B. The week at home

| # | Step | Module | Dice | Home | Why here |
|---|---|---|---|---|---|
| 6 | `Run`: the buildings work, one after another in Work's fixed order: toggles take their goods first, then the recipes; the Infirmary heals for its fee | Work | no | **yes** | All of it before the needs, so that this week's bread feeds this week. Toggles go before needs (2866) |
| 7 | `Combine`: the combinator makes the new relic. It costs no gold (1118) | Relics | **yes** | no | Straight after the work, as in v5 |
| 8 | `ConversionsGoOn`: who recovers is a week further; then this week's conversions happen, to a merc or a thrall, the weeks to recover by the teacher's work | Captives | no | **yes** | After the work it lives on; before the needs and the wages, since the new merc eats and is paid this week (v5 week/index.ts:104) |
| 9 | `TrainCaptives`: Obedience from the Classroom's work | Captives | no | **yes** | Before 10: who is trained this week can be sold this week |
| 10 | `SalesDone`: captives sold and handed over, relics and goods delivered, their gold | Trade | no | **yes** | At End week, not before (2221). *Claude's:* before wages, so the gold can pay them |
| 11 | `Count`: Prestige is counted from what ran; the grace week is used if it is short | Prestige | no | **yes** | It hangs on 6, and Morale hangs on it (1291) |
| 12 | `CountIdle`: who of the idle is on vacation (Vacation); then `Use`: needs and dreads draw their goods | Vacation, Needs | no | **yes** | After 6 and 8; `CountIdle` first, since who is on vacation uses 90% less |
| 13 | `CountHunger`: hunger and thirst are counted; whoever was short three weeks in a row leaves, one a week at most | Needs | no | **yes** | Straight after 12. Before the wages: who leaves draws none |
| 14 | `PeopleMeet`: friends, rivals, couples; whose wedding, birth, first birthday or return falls in the coming week; their moods | Relations | **yes** | no | After the quest and the work (who was together), before Morale, so the moods count now |
| 15 | `SetSpirits`: Morale and Terror; from them the level each unit may use (Units' `SetCarried`) | Needs | no | **yes** | After 11, 12 and 14. Before 17 to 19, which it limits |
| 16 | `PayWages`, into debt if need be | Needs | no | **yes** | After all income of the week but the loans |
| 17 | `Learn`: what people learned at work | Work | no | **yes** | After 15: a skill rises only as far as the new Morale allows |
| 18 | `LessonsPay`: what the pupils learned | Training | no | **yes** | the same |
| 19 | `QuestLearned`: what the squad learned | Quests | no | no | the same. A step of its own, since it hangs on the quest |
| 20 | `LessonsEnd`: finished lessons end; both go back to their jobs | Training | no | **yes** | After 18, which finished them |
| 21 | `LoansPaid`: the loans end, the fee and what was learned there | Trade | no | **yes** | v5's place, after the wages |
| 22 | `LeaversGo`: whoever was dismissed, let go or retires leaves | Units | no | **yes** | They keep bed, job and relic until End week (2197). *Claude's:* so they work this last week, eat and draw their wage, and only then go. Nobody gains by dismissing early or late |
| 23 | `ComeBack`: the retired merc who was called back is one of us again, in the bed held for them; who retired and who came back is noted for the paper; has somebody left who was to say something about it, another speaks | Retirement | only for that | no | After 22, so that both stand in one place for 37. After needs and wages: they live here from the next week on (4157) |
| 24 | `WaitingLeave`: recruits and captives nobody took in for three weeks go | Finds | no | **yes** | v5 `metWeekEnd`, `P.roster.metWeeks` |
| 25 | `FavourFades` | Factions | no | **yes** | Just before the other spoiling, which closes the book of the week. After 10, which pays favour |
| 26 | `GoodsSpoil`: goods and gold, then the book is closed | Stock | no | **yes** | On what the week left over; so everything the week needs is taken before |
| 27 | `LanesFill`: each faction's gifts fill up and arrive | Factions | **yes** (what is in a gift) | no | After 25, as the favour left decides how fast. After 26: what arrives today doesn't spoil today |
| 28 | `RelationsMove`: wars and pacts end, come due, begin to brew | Factions | **yes** | no | Before next week's quests and requests, which follow from them |
| 29 | `LooksAtThem`: new steps of favour, debts | Factions | no | no | After all that moves favour; what is new goes into the events' queue before 37 looks at it |
| 30 | `SideQuestsLapse`: side quests whose last week this was go | Trade | no | **yes** | Still the old week; their places are free for 41 |
| 31 | `OldCardsGo`: cards nobody went on and whose last week this was leave the board. What a raid, collectors or a runaway leave behind is settled as it goes | Quests (Events hears) | no | no | Before the week is over, so that the raid's harm is next week's news (3433); in the old week, since the card may still be gone to in it. A card the squad went on is settled when the squad is home (5) |
| 32 | `Look`: epithets, everybody at once | Epithets | **yes** (which written name) | no | Once a week, at its end (3731): after everything that can earn one |
| 33 | `CloseWeek`: the report, the year's counts | Records | **yes** (who speaks) | no | Last: it tells all of the above. A step of its own though Records mostly listens: only now is the week whole |

### C. The next one

| # | Step | Module | Dice | Home | Why here |
|---|---|---|---|---|---|
| 34 | `WeekTurns`: number, season | Calendar | no | no | What follows belongs to the new week |
| 35 | `EndDuties`: `Duty` rows that are over end | Work | no | no | By the new week's number, so after 34. Before 36: who is back can be chosen again |
| 36 | `ThreatsCome`: whether raiders, debt collectors or a runaway come | Events | **yes** | no | They are what must happen, and 37 looks at them first |
| 37 | `NewsComes`: what an event did to a number and is over ends; then MUST; then who retired or came back; else the first in the queue, else a random one; **what it brings, now** | Events | **yes** | no | Before the board: an event can put a quest there, lay something on the quests for 1 to 4 weeks, or give the whole board to one faction (3433, 3435, 3989). After 14, so a birth due this week can be shown this week |
| 38 | `WishQuests`: which of the coming quests are a faction's; all of them, if this week's event says so | Factions | **yes** | no | Quests can't ask Factions, so the wishes are laid out before the board is dealt |
| 39 | `DealBoard`: what lies on the quests and is over goes; ordinary quests are new, with a sure card for each land, country or enemy something lies on; the standing ones stay (Nightmare and raid four weeks, a runaway three) | Quests | **yes** | no | After 37 and 28; its factions' cards come from 38 |
| 40 | `NewcomersCome`: the recruit building's and the Captive Market's one newcomer each, from **last** week's work | Finds | **yes** | no | v5 `nextWeekQuest`; one a week at most (1499) |
| 41 | `SideQuestsCome`: each free place in the Contracts Office gets a new side quest | Trade | **yes** | no | v5's place, after the board, as some war work moves from one to the other |
| 42 | `Print`: the small news, who says what, the engravings by the stars of the week's event; one request to the AI for all comments | Records | **yes** (which telling, which engravings) | no | It tells last week's news and this week's event |
| 43 | `OpenAGoal`: at most one goal opens by itself | Records | no | no | One card a week (3017) |
| 44 | `CloseOld`: old requests to the AI close | Asks | no | no | Last: whatever makes the next week has asked by now |

**Rules for the list**

- **Each line is one step (each room in 4, each building in 6).** Only after it do the modules hear its facts.
- **No step may be moved without its "why here" being answered.** The tests of part 10 stand on the order.
- **A new system** gets its line here, its two marks, and nothing else in this module.

## 9. Content

None. The order is code: it is the one thing in the game that is a sequence of code by nature. *(Claude's)*

## 10. Rules and tests

**The order of money.** Test: 500 gold; one 1★ wound healed (fee 20, `P.roster.injuryFee`); a captive sold for 90; wages 40; the Warehouse is not built, so gold shrinks by 2.3%, rounded down (`P.base.decay.gold`).

> 500 − 20 = 480 (`Run`); + 90 = 570 (`SalesDone`); − 40 = 530 (`PayWages`); 530 × 0.023 = 12.19, so − 12 = **518** (`GoodsSpoil`).
> In another order it is another number: shrinking before the wages would give 570 − 13 − 40 = 517.

**This week's bread feeds this week.** Test: 0 bread, the Kitchen makes 5, the needs want 4. After the week: nobody was short, 1 bread is left. (`Run` before `Use`.)

**The toggle goes first.** Test: 6 wood; a toggle takes 4, the needs want 5. The toggle runs, the needs get 2. (2866)

**Forecast and week agree.** Test: a fort with no quest, no combinator, no relation at work: the forecast's facts, stock and gold are the real ones up to `WeekEnded`, for a hundred random weeks: 25 forts put together by chance, somebody pressing whatever can be pressed, four weeks each. Every fact and every pile must be the same. *This is the most important test of the module.*

**The forecast gives no future away.** Test: run it, change only the seed: it is the same. (No dice.)

**Morale limits what is learned in the same week.** Test: a merc's skill waits at level 9 because their Morale only carried 9; this week it rises to 39, which carries level 10 (`P.morale.forLevel`): the skill reaches 10 this week. (`SetSpirits` before `Learn`; v5 "settleSkills".)

**The year's first week.** Weeks of play begin in week 2 of spring (`P.calendar.startAt` 2), a year has 16 (2001). So play week 16 is week 1 of Year 2: (16 + 2 − 2) ÷ 16 = 1 rest 0. Test: in `NewsComes` of the turn from 15 to 16 only a MUST comes, the queue keeps its first, no random event is thrown (3419, 3434).

**Who was dismissed.** Test: dismiss Ann, end the week: her building made what it would have made with her, the wages hold hers, the next week she is gone and her bed is free. Dismiss her, take it back, end the week: nothing happened. (2197)

**One retires, one comes back.** Test: in week 50 Dagg retires and Mira is called back. The end of 50: Dagg works, eats, is paid, goes (`LeaversGo`); Mira stands in the roster (`ComeBack`); neither eats twice. Week 51's paper has both, half each; the queue waits. (4157, 4214)

**A child's step and a full queue.** Test: the birth is due in week 44. The end of 43 tells it (`PeopleMeet`), Events puts it in the queue, `NewsComes` of the same press shows it in week 44. Is a raid due in 44, the raid comes and the birth waits: week 45. The first birthday then counts from 45. ([Relations.md](Relations.md) part 10, "One family over the weeks")

**Something lies on the quests for three weeks.** Test: a land in danger is shown in week 30 (`NewsComes`); the boards of 30, 31 and 32 have a card there (`DealBoard`); in the press from 32 to 33 it goes before the board is dealt.

**A squad that isn't full.** Test: two of three picked: no `Duty`, both worked at home, the board is new next week.

**A raid nobody met.** A raid's card stands four weeks. Test: it came in week 20; the end of week 23 settles it (`OldCardsGo`); week 24 shows "the raid hit us", which takes the gold and gives the mood (`NewsComes`). (`P.threats.raidWeeks`; 3433)

## 11. Changed from v5

| v5 | v6 | |
|---|---|---|
| Three presses: End Week, quest, report, each a phase of the game's state | One command; the phases are only what is being played | foundations 3 |
| The next week was prepared on a copy and taken over later | It is dealt at once | the same |
| Dismissed, let go, sold: at once | `LeaversGo` and `SalesDone` | 2197, 2221 |
| Prestige short: some entries dimmed, and lifted again before the work | Only Morale and Terror shrink, so v5's step "lift the dims" is gone | 1291 |
| One company-wide epithet a week, first eight weeks none | All that were earned | 3731 |
| Single "moments" of mercs in the week's end | They are events now | 2308 |
| A raid waited for a week without another event | It comes; the queue waits | 3433 |
| HP was filled up twice in the week | Nobody carries HP from fight to fight; a wound is what stays | *Claude's:* Fight holds no state |
| The Prestige prize was paid while the week ended | It comes with the new tier's event, in `NewsComes` of this week or a later one | 1604, 3435 |

## 12. Doesn't fit yet

Nothing.

## 13. Questions for the designer

None. *(Too many at work for the manpower: End Week waits, in the designer's words "you cant end week if you dont have an idle merc", 1121, and "the "cannot end of week" guard is enough", 1763. The accepted page's "End Week always works" was Claude's line: this is the one exception. Its first line says how many are too many, its button opens the Jobs screen.)*
