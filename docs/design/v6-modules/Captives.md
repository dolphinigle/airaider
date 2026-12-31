# Captives

Uses: Core, Stock, Units, Fort, Work, Needs, Training. Point numbers in brackets are D-1103's. `P.…` is a key of `v5/src/engine/params.ts`.

## 1. In one sentence

What the fort does with its captives: train their Obedience so they can be sold, or make them thralls or mercs in one week, after which they need time to recover.

## 2. Owns

**Table `Captivity`,** one row for each unit whose `Standing` is Captive.

| Field | What | Why kept |
|---|---|---|
| `Obedience` | work done on them, hundredths | |
| `Mark` | `Train`, `TrainThenSell`, `DontTrain` | the player's choice; everybody begins with `Train` |
| `Ahead` | none, or a number: 1 is next | the player's "Train first", or set by Trade for a request |
| `AheadFor` | `Player` or `Buyer` | a buyer's come before the player's |

**Table `Recovery`,** one row for each merc or thrall who was converted and has not recovered. (4099)

| Field | What | Why kept |
|---|---|---|
| `Weeks` | whole, as fixed at the conversion | the teacher's work of that week is gone afterwards |
| `Left` | whole weeks still to go | the penalty shrinks with it; twelve events move it by 4 or 8 weeks (Events part 9 `recovery`; 4108, 4110) |
| `WorkLost`, `MoodLost` | shares at the start, after traits | a trait may change later; what they began with stays *(Claude's)* |

A conversion has no table: it is a lesson of one week, its aim, place and teacher stand in Training.

Pens are counted, not kept: four for each Prison less the captives held. Nobody has a pen of their own.

Not here: beds and cells (Work), the sale (Trade), the escape (Events writes a `Duty`; the captive is "on the run").

## 3. Commands

All free, only while planning.

| Command | Refused when | Taking back |
|---|---|---|
| `SetMark` | on the run | set again |
| `TrainFirst` | fully trained; being converted; on the run | press again |
| `MakeThrall` with a teacher | the Exercise Yard doesn't stand or both places are taken; somebody is already being made a thrall; **no free cell** (4099); the teacher isn't a merc or has no Intimidation; laid up; in a lesson; the captive is on the run or set aside for a buyer | stop the lesson |
| `WinOver` with a teacher | the same, in the **Training Hall**, with Leadership and a free bed; one at a time here too | stop the lesson |
| `SendToPens` a thrall | not a thrall; on the run; no free pen | convert them again |

- **Another teacher** is Training's `ChangeTeacher`, with the checks of this table.
- `MakeThrall` also has Units ask the AI for their words as a thrall (`AskThrallWords`), so they are here when the lesson ends.
- `TrainFirst` clears a `DontTrain`.
- **Both can run in the same week,** one new merc and one new thrall at most. (4099)
- **A conversion holds its bed or cell** from the moment it is set (Work's `HoldBed`), so there is room when it ends. Stopping it gives the place back *(Claude's)*.
- `LetGo` is Units'. `SellCaptive` is Trade's.
- Captives `Forbid`s Fort to demolish a Prison whose pens are needed.
- `SendToPens` is on the thrall's own page. It happens at once and is free (D-0857).

## 4. Calls

| Call | Who asks |
|---|---|
| `PriceOf(unit)`, `PriceOfStar(star)` | Trade |
| `FreePens` | Finds |
| `IsTrained(unit)`, `MarkOf(unit)`, `WeeksUntilTrained(unit)`, `WeeksIfFirst(unit)` | Trade |
| `Aim(change, unit, place in the row)`, `StopAiming(change, unit)` | Trade, for a request |
| `AddObedience(change, unit, amount)`, up or down, within the bar | Events (1685, 1686) |
| `ConversionsGoOn(change)`, `ClassroomTrains(change)` | Week |

**Taking somebody in** is Units' `Join` with the standing Captive; Finds does it (`Capture`), and a free pen must be there.

Effect for the shared language: `AddObedience`. Condition: `HoldsCaptives`.

## 5. Facts

**Effect `MoveRecovery`** (4106 to 4118): an event moves `Left` of somebody recovering by 4 or 8 weeks, never under 0, never so far that more is lost than at first; at 0 they have recovered at once. **Condition `IsRecovering`.** *Test:* `Weeks` 20, `Left` 6, 4 sooner: 2. `Left` 18, 4 later: 22 weeks to go, and for the first two of them the loss is that of 20.

**Tells:** `CaptiveTrained` (fully), `CaptiveTrainedSome` (work done), `ThrallMade` and `CaptiveWonOver` (teacher, weeks to recover), `Recovered` (merc or thrall), `SentToPens`.

**Hears**

| Fact | What it does |
|---|---|
| Units `UnitJoined`, `StandingChanged` to captive | a new row, Obedience 0 |
| Units `StandingChanged` from captive, `UnitLeft` | the row goes |
| Units `StandingChanged` to captive, `UnitLeft` | the `Recovery` row goes, with its mood |
| Training `LessonStopped` of a conversion | Work's `GiveUpBed` |

## 6. Numbers others may raise

| `Stat` | Basis | Raised today by |
|---|---|---|
| `ConversionWork` | the teacher's work in Intimidation or Leadership, as Work gives it, with the building's Effectiveness and toggles | nobody directly |

**It raises itself:** Work's `UnitWork` of whoever is recovering, *times* (1 − what is lost now), and gives them a mood through Needs' `GiveMood` with own points and weeks.

The training work is Work's output of the Obedience Classroom, with that building's Effectiveness and toggles.

## 7. Worked out

- `FreePens`.
- `Price`, `Need` (work until fully trained), `Left`, `IsTrained`.
- **`ListOrder`: every list of captives opens with the newest first** (4127): by Units' `StandingSince`, latest on top; in the same week the dearer first *(Claude's)*. A thrall sent back to the pens counts from that week. It is the order on the screen only.
- `TrainingOrder`: the captives in the order the work reaches them.
- `WeeksUntilTrained` for each in that order, `ThisWeek` for the bar.
- `NotTraining`, with why: marked, being converted, on the run.
- `Forecast(captive, teacher, aim)`: weeks to recover, work and mood lost at first, **each with its reasons (stars, teacher's work, every trait that counts)**, or why refused.
- `RecoveryOf(unit)`: weeks left, work and mood lost now, the same reasons.
- `BestTeacher(aim)`: somebody at home before somebody away; then the most work in Intimidation or Leadership.

## 8. In the week

| Step | Before it | Dice |
|---|---|---|
| 1. **`ConversionsGoOn`:** first `Left` of everybody recovering goes down by one, and at 0 they have recovered; then this week's conversions happen | Work's week, which gives the teacher's work. Needs comes after, since a new merc or thrall eats this week, and a merc draws a wage | no |
| 2. **`ClassroomTrains`** the row | step 1: whoever was just converted takes no work | no |
| *Then Trade's `SalesDone`:* hands trained captives to their buyers, sells the marked ones | step 2 | no |

So somebody who is fully trained this week can be sold this week.

## 9. Content

| Table | Fields | Today |
|---|---|---|
| Price by star | nine amounts | `P.captives.price` |
| Weeks to recover: level by star | 21 × 9 whole numbers, written out | part 10; the tool that writes them holds the rule |
| What a trait does to a recovery | trait, merc or thrall, which of the three, times how much | part 10 |

Building abilities in Fort's table: *trains captives* (Obedience Classroom), *holds captives* with 4 pens (Prison, `P.captives.pens`), *makes thralls* (Exercise Yard), *makes mercs* (Training Hall).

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

**Converting** (4088 to 4099; the page: E-0771)

| | Captive to merc | Captive to thrall |
|---|---|---|
| Where | Training Hall | Exercise Yard |
| Teacher, a merc, at any level | Leadership | Intimidation |
| Takes | one week | one week |
| Holds | a bed | a cell |

- One of the building's two lesson places; the other is free for a lesson.
- **The teacher's work** in that week (skill, attribute, relic, Effectiveness, toggles) decides how long they recover. The toggles run for it, also when it is the only lesson *(Claude's, accepted; replaces 1428)*.
- **A week it doesn't run** (Training says why, such as a teacher on a quest): it stands and runs the next week.

