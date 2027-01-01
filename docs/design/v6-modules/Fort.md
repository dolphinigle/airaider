# Fort

Uses: Core, Stock. "(n)" is a point of D-1103, FT a note of [future-todo.md](../../future-todo.md). `P.…` is a key of `v5/src/engine/params.ts`; files without a path are in `v5/src/engine/base/`. *(Claude's)* marks what I settled for the builder. Buildings carry v5's working names here; the names a player reads, one for each tier, are in [place-rooms.md](../place-rooms.md) (2431).

## 1. In one sentence

What the fort is made of: which places are open, which building stands where, its tier and upgrades, how many production tiles it has, and its decorations.

It does not know people, weeks or recipes. Who works there and what is made is Work's; what an upgrade is worth to a system is a bonus or an ability in its row.

## 2. Owns

| Table | Fields | Why kept |
|---|---|---|
| **`Place`**, by its `Spot`: column and floor | the building on it, or none | a row = the place is open. Closed ones have no row |
| **`Building`**, by its kind | tier, tiles bought, Auto level (0 to 2), gold levels; the numbers of its `SetAside` rows in Stock | bought by the player |
| **`Upgrade`**, by its key, which names its building | copies bought; the numbers of its `SetAside` rows in Stock, if it holds Prestige; of a toggle: on or off, step, undone or not | the player's choice. An undone one keeps its row, so that buying again is free |
| **`StandingDecoration`**, by its `DecorationSpot`: a room's place, or the wall to its right | which (key), flipped | a spot holds one, so the spot is its number *(Claude's)* |
| **`Won`**, by decoration | nothing: a row = this company has it | the chest is worked out: all that was won but the ones of a kind that stand |
| **Table `Stair`**, by the lower floor | how far along | looks only, the player may move it (809). It comes with the first place of a new floor, at 0.78 of its width, and needs floor for 0.14 of a place to each side on both floors (the accepted fort page, E-0674); when rooms go it moves aside. **As soon as there is a wall between two rooms it stands before that,** where it hides nobody ([scene-art.md](../scene-art.md) part 5), not above the stair below it if there is another wall, never before a decoration, and never once the player has moved it *(Claude's)* |

- **One row a kind.** There is at most one of each building. A Dormitory or Prison has **several places but one row:** its tier and upgrades count for all its rooms (D-1200).
- **Columns 0 to 4, floors −10 to 10;** floor 0 is the ground (`P.hold`, 2840).
- A place is known by column and floor, a building by its kind: there is one of each and none ever goes, so a number of its own would say nothing more *(Claude's)*. Moving changes one table only.

## 3. Commands

All happen at once, in planning only. *Prices are in part 10.*

| Command | Refused when | Costs | Taken back |
|---|---|---|---|
| `OpenPlace` | outside the fort; open already; nothing to stand on or dig from (part 10); short of gold | 10 gold × floors from the ground | `ClosePlace`, nothing back |
| `ClosePlace`, an empty one | something stands on it; it is on the ground; another place would lose its support | nothing | open it again and pay |
| `Build` a kind on a place | it stands already; what it needs isn't there; the place isn't open and empty; this kind can't stand there; short of | goods, gold. No Prestige (2793) | no |
| `AddRoom` to a Dormitory or Prison | as `Build`; tier too low for the next room | gold, some material | `Demolish`, nothing back |
| `Demolish` a room | not a Dormitory or Prison; the only one of its kind (3737). Work forbids: fewer than 4 beds free. Captives forbids: its pens are needed | nothing | no |
| `MoveBuilding` to a place | the Gate, or onto the Gate; not open; the same building; one of the two can't stand there | nothing | move it back |
| `RaiseTier` | highest tier; short of. Prestige asks nothing here | goods, gold; Prestige held at gatherers and workshops | no (3738) |
| `BuyUpgrade` | all copies bought; tier too low; the one before it in its chain isn't bought (1584); a further room (that is `AddRoom`); short of. Factions forbids: blueprint missing | the same | only a toggle that holds Prestige: `Undo` |
| `Undo` a toggle | it isn't bought; it holds no Prestige; undone already | nothing; the Prestige is free again | `BuyUpgrade` again: no gold, no goods, but its Prestige must be free (3738) |
| `Switch` a toggle on or off | not bought, or undone | nothing | switch again |
| `SetStep` of a toggle | not between its own tier and the highest supplies bought | nothing | set again |
| `RaiseGoldLevel` | tier under 4; building without toggles; 30 bought; short of | gold; Prestige from the fifth on, at gatherers and workshops | no |
| `BuyTiles` (a list of buildings and counts; for one tile, a list of one) | no production building; not gold enough for one | 10 gold, then 1 more each | no |
| `BuyAuto` | no production building; bought; tier under 2 (4 for the second); short of | 100, 1,000 gold | no |
| `PutUp` a decoration | not won; the slot's kind isn't in its `places`; the wall has a stair in front of it or no room on one side | nothing | `TakeDown` |
| `TakeDown`, `Flip`, `MoveStair` | nothing there; the stair would leave its floors | nothing | the same again |

- **What stands in the slot already goes back to the chest** when another is put there. *(Claude's)*
- **`BuyTiles` goes through its list in order and buys as far as the gold goes** (2165).
- **`Build` with a warning:** Work's value `MissingSkill`, which the view shows beside it, gives the skill that is missing (2963). It is no refusal.
- **"Buy the missing goods and build" in one press** is Trade's command, which calls `Build` afterwards.

## 4. Calls

| Call | Who asks | What |
|---|---|---|
| `Found(change, kinds)` | NewGame | the start: the ground opens, and these stand as part 10 says |
| `Place(change, kind, tier, place)` | NewGame, scenarios | opens the place and builds, without a price |
| `Win(change, decoration)` | Records (goal, achievement), NewGame (won in earlier games, 3797) | into the chest |
| `Able<Heals>()` | everybody | the buildings that can do it, each with its tier and how it can: the only way to ask "does an Infirmary stand" |
| `Standing(building)`, `Buildings()`, `BuildingAt(place)`, `RoomsOf(building)`, `BuildingName(building)` | everybody | the building with its tier, or nothing; all in the order of work; who stands where; what it is called at its tier |
| `HasUpgrade(upgrade)`, `UpgradesOf(building)`, `UpgradeName(upgrade)` | everybody | an undone toggle isn't there |
| `Tiles(building)`; `Standing(building)` has its Auto and gold levels | Work | |
| `Seats(building, job)` | Work | how many places the job has now |
| `RunningToggles(building)` | Work, Needs | bought, not undone, switched on, with their step, by tier and then by key *(Claude's)* |

Conditions it adds: `BuildingStands` (which kind, at what tier, with how many rooms), `UpgradeIsBought`, `ToggleIsOn` (bought, not undone, switched on). For the goals: `SomeStand` (so many of these), `RoomForWorkers` (so many can do the same work in one building), `SomeUpgrades` (so many of a group, for any building, for these, or all in one), `AnUpgradeHoldsPrestige`, `PrestigeIsShort` (an upgrade could be had but for the free Prestige). Effect: `Win`, a decoration.

## 5. Facts

**Tells:** `PlaceOpened`, `PlaceClosed`, `BuildingBuilt` (which, where), `RoomAdded`, `RoomDemolished` (which, where), `BuildingMoved`, `TierRaised`, `UpgradeBought` (which, the how manieth), `ToggleUndone`, `GoldLevelRaised`, `TilesBought(building, how many)`, `AutoBought(building, level)`, `DecorationWon`, `DecorationPutUp`.

**Hears:** nothing.

## 6. Numbers others may raise

None in v5. **Fort gives** bonuses, each a row of its content:

| Gives | To the number | How much |
|---|---|---|
| each tier above the first | Work's `Effectiveness` of that building | +10% (`P.base.tierStepMod`). Not at Prison, Market, Gate; the Warehouse gives it to Stock's `Keeping`, the Arsenal to Items' `BattleItemUpkeep`, the Reliquary to Relics' `RelicStrength` |
| each gold level | the same | +10% (`P.base.goldBranch.pct`) |
| the T5 upgrade | the same | +10% (`P.factions.t5Mod`) |
| Guild Vaults, each | Stock's `Keeping` | +10% |
| an escape lock | Events' `EscapeGap` | +12 weeks each (1790) |
| the War Room's tier 2 | Quests' `BoardCards` | +1 |

*A second side quest and the Winter Stall are abilities (`MoreSideQuests`, `SellsInWinter`), not numbers: nothing else changes them (Claude's, 1 January).*

What a *running* toggle gives is Work's, because it depends on the goods being there.

## 7. Worked out

- `Openable`: the places that can be opened now. What a command costs is said by the command itself (`Choices`), here as everywhere.
- `PlacesFor(kind)`: open, empty and allowed; the first one, nearest the ground (0, 1, −1, 2, −2 …), then left to right.
- **What can be bought next and for how much:** `Choices(building)` gives every command of a building with its price and its reason against it.
- `Beds(mercs)` = 4 × Dormitories; `Beds(thralls)` = 4 × Prisons (`P.base.housing.beds`).
- *How a place looks* (upper or underground picture, plain wall or its own (3785), season, weather, hour, wind, the company's flag (3908, 3926)) is the view's: no rule reads it.
- `FreeSpots(decoration)`, `SpotsOf(decoration)`; `Chest`: what was won and isn't up, unlimited ones always.
- `PrestigeHeldBy(building)`: Prestige set aside for it, from Stock.

## 8. In the week

No step. Nothing in the fort changes by itself.

## 9. Content

| Table | Fields | Today | Path in v6 |
|---|---|---|---|
| `Building`, 55 rows | names for six tiers, words; category; order of work; needs (buildings, or "one of these"); where it may stand; cost to build; abilities; jobs with seats and the tier of each further seat; bonuses | `v5/src/engine/data/ledger.json` (`buildings`), `research.json` (needs), [place-rooms.md](../place-rooms.md) (names) | `content/fort/buildings` |
| `Upgrade` | building, tier, kind, goes after, copies, cost, abilities, bonuses; a toggle's good and what it says in the need or work language | `ledger.json` (`upgrades`), `base/tree.ts` `buildTree` | `content/fort/upgrades` |
| `Decoration`, 161 rows; two goals have none yet (v6-todo B61) | [decorations.md](../decorations.md): tab, unlimited or one of a kind, fits a wall or not, the rooms it suits; the one ambience it makes, or none. *Which goal or achievement gives it stands there as an effect `Win`; sizes, effects and movement stay beside the pictures* | assets `v6/decorations/decorations.json`; sounds `experiments/E-0758…/sounds/decorations.json` | `content/fort/decorations`, made from both |
| Rooms' sounds and pictures, for the view only | by building, tier, ground or below, season: pictures, step, what is heard, swaying cloth | assets `v6/fort/rooms`, `v6/fort/cloth/cloth.json`; `experiments/E-0758…/sounds/fort-rooms.json` | beside the pictures |
| `FortNumbers`, 1 row | size, the growing prices below | `P.hold`, `P.base.tile`, `.goldBranch` | `content/fort/numbers` |

**The rows stand since 3.1a** (`v6/packages/simulation/Fort/Content`): `BuildingKind` and `UpgradeKind`, 55 and 489. Seats, rooms, supplies and the T5 upgrades are rows as the toggles are; gold levels and tiles are numbers of Fort, only the gold level's name stands with the building. A price for each copy; **past the last one written: a seat costs the last, a room its last × number ÷ number of the last** (10 gold a room, 1535). The second request for a captive is bought at the Contracts Office, for what it cost at the Broker's Hall *(as E-0648 names it, "Captive Buyers' Board")*.

**Costs are written out in each row** (goods, gold, Prestige held). v5 works them out from tables by half tiers (`tree.ts` `nodeCost`); in v6 the balance tool does that. They stand in `content/balance.json` under the row's key, not in the row ([v6-content.md](../v6-content.md) part 1). *(Claude's)*

**Kinds of upgrade:** a good it can make (yield); a toggle that uses a good for more work; a toggle that is a need's item (Needs); a seat; the worker's place itself; supplies (a higher step for all its toggles); a special with an ability; the T5 upgrade; own comforts (Dormitory).

**Abilities** named so far: *houses mercs, houses captives and thralls, serves a need (which), gives Control, heals, makes goods, earns Prestige, keeps goods, teaches (mercs, or captives and thralls), brings recruits, brings captives, trains captives, gives a vacation place, lets thralls on vacation, makes idle people use less, keeps retired mercs (how many), opens the board, items, relics, the inventory, the Market, requests, factions.*

**What must stand first** (`research.json`, with the changes of 2798, 3845):

| Needs | Buildings |
|---|---|
| nothing | all Prestige buildings, Market, Inn, Reliquary, Prison, Farm, Work Yard, War Room, Warehouse |
| stand from the start, tier 1 | Gate, Dormitory (4406) |
| **besides, a Prestige** | every building but the War Room: [prestige-gates.md](../prestige-gates.md); refused with the Prestige it opens at (Prestige, "Rungs open buildings") |
| Dormitory | Mess Hall, Tavern, Bathhouse |
| all three of those | Laundry, Infirmary, Common Room |
| Farm | Tailor, Kitchen, Brewery, Pasture, Alchemy Lab, Scriptorium |
| Tailor; Scriptorium | Apothecary; Atelier |
| Work Yard | Hunter's Lodge, Mage Tower, Shrine, Workshop, Mine |
| Mine | Smithy |
| Prison | Training Pit, Captive Market, Broker's Hall |
| Training Pit | Torture Chamber, Pillory Hall, Watchtower |
| any one of those three | Captive Yard, Thrall Mess, Discipline Yard |
| War Room | Arsenal, Contracts Office |
| Reliquary | Warehouse |
| Inn; Market | Training Ground, **Holiday Room, Mail Room** (4161, 4168); Embassy |

**Where it may stand** (hold.ts:59; the Pasture: D-1103 points 4414, 4430): the Farm on the ground; the Mine below it; the Port on the ground or below; all others anywhere, the Torture Chamber too (828).

## 10. Rules and tests

*Prices in the tests are those of `content/balance.json` on 1 January. They change with the balance pass, and the tests with them.*

**The start.** (hold.ts:19) All five ground places are open. The Gate stands in the middle one (1826) and is never moved or replaced. The other start buildings stand left to right from the edge, the last one upstairs, over the place left of the Gate. Test: 6 places open (ground 0 to 4, and column 1 on floor 1); Dormitory, Work Yard, Gate at columns 0, 1, 2, the War Room upstairs; columns 3 and 4 are free.

**What can be opened.** (hold.ts:37; 1001, 1059)
- Above ground: when the place right below is open, also an empty one.
- Floor −1: always. Deeper: when the place above, left or right of it is open.
- Price 10 gold × floors from the ground, up or down alike. Test: floor 3 costs 30; floor −4 costs 40; floor 3 with floor 2 closed is refused.
- The ground is free and open from the start.

**What can be closed.** (2721, FT-139; [v6-build.md](../v6-build.md)) Empty, not on the ground, and nothing hangs on it. *Above:* the place right above is closed. *Below:* every other dug place can still be reached from floor −1 without it *(Claude's reading of "beyond it")*. Test: −1 and −2 open in one column, both empty: −1 can't go, −2 can, then −1.

**Moving never brings anything down, costs nothing and changes no number.** (hold.ts `canOpen`, `moveWhy`; D-0317) Onto another building the two change places, if both may stand there. Test: the Farm and a Kitchen on floor 2: refused, "the Farm stands on the ground only".

**Only a Dormitory or a Prison can go, and only while another of its kind stands.** (3737) Its place stays, empty. Test: two Prisons, 5 thralls: 8 cells, 3 free, Work forbids; with 4 thralls it goes, and nobody is without a cell. One Prison: refused. *In v5 the last Prison could go.*

**Building.** (tree.ts `buildCost`, rules.ts `materialUnits`) A tier-1 building costs 14 gold and goods worth 0.7 WP. Test: a Farm is 14 gold and 3.68 wood, no Prestige.

**A tier and its Prestige.** (`P.base.cost.tierStep`, `P.prestige.purchase` 4 / 9 / 27 / 48; 1635) Only gatherers and workshops hold Prestige. A step to tier k is priced as a purchase of tier k − 1. Test: the Farm to tier 2 is 21 gold, 2.63 clay and 2.63 stone, and holds 4 Prestige; to tier 3 it holds 9 more. The Tavern's step to tier 2 costs the same gold and holds none.

**A toggle's upgrade pays its own good for half of the material.** (2163, tree.ts `halfIn`) Test: the Manure Cart at the Farm (v5's Fertilizing, tier 2) is 56 gold, 7.37 fertilizer and 7.37 planks; it holds 9 Prestige and is switched on when bought.

**Undoing a toggle.** (3738, FT-130) Test: with it bought, 12 Prestige held and 13 in use (tier step 4, toggle 9), one is short. `Undo`: in use 4, free 8. The Farm works on without it. `BuyUpgrade` again: refused, 9 needed, 8 free. With 13 held: bought, 0 gold, 0 goods; it runs at the step it had *(Claude's)*. *It works while Prestige is short; that is what it is for.*
- Not undone: tiers, goods, the Arsenal's items, gold levels, and toggles that hold no Prestige (they can be switched off).

**Steps of a toggle.** (1246, 1023) A toggle runs at a step from its own tier up to the best supplies: tier 2; 3 with Fine supplies; 4 with Lavish supplies. Buying supplies raises **every** toggle of the building that uses a good for more work to the new step; one that meets a need gives one thing to each, so it has no steps; a toggle bought later starts there. Test: two toggles at step 2, buy Fine supplies: both 3; set one to 2; buy Lavish: both 4.

**Rooms.** (1535, tree.ts `nodeCostAt`) The n-th further room costs 10 × n gold, and material in its row's proportion. Rooms 2 and 3 open at tier 1, 4 to 6 at 2, 7 to 9 at 3, the rest at 4; there is no last one. Test: second Dormitory 10 gold, 2.26 wood; third 20 gold, 4.95 wood; the fourteenth 130 gold and 17.11 velvet and rugs, 13 ÷ 12 of the last one written. Demolish one of the three: the next costs 20 again (actions.ts:845).

**Seats.** (tree.ts `buildTree`; 1834) A worker's job has one seat when built, and up to **5** by buying: seats 2 to 4 at tier 1, the 5th at tier 2.
- No limit at the Control buildings. The Embassy: half the factions (`P.factions.workerShare`). The Broker's Hall: 3. Prestige buildings: 1.
- The seven merc need buildings have none until their place is bought at tier 2 (`P.base.placeTier`), and never more than that one.
- The Training Hall and the Exercise Yard have no seats: two lessons each, from the start (3423).
- **The Infirmary has its first bed from the day it is built** (3845); a second can be bought.
- Seats never hold Prestige (2533).

**Tiles.** (`P.base.tile`) A production building begins with 2. The third costs 10 gold, the fourth 11, the fifth 12. Test: `BuyTiles` Farm 2, Kitchen 2 with 35 gold: Farm 10 + 11, Kitchen 10; 4 gold left, 3 tiles bought. There is no last tile (2165).

**Gold levels.** (3061, tree.ts:453; at buildings with toggles, but not Warehouse, Arsenal, Market: 3025) 300, 600, 900, 1,200, 2,000, then double each time; the fifth holds 20 Prestige, the sixth 40, always 20 more; 30 at most (4109; v5's `P.base.goldBranch` still has the old prices). Test: the sixth at the Smithy: 4,000 gold, 40 Prestige. At the Tavern: 4,000 gold, none.

**Decorations.** (2894, 3769, 3785, 3794, 3797) One slot a room, one in front of every wall between two rooms; looks only. One of a kind leaves its old place; unlimited ones can stand everywhere.
- Test: the Standing Torch (unlimited) stands three times; a statue put up elsewhere leaves its first room empty.
- **The slot belongs to the place, not the building:** moving two buildings leaves their decorations where they are. *(Claude's)*
- **A wall slot exists only while rooms are open on both sides and no stair stands in front of it.** Close a room, or move the stair there: the decoration goes back to the chest. *(Claude's)*
- **An empty open place has its slot too,** and what is moved from one place to another keeps its side. *(Claude's)*

**Refused means nothing changed.** Test for every command: one unit short of each part of its price.

## 11. Changed from v5

| v5 | v6 |
|---|---|
| Buildings known by name in code: Farm, Mine, Port, Warehouse, Embassy … | abilities and fields of the row |
| A first Prestige building opened everything else | gone (2798, 3845) |
| "Patient beds" upgrade | gone (3845) |
| Prestige entries with an efficiency; Disable | `SetAside` rows, `Undo` for toggles |
| Four tiers | six in the tables; 5 and 6 have names and pictures, no rows for what they do yet (2303) |
| `build` picked the place itself | the player picks it; `PlacesFor` gives the first for the text game |
| Decorations anywhere along the walkways, as Prestige prizes | slots; from goals and achievements |
| Servings, themes, wanted traits, relic slots, room variants | switched off or left behind in v5; don't copy |
| An empty place could not be closed | it can (2721) |

## 12. Doesn't fit yet

1. **The Contracts Office needs the "Map Room", the Warehouse the "Relic Room"** in v6-rules.md: those are the tier-1 names of the War Room and the Reliquary. In content they are keys.
2. **Every tier and yield also holds Prestige but can't be undone** (3738). A fort with fewer Prestige buildings working can stay short for good. That is the rule as given; Needs shrinks Morale for it.

## 13. Questions for the designer

None.
