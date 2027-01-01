# Needs

Uses: Core, Calendar, Stock, Units, Fort, Work, Vacation. "(n)" is a point of D-1103. `P.…` is a key of `v5/src/engine/params.ts`; files without a path are in `v5/src/engine/base/`. *(Claude's)* marks what I settled for the builder. **Built** (task 3.11): `v6/packages/simulation/Needs`; the numbers in the examples are the paper's, as `tools/content/needs.py` takes them over.

## 1. In one sentence

What people use up, how content (mercs) or cowed (thralls) that makes them, what level they can show for it, what they are paid, and when a merc leaves because food or drink was short.

**Mercs** have seven needs and get **Morale**. **Thralls** have three and get **Terror**. A captive has neither.

## 2. Owns

| Table | Fields | Why kept |
|---|---|---|
| **`Spirits`**, by unit | Morale or Terror, hundredths; the reasons beside the needs (those are in `Got`). The level it carries is Units' `Carried` | set once a week. This week's work and fights live on last week's |
| **`Got`**, by unit | for each need: met or not, short or not, the points of each item, of the staff, of going without | the "why" list between two weeks |
| **`Hunger`**, by unit | weeks in a row short of food; the same of drink | counts over weeks |
| **`Refused`**, by unit | the goods they don't get | the player's ticks |
| **`Rules`**, by side (mercs, thralls) and good | Everyone, Nobody, Custom; do newcomers get it | the player's (773) |
| **`OwnThings`**, by unit | one good each for tier 2, 3 and 4 | dealt once when they join or become a merc, never again. An `Unseen` part of the step, as a captive may be won over in a step at home |
| **`Moods`**, by unit | of each kind at most one: points, week it began, weeks it lasts (0: until it is ended) | given by the modules above |
| **`Free`**, by need | until which week it is met for nothing | from events |
| **`FirstServed`**, by side and good | the week it was first served | people remark on it once (1183). What a company has from its first week on is nothing new, and isn't told *(Claude's)* |

## 3. Commands

All at once, free, and to be set again another way.

| Command | Refused when |
|---|---|
| `Tick(unit, good, on or off)` | off, and it is that merc's **last eaten good of a basic need** ("a basic need stays on") |
| `SetServing(side and good, mode)` | the good isn't on this need's page now |
| `SetNewcomers(side and good, get it or not)` | the good isn't on Custom |

Switching an item off for the whole fort is Fort's `Switch`. Wages have no command.

**How ticks and modes go together** (week.ts:386-455, actions.ts:986):
- **Everyone** ticks all of that side. **Nobody** unticks all but those whose last eaten good it is; as soon as one of them gets another, it goes off for them too.
- One tick against the mode turns it to **Custom,** and newcomers stay as they were under it.
- Newcomers take each good as the mode says, and never lose their last eaten good.
- Mercs and thralls are apart, even for the same good.

## 4. Calls

| Call | Who asks | What |
|---|---|---|
| `ForeseeSpirits(change, levels)`, `Use(change)`, `CountHunger(change)`, `SetSpirits(change)`, `PayWages(change)` | Week | part 8 |
| `GiveMood(change, unit, kind)`, or with own points and weeks; `EndMood(change, unit, kind)`; `MoveMood(change, unit, kind, weeks)`: over so many weeks later or sooner, never weighing more than at first | Relations, Events, Captives | a new one of the same kind takes the old one's place. So a mood whose points move, such as Relations' "My love", is given anew each week |
| `MeetFree(change, need, weeks)`, with this one | Events | |
| `SpiritsNow(unit)`: Morale or Terror with its reasons, which add up to it; `LevelCarriedBy(side, points)`, `NeededFor(side, level)` | everybody above | |
| `ControlShare`, `Control`, `Defiance` | Views | |
| `WageOf(unit)`, `WagesOfAWeek` | Views | |

Effects it adds: `GivesMood`, `MeetsFree`.

