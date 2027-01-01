# Vacation

*On paper, before any code. What a page holds: [README.md](README.md). The rule for the player: [holiday-room.md](../holiday-room.md). "(n)" is a point of D-1103; (Claude's) marks what I settled for the builder.*

Uses: Core, Calendar, Units, Fort, Work.

## 1. In one sentence

Who has nothing to do, who of them has a place in the Holiday Room, and how much less they use up.

A module of its own, so that Work, Needs and Units stay as they are: Needs asks for one share, Units gets one bonus.

## 2. Owns

| Table | Fields | Why kept |
|---|---|---|
| **`Idle`**, by unit | the first week of it | who has been idle longest can't be seen from the state |
| **`Stay`**, by unit | number of the place (1 to 5), since which week | who has one keeps it until they get something to do or the player swaps |

A place holds one merc or two thralls. Free halves are worked out.

## 3. Commands

| Command | Refused when | Back |
|---|---|---|
| `GiveVacation(unit, place)`, or `inPlaceOf` somebody: a merc in place of a thrall sends both thralls of that place out | the building doesn't stand; not idle; a thrall without *Thralls Welcome*; the place is full and nobody is named to go; a merc into half a place | swap again |

Free, at once. Whoever is swapped out stays idle, and keeps their weeks. Any other row for that place goes, also of somebody who has a job now *(Claude's)*. Everybody else keeps the place they were seen in *(Claude's)*: *test:* two places, Ann and Bob in them, Cid waits. Cid in Ann's place: Ann is out and Bob keeps his, though Ann was idle longer.

## 4. Calls

| Call | Who asks |
|---|---|
| `IsIdle(unit)`, `IdleWeeks(unit)` | Views |
| `OnVacation()`: who is in which place; `VacationPlaces()` | Views |
| `IsOnVacation(unit)` | Needs (Defiance), Events, Views |
| `UseShare(unit)`: 10% on vacation; 75% for everybody else idle once tier 6 stands; else 100% | Needs |
| `CountIdle(change)` | Week |

Condition: `OnVacation`. Effect: none.

## 5. Facts

**Tells:** `WasOnVacation(unit, weeks)`, once a week for each. Records needs it for the goal.

**Hears:** Units `UnitLeft` (both rows go; the place stays empty while the week ends). *Whoever is new needs no row: without one they are idle since this week (Claude's).*

## 6. Numbers others may raise

None. **Gives** Units' `Growth` *times* 0 to whoever is on vacation.

## 7. Worked out

`OnVacation`: who is in each place **now**. First everybody with a row in `Stay` who is still idle; then the free places go to the others who are idle: the longest first, equal the lower number, thralls only with *Thralls Welcome*; a thrall takes an open half before a whole place; a merc who finds only a half is passed over. The same function shows it while planning and is written down at the week's end, so what is seen is what comes.

Somebody who gets a job loses the place in this list at once; is the job taken away again before End week, they have it back, unless it was given to somebody else by hand. *Test:* Ann has place 2 and gets a job; Bob is given place 2; Ann loses the job: Bob keeps it.

## 8. In the week

| Step | Before it | Dice | Home |
|---|---|---|---|
| **`CountIdle`,** straight before Needs' `Use`: what `OnVacation` shows is written into `Stay`, the fact is told; who isn't idle loses their `Idle`, who is new to it gets this week | the conversions (a new merc is idle too) and the lessons' and squads' `Duty` rows | no | yes |

From here until the week turns the guests stay as they were counted (`Counted`, the week), also when one of them leaves hungry: needs, Morale, wages and learning all see the same, and who waits for the place has it from the next week.

## 9. Content

Abilities in the building's rows (Fort): *gives a vacation place* (tiers 1 to 5, one each), *thralls may come too* (the upgrade), *idle people use 25% less* (tier 6). `VacationNumbers`, one row: 10%, 75% (`content/vacation/numbers.json`, written by hand).

## 10. Rules and tests

- **Idle** = a merc or thrall without a seat (a bed of the Infirmary is a seat) and without a `Duty`. Captives never. *Test:* two of three picked for a squad: End week lets them go, so both are idle and can be on vacation this week.
- **90% less of every need, last of all factors** (4156). *Test:* a merc on Normal: 1.00 × 0.75 × 0.10 = 0.075, so 0.08. A thrall on Hard with full Control: 1.29 × 0.95 × 0.10 = 0.12.
- **Tier 6** (4195, 4230). *Test:* an idle merc on Normal: 1.00 × 0.75 × 0.75 = 0.56. An idle thrall likewise, without *Thralls Welcome* too.
- **Points stay whole for the small portion** (4192). *Test:* wants 0.10 ale. Got: +1.90. Half of it: 0.95. None, no other drink: −1.90.
- **No XP and no level-up** (4167). *Test:* Cooking 5, bar full, Morale now enough for 6: on vacation 5; the first week after it 6. An event gives all mercs XP: they get none, and the others no more for it *(Claude's)*. An item that gives XP is refused for them, with the reason.
- **A thrall's Defiance isn't counted; the wage is paid.**
- **Order.** *Test:* three places; idle since week 4: Ann (7) and Bob (9); since week 2: thrall Cid, since 6: thrall Dag, *Thralls Welcome* bought. Cid takes half of 1, Ann 2, Bob 3, Dag the other half of 1.
- **Halves.** *Test:* one place, thrall Cid in it, merc Ann waiting: Ann waits, half stays free.
- **The forecast and the week agree:** no dice.

## 11. Changed from v5

New. Code: `v6/packages/simulation/Vacation`.

## 12. Doesn't fit yet

Nothing.

## 13. Questions for the designer

None.
