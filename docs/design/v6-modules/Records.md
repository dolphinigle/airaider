# Records

What the game writes down: the company's history, the week's report, the newspaper, the goals.

Uses: all modules above it in the foundations' table.

**Sources:** [events.md](../events.md) Part 1 "When an event comes" and Part 2 "The small news", "The year's first week"; [concept-art.md](../concept-art.md) "The end-of-week screen", the paper's screens, "The paper by the stars of its event", "The special edition", "Reading old papers", "The goals"; [goals.md](../goals.md) with its data (E-0696 `paths.py`); [decorations.md](../decorations.md); FT-149; v5 `chronicle/index.ts`, `week/index.ts` (the report), `week/notes.ts`, `week/homecoming.ts`. "(n)" is a point of D-1103. *(Claude's)* marks what I settled for the builder.

## 1. In one sentence

It listens to everything and remembers what will be told: this week in the report, last week in the paper, last year in the year's page, and every step of a goal.

**It changes no number of the game.** The one thing it gives is a decoration, for a goal or an achievement (3770).

## 2. Owns

**Table `History`, by week: the memories of that week, one for each thing that happened,** facts only, never a sentence. It is never shortened. (v5's chronicle.)

| Field | What |
|---|---|
| `Kind` | a row of content (part 9) |
| `People` | everybody in it, each with their role, and for somebody close the tie of that week. **One memory for all of them:** every page reads the same one (4160) |
| `Place`, `Where` | of a quest: the place, for its picture, and what it is called where it happened; or none |
| `About` | what the kind needs, one shape each: a skill with its level, a wound, a good, an award, an epithet, years; or free words (4155), nearly never, with the rarity whoever writes them gives; no rule reads those |
| `Story` | the event it came with, or none; its picture is the memory's picture (4160) |

**How rare it is, is not kept:** kind and role (or the story's stars) give it when the page is shown, as they give the sentence *(Claude's, 4160)*. A memory has no number of its own: nothing points at one *(Claude's)*.

**Part `Firsts`:** which difficulties were won, and which skills a merc brought to 10 and to 20. Only the first of the company has those memories.

**No card of those who left:** Units keeps the person for good (4233), so an old paper, a memory and the year's page ask it for name and face as for anybody.

**Part `Report`: what the last week brought** *(Claude's: only the last one is kept, as facts)*. Its facts are those of one list in `Report/Heard.cs`: the quest, side quests, captives sold, who was won over or became a thrall, wounds, levels, lessons, who was held back (`XpGained` of somebody full: the unit and the skill, 2155), who went hungry; and in one small line each, left out first when the page is full: a newcomer who got tired of waiting, a lesson that waited, a treatment nobody could pay. Beside them who said what. Gold by where it came from, made and used, and what is running out are read from Stock's `Book`, which has the same week. What a few people say of a tier reached stands in it too (`AtNewTier`; none for the tier every company begins with).

**Table `Weeks`, by week: the week in brief, for good.** What the graph, the year's page and the clearing out need, about 640 bytes:

| Field | What |
|---|---|
| gold in, gold out; Prestige, average Morale, average Terror, Control, Defiance at the week's end; buildings | one number each; the graph is the last ten rows |
| `Hungry` | how many went hungry or thirsty *(Claude's: for the goal "nobody hungry all winter")* |
| `Levels` | who reached which level, by which skill |
| `LentOut`, `GoldForGoods` | who was lent out and for how much; the gold for goods somebody had asked for |
| `Quest` | place, what it was called, difficulty, squad, won or lost, most valuable, who was hurt, gold, prizes; or none |

Whoever was healed, got a star, learned, came or went is in `History` and is not written down twice.

**Table `Papers`, by week:** what an old paper shows again.

| Field | What |
|---|---|
| `News` | the small news: which, which of its stories, who plays in it, what else its text names, and who said what of it, with the line's expression (3879) |
| `OnTheFront` | who said what of which event |
| `Middle`, `Side` | the paper's own engravings of this week: in the middle part, and for spare room at the right, in order (part 10) |

**What its front is, is not kept twice:** the events of the week, their cast, effects and stars know Events (`StoriesOf`), a retirement or a return Retirement (`NewsOfRetirement`), the special edition the calendar. **Table `SaidOnYears`, by year:** what the AI had people say on it.

**Part `Heard`:** what was told and is in no report and no paper yet: the fact, and **as it is told** what could be written or said of it and by whom *(Claude's: a week later the quest it speaks of is off the board)*.

**Table `ThisYear`, by unit:** seven sums since the year began: damage dealt, damage taken, work done, skill checks passed, XP gained, wounds, gold from being lent out; and what they were when they last did something, so a thrall who was sold can still be the best thrall *(Claude's)*. **Table `Awards`, by year:** who got which, with how much. The sums are only kept for the year that runs: at its end they become awards and begin anew, so the save doesn't grow by them *(Claude's)*. The memory of an award stands in the week whose paper tells it, the next year's first.

**Tables `NewsTold`, by small news, and `Engraved`, by engraving:** how often each story and each picture was printed. One of those printed least often comes next, so all are seen once before one comes again; what is told once in a company follows from it too.

**Part `Goals`:** the up to five followed; whose card's moment has come, and whose card has opened; which cards wait for the next week. A moment that comes before its goal is open is remembered, so the card opens when its turn comes *(Claude's)*. It says too whether a company has begun: what the founding tells is heard, and not counted. **Table `Steps`,** by goal: the names of the steps done. It begins with what the player's `Profile` brought along (part 12).

## 3. Commands

| Command | Refused when | Costs | Taken back |
|---|---|---|---|
| `FollowGoal(goal)` | not unlocked; done; five are followed already | nothing | `DropGoal` |
| `DropGoal(goal)` | not followed | nothing | `FollowGoal` |

Reading a paper or a report changes nothing in the game. "New" marks in the Journal are the Profile's.

## 4. Calls

| Call | Gives or does | Asked by |
|---|---|---|
| `CloseWeek(change)` | the report, the year's sums | Week |
| `Print(change)` | the new week's paper | Week |
| `OpenLateGoals` (a step) | the cards that waited for a new week may open | Week |
| `BeginGoals(change, steps done before)` | a company begins with "The first quest" followed; from now on deeds count | NewGame |
| `Report(week)`, `Paper(week)`, `YearPage(year)`; `OpenGoals`, `FollowedGoals`, `StepsDone(goal)` | views' values | Views |
| `MemoriesOf(unit)` | theirs with line, second line, rarity and picture made ready, the oldest first; years and filters are the screen's | Views |
| `GreatestOf(unit)` | the twelve rarest, Epic and up | Views, the twenty years' epithet |
| `RememberInWords(change, unit, text, rarity)` | writes down what no kind covers | the AI's talk, later |

## 5. Facts

**Tells:** `StepDone(goal, step)`, `GoalDone(goal)`, `GoalOpened(goal)`, `PaperPrinted(week)`, `YearOver(year)`.
The session writes `StepDone`, `GoalDone` and Epithets' `EpithetEarned` into the Profile. **On `GoalDone`, and on the first epithet of a kind,** the goal's or achievement's decoration goes to Fort (`Win`), if the player hasn't got it.

**Hears nearly all facts.** One table says what each becomes, so a new kind is a new row:

| Fact | `History` | Small news | Report | Year |
|---|---|---|---|---|
| Quests `QuestEnded` | won or lost, boss beaten, the first of its difficulty | last week's quest | quest | dealt, taken |
| Quests `CheckDone` | | | | checks |
| Units `UnitJoined`, `UnitLeft` | joined, captured, left, sold, escaped; from *the start*: `founded`; a child who comes home: with their parents; **retired, came back: with the number of the week whose paper tells it** *(Claude's)* | if important; never for a retirement or a return, which are the front. **Contact cut:** nothing, neither a row nor news | | |
| Relations `CloseTo` | the same thing's row for each who was close, with what they were | | | |
| Captives `Converted`, `SentToPens`, `Recovered` | became a thrall, won over, back to the pens | if important | MADE THRALL | |
| Units `Wounded`, `Healed` | yes; healed with the Doctor, if there was one | a wound from 2★ up | wounds | wounds |
| Units `SkillLevelRose`, `LevelRose`, `StarChanged`, `SkillAdded` | level 5, 10, 15, 20 and every one after, also one that is only passed through: each level is told by itself; the company's first at 10 and 20; a new star; a new skill | | new levels, skill rises | |
| Units `XpGained` | | | | XP |
| Work `Worked`, `Made` | the company's first of a good | | the strip of buildings | work |
| Fort `BuildingBuilt`, `TierRaised` | | yes | | |
| Relations `StatusChanged`, `FellInLove`, `MadeUp`, `GotEngaged`, `GotMarried`, `InTrouble`, `BrokeUp`, `Divorced`, `KinFound`, `KinInChains` | all from good friend and sworn enemy up; not a new friend or rival, not trouble | good and best friends, sworn enemies, love, break-ups. A wedding is the week's event (4011) and no small news beside it | | |
| Relations `ChildLost` | | yes: "their child went away with them" before the first birthday, "nobody is left here for their child to come home to" after it *(Claude's)* | | |
| Trade `SideQuestDone` (its side quest says what was asked), `CaptiveSold` | sold; lent | side quest done | side quests, captives, gold | loan gold |
| Finds `UnitHired`, `UnitCaptured` | who brought them: the Recruiter, or the squad | | | |
| Relations `ChildBorn` | both parents | | | |
| Events `UnitCaughtAgain` | the runaway and the squad | yes | | |
| own `CloseWeek` | every ten years with us; in a year's last week its awards | | | |
| Finds `RareFound` | | if important | | |
| Epithets `EpithetEarned` | yes | only when not the first (3305) | | |
| Prestige `RungReached`, `TierLost`, `TierRegained`; `PrestigeShort` while it is forgiven | | `TierLost`, `PrestigeShort` | next prize | |
| Events `EventCame` | if it names somebody and no other kind of memory covers it (a wedding, a birth, an epithet, a raid ... has its own) | it is the front | | |
| Factions `WorkStopped`, `WorkAgain`, `InDebtAgain`, `DebtSettled`; `GiftCame`, `UnitCame` without an event | | yes (Factions rules 25 to 27) | | |
| Events `RaidWarned` | | yes, in the raid's last week (1711) | | |
| Training `LessonGiven`, `LessonFinished`; `LessonBegan` for a goal | finished: pupil and teacher | | learned | |
| Vacation `WasOnVacation`; Units `UnitJoined` from *retirement* | the first for its goal only; the second for its goal too | | | |
| Finds `UnitTiredOfWaiting`, Training `LessonWaited`, Work `TreatmentUnpaid` | | | one small line each, left out first when the page is full | |
| Stock `Spoiled`, `RanOut`, `FellInDebt`; Needs `SpiritsSet`, `NeedShort`, `NeedMissed`, `WentHungry`, `WarnedOfLeaving`, `LeftHungry`, `FirstServed`, `WagesPaid` | | | gold by source, Morale, goods running out | |

**When a merc is to retire** Records hands Retirement their memories (`WriteEpilogue`): for the letter each row's kind of the 44 a letter knows, the oldest first, how rare it is, with names, places and skills (a skill by its text `doing`); `level-first-20` goes as `level-first`, `years-20` as `years`; for the AI the lines as the page shows them. Nothing is written into `History` yet: they may still stay.

## 6. Numbers others may raise

None.

## 7. Worked out

| Value | How |
|---|---|
| `YearPage(year)` | From `Weeks`, `History` and `Awards` of that year: six numbers, the awards, each week's stories by stars, the boxes |
| `Awards(year)` | Part 10 |
| `GoalsNow` | Unlocked, followed, each step done or not. A step is a **condition**; one that can be seen as things stand is worked out, and marked in `Steps` in Records' `CloseUp`, after the command or step that made it true: from then on it is done for good, also when the building is gone or a tier is lost. One that is a deed is marked when its fact is heard |
| `Graph` | the last ten rows of `Weeks` (2157) |
| `SoonGone` | Goods empty within 3 weeks (`goneWithinWeeks`) at the rate of the week that ended, from Stock's `Book`, whose page says why |
| `ComingUp(until which week)` | the paper asks for the next five weeks, the calendar for the rest of the year: what is known already, the nearest first and of these what threatens us: a season, a raid's, collectors' or a runaway's last week, a lesson's end as things stand, side quests that lapse, a child born or coming home, a merc coming back. A wedding isn't known before it comes. Each says in how many weeks: one meaning for all, "so many weeks must end until it is so" |

## 8. In the week

| Step | What | Must come before it | Dice |
|---|---|---|---|
| `CloseWeek` | the report and who comments it, the `Weeks` row, the year's sums | everything of the old week | yes: who speaks |
| `Print` | front, small news, engravings, comments; then one request to Asks for all comments, the report's and the small news' (4218), with what is said of a new tier; and one for each event told (`StoryDealt`); in the year's first week (`FirstWeekOfYear`) the special edition | the new week's event, quests and requests | yes: which telling, which engravings |
| `OpenLateGoals`, as the week begins | the cards that waited come next, one at a time. **Any other card opens at its moment** in Records' `CloseUp`, after whatever brought it, and joins the five if there is room | all that opens others | no |

None of them is a home step.

**`CloseWeek` of a year's last week also clears out who has no link left** (4239: "only garbage collect things that really have no links"). It begins at everybody who is **here or retired** and at everything the player can still open, and follows the links; whoever left and is not reached is forgotten (Units' `Forget`), and with them the rows of `History` that name nobody else. **What is a link** *(the list is Claude's)*:

- **whatever else the game keeps** names somebody for good, also what a module keeps that is written later: `Clearing.cs` walks through everything that is saved (Core's `Mentions`), so none can be forgotten in a list. Only these three lead on from somebody who stays, and not by themselves: what is kept about one person, a memory, a family tree;
- **family:** anybody in the same family tree, by blood or by marriage, however far;
- **a memory** of somebody who is reached;
- **a paper or a report of any week, a year's page with its awards:** everybody named there stays for good;
- the first to earn an epithet; whoever a waiting event, a threat, a request or a child away names.

*Test:* a captive taken in week 5 and let go in week 6, whom no report and no paper named, and Bera of the squad that took them: they stay while Bera is here or retired, or is herself still reached. Bera is dismissed in week 40, and nothing leads to her either: at the year's end both go. Bera's sister is still here: both stay.
*Test:* two who left and remember only each other: both go.

## 9. Content

| Table | Fields | Today |
|---|---|---|
| Kinds of memory | id, role, rarity, line, second line, picture; the tie phrases | [memories.json](../memories.json): 55 kinds, 70 lines, 52 phrases |
| Small news | which fact, words in capitals, stars, tellings, pictures | `content/records/news.jsonl`, 752 rows, and `news-kinds.json`, 39 kinds (6.1a; from E-0553 `one.jsonl`, `slot` minor). **A kind says how often it is told:** always; each of its rows once (the first win against each enemy, at each difficulty, the first of each good); or once in all (the first lost quest, the first wound, the first 5★ captive sold). Where one fact fits several kinds, one that is told once goes first, then the one with more stars *(Claude's)*. The wedding is not among them (4011), nor new friends and rivals (3484) |
| Boxes | word, emblem, pose, which one fact | events.md, "The small news box": eight kinds |
| Awards | title, which sum, only if | events.md: eight |
| Comments | of which fact or state, who may say it, its rank; the written lines with their expressions | `content/records/comments.json`, 104 rows over the `week/` and `home/` moments (`tools/content/comments.py`, ranks: v5 `NOTE_RANK` in `week/notes.ts`); E-0684 "paper/", 49,235 lines, expressions E-0754 `final/`; on a retirement and a return: group `retire`, about 8,600 |
| The paper's engravings, 709 | kind, line, picture: 105 `large` (no line), 404 `advert`, 200 `news` | assets `v6/newspaper/newspaper.json`; [woodcuts.md](../woodcuts.md) section 4 |
| Goals | id, name, one plain line, family, opened by which goals or moment, opens its card when, in order or not, hard or not, steps (text, explanation, **condition**, where its button leads), picture | E-0696 `paths.py` (61 goals, 186 steps), E-0701 `mock/play/go.js` for the buttons |
| Decorations | which goal or achievement gives it | assets `v6/decorations/decorations.json`, field `from`: 161, and 2 for the two new goals |

**The goals are content since 1 January 2027** (`v6/tools/content/records.py` → `records/goals.json`, `goal-families.json`, `awards.json`; 6.1b). The steps' conditions are written by hand from their sentences; most are words of the modules, the rest `Told` (what each means: [all-words.md](all-words.md)). *(Claude's:)*

- **A step has a name of its own,** made from its sentence once: the Profile keeps what is done by it, so it never changes.
- **A step is asked in two ways,** and either makes it done: as things stand, and of each fact as it is told. Where it says `A`, A is anybody who fits.
- **No deed of the start counts:** what the command that begins a company tells is not heard here. Else "Open a new building spot" would be done on the first day (3026). *Test: of the 184 steps none is true as a company begins.*
- **"Grow your company to 10 manpower" counts the whole company, idle people too, as the top bar does** (`CompanyTakes`, D-1103 point 4784), not the limit: on Easy the limit is 7 from the start, and the step for 6 would do itself.
- **A goal is in the menu once two things are so** (D-1103 point 4435): the goals before it are done, and its Prestige was reached (`OpensWhen`, mostly where its building opens). Without a Prestige of its own it has that of the goals before it, so that what an earlier company did opens nothing too early *(Claude's)*.
- **"Hidden until then"** are the four goals that a moment alone opens (Healing wounds, Defend the fort, Runaways, The first winter): they aren't in the menu before it, whatever else is done.
- **Its card comes at its moment** (`Appears`; 4435, 4437): at that Prestige, when the goal before it is done (`GoalIsDone`), or at a first time. Without a moment it has no card (Well prepared, which The first quest's own card names as unlocked).
- **Each step's button names a page of the game:** `quests`, `building/war-room`, `build/infirmary`, `jobs/prestige` ... The check knows the list; the screens give each its place (7.3).
- **Winter's two:** `FoodInStore` and `NobodyWentHungryIn` (part 12). Four steps of "A great name" say `NotYet`, until there are more Prestige tiers (v6-todo C2).
- **Five goals win no decoration yet** (Battle items, A real fighter, Learning a skill, More recruits, More production: `WINS_NOTHING_YET` in records.py).

## 10. Rules and tests

**A person's memories: [memories.md](../memories.md) has the whole rule** (accepted, 4166): what counts, who has it, the rarity of each side, how the line is made, the page. The list: [memories.json](../memories.json). Their rarity is by how often a thing happens and has nothing to do with the numbers below.

**How important a thing is, for the small news only** *(Claude's: v5's rarity of a memory lives on here)* (v5 `memoryRarity`, `P.memories`): by star, (star − 1) × 2, so 3★ is 4, Rare, and 5★ is 8, Legendary. A quest won or lost: easy 0, Medium 2, Hard 4, Nightmare 6. A boss beaten: one more. The company's first quest won, first Medium one: 10; Hard 11; Nightmare 12.

**Important** is 4 or more, or a first. It has small news (3432, 3433, 3436).

> *Test:* a Hard quest won: 4, news. A Medium one: 2, none; but the first Medium one: 10, news. Its boss: 3, none.

**The paper's front** ([events.md](../events.md)): one or two MUST events, two of them side by side, every one stamped BREAKING; a retirement or a return, alone or beside a MUST, never stamped ([epilogue.md](../epilogue.md) "The paper on that day"; 4214); else the queued or random one; else a large engraving without words. **The small news:** as many as happened, the rarest on top, each with its picture (4347); so fewer stand on the page in a busy week and the rest is behind "and 3 more"; at most two of them with a comment (2162), the front has its own.

> *Test:* a raid and an escape in one week, and the queue has a first gift: the paper shows two fronts with the stamp; the gift waits.

**The stars of the event decide how much of the paper it takes** (4019; [concept-art.md](../concept-art.md) "The paper by the stars of its event" has the measures). Records gives the stars and the engravings; the layout is the screen's.

| This week | The story takes | Engravings chosen for the middle part |
|---|---|---|
| no event | nothing | one `large`, in the story's place |
| 1★ | half of it | two `large` |
| 2★ | 60% | three `advert` |
| 3★, 4★ | all of it; 4★ with a black headline | none |
| **a merc retires, or is back** (3★) | all of it: picture, one line of facts, on retiring the letter as the button; a comment by somebody who stays | none |
| the same beside a MUST | half and half | none |
| **one retires and one is back** | half and half, as one story "One leaves, one returns": each half has its home, line and comment; the letter's button on the half of who retires | none |
| both beside a MUST | the MUST one half, the two together the other: one title, two small homes, the button | none |
| any of them beside two MUST | the two MUST half and half, the retired and the returned as a band under them: one line each, the button *(Claude's)* | none |
| 5★ | the whole page left of the right column, the small news on it | none |
| two MUST | half and half | none |
| the special edition | the year; with a MUST, or somebody retired or back, that as above, the year as a band under it | none |

- **For spare room at the right, under Coming Up,** three `advert` and four `news` are chosen each week, in order: adverts go to the right, news under the small news at the left *(how many: Claude's)*. The screen prints as many as fit, the last a third smaller if need be, none on a full page.
- **Which: by dice among those not used yet.** All chosen count as used, printed or not *(Claude's: else the state would hang on the size of the screen)*. They are kept in the week's row, so an old paper looks as it did.

> *Test:* 53 weeks with a 1★ event need 106 `large`: all 105 are seen once before the first comes again.

**Who speaks** (2162, 3879, 3894): the front's comment, at most two under the small news, one on the year in a special edition; in the report at most four (2166). Each line stands with its expression, which gives clip, face and pose. **All show; each time the screen is opened one of them, by chance, is heard and that face moves;** never the same person twice running; a press on a face plays theirs. Which one it is, is the screen's choice, no dice of the game, and is kept nowhere.

**Small news begins with fixed words in capitals,** then a colon and the story's title: "FLOWER GARDEN BUILT: Roses for Potato Peels" (3439, 3468). The game makes the fixed words.

**Nothing told twice:** the report leaves out what the paper tells (2134).

**Who says what of a week:** each row of the comments has a moment, a rank and conditions: `A` says it (named by nothing: anybody here), `B` is whom it is about and never says it. The highest rank first, by chance among the same rank; nobody speaks twice, and no moment is heard twice. What somebody said in last week's report they don't say again in this one (*Claude's*: in a company of two or three it was the same remark every week). What is so without a fact (no work, a good running low) is asked as the week closes. A thing with small news is left to the paper, with its comment. *(Claude's:)* 1 point of Morale or Terror in a week is worth a word (v5 `P.ai.moraleSwing`); `week/news` has no row: the week's event has its own comment on the front.

> *Test:* seven things happen, one is a level: first who is held back by Morale, then the level, a healing, a better skill; four people.

**The report** (concept-art.md): at most four comments a week (2166). The order when the right side is too full: first the remark under the goods goes, then the goods down to two and "…and N more", then the quest's remark.

**Most valuable of the squad** (v5 `homecoming`): most damage dealt and HP given together; equal: more enemies struck down; only with two or more people.

> *Test:* Ann 300 dealt; Bob 200 dealt, 120 given: Bob, 320.

**Which week is it, for the paper:** play begins in week 2 of the first spring (`P.calendar.startAt`); a year has 16 weeks (2001).

> *Test:* play week 15 is week 16 of Year 1: that year is over when it ends. Play week 16 is week 1 of Year 2: the first special edition, about 15 weeks. From then on the old papers can be opened (3713); the slot of week 1 in Year 1 is empty.

**The special edition** (3419, 3434): the year's first paper. A MUST event, a retirement or a return takes the main place and the year is a band under it.

**A small news is a story, so it is in no box:** who came back from a loan or was wounded for the first time has one, a small wound has a box. **Joined us** counts whoever was hired, won over, made a thrall, called back or born here and grown up. **On the year and by the eight of the year** (3444, 3552): each says a written line (three a moment, E-0684 group `year`; the award's row names the moment), merc or thrall, and the AI's words take its place as in every comment (one request a week for all but the front's). On the whole year speaks somebody here who won nothing and says nothing else in that paper. **Hard or good** *(Claude's)*: hard when Prestige at the end of its last week is lower than at the end of its first. *Test:* 50 after the first week, 10 at the end: the line of a hard year.

**The year's page:** six numbers, the awards, then every week, its stories from the most stars down, the event before others at a tie; a quest counts 1, 2, 3 or 4 stars by difficulty; boxes at the foot, one a kind a week; more than eight people: seven and "+n".

> *Test:* twelve people healed in a week: seven faces and "+5".

**The awards** (3544, 3549): Best Fighter (damage dealt), Best Worker (work done, mercs), Best Thrall (work done, thralls), Toughest (damage taken), Quick Thinker (checks passed), Rising Star (XP, all skills together), Most Hurt (wounds), Best Loaner (gold from loans). Nobody with more than 0: left out, the others move up. The first four given stand on the front. *(Claude's)* Equal: the one who has been here longer. Somebody who left can still win; the card says who they were.

> *Test:* no thralls, no loans, nobody hurt: five awards; the front has Best Fighter, Best Worker, Toughest, Quick Thinker.

**Goals** ([goals.md](../goals.md))

- Every step counts at any time, also before its goal is unlocked, and stays done in every later company (2987).
- Unlocked is not opened: unlocked goals stand in the menu; the card opens by itself once, at its own moment, unless it is done by then. Of two due at the same moment, the second comes the next week (4437).
- "In order" is the order they are shown in. *(Claude's, from 2987)* A later step already done stays done.
- "The first quest" is followed from the first day.
- 3 points a goal, once in a player's life (2998): 61 goals, 183 points. The game itself never reads the points; they are for the next company.

> *Test:* in an old company the player built a Relic Room. New company: that step of "The first relic" is done from the first day. Giving a relic finishes the goal: 3 points, its decoration, its follow-ups unlocked.
> *Test:* two cards are due in the same week: the first opens, the other the week after.

**Decorations:** the first quest gives the Standing Torch (3797). One already owned is not given twice.

## 11. Changed from v5

| v5 | v6 | |
|---|---|---|
| Chronicle, memorial, relations as screens | None. The year's page is the chronicle | 3462, 3464 |
| Memories: a plain list | A page of Character: [memories.md](../memories.md) | 4149 to 4166 |
| The report lists everything in lines | Pictures; only what the paper doesn't tell | 2130 to 2167 |
| A short strip of hints | 61 goals | 2566 |
| No achievements | 107, hidden until the first | 3723, 3729 |
| Memories only for mercs | Thralls too; one kind of person *(Claude's)* | |
| New friends are told | Not told | 3484 |

## 12. Doesn't fit yet

- **A new Prestige tier is an event in the paper like any other** (4075), queued, its size by its star like all. Its 342 rows had no star: the import gave them 4★, as a birth or wedding has *(Claude's, one number; the designer may change it)*.
- **"Store enough food before winter"** *(Claude's, settled with 6.1b)*: no number of its own. It is enough when there is as much food, raw or cooked, as everybody eats in as many weeks as winter has (Needs' `DemandFor`, the calendar the weeks). Not the rate of the week that ended: while the Farm still fills the stock nothing would seem to run out. Asked only in autumn. "Nobody hungry all winter": no `WentHungry` from winter's first week to its last, told as the winter ends; a company that begins in winter has none.
- **The week's tiny story of one worker (1461)** gives a mood, so it isn't Records'. If it stays, it belongs to Events. See part 13.

**What stays across games is outside the state.** The steps already done and the decorations already won come in with the command that starts a company ([NewGame.md](NewGame.md)); from then on the game only tells facts, and the session adds them to the Profile. A goal finished in another company meanwhile isn't noticed here. **The Journal is a view of the Profile,** not of the game: collections of all games, "new" marks, points, achievements. Only which chapters are open comes from the game, by the buildings that stand. Prestige counts "ever met in this game", the Profile "ever met": two counts, never one (FT-149). **What the session writes into the Profile, each with company, week and date:** `BuildingBuilt`, `FightEnded`, `QuestWon`, `CurioMet`, `RelicGained`, `GoodFirstMade`, `UnitJoined` and `TraitChanged` (people, traits), `ItemGained`, `EventCame`, `EpithetEarned` (with the name of who earned it first), `StepDone`, `GoalDone` *(Claude's)*.

## 13. Questions for the designer

None. *(Settled: the family's events: return 5★, birth and wedding 4★, pregnancy and first birthday 3★, 4031.)*

*(Settled: The week's tiny story goes: "i think just remove … nobody seems to read those", 1889.)*