Conditions: of the fact just told `SpiritsMoved`, `SpiritsCarryLess`, `GoodWasFor` (for what Records lets people say); `SpiritsAreLow` (Morale or Terror holds back their level; for "high" see Events part 12); `NeedWasMet` (everybody of its side got something of it last week), `NeedWasMissed` (somebody got nothing); `NeedIsServed` (a building serves it now); `GoodIsUsed` (this good for this need, by mercs or thralls); `GoodIsOff` (one that could be served is on Nobody); for the goals `NeedsServed` (so many of the mercs', or of the thralls'; the beds don't count) and `SomeGoodIsOff` (any, of theirs); `IsRich` (gold for 20 weeks of wages or more), `IsNearlyBroke` (gold for less than one). *(Readings of v5 `events/list/when.ts`.)*

## 5. Facts

**Tells:** `SpiritsSet(unit, before, now, level)`, `NeedShort(good, share covered)`, `NeedMissed(unit, need)`, `WentHungry(unit, need, weeks)`, `WarnedOfLeaving(unit, need)`, `LeftHungry(unit, need)`, `FirstServed(side, good, unit)`, `WagesPaid(amount)`. Records hears them.

**Hears:** `UnitJoined` and `StandingChanged` (Units): spirits 0, level 1 carried, ticks as the modes say, own comforts dealt for a merc. Moods stay, as whoever made them a merc or a thrall has given them some already *(Claude's)*. Somebody `Unmet` tells nothing and so uses nothing: a child who is away eats at the place where they live. `UnitJoined` from *retirement*: Morale is what their level needs, less the mood *Came back from retirement*, and that level is carried at once; `OwnComforts` are still theirs. `UnitLeft`: clears its rows, but for a retired one's `OwnThings`. `UpgradeBought` of something to have: what nobody is to get goes from those who kept it for want of another. `BuildingBuilt` needs no hearing: what is served is worked out.

## 6. Numbers others may raise

| `Stat` | Of | Basis | Limits | Raised today by |
|---|---|---|---|---|
| `Morale` | a merc | what they got (part 10) | shares touch it only above 0 | relic (plus); moods; traits; missed needs (minus); Prestige: held ÷ in use while short without grace (1291) |
| `Dread` | a thrall, before Control | what they got | | relic (plus) |
| `Terror` | a thrall | `Dread` × the Control share | as `Morale` | moods (1536); Prestige as above |
| `TraitMood` | a merc | 0 points | | traits, the avatar (part 10) |
| `Takes` | one unit, one need, one good | the portion | never under 0 | Thrifty relics (minus); events: a need or one item, more or less. **Then × `ByDifficulty`,** a second time, after these shares, **then × Vacation's `UseShare`** (10%, 75% or 100%; 4156, 4195) |
| `ByDifficulty` | the fort | 100% | | NewGame: 95, 75, 50% (975; [new-company.md](../new-company.md)) |
| `Control` | the fort | 4 × the work of the Control buildings | | none beyond Work's own numbers |
| `Wage` | a merc | 0.27 × work at their level, then whole gold | never under 0 | Greedy +20%, Temperate −20% |

**"Whoms":** this unit, its side, everybody; for `Takes` also the need and the good.

## 7. Worked out

- `ItemsFor(need)`: what the building offers now: its first item always, the others when bought and switched on.
- `BasketsOf(unit)`: what they would get. `DemandFor(good)`: how much all want, and how far it goes, with the stock as it is, for warnings before the week ends.
- `PageOf(need)`: each good, its mode, how many take it, who can't be unticked and why.
- `StaffPoints(need)`: points the building's worker gives each merc.
- `MissingForNextLevel(unit)`: points missing for the next level.
- `NeedsMet(unit)`: last week, need by need. The screens show a missed one only if its building stands (`IsServed`; 758).

## 8. In the week

| Step | Before it | Dice |
|---|---|---|
| 0. **`ForeseeSpirits`:** what everybody will carry after this week is written into Units' `Carried` as `Next` (`Now` stays) | nothing: it is the first step of all. Week hands in the levels (its `LevelsNextWeek`) | no |
| 1. **`Use`:** everybody takes what they need | the buildings have made and used theirs; new thralls and mercs are in | no |
| 2. **`CountHunger`:** hunger is counted; one may leave | step 1 | no |
| 3. **`SetSpirits`:** Morale and Terror are set, and with `SetCarried` the level they carry (`Now`) | Prestige is counted; people have met (moods) | no |
| 4. **`PayWages`** | all income of the week | no |

Moods whose weeks are over are cleared in step 3, after they were read.

## 9. Content

| Table | Fields | Today | Path in v6 |
|---|---|---|---|
| `Need`, 10 rows | name, side, basic or not, can it make mercs leave, points when missed, ration from the first week or once the building stands | `P.morale`, `stock.ts` | `content/needs/needs` |
| `NeedItem` | need, tier, name ("Hot bath"), good, the upgrade that brings it or none | `ledger.json` (`needs`, `dreads`) | `content/needs/items` |
| `Comforts` | tier, goods of the pool | `ledger.json` (`quarters.pools`) | the same folder |
| `MoodKind` | name, points, weeks; or a fixed Morale | `P.moodlets.kinds` | the same folder |
| `NeedNumbers`, 1 row, and by level | portions, points a WP, the two level tables, Defiance, hunger, wage | `P.morale`, `P.captives`, `P.food`, `P.roster.wagePerW` | the same folder |

**Mercs' needs.** Items of one tier are apart by commas; the first of tier 1 comes with the building, every other is bought.

| Need, building | Tier 1 | Tier 2 | Tier 3 | Tier 4 |
|---|---|---|---|---|
| **Food,** Mess Hall | vegetables, fruit | meal, meat | bread, jerky, preserved food | sweets, feast, roast |
| **Drink,** Tavern | water, milk | juice, grog | beer, wine, mead | liqueur, mulled wine, frost essence |
| **Hygiene,** Bathhouse | wood, salt | parchment, lye | soap, incense, wool | fragrance, lotions, fire essence |
| **Clothing,** Laundry | linen, hats | basic clothes, boots | cloak, gloves, buckles | fine clothes, fine boots, jewelry |
| **Medicine,** Infirmary | herbs, bandages | salve, candles | potion, moonshine, holy water | medicines, spirit essence, elixir |
| Entertainment, Common Room | smokeleaf, games | art, pipeweed | sweet resin, books, figurines | opium, fine art, tomes |
| Quarters, Dormitory | hides, planks | furniture | cushions, velvet | luxury furniture, armour |

The five in bold are **basic.** Quarters has besides, from tier 2, each merc's own comfort. **Whoever becomes a merc during End week gets theirs from the next week on** *(Claude's):* they are dealt `Unseen`, so no amount of this week may hang on them, or the forecast and the week would differ.

**Thralls' needs:** Food (Thrall Mess), Discipline (Discipline Yard), Wellbeing (Captive Yard): 2, 4, 4 and 4 items a tier. The two of tier 1 come with the building: vegetables and water; wood and flax; herbs and rags. The rest: `ledger.json`, `dreads`.

## 10. Rules and tests

Numbers worked out by hand from the code.

### What they use up

**Every item somebody gets is one portion a week,** whatever else they get. (tree.ts `itemWp`; D-0927) A merc's: goods worth 0.19 WP (`P.morale.levelWp`), so 1.00 of any good. A thrall's: 0.246 WP (`dreadLevelWp`), 1.29. The same at every tier.

**Before a need's building stands, there are rations:** its first goods, a portion each, no points. (week.ts:375; D-0451; stock.ts:14)
- Mercs: Food, Drink and Hygiene from the first week (vegetables, water, wood); Clothing and Medicine only once the building stands (so never as a ration); Entertainment and Quarters none.
- Thralls: Food and Discipline from the first week, Wellbeing once the Captive Yard stands.

**A building serves from the day it is built, also with nobody working in it.** (D-0495) Its worker adds points on top.

**All goods are asked for together, then shared.** (week.ts:529) Is there less than all want, everybody gets the same part. Test: five mercs, 3 vegetables: 60% each, nothing left.
- Food and Drink: a good of which there is nothing is left out as long as the merc has another eaten one in stock. *Else one missing good would make them hungry.*
- Quarters: a good of which there is nothing is left out silently (531, 540).
- The other needs: it stays in, with 0.
- Stock's sum of a good is rounded once, not once a person. *(Claude's)*

