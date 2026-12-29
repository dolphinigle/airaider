# Training

Uses: Core, Units, Fort, Work. Point numbers in brackets are D-1103's. `P.…` is a key of `v5/src/engine/params.ts`.

## 1. In one sentence

Lessons: one teacher, one pupil, one aim, in the Training Hall or the Exercise Yard.

## 2. Owns

**Table `Lesson`**

| Field | What | Why kept |
|---|---|---|
| `Building` | which of the two | its place there |
| `Pupil`, `Teacher` | units | |
| `Aim` | what kind of lesson: `Skill`, or one a higher module adds (Captives: `MakeThrall`, `WinOver`) | |
| `Skill` | only for `Skill` | |
| `Target` | level, only for `Skill` | the player's choice |
| `Begun` | week | the report |

Progress is not here: a skill's is its XP (Units); a conversion's is Captives'.

## 3. Commands

All free, only while planning, changed or stopped at any time without loss.

| Command | Refused when |
|---|---|
| `Teach` a pupil a skill, by a teacher, to a level | see the table below |
| `ChangeTeacher`, `ChangeTarget` | the same checks |
| `StopLesson` | no such lesson |
| `Teach … instead of` a running one | the same; the other lesson stops |

| Reason | Source |
|---|---|
| the building doesn't stand | |
| both its places are taken | 3423 |
| pupil: wrong building (Training Hall mercs, Exercise Yard thralls) | v5 training.ts `studentsOf` |
| pupil or teacher: already in a lesson, on either side | 1472 |
| pupil or teacher: laid up | 1422 |
| pupil doesn't have the skill | |
| a thrall and Intimidation | D-1096 point 22 |
| a captive and a skill: they only have conversions | 1661 |
| teacher is a captive | |
| teacher isn't better: their own level in that skill isn't above the pupil's | |
| the target is not above the pupil's level, or above the teacher's | |

Both keep their job. Somebody away or marked to leave may be named; the lesson waits.

## 4. Calls

| Call | Who asks |
|---|---|
| `AddAim(aim)`: a kind of lesson with its own checks, its building, its skill for the teacher, its forecast | Captives, once, at the start |
| `Begin(change, building, pupil, teacher, aim)`, `End(change, lesson)` | Captives |
| `LessonOf(unit)`, `RunsThisWeek(lesson)`, `TeacherWork(teacher, building, skill)` | Captives, Epithets, Views |

Effect: none. Condition: *is in a lesson.*

## 5. Facts

**Tells:** `LessonBegan`, `LessonStopped`, `LessonGiven` (a week of it: teacher, pupil, skill, XP), `LessonFinished` (from level, to level), `LessonWaited` (why).

**Hears**

| Fact | What it does |
|---|---|
| Units `UnitLeft`, `StandingChanged` | their lessons end |
| Units `LaidUp` | their lessons end (1422) |

## 6. Numbers others may raise

| `Stat` | Basis | Raised today by |
|---|---|---|
| `LessonXp` | 10 × the teacher's work (`P.training.xpPerWp`) | nothing directly; Effectiveness and toggles come in through Work's number for the teacher |

`LessonPlaces`: an ability of the building, "teaches", with its number of places: 2 and 2.

## 7. Worked out

- `Status` of each lesson: runs, or why it waits; XP a week; weeks left.
- `CouldTeach(pupil, skill)`: everybody who could, how far, how long, whose work stops.
- `BestTeacher(pupil, skill)`: takes them furthest; then quickest; then has no job; then is the least skilled *(Claude's, accepted: 3424)*.
- `CouldLearn(unit)`: for each skill the level a lesson could reach now, or why none (star, Morale or Terror, nobody better).
- `BestLesson(unit)`: the one that brings most work a week; the main skill counts 3 times, a fighting skill 2 *(Claude's, accepted)*.
- `MostToGain`: the opening order of the teaching screen, by that.

## 8. In the week

| Step | Before it | Dice |
|---|---|---|
| 1. **Who teaches this week:** each running lesson writes a `Duty` "lesson" for both in Work, and names the teacher as the building's worker | squads and loans are settled, so who is away is known | no |
| 2. **Lessons pay:** XP to the pupils | Work has worked out the week; Needs has set next week's Morale and Terror | no |
| 3. **Finished lessons end** | step 2 | no |

Captives counts its conversions between 1 and 2, right after Work's week: they need only the teacher's work, and whoever is won over eats this week already ([Week.md](Week.md)).

## 9. Content

No table of its own. The two buildings carry the ability in Fort's table. Curves: `P.training.lessonWeeks`, `P.roster.mercWp` (Units).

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
- **What Morale or Terror carries** is read as the higher of now and next week (1088). *Carried 6 now, 8 next week: a lesson from 6 runs.*
- Both jobs stand empty that week; both go back to them by themselves (3428).
- **It ends** at End week, when the pupil has reached the goal. No popup: a row in the week's report (3386, 3438). The report has a row for every lesson, finished or going on.

**It waits, without ending,** and says why:

| Why |
|---|
| the building is switched off, or its Prestige is short |
| teacher or pupil is on a quest or on loan |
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
- Conversions are a lesson of another kind and not a tick on this one.

## 12. Doesn't fit yet

- **A lesson needs next week's Morale, and Training doesn't use Needs.** *Smallest mend:* it reads Units' `Supported`, where Needs has written now and next.
- **For the preview, Morale must be known before the week is played.** The screen reads Needs' forecast through the same row; it must be right whenever a need or toggle changes. *Mend:* Needs writes "next" anew after each command that touches it, or Units asks for it through a derived value Needs registers. Whoever writes Needs decides.
- **Work decides whose week counts as a job.** Training needs from Work: "this person works in that building this week, with this skill", without a seat of their own.
- **Conversions share the two places of the Exercise Yard,** and Captives is above Training. *Mend:* `AddAim`; Training keeps the row and the places, Captives the meaning.

## 13. Questions for the designer

None.
