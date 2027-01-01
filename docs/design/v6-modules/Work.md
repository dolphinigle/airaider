# Work

Uses: Core, Calendar, Stock, Units, Fort. "(n)" is a point of D-1103. `P.…` is a key of `v5/src/engine/params.ts`; files without a path are in `v5/src/engine/base/`. *(Claude's)* marks what I settled for the builder.

## 1. In one sentence

Who works where, who is away and why, who sleeps where; and what the buildings make of it in a week.

**WP** (work point) is the measure of all work: a worker without skill gives 1 a week. The player never reads the word.

## 2. Owns

| Table | Fields | Why kept |
|---|---|---|
| **`Seat`**, by unit | building, the job's name there | the player's choice. One job each. It stays while somebody is away |
| **`Duty`**, by unit | kind: *planned* (with a mark whether the squad is full), *on a quest*, *on a loan*, *in a lesson* (teacher or pupil), *escaped*; its last week, or none (until it is ended); of the teacher in a lesson the building and the skill taught | written by the modules above. While there is a row, the seat is empty; only *planned* leaves it filled until the squad is full |
| **`Bed`**, by unit | for a merc or for a thrall | which merc has a bed, which thrall a cell, and which captive or retired merc has one held. No room numbers *(Claude's: nothing hangs on them)*. Pens are Captives' |
| **`Painting`**, by building with tiles *(Claude's: one row for all the player wants made there)* | the recipe on each tile, or none; by hand or Auto; recipes Auto must not paint; by good its `Limits`: make until (a number, or none), and for Auto II lower limit and priority 1 to 3 | the player's choice, or Auto's. **No row: as it was built,** the first two tiles painted with its starting goods in turn, each in its first way (v5 tiles.ts `startTiles`) |
| **`Done`**, by building | last week's work, Effectiveness, output, each worker's part with the skill they used, goods made, toggles that ran or didn't | Needs, Prestige, Captives, Training and Finds live on it; it must not change when somebody is moved in planning |
| **`First`**, by good | the week | the Market sells what was made once (1294); the Garden counts it (2979) |

## 3. Commands

All happen at once and cost nothing. All can be done again another way until End week.

| Command | Refused when |
|---|---|
| `GiveJob(unit, seat)` (a seat = building and job) | captive (0428); on the run; laid up with three injuries, for any job but a bed (1422); mercs only; the skill isn't there; no free seat; for a bed: no injury |
| the same, `inPlaceOf` another | the same; the other then takes the first one's old seat if they can, else none (2853) |
| `TakeOffJob(unit)` | no job; on the run |
| `Paint(building, tile, recipe or none)` | no such tile; the building is on Auto; its good isn't unlocked |
| `SetAuto(building, by hand or Auto)` | Auto isn't bought |
| `MakeUntil(building, good, number or none)` | Auto II isn't bought (4444); the good isn't unlocked; under 0 |
| `AutoMay(building, recipe, yes or no)` | Auto isn't bought |
| `LowerLimit`, `Prioritize` | Auto II isn't bought; under 0; not 1 to 3 |

- **Nobody is put into the two training buildings.** A lesson does that (1472; Training).
- **Somebody away can be given a job:** they begin when they are back. (v5 actions.ts:959) Not somebody on the run (1080).
- **More people at work than the manpower allows is not refused here** (1121). End week looks at `OverManpower`.

**It forbids, of modules below:** Fort's `Demolish` when fewer than 4 beds (cells) of that kind are free (the pens: Captives); **Units' `Dismiss` and `LetGo` of somebody on the run** (`Duty` *escaped*; 1080), as Units can't know it. Modules above ask `WhyAway`. Units' `Join` has no refusal: whoever takes somebody in asks `FreeBeds` first. **Only a child of ours who comes home is never turned away:** their event brings them, bed or not *(Claude's)*. Without a free bed they have no row in `Bed` and take the next that is free, the longest here first; `WithoutBed` says so. It changes nothing else.

## 4. Calls

| Call | Who asks | What |
|---|---|---|
| `SetDuty(change, unit, duty)`, `EndDuty(change, unit)` | Training, Quests, Trade, Events | Quests writes *planned* with every pick and *on a quest* as the squad leaves; Trade *on a loan* when a merc is lent; Training *in a lesson*; Events *escaped* |
| `FreeBeds(for mercs or thralls)` | Finds, Captives, Views | how many beds (cells) are free. The bed itself is given by hearing `UnitJoined` and `StandingChanged`. A held one is not free |
| `HoldBed(change, unit, kind)`, `GiveUpBed(change, unit)` | Captives, Retirement | a bed or cell kept for a captive who is being converted (4099), or for a retired merc who was called back; it is theirs when `StandingChanged` or `UnitJoined` comes, and free again if they leave |
| `Run()`: the steps of all buildings, in order; `WorkModule.Learn`, `WorkModule.EndDuties` | Week | part 8 |
| `WorkOf(unit, building, skill)` | Training, Captives, Views | what this person would put out there, toggles not counted |
| `LastWork(building)`, `Output(building)`, `PartOf(unit)` | Needs, Training, Captives, Finds, Prestige | from `Done`. A teacher's part is what they put out, with Effectiveness and toggles |
| `EffectivenessOf(building)` | Quests, Trade, Views | as it stands now, with reasons and the toggles that could run now |
| `IsAway(unit)`, `WhyAway(unit)`, `DutyOf(unit)` | everybody above | `WhyAway` says nothing while a squad isn't full; `DutyOf` has the *planned* |
| `EverMade(good)`, `FirstMadeIn(good)` | Trade | |

Conditions it adds: `HasJob`, `IsPatient`, `IsWithoutJob` (could work and has nothing to do), `WorksIn` (a building), `IsAwayFor` (the kind of `Duty`), `CanBeMade` (a building that makes this good stands), `EffectivenessAtLeast` (of a building or a group), `ManpowerAtLeast` (the limit). For the goals: `SomebodyWorksIn` (so many of these buildings), `SkillIsMissing` (a building needs a skill nobody has), `ManpowerIsUsed` (the people who have work take so much), `MadeGoodOfTier`, `MadeGoodOutOfAnother`. Effect: none; events raise its numbers (part 6).

## 5. Facts

**Tells:** `JobGiven`, `JobLeft`, `TilePainted` (building, recipe), `Made(building, good, amount)`, `GoodFirstMade(good, week)`, `Worked(unit, building, work)`, `ToggleStarved(building, toggle, goods)`, `TileStarved(building, good, inputs)`, `Treated(unit, injury, fee)`, `TreatmentUnpaid(unit, gold short)`, `DutyBegan`, `DutyEnded`.

**Hears:**

| Fact | From | What it does |
|---|---|---|
| `UnitJoined` | Units | a bed for a merc, a cell for a thrall. Somebody `Unmet` has told nothing yet, so they have no bed, cell or seat, and are in no list here |
| `StandingChanged` | Units | leaves the job if the kind no longer fits; changes the bed |
| `UnitLeft` | Units | clears seat, duty, bed; a merc without a bed gets it |
| `SkillForgotten` | Units | leaves the job that asks for it |
| `LaidUp` | Units | leaves the job; takes a free Patient bed (roster/index.ts:1526) |
| `Healed` | Units | without injuries left, leaves the Patient bed |
| `RoomDemolished` | Fort | nothing: beds have no numbers, and four are free by then |
| `RoomAdded`, `BuildingBuilt` | Fort | whoever has no bed gets one |
| `TilesBought` | Fort | each new tile gets the last painted tile's recipe, else the building's first (tiles.ts `lastGood`); the Embassy's stay empty until Factions brings its recipes |
| `AutoBought` | Fort | the building goes on Auto at once (1256) |

## 6. Numbers others may raise

| `Stat` | Of | Basis | Limits | Raised today by |
|---|---|---|---|---|
| `UnitWork` | one unit in one building | 1 + 0.5 × (working level − 1), at least 1 (`P.base.wpBase`, `wpPerLevel`) | never under 0 | Diligent +10%, Lazy −10% (traits); a background or personality trait that fits this building +10% each (4102; [Units.md](Units.md) part 9); a relic for this building; Relations: a friend at work there +1%, a rival +3%; events (somebody's work). **Captives gives a *times*:** whoever is recovering from a conversion, after all the shares; **Relations too:** × 0.75 for whoever is heavily pregnant (4284) |
| `Effectiveness` | one building | 100% | never under 0 | Fort: tiers, gold levels, T5; its running toggles; Prestige: a building's own bonus |
| `GoodsMade` | one building that makes goods | 100% | never under 0 | the land (Factions: ±10%) |
| `OutputTimes` | one building where people work, whatever it puts out: goods, favour, recruiting, gold, Prestige, care, training | 100% | never under 0 | events (a building makes more, makes less) |
| `Manpower` | the fort | 5 (`P.prestige.manpower.base`) | | Prestige: the rungs that count (it alone knows about grace); NewGame: Easy +2, Normal +1 |

- **"Whoms" of a unit's work:** this unit, everybody, mercs, thralls, this building's workers. **Of a building:** this one, all.
- `Effectiveness` is only ever raised by shares, so it is a sum: 100% + 10% + 50%.

## 7. Worked out

- `WhyCantWork(unit, seat)`: the reason, or none; a full seat is no reason. `SeatOf(unit)`, `Sitting(seat)`, `FreeSeats(seat)`. `Candidates(building, job)`: who adds the most, best first.
- `WithoutBed(for)`: who has none (a child just home; part 3), the longest here first.
- `WithoutJob`: mercs and thralls with no seat who are not laid up and not away (a line on "End the week?").
- `MissingSkill(kind of building)`: the skill nobody has who may work there (part 10).
- `Workers(building)`: the seats' people who are not away (a full planned squad counts as away), and teachers with a `Duty` there.
- **`TurnOf(building)`: its whole week worked out before it is done:** who works, which toggles run, Effectiveness, output, tiles. The week carries out this and nothing else, so a screen can't say something else than what happens *(Claude's)*. It sees the goods that are there now; what other buildings make before it in the same week, only the forecast knows.
- `PlanOf(building)`: its tiles, one by one: recipe, filled how far, units, by whom, and what stopped it (winter, reached, input short, skill, nobody, no work left, not unlocked, empty). And the work it takes, the work it wastes.
- `MissingTiles(building)`: how many more tiles would take work (the "End the week?" page); their gold is the price of the command `BuyTiles`.
- `ManpowerAtWork`: in use; `ManpowerLimit`, with reasons; `OverManpower`: how much too much.
- `StaffWork(building)`, with reasons.
- `OutputAtHome(building)`: what it would put out this week if nobody were away, for buildings that make no goods. A toggle counts that ran, or that had nobody to help this week and would have run: else a librarian on a quest would cost the toggle's part too. Prestige's "held at home" asks for it *(Claude's)*.

## 8. In the week

| Step | Before it | Dice |
|---|---|---|
| 1. **`Run`:** the buildings work, each a step, in the order of content: gatherers, workshops, then the rest (tree.ts:35) | the squad has left (`SquadLeaves`) and Quests has taken its battle items' goods; lessons have named their teachers (`SeatLessons`) | no |
| 2. **`Learn`:** what people learned at work | Needs has set what Morale carries | no |
| 3. **`EndDuties`:** `Duty` rows that are over end | the week has turned | no |

**One building's turn** (week.ts:73):

1. Who is there; what each puts out.
2. **Toggles,** in order: each takes its good if **all** of it is there, else it doesn't run this week and says so. *Before needs and before the building's own recipes* (2866).
3. Effectiveness is now known.
4. Auto paints, if it is on. Then the tiles are made, first to last; what they make is in stock at once, so the next tile, and the next building, can use it.
5. The Infirmary treats.
6. `Done` is written.

## 9. Content

| Table | Fields | Today | Path in v6 |
|---|---|---|---|
| `Recipe`, 142 rows and one a faction | building, what it makes (a good, or a faction's favour), inputs a unit (shares), work a unit, the upgrade that unlocks it, the seasons it can't be made in (`notIn`), its turn where a building has several ways | `v5/src/engine/data/balance.json` (`goods.*.sources`), generated by the balance tool | `content/work/recipes` |
| `WorkNumbers`, 1 row | the numbers below; and `Expected`: the Effectiveness a building where nobody works should have at each level of the world (`P.contracts.stepTarget`), read by `AgainstExpected(building, level)` for the War Room (Quests rule 10) and the Contracts Office (Trade rule 9) | `P.base` | `content/work` |
| Jobs and seats | in Fort's `Building` row: name, skill, who may (all, mercs only, thralls only), any skill level | `ledger.json` (`jobs`) | |
| Toggles' effect | in Fort's `Upgrade` row: *more work for a good* | `ledger.json` | |

**Jobs** (building: name, skill). Mercs and thralls both, unless it says otherwise (2874; `ledger.json` `jobs`).

| | |
|---|---|
| Gatherers | Farm: Nature. Pasture: Animal Handling. Hunter's Lodge: Survival. Work Yard: Athletics. Mine: Mining |
| Workshops | Workshop: Crafting. Tailor: Tailoring. Smithy: Smithing. Alchemy Lab: Alchemy. Apothecary: Doctor. Kitchen: Cooking. Brewery: Roguery. Shrine: Spirit. Mage Tower: Magic. Scriptorium: Lore. Atelier: Artistry |
| Prestige | Library: Lore. Colosseum: Melee, also without the skill. Salon: Roguery. Tournament Grounds: Ranged. Museum: Mining. Garden: Nature. Zoo: Animal Handling. Guild Hall: Leadership. Armory: Smithing. Port: Crafting. The Gate has none |
| Needs | Mess Hall: Cooking. Tavern: Negotiation. Bathhouse: Alchemy. Laundry: Survival. Infirmary: Doctor, and the Patient beds. Common Room: Artistry. Dormitory: Athletics |
| Control, **mercs only** | Torture Chamber: Intimidation. Pillory Hall: Melee. Watchtower: Ranged |
| Others | Inn, Captive Market: Leadership, mercs only. Broker's Hall: Intimidation, mercs only. Embassy: Negotiation |
| None | War Room, Arsenal, Warehouse, Reliquary, Market, Contracts Office, Prison, Captive Yard, Thrall Mess, Discipline Yard; the two training buildings (lessons) |

## 10. Rules and tests

Numbers worked out by hand from the code.

**Who may work.** (rules.ts:286) The kind must fit. Nature and Athletics are common: anybody can. Every other job needs its skill, at any level; the Colosseum takes anybody. A captive never works. Three injuries: only a Patient bed. Test: a thrall in the Torture Chamber: refused, "mercs only". A merc without Cooking in the Kitchen: refused, "can't cook".

**What somebody puts out.** (rules.ts:271) Working level 3 is 1 + 0.5 × 2 = 2.00; level 21 is 11.00. Test: Diligent, a friend beside them, level 3: 2 × (100 + 10 + 1)% = 2.22. *The working level (attributes, relic, what Morale carries) is Units'.*

*A converted captive in their first week, level 3, Diligent: 2 × 110% × (1 − 25%) = 1.65.* (4099; [Captives.md](Captives.md) part 10)

**A building's output is its people's work × its Effectiveness × `OutputTimes`.** (wp.ts:123; the last factor: D-1103 point 3985) So an event's "+100%" doubles what the building puts out, however high its Effectiveness is. *Test:* the Embassy, work of 10.00, Effectiveness 160%: 16.00; with an event's +100%: 32.00, not 26.00. A building without a job counts as 1 worker's work of 1.00. A building with a job and nobody there gives 0.

**A tile takes 1 WP a week, first to last.** (tiles.ts:130) Units = part filled × Effectiveness × `GoodsMade` × `OutputTimes` ÷ work a unit, rounded once a tile.

> Test: the Farm, tier 1, one farmer of 2.00, two tiles of vegetables (0.1905): 1 ÷ 0.1905 = 5.25 a tile, **10.50**. Tier 2: 5.77 and 5.77, 11.54.

**A tile is passed over, and costs nothing,** when it is empty; its good isn't unlocked; it rests in winter; "make until" is reached; an input is out; or nobody there has the level. The next one is tried.

**The level a good asks for:** tier 1: 1, tier 2: 3, tier 3: 6, tier 4: 10 (`P.base.tile.gateByTier`), read on the working level. The least skilled who may, works first, so the best are left for the hard goods. Test: a Kitchen with levels 1 and 6 (work 1.00 and 3.50), tiles bread (tier 3), gruel, gruel: the 6 makes the bread, the 1 the first gruel, the 6 the second; 1.50 work is left over.

**An input that runs out fills a tile in part,** and is used to the last hundredth. Test: a tailor of 2.00, two tiles of linen (work 0.1714, 0.1 flax each), 0.50 flax. A whole tile would be 5.83 linen and need 0.583 flax. So it is filled 85.7%: 5.00 linen, 0 flax. The second tile is passed over, "no flax". 1.14 work is wasted.

**"Make until" stops at the number.** Test: until 40, 38 there: one tile makes 2.00, filled 38.1%; the rest of the work goes to the next tile.

**The Farm makes no food in winter,** all four weeks: vegetables, grain, fruit. Flax, flowers, smokeleaf, mandrake go on. (3736) Test: week 12 (Calendar): two tiles vegetables, one flax: only the flax is worked.

**A toggle costs goods and gives twice their worth in work.** (wp.ts:60, :93; `P.base.toggleNet` 25 / 35 / 45%, `toggleShown` 2)

| Step | Takes goods worth | Gives Effectiveness |
|---|---|---|
| 2 | 25% of the work it counts on | +50% |
| 3 | 35% | +70% |
| 4 | 45% | +90% |

- **The work it counts on:** at a production building what its tiles take without any toggle, on Auto by a trial plan painted as if no toggle ran (v5 wp.ts `tilePlan`; the real painting comes after the toggles); elsewhere what its people put out before Effectiveness. At the training buildings the teachers' work, whoever only converts too.
- All or nothing, each on its own. No work, no use.

> Test: the Farm, tier 2, farmer 2.00, two tiles, Fertilizing at step 2. Takes 0.25 × 2 ÷ 0.19 = **2.63 fertilizer**. Effectiveness 100 + 10 + 50 = 160%: 8.40 a tile, **16.80 vegetables** instead of 11.54. With 2.62 fertilizer: it doesn't run, none is taken, 11.54.

**The land and events change the goods, never the work.** (wp.ts:78) Test: a Farm in the Wasteland (−10%), two tiles, tier 1: 4.72 a tile, 9.44 vegetables; its output is still 2.00.

**In order, not at once.** (2866) Test: 3 wood; the Work Yard makes 5.25; the Workshop's tile takes 0.189 wood for each of its planks: it finds 8.25 wood, not 3.

**Auto** (tiles.ts:188; 1224, 1227, 1232, 1571)

- It paints tile after tile, as far as the work reaches; tiles beyond keep their paint.
- It looks at what would be **left after a week like the last** (stock − what last week wanted of it, Stock's `LastWeek`), and takes the good with the least left, among those under "make until", with its inputs in stock and somebody able. What it has just painted counts. Two as short as each other: the simpler good, by tier *(Claude's; v5 went by its list)*.
- **"Make until" on Auto also means what is left after such a week** (1227), when it chooses and when the tile stops *(Claude's: v5 chose by what is left and then stopped by what is there, so a tile could stay empty)*.
- Of a good's recipes the first, by content, that has its inputs. Never one the player crossed out.
- **Auto II:** goods under their lower limit first, among them the higher priority, then the least left.
- A good it would have taken but for a missing input is told as `TileStarved`, if the fort has had that input before: made it once, or moved it this week or last *(Claude's)*.

> Test: Work Yard at tier 2, work 2.00, wood 30 (25 used last week, 5 left), water 10 (2 used, 8 left). First tile wood: 10.77 left. Second tile water.
> With Auto II (tier 4), wood's lower limit 20: both tiles wood (5, then 11.82, both under 20).

**Against v5:** 240 weeks of goods, thrown at random and planned by v5's own code (`v6/tools/content/v5/weeks.mts`), come to the same recipes and amounts (`V5WeeksTests`).

**Missing tiles.** (2165; week/views.ts `missingTiles`) Counts only tiles that would really be worked. Test: work 3.50, two tiles, both worked: 1.50 wasted, 2 more tiles, 10 + 11 = 21 gold. A tile that stops early (Make until) takes less than a week's work, so there can be more of them than weeks of work wasted. If a tile of the same good would only be passed over (winter, no input), 0.

**The Infirmary treats one injury a week in each bed, the worst first, whole, for its fee.** (week.ts:175; `P.roster.injuryFee` by half stars 20, 38, 74, 145, 280, 543, 1,051, 2,035, 3,939) No Doctor is needed (D-0671); thralls too (1124). From the first day (3845). Too little gold: nothing happens, they keep the bed. Test: injuries 2★ and 1★, 80 gold: the 2★ goes for 74; 6 gold are not enough next week; the bed stays theirs.

**Manpower.** (manpower.ts:42; 1031, 1121, 1398) A merc at work takes 1, a thrall 0.5 (`P.base.thrallHousing`), a captive none.
- **At work:** has a worker's seat, is in a full squad, or on a loan. Each counted once.
- **Not:** lying in a bed, no job, on the run *(Claude's: nobody could take them off their job)*. A lesson takes none of its own: its `Duty` is written when the week ends, after the limit was looked at.
- Test: limit 5; four mercs and three thralls with seats: 5.5, half too much; End week waits. One thrall off: 5.0. A merc of the four goes on a quest: still 5.0.
- Too many people never stops anybody from joining (D-0839).

**An expecting merc keeps her job and goes on quests as always** (4283); in the last 3 weeks her work is × 0.75, "Heavily pregnant" (4284, from Relations; [family.md](../family.md)). No row in `Duty`.

**Beds.** (manpower.ts:221; 1014) A merc needs a bed (4 a Dormitory), a thrall a cell (4 a Prison), a captive a pen (Captives counts those). Test: one Dormitory, four mercs: none free.

> *Test:* one Dormitory, four mercs, a child comes home: five mercs, `WithoutBed` one. A second Dormitory room, or a merc who leaves: they have the bed.

**The job stays.** (foundations 3; 3428) Test: Ann cooks, goes on a quest: no bread this week; next week she cooks, nobody had to do anything. The same after a lesson.

**A week in a job teaches one week of its skill,** however much was made; a teacher the skill they teach. A patient learns nothing. (roster/index.ts:1490) How much a week is: Units.

**Warning before building.** (2963, FT-148) None for a building without a job, or with a job on a common skill. Else: is there a merc or thrall of the right kind with the skill, busy or not? Test: Smithy, nobody with Smithing: "Smithing". One thrall with Intimidation, Torture Chamber: warned too, mercs only.

## 11. Changed from v5

| v5 | v6 |
|---|---|
| Lists of workers inside each building; everybody looked through for one question | `Seat` by unit, an `Index` by building |
| "Who is away" was put together from the squad, loans and lessons in each place that asked | `Duty` |
| The Patient beds waited for an upgrade | open from the start |
| Teachers sat in two seats a building | a lesson's `Duty` |
| The preview had its own estimate of the toggles | the week itself, on the side |
| Land and event were multiplied one after the other | the same: land +10% and an event's +50% make 165% (D-1103 point 3985) |
| A Morale building without people gave a basic service (`needStanding`, now 0); themes, wanted traits; room variants | gone |
| Building names in the rules (Training Pit, Embassy, Infirmary, Control) | abilities and content rows |

## 12. Doesn't fit yet

1. **`Done` and the plan are two truths.** Needs reads the week that was worked, the screens the one to come. Both are the same function, but a view must say which one it shows.

## 13. Questions for the designer

None of its own. What End week does with too many people at work stands on [Week](Week.md)'s page.
