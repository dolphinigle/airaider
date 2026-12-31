# Retirement

*On paper, before any code. What a page holds: [README.md](README.md). The rules for the player: [mail-room.md](../mail-room.md), [epilogue.md](../epilogue.md). "(n)" is a point of D-1103; (Claude's) marks what I settled for the builder.*

Uses: Core, Calendar, Asks, Units, Fort, Work.

## 1. In one sentence

Which merc retires, who is kept track of, who is called back, and what became of each: the epilogue.

**The person stays in Units with the standing `Retired`** (Units, "Nobody is ever deleted"). Here stands only what retirement adds.

## 2. Owns

| Table or part | Fields | Why kept |
|---|---|---|
| **`Coming`**, one unit or none | who was called back this week | until End week it can be taken back |
| **`Epilogue`**, by unit | job, home (one of 43), zone, pose (one of nine); the paper's title for retiring; the letter in its parts: greeting, what I do now, three to five memories, farewell. Each text `Written` or `AI` | made once, never again (4209). It stays for good, also while they are back at the fort and after contact is cut: an old paper and a friend's memory still show it |
| **`Told`**, by unit and the week whose paper tells it | retired or came back; the title; who comments and what; for a return also their own words | the paper of that week, now and years later. Kept for good. Taken back before End week: the row goes |

## 3. Commands

| Command | Refused when | Back |
|---|---|---|
| `Retire(unit)` | not a merc; the avatar; under 16 weeks as a merc here (4190); somebody retires already this week (4215: it says who); leaving already; the building doesn't stand; it is full; lent out (Trade), on the run | Units' `Stay`, until End week |
| `Rehire(unit)` | not retired; somebody is coming already (4228); no free bed | `CallOff`, until End week; refused if their place in the building has been given away meanwhile |
| `CutContact(unit)` | not retired; coming back | no: the dialog asks first |

All free. **Full** = as many retired as the tier keeps (10, 20, 30, 100), whoever is coming back not counted *(Claude's)*. The page then offers both ways: dismiss this one for good, or cut contact with another.

## 4. Calls

| Call | What | Who asks |
|---|---|---|
| `WriteEpilogue(change, unit, memories)` | rolls the written one and asks the AI (part 10) | Records, when it hears that a merc is to retire: only it knows their memories |
| `ComeBack(change)` | part 8 | Week |
| `NewsOfWeek` | who retired, who came back: the rows of `Told` for the week that begins | Events, Records |
| `Retired`, `EpilogueOf(unit)`, `RoomLeft` | the letters of the Mail Room | Views, Events |

Conditions: `SomebodyRetired` (at least one), `RetiredLivesIn` (home; finds the unit). Effect: none.

## 5. Facts

**Tells:** `ContactCut(unit)`; `UnitCalledBack`, `CalledOff` (screens only: a call can be taken back, so the goal "rehire a retired merc" hears `UnitJoined`). Leaving and coming home are Units' facts: `UnitLeft` with the cause *retired*, `UnitJoined` from *retirement*.

**Hears:** Asks `Answered` for its two kinds; Units `LeavingTakenBack`: the row in `Told` goes; the epilogue is kept, unseen, for the day they do retire, and its answer still comes in.

## 6. Numbers others may raise

None.

## 7. Worked out

`MayRetire(unit)` with the reason; `WeeksAsMerc(unit)`: since the later of `StandingSince` and `BackSince`.

## 8. In the week

| Step | Before it | Dice | Home |
|---|---|---|---|
| Units' **`LeaversGo`** carries out the retirement, as every leaving | the week's work, food and wages | no | yes |
| **`ComeBack`:** who was called back is one of us again. Has somebody who was to comment on either left meanwhile, another speaks, with a written line | `LeaversGo` | only for that other speaker | no |

## 9. Content

| Table | Rows | Where today |
|---|---|---|
| Homes | 43: name, the nine zones where it can be, picture | [epilogue.md](../epilogue.md); E-0778 `homes.txt`; pictures `v6/homes/` |
| Jobs | 262: name, homes, skills, level, five titles, five for coming back (1,310 + 1,310) | E-0778 `jobs.txt`; titles E-0778 |
| Lives | archetype, gender, best skill, under 15 or 15 and more, three each: job, home, pose, text | E-0778, being written |
| Letter parts | greetings, memories by kind, farewells | the same |
| Comments of those who stay, and at the return | archetype, gender | E-0684 group `retire` |
| Places kept | an ability in the building's tiers: *keeps n retired mercs* | Fort |

**A table that isn't finished is no hole in the rules:** the check wants for every archetype and gender at least one greeting, one life for each skill and level, one farewell.

## 10. Rules and tests

- **Sixteen weeks as a merc** (4190). *Test:* captive in week 3, won over in 10: may retire from week 26 on. Came back in 40: from 56 on *(Claude's, by the designer's 4209: "serves 16 weeks more")*.
- **They leave at End week** and work, eat and draw their wage until then (4157). Their relic stays in the fort.
- **Retired, they use nothing and count nowhere:** no bed, needs, wage, manpower, no list, count, condition or draw but the two of part 4.
- **Coming back** (4157): from the call on a bed is held (Work's `HoldBed`); the next week they stand in the roster. Level, skills, stars, traits, looks, name, epithets, friends, love, family, memories, own comforts and `Joined` are what they were. Wounds too *(Claude's)*. No kin is thrown, nothing says "new".
- **Morale at the return:** what their level needs, less the mood *Came back from retirement*: 50 points, over 16 weeks (4159). *Test:* level 5 needs 12: they start with 6. Level 21: 172 − 86 = 86, carries 16.
- **The epilogue is rolled when Retire is pressed, not at End week** *(Claude's)*: so the AI has the time the week takes. Taken back and pressed again, that week or years later: the same one. Nothing of it is shown before the paper.
- **AI off,** in this order: life (one of three), zone (any that has the home), greeting, farewell, three to five memories (4251): Epic and rarer and the kinds marked for letters (4261, 4263: `best-friends`, `sold-close`, `retired-close`, `love`, `enemies`, `level-high`, `years`, `award`), of more than five the rarest by chance among equals, to reach three first other Rare ones, then one of `raid`, `won-nightmare`, `lost-nightmare` (4262), then other Uncommon ones; one of a kind, no event (4252), the rarest first; one of two texts each (joining: ten); the title, one of the job's five. {name}, {place}, {skill}, {zone} are filled in when it is shown, with a capital where one begins a sentence.
- **AI on: one request** gives job, home, zone, pose, title, letter and the comment (4223). The job is free; beside it the answer names the one of the 262 it is most like: the pose `work` and the titles of a return go by that one *(Claude's)*. Home, zone, pose and that nearest job are picked from the lists; is one of them not on its list, all but the comment stay the written ones, since they belong together *(Claude's)*. It is asked for the coming round, so it isn't closed by this End week. In time until the paper is opened.
- **At the return** the second request, anew each time they return: title, their own words, another's comment. Written: one of five titles of the job they leave. `CallOff` closes it.
- **Pose `work` only for a job of the craft their figures were drawn with; else `idle`.** *Test:* a smith's figures, now a baker, pose work: idle.
- **Retiring a second time: the same epilogue and title,** no request (4209). Only the comment is new, a written line of somebody who is here then *(Claude's)*.
- **Cut contact:** Units' `Leave`; they are `Gone`. No mood for anybody: those who stay felt it when they retired *(Claude's)*. No news, and no memory for the others.
- **For those who stay** it feels like a dismissal (Relations).

> *Test, one merc whole:* Dagg, orc, Cooking 17, 40 weeks a merc. Week 50: Retire. The written epilogue: innkeeper, tavern, the zone of three possible by dice. The answer comes after 9 seconds: brewer, tavern: all fields good, taken. End week: works, eats, is paid, goes. Week 51: the paper has him at 3★, the queue waits. Week 90: called back, a bed is held; 91: in the roster, `BackSince` 91, Cooking 17, his wife still his wife, 40 weeks with us and one more. Week 107: may retire; the letter is the one of week 51.

## 11. Changed from v5

New.

## 12. Doesn't fit yet

What tiers 5 and 6 give: FT-072.

## 13. Questions for the designer

None.
