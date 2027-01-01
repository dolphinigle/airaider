# Items

Uses: Core, Stock, Units, Fort. Point numbers in brackets are D-1103's. `P.…` is a key of `v5/src/engine/params.ts`.

## 1. In one sentence

The Inventory: things that are used up on a person or a relic; and the catalogue of battle items, which are never owned, only packed.

## 2. Owns

**Table `Piles`,** one row for each different item there ever was. Its key is the item itself: kind, star (none where the kind has none), skill (only of one for a single skill, dealt when it was won).

| Field | What |
|---|---|
| `Held` | whole; at 0 the row stays |
| `Gained` | whole, all there ever were: Prestige's Port counts the different items gained, each rarity by itself (2995) |

**Part `ItemCounts`:** `Uses` (whole; numbers the dice of each use, so loading a save gives the same result) and whether the gift that comes with the inventory came.

Not here: a squad's packed battle items. They are part of the plan for a quest (Quests).

## 3. Commands

| Command | Refused when | Cost | Taking back |
|---|---|---|---|
| `UseItem` on a target, with a choice where there is one (skill, injury) | no such item; its page isn't open; the target is refused by the table in part 10 | one of the item | no |
| `SellItem` | no such item; its page isn't open | gives gold | no: gold at once, the general dialog asks first (315) |

- **Its page is open:** to use an orb the Relic Room stands; for all else, and to sell anything, the Warehouse stands (3845). Written as an ability of the building, "opens the inventory", "opens the relics".
- Items won before that are kept.
- Both only while planning.
- `Choices` gives **every** target with what would happen, or the reason in two or three words. The page shows the refused ones pale, below.
- Where chance decides, the targets show **everything that can come** with its chance, never the result.

## 4. Calls

| Call | Who asks |
|---|---|
| `GiveItem(item, howMany)` | Finds (loot, chests), Prestige, Events |
| `GiveDrawnItem(dice, least, most)`: one item between two rarities | Prestige, the Warehouse's gift. An `Unseen` part of the step that asks |
| `DealSkillFor(dice, kind, star)`: the skill one is for, where it is for one | Finds |
| `WorthOf(item)`, `RarityOf(item)`, `NameOf(item)` | Finds |
| `OpenBattleItems`, `MayCarry(unit, item)`, `UpkeepOf(item, questWork)` | Quests, Fight |

**Its own language, `Use`:** what an item does, one word in content for each way, each with its own check, its own list of what it can be pointed at (`Aim`: `AtUnit`), what can come of it with its chance, and whether its page is open. Relics adds two (`RerollsRelic`, `ExaltsRelic`) and `AtRelic`, so Items runs an orb without knowing what a relic is. The effect `GiveItem` of the shared language gives one by its name; the content check refuses one that doesn't come with such stars, or for a skill when it is for none.

## 5. Facts

**Tells:** `ItemGained`, `ItemUsed` (item, target; what came of it is told just before, by whoever it happened to), `ItemSold`.

