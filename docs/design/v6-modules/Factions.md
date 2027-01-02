# Factions

*Built (6.2): `v6/packages/simulation/Factions`; what an envoy says in `v6/packages/content/Content/Factions`. What a page holds: [README.md](README.md). Where a line and [v6-rules.md](../v6-rules.md) disagree, the rules win. "v5 `x`" means a file in `v5/src/engine`; "`P.x`" a key in its `params.ts`. A bare number is a point of D-1103. Amounts are written in plain units here and stored in hundredths.*

Uses: Core, Calendar, Stock, Units, Fort, Work, Items, Captives, Fight, Finds, Quests.

## 1. In one sentence

Nine peoples around the fort like us or don't: their favour brings quests, requests, gifts, units and blueprints, their wars bring work, and the map says where they and the fort lie.

## 2. Owns

| Part or table | Fields | Why it is kept |
|---|---|---|
| `home` (part) | the place the fort stands at, or none yet | chosen once by the player. Land, country and bonus follow from it |
| `factions` (by faction) | a `Bond`: the most favour ever told of; whether it brought work and we were in its debt when last looked at; whether it may raid us; its two lanes; its first times; its blueprints with the week each came | first times and "again" can't be worked out from today's favour; lanes fill over many weeks |
| its lanes (gifts, people) | begun or not; the reward in work: step, kind, needed, filled, star; the saved rewards, each the same | |
| its first times | which; the reward that waits for its event, or none; told or not | the reward must wait (3435) and must not be lost |
| `between-factions` (by id) | the two factions, kind, not before which week, length in weeks, state (brewing, due, running, ending), first week, winner | a war lasts for weeks |
| `envoys` (by faction) | who was sent in the place of the first envoy, and how many so far | `DismissEnvoy` |
| `quests-of-factions` (by quest) | faction, the relation it comes from, favour to pay by faction. *The answer stands on the quest itself (Claude's)* | settled when the card is dealt, paid when it is won |
| `factions-next-board` (part) | whether the Embassy's first quest was dealt; from whom one comes for sure; who brings all; which of the coming cards are whose | once a game (1410, 1657); set by events, used and emptied when the board is dealt |

**Not here:** the favour itself. It is an amount in Stock, one for each faction (`favour/orc-horde`), and may go below 0; a point is worth 5 gold. How many tiles make it is Work's.

## 3. Commands

**None of its own.** The player acts on factions through others:

| The player does | Whose command |
|---|---|
| sets an Embassy tile to a faction, how far to make it, who works there | Work (favour is what the tile makes) |
| takes a faction's quest, fills its request | Quests, Trade |
| buys a T5 upgrade | Fort (`BuyUpgrade`). Factions forbids it: "The blueprint is missing" |
| ticks a people on the Inn's or the Captive Market's notice | Finds (`SetWish`). Factions forbids it: "Their blueprint is missing" |

Picking the fort's place belongs to NewGame; it asks `CantSettle` (in a city, at sea) and calls `SettleAt`.

## 4. Calls

| Call | Does | Who asks |
|---|---|---|
| `SettleAt(place)` | sets the home. Once | NewGame |
| `AddFavour(faction, amount, why)` | adds or takes favour. Does nothing before the Embassy stands | Events, Trade, own steps |
| `RollRequest(dice, places, can)` → a deal or none | "does a faction bring this?": rules 14, 15. `can`: what such a request could be | Trade; quests roll in `WishQuests` |
| `OpeningDeals(dice, can)` | the works a conflict brings for sure in its first week | Trade; `WishQuests` |
| `WithPay(deal, gold, part)` → the deal | what it pays in favour (rule 20). Trade keeps it with its request; a quest's is kept here once it is dealt, since only then it has a worth *(Claude's)* | Trade |
| `PayFavour(deal, why)` | pays it | Trade; own ear for a won quest |
| `WorkAsQuest(relation)` | a conflict's first work comes as a quest, at once (rule 16) | Trade, when it hears `RelationBegan` and can't bring the work itself |
| `GiveFirst(faction, what, gender)` | hands out the reward that waits, or says that they may raid us, or makes sure of their quest. The event's man or woman is who comes | Events |
| `BeginRelation(id)`, `EndRelation(id)` | the war starts; is over, and its row goes | Events |
| `AllQuestsFrom(faction)` | every new card of the next board comes from them (rule 17a) | Events |
| `FactionOf(country)` | whose country it is | Events |
| `MayCollect(faction)`, `WishOfCollectors(faction)` | a debt that brings collectors, once they may raid us; who they are, as a wish for their quest | Events |
| `LootOf(faction, isDeal)`, `LeansOf`, `TasteOf` | what they like to give, and who comes from them: for Finds' `Pull` | own gifts, Trade |
| `EnvoyWords.GreetingsOf(faction)` | the lines its envoy may greet us with today (rule 21a) | the screen |

