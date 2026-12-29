# Calendar

Uses: Core. "(n)" is a point of D-1103. `P.…` is a key of `v5/src/engine/params.ts`. *(Claude's)* marks what I settled for the builder.

## 1. In one sentence

It knows which week it is, and what that means: the year, the season, the week of the season.

## 2. Owns

**Part `Date`**

| Field | What | Why kept |
|---|---|---|
| `Week` | whole number, 1 for the first week of the company | everything is counted from it |
| `StartsAt` | the week of the year in which week 1 falls, 1 to 16 | a scenario may set it ([new-company.md](../new-company.md)); it never changes in a running game |

Year and season are worked out, never kept.

## 3. Commands

None. The week turns only at End week.

## 4. Calls

| Call | Who asks | What |
|---|---|---|
| `Turn(change)` | Week, step 27 | the next week begins |
| `StartAt(change, week of the year)` | NewGame | once, before week 1 |
| Condition *it is spring / summer / autumn / winter* | content of any module | the Farm's recipes, the Market, events |
| Condition *it is the year's first week* | Events, Records | special edition, no events (3419) |

Any module that keeps "until when" keeps a week's number and compares it with `Week`. It never counts down. *(Claude's: a number that need not be changed can't be forgotten.)*

## 5. Facts

**Tells:** `WeekTurned(week)`; `SeasonTurned(season, year)` when the new week is the first of a season. After `WeekTurned`, so a hearer already reads the new week.

**Hears:** nothing.

## 6. Numbers others may raise

None. No bonus can move a season.

## 7. Worked out

| Value | From |
|---|---|
| `YearWeek(week)` | (week − 1 + StartsAt − 1) mod 16, + 1 |
| `Year(week)` | (week − 1 + StartsAt − 1) ÷ 16, rounded down, + 1 |
| `SeasonOf(week)` | (YearWeek − 1) ÷ 4, rounded down: spring, summer, autumn, winter |
| `WeekOfSeason(week)` | (YearWeek − 1) mod 4, + 1 |
| `Next(season, from week)` | its first and last week, and in how many weeks it begins; 0 when it is now |
| `DateOf(week)` | the `Line` with year, season, week of the season. Long: "Year 2, Winter, week 3"; short: "Y2 Winter 3" (469) |

All take any week, past or coming: the chronicle asks for old ones, the forecast for later ones.

## 8. In the week

| Step | Before it | Dice |
|---|---|---|
| **The week turns** (Week, step 27) | everything that belongs to the old week: spoiling, factions, epithets, the report | no |

## 9. Content

| Table | Fields | Today | Path in v6 |
|---|---|---|---|
| `Season`, 4 rows | name, how many weeks | `P.calendar.seasons` | `content/calendar/seasons` |
| `CalendarNumbers`, 1 row | first week of the year in play (2), weeks ahead the top bar warns (4) | `P.calendar.startAt`, `forecastWeeks` | the same folder |

The length of a year is the sum of its seasons and stands nowhere else. *(Claude's)*

**What happens in a season does not stand here.** It is a condition in the row it belongs to:

| What | Where its row stands |
|---|---|
| The Farm makes no vegetables, grain or fruit in winter; flax, flowers, smokeleaf, mandrake go on | Work: recipe, "rests in winter" |
| The Market is shut in winter without its Winter Stall; its warning | Trade |
| Events of a season | Events |

## 10. Rules and tests

**A season has 4 weeks, a year 16.** (v6-rules, "The year and the week"; 2001)

**A company starts in the second week of spring.** (`P.calendar.startAt` 2; [events.md](../events.md): "the first one opens Year 2, since the game begins in the second week of spring")

Test, worked out by hand with `StartsAt` 2:

| Week of play | Year's week | Date |
|---|---|---|
| 1 | (0 + 1) mod 16 + 1 = 2 | Year 1, Spring, week 2 |
| 3 | 4 | Year 1, Spring, week 4 |
| 4 | 5 | Year 1, Summer, week 1; `SeasonTurned` |
| 12 | 13 | Year 1, Winter, week 1 |
| 15 | 16 | Year 1, Winter, week 4 |
| 16 | 1 | Year 2, Spring, week 1: no events, special edition (3419) |
| 28 | 13 | Year 2, Winter, week 1 |

So the first winter is weeks 12 to 15, the next 28 to 31. *In v5 it was 9 to 11.*

**The winter is announced four weeks ahead.** (`forecastWeeks` 4; calendar.ts:84-90) Test: `Next(winter, from 7)` begins in 5 weeks, no line in the top bar. From 8: in 4 weeks, "weeks 12 to 15". From 12: 0, it is now. From 16: in 12, "weeks 28 to 31".

**The year's first week comes once a year.** Test: weeks 16, 32, 48, and no other up to 50. Week 1 of play is not one, since it is spring's second.

**A scenario may begin elsewhere.** ([new-company.md](../new-company.md): a scenario may change the calendar) Test: `StartsAt` 13, week 1 is Year 1, Winter, week 1; week 5 is Year 2, Spring, week 1.

**The date never runs back and never skips.** Test: over 200 turns `YearWeek` is always one more than before, or 1 after 16.

## 11. Changed from v5

| v5 | v6 |
|---|---|
| 12 weeks, seasons of 3 | 16 and 4 (2001) |
| `haltBuildings: ['Farm']` and a list of food goods in code | a condition on the recipe; no building's name here |
| The Market's winter price and closing stand in the calendar | Trade's |
| `winterFoodMult` (food twice as dear in winter) | gone: the Market is shut in winter (1497) |
| `marketShutWarn` 3, "a season's length" | Trade's; see part 13 |
| An old save without a calendar gets the start from the numbers | the start always stands in the state |
| The special edition and the week without events did not exist | they ask the condition above |

## 12. Doesn't fit yet

Nothing.

## 13. Questions for the designer

None of its own. For Trade's page: v5 warns of the Market's closing 3 weeks ahead because a season had 3 weeks (`marketShutWarn`), and lets you stock up for 4 weeks (1520). *Proposed for v6:* warn 4 weeks ahead, like the top bar; the stock for 4 weeks fits the longer winter as it is.
