# Captives

Uses: Core, Stock, Units, Fort, Work, Training. Point numbers in brackets are D-1103's. `P.…` is a key of `v5/src/engine/params.ts`.

## 1. In one sentence

What the fort does with its captives: train their Obedience so they can be sold, make them thralls, or win them over as mercs.

## 2. Owns

**Table `Captivity`,** one row for each unit whose `Standing` is Captive.

| Field | What | Why kept |
|---|---|---|
| `Obedience` | work done on them, hundredths | |
| `Mark` | `Train`, `TrainThenSell`, `DontTrain` | the player's choice; everybody begins with `Train` |
| `Ahead` | none, or a number: 1 is next | the player's "Train first", or set by Trade for a request |
| `AheadFor` | `Player` or `Buyer` | a buyer's come before the player's |

**Table `Conversion`,** by lesson: `Aim` (`MakeThrall`, `WinOver`), `Progress` (hundred-thousandths of the whole), `Weeks` (whole, done). The lesson itself, with place and teacher, stands in Training.

Pens are counted, not kept: four for each Prison less the captives held. Nobody has a pen of their own.

Not here: beds and cells (Work), the sale (Trade), the escape (Events writes a `Duty`; the captive is "on the run").

## 3. Commands

All free, only while planning.

| Command | Refused when | Taking back |
|---|---|---|
| `SetMark` | on the run | set again |
| `TrainFirst` | fully trained; being converted; on the run | press again |
| `MakeThrall` with a teacher | the Exercise Yard doesn't stand or both places are taken; the teacher isn't a merc or has no Intimidation; laid up; in a lesson; no Prison; the captive is on the run or set aside for a buyer | stop the lesson |
| `WinOver` with a teacher | the same, with Leadership; too strong for this teacher | stop the lesson: the progress is lost |
| `ChangeTeacher` | the same | the progress stays (1514) |
| `SendToPens` a thrall | not a thrall; no free pen | convert them again |

- `TrainFirst` clears a `DontTrain`.
- **No free cell or bed** does not stop a conversion from beginning; it waits at its end.
- `LetGo` is Units'. `Sell` is Trade's.
- Captives `Forbid`s Fort to demolish a Prison whose pens are needed.
- `SendToPens` is on the thrall's own page. It happens at once and is free (D-0857).

## 4. Calls

| Call | Who asks |
|---|---|
| `PriceOf(unit)`, `PriceOfStar(star)` | Trade, Finds, Factions |
| `FreePens` | Finds, Events |
| `IsTrained(unit)`, `WeeksUntilTrained(unit)`, `WeeksIfFirst(unit)` | Trade |
| `Aim(change, unit, place in the row)`, `StopAiming(change, unit)` | Trade, for a request |
| `AddObedience(change, unit, amount)`, up or down, within the bar | Events (1685, 1686) |

**Taking somebody in** is Units' `Join` with the standing Captive; Finds and Events do it, and a free pen must be there.

Effects for the shared language: *Obedience up or down.* Conditions: *a captive is held; a captive is fully trained.*

## 5. Facts

**Tells:** `CaptiveTrained` (fully), `CaptiveTrainedSome` (work done), `ThrallMade` (teacher), `CaptiveWonOver` (teacher), `ConversionWaits` (why), `SentToPens`.

**Hears**

| Fact | What it does |
|---|---|
| Units `UnitJoined`, `StandingChanged` to captive | a new row, Obedience 0 |
| Units `StandingChanged` from captive, `UnitLeft` | the row goes, and its conversion |
| Units `StarChanged` | nothing to do: price and need are worked out anew, the work done stays |
| Training `LessonStopped` | the conversion's row goes |

## 6. Numbers others may raise

| `Stat` | Basis | Raised today by |
|---|---|---|
| `ConversionWork` | the teacher's work in Leadership | Work: Effectiveness of the Exercise Yard |

The training work is Work's output of the Obedience Classroom, with that building's Effectiveness and toggles.

## 7. Worked out

- `FreePens`.
- `Price`, `Need` (work until fully trained), `Left`, `IsTrained`.
- `TrainingOrder`: the captives in the order the work reaches them.
- `WeeksUntilTrained` for each in that order, `ThisWeek` for the bar.
- `NotTraining`, with why: marked, being converted, on the run.
- `Resistance`, `Forecast(captive, teacher, aim)`: share, weeks, or why refused.
- `BestTeacher(aim)`: somebody at home before somebody away; then the highest Intimidation, or the most Leadership work (`convertTrainers`).

## 8. In the week

| Step | Before it | Dice |
|---|---|---|
| 1. **Conversions go on,** and end where they can | Work's week, which gives the teacher's work. Needs comes after, since a new merc or thrall eats this week | no |
| 2. **The classroom trains** the row | step 1: whoever was just converted takes no work | no |
| 3. *Trade:* hands trained captives to their buyers, sells the marked ones | step 2 | |

So somebody who is fully trained this week can be sold this week.

## 9. Content