**Toggles and recipes came first; needs take what is left.** (2866, step order)

**How much smaller the portion is:** `Takes` × `ByDifficulty` × `UseShare`, for a thrall also × the Control share, rounded once. The points stay whole. Test: Normal (75%), a relic with Thrifty 10%, vegetables: 1.00 × 0.90 × 0.75 = 0.68 taken, 1.90 points.

**Met free** (event): all items the fort owns count, also those switched off, and nothing is taken. (week.ts `baskets`) Test: Food free, bread bought but none in stock: bread's points are given.

**Thralls use goods only at the Control share;** rations whole. (1433, 1478) Test: share 80%: 1.29 × 0.8 = 1.04 of each good.

### Morale

**Points of an item: 10 a WP.** A merc's item gives 1.90 at every tier. (tree.ts:106) A part covered gives that part: 60% of it: 1.14.

**Points of the staff:** the building's output × 10 ÷ (mercs + 0.79 × thralls), at least ÷ 1. (wp.ts:171; `P.morale.thrallWeight`) Only for a merc who got something of that need.

**Missed needs:** Food or Drink −1.90, Hygiene or Clothing −0.95 (`P.morale.unmetPenalty`), when they got none of its goods; a ration counts as got. (497, D-0546) Clothing counts from the first week, but is shown only once the Laundry stands (758). Medicine, Entertainment, Quarters: nothing.

