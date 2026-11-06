# C. Shopfront or commissions: what hybrid works for a weekly turn loop?

Research note for E-0087. Question: should crafted goods be sold through a player-run SHOPFRONT (shelf, prices, customers) or through REQUESTS/COMMISSIONS only, and what hybrid fits airaider's weekly, text-playable, squad-first loop? Two coordinator additions are covered: (a) a trader with aspirational, hard-to-craft stock (RimWorld's exotic traders), and (b) the designer's key point that the game needs a REPEATABLE GOLD SINK, so each model is judged by whether it creates recurring spending or only income.

Evidence marking: facts from a fetched page or search result carry the URL inline. Facts marked **(memory)** come from my own knowledge, not a page fetched in this session. Several wikis (Stardew, Dwarf Fortress, Shop Titans) refused fetches (403/429/402), so some details rest on search snippets. Those are marked "(snippet)".

---

## 1. Shopfront versus commission/order models

### 1.1 What the shopfront games show

**Recettear** is the reference shop sim. You stock shelves, window spots draw more buyers, each sale is a haggle, and successful bargains raise merchant level, which unlocks shop size and better wholesale goods ([Wikipedia](https://en.wikipedia.org/wiki/Recettear:_An_Item_Shop%27s_Tale)). A debt deadline (820,000 pix in one month, paid in instalments) gives the loop its pressure ([Wikipedia](https://en.wikipedia.org/wiki/Recettear:_An_Item_Shop%27s_Tale); [RPGamer search snippet](https://rpgamer.com/review/recettear-an-item-shops-tale-review/)). Eurogamer called each shop day "a tiny gambling session, where a confluence of factors can result in you having the best or worst day ever". IGN praised "random fluctuations in the market such as the result of news events or trending items" but said haggling becomes "a thoughtless, mechanical exercise" once you learn each character's habits (both quoted on [Wikipedia](https://en.wikipedia.org/wiki/Recettear:_An_Item_Shop%27s_Tale)). The community reduced haggling to a table of sweet spots, for example "almost always you should use 105% for maximum merchant XP" ([Steam discussion](https://steamcommunity.com/app/70400/discussions/0/864975026916713079); [Recettear wiki, pricing strategies](https://recettear.fandom.com/wiki/Pricing_Strategies)). The lesson: per-sale haggling is fun while the player is still learning customer types, then it becomes a solved lookup.

**Moonlighter** has you set every price, and customers' faces react. Into the Spine liked the tension of balancing "profit, customer satisfaction, and enough materials for the next dungeon run", and said sales funding town upgrades meant "you feel like you're progressing even if you've had multiple bad runs" ([Into the Spine](https://intothespine.com/2018/11/05/moonlighter-balance-stress-with-shopkeep/)). The common complaint is price discovery. TouchArcade called finding the right range "rather tedious", noting that the range shifts with reputation. A Best Buy reviewer called selling "a chore", and aggregated user reviews say players end up using spreadsheets or guides (all via [search summary](https://toucharcade.com/2020/12/01/moonlighter-review-iphone-ipad-android/); [vaporlens aggregate](https://vaporlens.app/app/606150/moonlighter.md)). Game Informer, on the other hand, enjoyed "the puzzle-like process of finding the sweet spot" (snippet, [Game Informer](https://gameinformer.com/games/moonlighter/b/playstation4/archive/2018/05/31/moonlighter-review-gameinformer.aspx)). The lesson: a hidden price per item is a one-time puzzle. Once you have solved it, every later visit is data entry.

**Potionomics** turned haggling into a card game. Customer patience is the resource, and it drops with each card played and each turn ended. PC Gamer (87) found the haggling minigame could "easily be a separate game", and a reviewer said a turn takes under ten seconds without "getting mired in percentages" (search summary, [PC Gamer](https://pcgamer.com/potionomics-review)). The developer chose cards because "stringing together your thoughts into a coherent statement resembles playing cards in a specific order", with Openers and Closers, and tied card unlocks to relationships so that "haggling earns money, money buys gifts, and gifts unlock cards" ([Game Developer](https://www.gamedeveloper.com/road-to-igf-2023/how-potionomics-turned-price-haggling-into-a-card-game)). The lesson: haggling stays interesting when it is a deck the player builds over time, not a percentage they guess. It is also a full minigame per sale, which costs too much time for a 15-minute week.

**Potion Craft**: customers arrive with a need (a malady, sometimes a shady purpose) and you brew the potion and haggle. Reviews call the loop repetitive. One says there are no new mechanics after the second stone, and that what keeps it from becoming "obnoxiously tedious is the recipe book" (search summary, [TrueAchievements](https://www.trueachievements.com/game/Potion-Craft/reviews); [KeenGamer](https://www.keengamer.com/articles/reviews/pc-reviews/potion-craft-alchemist-simulator-review-medieval-maladies-mended-with-magical-mixtures-pc)). Note that a Potion Craft customer is really a small commission: a named need you match.

**Shop Titans**: workers craft, the shopkeeper supplies materials, heroes quest for the materials, and heroes are also customers ([Shop Titans wiki](https://shop-titans.fandom.com/wiki/Shop_Titans); [Steam](https://store.steampowered.com/app/1258080?l=english)). Selling to customers is the only source of shopkeeper XP, while a separate city market pays premium currency and often higher prices (snippet, wiki). Haggling is abstracted into an energy economy: discounting a sale earns energy, surcharging a sale spends it (a 2019 fan guide cites 480 energy to surcharge a T7 item) ([fan guide](https://shoptitans.netlify.app/guides/2019-10-06-upgrades-what-to-do-and-when-to-do-it)). Each customer asks for an item type, and you can Suggest an alternative, Small Talk, Surcharge or Discount **(memory)**. The lesson: the closest existing match to airaider's structure is "workers craft, heroes gather, heroes buy". Its "haggle" is one choice per customer (cheap, fair, dear) priced in a meta-resource, which a text UI can show.

**Dave the Diver**: dive by day, run the sushi bar at night. Reviewers praise the loop because the halves depend on each other ("a closed loop of catching fish and running the restaurant"), and you can swap menu dishes mid-service when you run out of an ingredient (search summary, [Shacknews](https://shacknews.com/article/136261/dave-the-diver-review-score); [AV Club](https://www.avclub.com/dave-the-diver-review-gameplay-loop-roguelike-fish-restaurant-management)). Complaints: the nightly loop "can feel slightly mechanical late on". Restaurant income goes straight back into diving gear upgrades **(memory)**, so the shop is a faucet whose purpose is to fund the main loop.

**Bannerlord workshops/caravans** are passive shop income. Players say "a single battle loot gives you more than 50 weeks of caravan income" and that workshops "only offer up pennies" compared with loot. PC Gamer: you can live as a merchant, "but it's not where you'll have the most fun" (search summary, [Steam discussions](https://steamcommunity.com/app/261550/discussions/0/3817417431883048495); [PC Gamer review](https://www.pcgamer.com/mount-and-blade-2-bannerlord-review)). The lesson: a shop that runs itself is either negligible or an exploit. It has no middle ground, because it involves no decisions.

**FFXIV market board**: player listings are sorted by lowest price, which produces 1-gil undercutting wars. One player said "I really can't sit at a market board dropping things by 1 gil all day" ([Icy Veins](https://www.icy-veins.com/ffxiv/gil-making-undercutting); [SE forum](https://forum.square-enix.com/ffxiv/showthread.php?p=2198114)). This is the extreme chore case: price maintenance with no design content.

### 1.2 What the commission/order games show

**Stardew Valley** has three outlets. The *shipping bin* takes unlimited goods at fixed prices **(memory)**, and artisan goods (wine, cheese) sell for a multiple of the raw crop, which is the famous keg/ancient-fruit money printer **(memory)**. The *Help Wanted* board posts small daily item/slay requests with gold and friendship rewards **(memory)**. The *Special Orders* board offers two orders at a time, you take one per week, time limits run about 7 days or more, and rewards include gold, unique items (Robin's Project: 5,000g plus Special Lumber) and a guaranteed prize ticket (snippet, [TheGamer](https://www.thegamer.com/stardew-valley-every-special-order-rewards/); [Stardew wiki](https://www.stardewvalleywiki.com/Special_Orders)). Mr. Qi's harder board refreshes with two new orders every Monday and pays a separate currency, Qi Gems (snippet, [Stardew wiki](https://stardewvalleywiki.com/Mister_Qi)). This is the cleanest weekly precedent: two offers, pick one, a week to deliver, and a reward you cannot get elsewhere.

**Fields of Mistria**: one new request a day on the board, paying currency, sometimes recipes, and Renown (about 20) toward town rank. Harder *Crown Requests* unlock at rank 50, pay 75 Renown plus a chest, and one source says they come weekly with no deadline (snippet, [wiki](https://fieldsofmistria.wiki.gg/wiki/Request_Board); [Destructoid](https://destructoid.com/?p=591060); [Siliconera](https://www.siliconera.com/?p=1066360)). The lesson: commissions double as a progression track (town rank), not only a source of gold.

**WoW Dragonflight crafting orders**: public, guild and personal orders. A crafter can fill only 4 public orders a day, while guild and personal orders are unlimited. At first the customer supplied all reagents, later the crafter could supply some. Public orders cannot specify quality ("you get what you get"). Crafters criticised public orders as hard to find and fill, and said guild/personal orders "worked moderately well" (search summary, [Warcraft Tavern](https://www.warcrafttavern.com/wow/news/dragonflights-crafting-order-system-pros-cons-the-future); [Warcraft wiki](https://warcraft.wiki.gg/wiki/Crafting_order); [Blizzard forum](https://eu.forums.blizzard.com/en/wow/t/crafting-orders-how-do-i-place-the-order-i-want/518170)). The customer names a commission (tip) **(memory)**. Two lessons: a daily cap on public orders is the finite-demand lever, and the client supplying materials ties orders to what the crafter can actually make.

**Dwarf Fortress**: each year the liaison asks how much you want of each goods category, and that request "will strongly influence the contents of next year's caravan". Requested goods have both their sell and buy prices raised by the agreement percentage, the caravan loads up to four requested types, and refusing the liaison means no agreement that year ([DF wiki, Trade agreement](https://dwarffortresswiki.org/Trade_agreement); [Steam](https://steamcommunity.com/app/975370/discussions/0/4138311592812599397)). Happier merchants take smaller margins (snippet, [DF wiki Trade](https://dwarffortresswiki.org/index.php/DF2014:Trade)). DF players famously pay caravans in cheap stone crafts made from free stone, so trade becomes a labor-to-wealth printer **(memory)**. The lesson: demand stated a year ahead turns trade into planning, but valuing crafted goods by unlimited free input breaks the economy.

**RimWorld**: traders buy at 60% and sell at 140% of market value, adjusted by the negotiator's Social skill. Sell multipliers (weapons ×0.2, furniture ×0.7, sculptures ×1.1) exist explicitly so raids cannot be farmed for profit. Every trader has limited silver ("everything they receive will be for free, as they cannot afford to pay"), and trader types only accept goods in their categories. The wiki also says "the game encourages creating art for sale, as it is more profitable than all other items" ([RimWorld wiki, Trade](https://rimworldwiki.com/wiki/Trade)). RimWorld also has "trade request" quests, where a settlement asks for a specific item for a premium **(memory)**. Crafting runs on bills ("do X times", "do until you have X") **(memory)**, so the colony is the first customer by default and selling is surplus.

**Monster Hunter**: the gear loop is commission-shaped but the customer is yourself. You pick a hunt for the parts the next weapon needs, and the smithy charges zenny plus parts **(memory)**. The lesson for squad-first design: the strongest "commission" is the squad's own wish list.

**Kingdom Come: Deliverance**: merchant cash is finite (one player reports 800 groschen against armor worth 1.5k, bigger towns 2-3k) and refills over a few days. Players still call money too easy by mid-game and mod in tougher economies (search summary, [Steam KCD2](https://steamcommunity.com/app/1771300/discussions/0/597394435107530454); [Steam KCD1](https://steamcommunity.com/app/379430/discussions/0/1693788384136722878)). The lesson: a cash cap alone does not stop a money glut if gold has nothing to buy.

**Battle Brothers**: prices vary by settlement size (95/102/110%), relations, local production and situations. Trade goods sell at full value while other loot sells "for much less", and the Trading Caravan origin gets roughly 90% buy and 110% sell (snippet, [BB wiki](https://battlebrothers.fandom.com/wiki/File:Loot_two_named.png)). Its recurring gold sink is daily wages, food, tools and repairs **(memory)**, which is exactly the repeatable sink the designer wants. Battle Brothers has no shop. Money comes from contracts and loot, and the market is where the squad *spends*.

**Songs of Syx**: import and export depots quote separate buy and sell prices per resource ([Steam discussion](https://steamcommunity.com/app/1162750/discussions/0/3730701400337099133)). Prices move against you as you sell more of a good to a partner **(memory; could not confirm on a fetched page)**.

### 1.3 Comparison

| | Shopfront | Commissions/orders |
|---|---|---|
| Fun source | Gambling-day feel, customer reactions, trend spotting (Recettear, Eurogamer/IGN) | Targeted puzzle, clear goal, certain reward, unique rewards (Stardew special orders, Mistria crowns) |
| Known chore | Price discovery (Moonlighter), repeated haggling once solved (Recettear/IGN), undercut maintenance (FFXIV), passive micromanagement (Bannerlord) | Unfillable orders when materials do not match (WoW public orders), restrictive deadlines, orders you skip every week |
| Demand control | Needs explicit caps: trader silver (RimWorld), cash refill (KCD), customer count | Finite by construction: N offers per week, 4/day public cap (WoW) |
| Text-UI fit | Shelf list plus price notch works; real-time customer flow does not | Natively a list of cards with requirements, reward and expiry |
| Ties to the squad | Weak unless customers are heroes (Shop Titans) | Strong if orders ask for things the squad also uses and reward things the squad wants |
| Gold sink? | Mostly a FAUCET. Its only sink is restocking or wholesale (Recettear) or shop upgrades (Moonlighter, Shop Titans), which end once bought | Also a faucet, but rewards can be non-gold (Qi Gems, unique items, renown), and orders can *require* spending (inputs, fees) |
| Exploit risk | High: free-input crafts × unlimited buyers (DF stone crafts, Stardew kegs) | Low: the designer authors every reward |

**Gold-sink verdict (designer's key point).** Neither selling model is a sink. Both bring gold in. A shopfront is the purest faucet: every action converts labor into gold, and the only sinks it creates (shelf upgrades, wholesale stock) are one-time or are themselves part of the arbitrage loop. Commissions are a gentler faucet because their supply is finite and their rewards need not be gold. The repeatable sink has to come from somewhere else. The precedents point at two places. **(a) Squad upkeep** (Battle Brothers wages, food, repairs). **(b) Crafting itself**: Monster Hunter's smithy fee plus parts, Moonlighter's blacksmith and town upgrades, Dave the Diver's gear upgrades. In all of these, gold earned elsewhere is spent *making the hero stronger*, and selling exists to feed that spending.

---

## 2. Which shop elements survive a weekly text-playable loop

A week is about 15 minutes covering everything (recruiting, equipping, quests, workstations). The shop gets perhaps 1-2 minutes. That rules out anything per-customer or per-sale.

**Survives (one decision, many outcomes):**
- **Shelf slots**: a short list (3-5) of what you offer this week. It is a real choice because each slot is a unit that could otherwise go into the armory. Text: `Shelf 2/4: Iron Sword (Fine) [remove]`.
- **Price notch, not price number**: three settings (cheap / fair / dear) that trade sale chance and reputation against margin. This is Shop Titans' discount/surcharge collapsed to one dial per slot. A hidden exact price is the Moonlighter chore, so avoid it.
- **Visible customer wants**: next week's buyers listed with what they want ("a mercenary captain wants 2 heavy shields; a hedge-witch wants any healing tonic"). This turns demand into a small commission and removes guessing. Recettear's trends and DF's next-year requests show that demand known in advance makes planning interesting.
- **Trend line**: one market news item per week ("war in the north: weapons +30%"), as in Recettear's news events. One line of text, and it changes the week.
- **Reputation per division**: a number that grows with fair or cheap sales and with commissions delivered, and unlocks richer buyers or orders (Recettear merchant level, Mistria town rank). It is cheap in UI and gives a long-run goal across ~240 weeks.

**Chores to leave out:**
- Per-sale haggling of any kind (Recettear after mastery, per IGN). Potionomics-style card haggling is fun but is a whole minigame per customer, too long for the weekly budget.
- Free price entry with hidden sweet spots (Moonlighter).
- Restocking shelves between customers, and real-time customer flow (not text-playable).
- Price maintenance against competitors (FFXIV undercutting).
- Passive shops that run untouched (Bannerlord), which carry no decisions.

---

## 3. Hybrid designs worth testing

Each design states how the squad's own needs compete with sale, and where its gold sink is.

### H1. Squad-first workshop + commission board + fixed-spread trader (recommended base)
- **Squad first.** Workstation output goes to the company armory and stores by default. Each item type has a RimWorld-style keep-stock rule ("keep 6 rations", "keep 1 spare Fine shield per front-liner"). Only units above the rule count as surplus. Selling is therefore a deliberate act on surplus, never the default sink for output.
- **Commissions** (the planned Contracts Office): forging commissions with named mods, goods orders, relic buyers. A fixed number of offers per week (Stardew: two offered, pick one; WoW: a public cap). Rewards favor what the squad wants: gold plus a premium, a rare material, a recruit lead, reputation.
- **Trader.** Sells at roughly 140% and buys at roughly 60% of engine value. Buys only its own categories and is capped by its weekly gold. It is the outlet for surplus, never the main path to wealth.
- **Competition with the squad.** The interesting moment is "this Masterwork blade fits the commission's mods exactly, and it also fits my best duelist". The commission's reward has to be good enough that it is a real dilemma.
- **Sink.** Crafting inputs bought at the 140% price, plus crafting fees (see section 4).

### H2. The aspirational trader (designer's RimWorld point)
RimWorld's exotic trader sells bionics, advanced components, glitterworld medicine, luciferium, hyperweave and artifacts in 1-to-4 quantities, with 750-1,200 silver of its own. It *buys* art and instruments ([RimWorld wiki, Exotic goods trader](https://rimworldwiki.com/wiki/Exotic_goods_trader)). Archotech items cannot be crafted, and players get them only from quests or exotic vendors (modder comment via search, [Steam](https://steamcommunity.com/app/294100/discussions/0/1750149365327622323)). That is what makes silver worth collecting: there is something on the shelf you cannot make. For airaider:
- **A rotating "caravan of wonders"** visits every few weeks. It stocks what your divisions cannot make, or cannot make yet: relic-tier gear above your current craft ceiling, a rare recruit or captive, training manuals, exotic division materials (star-iron for smithing, spider-silk for tailoring), a reroll of a merc's talent. Stock is visible a week before arrival (DF's next-year logic), so the player can *plan to fund* the purchase.
- **Does it make crafted goods worth selling?** Yes. This is the main reason to sell at all. Selling stops being a buy-low-sell-high loop and becomes "convert surplus labor into the thing I can't make". The trader buys only certain categories (RimWorld's exotic trader buys art and instruments), so each visit can say "this caravan buys fine cloth and preserved food", giving tailoring and cooking a purpose that week.
- **Compete or complement?** Both, by tier. The trader's *common* stock (plain swords, rations) should be *worse value* than what your workshops make, so crafting for the squad beats buying. Its *top* stock sits *above* your craft ceiling, so it complements rather than undercuts. As divisions improve, items migrate from "must buy" to "can make", which is a visible progress signal over 240 weeks. Exotic materials bought from the trader can unlock crafting better gear, which closes the loop: sell surplus → buy exotic input → craft for the squad.
- **Sink.** This is the strongest repeatable sink in the research. Each visit is a fresh and expensive temptation, and stock rotates. Since the trader buys at 60%, flipping is impossible.

### H3. Market day (thin shopfront, only if H1 feels thin)
Once a week (or every other week) the town has a market day. Four shelf slots, three-notch price, a visible list of 3-6 named buyers with wants and quirks ("the quartermaster pays dear for shields but only Fine or better"; "the miser buys only at cheap"). The engine resolves the sales. The player picks shelf contents and notches in under a minute. Reputation per division grows. Buyers are finite and visible, so demand is finite.
- **Squad competition.** Same as H1: only surplus above keep-stock rules can be shelved, and a Fine shield on the shelf is a shield not on your front-liner.
- **Sink.** None by itself. It must sit beside H2 or the crafting sinks, or it inflates gold.

### H4. Standing orders (recurring commission)
After reputation N in a division, a client offers a standing order: "deliver 10 rations every week for 8 weeks, at fair price + 20%; missing a week breaks the contract". This is DF's trade agreement as a weekly rhythm. It fixes demand, so workers have a stable job, but it reserves output that the squad might want. Test whether this reads as a satisfying engine or a tax.

### H5. Heroes as customers (Shop Titans)
Other mercenary companies, rival captains, or your own retired veterans buy gear. This is flavorful for a merc game, but it overlaps with H3 and adds characters to write. Hold for later.

---

## 4. Keeping money from becoming an exploit

1. **Peg every price to engine value.** No free-floating player price. The three-notch dial moves the price by a fixed ±15-25% and the engine owns the base. This removes price discovery and price manipulation in one step.
2. **Asymmetric spread.** Buy at roughly 140%, sell at roughly 60% (RimWorld). Buying inputs to craft-and-sell then only profits through *worker quality and labor*, which is the intended conversion, not arbitrage.
3. **Finite demand.** Weekly buyer count, a trader gold cap ("everything they receive will be for free, as they cannot afford to pay", [RimWorld wiki](https://rimworldwiki.com/wiki/Trade)), a fixed number of commission offers, and category filters per trader.
4. **Saturation per good.** Each extra unit of the same good sold in a week or season pays less, and the penalty recovers over weeks (Songs of Syx-style **(memory)**, and DF's agreement percentages). This kills the "one best item spammed" loop (Stardew kegs **(memory)**, DF stone crafts **(memory)**).
5. **No free inputs.** Every division material costs gold or squad time (quests, gathering jobs). DF's stone crafts break because stone is free and craft value comes mostly from labor **(memory)**.
6. **Category multipliers.** As in RimWorld, captured or looted weapons sell at a fraction of value so that battle loot does not dominate, and the loot pile stays a squad-equipment resource.
7. **Something to spend on.** KCD shows that capping merchant cash does not fix a money glut when gold has no use (search summary, [Steam](https://steamcommunity.com/app/1771300/discussions/0/597394435107530454)). The aspirational trader (H2) and the crafting sinks below are the real cure.

**Making crafting itself the repeatable sink (designer's key point).** Yes. Precedents: Monster Hunter's smithy fee plus parts **(memory)**, Battle Brothers' wages and repairs **(memory)**, Moonlighter's gold-fed upgrades ([Into the Spine](https://intothespine.com/2018/11/05/moonlighter-balance-stress-with-shopkeep/)). Mechanisms:
- **Bought inputs.** Base materials come from the market at the 140% price, so weekly crafting draws gold every week.
- **Quality upgrades cost gold plus material.** Reforging, refitting, or adding a mod has a rising cost, so improving a merc is an open-ended sink. With ~240 weeks and a churning roster, demand renews itself as recruits arrive and gear breaks.
- **Wear and repair.** Quests damage gear (and the art rules already make "hurt" a visible state). Repairs at the forge cost material plus gold every week, which is the Battle Brothers sink in crafting form.
- **Consumables.** Food, tonics and bandages are used up on quests. Cooking and alchemy are recurring sinks by nature.
- **Commission rerolls.** Paying to refresh the Contracts Office is a small optional sink. Keep it minor so it does not become a slot machine.

So the loop is: **gold → inputs and fees → crafted gear and consumables → stronger squad → quests and commissions → gold.** Selling surplus is a side valve that feeds the aspirational trader. A shopfront in which gold only flows in would be a pure faucet, and it would inflate the economy unless these sinks are sized against it.

---

## 5. Recommendation for airaider

### First version (minimal, test first)
1. **Squad is the first customer.** Workstation output goes to the armory and stores. Keep-stock rules per item type (default on for consumables). Mercs auto-equip the best fitting gear, with the player able to override. Players see crafted output on their mercs the same week, which is where squad-building is felt.
2. **Contracts Office as the only premium outlet.** Two to three crafting commissions a week among the other request types, each with a requirement (type + quality + mods), an expiry (1-3 weeks), and a reward that is gold plus a premium, or a squad good (rare material, recruit lead, captive). Finite and known in advance.
3. **One trader with a fixed spread** (about 60/140), a weekly gold cap and category filters, used for surplus and for buying inputs.
4. **Aspirational stock from day one.** The trader's inventory always holds 2-4 items the player cannot craft yet (relic gear, exotic materials, a rare recruit or talent service), rotated every few weeks and previewed a week ahead. This makes selling surplus meaningful without a shop.
5. **Crafting as the sink.** Bought base inputs, rising upgrade and reforge fees, repairs, consumables. Size these so that a typical week spends a meaningful share of quest income.

No shopfront in v1. Everything above is a list in a text UI and takes one decision per item or order.

### If testing shows v1 too thin, add in this order
1. **Market day (H3)**: shelf slots, three-notch price, visible buyers with quirks, a weekly trend line.
2. **Reputation per division**, unlocking richer commissions and buyers (Mistria rank, Recettear merchant level).
3. **Standing orders (H4)** for stable weekly worker load.
4. **Saturation per good**, if a dominant item shows up in sims.
5. **Heroes or rival companies as buyers (H5)** for flavor.

### Signals to watch in playtests
- Do players ever *choose* to sell a good item instead of equipping it? If never, commission rewards or trader stock are too weak. If always, squad gear is undervalued.
- Gold balance at weeks 20, 60 and 120. If it only climbs, sinks are too small or the trader cap is too high.
- How many commissions are skipped because materials do not match. WoW public orders show that unfillable orders frustrate, so the offers should lean toward the divisions and materials the player actually has.
- Time spent on selling per week. If it is over about 2 minutes, the selling UI has become a chore.
