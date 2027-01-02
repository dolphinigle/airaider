# Prestige

*Built (6.5, 1 January 2027; first on paper, E-0752). What a page holds: [README.md](README.md). Where a line and [v6-rules.md](../v6-rules.md) disagree, the rules win. "v5 `x`" means a file in `v5/src/engine`; "`P.x`" a key in its `params.ts`. A bare number is a point of D-1103.*

Uses: Core, Calendar, Stock, Asks, Units, Fort, Work, Needs, Items, Finds, Quests, Factions, Epithets.

## 1. In one sentence

How famous the company is, counted anew every week from the work in its Prestige buildings: it carries the production upgrades, opens the reward ladder, raises the manpower limit and sets the level of the world.

## 2. Owns

| Part or table | Fields | Why it is kept |
|---|---|---|
| `Renown` (part) | held when everybody is at home; the share of what is in use that is covered; grace weeks used, whether one is running | they come from the week's work, which is over; the rest of the week reads them |
| `Rungs` (by rung) | the week it was paid; whether its reward waits for its tier's event | a rung is paid once. So each tier's event comes once, too: the best tier ever is the highest whose rung is paid |
| `Collections` (by what is counted) | the things, each with the week it was first met | nobody else keeps what was beaten, met or gained in the past. One row a collection: a new thing costs the same however many there are; none is ever removed |

**Not here:** the Prestige held is the amount `Prestige` in Stock; what is in use is set aside there by the upgrade that uses it. Free = held − in use, and may be below 0. The Journal's collections across games are the profile's (Records).

## 3. Commands

**None.** Prestige is spent by buying an upgrade and comes back by undoing it: both are Fort's commands, their cost Stock's. Refused there with "not enough free Prestige" when the cost is above 0 and above what is free. (2533, 3738)

## 4. Calls

| Call | Does | Who asks |
|---|---|---|
| `GiveTierReward(tier)` | pays the rung that waited for its event; `TiersWaiting` lists them | Events, with the news of the new tier |
| `BestTier`, `PrestigeAtHome` | the highest tier ever reached; what would be held with everybody at home | Events: what comes at random, when raiders come |
| the step `Count` | rule 1, 2 and the shortfall, in one step | Week |

**When the Gate is built or raised it is counted at once** (own ear for `BuildingBuilt` and `TierRaised`): its Prestige is there by standing. **But a new company starts at tier 0** (D-1103 point 4410): its Gate's 10 count with its first End week, which brings tier 1. What a Prestige building earns comes with the next week's work, so building one changes nothing yet. **Only the week's own count touches the grace pool,** once a week (612; v5 `recountPrestige`, `week`).

Effect: none of its own; a rung's rewards are Items' `GiveItem` and Finds' `AddCovered`. **Conditions:** `TierAtLeast` (the tier reached now; Events' "famous"), `OwnBonusAtLeast` (the own bonus of any building that stands, for goals).

## 5. Facts

| Tells | With |
|---|---|
| `PrestigeCounted` | held, before, in use, from which building how much |
| `RungReached` | rung; whether its reward waits |
| `TierReached` | tier, the first time only |
| `TierLost`, `TierRegained` | tier; small news |
| `PrestigeShort` | by how much, the share left, whether a week of grace was spent, those left |
| `ManpowerLimitMoved` | from, to |
| `CollectionGrew` | which, what: "bandits/rogue". The Journal hears this one fact for all its chapters |

**Hears from below,** for the collections:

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

None. What a building earns is its output, which its Effectiveness raises as in every room.

**What Prestige raises in others:**

| Whose `Stat` | By how much | While |
|---|---|---|
| Work's `Effectiveness` of the building | rule 12, one bonus for each of the ten buildings | the building stands |
| Work's `Manpower`, basis 5 | the manpower of the rungs that count, rule 6 | always |
| Needs' `Morale` of a merc, `Terror` of a thrall | times held / in use. Below zero nothing that multiplies counts, for any number (Core) | short, no grace |
| Finds' `WorldLevel`, basis 1 | the tier − 1 | always |

## 7. Worked out

| Value | Of |
|---|---|
| `Held`, `InUse`, `Free` | Stock |
| `TierNow`, `Tiers` | the highest rung reached now |
| `Rungs`, `Paid(rung)`, `NextRung` | the ladder, what was paid when, what comes next |
| `OwnBonusOf(building)` | rule 12: share, how many of how many |
| `HowManyOf`, `HowManyThereAre`, `MetIn` | the collections |
| `GraceLeft`, `GraceBackIn` | weeks |