| Table | Fields | Today |
|---|---|---|
| Price by star | nine amounts | `P.captives.price` |
| Resistance by star | five numbers | `P.captives.resistance` |

Building abilities in Fort's table: *trains captives* (Obedience Classroom), *holds captives* with 4 pens (Prison, `P.captives.pens`), *teaches captives* (Exercise Yard).

## 10. Rules and tests

**A captive**

- Has no job, no needs, no wage, no Morale or Terror, no relic, takes no manpower. Needs a pen: four for each Prison.
- Learns no skill in a lesson; an item can give XP (Items).

**Price** by the best skill's star, nothing else (1664, 1830):

| 1★ | 1½ | 2★ | 2½ | 3★ | 3½ | 4★ | 4½ | 5★ |
|---|---|---|---|---|---|---|---|---|
| 5 | 15 | 50 | 120 | 300 | 750 | 2,000 | 5,000 | 15,000 |

**Training**

- **Need** = price ÷ 10. *3★: 30.*
- **Work** = what the Obedience Classroom puts out in the week: mercs with Intimidation, up to three, together (1708).
- **The row:** first those aimed at a request, in the requests' order; then those put first, in order; then who has the least left, tied the cheaper, tied who came first (1669, 1896).
- **What is left over goes on to the next** in the same week. What nobody needs is lost.
- Not in the row: marked `DontTrain`, being converted, on the run, fully trained.
- *Work 12. Ann (2★) has 1 of 5 done, Bob (3★) 10 of 30. Ann gets 4 and is trained; Bob gets 8 and stands at 18. He is trained in one week more.*
- **An item raises their best star:** the need grows, the work done stays (FT-109).

**Selling** (Trade does it; these are what it may count on)

- Only fully trained, at the whole price. Never a thrall: send them to the pens first (1234).
- *Train, then sell:* leaves by itself in the week they are trained, unless a request pays more; then they go there (3459).
- Sold and handed over at End week. Until then they stand in the fort, and it can be taken back (2221).
- As in v5, the Captive Market must stand for a sale, and the Obedience Classroom for a request (v5 roster/index.ts:726, 2437).

**Making a thrall** (1056, 1095)

- A **merc** with Intimidation, at any level. **One week.** Needs a cell at the end: four thralls for each Prison.
- *Teacher with Intimidation 1: one week. With 15: one week too.*

**Winning over** (1060; `P.captives`)

- A merc with Leadership.
- **Resistance** = `resistance` (2, 3.3, 5.5, 9.2, 15.2 for 1★ to 5★; a half star lies in the middle) × 1.5 (`winOverMult`), rounded to a tenth. *3★: 5.5 × 1.5 = 8.25, so 8.3.*
- **Share** = the teacher's Leadership work in the Exercise Yard ÷ Resistance, at most 1.
- **Under 0.2 refused:** "too strong for this teacher". *3★: under 1.66.*
- **Weeks** = 1 + 6.25 × (1 − share) (`slope`). Each week adds 1 ÷ weeks; worked out anew each week, so a better teacher is quicker from then on.
- *Work 4.15 against 8.3: share 0.5, 4.125 weeks. Each week 24.242%: after four weeks 96.97%, done in the fifth.*
- Needs a free bed at the end.

**When it is done**

- **No room:** the lesson stays and waits, and says so. The first week there is room it happens; no further work is needed.
- **Otherwise:** Units changes the standing; Obedience, mark and place in the row go; the lesson ends; Work gives them the bed or cell.
- Morale or Terror begins at 0. They eat and draw their wage as [Week.md](Week.md) orders it (v5: wage from next week).
- They keep name, look, skills with levels and XP, stars, traits. A thrall gets a disposition (Units).

**A week a conversion doesn't run** (Training says why) adds nothing and loses nothing.

**Back to the pens** (D-0857): free, at once, needs a pen. A captive again: Obedience 0, `Train`. Their relic goes to the stock, their cell, job and lesson are free. *A 3★ thrall sent back needs all 30 again.*

**On the run:** nothing can be done with them until the quest for them is over (1080).

## 11. Changed from v5

- Requests for captives come from the Contracts Office; this module only knows "aimed at".
- Selling and letting go wait for End week.
- The conversions fill places beside lessons for thralls: two at once, not one.
- The Broker's Hall is now the Obedience Classroom: only teaching.
- No Defiance here: it is part of Terror (Needs).
- One list, on a page of its own; no separate page for the pens.

## 12. Doesn't fit yet

- **The lesson belongs to Training, what comes of it to Captives.** Fits, if Training lets a higher module add an aim (`AddAim`) with its own checks and forecast.
- **A captive's request stands in Trade, above.** Captives can't look at it, so Trade writes who is aimed at. When a request ends, Trade must take the aim back.
- **Beds and cells** are Work's ("who sleeps where"); Captives needs from it: is one free, and take one.
- **"On the run"** is a `Duty` in Work, written by Events; it must stop training, conversion, sale and letting go by one check, "is away".

## 13. Questions for the designer

None.