**Traits** give a share of what the next level needs: points × 5% (`traitMorale`, `traitShare`; the last level takes its own). Depressive −2; Diligent, Pessimist −1; Lazy, Optimist +1; Sanguine +2; the avatar +2. Test: Optimist at level 5: 1 × 0.05 × 15 = +0.75.

**Moods** (relations/moodlets.ts): points × 1% × what their own level needs, rounded to whole, at least 1 either way; they fade evenly over their weeks. A few have a fixed Morale. Test: level 5 needs 12. "Got married", 20 points for 24 weeks: 20 × 0.01 × 12 = 2.4: +2. After 12 weeks 10 points: 1.2: +1. After 24: gone. Beside a rival: always −1 (516). *Taken prisoner* (on Morale) and *Recently converted* (on Terror), given by Captives: 50 points × their traits, for the weeks they recover (4099). Level 5, 50 points: −6. *Came back from retirement:* 50 points, 16 weeks, no traits (4159).

**The level it carries** (`P.morale.forLevel`):

| Level | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|
| Morale | 3 | 6 | 9 | 12 | 15 | 19 | 25 | 32 | 39 | 46 |

| Level | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 and more |
|---|---|---|---|---|---|---|---|---|---|---|
| Morale | 53 | 60 | 68 | 76 | 86 | 98 | 113 | 131 | 151 | 173 |

Never under 1. Skills above it work at it, and don't grow (Units). The unit's own level and wage stay.

> **The whole sum. Test:** five mercs of level 5, no thralls, all needs' tier-1 buildings but the Laundry. The Mess Hall is tier 2 with vegetables and fruit and one server, working level 4.
> Server: 1 + 0.5 × 3 = 2.50; × 110% = 2.75; × 10 ÷ 5 = 5.50 each.
> Food 1.90 + 1.90 + 5.50 = 9.30. Drink 1.90. Hygiene 1.90. Clothing missed −0.95. Together **12.15:** carries level 5.
> *(No Infirmary, Common Room; the Dormitory has no hides.)*
> With Prestige 75% covered and no grace: 12.15 × 0.75 = 9.11: level 4. Next week they work at 4.
> Without vegetables, fruit, water and wood: −1.90 − 1.90 − 0.95 − 0.95 = −5.70; the Prestige share doesn't touch it. Level 1.

