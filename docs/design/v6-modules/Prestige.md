# Prestige

*On paper, before any code (E-0752). What a page holds: [README.md](README.md). Where a line and [v6-rules.md](../v6-rules.md) disagree, the rules win. "v5 `x`" means a file in `v5/src/engine`; "`P.x`" a key in its `params.ts`. A bare number is a point of D-1103.*

Uses: Core, Calendar, Stock, Asks, Units, Fort, Work, Needs, Items, Finds, Quests, Factions, Epithets.

## 1. In one sentence

How famous the company is, counted anew every week from the work in its Prestige buildings: it carries the production upgrades, opens the reward ladder, raises the manpower limit and sets the level of the world.

## 2. Owns

| Part or table | Fields | Why it is kept |
|---|---|---|
| `Renown` (part) | held when everybody is at home; short this week or not, and the share that is left; grace weeks left, whether one is running | they come from the week's work, which is over; the rest of the week reads them |
| `Rungs` (by number) | the week it was paid; whether its reward waits for its tier's event | a rung is paid once |
| `BestTier` (part) | the highest tier ever reached | each tier's event comes once |
| `Collected` (by collection and thing) | the week it was first met | nobody else keeps what was beaten, met or gained in the past; one row each, never removed |

**Not here:** the Prestige held is the amount `Prestige` in Stock; what is in use is set aside there by the upgrade that uses it. Free = held − in use, and may be below 0. The Journal's collections across games are the profile's (Records).

## 3. Commands

**None.** Prestige is spent by buying an upgrade and comes back by undoing it: both are Fort's commands, their cost Stock's. Refused there with "not enough free Prestige" when the cost is above 0 and above what is free. (2533, 3738)

## 4. Calls

| Call | Does | Who asks |
|---|---|---|
| `GiveTierReward(tier)` | pays the rung that waited for its event | Events |
| `Recount()` | rule 1, 2 and the shortfall, in one step | Week; NewGame; own ear for `BuildingBuilt` and `TierRaised` of a Prestige building or the Gate, as the ladder must move at once *(v5 does the same)*. **Only the week's own call touches the grace pool,** once a week (612; v5 `recountPrestige`, `week`) |

Effect: none. **Conditions:** `TierAtLeast` (the tier reached now; Events' "famous"), `OwnBonusAtLeast` (a building's own bonus, for goals).

## 5. Facts

| Tells | With |
|---|---|
| `PrestigeCounted` | held, in use, before, from what |
| `RungReached` | rung, reward, manpower |
| `TierReached` | tier, the first time only |
| `TierLost`, `TierRegained` | tier; small news |
| `PrestigeShort` | by how much, the share left, or the grace week spent and those left |
| `ManpowerLimitMoved` | from, to |
| `CollectionGrew` | which, what: "a new kind of enemy beaten" |

**Hears from below,** for `Collected`:

| Fact | From | Collection |
|---|---|---|
| `FightEnded`, won: each foe beaten | Quests | its kind with its archetype |
| `QuestWon` | Quests | the place |
| `CurioMet` | Quests | the curio |
| `GoodFirstMade` | Work | the good |
| `BlueprintCame` | Factions | the blueprint |
| `UnitJoined`, `StandingChanged`, `TraitChanged` of a merc or thrall | Units | the trait |
| `ItemGained` | Items | the item with its star |
| `EpithetEarned` | Epithets | the epithet |

## 6. Numbers others may raise

| `Stat` | Basis | Limits | Who raises it today |
|---|---|---|---|
| `PrestigeMade` (whom: a building) | 10 for each WP of work there | none | only the building's Effectiveness, as in every room |

**What Prestige raises in others:**

| Whose `Stat` | By how much | While |
|---|---|---|
| Work's `Effectiveness` of the building | rule 12, one bonus for each of the ten buildings | the building stands |
| Work's `Manpower`, basis 5 | the manpower of the rungs that count, rule 6 | always |
| Needs' `Morale` of a merc, `Terror` of a thrall, above 0 | times held / in use | short, no grace |
| Quests' `WorldLevel`, basis 1 | the tier − 1 | always |

