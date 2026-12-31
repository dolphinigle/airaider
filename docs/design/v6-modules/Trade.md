# Trade

*On paper, before any code (E-0752). What a page holds: [README.md](README.md). Where a line and [v6-rules.md](../v6-rules.md) disagree, the rules win. "v5 `x`" means a file in `v5/src/engine`; "`P.x`" a key in its `params.ts`. A bare number is a point of D-1103. Amounts are written in plain units here and stored in hundredths.*

Uses: Core, Calendar, Stock, Units, Fort, Work, Relics, Captives, Finds, Quests, Factions.

## 1. In one sentence

Gold for goods at the Market, and goods, a merc's week, a relic or a captive for gold: the requests of the Contracts Office and the sale of captives.

"Loans" are mercs lent out for a week. Nobody lends money in this game.

## 2. Owns

| Part or table | Fields | Why it is kept |
|---|---|---|
| `Requests` (by id) | place (goods, loan, captive, or extra); kind (goods, loan, captive, relic); who asks (an ordinary asker, or the id of a deal in Factions); what is asked; what is paid: gold, share on the thing's price, loot already drawn; the week it was dealt, its last week; open, promised, done, let go | drawn once by dice, shown for weeks |
| `Delivery` (by request) | the goods set aside | paid at End week, can be taken back (2221) |
| `Loan` (by request) | the merc, the pay for this merc | the same. The absence itself is a `Duty` in Work |
| `Sale` (by captive or relic) | to a request, or to the Captive Market; the price then | the same |
| `Aim` (by request) | the captive that is trained for it | the player's choice, holds for weeks |

What each asks for:

| Kind | Asked |
|---|---|
| goods | one good, how many |
| loan | one skill, at least this level |
| captive | fully trained; one skill at least this star (an extra one: this level); a harder one also a trait, a sex or a people |
| relic | any relic of one type |

**Not here:** which goods were ever made, and in which week first (Work); a captive's price, training, order of training and marks "train", "sell", "hold" (Captives); a relic's price (Relics); selling items at half (Items).

## 3. Commands

