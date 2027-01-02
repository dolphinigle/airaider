# Trade

*Built on 1 January 2027 (6.3). What a page holds: [README.md](README.md). Where a line and [v6-rules.md](../v6-rules.md) disagree, the rules win. "v5 `x`" means a file in `v5/src/engine`; "`P.x`" a key in its `params.ts`. A bare number is a point of D-1103. Amounts are written in plain units here and stored in hundredths.*

Uses: Core, Calendar, Stock, Units, Fort, Work, Relics, Captives, Finds, Quests, Factions.

## 1. In one sentence

Gold for goods at the Market, and goods, a merc's week, a relic or a captive for gold: the side quests of the Contracts Office and the sale of captives.

"Loans" are mercs lent out for a week. Nobody lends money in this game. The player reads "side quest", and so does the code: `SideQuest` *(Claude's: a `Request` is one to the AI, in Asks)*.

## 2. Owns

| Part or table | Fields | Why it is kept |
|---|---|---|
| `SideQuests` (by id) | its board (`GoodsAndLoans`, `Captives`, `Extra`); what is asked; its week and last week; a number that says who asks (`Telling`); gold and loot, already drawn; the `Deal` if a faction asks; what is promised: goods set aside, a merc or captive, a relic | drawn once by dice, shown for weeks |
| `ForSale` | the captives put up at the Captive Market | taken back until End week |

A side quest that is done, over or turned down is dropped; the fact that tells of it carries it whole *(Claude's)*. The merc's absence is a `Duty` in Work, the captive's training one in Captives.

What is asked is a language of four (`Asked`):

| Kind | Asked |
|---|---|
| `AsksGoods` | one good, how many |
| `AsksLoan` | one skill, at least this level; and the Effectiveness expected when it came, by which it pays |
| `AsksCaptive` | one skill, at least this star and level; the share of the price it pays; a choosy one `Besides`: any condition of the shared language (a trait, a gender, a people, a background) |
| `AsksRelic` | any relic of one type |

**Not here:** which goods were ever made, and in which week first (Work); a captive's price, training, order of training and marks (Captives); a relic's price (Relics); selling items at half (Items).

## 3. Commands

| Command | Refused when | Costs | Taken back |
|---|---|---|---|
| `BuyGoods(goods, each with how many)`: a whole basket is one command, paid whole or refused whole *(Claude's)* | no Market; it is shut; its tier doesn't sell that; the company hasn't made it before this week; nothing, or not more than 0 of it; not enough gold | price, rule 3; at once | no |
| `BuyMissing(for: a command with a cost)` | nothing is missing; the Market doesn't sell a missing good; not enough gold for the cost and the goods together; and whatever that command is refused for | the goods missing, each rounded up to whole gold; then carries out that command, in the same step | as that command |
| `StockUp(a week's use)` | as `BuyGoods`; not in the weeks before the shut season; nothing is missing, or no gold for even one | goods for 4 weeks of use, each as far as the gold goes, never into debt (1520). The week's use is handed in by the view, from Week's `Forecast` *(Claude's: Trade stands below Week)* | no |
| `Deliver(side quest)` | over; promised already; not enough goods | sets the goods aside | `TakeBack` |
| `Lend(side quest, merc)` | over; not a merc; skill below the asked level; in the squad that was sent; on another loan; leaving this week; ill in bed or resting. *Manpower refuses nothing here: over the limit, End week waits (1121)* | the merc is away the whole week. Another one in their place: the first is free again | `TakeBack` |
| `HandOver(side quest, captive)` | over; they want somebody else (skill, star, level, `Besides`); on the run; in a lesson; promised to another; leaving | the captive, at the End week at which they obey. **Who doesn't yet is trained for it, before all others** and whatever their mark says *(Claude's: one command for both, as the player wants the same thing)* | `TakeBack` |
| `HandOverRelic(side quest, relic)` | over; another type; promised already; on the combinator | the relic, at End week; whoever holds it keeps it until then | `TakeBack` |
| `TakeBack(side quest)` | nothing is promised | no | |
| `TurnDown(side quest)` | over or promised; less than 10 gold | 10 gold. A new one comes next week | no |
| `SellCaptive(captive)` | no Captive Market; not fully trained; on the run; in a lesson; promised to somebody; leaving | the captive, at End week | `KeepCaptive` |

**Nothing else sells:** no merc, no thrall (a thrall goes back to captive first, 1234), no good, no unopened recruit or captive (1684).

**Warned, not refused:** the lent merc's job stands empty, their lesson pauses.

## 4. Calls

| Call | Does | Who asks |
|---|---|---|
| `AddSideQuest(order: kind, sure loot besides, weeks)` | one beside all places | Events |
| `TradeModule.SalesDone`, `LoansPaid`, `SideQuestsLapse`, `SideQuestsCome` (steps) | part 8 | Week |

**Effect** for the shared language: `AddSideQuest`.

Trade forbids for whoever or whatever is promised: dismissing, letting go, converting; selling the relic, putting it on the combinator, using an item on it. Retirement itself refuses somebody on loan; goods set aside are no longer among the free ones, so Stock refuses to spend them.

## 5. Facts

| Tells | With |
|---|---|
| `GoodsBought` | the goods, gold |
| `SideQuestCame` | its id |
| `SideQuestLapsed`, `SideQuestTurnedDown` | the side quest |
| `SideQuestDone` | the side quest as it stood (what was asked, who went, who asked), gold, and the relic that went. One fact for all four kinds *(Claude's)*. The first 5★ captive handed over is news of its own (3509): Records sees it here. **Condition** said of it, for a goal: `DeliveredGoods` (goods of such a tier) |
| `CaptiveSold` | captive, gold |
| `MarketShutsSoon`, `MarketOpens` | said 3 weeks ahead; said when it opens |

**Hears from below:** `UnitLeft`, `StandingChanged` (a promise falls; the side quest is open again), `SkillForgotten` (so does a loan for that skill), `RelationBegan` (rule 17), `BuildingBuilt` (rule 22; the dealing is an `Unseen` part of it). Trained captives need no ear: `SalesDone` looks at everybody who is fully trained and promised or marked "sell" (Captives' `IsTrained`, `MarkOf`).

## 6. Numbers others may raise

None. The bonus follows the office's Effectiveness, which is Work's `Stat` *(Claude's: a stat of Trade's own had nobody to raise it)*. **What Trade raises in others:** nothing.

## 7. Worked out

| Value | Of |
|---|---|
| `WhyNotSold(good)` | tier, first made, season |
| `StallPrice(good, how many)` | rule 3 |
| `MissingFor(command)`, `StoresFor(a week's use)` | the goods of `BuyMissing`, `StockUp` |
| `StallShutsIn` | weeks until the Market shuts; none when that isn't within 3, or never |
| `StallOpensIn` | weeks until it opens again, this one too; none when it is open |
| `StallTimes` | how many times as dear as in the rest of the year |
| `IsStocked(good)` | whether it is among its goods, be it shut or not |
| `BonusNow` | the office's bonus now |
| `PlacesOn(board)` | how many can hang there |
| `SideQuests`, `SideQuestOf(unit or relic)`, `IsForSale(captive)` | what stands, what is promised |
| `WhyNotLend`, `WhyNotHandOver` | who fits, and why others don't |
| `GoldFor(side quest, unit or relic)`, `XpOf(side quest)` | what this merc, captive or relic would bring |

## 8. In the week

| Step | What | After | Dice |
|---|---|---|---|
| `SalesDone` | goods go, captives and relics leave, gold comes, favour is paid | the week's work and training (`TrainCaptives`), so a captive ready this week still goes | loot was drawn when dealt, so no |
| `LoansPaid` | gold, loot, skill XP; the request is done | everybody's XP for the week | no |
| `SideQuestsLapse` | those whose last week this was go | the old week's end, before Records' `CloseWeek` | no |
| `SideQuestsCome` | each empty place gets one; the Market says when it shuts or opens | Quests has its board; Events has opened the week | yes |

`SalesDone`, `LoansPaid` and `SideQuestsLapse` are home steps: the forecast shows the gold, and what goes unanswered. The week's work comes before `SalesDone`, so goods set aside can't be used up by it; and what this week makes can't be promised yet.

## 9. Content

| Table | Fields | Where today |
|---|---|---|
| Goods | tier, value, sold from the start *(Claude's: "never sold" is gone; every good is made somewhere)* | v5 `data/balance.json` (each of the 121 is worth 0.19 WP), `P.quest.stallBasics` |
| Markup by tier | 2, 3, 4, 5 | `P.quest.goodsMarkup` |
| Office by tier | highest tier of goods asked, kinds | `P.contracts.byTier` |
| Bonus by level | 21 numbers, WP | `P.contracts.surplusWp` |
| Pay for goods by tier | 1.25, 1.5, 2, 2.5 | `P.contracts.supplyMult` |
| Captive side quests | highest star asked by tier, shares | `P.broker` |
| Askers | their names stand with those of the quests (`content/big/en/quests/askers.json`), people and each faction; `Telling` picks one | v5 `data/quest-givers.json` |

All single numbers: `content/trade/numbers.json` and `trade/numbers` in `balance.json`, by `tools/content/trade.py`.

Abilities in a building's or upgrade's row: `SellsGoods` (up to its tier), `SellsInWinter` (at twice the price; no purchase below 1 gold), `BringsSideQuests`, `MoreSideQuests` (one more place on a board: goods and loans, or captives), `TemptsCaptiveBuyers` (the classroom that lets them come), `SellsCaptives`.

## 10. Rules and tests

Every worked example is worked out by hand from v5's code and numbers. The peg is 10 gold a WP (`P.base.wpToGold`), so a good is worth 1.9 gold.

**The Market**

1. **It sells goods up to its own tier.** It can be built from the start. (1294, 2798) *Test:* a tier 2 Market: a tier 3 good is refused with "tier 3 opens it".
2. **A good is sold from the week after the company first made it;** water, vegetables, wood, hides and stone from the start. (1294, 1357) *Test:* first bread in week 7: refused in week 7, sold in week 8.
3. **Price = how many × value × 10 × the tier's markup 2 / 3 / 4 / 5, rounded once to whole gold.** Nobody bargains. (1497; `stallCost`) *Test:* 10 of a tier 2 good: 10 × 1.9 × 3 = 57 gold. 3 wood: 3 × 1.9 × 2 = 11.4, so 11.
4. **Shut in winter, all 4 weeks,** said 3 weeks before. **With the Winter Stall (tier 4) it is open, everything at twice the price.** (1497, rules "Already in v5") *Test:* 10 of a tier 2 good in winter: refused; with the stall 114 gold.
5. **`BuyMissing` buys exactly what a cost lacks,** parts of a unit too, each good rounded up. (643, D-1157) *Test:* 1.40 stone missing: 1.4 × 1.9 × 2 = 5.32, so 6 gold.
6. **`StockUp` buys 4 weeks of what the company will use in the first shut week,** when the season stops its own gathering too, less what it has, of the goods the stall sells. Never more than the gold pays. (1520)

**The Contracts Office**

7. **It needs the Map Room. It gives every side quest, also those for captives; none for captives before the Obedience Classroom stands** *(Claude's: and a Prison)*. (2437, 2798)
8. **One place at tier 1. The tier 2 upgrade adds a second; then one is always goods and one always a loan.** Captive side quests have places of their own: one, and a second by the upgrade that v5 has at the Broker's Hall. Goods asked: up to the office's tier; loans from tier 2. (1164, 2437, 3274, 1669) *Test:* two places, the loan is done: the new one is a loan.
    With one place at tier 2 or higher, goods and loan are even. (`kindWeights`)
9. **The bonus S = the level's bonus × (1 + the office's Effectiveness) / (1 + the Effectiveness expected at that level).** The level is that of the week's quests (Finds' `WorldLevel`), both Effectivenesses in one: Work's `AgainstExpected`. (D-1019; `officePay`) *Test:* level 9, 4.4 WP, 16% expected, a tier 1 office with 0%: 4.4 / 1.16 = 3.793, so 38 gold; a tier 3 office with 20%: 4.552, so 46 gold.
10. **Goods:** something the company can make, has or used last week; never of a higher tier than the office's. How many: S / (pay − 1) / value, at least 1. Pay: value × 1.25 / 1.5 / 2 / 2.5 by the good's tier. (D-1025, D-1085; `dealSupply`) *Test:* S 4.3, a tier 2 good: 4.3 / 0.5 / 0.19 = 45.3, so 45; 45 × 1.9 × 1.5 = 128.25, so 128 gold.
    **70% of it is paid in gold, the rest is a pull** at an easy quest's odds, drawn when the side quest comes, and shown. *(A pull of 38 gold brings things worth more on average: Finds counts goods at 80% and people at one price, as v5.)* (D-1097; `stampPay`) *Test:* 128: 90 gold and a pull of 38.
11. **A loan:** the skill of one of our mercs at random, at a level from 1 to theirs, and with 35% one higher (nobody may fit). It pays the merc's own week and S: (1 + 0.5 × (level − 1)) × (1 + expected Effectiveness) × 10 + S. **Whoever is better than asked brings the pay of their own level.** (D-1019, D-1177; `loanOver`) *Test:* level 9 asked and sent: 5 × 1.16 × 10 = 58 + 43 = 101 gold. A level 11 merc: 6 × 11.6 = 69.6, so 70 + 43 = 113.
    Skill XP: a normal week's at the asked level (`organicXp`), by Units' `GiveXp`. The merc is away the whole week and back at the job after it.
12. **A captive:** a skill at 1.5★ or more, never Intimidation; at most 1.5 / 2 / 2.5 / 3★ by the tier the level belongs to. 60% are made after a captive we hold. One in three is harder and asks a trait too. It pays the captive's price × 1.1 + S, harder × 1.2 + S. (1659 to 1686; `P.broker`) *Test:* a 3★ captive (300 gold), S 43: 373; harder 403.
13. **A side quest stands 5 weeks, one more or less by dice.** The week it came counts. (1120, 1172) *Test:* it came in week 10 with 5: the last week is 14.
14. **Letting one go costs 10 gold; its place is empty until next week.** (1120)
15. **From a faction** (Factions rules 14 to 20), the bonus S comes as loot from the faction's own table: goods pay their value in gold and S as loot; a loan its week in gold and S as loot. It leans to the faction's goods and skills, 5 times. Favour comes when it is paid. (398, 402, 403)
16. **Only relations bring these:** a Trade war or alliance asks for a relic of a type we have (its price + S as loot); a Cold war or Spy alliance buys a captive with a skill level and a trait (price + S as loot). (390, 391, D-1137)
17. **A conflict's first work comes as the conflict begins, even if all places are taken:** one more for that time. Where no office could bring it, it comes as a quest (Factions' `WorkAsQuest`). (1333)

**Selling, and End week**

18. **Goods, captives and relics leave at End week, the gold comes then, and until then all can be taken back.** The goods are set aside at once. (2221) *Relics: Claude's, as the same kind of side quest.* *Test:* 45 of 50 bread promised: 5 are free; taken back, 50 are.
19. **A captive who obeys since this week and is promised is handed over the same End week;** one marked "sell" goes to an open side quest that it fits and that pays more, without being promised to it (3459; Captives, "Train, then sell"), else it is sold at its whole price if a Captive Market stands. A side quest comes first. (1669, 1681; `hallWeek`)
20. **If whoever was promised is gone before the pay,** nothing is paid and the side quest is open again *(Claude's; v5 ended it)*. Dismissing and retiring are refused while somebody is promised, so only something else can take them.
21. **A side quest has no text:** it shows who asks, what, what for. (2598)
22. **Work asked by a fact comes at once:** when the office is built in the middle of a week, its places are filled that week. (v5 `dealBoard`)

## 11. Changed from v5

- Paid at once: now at End week.
- The Broker's Hall gave the captive side quests; now the office. Training stays with Captives.
- Both kinds at random: now one of each.
- Research opened the office, a lack of Prestige darkened it: neither exists.
- Prices of single weeks and "Market closed" as an event: no event of the new list has them.
- Sales of relics and of items at half price: with Relics and Items, not here.

## 12. Doesn't fit yet

Nothing. "Not in the squad that was sent" is Work's `Duty` of the kind *planned*; which goods were ever made, and since when, is Work's `EverMade`, `FirstMadeIn`.

## 13. Questions for the designer

None. *(Settled: the office gives out captive side quests too, so both second places are its upgrades (1669, 2437). The classroom needs a Prison and the last Prison can't be demolished, so a captive side quest without one can't happen. Claude's: the Market says 3 weeks ahead that it will shut (1497).)*