What will be held next week, and from what, is the forecast's `PrestigeCounted` (Week). The manpower limit with its reasons is Work's.

## 8. In the week

| Step | What | After | Dice |
|---|---|---|---|
| `Count` | the grace pool may get a week; sources; held; rungs; short or not | the week's work and the captives' End week; before needs, Morale and wages | no. A home step, so the forecast shows it |

**The order inside:** sources → held → held at home → rungs paid → grace → shortfall. So this week's gain is paid for before anybody loses Morale. (v5 `recountPrestige`)

Rewards are not opened here, so nothing is thrown: a chest, a recruit, a relic goes to Fortune unopened (2356). What needs a throw of its own (a random skill for an item, who is behind a cover) is an `Unseen` part, thrown from the rung's number: the forecast says that a reward comes and never which skill or whom.

## 9. Content

| Table | Fields | Where today |
|---|---|---|
| Rungs, 111 rows: 105, tier 1's, the step at 15 and the four chests between them | Prestige, manpower, the rewards (effects: `AddCovered`, `GiveItem`, `Gain`), **the buildings it opens** (`Opens`); all three are the paper's (`balance.json`) | `P.prestige.ladder`, put together by v5 `base/ladder.ts` (`tools/content/v5/ladder.mts`) |
| Tiers, 21 rows | name, first rung | `P.prestige.standings`; names of 22 to 30 in `.lockedTiers` |
| What a building counts | the ability `EarnsPrestige` in its row; how many are all is counted from the content (rule 12) | the rules' list |
| Gate | Prestige by tier: the ability `GivesPrestige` in its row | `P.prestige.gate` |
| Numbers | Prestige for a WP, the own bonus at its most, 10 epithets, the weeks of grace | `.buildingPerW`, `.bonusEff`, `.grace` |
| Upgrade costs by tier | 4 / 9 / 27 / 48 | `P.prestige.purchase`; as a cost in the rows of Fort |