**Weeks to recover:** the row is the highest level whose work the teacher reaches (under 1.00 the first), the column the captive's best star.

| Level | Work | 1★ | 1½ | 2★ | 2½ | 3★ | 3½ | 4★ | 4½ | 5★ |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 1.00 | 8 | 12 | 16 | 24 | 32 | 48 | 64 | 96 | 128 |
| 2 | 1.52 | 8 | 11 | 15 | 22 | 29 | 44 | 58 | 87 | 116 |
| 3 | 2.05 | 7 | 10 | 13 | 20 | 26 | 39 | 52 | 78 | 104 |
| 4 | 2.60 | 6 | 9 | 12 | 18 | 24 | 36 | 47 | 71 | 94 |
| 5 | 3.18 | 6 | 8 | 11 | 16 | 22 | 32 | 43 | 64 | 85 |
| 6 | 3.85 | 5 | 8 | 10 | 15 | 20 | 29 | 39 | 58 | 77 |
| 7 | 4.63 | 5 | 7 | 9 | 13 | 18 | 26 | 35 | 52 | 69 |
| 8 | 5.52 | 4 | 6 | 8 | 12 | 16 | 24 | 31 | 47 | 62 |
| 9 | 6.54 | 4 | 6 | 7 | 11 | 14 | 21 | 28 | 42 | 56 |
| 10 | 7.70 | 4 | 5 | 7 | 10 | 13 | 19 | 26 | 38 | 51 |
| 11 | 9.00 | 3 | 5 | 6 | 9 | 12 | 17 | 23 | 34 | 46 |
| 12 | 10.42 | 3 | 4 | 6 | 8 | 11 | 16 | 21 | 31 | 41 |
| 13 | 11.96 | 3 | 4 | 5 | 7 | 10 | 14 | 19 | 28 | 37 |
| 14 | 13.71 | 3 | 4 | 5 | 7 | 9 | 13 | 17 | 25 | 34 |
| 15 | 15.77 | 2 | 3 | 4 | 6 | 8 | 12 | 15 | 23 | 30 |
| 16 | 18.27 | 2 | 3 | 4 | 6 | 7 | 11 | 14 | 21 | 27 |
| 17 | 21.38 | 2 | 3 | 4 | 5 | 7 | 10 | 13 | 19 | 25 |
| 18 | 25.08 | 2 | 3 | 3 | 5 | 6 | 9 | 11 | 17 | 22 |
| 19 | 29.26 | 2 | 2 | 3 | 4 | 5 | 8 | 10 | 15 | 20 |
| 20 | 33.80 | 2 | 2 | 3 | 4 | 5 | 7 | 9 | 14 | 18 |
| 21 | 38.50 | 1 | 2 | 2 | 3 | 4 | 6 | 8 | 12 | 16 |

