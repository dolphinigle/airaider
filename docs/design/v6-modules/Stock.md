# Stock

Uses: Core. "(n)" is a point of D-1103. `P.…` is a key of `v5/src/engine/params.ts`. *(Claude's)* marks what I settled for the builder.

## 1. In one sentence

It holds everything the fort has in an amount: gold, goods, Prestige and each faction's favour. It takes, gives, sets aside, and lets things spoil.

It does not know what an amount is for. How Prestige is earned stands in Prestige, how favour fades in Factions, what a good sells for in Trade.

## 2. Owns

**An amount's name** (`Holding`): gold, Prestige, a good (key), or the favour of a faction (key). One type for all four, so a `Cost` can name any of them.

| Table, part | Fields | Why kept |
|---|---|---|
| **Table `Held`**, by `Holding` | `Amount`, hundredths. Gold is always whole | the thing itself. No row is 0 |
| **Table `SetAside`**, by its number | what, how much, `Kind`, for whom (a `Line`) | who holds what can't be worked out from the sum |
| **Table `Book`**, by `Holding` and week (this one, the last one) | `Made`, `Used`, `Wanted` in hundredths | Work's Auto and the forecast need a whole week's use, which nothing else remembers |
| **Table `Entry`**, by number, this week and the last | what, how much (plus or minus), who (`Line`), how much was wanted | the "why" list of a good. Two weeks, then it goes *(Claude's)* |

**The two kinds of `SetAside`:**

| `Kind` | What it means | Example |
|---|---|---|
| `InUse` | still counted as held, but not free | Prestige of a tier, a good's unlock, a toggle, a gold level |
| `Promised` | taken out of what is held, waiting for End week | goods for a delivery (2221) |

So `Free` = held − in use, and may be below 0 for Prestige: that is the shortfall.

## 3. Commands

None. A purchase is the command of the module that sells. Stock only checks and pays its cost.

## 4. Calls

| Call | Who asks | What |
|---|---|---|
| `Lacks(cost)` | every command's check | what is missing: a list of (holding, needed, free). Empty: it can be paid. This is the one `Refusal` "short of" |
| `Pay(change, cost, why)` | every command | takes gold and goods, sets the Prestige part aside as `InUse`; gives back that row's number |
| `Gain(change, holding, amount, why)` | Work, Quests, Trade, Events | more |
| `Take(change, holding, amount, why)` | Work, Needs, Quests (battle items) | exactly this much; a mistake of the program if it isn't there |
| `TakeUpTo(change, holding, amount, why)` | Needs, Events (raid, debt) | what there is, at most this much; says how much it got |
| `Want(change, good, amount)` | Needs, Work | notes what would have been used if there had been enough |
| `Owe(change, gold, why)` | Needs (wages) | the only call that takes gold below 0 |
| `Promise(change, amounts, for whom)`, `Return(change, number)`, `Deliver(change, number)` | Trade | set goods aside; put them back; let them go for good |
| `Release(change, number)` | Fort | the Prestige is free again |
| `Set(change, holding, amount)` | Prestige (counted anew each week), Factions (favour), NewGame | |
| `Spoil(change)`, `CloseBook(change)` | Week | part 8 |

**The language `Cost`** (Stock alone): a list of `pays` (gold, goods) and `holds` (Prestige). In content it is written out whole. Nothing works out a price from a tier in code, except the few that grow by a rule (a floor, a room, a tile, a gold level: Fort). *(Claude's: the balance tool writes the rows.)*

**Words it adds:** effects *gain an amount*, *lose up to an amount*; conditions *holds at least*, *is in debt*, *Prestige is short*.

## 5. Facts

**Tells:** `Spoiled(list, gold)`, `RanOut(good)` when a good falls to 0 in the week's run, `FellInDebt`. Not every plus and minus: those are `Entry` rows. *(Claude's: a fact a payment would be thousands in a year.)*

**Hears:** nothing. Stock knows only Core.

## 6. Numbers others may raise

| `Stat` | Of | Basis | Limits | Raised today by |
|---|---|---|---|---|
| `Keeping` | the whole stock | 100% | never under 100% | Fort, from content: the Warehouse's tiers (+10% each above the first) and Guild Vaults (+10% a level, 8 at most) |

The spoiling rate is **divided** by it: with 150% a third less spoils.

## 7. Worked out

- `Held(holding)`, `InUse(holding)`, `Free(holding)`.
- `HeldShare`: Prestige held ÷ in use, at most 100%; 100% when nothing is in use. Needs asks it; whether a week of grace covers it, Prestige decides.
- `SpoilRate(holding)`, `WillSpoil(holding)`: with today's stock, for the details.
- `Why(good)`: this week's entries in order, for the goods bar.
- `UseOfLastWeek(good)`: the greater of `Used` and `Wanted` (1232: a short good's use stops at what was there, so its demand is what was wanted).

**Not here:** "lasts 3 weeks" and "buy a week more" come from the forecast (Week, Trade, Views).

## 8. In the week

| Step | Before it | Dice |
|---|---|---|
| **Goods spoil, then gold shrinks** (Week, step 22) | all work, needs, wages, pay, deliveries | no |
| **The book is closed:** this week becomes the last one, a new one begins *(Claude's: in the same step, after the spoiling)* | the same | no |

What factions send after it (step 23) is in the new week's book and doesn't spoil today.

## 9. Content

| Table | Fields | Today | Path in v6 |
|---|---|---|---|
| `Good`, 121 rows | name, tier 1 to 4, perishable or not, is it food, does it wear out instead of being eaten, worth in WP, look | [goods.txt](../goods.txt); `v5/src/engine/data/ledger.json` (`goods`), `balance.json` (`value`) | `content/stock/goods` |
| `StockNumbers`, 1 row | gold shrinks 2.3%, goods 0.575%, perishable 3.45%; 10 gold a WP | `P.base.decay`, `P.base.wpToGold` | the same folder |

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

**Order of ids.** `Spoil` goes through the goods by key, so the same game gives the same list.

## 11. Changed from v5

| v5 | v6 |
|---|---|
| Gold, goods, Prestige and favour were four different things; favour hid among the goods under a special name | one `Holding` |
| Decimals; amounts under a billionth swept to 0 | hundredths; no sweeping |
| Prestige in use was a list of purchases with an "efficiency" each (dimming) | rows of `SetAside`; nothing dims (1291) |
| `repriceEntries`: old purchases priced anew when a save loads | gone |
| Packed battle items were only checked, and drawn first at End week | the same: Quests takes them when the squad leaves (Week 1), before anything else uses goods. Not set aside before |
| Selling and delivering paid at once | promised at once, paid at End week (2221) |
| The Warehouse's name in the spoiling | any building with the bonus on `Keeping` |
| The food group, the basic needs' ration goods, "made at", "used at" | field of the good; Needs; Work's and Fort's values |

## 12. Doesn't fit yet

1. **A bonus that divides.** The languages know plus and times, the Warehouse divides (1 ÷ 1.5). *Smallest mend, taken above:* `Keeping` is a number that is raised by plain shares, and Stock divides by it.
2. **Very small inputs.** 0.0105 of something can't be held in hundredths. *Smallest mend:* a recipe's input is written as a `Share` of the unit made; the product is rounded once a tile (Work).
3. **Two rounding rules.** Core rounds half away from zero; spoiling rounds down to whole units. *Smallest mend:* one more function in `Rounding`, `DownToWhole`.

## 13. Questions for the designer

None.