*(Claude's)* **The ladder is written out as one flat table in the content,** a row a rung with its finished reward. v5 plans it at the start from five lists; v6 has no such code. The table below shows where each tier begins.

| Tier | Name | First rung | Prestige | Manpower limit there | What its event gives |
|---|---|---|---|---|---|
| 0 | (none) | none | 0 | 5 | |
| 1 | Unknown | 0 | 10 | 5 | 2 recruits: a man with the skill of a Prestige building, a woman with a fighting skill (4417, 4420) |
| 2 | Obscure | 1 | 22 | 5 | 10 wood, 10 water, 10 vegetables (4419) |
| 3 | Noticed | 3 | 28 | 6 | 5★ recruit |
| 4 | Mentioned | 5 | 34 | 7 | 3★ relic |
| 5 | Familiar | 9 | 51 | 9 | 3★ recruit |
| 6 | Recognized | 14 | 77 | 10 | 3½★ relic |
| 7 | Well-Known | 18 | 102 | 12 | 3½★ captive |
| 8 | Reputable | 23 | 143 | 13 | 4★ relic, *Raise any skill* 2★ |
| 9 | Respected | 29 | 204 | 15 | 4★ relic, *Raise main skill* 2½★ |
| 10 | Popular | 34 | 271 | 17 | 4★ captive, *Raise any skill* 2½★ |
| 11 | Admired | 40 | 376 | 19 | 4★ relic, *Raise main skill* 3★ |
| 12 | Prominent | 46 | 520 | 21 | 4★ relic, *Trade attributes*, *Raise any skill* 3★ |
| 13 | Renowned | 52 | 700 | 23 | 4★ captive, *New attack*, *Raise main skill* 3½★ |
| 14 | Famous | 58 | 922 | 25 | 4★ relic, *Raise any skill* 3½★, *Trade attributes* |
| 15 | Celebrated | 64 | 1,199 | 27 | 4★ captive, *Raise main skill* 4★, *New attack* |
| 16 | Acclaimed | 70 | 1,546 | 29 | 4★ relic, *Raise any skill* 4★, *Forget a skill* |
| 17 | Illustrious | 76 | 1,990 | 31 | 4★ relic, *Raise main skill* 4½★, *Add a craft skill* 1★ |
| 18 | World-Famous | 82 | 2,545 | 33 | 4★ captive, *Raise any skill* 4½★, *Add a fighting skill* 1★ |
| 19 | Fabled | 88 | 3,213 | 35 | 4★ relic, *Raise main skill* 5★, *Add a craft skill* 3★, *Trade attributes* |
| 20 | Legendary | 94 | 3,999 | 37 | 4★ relic, *Raise any skill* 5★, *Add a fighting skill* 3★, *New attack*, *Forget a skill* |
| 21 | Legends Tier 1 | 100 | 4,899 | 39 | 4★ relic |

Rungs are counted from 1. **Box rungs stand between these:** a chest at 84, 424, 1,703 and 5,292 Prestige, 2★ to 5★, worth 61, 277, 686 and 2,738 gold; no manpower, and they are not counted in the numbers above.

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
2. **"Held at home" is the same with everybody at their job** (Work's `OutputAtHome`)**;** the higher of the two counts for the rungs reached, so for the ladder's manpower, the tier and raids: a week on a quest costs none of them. (609, D-1076) *Test:* held 50 with all at home; that Librarian on the quest: held 30, at home 50.

**In use**

3. **Only production uses Prestige:** the upgrades of gatherers and workshops, 4 / 9 / 27 / 48 by tier, and their gold levels from the fifth on, 20, then 40, then 60. Never a building, never a Job's place. (1635, 2793, 2533, 4109)
4. **Undoing gives it back;** gold and goods not, and buying again is free. Not for tiers, goods, battle items or gold levels. (2533, 3738) *Test:* held 50, two tier 2 upgrades: 18 in use, 32 free. One undone: 41 free.

**The ladder**

**Rungs open buildings** ([prestige-gates.md](../prestige-gates.md), accepted 2 January 2027): what a rung opens can't be built before the rung was paid, and then for good. What the building needs stays needed besides. `RungWasReached(rung)` asks it, `RungReached` tells it; the goals hang on both. A company of tests founds its buildings without asking. **A rung can also open a tier of a building** (`OpensTiers`: the Gate's tiers 2, 3 and 4 at 77, 376 and 1,546; 4702): `RaiseTier` is refused until then, and the upgrade shows what it waits for. **And the Love Interest** (`OpensCourting`, 271; 4711): once reached in any company, the Profile keeps it and later companies have it from the first day. **What a step opens is named, never counted** (4721): up to two buildings of a group by their own names, three and more as the group; what hangs on one of them alone comes with it as a group (the captives' buildings with the Prison).

5. **When held reaches a rung for the first time, its reward is paid, once.** Losing Prestige takes no reward back. Several at once: all, in order. (D-0367) *Test:* held 0 → 30: rungs 10, 15, 22, 25 and 28. Limit 6, tier 3. Down to 20 and up to 30 again: nothing.
6. **The manpower limit is 5, and the manpower of every rung that is paid and still reached by "held at home"** (or, in a grace week, of every rung paid); 40 with all 105. Easy +2, Normal +1, Hard 0. (D-0813, D-1076, 609, 612; `P.prestige.manpower`, `P.difficulty`) A thrall counts half. Over it nobody leaves; the last ones have nothing to do. (1031; Work) *Test:* 50 held: 8 rungs, with 3 manpower: 8. Falls to 40, no grace: 6 rungs, 2 manpower: 7.
7. **Past the last rung its step repeats.** (D-0815) *Claude's: v6 writes no rule for it until tiers 22 to 30 exist.*
8. **The tier is that of the highest rung reached now,** by rule 2's count. It sets the level of the world: tier 7 means level 7 quests, requests and raids. It falls when Prestige falls. (1603)
9. **A new highest tier has its event, and the rewards of its first rung come with it,** not before. Two tiers at once: two events, one a week. The other rungs pay at once. (1604, 1630, 3435) *Test:* 0 → 30 in week 3: tiers 2 and 3. Paid now: the rung of 25, which gives nothing. The goods come with the first event, the 5★ recruit with the second, a week later at the earliest.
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
| Armory | traits met on own mercs and thralls; stays when they leave; no wounds; a body type is no trait (3938) | 48, all traits there are | 2994 | 12: 7.5% |
| Port | items gained, each star by itself; no battle items, tickets, goods, relics; an item for one skill counts once for all skills | 105 | 2995 | 35: 10% |
| Library | Prestige in use | 6,368, the ladder's last rung | 2979, 1189 | 637: 3% |
| Zoo | the higher of the mercs' average Morale and the thralls' average Terror, each against its highest need | what the highest level needs: Morale 173, Terror 177.22 | 2994, 1189 | Morale 86.5: 15% |

"Full at" is counted from the content where it is "all of them", never written as a number *(Claude's)*; the Library's is the ladder's, the Zoo's are Needs'; only the Guild Hall's 10 is a number of its own. **Whoever comes to the fort is beaten there:** a raid's enemies count, its place doesn't *(Claude's)*.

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