| Command | Refused when | Costs | Taken back |
|---|---|---|---|
| `BuyGoods(goods, each with how many)`: a whole basket is one command, paid whole or refused whole *(Claude's)* | no Market; the Market is shut this week; the stall never sells it; its tier isn't open; the company hasn't made it before this week; not a whole number of 1 or more; gold below 0; not enough gold | price, rule 3; at once | no |
| `BuyMissing(for: a command with a cost, such as Fort's Build)` | the Market doesn't sell now; gold below 0; the cost needs more Prestige than is free; nothing is missing; a missing good isn't on the stall; not enough gold for the cost and the goods together | the goods missing, each rounded up to whole gold; then carries out that command, in the same step | as that command |
| `StockUp(a week's use)` | no Market; shut this week; not in the weeks before the shut season; nothing is missing; no gold for even one | goods for 4 weeks of use, each as far as the gold goes, never into debt (1520). The week's use is handed in by the view, from Week's `Forecast` *(Claude's: Trade stands below Week)* | no |
| `Deliver(request)` | not open; not enough free goods | sets the goods aside | `KeepGoods`, until End week |
| `Lend(request, merc)` | not open; not a merc of ours; skill below the asked level; in the planned squad; on another loan; leaving or retiring this week; ill in bed or resting. *Manpower refuses nothing here: over the limit, End week waits (1121)* | the merc is away the whole week | `KeepHome`, until End week |
| `HandOver(request, captive)` | not open; not fully trained; skill below the star; hasn't the trait; escaped; already promised | the captive, at End week | `Keep`, until End week |
| `HandOver(request, relic)` | not open; wrong type; already promised | the relic, at End week; whoever holds it keeps it until then | `Keep`, until End week |
| `AimAt(request, captive)` | not open; fits not even when trained; already fully trained; escaped; being converted | puts the captive first in the training; one captive for one request; a mark "don't train" goes | `AimAt(request, nobody)` |
| `LetGoRequest(request)` | not open or promised; less than 10 gold | 10 gold. A new one comes next week | no |
| `SellCaptive(captive)` | no Captive Market; not fully trained; escaped; promised to a request | the captive, at End week | `Keep`, until End week |

**Nothing else sells:** no merc, no thrall (a thrall goes back to captive first, 1234), no good, no unopened recruit or captive (1684).

**Warned, not refused:** the lent merc's job stands empty, their lesson pauses.

## 4. Calls

| Call | Does | Who asks |
|---|---|---|
| `AddRequest(kind, extra reward, weeks)` | one request beside the places, with a sure reward | Events |
| `Forget(unit)` | a promise falls when its merc or captive is gone | own ear for `UnitLeft` |
| `SalesDone`, `LoansPaid`, `RequestsLapse`, `DealRequests` (change) | part 8 | Week |

**Effect** for the shared language: `AddRequest`.

Trade forbids from above: training, converting, moving, dismissing or retiring somebody promised for this week; spending goods set aside is refused by Stock itself.

## 5. Facts

| Tells | With |
|---|---|
| `GoodsBought` | good, how many, gold |
| `RequestDealt`, `RequestLapsed`, `RequestLetGo` | the request |
| `GoodsDelivered` | request, good, who asked, pay |
| `LoanWorked` | request, merc, skill, pay, XP |
| `CaptiveHandedOver`, `CaptiveSold` | captive, star, gold. The first 5★ one through a request is news of its own (3509) |
| `RelicHandedOver` | relic, gold |
| `MarketShuts`, `MarketOpens` | the week; said 3 weeks ahead, by `DealRequests` |

**Hears from below:** `UnitLeft`, `RelationBegan` (its first work, Factions rule 16: it settles at once whether the office can bring it in `DealRequests`; if not, it calls Factions' `WorkAsQuest`), `BuildingBuilt` (the office deals at once; the dealing is an `Unseen` part of it). Trained captives need no ear: `SalesDone` looks at everybody who is fully trained and aimed at or marked "sell" (Captives' `IsTrained`, `MarkOf`).

## 6. Numbers others may raise

| `Stat` | Basis | Limits | Who raises it today |
|---|---|---|---|
| `StallPrice` (whom: a good) | rule 3 | never below 1 gold for the whole purchase *(Claude's)* | the Winter Stall in winter: times 2 |
| `StallOpen` | 1; in winter 0 | 0 or 1 | the Winter Stall: +1. v6's events have none that shuts it |
| `RequestPlaces` (whom: goods and loans; captives) | 1 each | none | the upgrades *Second Offer* and *Second Request*: +1 each, at tier 2 |
| `RequestBonus` | rule 9 | not below 0 | the office's Effectiveness, by the formula |

**What Trade raises in others:** nothing.

## 7. Worked out

| Value | Of |
|---|---|
| `OnStall(good)` and, if not, why and what opens it | tier, first made, season |
| `Price(good, how many)` | rule 3 |
| `Missing(cost)` | the goods and gold for `BuyMissing` |
| `ShutIn` | weeks until the Market shuts, 0 when none within 3 |
| `Bonus` | the office's bonus now, and its reasons |
| `Fits(request)` | who could go, who could be handed over, who fits once trained, and in how many weeks |
| `Pay(request, unit)` | what this merc or captive would bring |
| `Promised(unit)`, `ComingGold` | for the "End the week?" page and the forecast |

## 8. In the week

| Step | What | After | Dice |
|---|---|---|---|
| `SalesDone` | goods go, captives and relics leave, gold comes, favour is paid | the week's work and training (`ClassroomTrains`), so a captive ready this week still goes | loot was drawn when dealt, so no |
| `LoansPaid` | gold, loot, skill XP; the request is done | everybody's XP for the week | no |
| `RequestsLapse` | those whose last week this was go | the old week's end, before Records' `CloseWeek` | no |
| `DealRequests` | each empty place gets one | Quests has its board; Events has opened the week | yes |

`SalesDone` and `LoansPaid` are home steps: the forecast shows the gold. The week's work comes before `SalesDone`, so goods set aside can't be used up by it; and what this week makes can't be promised yet.

## 9. Content

| Table | Fields | Where today |
|---|---|---|
| Goods | tier, value, family on the stall (or none: never sold), sold from the start | v5 `data/balance.json` (each of the 121 is worth 0.19 WP), `P.quest.stallBasics` |
| Markup by tier | 2, 3, 4, 5 | `P.quest.goodsMarkup` |
| Office by tier | highest tier of goods asked, kinds | `P.contracts.byTier` |
| Bonus by level | 21 numbers, WP | `P.contracts.surplusWp` |
| Pay for goods by tier | 1.25, 1.5, 2, 2.5 | `P.contracts.supplyMult` |
| Captive requests | highest star asked by tier, shares | `P.broker` |
| Askers | name, picture | v5 `data/quest-givers.json` |

Abilities in a building's row: `SellsGoods(up to its tier)`, `OpenInWinter(times 2)`, `DealsRequests`, `CaptiveRequests` (the classroom that lets them come), `SellsCaptives`.

## 10. Rules and tests

Every worked example is worked out by hand from v5's code and numbers. The peg is 10 gold a WP (`P.base.wpToGold`), so a good is worth 1.9 gold.

**The Market**

1. **It sells goods up to its own tier.** It can be built from the start. (1294, 2798) *Test:* a tier 2 Market: a tier 3 good is refused with "tier 3 opens it".
2. **A good is sold from the week after the company first made it;** water, vegetables, wood, hides and stone from the start. (1294, 1357) *Test:* first bread in week 7: refused in week 7, sold in week 8.
3. **Price = how many × value × 10 × the tier's markup 2 / 3 / 4 / 5, rounded once to whole gold.** Nobody bargains. (1497; `stallCost`) *Test:* 10 of a tier 2 good: 10 × 1.9 × 3 = 57 gold. 3 wood: 3 × 1.9 × 2 = 11.4, so 11.
4. **Shut in winter, all 4 weeks,** said 3 weeks before. **With the Winter Stall (tier 4) it is open, everything at twice the price.** (1497, rules "Already in v5") *Test:* 10 of a tier 2 good in winter: refused; with the stall 114 gold.
5. **`BuyMissing` buys exactly what a cost lacks,** parts of a unit too, each good rounded up. (643, D-1157) *Test:* 1.40 stone missing: 1.4 × 1.9 × 2 = 5.32, so 6 gold.
6. **`StockUp` buys 4 weeks of what the company will use in the first shut week,** when the season stops its own gathering too, less what it has, of the goods the stall sells. (1520)

**The Contracts Office**

7. **It needs the Map Room. It gives every request, also those for captives; none for captives before the Obedience Classroom stands** *(Claude's: and a Prison)*. (2437, 2798)
8. **One place at tier 1. The tier 2 upgrade adds a second; then one is always goods and one always a loan.** Captive requests have places of their own: one, and a second by the upgrade that v5 has at the Broker's Hall. Goods asked: up to the office's tier; loans from tier 2. (1164, 2437, 3274, 1669) *Test:* two places, the loan is done: the new one is a loan.
    With one place at tier 2 or higher, goods and loan are even. (`kindWeights`)
9. **The bonus S = the level's bonus × (1 + the office's Effectiveness) / (1 + the Effectiveness expected at that level).** The level is that of the week's quests (Quests' `WorldLevel`), the Effectiveness Work's `EffectivenessOf`. (D-1019; `officePay`) *Test:* level 9, 4.3 WP, Effectiveness 16% as expected: 4.3 WP = 43 gold. At 32%: 4.3 × 1.32 / 1.16 = 4.893, so 49 gold.
10. **Goods:** something the company makes, has or builds with. How many: S / (pay − 1) / value, at least 1. Pay: value × 1.25 / 1.5 / 2 / 2.5 by the good's tier. (D-1025, D-1085; `dealSupply`) *Test:* S 4.3, a tier 2 good: 4.3 / 0.5 / 0.19 = 45.3, so 45; 45 × 1.9 × 1.5 = 128.25, so 128 gold.
    **70% of it is paid in gold, the rest is loot** at an easy quest's odds, drawn when the request is dealt and shown. (D-1097; `stampPay`) *Test:* 128: 90 gold and loot worth 38.
11. **A loan:** the skill of one of our mercs at random, at a level from 1 to theirs, and with 35% one higher (nobody may fit). It pays the merc's own week and S: (1 + 0.5 × (level − 1)) × (1 + expected Effectiveness) × 10 + S. **Whoever is better than asked brings the pay of their own level.** (D-1019, D-1177; `loanOver`) *Test:* level 9 asked and sent: 5 × 1.16 × 10 = 58 + 43 = 101 gold. A level 11 merc: 6 × 11.6 = 69.6, so 70 + 43 = 113.
    Skill XP: a normal week's at the asked level (`organicXp`), by Units' `GiveXp`. The merc is away the whole week and back at the job after it.
12. **A captive:** a skill at 1.5★ or more, never Intimidation; at most 1.5 / 2 / 2.5 / 3★ by the tier the level belongs to. 60% are made after a captive we hold. One in three is harder and asks a trait too. It pays the captive's price × 1.1 + S, harder × 1.2 + S. (1659 to 1686; `P.broker`) *Test:* a 3★ captive (300 gold), S 43: 373; harder 403.
13. **A request stands 5 weeks, one more or less by dice.** The week it came counts. (1120, 1172) *Test:* dealt in week 10 with 5: the last week is 14.
14. **Letting one go costs 10 gold; its place is empty until next week.** (1120)
15. **From a faction** (Factions rules 14 to 20), the bonus S comes as loot from the faction's own table: goods pay their value in gold and S as loot; a loan its week in gold and S as loot. It leans to the faction's goods and skills, 5 times. Favour comes when it is paid. (398, 402, 403)
16. **Only relations bring these:** a Trade war or alliance asks for a relic of a type we have (its price + S as loot); a Cold war or Spy alliance buys a captive with a skill level and a trait (price + S as loot). (390, 391, D-1137)
17. **A conflict's first work comes even if all places are taken:** one more for that time. (1333)

**Selling, and End week**

18. **Goods, captives and relics leave at End week, the gold comes then, and until then all can be taken back.** The goods are set aside at once. (2221) *Relics: Claude's, as the same kind of request.* *Test:* 45 of 50 bread promised: 5 are free; taken back, 50 are.
19. **A captive ready this week and aimed at a request is handed over the same End week;** one marked "sell" goes to an open request that it fits and that pays more, without being aimed at it (3459; Captives, "Train, then sell"), else it is sold at its whole price if a Captive Market stands. A request comes first. (1669, 1681; `hallWeek`)
20. **If the lent merc has left the company before the pay,** nothing is paid and the request is over. (v5 `resolveContracts`) Dismissing them is refused while they are lent (section 4), so only something else can take them.
21. **A request has no text:** it shows who asks, what, what for. (2598)
22. **Work asked by a fact comes at once:** when the office is built in the middle of a week, its places are filled that week. (v5 `dealBoard`)

## 11. Changed from v5

- Paid at once: now at End week.
- The Broker's Hall gave the captive requests; now the office. Training stays with Captives.
- Both kinds at random: now one of each.
- Research opened the office, a lack of Prestige darkened it: neither exists.
- Prices of single weeks and "Market closed" as an event: no event of the new list has them.
- Sales of relics and of items at half price: with Relics and Items, not here.

## 12. Doesn't fit yet

Nothing. "Not in the planned squad" is Work's `Duty` of the kind *planned*; which goods were ever made, and since when, is Work's `EverMade`, `FirstMadeIn`.

## 13. Questions for the designer

None. *(Settled: the office gives out captive requests too, so both second places are its upgrades (1669, 2437). The classroom needs a Prison and the last Prison can't be demolished, so a captive request without one can't happen. Claude's: the Market says 3 weeks ahead that it will shut (1497).)*
