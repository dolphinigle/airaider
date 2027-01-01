# Training

Uses: Core, Calendar, Units, Fort, Work. Point numbers in brackets are D-1103's. `P.…` is a key of `v5/src/engine/params.ts`.

## 1. In one sentence

Lessons: one teacher, one pupil, one aim, in the Training Hall or the Exercise Yard.

## 2. Owns

**Table `Lesson`**

| Field | What | Why kept |
|---|---|---|
| `Building` | which of the two | its place there |
| `Pupil`, `Teacher` | units | |
| `Aim` | what kind of lesson: `LearnSkill`, or one a higher module adds (Captives: `Convert`) | |
| `Begun` | week | the report |
| of `LearnSkill`: `Skill` | | |
| `Target` | level | the player's choice |
| `From` | the level the pupil had when it began | the report says "6 ▸ 11" (3443); `LessonFinished` tells it |

Progress is not here: a skill's is its XP (Units); a conversion takes one week.

## 3. Commands

All free, only while planning, changed or stopped at any time without loss.

| Command | Refused when |
|---|---|
| `Teach` a pupil a skill, by a teacher, to a level | see the table below |
| `ChangeTeacher`, `ChangeTarget` | the same checks; for a lesson of another aim, that aim's own |
| `StopLesson` | no such lesson |
| A new teacher who knows less than the target | allowed: the target becomes what they know *(Claude's)* |
| `Teach … instead of` a running one | the same; the other lesson stops |

| Reason | Source |
|---|---|
| the building doesn't stand | |
| both its places are taken | 3423 |
| pupil: wrong building (Training Hall mercs, and captives who become mercs; Exercise Yard thralls, and captives who become thralls) | v5 training.ts `studentsOf` |
| pupil or teacher: already in a lesson, on either side | 1472 |
| pupil or teacher: laid up | 1422 |
| pupil doesn't have the skill | |
| a thrall and Intimidation | D-1096 point 22 |
| a captive and a skill: they only have conversions | 1661 |
| a second conversion in the same building | 4099 |
| teacher is a captive | |
| teacher isn't better: their own level in that skill isn't above the pupil's | |
| the target is not above the pupil's level, or above the teacher's | |

Both keep their job. Somebody away may be named; the lesson waits. Somebody marked to leave may be too: they learn or teach until they go *(Claude's)*.

## 4. Calls

| Call | Who asks |
|---|---|
| A new kind of lesson is a record `: Aim` that its module says with `to.Says<…>()`: its building, the skill the teacher works with, its own checks, why it waits, whether one at a time | Captives |
| `WhyNoLesson(pupil, teacher, aim)`, then `BeginLesson(change, pupil, teacher, aim)`; `EndLesson(change, lesson)` | Captives |
| `LessonOf(unit)`, `All()`, `WhyWaits(lesson)`, `RunsThisWeek(lesson)`, `TeacherWork(teacher, building, skill)` | Captives, Epithets, Views |
| `SeatLessons(change)`, `LessonsPay(change)`, `LessonsEnd(change)` | Week |

Effect: none. Condition: `IsInLesson` (as pupil or teacher).

## 5. Facts

**Tells:** `LessonBegan`, `LessonStopped`, `LessonGiven` (a week of it: teacher, pupil, skill, XP), `LessonFinished` (from level, to level), `LessonWaited` (why).

**Hears**

| Fact | What it does |
|---|---|
| Units `UnitLeft`, `StandingChanged` | their lessons end |
| Units `LaidUp` | their lessons end (1422) |
| Units `SkillForgotten` | the lesson ends if it was taught with that skill |

## 6. Numbers others may raise

| `Stat` | Basis | Raised today by |
|---|---|---|
| `LessonXp` | 10 × the teacher's work (`P.training.xpPerWp`) | nothing directly; Effectiveness and toggles come in through Work's number for the teacher |

`LessonPlaces`: an ability of the building, "teaches", with its number of places: 2 and 2.

## 7. Worked out

- `ProspectOf(lesson)`: runs, or why it waits; how far it can come; XP a week; weeks left. A conversion's is Captives' own.
- `CouldTeach(pupil, skill, goal)`: everybody who could, how far, how long, whose work stops; with a goal, no further than that. Whoever teaches the pupil already is one of them.
- `WhyNotThem` (why it can't be these two), `WhyNoRoom` (why there is no place, or no bed) and `CouldStopFor`: each running lesson that would make room by stopping.
- `BestTeacher(pupil, skill)`: takes them furthest; then quickest; then has no job; then is the least skilled *(Claude's, accepted: 3424)*.
- `CouldLearn(unit)`: for each skill the level a lesson could reach now, or why none (star, Morale or Terror, nobody better). **It is offered as far as the stars carry it easily,** above that one level at a time; `Most` is how far it could go at all *(Claude's: [v6-screens.md](../v6-screens.md) "Teaching")*.
- `BestLesson(unit)`: the one that brings most work a week; the main skill counts 3 times, a fighting skill 2 *(Claude's, accepted)*.
- `MostToGain`: the opening order of the teaching screen, by that.

## 8. In the week

| Step | Before it | Dice |
|---|---|---|
| 1. **`SeatLessons`:** each lesson that runs this week writes a `Duty` *in a lesson* for both in Work, the teacher's with building and skill, so that Work counts them as the building's worker | the squad has left (`SquadLeaves`), loans are written: who is away is known. `Carried` holds next week's level (Needs' `ForeseeSpirits`) | no |
| 2. **`LessonsPay`:** XP to the pupils | Work has worked out the week; Needs has set Morale and Terror | no |
| 3. **`LessonsEnd`:** finished lessons end | step 2 | no |

Captives counts its conversions between 1 and 2 (`ConversionsGoOn`), right after Work's week: they need only the teacher's work, and whoever is converted eats this week already ([Week.md](Week.md)).

## 9. Content

The two buildings carry the ability `Teaches` in Fort's table; `content/training/numbers.json` has the few numbers. Curves: `P.training.lessonWeeks`, `P.roster.mercWp` (Units).

## 10. Rules and tests

**Places**

- **Two lessons at once in each building, four in all,** from the day it stands, at no tier (3420, 3423).
- **One pupil, one teacher.** Everybody is in one lesson at most.
- **One screen for both buildings.** A building that doesn't stand shows its places as "Not built yet" (3417). Thralls can teach in the Training Hall too.

**The teacher**

- Any merc or thrall better than the pupil in that skill, by own level: without relic, attribute or Morale (v5 `teachable`, 1054, 1095).
- They work that week as if at the building's job, with the skill they teach: attribute, relic, and what the building adds.
- They get their own week of XP in that skill, as any worker (Work).

**The week**

- **XP** = 10 × the teacher's work, never more than needed to reach the goal, never multiplied by 4. Past the pupil's star cap it is cut like all XP.
- **Goal** = the lower of target and teacher's own level.
- *The teacher's work is 5.5, the Exercise Yard at tier 3 gives × 1.2: 6.6, so 66 XP. A pupil from 5 to 8 needs 108 − 39 = 69: two weeks, the second gives 3.*
- **What Morale or Terror carries** is read from Units' `Carried`, the higher of `Now` and `Next` (1088). The lesson is paid by what was carried as it was seated (`Carried`), though Morale may have fallen when the week ends. *In planning,* the screens ask these values on the state as it is after `ForeseeSpirits`, so what they promise is what End week does. *Carried 6 now, 8 next week: a lesson from 6 runs.*
- Both jobs stand empty that week; both go back to them by themselves (3428).
- **It ends** at End week, when the pupil has reached the goal. No popup: a row in the week's report (3386, 3438). The report has a row for every lesson, finished or going on.

**It waits, without ending,** and says why:

| Why |
|---|
| teacher or pupil is on a quest, on loan or on the run |
| teacher or pupil lies in the Infirmary |
| the pupil's level is at what Morale or Terror carries |
| the teacher is no longer better |

A waiting lesson costs nothing: both work at their jobs that week.

- *Teacher Smithing 8, pupil 5, target 10: it runs to 8 and ends.*
- *The pupil goes on a quest: the lesson waits, the teacher works at the Smithy.*

**Weeks left:** counted week by week with these rules, up to 99 (`P.training.previewWeeks`). It counts the toggles as they stand *(Claude's; v5 leaves them out of the preview, so it promised more weeks than it took).*

## 11. Changed from v5

- One teacher instead of two for a pupil; two pupils a building instead of one; no upgrade for the second place.
- One screen for both buildings.
- A finished lesson is not a popup.
- Conversions are a lesson of another kind, one week long: to a merc in the Training Hall, to a thrall in the Exercise Yard, one at a time in each. (4099)
- A lesson no longer waits because Prestige is short or a building is off: nothing stops working for Prestige (1291), and no building can be switched off.

## 12. Doesn't fit yet

Nothing.

## 13. Questions for the designer

None.