**Hears:** Fort `BuildingBuilt`: the first time the one that opens the Inventory stands, it gives one Uncommon item (`P.inventory.giftTier`), once a game, from its own dice (`Unseen`: a preview of the building doesn't show which).

## 6. Numbers others may raise

| `Stat` | Basis | Raised today by |
|---|---|---|
| `BattleItemUpkeep` | 100%. The goods an item takes are **divided** by it | Fort, from content: the Arsenal's tiers (+10% each above the first) |

## 7. Worked out

- `Choices(item)`: who and what, allowed or not and why. `MayCome(use)`: all that can come of it, each with its chance.
- `Inventoried`, `WorthOf`, `SellPrice`, `RarityOf`.
- `OpenBattleItems`, and for each who may carry it.

## 8. In the week

No step. The goods battle items use are taken by Quests as the squad leaves (`SquadLeaves`), before anything at home uses goods; `Upkeep` says how many.

## 9. Content

| Table | Fields | Today |
|---|---|---|
| Items (16 kinds) | stars it comes in, whether it is for a single skill, name, what it does (`Use`), its rarity at each star, what it can be found as (rarity and stars), worth of each star (`balance.json`) | `v5/src/engine/inventory/index.ts` `FAMILIES`; `P.loot.rows`; names and pictures E-0711, E-0670 |
| Rarities, 13 | order, name (Common to Mythic++), odds in a chest of each half star, of 10 million (`balance.json`) | v5 loot/table.ts `tierOdds`; `P.loot.base`, `boxTopIr` |
| Value by level | 21 numbers | `P.loot.easyReward` |
| Level by item and star | | `P.loot.itemLevel` |
| Battle items (22) | tier, who may carry, goods, effects, what it answers, what unlocks it | `v5/src/engine/data/battleItems.ts`, numbers in `P.items` |

The rarities stand here, since Relics and Finds are above and use them too. *Test:* a chest of 1★ is 60.8% Common and Common+. An item drawn anywhere but in a chest goes by the odds of the poorest one.

The uses of today's sixteen: `RaisesStar` (picked or main skill; how often it fails), `GivesXp` (picked or random), `TeachesSkill`, `MakesForget`, `TradesAttributes`, `HealsWound`, `DealsAttack`; Relics' two for the orbs. The code knows no item by name. Finds' table says how often loot is an item at all.

## 10. Rules and tests

**The sixteen kinds**

| Item | On whom | What it does |
|---|---|---|
| **Raise a skill,** of one skill | merc, thrall who has it below the item's star | +½★, never past the item's star; level and XP stay |
| **Raise any skill** | the same, player picks the skill | the same |
| **Raise the main skill** | the same, main skill only (1019) | the same |
| **Risky star,** of one skill or any | the same | 50% +½★, 50% −½★, never under the skill's least star (`volatileUp`) |
| **Add a craft skill** | merc, thrall with fewer than 3 skills of the fifteen specific ones (`craftMax`) | one they lack, at random |
| **Add a fighting skill** | merc, thrall with none | one of the four, even |
| **Risky new skill** | merc, thrall with something to add | adds one they lack (a fighting one only while they hold fewer than two); a random other one goes, never the main skill, never Nature or Athletics |
| **Book of one skill** | merc, thrall, captive who has it | XP |
| **Book of a random skill** | the same, any | XP into a random skill they hold |
| **Book of any skill** | the same, player picks | XP |
| **Attribute trade** | merc, thrall, captive | one attribute +1, another −1 |
| **Healing potion** | merc, thrall with an injury of its star or less | that injury goes, whole; player picks |
| **New attack** | merc, thrall | Units deals the attack again; a style stays |
| **Forget a skill** | merc, thrall with three skills of 1½★ or more | one at random goes, never the main one, never Nature or Athletics (3262, 3847, 3903) |
| **Reroll orb** | relic (Relics decides) | all its effects are drawn again (`RerollsRelic`) |
| **Exalt orb** | relic with a free place | one more effect (`ExaltsRelic`) |

**Examples**

- *Raise Cooking 3★ on Cooking 2★ level 7: 2½★, still level 7. On Cooking 3★: refused, "already 3★".*
- *Risky star 4★ on Magic 2★: up to 2½★, or stays at 2★ (its least).*
- *Forget a skill on somebody with Melee 3★ (main), Cooking 2★, Lore 2★ and the two common ones at 1★: Cooking or Lore, 50% each. With only Melee and Cooking: refused, "needs 3 skills of 1½★ or more". (The two common ones count where they are good enough: 3262, 3847.)*

**A new skill's star:** the curve everybody is made with, begun at the item's star, at least the skill's least star; level 1. *Item 3★, Alchemy: 3★ or more, each half step 0.4 times as likely.*

After a skill comes or goes, Units looks at the attack again: the main skill never goes, so a fighter keeps theirs; a style goes with its skill.

**Books:** as much XP as the book is worth in gold. Past the star's cap it is cut, as all XP. Refused when nothing would be gained. The random one takes any skill they hold, also one that gains nothing; the page says how many would.

**Attribute trade:** up, each with the weight (16 − value)²; then down, one of the others with (value − 4)² (`attrLean`); on the attributes as rolled; none past 15 or under 5. *STR 8.0 weighs 64 for going up, STR 12.0 weighs 16.*

**Value in gold** (v5 loot/table.ts:135)

- Most items: `P.loot.easyReward` at the level in `P.loot.itemLevel`. *Raise one skill 3★: level 13: 525.*
- A half star missing in the table: the rounded middle of its neighbours' levels.
- Books: that × `skillXpScale` (one skill 3.3431, random 4.4426, any 2.4536); a 1★ book of one or a random skill × 0.5. *One skill 3★: 395 × 3.3431 = 1,321 gold and XP. 1★: 22 × 3.3431 × 0.5 = 37.*
- Healing potion: the fee of an injury of its star. *2★: 74.*
- Orbs: 10 + 22.5 × (star − 1) (1522). *3★: 55.*
- **Sells for half,** whole gold (`sellShare`). *525: 262.*

**Battle items**

- Twenty-two, in four tiers. **Not goods and never stocked** (D-0993). The Arsenal's upgrades unlock them; the Whetstone comes with the building (788).
- **One a person, on every quest,** also easy ones (`easySlots`). Some only for one fighting class: Melee coatings, Spirit charms, Magic wards, Ranged bombs. Who fights improvised carries only those for anyone.
- **One Map and one Climbing rope a quest** (1072, 1583).
- **Upkeep** = tier's share (`P.quest.itemWp`: ⅓, ⅓, 1.3, 4.2) × the quest's work a person × 10 gold ÷ number of its goods ÷ the good's worth ÷ `BattleItemUpkeep` (1 + 0.1 a tier step of the Arsenal), rounded **up** to a tenth, at least 0.1. *Tier 1, quest work 9, a good worth 10 gold, Arsenal at tier 3: 30 ÷ 10 ÷ 1.2 = 2.5.*
- Refused when the stock doesn't cover it after the others' items.

| Tier | Items | Effect (`P.items`) |
|---|---|---|
| 1 | Climbing rope; Whetstone; Padded jack | +25 points on every check; +15% damage; +15% HP |
| 2 | Map; Healing draught; Smelling salts | doubles every check's chance, rope included; once under 50% HP heals 30%; once stands up at 10% HP without injury |
| 3 | twelve, each against one quest mod | that mod is off and +25% damage to its foes; a ward takes 47% less of its element; a bomb breaks the skin, then hits all every 2 seconds |
| 4 | four, each against one elite mod | the mod is softened (Undying rise at 35%, Ironclad take 26% less, Frenzied +35% speed, Herculean +35% damage); +82% damage |

## 11. Changed from v5

- "Forget a skill" needs three skills of 1½★ or more.
- Names on the screen are plain ("Risky star", "Forget a skill", "Cooking book"); each star has its own picture.
- The automatic hunt with reroll orbs is gone (2338).
- What a use would change is shown on the person first; using is one flow and ends in "Use".
- The Relic Room's page also uses the orbs, by the same command.
- v5 counts gained items by rarity only; Prestige needs each item in each rarity.
- The AI may give a new attack its name, but not its move or mods: they are shown at once.

## 12. Doesn't fit yet

Nothing.

## 13. Questions for the designer

None.