## 7. Worked out

| Value | Of |
|---|---|
| `Held`, `InUse`, `Free` | Stock |
| `NextHeld` | held after the next End week as the jobs stand, each source and its reasons |
| `Tier`, `TierName`, `ToNextTier`, `ToNextRung` | the rungs reached now |
| `RungsCounting` | rule 6 |
| `ManpowerLimit` with its reasons | 5, difficulty, rungs |
| `BonusOf(building)` | rule 12: share, how many of how many, what is still missing |
| `Ladder(from, to)` | rungs with Prestige, manpower, reward, paid or not |
| `GraceBack` | weeks until one comes back |

## 8. In the week

| Step | What | After | Dice |
|---|---|---|---|
| `Recount` | the grace pool may get a week; sources; held; rungs; short or not | the week's work and the captives' End week; before needs, Morale and wages | no. A home step, so the forecast shows it |

**The order inside:** sources → held → held at home → rungs paid → grace → shortfall. So this week's gain is paid for before anybody loses Morale. (v5 `recountPrestige`)

Rewards are not opened here, so nothing is thrown: a chest, a recruit, a relic goes to Fortune unopened (2356). What needs a throw of its own (a random skill for an item, who is behind a cover) is an `Unseen` part, thrown from the rung's number: the forecast says that a reward comes and never which skill or whom.

## 9. Content

| Table | Fields | Where today |
|---|---|---|
| Rungs, 105 rows | Prestige, manpower, the reward (an effect: `AddCovered`, `GiveItem`) | `P.prestige.ladder`: `.rungs` for the numbers; `.rewards`, `.prizes`, `.boxes`, `.prizeBoxes` for the rewards, put together by v5 `base/ladder.ts` |
| Tiers, 21 rows | name, first rung | `P.prestige.standings`; names of 22 to 30 in `.lockedTiers` |
| Collections, 10 rows | building, what is counted, how many make it full | the rules' list; section 10, rule 12 |
| Gate | Prestige by tier | `P.prestige.gate`; as an ability in the Gate's row |
| Upgrade costs by tier | 3 / 10 / 26 / 49 | `P.prestige.purchase`; as a cost in the rows of Fort |

