# Finds

What the company has won or been given but not yet opened: recruits, captives, relics and treasure chests; and what loot is made of.

Uses: Core, Calendar, Stock, Units, Fort, Work, Items, Relics, Captives, Fight (only the names of the difficulties).

**Built** (`packages/simulation/Finds`), all of it. The AI's texts for a new recruit join with task S3.

**Sources:** v5 `engine/loot/index.ts`, `loot/table.ts`, `roster/tickets.ts`, `roster/pull.ts`, `roster/finds.ts`, `roster/index.ts:680-1030`; numbers in `params.ts` `P.loot`, `P.tickets`, `P.roster`; [loot.md](../loot.md); [concept-art.md](../concept-art.md) (Fortune, Who stays); [v6-rules.md](../v6-rules.md). "(n)" is a point of D-1103. *(Claude's)* marks what I settled for the builder. Numbers are the balance paper's, as everywhere in v6; v5's playing copy has older ones for loot.

## 1. In one sentence

Finds deals loot, keeps what is still covered on the Fortune page, opens it, and holds the people who then wait to be taken in.

## 2. Owns

**Table `Unopened`, by id.** One row for each covered find.

| Field | What | Why kept |
|---|---|---|
| `Kind` | recruit, captive, relic, chest | |
| `Star` | 1 to 5 in half stars | What the card shows |
| `Worth` | for a relic and a chest: the gold it was dealt for | What it is worth on the page |
| `Leans` | list of (skill or people or gender or body trait, or from a faction a personality or background; star for a skill; strength) | The card shows them; they were thrown |
| `From` | quest and place, building, faction, Prestige, event, request | The card says where it comes from (2685); for a captive it also decides whether the biography shows how they were captured: yes from the Captive Market, a faction, Prestige, a request; no from a quest or an event. **A new source has to say which** (3959) |
| `Week` | when it came | Order on the page |
| `Unit` or `Relic` | the id of the person or relic already made behind the cover | Their picture and texts must be ready before anybody opens it |
| `Picture` | which of the three chest pictures of that star | Picked when won, and kept |
| `Inside` | for a chest: the gold, goods and items in it | *(Claude's)* thrown when won |
| `Within` | the chest it lies in | *(Claude's)* people and relics in a chest are rows of their own from the start, so they are ready too; no list shows them until the chest is opened |

**Table `Waiting`, by unit id.** Recruits and captives already seen, not yet taken in.

| Field | What |
|---|---|
| `WeeksLeft` | 3, 2, 1 |
| `IsTurnedAway` | the button says Dismiss for a recruit, Let go for a captive; they leave at End week |
| `BroughtBy` | the Recruiter or the squad: the news tells it when they are hired |

**Part `Wish`:** the recruit building's notice and the Captive Market's: one skill or none; any number of peoples and of genders, or none; whether it works on all recruits or only this building's (rule 15; 4149).

**Not kept:** what an unopened person is worth (rule 17), the chance of a lean (its strength says it), the star of a person (Units knows), **the level** *(Claude's)*: a chest's contents are thrown when it comes, and a captive starts at level 1 like a recruit, in v5 too.

## 3. Commands

| Command | Refused when | Costs | Back |
|---|---|---|---|
| `OpenFinds(ids)` | none or more than five (2356, 2956); one of them isn't there | nothing | no |
| `Hire(unit)` | they don't wait; no free bed | nothing. Going over the manpower limit only warns (D-0839) | no: they are one of us now, and leave as anybody does |
| `Capture(unit)` | they don't wait; no free pen | nothing | no |
| `TurnAway(one or several units)`: all shown can be marked at once | they don't wait; marked already | nothing | yes, until End week |
| `UndoTurnAway(one or several units)` | not marked | nothing | |
| `SetWish(building, wish)`: skill or none, peoples, genders, for all recruits or not | the upgrade for the notice isn't built (`UpgradeIsBought`). Factions forbids a people whose blueprint is missing | nothing | yes, by setting it again |

- Recruits, captives, relics and chests can be mixed among the five. (2956)
- **A chest needs no Warehouse.** (3845) A relic opens without a Reliquary too; only wearing it needs one.
- *(Claude's)* Whoever is marked can still be hired until End week; that takes the mark off.
- Hiring and capturing happen at once, on the page "Who stays" (3847).

## 4. Calls

| Call | Does | Asked by |
|---|---|---|
| `Pull(dice, order)` → a list of loot; the `PullOrder`: budget, difficulty, level; besides, rows and gold chance of a faction's own, what is wanted and how many times, what is unwanted and how seldom, what is promised about people | Deals loot, rules 1 to 11 | Quests, Factions, Trade, Prestige, Events |
| `RowChances(order)` | For the War Room: how surely a draw brings each row; the rest is gold |
| `Unopened()`, `WhoWaits()`, `WaitingOf(unit)`, `WishOf(building)`, `SuretyOf(building)` | What lies there, who waits, what a notice asks and how surely |
| `TierAt(level)` | The tier of goods at a level: Lv 1, 7, 12, 17 |
| `GiveLoot(loot, from)` | Hands a list over: gold, goods and items to their owners at once, the rest to `Unopened` | the same |
| `AddCovered(find, from)`; the `NewFind`: kind, star, and where they matter level, worth, the difficulty it was won at, leans, whether more are dealt | One covered find, with or without fixed leans: a people for sure ("one of the best of the elves", 36 events), a sure skill | Factions, Prestige, Events, Trade |
| `StarOf(dice, work)` | The star of a unit by how much work searched for it, rule 13 | own step, Factions |
| `ValueOf(find or star)` | gold, rule 17 | Views, Trade |
| `NewcomersCome(change)`, `WaitingLeave(change)` | part 8 | Week |

**`from` is a `Source`:** what the card says, whether we were there when they were caught (every new source has to say: 3959), who brought them, the building that looked for them.

**The dice behind a cover are an `Unseen` part of whatever step gives it.** So a request paid at home, or a rung of the Prestige ladder, can hand over a chest, and the forecast says "a chest" and no more.

**Effect** for the shared language: `AddCovered` (recruit, captive, relic, chest), of the level of the world then. **Condition:** `WishIsSet` (a skill or a people stands on a notice; for a goal).

## 5. Facts

| Tells | With |
|---|---|
| `FindCame` | id, kind, star, where from, rare or not |
| `FirstFind` | the first covered find ever; Fortune opens in the menu (3717) |
| `Opened` | the finds, in the order to show them, with everything on each card (rule 21) |
| `ChestOpened` | its contents |
| `RareFound` | who or what, star; rule 22 |
| `UnitHired`, `UnitCaptured`, `UnitTurnedAway`, `UnitTiredOfWaiting` | unit; the first two also where from: who brought them (the Recruiter, or the squad), and what that place is called |
| `LootGiven` | list, from |

**Hears:** nothing it must act on. Finds is always called.

## 6. Numbers others may raise

**`WorldLevel`,** the level of what is found and fought; basis 1; Prestige raises it by the tier held (1603). *It stands here and not in Quests, since an `AddCovered` in content needs it (Claude's).*

Two things are handed in instead of being a `Stat`:

| What | Basis | Who hands it in |
|---|---|---|
| a loot row's weight | `P.loot`, never under 0 | Quests: the War Room's target ×4, ×6, ×8, and Do not drop. Factions: its lean ×5 |
| the work put into the search for units, rule 13 | the building's `Output` | read from Work |

*(Claude's)* The first are **times** and not plusses, and "Do not drop" aims at a chance and not at a weight (rule 6). So the caller hands them to `Pull` with its order, not as a `Bonus`.

## 7. Worked out

| Value | How |
|---|---|
| `Count` on the Fortune icon | rows in `Unopened`; on "Who stays": rows in `Waiting` |
| `Sorted` | best first: star, then kind, then oldest *(Claude's, from concept-art.md)* |
| `LeanChance` | by strength: Units' `Strength` |
| `RowChances(table, level, difficulty, leans)` | for the War Room's page: the chance of each kind, rule 5 |

## 8. In the week

| Step | What | After | Dice |
|---|---|---|---|
| `NewcomersCome` (next week) | the recruit building and the Captive Market each find at most one (1499) | the event | yes |
| `WaitingLeave` | marked ones go; the rest have one week less, and go at none left | Morale, wages | no; in the forecast |

**Dice** *(Claude's)*: purpose `find`, subject the find's id; a unit's own making has dice of its own, by the unit's id (`Make`); a newcomer's star purpose `newcomer`, by week and kind. So opening five at once or one by one, now or next year, gives the same people.

## 9. Content

| Table | Fields | Today |
|---|---|---|
| Rarities, 13 | Items' own table, with their odds in a chest of each star | [Items.md](Items.md) part 9 |
| Loot rows, 19, `finds/rows` | id, weight, price, condition, what it holds at each rarity, may be stretched | `P.loot.rows`, `ticketWeights`; factions' own in `P.factions.lootRows` |
| Difficulties, `finds/difficulties` | chance of each rarity, chance of gold, how good a unit | `P.loot.odds`, `goldChance`, `unitTicket.rolls` |
| Leans of a dealt unit, `finds/leans` | star, how many, how strong, how starred | `P.tickets.unitBudget` |
| Strengths of a lean, 6 | are Units' content, since `Make` throws them: `units/strengths` | |

A piece of loot is one of: gold; goods (which, how much); an inventory item (books of Skill XP and healing potions are rows of their own; battle items are never loot, D-0993); a covered recruit, captive, relic or chest; a Mythic piece. In code a `Loot` of one of three kinds: an amount of a holding (gold, goods, a faction's favour), an item, a covered find, each with its rarity (gold has none). *Not an effect: loot is already thrown, with a level and a worth that no content writes (Claude's).* How rare an item is and with which stars stands with the item (`items/items`, "found") and nowhere else.

**Conditions of rows** (data, not code; `BuildingStands`): always; the level reaches the goods' tier; the Prison stands (captives); the Reliquary stands (the orbs that change relics; the relics themselves come from week 1). (`unlock` in `P.loot.rows`)

## 10. Rules and tests

**The level** of a pull, a relic or a chest is handed in by whoever asks. **Against v5:** 5,000 pulls of ours beside 40,000 of v5's for 21 cases (every difficulty; wanted, unwanted, nothing) bring each thing as often, and the same gold; the stars of people come out the same by the odds (`V5LootTests`; `tools/content/v5/loot.mts`).

**A pull of loot** (`loot/index.ts:181`)

1. **A pull has a budget in gold.** It draws until under 1 gold is left, and at most two things that aren't gold; the rest is gold. Before each draw what is left moves by up to 10% either way. (`P.loot.variance`, `draws`)
2. **First: is it gold?** Easy 50%, medium 40%, hard 25%, nightmare 10%. If so, all that is left is gold and the pull is over. (`goldChance`)
3. **Else a rarity.** The word by difficulty, in %: (`P.loot.odds`)

| | Common | Uncommon | Rare | Epic | Legendary | Mythic |
|---|---|---|---|---|---|---|
| easy | 90 | 10 | | | | |
| medium | 44.5 | 44.5 | 10 | 1 | | |
| hard | 30 | 30 | 30 | 9 | 1 | |
| nightmare | 25 | 25 | 25 | 20 | 4.9 | 0.1 |

Inside a word, between it and its plusses, by the base chances (`P.loot.base`: Common 38.099 and 22.698; Uncommon 15.3 and 11.5; Rare 6.046 and 3.948 ...). *Test:* easy: Common 90 × 38.099 ÷ 60.797 = 56.4%, Common+ 33.6%.
4. **Then a row that has something at that rarity,** is unlocked and fits what is left, by weight; then one of the things in that cell, equally likely. If nothing fits, or only a chest does, one rarity lower; under Common it is gold.
5. **Weights:** each row's own. *Test:* at Uncommon, everything open: goods 1, recruit 15.4, captive 2.97, relic 223, Skill XP 1, chest 1.38, together 244.75. So a recruit is 6.3%, a relic 91.1%. *For the balancer: v5's playing copy had 11.6% and 81.0%.*
6. **War Room.** Targeting a kind: × 4, × 6, × 8 by upgrade (a weight under 1 counts as 1 first). *Test:* recruits × 4: 61.6 ÷ 290.95 = 21.2%. "Do not drop": its **chance** falls to a fifth, not its weight. *Test:* relics 91.1% → 18.2%.
7. **Goods, relics and chests take all that is left.** Goods: one good of the level's tier (from Lv 1, 7, 12, 17), or of the highest one that can be paid, whole pieces at 0.8 of their price. (1000; `goodsAt`) *Test:* 100 gold, a good worth 5: at 4 each, 25 pieces. The next higher tier's goods row opens one tier early.
8. **A unit** takes a flat 10 gold, whatever its star. (1504; `unitTicket.token`)
9. **A relic's star** is the cell's (Uncommon 1 or 1½★ ... Legendary 5★); **its worth** is all that is left. Relics makes it from the two.
10. **A chest** costs 0.9 of its worth; its star is the cell's; there is never a chest in a chest.
11. **Skill XP and healing** come with the highest star that what is left can pay. (`budgetStar`)

**A unit under its cover** (`roster/tickets.ts`)

12. **A found unit from 1½★ on surely has one skill of at least its star,** and a faction's surely is of its people. A lean that takes sets the skill's **lowest** star; the real one is thrown from there up, each half star 0.4 times as likely as the one before. (`promiseLean`, `P.tickets.curveQ`) *Test:* lowest 4★: 4★ 64%, 4½★ 26%, 5★ 10%.
    - **Only units from the Prestige ladder get more leans,** dealt by star: how many, how strong (sure, 75%, 40%), which star. 62% are about a skill, 35% of those a fighting skill; the others people, gender, body (4, 3, 3). (`P.tickets.unitBudget`, `skillShare`, `battleShare`, `traitKinds`; `base/ladder.ts:299`)
    - Two leans about the same thing: the promised one wins. At most one fighting skill among the dealt ones takes.
13. **Its star is the best of several throws.** From a quest: 1, 1.54, 5.59, 3.82 throws for easy to nightmare, times how much more an ordinary person of that level does than at Lv 1; nightmare then half a star up; never under 2★, never over 3, 4, 5, 5★. *Test:* medium, Lv 10: 1.54 × 7.77 = 11.97 throws: 2★ 21.5%, 2½★ 26.1%, 3★ 30.3%, 3½★ 14.7%, 4★ 7.1%.
14. **A unit whose star was lifted or capped** counts at the star it ended with; the rarity word on its card is that star's: 1★ Common+, each half star one step. (`ticketTier`)
15. **The recruit building and the Captive Market** find at most one a week each (1499). Number of throws: the week's work there ÷ what one Lv 1 merc does, at least 1; nobody at work there, nobody found. The Market's needs a free pen. The notice for a skill puts the wished one, at 75%, in the place of the sure one, same star. The one for people and gender adds them at 80, 95 or 99% by its upgrade; several ticked, equally likely. It can be set to work on all recruits, not only this building's. (`innSeekStrength`, `KIN_STRENGTHS`; D-1068)
16. **Recruits and captives start at level 1,** from anywhere. The person is made when the find is ours, from the find's own dice, so that picture and texts are ready in time. (`prepareUnit`)
17. **Worth:** a recruit or captive 10 + 22.5 × (★ − 1) gold. *Test:* 3★: 55. A relic or chest: `Worth`; a relic not from a pull (a prize, a gift) is worth what its level says (`outsideValue`), a chest without a worth what the ladder's chest of its whole stars is: 9, 61, 277, 686, 2,738 gold (events: v5 `boxRow`).

**A chest**

18. **A chest won in a pull** draws by its source's chances, gold included: an easy quest's chest never holds more than Uncommon. (`openBox`; D-1100) **A chest with no such source** (the Prestige ladder's) has no gold row and draws by its star: every word above Common times 51^((★ − 1) ÷ 4), up to Mythic (a table for each half star from 1★: 1, 1.63, 2.67, 4.37, 7.14, 11.67, 19.08, 31.2, 51); Common gets what is left; where a rarer word would then be likelier than the one below it, the two share evenly. (`boxTopIr`, `tierOdds`) *Test (words):* 1★ Common 60.8, Uncommon 26.8, Rare 10, Epic 2, Legendary 0.33, Mythic 0.016%. 3★ (× 7.14): Common, Uncommon, Rare 27.7 each, Epic 14.3, Legendary 2.4, Mythic 0.1%. Units in it count as from an easy, medium, hard, nightmare quest at under 3★, 3★, 4★, 5★.
19. **It holds one pull** of its worth. The first draw may be stretched to the whole worth (relic, Skill XP, healing); after it, these don't come. (1151)
20. **A recruit, captive or relic in it stays covered** and goes to Fortune by itself. The rest is ours at once. (concept-art.md)

**Opening**

21. **At most five at once.** Order of the show: everything under 4★ together, then each 4★, then each 5★. A single card can be opened alone. (2356, 2956; concept-art.md) The order comes with the fact, so both games show the same.
22. **Rare enough for a big moment:** a find of 2★ or more when it comes home; a person or relic of 4★ or more when opened. (`P.finds`)
23. **A relic is simply ours** when opened. A recruit or captive goes to `Waiting`. **Nothing is decided at the opening.** A captive says one line, on the reveal and again on Who stays (3847, 3902): by the disposition they would have as a thrall, their main skill or fighting style, and sex; with its expression. [Units.md](Units.md) has the rule, E-0756 the 2,668 lines. *Which one it is stands with the unit; Finds only says that it is the moment.*
24. **The card shows** star, leans with their chance, and where it comes from; never a level. (2957, 2685)

**Who stays**

25. **They wait three weeks:** the week they were opened and two more. (`P.roster.metWeeks`) *Test:* opened in week 10: they go at the end of week 12. Units keeps who they were (4233).
26. **Dismissed or let go: they leave when the week ends,** and until then it can be undone. (2197)
27. **A unit not taken in counts for nothing:** no bed, no manpower, no food, no Prestige, no relations. *Test:* the forecast is the same before and after opening a recruit.

**General**

28. **What an event brings comes with the event,** not before. (3435) Events asks `AddCovered` when it is posted. *Test:* the event "an elf, one of the greatest in the whole world, joins us", 5★: a covered recruit of 5★, surely an elf, in Fortune the week the paper tells it.
29. **A Mythic prize ignores the limit of 40%** a quest sets for its biggest piece. (v6-build section 8) Quests keeps that rule; Finds marks the loot as Mythic.

## 11. Changed from v5

- **At most five at once, not ten; chests are among them and wait like the rest.** v5 opened a chest the moment it was won. (2356, 2956)
- **No level on the card; the word for a covered find is gone** ("Unknown", "Stranger", "ticket"): a recruit, a captive, a relic, a treasure chest. (2957, 3745)
- **Dismiss and Let go count at End week.** v5: at once. (2197)
- Not carried over: the step-by-step retelling of a reveal, the AI's writing of a relic while it is being opened (2595), giving a find a level after the fact, old saves.

## 12. Doesn't fit yet

Nothing. People who exist but aren't ours have the standing `Unmet` ([Units.md](Units.md)), and every list, sum and bonus leaves `Unmet` out; whether they are still covered or already waiting only Finds knows. An unopened relic the same: `Opened` in [Relics.md](Relics.md).

## 13. Questions for the designer

None.
