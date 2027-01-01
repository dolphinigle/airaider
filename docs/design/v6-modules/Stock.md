# Stock

Uses: Core. "(n)" is a point of D-1103. `P.…` is a key of `v5/src/engine/params.ts`. *(Claude's)* marks what I settled for the builder.

## 1. In one sentence

It holds everything the fort has in an amount: gold, goods, Prestige and each faction's favour. It takes, gives, sets aside, and lets things spoil.

It does not know what an amount is for. How Prestige is earned stands in Prestige, how favour fades in Factions, what a good sells for in Trade.

## 2. Owns

**An amount's name** (`Holding`): gold, Prestige, a good (key), or the favour of a faction (comes with Factions). One type for all, so a `Cost` can name any of them.

| Table, part | Fields | Why kept |
|---|---|---|
| **Table `Held`**, by `Holding` | `Amount`, hundredths. Gold is always whole | the thing itself. No row is 0 |
| **Table `SetAside`**, by its number | `Kind`, what and how much (one or more), for whom (a `Line`) | who holds what can't be worked out from the sum |
| **Tables `ThisWeek`, `LastWeek`**, by `Holding`: a `BookPage` | `Made`, `Used`, `Wanted`; and every `Entry` (how much more or less, and why) | Work's Auto and the forecast need a whole week's use, which nothing else remembers; the entries are the "why" list of a good. Two weeks, then they go *(Claude's)* |

**The two kinds of `SetAside`:**

| `Kind` | What it means | Example |
|---|---|---|
| `InUse` | still counted as held, but not free | Prestige of a tier, a good's unlock, a toggle, a gold level |
| `Promised` | taken out of what is held, waiting for End week | goods for a delivery (2221) |

So `Free` = held − in use, and may be below 0 for Prestige: that is the shortfall.

## 3. Commands

None. A purchase is the command of the module that sells, added with Stock's `to.Sells(check, price, why, run)`: what the button shows is what is checked, and what is checked is what is paid.

## 4. Calls

**On a `Reading`:** `Held`, `InUse`, `Free`, `HeldShare`, `WorthInGold(good)`, and

| Call | Who asks | What |
|---|---|---|
| `Lacks(cost)` | the screens, `BuyMissing` | what is missing: a list of (what, needed, free). Empty: it can be paid |
| `CantPay(cost)` | every command's check | the one `Refusal` "Short of bread, wood", or nothing |

**On a `Change`:**

| Call | Who asks | What |
|---|---|---|
| `Pay(cost, why)` | every command | takes gold and goods, sets the Prestige part aside as `InUse`; gives back that row's number |
| `Release(number)` | Fort | the Prestige is free again |
| `Gain(what, amount, why)` | Items, Relics, Finds, Quests, Trade, Events | more |
| `Make(good, amount, why)` | Work | the same, and it counts as made |
| `Use(good, amount, wanted, why)` | Work, Needs | takes it, counts it as used, and notes what would have been used if there had been enough |
| `Take(what, amount, why)` | Quests (battle items), Trade | exactly this much; a mistake of the program if it isn't there |
| `TakeUpTo(what, amount, why)` | Events (raid, debt) | what there is, at most this much; says how much it got |
| `Owe(gold, why)` | Needs (wages) | the only call that takes gold below 0 |
| `Promise(amounts, for whom)`, `TakeBack(number)`, `Deliver(number)` | Trade | set goods aside; put them back; let them go for good |
| `SetHeld(what, amount)` | Prestige (counted anew each week), Factions (favour), NewGame | Prestige may be set lower than what is in use; favour may go below 0 |

**A step:** `GoodsSpoil` (part 8).

**The language `Cost`** (Stock alone): a list of `pays` (gold, goods) and `holds` (Prestige). In content it is written out whole. Nothing works out a price from a tier in code, except the few that grow by a rule (a floor, a room, a tile, a gold level: Fort). *(Claude's: the balance tool writes the rows.)*

**Words it adds:** effects `Gain`, `TakeUpTo`; conditions `RunsLow` (a good that runs out within 2 weeks at last week's rate), `SomethingRunsLow` (any good) and `HasPile` (20 weeks of its use or more), both from `Book` (v5 `events/list/when.ts`).

## 5. Facts

**Tells:** `Spoiled(list, the gold in it)`, `RanOut(good)` when work or needs use the last of it, `FellInDebt`. Not every plus and minus: those are entries of the book. *(Claude's: a fact a payment would be thousands in a year.)*

Records hears all three.

**Hears:** nothing. Stock knows only Core.

## 6. Numbers others may raise

| `Stat` | Of | Basis | Limits | Raised today by |
|---|---|---|---|---|
| `Keeping` | the whole stock | 100% | never under 100% | Fort, from content: the Warehouse's tiers (+10% each above the first) and Guild Vaults (+10% a level, 8 at most) |

The spoiling rate is **divided** by it: with 150% a third less spoils.

## 7. Worked out

- `HeldShare`: Prestige held ÷ in use, at most 100%; 100% when nothing is in use. Needs asks it; whether a week of grace covers it, Prestige decides.
- `SpoilRate(holding)`, `WillSpoil(holding)`: with today's stock, for the details.
- `ThisWeek(good)`, `LastWeek(good)`: the page of the book, with its entries in order for the goods bar. **How much of a good is needed is `Wanted`,** never less than `Used` (1232: a short good's use stops at what was there). A toggle or a tile that found nothing of it still says how much it wanted, a tile as if nothing had been short and the tiles before it had taken their work.

**Not here:** "lasts 3 weeks" and "buy a week more" come from Week's forecast, in Views.

## 8. In the week

| Step | Before it | Dice |
|---|---|---|
| **`GoodsSpoil`:** goods and gold, then the book is closed: this week becomes the last one, a new one begins *(Claude's: in one step)* | all work, needs, wages, pay, deliveries | no |

What factions send after it (`LanesFill`) is in the new week's book and doesn't spoil today.

## 9. Content

| Table | Fields | Today | Path in v6 |
|---|---|---|---|
| `Good`, 121 rows | name, tier 1 to 4, perishable or not, is it food, does it wear out instead of being eaten, worth in WP, look | [goods.txt](../goods.txt); `v5/src/engine/data/ledger.json` (`goods`), `balance.json` (`value`) | `content/stock/goods` |
| `StockNumbers`, 1 row | gold shrinks 2.3%, goods 0.575%, perishable 3.45%; 10 gold a WP; "runs low" 2 weeks, "a pile" 20 | `P.base.decay`, `P.base.wpToGold` | `content/stock/numbers` |

- Every good is worth 0.19 WP today, so 1.90 gold. Keep the field: it is rebalanced.
- Perishable: vegetables, grain, fruit, eggs, milk, meat, fish, mushrooms, tea, gruel, soup, meal, bread, cheese, feast, roast, sweets, juice, grog, mead, beer, wine, mulled wine, liqueur.
- Wears out: woodenware, pottery, glassware, iron tools, steel tools (`P.base.durableGoods`). Today they are used up as fast as any (`durableRate` 1); they only never count as eaten.
- The start (200 gold, 35 vegetables, 25 water, 30 wood, 10 clay; 1277) is NewGame's.

## 10. Rules and tests

All numbers worked out by hand from the code.

**Nothing limits how much is held.** (stock.ts and actions.ts know no limit)

**A purchase needs every part of its price; nothing is taken when one is missing.** (rules.ts `shortOf`, `pay`; "a refusal costs nothing", v6-build.md) Test: an extension costs 15 gold and 4.21 wood. With 15 gold and 4.20 wood: refused, "short of wood", both amounts as before. With 4.21: 0 gold, no row for wood.

**A price of 0 is always covered,** even with Prestige short or gold in debt. (rules.ts:43 `prestigeCovers`; D-1101 point 7) Test: 5 Prestige held, 8 in use, −30 gold; a purchase that costs only 2 wood goes through; one that holds 3 Prestige doesn't.

**Prestige is not spent, it is held.** (prestige.md; 2793) Test: 20 held, nothing in use. A tier-2 toggle holds 10: held 20, in use 10, free 10. Undone: free 20 (3738).

**Prestige held can fall below what is in use.** Nothing is lost or switched off for it (1291). Test: 40 in use, 30 counted this week: free −10, `HeldShare` 75%.

**Only wages take gold below 0.** (D-0298; roster/index.ts:1468 `payWages`) Test: 3 gold, wages 8: −5, `FellInDebt`. An event that takes 50 from 20 gold takes 20.

**In debt, nothing that costs gold can be bought.** (follows from the check) Test: −5 gold, a tile at 10: refused, short of 15.

**What is promised is gone from the stock at once and comes back whole when taken back.** (2221) Test: 40 bread, a delivery of 25: 15 held; the needs can use only those 15. Taken back: 40. *Promised goods don't spoil (Claude's: in v5 they were gone at once).* 

**Goods spoil in whole units, rounded down, so a small stock never does.** (1171; decay.ts:29)

| Held | Rate | Without Warehouse | `Keeping` 150% (tier 4, two Guild Vaults) |
|---|---|---|---|
| 100 vegetables | 3.45% | 3.45 → 3 | 2.30 → 2 |
| 28 vegetables | 3.45% | 0.97 → 0 | 0 |
| 29 vegetables | 3.45% | 1.0005 → 1 | 0 |
| 100 wood | 0.575% | 0.58 → 0 | 0 |
| 174 wood | 0.575% | 1.0005 → 1 | 0.67 → 0 |
| 1,000 gold | 2.3% | 23 | 15.33 → 15 |

> The calculation is held × rate ÷ `Keeping` in one go: multiplied first, divided once, rounded **down**. It is one of the few places that don't round half up.

**A debt doesn't grow, and neither Prestige nor favour spoils.** (decay.ts:31, :46) Test: −100 gold stays −100.

**The rate counts once for each good, not for each set-aside row.** Test: 60 vegetables held, 40 more promised: only 60 can spoil, 2.07 → 2.

**The why list adds up.** Test: after any week, for each good: last week's amount + all its entries = this week's amount, to the hundredth.

**Order of ids.** `GoodsSpoil` goes through the goods by key, so the same game gives the same list.

## 11. Changed from v5

| v5 | v6 |
|---|---|
| Gold, goods, Prestige and favour were four different things; favour hid among the goods under a special name | one `Holding` |
| Decimals; amounts under a billionth swept to 0 | hundredths; no sweeping |
| Prestige in use was a list of purchases with an "efficiency" each (dimming) | rows of `SetAside`; nothing dims (1291) |
| `repriceEntries`: old purchases priced anew when a save loads | gone |
| Packed battle items were only checked, and drawn first at End week | the same: Quests takes them when the squad leaves (`SquadLeaves`), before anything else uses goods. Not set aside before |
| Selling and delivering paid at once | promised at once, paid at End week (2221) |
| The Warehouse's name in the spoiling | any building with the bonus on `Keeping` |
| The food group, the basic needs' ration goods, "made at", "used at" | field of the good; Needs; Work's and Fort's values |

## 12. Doesn't fit yet

Nothing.

## 13. Questions for the designer

None.