- **The rule behind it:** 8, 12, 16, 24, 32, 48, 64, 96, 128 by star × 8^(−(level − 1) ÷ 20), up to the next whole week. The work of a level is the key table's Merc WP.
- **Then × each trait below that counts for the weeks,** up to the next whole week, at least 1.

**What is lost at first:** 50% of their work, and 50% of the Morale or Terror their own level needs. Each × its traits. Never more than all of their work.

| | Captive to merc | Captive to thrall |
|---|---|---|
| **Weeks** | Stubborn × 1.5, Fickle × 0.5; Proud × 1.25, Humble × 0.75; Zealous × 1.25, Cynical × 0.75 | Stubborn × 1.5, Fickle × 0.5; Proud × 1.5, Humble × 0.5; Zealous × 1.25, Cynical × 0.75 |
| **Work lost** | Lazy × 1.5, Diligent × 0.5; Deceitful × 1.25, Honest × 0.75; Reckless × 1.25, Patient × 0.75 | the same |
| **Morale or Terror lost** | Wrathful × 1.5, Calm × 0.5; Craven × 1.25, Brave × 0.75; Cruel × 1.25, Kind × 0.75 | Brave × 1.5, Craven × 0.5; Wrathful × 1.25, Calm × 0.75; Cruel × 1.25, Kind × 0.75 |

- **It wears off evenly:** what is lost in a week = at first × `Left` ÷ `Weeks`. The first full week after the conversion has all of it.
- **The work is a penalty on work points,** so it counts wherever they count: every job, Control, teaching. Not in fights, not in skill checks.
- **The mood** goes on Morale as *Taken prisoner*, on Terror as *Recently converted*. It can bring Terror to 0; then they work at level 1.
- *3★, no trait that counts, teacher's work 3.85 (level 6): 20 weeks. First week 50% of the work, eleventh 75%, from the 21st all.*
- *The same, Stubborn: 30 weeks. Lazy: 25% of the work at first. Lazy and Deceitful: 50 × 1.5 × 1.25 = 93.75% lost.*
- *A merc of level 5 needs 12 Morale: −6 at first. Calm: −3.*

**When it is done** (End week)

- Units changes the standing; Obedience, mark and place in the row go; the lesson ends; the held bed or cell is theirs.
- Morale or Terror begins at 0. They have joined before needs and wages are worked out, so they eat, and a merc draws a wage, in this same week (v5 week/index.ts:104).
- They keep name, look, skills with levels and XP, stars, traits. A thrall gets a disposition (Units).

**Back to the pens** (D-0857): free, at once, needs a pen. Converted again, they recover anew, by the new teacher. A captive again: Obedience 0, `Train`. Their relic goes to the stock, their cell, job and lesson are free. *A 3★ thrall sent back needs all 30 again.*

**On the run** (a `Duty` *escaped* in Work, written by Events): nothing can be done with them until the quest for them is over (1080). Training, conversion, sale and letting go all ask Work's `IsAway`.

## 11. Changed from v5

- Requests for captives come from the Contracts Office; this module only knows "aimed at".
- Selling and letting go wait for End week.
- A captive becomes a merc in one week in the Training Hall, not over weeks in the Exercise Yard; no Resistance, nobody is too strong. Afterwards they recover, mercs and thralls alike. (4099)
- Without a free bed or cell a conversion can't be set; v5 let it wait at its end.
- The Broker's Hall is now the Obedience Classroom: only teaching.
- No Defiance here: it is part of Terror (Needs).
- One list, on a page of its own; no separate page for the pens.

## 12. Doesn't fit yet

Nothing.

## 13. Questions for the designer

None.