*(Claude's)* **The ladder is written out as one flat table in the content,** a row a rung with its finished reward. v5 plans it at the start from five lists; v6 has no such code. The table below is that plan, worked out by hand.

| Tier | Name | First rung | Prestige | Manpower limit there | What its event gives |
|---|---|---|---|---|---|
| 1 | Unknown | none | 0 | 5 | |
| 2 | Obscure | 1 | 22 | 5 | 1★ healing potion |
| 3 | Noticed | 3 | 28 | 6 | **5★ recruit** |
| 4 | Mentioned | 5 | 34 | 7 | 3★ relic |
| 5 | Familiar | 9 | 50 | 9 | 3★ recruit |
| 6 | Recognized | 14 | 76 | 10 | 3½★ relic |
| 7 | Well-Known | 18 | 101 | 12 | 4★ relic, *Raise a skill* 2★ |
| 8 | Reputable | 24 | 148 | 14 | 4★ captive |
| 9 | Respected | 29 | 201 | 15 | 4★ relic |
| 10 | Popular | 34 | 266 | 17 | 4★ captive |
| 11 | Admired | 40 | 369 | 19 | 4★ relic |
| 12 | Prominent | 46 | 512 | 21 | 4★ relic |
| 13 | Renowned | 52 | 690 | 23 | 4★ captive |
| 14 | Famous | 58 | 907 | 25 | 4★ relic |
| 15 | Celebrated | 64 | 1,180 | 27 | 4★ captive |
| 16 | Acclaimed | 70 | 1,524 | 29 | 4★ relic |
| 17 | Illustrious | 76 | 1,968 | 31 | 4★ relic |
| 18 | World-Famous | 82 | 2,523 | 33 | 4★ captive |
| 19 | Fabled | 88 | 3,195 | 35 | 4★ relic |
| 20 | Legendary | 94 | 3,987 | 37 | 4★ relic |
| 21 | Legends Tier 1 | 100 | 4,895 | 39 | 4★ relic |

From tier 9 on they also give rare items, exactly v5's (`rung(k).extra`, ladder.ts): 9 Raise main skill 2½★; 10 Raise any 2½★; 11 Raise main 3★; 12 Raise any 3★, trade; 13 Raise main 3½★, reroll; 14 Raise any 3½★, trade; 15 Raise main 4★, reroll; 16 Raise any 4★, Annul; 17 Raise main 4½★, add a craft skill 1★; 18 Raise any 4½★, add a martial skill 1★; 19 Raise main 5★, add a craft skill 3★, trade; 20 Raise any 5★, add a martial skill 3★, reroll, Annul; 21 none (*Raise a skill*, *Trade attributes*, *Reroll attack*, *Annul*, *Add a skill*). Rungs are counted from 1. **Box rungs stand between these:** a chest at 11, 83, 417, 1,680 and 5,292 Prestige, 1★ to 5★, worth 9, 68, 307, 738 and 2,853 gold; no manpower, and they are not counted in the numbers above.

**Which chapter of the Journal each building opens** (FT-149; 2973 to 2995, 3224). The chapter is kept across games by the Profile; the bonus beside it starts at nothing in each game.

| Building | Chapter |
|---|---|
| Guild Hall | Buildings |
| Colosseum | Enemies |
| Tournament Grounds | Places |
| Museum | Curios and relics |
| Library | Events |
| Garden | Goods |
| Salon | People |
| Armory | Traits |
| Port | Items |
| Zoo | The map |

## 10. Rules and tests

Every worked example is worked out by hand from v5's code and numbers.

**Held**

1. **Held is counted anew every week and never saved up:** what the Gate gives, and what the ten Prestige buildings made this week; the sum rounded down. (D-0292, 1826) **A building: 10 for each WP of the work done there.** Nobody at work, nothing. (D-0665, D-0666; `buildingPerW`) **The Gate: 10 / 20 / 30 / 40 by its tier.** (2738) Owning buildings, upgrades or relics gives none. (D-0363, D-0606, 1260) *Test:* one Librarian with Lore 3 does 1 + 0.5 × 2 = 2.00 WP, with no Effectiveness: 20 + the Gate's 10 = 30.
2. **"Held at home" is the same with everybody at their job** (Work's `OutputAtHome`)**;** the higher of the two counts for the rungs reached, so for the ladder's manpower, the tier and raids: a week on a quest costs none of them. (609, D-1076) *Test:* held 46 with all at home; that Librarian on the quest: held 26, at home 46.

**In use**

3. **Only production uses Prestige:** the upgrades of gatherers and workshops, 3 / 10 / 26 / 49 by tier, and their gold levels from the sixth on, 20, then 40, then 60. Never a building, never a Job's place. (1635, 2793, 2533, 3061)
4. **Undoing gives it back;** gold and goods not, and buying again is free. Not for tiers, goods, battle items or gold levels. (2533, 3738) *Test:* held 50, two tier 2 upgrades: 20 in use, 30 free. One undone: 40 free.

**The ladder**

5. **When held reaches a rung for the first time, its reward is paid, once.** Losing Prestige takes no reward back. Several at once: all, in order. (D-0367) *Test:* held 0 → 30: rungs 22, 25 and 28 and the box at 11. Limit 6, tier 3. Down to 20 and up to 30 again: nothing.
6. **The manpower limit is 5, and the manpower of every rung that is paid and still reached by "held at home"** (or, in a grace week, of every rung paid); 40 with all 105. Easy +2, Normal +1, Hard 0. (D-0813, D-1076, 609, 612; `P.prestige.manpower`, `P.difficulty`) A thrall counts half. Over it nobody leaves; the last ones have nothing to do. (1031; Work) *Test:* 46 held: 8 rungs, with 3 manpower: 8. Falls to 40, no grace: 6 rungs, 2 manpower: 7.
7. **Past the last rung its step repeats.** (D-0815) *Claude's: v6 writes no rule for it until tiers 22 to 30 exist.*
8. **The tier is that of the highest rung reached now,** by rule 2's count. It sets the level of the world: tier 7 means level 7 quests, requests and raids. It falls when Prestige falls. (1603)
9. **A new highest tier has its event, and the rewards of its first rung come with it,** not before. Two tiers at once: two events, one a week. The other rungs pay at once. (1604, 1630, 3435) *Test:* 0 → 30 in week 3: tiers 2 and 3. Paid now: the box and the rung of 25. The 1★ potion comes with the first event, the 5★ recruit with the second, a week later at the earliest.
10. **A captive as a reward is a recruit while no Prison stands.** (D-0428)

**Short**

11. **In use above held: every merc's Morale and every thrall's Terror above 0 shrink to the share that is covered.** Nothing stops working. (1291) **A rung paid but no longer reached takes its manpower.** (609)
    **Three weeks of grace:** a week that is short in either way spends one, and then nothing is lost that week. The pool starts full; one comes back in every week whose number can be divided by 12, before that week's need, never above 3. (612; `P.prestige.grace`) *Test:* 80 held, 100 in use, no grace: Morale 50 → 40, Terror 30 → 24, Terror −10 stays. With 3 weeks: nothing, 2 left. In week 24 with 0 left and short: one comes, is spent, nothing is lost.

**The ten buildings' own bonuses**

12. **Each is up to +30% Effectiveness for its own building:** 30% × counted / full, at most 30%. Each game starts at 0. (1189, 2979; `bonusEff`)

| Building | Counts | Full at | Source | Test |
|---|---|---|---|---|
| Guild Hall | different epithets earned | 10 | 2988 | 4: 12% |
| Colosseum | kinds of enemy beaten: enemy with its archetype | 576 (36 × 16) | 2973, FT-149 | 100: 5.21% |
| Tournament Grounds | places where a quest was won | 360 | 2973 | 36: 3% |
| Museum | curios met; one that holds a recruit or a captive once, whichever sex it shows (3965; *Claude's*) | 4,680 | 2977 | 468: 3% |
| Garden | kinds of goods ever made | 121 | 2979 | 60: 14.88% |
| Salon | blueprints received | 18 | 2994 | 9: 15% |
| Armory | traits met on own mercs and thralls; stays when they leave; no wounds; a body type is no trait (3938) | about 127 | 2994 | 42: 9.92% |
| Port | items gained, each star by itself; no battle items, tickets, goods, relics; an item for one skill counts once for all skills | 105 | 2995 | 35: 10% |
| Library | Prestige in use | 6,369, the ladder's last rung | 2979, 1189 | 637: 3% |
| Zoo | the higher of the mercs' average Morale and the thralls' average Terror, each against its highest need | Morale 172; Terror 139 × its scale | 2994, 1189 | Morale 86: 15% |

"Full at" is counted from the content where it is "all of them", never written as a number *(Claude's)*; only the Guild Hall's 10 and the Library's and Zoo's are numbers of their own.

13. **The Library reads what is in use now; the Zoo the Morale and Terror of last week's end.** Both are kept values, so Prestige never hangs on itself *(Claude's)*. *Test:* 100 in use, 50 more bought today: this week's work in the Library counts 150: 0.71%.

## 11. Changed from v5

- **A new count for every building's bonus** but the Library's and the Zoo's.
- No order of entries by age, no dimming, no "Disable": only Morale and Terror shrink. Then nothing is "lifted" before the work either.
- No decorations on the ladder (3736).
- Chests, recruits and relics wait in Fortune instead of opening.
- Not only the first Prestige building may stand first; none waits (3845).
- The ladder's plan isn't worked out by code.

## 12. Doesn't fit yet

Nothing. The level of the world, the manpower limit, Morale and Terror are `Stat`s of modules below, which Prestige raises (part 6); Finds is told the level with each call.

## 13. Questions for the designer

None. *(A week of grace comes back every 12 weeks: the designer's own number, 612. It was never tied to the year.)*
