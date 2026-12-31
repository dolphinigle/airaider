# Records

What the game writes down: the company's history, the week's report, the newspaper, the goals.

Uses: all modules above it in the foundations' table.

**Sources:** [events.md](../events.md) Part 1 "When an event comes" and Part 2 "The small news", "The year's first week"; [concept-art.md](../concept-art.md) "The end-of-week screen", the paper's screens, "The paper by the stars of its event", "The special edition", "Reading old papers", "The goals"; [goals.md](../goals.md) with its data (E-0696 `paths.py`); [decorations.md](../decorations.md); FT-149; v5 `chronicle/index.ts`, `week/index.ts` (the report), `week/notes.ts`, `week/homecoming.ts`. "(n)" is a point of D-1103. *(Claude's)* marks what I settled for the builder.

## 1. In one sentence

It listens to everything and remembers what will be told: this week in the report, last week in the paper, last year in the year's page, and every step of a goal.

**It changes no number of the game.** The one thing it gives is a decoration, for a goal or an achievement (3770).

## 2. Owns

**Table `History`: one row for each thing that happened,** facts only, never a sentence. It is never shortened. (v5's chronicle.)

| Field | What |
|---|---|
| `Week`, `Kind` | kind: a row of content (part 9) |
| `Who`, `With` | people, each with their role. For somebody close the role is what they were to each other that week (wife, brother, best friend), and the line says it: "Rusk, his best friend, came back from retirement" (4163; for retired, came back, left and a relative brought in as a captive *(Claude's)*). **One row for all of them:** every page shows the same row, with the sentence and the rarity of that person's role *(Claude's answer, 4160)* |
| `Place` | the quest's place, or none |
| `About` | a key and what goes with it: star, difficulty, kind of enemy |
| `Story` | the event it came with, or none; its picture is the memory's picture (4160) |
| `Text` | one free sentence, nearly always empty; no rule reads it (4155) |
| `Rarity` | only for a free text, set by whoever writes it. For every other kind it is **not kept**: kind, role and `About` (or the story's stars) give it when the page is shown, as they give the sentence *(Claude's, 4160)* |

**Table `Cards`, by unit who left:** name, picture, race, gender, star, when they came and went, why. Kept, as Units drops its row and the old papers still name them.

**Table `Weeks`, by week:** what the report and the old papers show again.

| Field | What |
|---|---|
| `Front` | the event or events of the week: story, picture, text, what it brought, stars; a MUST marked for the stamp. Or "none" |
| `Drawings` | the paper's own engravings of this week, by place: in the middle part, and for spare room at the right, in order (part 10) |
| `News` | the small news with the telling that was chosen |
| `Comments` | who said what, with the line's expression (3879), on the paper and in the report |
| `Sums` | gold by where it came from and went; Prestige, average Morale, average Terror, Control, Defiance at the week's end; made and used for each good; how many went hungry *(Claude's: for the goal "nobody hungry all winter")* |
| `Quest` | place, squad, won or lost, most valuable, wounds, gold, prizes; or none |
| `People` | for the small boxes: who was hurt, healed, reached a level, a star, learned (a lesson from which level to which), was lent out, became a thrall; what was sold; **who was held back by Morale:** the unit, the skill, the Morale needed (2155). **In one small line each, left out first when the page is full:** a newcomer who got tired of waiting, a lesson that waited, a treatment nobody could pay *(Claude's)* |

**Table `Year`, by year and unit:** seven sums: damage dealt, damage taken, work done, skill checks passed, XP gained, wounds, gold from being lent out. *(Claude's)* Kept as sums; the awards are worked out from them.

**Table `Tellings`, by kind of small news, and by kind of engraving (`large`, `advert`, `news`):** which were already used. All are used once before one comes again.

**Part `Goals`:** the list of up to five active; the cards that opened already; those waiting to open. **Table `Steps`:** goal and step → done. It begins with what the player's `Profile` brought along (part 12).

**The report itself is not kept a second time:** it is the last row of `Weeks`.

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
| `OpenAGoal(change)` | at most one card | Week |
| `Report(week)`, `Paper(week)`, `YearPage(year)`, `GoalsNow`, `CardOf(unit)` | views' values | Views |
| `StoryOf(unit)` | their rows, the rarest first | the AI's letters (a life, the twenty years' epithet) |

## 5. Facts

**Tells:** `StepDone(goal, step)`, `GoalDone(goal)`, `GoalOpened(goal)`, `PaperPrinted(week)`, `YearOver(year)`.
The session writes `StepDone`, `GoalDone` and Epithets' `EpithetEarned` into the Profile. **On `GoalDone`, and on the first epithet of a kind,** the goal's or achievement's decoration goes to Fort (`Win`), if the player hasn't got it.

**Hears nearly all facts.** One table says what each becomes, so a new kind is a new row:

| Fact | `History` | Small news | Report | Year |
|---|---|---|---|---|
| Quests `QuestEnded` | won or lost, boss beaten, the first of its difficulty | last week's quest | quest | dealt, taken |
| Quests `CheckDone` | | | | checks |
| Units `UnitJoined`, `UnitLeft` | joined, captured, left, sold, escaped | if important | | |
| Units `StandingChanged` | became a thrall, won over | if important | MADE THRALL | |
| Units `Wounded`, `Healed` | yes | a wound from 2★ up | wounds | wounds |
| Units `SkillLevelRose`, `LevelRose`, `StarChanged`, `SkillAdded` | a new star | | new levels, skill rises | |
| Units `XpGained` | | | | XP |
| Work `Worked`, `Made` | | | the strip of buildings | work |
| Fort `BuildingBuilt`, `TierRaised` | | yes | | |
| Relations `StatusChanged`, `FellInLove`, `MadeUp`, `GotEngaged`, `GotMarried`, `InTrouble`, `BrokeUp`, `Divorced`, `KinFound`, `KinInChains` | all but a new friend or rival (3484) | good and best friends, sworn enemies, love, break-ups. A wedding is the week's event (4011) and no small news beside it | | |
| Relations `ChildLost` | yes | yes: "their child went away with them" before the first birthday, "nobody is left here for their child to come home to" after it *(Claude's)* | | |
| Trade `GoodsDelivered`, `LoanWorked`, `CaptiveHandedOver`, `CaptiveSold`, `RelicHandedOver` | sold | side quest done | side quests, captives, gold | loan gold |
| Finds `RareFound` | yes | if important | | |
| Epithets `EpithetEarned` | yes | only when not the first (3305) | | |
| Prestige `RungReached`, `TierLost`, `TierRegained` | | the two last | next prize | |
| Events `EventCame` | yes | it is the front | | |
| Factions `WorkStopped`, `WorkBack`, `InDebtAgain`, `DebtSettled`; `GiftCame`, `UnitCame` without an event | | yes (Factions rules 25 to 27) | | |
| Events `RaidWarned` | | yes, in the raid's last week (1711) | | |
| Training `LessonGiven`, `LessonFinished` | | | learned | |
| Finds `UnitTiredOfWaiting`, Training `LessonWaited`, Work `TreatmentUnpaid` | | | one small line each, left out first when the page is full | |
| Stock `Spoiled`, `RanOut`, `FellInDebt`; Needs `SpiritsSet`, `NeedShort`, `NeedMissed`, `WentHungry`, `WarnedOfLeaving`, `LeftHungry`, `FirstServed`, `WagesPaid` | | | gold by source, Morale, goods running out | |

## 6. Numbers others may raise

None.

## 7. Worked out

| Value | How |
|---|---|
| `YearPage(year)` | From `Weeks`, `History` and `Year` of that year: six numbers, the awards, each week's stories by stars, the boxes |
| `Awards(year)` | Part 10 |
| `GoalsNow` | Unlocked, followed, each step done or not. A step is a **condition**; one that can be seen as things stand is worked out, and marked in `Steps` in Records' `Settle`, after the command or step that made it true: from then on it is done for good, also when the building is gone or a tier is lost. One that is a deed is marked when its fact is heard |
| `Graph` | the last ten rows of `Weeks` (2157) |
| `RunningOut` | Goods empty within 3 weeks (`P.food.lowWeeks`) at the rate of the week that ended, from Stock's `Book`, and why |
| `ComingUp(until which week)` | the paper asks for the next five weeks, the calendar for the rest of the year: what is known already: a season, a lesson's end, a request's last week, a raid's, a wedding |

## 8. In the week

| Step | What | Must come before it | Dice |
|---|---|---|---|
| `CloseWeek` | `Weeks` row, year's sums, who comments the report | everything of the old week | yes: who speaks |
| `Print` | front, small news, engravings, comments; in the year's first week (`FirstWeekOfYear`) the special edition | the new week's event, quests and requests | yes: which telling, which engravings |
| `OpenAGoal` | the first waiting card opens, if any; it joins the five if there is room | | no |

None of them is a home step.

## 9. Content

| Table | Fields | Today |
|---|---|---|
| Kinds of memory | id, words, rule of rarity | v5 `MEMORY_KINDS` in `chronicle/index.ts`: 21 kinds |
| Small news | which fact, words in capitals, stars, tellings, pictures | E-0553 `small.py`, `heads.py`; the final list `one.jsonl`, `slot` minor: 747 rows. `n0134`, the wedding, goes `off` when the 45 wedding events are in (4011) |
| Boxes | word, emblem, pose, which one fact | events.md, "The small news box": eight kinds |
| Awards | title, which sum, only if | events.md: eight |
| Comments | what may be spoken about, its rank; the written lines with their expressions | v5 `NOTE_RANK` in `week/notes.ts`; E-0684 "paper/", 49,235 lines, expressions E-0754 `final/` |
| The paper's engravings, 709 | kind, line, picture: 105 `large` (no line), 404 `advert`, 200 `news` | assets `v6/newspaper/newspaper.json`; [woodcuts.md](../woodcuts.md) section 4 |
| Goals | id, name, one plain line, family, opened by which goals or moment, opens its card when, in order or not, hard or not, steps (text, explanation, **condition**, where its button leads), picture | E-0696 `paths.py` (51 goals, 171 steps), E-0701 `mock/play/go.js` for the buttons |
| Decorations | which goal or achievement gives it | assets `v6/decorations/decorations.json`, field `from`: 161 |

*(Claude's)* **The steps' conditions need these words from the modules:** a quest won (difficulty, for whom, with which items, nobody hurt, a raid, a runaway); a check passed; a building, tier, upgrade, toggle, gold level or tile bought; somebody assigned to a room of a kind; efficiency reached; a need served or a good switched off; a level reached by a merc or thrall; a captive converted, to a merc or a thrall, with the weeks to recover; one who has recovered; a thrall sent back to the pens; manpower; a favour, a gift; a thing opened, given, sold, combined. What can be seen as things stand is a word of its module (`SquadIsPlanned`, `BuildingStands`, `UpgradeIsBought`, `WishIsSet`, `ToggleIsOn`, `WorksIn`, `EffectivenessAtLeast`, `ManpowerAtLeast`, `NeedIsServed`, `GoodIsOff`, `LevelAtLeast`, `TierAtLeast`, `OwnBonusAtLeast`); a deed is Core's `Told` with the fact and its fields. The 171 steps need these: `QuestEnded`, `CheckDone`, `FightEnded`; `PlaceOpened`, `RoomAdded`, `BuildingBuilt`, `BuildingMoved`, `TierRaised`, `UpgradeBought`, `GoldLevelRaised`, `TilesBought`, `AutoBought`; `JobGiven`, `TilePainted`, `Made`, `Treated`; `ItemUsed`; `RelicGained`, `RelicGiven`, `RelicChanged`, `RelicsCombined`; `Opened`, `ChestOpened`, `UnitHired`, `UnitCaptured`; `LessonGiven`, `CaptiveTrained`, `ThrallMade`; `GoodsBought` and the side quests' facts; `StepReached`, `GiftCame`, `UnitCame`, `BlueprintCame`; `UnitCaughtAgain`. None is written here.

## 10. Rules and tests

**Changing (pt 4153): a memory's rarity says how often the thing happens to a person,** no longer how many stars it has: being hurt Common, being caught again Rare, joining Legendary. The list with each rarity is settled (pt 4155; `T` in E-0775 `page/index.html`), to be written in here with the rest of C60. A skill's level IS a memory at 5, 10 and 15 (Uncommon), and at 20, 21, 22 and every one after (4163; Epic from 20 on, *for 21 and up Claude's*); a relic found and a child who never comes home are none. Retiring and coming back from retirement are Epic (4158; [mail-room.md](../mail-room.md)). Level 20 in a skill and every ten years with us (no event of its own, 4162) are Epic, a relative brought in as a captive Rare, put back among the captives Uncommon (4160). The company's first of a good is Rare, its first merc to reach level 10, and 20, in each skill Epic (4163); at 20 the first is told once, as the first *(Claude's)*. **A kind that always comes with an event takes that event's picture** (4160). *Claude's:* such a memory is written in the week its event is shown, as everything a queued event brings (3435). *Claude's:* a memory keeps week, kind, people with their role, place, what it is about, the number of its story, and one free text, nearly always empty; each kind has a sentence for each role. *Claude's:* the numbers below then stay only for what they do today, choosing what is small news.

**Rarity of a memory** (v5 `memoryRarity`, `P.memories`): by star, (star − 1) × 2, so 3★ is 4, Rare, and 5★ is 8, Legendary. A quest won or lost: easy 0, Medium 2, Hard 4, Nightmare 6. A boss beaten: one more. The company's first quest won, first Medium one: 10; Hard 11; Nightmare 12.

**An important memory** is Rare (4) or more, or a first. It has small news (3432, 3433, 3436).

> *Test:* a Hard quest won: 4, news. A Medium one: 2, none; but the first Medium one: 10, news. Its boss: 3, none.

**The paper's front** ([events.md](../events.md)): one or two MUST events, two of them side by side, every one stamped BREAKING; else the queued or random one; else a large engraving without words. **The small news:** as many as happened, the rarest on top; at most two of them with a comment (2162), the front has its own.

> *Test:* a raid and an escape in one week, and the queue has a first gift: the paper shows two fronts with the stamp; the gift waits.

**The stars of the event decide how much of the paper it takes** (4019; [concept-art.md](../concept-art.md) "The paper by the stars of its event" has the measures). Records gives the stars and the engravings; the layout is the screen's.

| This week | The story takes | Engravings chosen for the middle part |
|---|---|---|
| no event | nothing | one `large`, in the story's place |
| 1★ | half of it | two `large` |
| 2★ | 60% | three `advert` |
| 3★, 4★ | all of it; 4★ with a black headline | none |
| 5★ | the whole page left of the right column, the small news on it | none |
| two MUST | half and half | none |
| the special edition | the year; with a MUST the event, the year as a band under it | none |

- **For spare room at the right, under Coming Up,** two `advert` and two `news` are chosen each week, in order *(how many: Claude's)*. The screen prints as many as fit, none on a full page.
- **Which: by dice among those not used yet.** All chosen count as used, printed or not *(Claude's: else the state would hang on the size of the screen)*. They are kept in the week's row, so an old paper looks as it did.

> *Test:* 53 weeks with a 1★ event need 106 `large`: all 105 are seen once before the first comes again.

**Who speaks** (2162, 3879, 3894): the front's comment, at most two under the small news, one on the year in a special edition; in the report at most four (2166). Each line stands with its expression, which gives clip, face and pose. **All show; each time the screen is opened one of them, by chance, is heard and that face moves;** never the same person twice running; a press on a face plays theirs. Which one it is, is the screen's choice, no dice of the game, and is kept nowhere.

**Small news begins with fixed words in capitals,** then a colon and the story's title: "FLOWER GARDEN BUILT: Roses for Potato Peels" (3439, 3468). The game makes the fixed words.

**Nothing told twice:** the report leaves out what the paper tells (2134).

**The report** (concept-art.md): at most four comments a week (2166). The order when the right side is too full: first the remark under the goods goes, then the goods down to two and "…and N more", then the quest's remark.

**Most valuable of the squad** (v5 `homecoming`): most damage dealt and HP given together; equal: more enemies struck down; only with two or more people.

> *Test:* Ann 300 dealt; Bob 200 dealt, 120 given: Bob, 320.

**Which week is it, for the paper:** play begins in week 2 of the first spring (`P.calendar.startAt`); a year has 16 weeks (2001).

> *Test:* play week 15 is week 16 of Year 1: that year is over when it ends. Play week 16 is week 1 of Year 2: the first special edition, about 15 weeks. From then on the old papers can be opened (3713); the slot of week 1 in Year 1 is empty.

**The special edition** (3419, 3434): the year's first paper. A MUST event takes the main place and the year is a band under it.

**The year's page:** six numbers, the awards, then every week, its stories from the most stars down, the event before others at a tie; a quest counts 1, 2, 3 or 4 stars by difficulty; boxes at the foot, one a kind a week; more than eight people: seven and "+n".

> *Test:* twelve people healed in a week: seven faces and "+5".

**The awards** (3544, 3549): Best Fighter (damage dealt), Best Worker (work done, mercs), Best Thrall (work done, thralls), Toughest (damage taken), Quick Thinker (checks passed), Rising Star (XP, all skills together), Most Hurt (wounds), Best Loaner (gold from loans). Nobody with more than 0: left out, the others move up. The first four given stand on the front. *(Claude's)* Equal: the one who has been here longer. Somebody who left can still win; the card says who they were.

> *Test:* no thralls, no loans, nobody hurt: five awards; the front has Best Fighter, Best Worker, Toughest, Quick Thinker.

**Goals** ([goals.md](../goals.md))

- Every step counts at any time, also before its goal is unlocked, and stays done in every later company (2987).
- Unlocked is not opened: unlocked goals stand in the menu; the card opens by itself once, at its own moment, one a week (3017), unless it is done by then.
- "In order" is the order they are shown in. *(Claude's, from 2987)* A later step already done stays done.
- "The first quest" is followed from the first day.
- 3 points a goal, once in a player's life (2998). The game itself never reads the points; they are for the next company.

> *Test:* in an old company the player built a Relic Room. New company: that step of "The first relic" is done from the first day. Giving a relic finishes the goal: 3 points, its decoration, its follow-ups unlocked.
> *Test:* two cards are due in the same week: the first opens, the other the week after.

**Decorations:** the first quest gives the Standing Torch (3797). One already owned is not given twice.

## 11. Changed from v5

| v5 | v6 | |
|---|---|---|
| Chronicle, memorial, memories, relations as screens | None. The year's page is the chronicle | 3462, 3464 |
| The report lists everything in lines | Pictures; only what the paper doesn't tell | 2130 to 2167 |
| A short strip of hints | 54 goals | 2566 |
| No achievements | 106, hidden until the first | 3723, 3729 |
| Memories only for mercs | Thralls too; one kind of person *(Claude's)* | |
| New friends are told | Not told | 3484 |

## 12. Doesn't fit yet

- **A new Prestige tier is an event in the paper like any other** (4075), queued, its size by its star like all. Its 342 rows have no star yet: the import gives them 4★, as a birth or wedding has *(Claude's, one number; the designer may change it)*.
- **A goal's step may ask for "enough food before the winter".** No source says how much is enough. To be set with the goal's text.
- **The week's tiny story of one worker (1461)** gives a mood, so it isn't Records'. If it stays, it belongs to Events. See part 13.

**What stays across games is outside the state.** The steps already done and the decorations already won come in with the command that starts a company ([NewGame.md](NewGame.md)); from then on the game only tells facts, and the session adds them to the Profile. A goal finished in another company meanwhile isn't noticed here. **The Journal is a view of the Profile,** not of the game: collections of all games, "new" marks, points, achievements. Only which chapters are open comes from the game, by the buildings that stand. Prestige counts "ever met in this game", the Profile "ever met": two counts, never one (FT-149). **What the session writes into the Profile, each with company, week and date:** `BuildingBuilt`, `FightEnded`, `QuestWon`, `CurioMet`, `RelicGained`, `GoodFirstMade`, `UnitJoined` and `TraitChanged` (people, traits), `ItemGained`, `EventCame`, `EpithetEarned` (with the name of who earned it first), `StepDone`, `GoalDone` *(Claude's)*.

## 13. Questions for the designer

None. *(Settled: the family's events: return 5★, birth and wedding 4★, pregnancy and first birthday 3★, 4031.)*

*(Settled: The week's tiny story goes: "i think just remove … nobody seems to read those", 1889.)*
