# Items

Uses: Core, Stock, Units, Fort. Point numbers in brackets are D-1103's. `P.…` is a key of `v5/src/engine/params.ts`.

## 1. In one sentence

The Inventory: things that are used up on a person or a relic; and the catalogue of battle items, which are never owned, only packed.

## 2. Owns

**Table `Stack`,** one row for each different item held.

| Field | What | Why kept |
|---|---|---|
| `Item` | kind and form, one key ("raise, specific") | |
| `Star` | half stars, 2 to 10; none where the item has no star | |
| `Skill` | only for a form tied to one skill | rolled when the item was won |
| `Count` | whole | |

Same item, star and skill: one row. At 0 the row goes.

**Part `ItemCounts`:** `Uses` (whole; numbers the dice of each use, so loading a save gives the same result) and `Gained`, by item, star and skill (whole; Prestige's Port counts the different items gained, each rarity by itself, 2995).

Not here: a squad's packed battle items. They are part of the plan for a quest (Quests).

## 3. Commands

| Command | Refused when | Cost | Taking back |
|---|---|---|---|
| `UseItem` on a target, with a choice where there is one (skill, injury) | no such item; its page isn't open; the target is refused by the table in part 10 | one of the item | no |
| `SellItem` | no such item; its page isn't open | gives gold | no: gold at once, the general dialog asks first (315) |

- **Its page is open:** for the two orbs the Relic Room stands; for all others the Warehouse stands (3845). Written as an ability of the building, "opens the inventory", "opens the relics".
- Items won before that are kept.
- Both only while planning.
- `Choices` gives **every** target with what would happen, or the reason in two or three words. The page shows the refused ones pale, below.
- Where chance decides, the targets show **everything that can come** with its chance, never the result.

## 4. Calls

| Call | Who asks |
|---|---|
| `GiveItem(change, item, star, skill, count)` | Finds (loot, chests), Prestige, Events |
| `GiveDrawnItem(change, order, dice)`: one item between two rarities | Prestige, the Warehouse's gift. An `Unseen` part of the step that asks |
| `ValueOf(item, star)`, `RarityOf(item, star)` | Finds |
| `BattleItemsOpen`, `MayCarry(unit, item)`, `Upkeep(item, questWork)` | Quests, Fight |

Effect for the shared language: `GiveItem`. Condition: none of its own; a target is checked by Units' words (`HasSkill`, `IsHurt`).

## 5. Facts

**Tells:** `ItemGained`, `ItemUsed` (item, target, what came of it), `ItemSold`.

**Hears:** Fort `BuildingBuilt`: the first time the one that opens the Inventory stands, it gives one Uncommon item (`P.inventory.giftTier`), once a game, from its own dice (`Unseen`: a preview of the building doesn't show which).

## 6. Numbers others may raise

| `Stat` | Basis | Raised today by |
|---|---|---|
| `BattleItemUpkeep` | 100%. The goods an item takes are **divided** by it | Fort, from content: the Arsenal's tiers (+10% each above the first) |

## 7. Worked out

- `Targets(item)`: who and what, allowed or not and why, what would change.
- `Value`, `SellPrice`, `Rarity`.
- `OpenBattleItems`, and for each who may carry it.

## 8. In the week

No step. The goods battle items use are taken by Quests as the squad leaves (`SquadLeaves`), before anything at home uses goods; `Upkeep` says how many.

## 9. Content

| Table | Fields | Today |
|---|---|---|
| Items (16 kinds) | stars it comes in, whether it is for a single skill, name, worth of each star (`balance.json`); with task 3.10 its effects and whom it may be used on | `v5/src/engine/inventory/index.ts` `FAMILIES`; names and pictures E-0711, E-0670 |
| Value by level | 21 numbers | `P.loot.easyReward` |
| Level by item and star | | `P.loot.itemLevel` |
| Battle items (22) | tier, who may carry, goods, effects, what it answers, what unlocks it | `v5/src/engine/data/battleItems.ts`, numbers in `P.items` |

An item's row holds a list of **effects** of the shared language and a **condition** on the target. The effects of today's sixteen: `RaiseStar`, `LowerStar`, `AddSkill`, `ForgetSkill`, `GiveXp`, `MoveAttribute`, `Heal`, `DealAttack` (Units), `RerollRelic`, `ExaltRelic` (Relics). An effect brings its own check and its own list of targets, so Items runs an orb without knowing what a relic is. The code knows no item by name. Which rarity gives which item is Finds' table (`P.loot.rows`).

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
| **Reroll orb** | relic (Relics decides) | all its effects are drawn again (`RerollRelic`) |
| **Exalt orb** | relic with a free place | one more effect (`ExaltRelic`) |

**Examples**

- *Raise Cooking 3★ on Cooking 2★ level 7: 2½★, still level 7. On Cooking 3★: refused, "already 3★".*
- *Risky star 4★ on Magic 2★: up to 2½★, or stays at 2★ (its least).*
- *Forget a skill on somebody with Melee 3★ (main), Cooking 2★, Lore 2★ and the two common ones: Cooking or Lore, 50% each. With only Melee and Cooking: refused, "fewer than three skills".*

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