**Every reason is shown as the points it came to** *(Claude's)*, a share too: the list adds up to the number, and what rounding leaves over goes to the last of them.

**It counts from the next week on.** (week order) Somebody new has 0, and works at level 1 until their first End week. (roster/index.ts:630)

### Terror

**The same with three differences.** (week.ts:687; 1328, 1269)
1. Points: an item gives 10 × 0.246 ÷ 0.79 = **3.11**. The staff of the mercs' need buildings serves thralls too: each thrall gets the sum of the staff points a merc gets in all of them, with no condition.
2. That, with the relic's part, is multiplied by the **Control share;** moods come after it.
3. The level: its own table (`terrorForLevel`), each row ÷ 0.79: level 2: 3.80; 3: 7.59; 4: 11.39; 5: 16.46; 6: 21.52; 21: 177.22.

No traits, no missed needs.

**Control share = Control ÷ Defiance, at most 100%;** without thralls 100%. (manpower.ts:151) Control: 4 (`P.captives.controlPerWp`) × the week's output of all Control buildings. Defiance: of every thrall who isn't on vacation (4154), by their own level, not the one they work at (`P.captives.defiance`: level 1: 1.01, 5: 3.24, 6: 3.92, 10: 7.85, 21: 38.50).

> Test: one torturer, working level 6: 3.50, tier 1: Control 14.00. Four thralls of level 6: 4 × 3.92 = 15.68. Share 89.29%.
> All three buildings with their first two goods, no staff in the fort: 6 × 3.11 = 18.66; × 0.8929 = **16.66:** level 5.
> The torturer goes on a quest: Control 0, share 0, Terror 0, level 1; and the thralls use no goods that week.

### Hunger

**Short = less than a fifth of what they would eat.** (`P.food.fedShare` 0.2; hunger.ts, week.ts `fedShare`) The average cover of the eaten goods in the basket, for Food and for Drink apart; what wears out doesn't count. A good week sets that count back to 0.

**Three weeks in a row, and they leave** (`leaveAt` 3); one merc a week at most (`leavePerWeek` 1): the longest count of either, then the lowest level, then the first by number. The week before, the game warns. Never the avatar (906); thralls never leave.

> Test: five mercs, only vegetables, 0.90 there: 18% each: short. With 1.00: 20%: fed.
> Vegetables cover 30%, fruit 5%: 17.5%: short. *Untick the fruit: 30%: fed.*
> Short in weeks 10, 11, 12: at the end of 12 one of level 3 leaves, their level-4 friend, just as hungry, at the end of 13 if it is still short.

### Wages

**0.27 × work at their own level, in whole gold.** (roster/index.ts:186) Level 1: 0.27: 0. Level 5: 3.00: 0.81: 1. Level 21: 11.00: 2.97: 3; Greedy 3.56: 4; Temperate 2.38: 2. Thralls, captives and the avatar: none (904). Paid also while away or on vacation. Into debt if need be; nobody leaves over it (D-0298).

### Ticks

> Test: vegetables and fruit served. Fruit on Nobody: all off. Untick Ann's vegetables: refused, her last eaten good of Food. Tick fruit for Ann: fruit is Custom now, newcomers don't get it. Now her vegetables can go.
> Bob joins: vegetables yes, fruit no.
> The last switched-on item goes off (Fort `Switch`): the first good is given all the same (week.ts `hasAccess`).

## 11. Changed from v5

| v5 | v6 |
|---|---|
| Morale, needs, hunger, moods, own comforts as fields of the unit | tables here |
| The need's building known by its name | the ability *serves this need* |
| The AI chose the own comforts when somebody was hired | dealt from the pool, one a tier *(Claude's: v5's way without the AI)* |
| Unbought portions, "servings", spending levels | switched off in v5; don't copy |
| Difficulty, thrift and events multiplied one after another | thrift and events add as shares, difficulty comes after |
| Moods for the good or bad "week at work" (1461) | only if v6 has that small story (Events, Records) |
| Morale previewed by an own function (`nextMorale`) | the forecast; it reaches the lessons through `ForeseeSpirits` (1088) |

## 12. Doesn't fit yet

**"High spirits" has no measure.** 6 events ask for it, and no source says from which Morale on. *Smallest mend:* a number in `NeedNumbers`, set with the texts of those events ([Events.md](Events.md) part 12).

## 13. Questions for the designer

None.
