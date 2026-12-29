# Week

The order of a week, from the press on End Week to the first morning of the next one.

**Sources:** v5 `engine/week/index.ts` (`endWeek`, `resolveWeek`, `startNextWeek`, `projectHome`), `week/prep.ts`, `week/plan.ts`; [v6-foundations.md](../v6-foundations.md) sections 2 and 3; [v6-rules.md](../v6-rules.md); [events.md](../events.md) "When an event comes"; [concept-art.md](../concept-art.md) "End the week?". "(n)" is a point of D-1103, FT a note of [future-todo.md](../../future-todo.md). *(Claude's)* marks what I settled for the builder.

## 1. In one sentence

One list says which module does what, in which order, when a week ends; nothing else in the game knows that order.

## 2. Owns

Nothing in the state. It owns the list in part 8 and one derived value, the forecast. *(v5 kept a prepared copy of the next week, `s.prep`; v6 has no need of it, as the whole command runs at once.)*

## 3. Commands

| Command | Refused when | Costs | Taken back |
|---|---|---|---|
| `EndWeek` | Never (2899: "End Week always works"). See part 13 for the manpower limit | nothing | No |

- **A quest is picked, but the squad is not full:** the week ends without a quest, and nobody leaves (v5 `endWeek`). The page "End the week?" says so first of all.
- It runs in the background, on a reader of its own. The screens show the old state and play its facts one after another (foundations, section 3).
- While it plays, no other command is taken. *(Claude's)* The save made meanwhile holds the state before it, the command, and how far the player has watched.

## 4. Calls

| Call | Gives | Asked by |
|---|---|---|
| `Forecast` | What this week will bring at home, if nothing is changed: every fact of the steps marked **home** in part 8, and the values after them (stock, gold, Prestige, Morale) | Views (End the week?, the goods bar, a good's popup, building pages), Trade (Stock up, "Running short") |

The forecast is one derived value. It reads whatever the steps read, so placing a worker works it out again; it runs beside the game (`Ask`), and the last one stands until then. *(Claude's)*

## 5. Facts

**Tells:** `WeekEnded(week)` after the last step at home and away, `WeekBegan(week)` after the new week is dealt. *(Claude's: the screens cut the play there: quest, report, paper.)*

**Hears:** nothing. It calls the modules, one step each.

## 6. Numbers others may raise

None.

## 7. Worked out

`Forecast`, above. **What it leaves out, and the screens must not promise:** the quest's gold and wounds, moods between people, gifts from factions, events. v5 leaves out the same.

> Its Morale is therefore "if nobody quarrels": the real step comes after the relations' step, which throws dice.

## 8. In the week: the order

**Dice:** whether the step throws. **Home:** the forecast runs it. A step is home when it throws no dice *and* doesn't hang on how the quest ended. End week runs all of them, in this order; the forecast runs the home ones, in this order.

### A. The quest (only with a full squad)

| # | Step | Module | Dice | Home | Why here |
|---|---|---|---|---|---|
| 1 | The squad leaves: a `Duty` for each; Work is told the goods of their battle items | Quests | no | **yes** | First, so that nobody works at home and is on the quest too |
| 2 | Who teaches this week: teacher and pupil of each lesson get a `Duty` (also without a quest) | Training | no | **yes** | After 1: who is on the quest or on loan can't teach. Before the work, where their seats stand empty |
| 3 | The walk, one step a room: checks, fights, wounds | Quests, Fight | **yes** | no | Before everything at home, since its gold can pay the week's fees and wages |
| 4 | The squad comes home: gold, goods, finds, favour | Quests | no | no | v5's step 1: "the quest's rewards banked" |

### B. The week at home

| # | Step | Module | Dice | Home | Why here |
|---|---|---|---|---|---|
| 5 | The squad's battle items draw their goods, then the buildings work, one after another in Work's fixed order: toggles take their goods first, then the recipes; the Infirmary heals for its fee | Work | no | **yes** | The squad's goods first, as they were promised to it (D-0993). All of it before the needs, so that this week's bread feeds this week. Toggles go before needs (2866) |
| 6 | The combinator takes its gold | Relics | no | **yes** | Straight after the work, as in v5 |
| 7 | The combinator makes the new relic | Relics | **yes** | no | Apart from 6, so the forecast shows the price and never the relic |
| 8 | Captives: the conversion goes on by the teacher's work; whoever is ready becomes a thrall or a merc if a bed or cell is free | Captives | no | **yes** | After the work it lives on; before the needs, since the new merc eats this week |
| 9 | Captives: Obedience from the Classroom's work | Captives | no | **yes** | Before 10: who is trained this week can be sold this week |
| 10 | `SalesDone`: captives sold and handed over, relics and goods delivered, their gold | Trade | no | **yes** | At End week, not before (2221). *Claude's:* before wages, so the gold can pay them |
| 11 | `PrestigeCounted`: Prestige is counted from what ran; the grace week is used if it is short | Prestige | no | **yes** | It hangs on 5, and Morale hangs on it (1291) |
| 12 | Needs and dreads draw their goods | Needs | no | **yes** | After 5 and 8 |
| 13 | Hunger and thirst are counted; whoever was short three weeks in a row leaves, one a week at most | Needs | no | **yes** | Straight after 12. Before the wages: who leaves draws none |
| 14 | People meet; friends, rivals, couples; their moods | Relations | **yes** | no | After the quest and the work (who was together), before Morale, so the moods count now |
| 15 | Morale and Terror; from them the level each unit may use (Units' `SetSupported`) | Needs | no | **yes** | After 11, 12 and 14. Before 17, which it limits |
| 16 | Wages, into debt if need be | Needs | no | **yes** | After all income of the week but the loans |
| 17 | What people learned: at work, in lessons, on the quest | Work, Training, Quests | no | the first two | After 15: a skill rises only as far as the new Morale allows |
| 18 | Finished lessons end; both go back to their jobs | Training | no | **yes** | After 17, which finished them |
| 19 | `LoansPaid`: the loans end, the fee and what was learned there | Trade | no | **yes** | v5's place, after the wages |
| 20 | Raids, debt collectors and runaways whose time is over, or that were met and lost, are settled; a runaway not caught is gone | Events | no | no | Hangs on the quest. The raid's harm comes next week as its event (3433) |
| 21 | Whoever was dismissed or let go leaves; pictures and voices the AI has made are taken over | Units | no | **yes** | They keep bed, job and relic until End week (2197). *Claude's:* so they work this last week, eat and draw their wage, and only then go. Nobody gains by dismissing early or late |
| 22 | Recruits and captives nobody took in for three weeks go | Finds | no | **yes** | v5 `metWeekEnd`, `P.roster.metWeeks` |
| 23 | Goods spoil, then gold shrinks | Stock | no | **yes** | On what the week left over; so everything the week needs is taken before |
| 24 | `FavourDecays` | Factions | no | **yes** | With the other spoiling. After 10, which pays favour |
| 25 | `LanesFill`: each faction's gifts fill up and arrive | Factions | **yes** (what is in a gift) | no | After 24, as the favour left decides how fast. After 23: what arrives today doesn't spoil today |
| 26 | `RelationsMove`: wars and pacts end, come due, begin to brew | Factions | **yes** | no | Before next week's quests and requests, which follow from them |
| 27 | `StandingChecked`: new steps of favour, debts | Factions | no | no | After all that moves favour; what is new goes into the events' queue before 34 looks at it |
| 28 | Epithets, everybody at once | Epithets | **yes** (which written name) | no | Once a week, at its end (3731): after everything that can earn one |
| 29 | The report, the year's counts | Records | **yes** (who speaks) | no | Last: it tells all of the above. A step of its own though Records mostly listens: only now is the week whole |

### C. The next one

| # | Step | Module | Dice | Home | Why here |
|---|---|---|---|---|---|
| 30 | `RequestsLapse`: requests whose last week this was go | Trade | no | no | Still the old week; their places are free for 38 |
| 31 | `RunningOver`: effects of events whose last week this was end | Events | no | no | After everything that reads them |
| 32 | The week turns: number, season; this week's `Duty` rows end | Calendar, Work | no | no | What follows belongs to the new week |
| 33 | `ThreatsComing`: whether raiders, debt collectors or a runaway come | Events | **yes** | no | They are what must happen, and 34 looks at them first |
| 34 | The week's event: MUST, else the first in the queue, else a random one; **what it brings, now** | Events | **yes** | no | Before the board: an event can put a quest there or change the week (3433, 3435) |
| 35 | `QuestsWished`: which of the coming quests are a faction's | Factions | **yes** | no | Quests can't ask Factions, so the wishes are laid out before the board is dealt |
| 36 | The quest board: ordinary quests are new; the standing ones stay (Nightmare and raid four weeks, a runaway three) | Quests | **yes** | no | After 34 and 26; its factions' cards come from 35 |
| 37 | The recruit building's and the Captive Market's one newcomer each, from **last** week's work | Finds | **yes** | no | v5 `nextWeekQuest`; one a week at most (1499) |
| 38 | `RequestsDealt`: each free place in the Contracts Office gets a new request | Trade | **yes** | no | v5's place, after the board, as some war work moves from one to the other |
| 39 | The newspaper; in the year's first week the special edition | Records | **yes** (which telling) | no | It tells last week's news and this week's event |
| 40 | At most one goal opens by itself | Records | no | no | One card a week (3017) |
| 41 | Old requests to the AI close | Asks | no | no | Last: whatever makes the next week has asked by now |

**Rules for the list**

- **Each line is one step (each room in 3, each building in 5).** Only after it do the modules hear its facts.
- **No step may be moved without its "why here" being answered.** The tests of part 10 stand on the order.
- **A new system** gets its line here, its two marks, and nothing else in this module.

## 9. Content

None. The order is code: it is the one thing in the game that is a sequence of code by nature. *(Claude's)*

## 10. Rules and tests

**The order of money.** Test: 500 gold; one 1★ wound healed (fee 20, `P.roster.injuryFee`); a captive sold for 90; wages 40; the Warehouse is not built, so gold shrinks by 2.3%, rounded down (`P.base.decay.gold`).

> 500 − 20 = 480 (step 5); + 90 = 570 (10); − 40 = 530 (16); 530 × 0.023 = 12.19, so − 12 = **518** (23).
> In another order it is another number: shrinking before the wages would give 570 − 13 − 40 = 517.

**This week's bread feeds this week.** Test: 0 bread, the Kitchen makes 5, the needs want 4. After the week: nobody was short, 1 bread is left. (5 before 12.)

**The toggle goes first.** Test: 6 wood; a toggle takes 4, the needs want 5. The toggle runs, the needs get 2. (2866)

**Forecast and week agree.** Test: a fort with no quest, no combinator, no relation at work: the forecast's stock and gold after step 23 are the real ones at the same place, for a hundred random forts. *This is the most important test of the module.*

**The forecast gives no future away.** Test: run it, change only the seed: it is the same. (No dice.)

**Morale limits what is learned in the same week.** Test: a merc's skill waits at level 9 because their Morale only carried 9; this week it rises to 38, which carries level 10 (`P.morale.forLevel`): the skill reaches 10 this week. (15 before 17; v5 "settleSkills".)

**The year's first week.** Weeks of play begin in week 2 of spring (`P.calendar.startAt` 2), a year has 16 (2001). So play week 16 is week 1 of Year 2: (16 + 2 − 2) ÷ 16 = 1 rest 0. Test: in step 34 of the turn from 15 to 16 only a MUST comes, the queue keeps its first, no random event is thrown (3419, 3434).

**Who was dismissed.** Test: dismiss Ann, end the week: her building made what it would have made with her, the wages hold hers, the next week she is gone and her bed is free. Dismiss her, take it back, end the week: nothing happened. (2197)

**A squad that isn't full.** Test: two of three picked: no `Duty`, both worked at home, the board is new next week.

**A raid nobody met.** A raid's card stands four weeks. Test: it came in week 20; the end of week 23 settles it (20); week 24 shows "the raid hit us", which takes the gold and gives the mood (34). (`P.threats.raidWeeks`; 3433)

## 11. Changed from v5

| v5 | v6 | |
|---|---|---|
| Three presses: End Week, quest, report, each a phase of the game's state | One command; the phases are only what is being played | foundations 3 |
| The next week was prepared on a copy and taken over later | It is dealt at once | the same |
| Dismissed, let go, sold: at once | Steps 10 and 21 | 2197, 2221 |
| Prestige short: some entries dimmed, and lifted again before the work | Only Morale and Terror shrink, so v5's step "lift the dims" is gone | 1291 |
| One company-wide epithet a week, first eight weeks none | All that were earned | 3731 |
| Single "moments" of mercs in the week's end | They are events now | 2308 |
| A raid waited for a week without another event | It comes; the queue waits | 3433 |
| HP was filled up twice in the week | Nobody carries HP from fight to fight; a wound is what stays | *Claude's:* Fight holds no state |
| The Prestige prize was paid while the week ended | It comes with the new tier's event, step 34 or a later week | 1604, 3435 |

## 12. Doesn't fit yet

- **The home steps are not one block.** The foundations' example runs `AtHome` first and the rest after it. But relations, with dice, must stand between the needs and Morale. *Smallest mend:* **one** list, each step with two marks (dice, hangs on the quest); the forecast takes the steps without either, in the same order. It stays one list and one truth.
- **The limit on learning points upward.** Units stands below Needs, but a skill may only rise as far as Morale allows. Mended on [Units.md](Units.md): its table `Supported`, which Needs writes in step 15.
- **A lesson's own limit reads next week's Morale (1088),** and v5 projects it before the week begins. In v6 step 15 stands before 17, so the real week needs nothing extra. Only the lesson's **preview**, during planning, needs next week's level. It comes from the forecast, which Training may not ask. *Smallest mend:* the teaching screen's view puts the two together (Views may); then `Supported` needn't hold next week's level at all.
- **The combinator is one step on [Relics.md](Relics.md)** and throws dice, so its price would be missing in the forecast. *Smallest mend:* two steps, as here: the gold, then the relic.
- **[Training.md](Training.md) counts conversions after the lessons' XP.** Here they stand before the needs, as in v5, since a new merc or thrall eats and draws a wage in the same week. It needs nothing but the teacher's work, which is known after 5. v5's code says it in so many words (`week/index.ts:104`: "a converted captive joins before the needs and wages"); [Captives.md](Captives.md) has the wage from the next week. One of the two pages must change; the code is the newer source I found.
- **Quest XP hangs on the quest, work XP doesn't.** So step 17 is three steps with their own marks, not one.

## 13. Questions for the designer

1. **More people at work than the manpower allows: what does End Week do?** In v5 it waits and names how many must idle (1121). The accepted "End the week?" page says End Week always works (2899). *Proposed:* it stays as v5 has it, as the only exception: the page's first line says "2 too many at work", its button opens the Jobs screen, and End Week waits until it is mended. *(Part 3 says "never"; this is the one line that would change.)*