**Effects** for the shared language: `AddFavour`, `GiveFirst`, `AllQuestsFrom`. Which war begins no row can know, so Events calls that itself.

**Conditions:** `LandIs` (the fort's land kind), `CountryIs` (whose country it stands in), `LikesUs` (a faction and a step: below 0 just that step, else that one and all above), `SomebodyLikesUs` (any faction, so much or more), `FactionsAreAtOdds` (a conflict runs), `InRelation` (a faction, which kind), `ToldOfRelation` (what was told is of a war or pact of this kind with all of these in it), `SendsFirstEnvoy` (the faction of the people that most mercs are of).

## 5. Facts

| Tells | With |
|---|---|
| `StepReached` | faction, step, only a new highest one |
| `FirstReady` | faction, what: its quest, one of the blueprints, a recruit or a gift of this step, they may raid |
| `SideTaken` | we won a quest for one side of a conflict: which side, which conflict. For a goal |
| `GiftCame`, `UnitCame`, `BlueprintCame` | faction, what, and whether an event brought it |
| `WorkStopped` | favour fell under 10 |
| `WorkAgain` | it is back over 10; the first time it is `FirstReady` instead |
| `InDebtAgain`, `DebtSettled` | favour fell to −10 or below again, is above it again |
| `RelationBrews`, `RelationDue`, `RelationOver`, `RelationBegan` | the relation |

**Hears from below:** `BoardDealt` (keeps the deal of each card that came from a wish), `QuestGone` (won: pays the deal, and the extra favour of a faction's region, rule 28; in any case the row goes). Everything else happens in its steps. *How favour moved stands in the week's book with every other amount, and "back at 10" is no news (rule 27), so neither is a fact (Claude's).*

## 6. Numbers others may raise

None. What a relation brings comes beside the odds of rule 14, and nobody raises those.

The favour an Embassy tile makes is Work's ordinary output (2 favour a WP), raised by that building's Effectiveness as at any workshop.

**What Factions raises in others:** the land's bonus and malus are two rows on Work's `GoodsMade`, whom = the building (rule 2).

## 7. Worked out

| Value | Of |
|---|---|
| `FactionsAreOpen` | the Embassy stands |
| `FavourOf(f)`, `StepOf(f)`, `NextStepOf(f)`, `FadesOf(favour)` | favour as it is. What it will be after this week is in Work's and Stock's forecast, since favour is an amount like any other |
| `GiftRate(f)`, `WeeksToGift(f)` | rule 9 |
| `HomePlace`, `HomeLand` | from the home and the map; the land's bonus is given by itself |
| `OddsOf` | rule 14 |
| `Relations`, `RunningOf(f)`, `TieTo(unit, faction)` | own people, in conflict with, or none |
| `OriginOf(unit)` | the faction a unit comes from: that of its people, or none in 20% of cases (`P.factions.factionless`). Thrown from the unit's id, so never kept |
| `WeatherAtHome` | the weather round the fort this week: rule 3a; none: clear |
| `FirstsWaiting` | what waits for its event |

## 8. In the week

| Step | What | After | Dice |
|---|---|---|---|
| `FavourFades` | rule 6, for each faction | the week's work, contracts paid | no; also in the forecast |
| `LanesFill` | rules 7 to 12 | `FavourFades` | yes, when a reward is started or given |
| `RelationsMove` | those whose last week this was are over; the due ones are told; a new one may brew | `LanesFill` | yes |
| `LooksAtThem` | new steps, 10, −10 | all of the above | no |
| `WishQuests` (next week, before Quests deals its board) | asks Quests which cards will be dealt (`CardsToDeal`), rules 14 to 17 for each, or all from one, and hands Quests a wish for it (`Wish`): leaned skills, enemies wanted or not, own loot table, pay × 1.2, the odd rule, all as plain data | Events has opened the week | yes |

## 9. Content

| Table | Fields | Where today |
|---|---|---|
| Factions, 9 rows | people, name, home, leader's title, envoy's title and way of speaking, colours, banner, loot lean, 1 to 3 skills, 2 traits, backgrounds, goods (by their buildings), its T5 building. *Its enemy kind and its country have its key, and its name is the country's, so none of them stands here again (Claude's)* | `factions/factions.json`; the leader's and envoy's titles, home and story in its words; how it speaks and writes only for the AI |
| Envoys' greetings, 9,900 | faction, step (−10 to 1,000: eleven), about 100 lines each | E-0753 `lines.json` |
| Envoys' voices, 18 | faction, man or woman, ten clips: five for favour under 10, five from 10 on; and 24 that open what they say as a quest starts; its voice among the clips (`envoy-bazaar-him`), which `VoiceOf(envoy)` gives: all 18 are recorded | `factions/envoy-voices.json` |
| Envoys, 72 | faction, man or woman, sounds of its figure, how large and where it stands in its box | `factions/envoys.json` |
| The step's woodcut, 9 | one a faction, in its colour | assets `v6/faction-woodcuts/` |
| Steps | favour, what each starts | `P.factions.ladder`, `.value`, `.free` |
| Decay curve | favour, decay | `P.factions.decayCurve` |
| Own loot rows | two rows, below | `P.factions.lootRows` |
| Relation kinds, 6 rows | kind, stance, name, what work it brings, favour shares | v5 `factions/relations.ts`, `P.factionDeals.stance` |
| The map | read from Quests ([Quests.md](Quests.md) part 9), which stands below | |
| Land kinds, 14 rows | which building +10%, which −10%; its weathers by season | `quests/land-kinds.json`, read from Quests |
| Blueprints, 18 rows | faction, people's search or T5 building | from the Factions rows |

| Faction | People | Loot lean | Skills | Traits | Backgrounds | Goods of | T5 building |
|---|---|---|---|---|---|---|---|
| Northern Jarldom | Northerner | recruits | Melee, Leadership, Animal Handling | Tough, Brave | Soldier, Officer, Sailor | Pasture | Training Ground |
| Western Kingdom | Westerner | gold | Negotiation, Tailoring | Gregarious, Honest | Merchant, Noble, Knight | Tailor | Tailor |
| Eastern Empire | Easterner | items | Alchemy, Doctor, Magic | Clever, Calm | Healer, Wizard, Monk | Alchemy Lab, Apothecary, Mage Tower | Alchemy Lab |
| Southern Isles | Southerner | goods | Cooking, Crafting | Diligent, Kind | Farmer, Cook, Craftsman | Kitchen, Workshop | Kitchen |
| Wolfkin Tribes | Wolfkin | none | Survival, Athletics | Nimble, Patient | **Outlaw**, Freed Thrall, Witch | Hunter's Lodge, Work Yard | Hunter's Lodge |
| Catfolk Bazaar | Catfolk | chests | Roguery, Artistry | Deceitful, Handsome | Thief, Entertainer, Assassin | Brewery, Atelier | Salon |
| Elven Woods | Elf | Skill XP items | Nature, Lore, Ranged | Sharp-eyed, Quiet | Scholar, Shaman, Hunter | Farm, Scriptorium | Library |
| Dragon Throne | Dragonkin | relics | Smithing, Spirit | Proud, Greedy | Smith, Priest, Apprentice | Smithy, Shrine | Smithy |
| Orc Horde | Orc | captives | Intimidation, Mining | Scarred, Wrathful | **Outlaw**, Mercenary, Laborer | Mine | Mine |

*Outlaw* stands where v5 has Bandit and Thug (3361, 3372). "No faction" is what everybody else is; it is not a row.

## 10. Rules and tests

Every worked example is worked out by hand from v5's code and numbers.

**The map**

1. **The fort can't stand in a city, nor at sea.** 12 of the 44 lands are cities, 12 places have no land. (3180; world-map.md) *Test:* A place of a city land is refused; on "The robbers' woods" (`id` 0, land `spider-woods`) it is taken, and `Country` is the Elven Woods.
2. **The land gives one building +10% and one −10% on the goods it makes; Plains neither.** (`P.worldMap.bonus`, `.penalty`; Wasteland 3181) *Test:* on a Wasteland the Mine's 20.00 stone are 22.00, the Farm's 20.00 grain 18.00.
3. **How far a place is never matters.** (v5 `world/map.ts`) The map is only to look at (3224).
3a. **The weather round the fort is dealt once a week from the list of the fort's land for the season,** clear in half of the weeks ([land-and-sky.md](../land-and-sky.md) "The weather is dealt once a week"). Looks and sound only: no rule reads it, and it has nothing to do with the weather of a quest. *(Claude's)* Thrown from the game's seed and the week's number, so it is kept nowhere and is the same after loading; it stands here because the home and its land do. Snow and blizzard only in winter, and only in lands that have snow. *Test:* the same week asked twice, saved and loaded in between: the same weather.

**Favour**

4. **Factions open when the Embassy stands.** Before that no favour moves, nothing is rolled, no faction is an enemy's or a quest's. (349, D-0799, 1579) *Test:* `AddFavour(+10)` without an Embassy: still 0, no fact.
5. **A point of favour is worth half a WP.** An Embassy tile makes 2 favour a WP. At most half of the factions' number work there: 4. (377, 352; `P.factions.favourWp`, `.workerShare`) *Test:* 3.00 WP on Elven tiles: +6.00.
6. **Above 20, favour decays every week, by a curve; at 20 or less it doesn't, and decay never takes it below 20.** Straight lines between 20 → 1, 40 → 1 (just under it), 40 → 19, 160 → 39, 640 → 81, 1,000 → 100, and 100 above that. (1239, 1248, 1252; `decayCurve`) *Test:* favour 100: 19 + 60/120 × 20 = 29, so 71 is left. Favour 20.40: 0.40 is lost, not 1. Favour −6: stays −6.
7. **A debt never mends by itself.** Only favour made or won brings it back. (380)

**What favour brings** (`P.factions`)

**The names of the steps** (accepted, 3869; from 40 on each faction has its own):

| Favour | −10 | below 0 | 0 | 10 | 20 |
|---|---|---|---|---|---|
| Every faction | Hostile | Cold | Neutral | Acknowledged | Trusted |

| | 40 | 80 | 160 | 320 | 640 | 1,000 |
|---|---|---|---|---|---|---|
| Northern Jarldom | Hall Guest | Shipmate | Shieldmate | Housecarl | Thane | Jarl's Kin |
| Western Kingdom | Guest of the Court | Friend of the Crown | Ally of the Crown | Defender of the Realm | Pillar of the Realm | King's Right Hand |
| Eastern Empire | Invited Guest | Bronze Seal | Silver Seal | Gold Seal | Jade Seal | Imperial Seal |
| Southern Isles | Deckhand | Crewmate | Boatswain | First Mate | Captain | Admiral |
| Wolfkin Tribes | Camp Guest | Fellow Hunter | Packmate | Lead Hunter | Pack Elder | Chieftain's Pack |
| Catfolk Bazaar | Regular | Good Customer | Insider | Partner | Silent Partner | Keyholder |
| Elven Woods | Seed | Sprout | Sapling | Young Oak | Great Oak | Heartwood |
| Dragon Throne | Useful | Reliable | Valuable | Rare | Precious | Priceless |
| Orc Horde | Tough One | Bruiser | Raider | Skull-Taker | Big Boss | Warchief's Fist |

The 90 events' words: "hates us" Hostile, "cold" Cold, "friendly" from 10, "trusts us" from 20, "honours us" from 160; each holds from its step upward.

| Step | Starts |
|---|---|
| 10 | their quests and requests |
| 20 / 80 / 320 / 1,000 | the unit lane: every 12 weeks somebody of their people, or a blueprint |
| 40 / 160 / 640 | the gift lane: loot, at medium / hard / nightmare odds and Lv 11 / 16 / 21 |

8. **Two lanes run side by side; a higher step replaces the lower one in its lane.** A reward in work is finished first when favour climbs. When favour falls below its step it is saved, and goes on when favour is back; the highest saved one first. What is left over goes into the next. (375, 382; v5 `factions/index.ts` `advance`) *Test:* at 85 favour a unit is 5 of 12 weeks done for step 80; favour falls to 60: it is saved, and a step-20 reward begins; back at 80: the saved one goes on at 6.
9. **The gift lane fills by what the decay is worth, less the unit lane's share.** A week: decay × 0.5 WP − share, never below 0; the share is 0.385 / 0.9 / 1.87 / 3.85 by unit step. The favour is read after this week's decay. (1239) *Test:* favour 71.50: decay 19 + 31.5/120 × 20 = 24.25, worth 12.125 WP, less 0.385 = 11.74 WP this week.
10. **A gift is 8 weeks of its step's WP, 10% more or less by dice:** 9.18 / 18.61 / 38.5 WP a week. Its loot is worth 10 gold a WP. (382, 384; `value`, `valueWeeks`, `P.loot.variance`) *Test:* step 40: 9.18 × 8 = 73.44 WP on average, 734 gold of loot. At 11.74 a week and a first gift half full (rule 12) it comes in the 4th week.
11. **What the unit lane brings is settled when it is started, and hidden.** While the people's search blueprint is missing: 90% that. Else at step 1,000, while the T5 blueprint is missing: 90% that. Else a unit. Its star is the best of n throws of the Inn's table, at least 2★; n = the step's favour × 0.5 × 1.2 = 12 / 48 / 192 / 600. (399, 1572 to 1577) A blueprint that waits for its event counts as sent.
    **Recruit or captive is settled when it is given:** 2 to 1; 5 to 1 for a recruit lean, 2 to 5 for a captive lean; always a recruit while no Prison stands. It is of their people for sure, leans to their traits and backgrounds; both start at Lv 1 as from anywhere (Finds, rule 16; *a captive's Lv 6 to 21 of v5 went with it, Claude's*). (428, 429; v5 `unitKind`, `deliverReward`)
12. **The first reward of each lane starts half full.** (1299; `headStart`) *Test:* the first unit comes after 6 weeks at 20 or more, the next after 12.
13. **A blueprint is for good.** A people's: the Inn's and the Captive Market's notices can ask for that people. A building's: its T5 upgrade may be bought at tier 4. (1306, 368, 981) Nine buildings are taught; no other building's highest upgrade can be bought by anybody yet, as in v5.

**Quests and requests from factions**

14. **Each quest card, and each request, first rolls whether a faction brings it.** A faction weighs 0 below 10 favour, 1 from 10, and 1 more at 40, 160 and 640. The chance is 1/4 for a card and 1/9 for a request, times the sum of the weights over 4, at most 1. Which faction: by weight. (402, 405, 408, 1556; `P.factionDeals`) *Test:* one faction at 12: 1/4 × 1/4 = 6.25% a card. Three at 12, 45 and 200: weights 1 + 2 + 3 = 6, so the full 25%, and the last one is asked half of the time. One throw decides over this and rule 15, so a war never makes the ordinary ones rarer.
15. **A running relation adds its own work:** half a deal a week, spread over the places of its kind, from one of its two sides at random. A conflict's sides bring work whatever our favour, an alliance's only from 10. (388 to 391, 1344) *Test:* a War and 4 cards: each card has 12.5% more.

| | Conflict | Alliance | Brings |
|---|---|---|---|
| Military | War | Military alliance | quests |
| Trade | Trade war | Trade alliance | requests for goods, for a relic |
| Intelligence | Cold war | Spy alliance | loans, captives bought |

16. **In a conflict's first week one of its works comes for sure.** If the Contracts Office can't bring it (not built, or not that kind), Trade says so by `WorkAsQuest`, in the same step in which it hears that the conflict began (38), and it comes as one more quest card of the week's first difficulty (Quests' `AddCard`), at the level of the week's quests (`WorldLevel`). (1333, 1444)
17. **The first board with an Embassy has a faction's quest for sure;** from one that brings work, else from the one that likes us most. **So has the week of a faction's `quests` event.** (1410, 1657) One card can be both.
17a. **"All quests come from one faction"** (an event, 3989): every ordinary card dealt this week is a deal with them, whatever our favour, instead of rule 14; rules 18 to 21 hold for each. Cards that stand from before, threats, and requests stay as they are *(Claude's)*. *Test:* four cards to deal, a nightmare from last week stands: all four are the Elves', the nightmare is nobody's.
18. **A faction's quest leans to its people:** the skills its checks ask for weigh 5 times as much, its loot comes from its own table. **Fought against:** in a War the other side's people; else never its own. (402, 429, D-1219; v5 `quest/board.ts:432`)
19. **30% of faction quests are odd:** the whole squad does 0.6 of its damage, and whoever has the answer much more: 3.75 times for a skill (it was 5; brought down as the rule asks, 3334, [balancer-todo.md](../../balancer-todo.md)), 4 times for a people. The answer is one of the 17 skills that don't fight, or the faction's own people; its favourites weigh 5. Pays 20% more; each check asks for that skill with 75%. (402, 1117, 1122, 1521, 1588) *Test:* a merc without a fighting skill who has the right skill: 0.6 × 3.75 × ⅔ = 1.5 times.
20. **A won faction quest pays favour on top:** 10% of its worth in gold, 30% if odd; a request 10% of its bonus. A point is 5 gold. Rounded to a tenth. In a conflict 1.5 times that, and the same 1.0 times off the other side; in an alliance half of it to each of the two. (402, 489) *Test:* a quest worth 400 gold: 40 gold = 8.0 favour. Odd: 24.0. In a War: +12.0 and −8.0. **A lost one pays nothing and costs nothing.** (v5 `quest/run.ts:353`)
21. **Each faction has one envoy for the whole game** (4492): one of its eight (72 in all), settled with the game and the same in the Embassy and at its quests. `DismissEnvoy` changes them for another of the eight, by chance, for 1 favour; it is refused while there is less than 1. Nothing else comes of it. Only who came after the first is written down (`envoys`). They speak when the quest starts and one merc answers (3712): Quests. Their words never say whether they are a man or a woman.
21a. **On its page the envoy greets us** (3865, 3869, 3881): one of about 100 lines for this faction and the step our favour stands on now, going down as well as up. It is a greeting and nothing else: no fact, no ruler's word. Which line, and which of the two envoys, is the screen's own choice each time the page is opened; it is no dice of the game and stands nowhere *(Claude's)*. Their voice says one of five clips below 10 favour, one of five others from 10 on; it doesn't follow the line. *Test:* Orc Horde at 85: "Bruiser", a line of step 80, a clip of the second five. At −3: "Cold", a line of step "below 0", a clip of the first five.

**The faction's loot table:** the general one; its lean's rows weigh 5 times as much, at least 5; two rows of its own, *Raise a skill* (13) and *Skill XP* (20), always for one of its skills; for a deal also a row *Favour* (1). With a gold lean the chance g becomes 5g / (1 + 4g). (397, 399, 429, 2454) *Test:* medium 40% → 2.0 / 2.6 = 76.9%.

**Between factions** (`P.factionDeals.relation`)

22. **While fewer than two brew or run, 1 in 24 a week that a new one brews:** two factions that are in none, a kind and a stance, all at even odds, 8 to 12 weeks long. (387 to 393)
23. **It starts 3 weeks after the next week begins, and not before its event was shown.** (3433, 3435) Its weeks count from then *(Claude's)*. *Test:* rolled at the end of week 20: due in week 24. If two others wait before it, it starts in week 26 and a length of 10 runs to week 35.
24. **A conflict's winner is thrown at the end and changes nothing.** (v5 `relations.ts`) The work goes on until the end's event is shown *(Claude's, so that paper and board agree)*.

**First times** (1657, 3433, 3435)

25. **These wait for their event and come with it:** favour 10 (their quest that week), each of the two blueprints, the first recruit of each unit step, the first gift of each gift step: ten a faction. Everything after the first, and every captive, comes at once and is small news.
26. **Favour at −10 or below: they may raid us.** The first time is an event, and only after it can collectors come *(Claude's reading of 3435)*; later times are small news. Collectors are Events'. (488, 490, 900; `debtLine`)
27. **Told once when it happens, each time:** favour falls under 10 after it was there; reaches −10; is above −10 again. Back at 10 is no news. A step lost and won back is not told. (v5 `standingWeek`)

**A faction's region counts more** (an event, 3989)

28. **While it runs, every quest won in that faction's country brings extra favour with them,** whoever asked for it, on top of rule 20. Quests' `QuestWon` carries the condition the card was dealt under and its amount ([Quests.md](Quests.md) rule 7, [Events.md](Events.md) rule 12). At least one card of the week lies there. A lost quest brings none. *Test:* level 9, 3★: 21 a quest. Won in the Elven Woods for the Elves, worth 400 gold: 8.0 + 21 = 29.0 favour.

## 11. Changed from v5

- v5's own map, its cells and its nine regions made of thirds: gone. The new map's 9 countries take their place.
- Quests have one enemy kind for each place, so "their enemy" now chooses among places, not kinds.
- Brewing, start and end waited for nothing in v5; only first gifts did.
- One envoy a faction, with a name: now one of eight for the whole game, without a name, who also greets us on the faction's page (3865, 4492).
- A stock sentence on every request: gone (2598).
- Chests in gifts wait in Fortune instead of opening (2356).

## 12. Doesn't fit yet

**The 342 stories of the Prestige tiers know the fort's country by a compass ninth** (`NW`, `NO` ...). Each ninth names one faction (NW Wolfkin, NO Jarldom, NE Elves, WE Kingdom, CE Dragons, EA Empire, SW Orcs, SO Isles, SE Bazaar), so the check of the content turns it into the country. Nothing else needs the ninth.

## 13. Questions for the designer

None.
