# M: Orders, demand and the selling side of crafting

Agent M, E-0089, 2026-11-06. Research notes, no code.

**Source legend.** A URL inline means the claim comes from that fetched page or its search snippet. **(memory)** means the claim comes from my own knowledge, not a page fetched today; treat its numbers as approximate. The shared web-search budget ran out partway through, so Port Royale, Anno, Kenshi, Cyberpunk, Monster Hunter, Shop Titans quality values, Recettear trends, Roll for the Galaxy and Concordia are from memory. Several wikis (Stardew, Wowhead, Dwarf Fortress, Shop Titans fandom) refused fetches (403/429/402); where their facts appear, they come from search snippets or memory and are marked.

---

## 0. The short answer

1. **Orders that work are built from what the player can already do.** FFXIV's Grand Company supply missions ask for items "as the corresponding class levels up" ([consolegameswiki](https://ffxiv.consolegameswiki.com/wiki/Grand_Company_Supply_and_Provisioning_Missions)). WoW's patron orders still asked for recipes in "the wrong specialization", and players called most of them uncraftable ([search snippet, Blizzard EU forum](https://eu.forums.blizzard.com/en/wow/t/feedback-npc-crafting-orders/520506)). The generator must hold a **witness**: one concrete way the player could fill the order before it runs out.
2. **The stretch lives in the deadline, not in the luck.** Short orders must be fillable now: Stardew's Help Wanted gives 2 days ([search snippet, stardewvalleywiki Help Wanted](https://stardewvalleywiki.com/Help_Wanted)). Long orders can ask for things not yet owned: Special Orders run 7–28 days, and "the resources needed must be collected after the special order has been accepted" ([search snippet, stardewvalleywiki](https://www.stardewvalleywiki.com/Special_Orders)).
3. **Exploits die to caps, not to clever price curves.** FFXIV caps Custom Deliveries at 12 a week and 6 per client ([consolegameswiki](https://ffxiv.consolegameswiki.com/wiki/Custom_Deliveries)). RimWorld sells at 60%, weapons at ×0.2 of that, and traders carry finite silver ([rimworldwiki](https://rimworldwiki.com/wiki/Trade)). Battle Brothers fixes the total pay and lets negotiation move only *when* it is paid ([dev blog 95](https://battlebrothersgame.com/dev-blog-95-contract-changes/)).
4. **Dullness dies to clients with faces, rotating bonuses and orders that come from the world.** Battle Brothers contracts come from what is happening around each settlement ([dev blog 95](https://battlebrothersgame.com/dev-blog-95-contract-changes/)). FFXIV runs a weekly ×1.5 bonus category per client ([consolegameswiki](https://ffxiv.consolegameswiki.com/wiki/Custom_Deliveries)). Dwarf Fortress mandates come from a noble's own item preferences ([search snippet, DF wiki](https://dwarffortresswiki.org/index.php/40d:Mandate)).
5. **A rank ladder is worth building only if it changes what the board offers.** In FFXIV a rank is a few deliveries, and new ranks unlock story and better requests ([consolegameswiki](https://ffxiv.consolegameswiki.com/wiki/Custom_Deliveries)). A ladder that only adds +x% gold is not worth its UI.
6. **Direct sale is a floor through spread plus a finite buyer purse.** RimWorld uses 60%/140% and limited trader silver ([rimworldwiki](https://rimworldwiki.com/wiki/Trade)). Kingdom Come's merchants run out of coin ([Steam discussions](https://steamcommunity.com/app/379430/discussions/0/3730700312409956472)).
7. **For airaider:** three orders per division board, generated in three bands (**Ready**, **Reach**, **Long shot**). Each band has its own deadline, premium and reward menu. A small per-division Standing ladder changes the bands and the menu. Material type tags make orders specific and huntable; without them, every order collapses into "higher star, more mods".

---

## 1. What each game does (evidence)

### WoW Dragonflight crafting orders: the known failure, and the fix

Dragonflight had three order types: public (any crafter), guild and personal (named crafter) (memory).

- **Public orders were scarce and hard to fill.** Blizzard's own reason: "given the minimal effort it takes to fulfill a public order and the relative number of crafters around to fill those orders, there will almost never be many." Public orders are "quickly taken since they can be completed relatively quickly by experienced crafters" ([search result summarising Warcraft Tavern's report of the blue post](https://www.warcrafttavern.com/wow/news/blizzard-gives-thoughts-on-how-public-work-orders-are-functioning-in-dragonflight/); [mein-mmo](https://mein-mmo.de/en/blizzard-wants-to-improve-one-of-the-most-confusing-new-systems-in-wow-dragonflight-its-not-perfect,932054)).
- **There was no quality guarantee.** Customers could not set a minimum quality on public orders, so nobody posted valuable ones. In a player retrospective: "Public crafting orders are non-existent because why would you trust a stranger and can't guarantee the quality?" Others described recrafting as "a 2 person lottery game" where the receiver can't see the odds ([Blizzard forum retrospective](https://us.forums.blizzard.com/en/wow/t/crafting-orders-retrospective/1481132)).
- **What worked:** "The Guild and Private sections work well", meaning orders between people who trust each other ([same thread](https://us.forums.blizzard.com/en/wow/t/crafting-orders-retrospective/1481132)).
- **Beta fix:** "For public crafting orders, the customer will now have to provide all basic reagents." The commission field also auto-filled "with the highest existing public order's commission plus 1 silver" ([Kaivax, devtrackers](https://devtrackers.gg/warcraft/p/3bc11c62-feedback-crafting-orders)). Both changes shrink what the crafter risks.
- **The War Within fix: patron (NPC) orders.** Each order is "player-specific, meaning there is no competition to race to claim it". Each states "a minimum quality that you need to achieve". Orders may supply reagents, and a chest icon shows extra rewards such as Artisan's Acuity and knowledge points. They refresh roughly every three days, and patrons became more likely to supply basic reagents while "certain high-cost items will no longer be requested" (search snippets: [Wowhead patron work orders guide](https://www.wowhead.com/tw/guide/professions/patron-work-orders), [Icy Veins beta thread](https://icy-veins.com/forums/topic/80273-war-within-beta-npc-crafting-orders-added-june-26th)). The surviving complaint: "the majority of the recipes for myself and friends from patron orders are uncraftable due to being the wrong specialization", and some orders ask for "a quality you can't reach" ([search snippet, EU forum feedback](https://eu.forums.blizzard.com/en/wow/t/feedback-npc-crafting-orders/520506)).

**Lessons.** (a) Orders must be generated against the crafter's actual recipes and ceiling. (b) A stated minimum quality is what makes an order worth committing to. (c) Lower the crafter's risk, either with supplied inputs or by never destroying anything. (d) Pay in things gold cannot buy (knowledge, Acuity). (e) No races: orders belong to the player. airaider is single-player, so (e) is free, but "rival clients" must not turn into sniping.

### FFXIV: Custom Deliveries, Grand Company supply, collectables

- **Custom Deliveries.** Each client NPC "requests five crafted items, five gathered items, and five fish", and the player picks which to deliver. Each delivery needs a minimum collectability, and higher collectability pays more gil and scrips, but "satisfaction gain is fixed once the minimum is met". The caps are 12 deliveries a week in total and 6 per client. Ranks take 3/6/6/6 deliveries, so one client needs at least 4 weeks to max. Each rank-up plays a story cutscene. At rank 5 a weekly ×1.5 bonus may apply to one category ([consolegameswiki](https://ffxiv.consolegameswiki.com/wiki/Custom_Deliveries)). Rank 1 pays about 670–1,000 gil per delivery depending on the collectability tier (same page).
- **Grand Company Supply and Provisioning.** One request per crafting class each day. "Higher-level items are requested as the corresponding class levels up." HQ turn-ins pay double. **Starred** items pay extra, which stacks with HQ. "You don't have to craft or gather the items yourself" ([consolegameswiki](https://ffxiv.consolegameswiki.com/wiki/Grand_Company_Supply_and_Provisioning_Missions)).
- **Collectables:** for crafted items, collectability is quality ÷ 10. Thresholds have been shown on the crafting screen since 6.1, and higher collectability yields more EXP and scrips ([consolegameswiki](https://ffxiv.consolegameswiki.com/wiki/Collectables)). In practice there are three reward tiers per collectable (memory).

**Lessons.** (a) **An order is a menu, not a single ask**: five crafted choices per client per week, so a fill is nearly always possible. (b) **Rank uses the minimum, gold uses the tier.** Quality over the gate pays more gold, but progress only counts the delivery, so a weak crafter still advances. (c) **Weekly caps per client and in total** stop farming and spread attention across clients. (d) **Starred and bonus items** make one entry the interesting one this week without changing the system.

### Stardew Valley: Help Wanted, Special Orders, shipping bin

- **Help Wanted:** a 2-day window, and the reward is "three times the item's sell price in normal quality" ([search snippet, stardewvalleywiki](https://stardewvalleywiki.com/Help_Wanted)). The requested item is drawn from things available in the current season (memory). It is a fill-now order with a fixed 3× premium.
- **Special Orders:** a board from Fall 2, Year 1 with bigger orders than Help Wanted. Time frames run 7–28 days. "Unless specified, the resources needed must be collected after the special order has been accepted." Some orders are repeatable (search snippets: [stardewvalleywiki](https://www.stardewvalleywiki.com/Special_Orders), [Stardew forums](https://forums.stardewvalley.net/threads/help-with-the-new-special-orders-board.5481/latest)). The board posts two orders a week and you hold one at a time (forum snippet plus memory). Rewards are often things money cannot buy: a new building or recipe, a shop unlock, friendship (memory). The modding schema lets an order randomise its target from a tagged pool, so one template gives many orders (memory, from [Modding:Special orders](https://stardewvalleywiki.com/Modding:Special_orders), which refused the fetch).
- **Mr. Qi's board** pays a separate currency, Qi Gems, spent at a separate shop. Its orders are hard and timed (search snippet; memory).
- **Shipping bin:** a sale at full base value at any time, with no cap (memory). It is a floor only because prices are low next to processed goods, and quality multiplies price (silver 1.25×, gold 1.5×, iridium 2×) (memory).

**Lessons.** (a) **Two tiers of board**: short and fillable now, or long and pursued. (b) **The deadline length *is* the stretch.** A long order can ask for things you lack because it gives you time to get them. (c) **Rewards that unlock things** beat gold in memory and in want.

### Shop Titans (memory unless marked)

- Customers walk in asking for an item type or a specific item. You **sell**, **surcharge** (spend energy for +price), **discount** (lose price, gain energy) or **suggest** another item. Energy comes from small talk and discounts. The 2019 wiki guide gives energy costs per item tier, such as 480 energy to surcharge a tier-7 halberd ([Shop Titans wiki guide mirror](https://shoptitans.netlify.app/guides/2019-10-06-upgrades-what-to-do-and-when-to-do-it)). Customers "will only purchase items their class can equip" ([search snippet, Steam guide](https://steamcommunity.com/app/1258080/discussions/0/2278205083650540976)).
- Quality tiers run Normal, Superior, Flawless, Epic, Legendary, with value multipliers of about ×1, ×1.25, ×2, ×3, ×5 (memory, unverified). Five Superiors fuse into a Flawless ([earlyguides](https://earlyguides.com/shop-titans/combat)).
- The player market (shared between players) is where tier, quality and affinity are bought quickly, and selling there gives no XP ([search snippets](https://macmyths.com/how-to-choose-which-items-to-keep-sell-or-use-in-shop-titans/), [Steam](https://steamcommunity.com/app/1258080/discussions/0/3038229380338089216)).

**Lesson.** One shared resource (energy) turns each sale into a small allocation: where to spend the surcharge. The "suggest" action shows that a request can be **met by a near substitute at a cost**, and that keeps fill rates high.

### Recettear, Moonlighter, Potionomics: haggle and price-discovery shops

- **Recettear.** Each customer archetype has a hidden ceiling above base price: roughly 111% for little girls, 118% for elderly customers and 125% for men ([Reddit tips](https://reddit.birdcat.cafe/r/Recettear/comments/1jx9p3/lets_get_a_list_of_tipstricks_going)). Each customer's budget rises with a hidden reputation that grows "a lot faster if you can do it without haggling" ([Steam](https://steamcommunity.com/app/70400/discussions/0/1474222595290587328)). Market events push categories up or down, and you can charge upward of 300% on items whose price has risen ([AllTheTropes](https://AllTheTropes.org/wiki/Recettear)). Customers also come in with a specific want ("I'm looking for armor") (memory).
- **Moonlighter.** Prices start unknown. Customer faces form a four-step scale from delighted to won't buy. Selling over the ideal price drops the item to LOW demand, and "selling an item too often will swiftly satisfy my customers" (search snippets: [Steam](https://steamcommunity.com/app/606150/discussions/0/1697174779858273462), [Siliconera](https://siliconera.com/?p=709874)). A critic found pricing "not particularly" strategic once learned ([beehiiv analysis](https://willem-icfe-en.beehiiv.com/p/pricing-in-moonlighter)).
- **Potionomics.** Haggling is a turn-based card game: an interest meter against patience, with openers and closers. The design goal was "the decision-making matrix mirrors what real life example you are trying to depict", and relationships unlock cards ([Game Developer](https://www.gamedeveloper.com/road-to-igf-2023/how-potionomics-turned-price-haggling-into-a-card-game)). Customers ask for a potion type and some day-to-day market variation exists, but I could not verify how it works (memory, low confidence).

**Lessons.** Price guessing is a learning curve that ends: once you know the price, it is a chore. It suits a game with one shop, not a 240-week management game. The parts worth taking are **saturation by repetition** (Moonlighter), **per-client trust that raises budget** (Recettear) and **a visible meter for the client's limits**.

### Dwarf Fortress: caravans, requests, mandates

- The liaison asks you to rate demand for each kind of good. "Your answers set the prices and strongly shape the next year's caravan." If you refuse a baron, "you get no trade agreement that year" (search snippets: [DF wiki](https://dwarffortresswiki.org/index.php/Liason), [catsplode](https://catsplode.com/index.php/Liason)).
- A **mandate** is "a request to produce a certain item" with about a year to fill it. Filling one gives a happy thought, and breaking one is a crime that can get a dwarf punished. A baron with no item preferences "will never issue any mandates" (search snippet: [DF wiki 40d:Mandate](https://dwarffortresswiki.org/index.php/40d:Mandate)).
- Value scales with quality: about ×2 for well-crafted, ×3 finely, ×4 superior, ×5 exceptional and ×12 masterwork. Caravans pay a premium on goods the civilisation requested, and merchants want profit on each trade (memory).

**Lessons.** (a) **Demand comes from a person's stated tastes**, so it is legible and the AI can voice it. (b) **The player shapes next season's supply**: you tell the caravan what you want, and it comes. That maps onto airaider's trader calendar. (c) A **long deadline plus a social penalty** makes an order heavy without making it unfair.

### RimWorld: traders, quests, bills

- Sell at **60%**, buy at **140%**, before the negotiator's Social skill and the difficulty settings. Sale-only multipliers: furniture ×0.7, sculptures ×1.1, **weapons ×0.2**. Traders carry limited silver (faction bases 800–3,000, caravans 750–1,200, visitors 50–250, orbital 2,000–4,000), and "items beyond their funds are given away for free". Trader kinds buy different categories (bulk goods, combat supplier, exotic, slaver). Caravans arrive on up to five dated windows a year ([rimworldwiki Trade](https://rimworldwiki.com/wiki/Trade)).
- **Trade request quest:** a faction base asks for specific items, normal quality or better and untainted, within a limited time, and pays on delivery. Quests carry either one reward or "a pool of 3 rewards to choose from". Goodwill or honor can be picked instead of items ([rimworldwiki Quests](https://rimworldwiki.com/wiki/Quests)).
- **Bills** ("do until you have X") are the production side: a standing target, not a click per item (memory).

**Lessons.** (a) The ×0.2 weapon multiplier is the clearest anti-farm rule in the genre: raid loot cannot become the business. (b) **Trader categories** give each visit its own demand. (c) A **3-reward choice** makes one order matter to different players for different reasons.

### Mount & Blade, Patrician, Port Royale, Anno, Songs of Syx: price curves

- **Bannerlord.** Each town has a per-category budget from prosperity (example: "500 denars on grain, 400 on meat"). Demand from consumption and workshops raises prices, supply lowers them, and wars and raids move them. Prices shift after each purchase ([TaleWorlds dev blog via GameBanshee](https://www.gamebanshee.com/k4cr3)). Players report a workshop's price and profit "will tank quite fast" if the town is oversupplied, and two of the same workshop in one town over-produce ([Steam](https://steamcommunity.com/app/261550/discussions/0/2264689848047528789)). The earlier crafting note B cites a cap on crafting income below contracts.
- **Patrician III.** Players read prices off stock: a town pays well while it holds less than about two weeks of a good, prices "bottom out" above that, and buy prices "climb slowly" until stock nears the critical level ([Steam](https://steamcommunity.com/app/33570/discussions/0/135507855755812062)). **Port Royale** works the same way (memory).
- **Anno** (memory): NPC traders buy at fixed price lists, and consumption scales with population tier. The demand that matters is your own population's.
- **Songs of Syx.** "A fully dynamic trading system, based on supply and demand", "a small toll is paid with each purchase", and later "Trade Offers": bulk stacks at a fixed price set by faction interest, supply and demand, and the player's offer tier I–III ([itch devlogs](https://itch.io/devlog/157425/the-world-and-beyond.amp), [trade offers](https://itch.io/devlog/224835/project-update-trade-offers.amp)).
- **Battle Brothers trade goods.** Locally produced goods are bought at base price and sold 15% lower, while goods not produced there are bought at 150% and sold at 110% ([search snippet, Battle Brothers wiki](https://battlebrothers.fandom.com/wiki/File:Loot_two_named.png)).

**Lessons.** Continuous price curves teach "don't flood one market", but in a turn-based weekly game they turn into spreadsheet work. Songs of Syx itself added **fixed-price bulk offers** alongside its curve, which is the same shape as an order board. Use a **stock threshold** (sell-to-saturation) rather than a per-unit curve.

### Battle Brothers, Wartales, Cyberpunk, Monster Hunter, Darkest Dungeon, Kenshi, Kingdom Come

- **Battle Brothers contracts.** "There's now a set amount of crowns per contract, depending on the type of contract, its difficulty, your renown and a small random factor. What you're actually negotiating are payment modalities." Contracts come from the world: greenskins nearby make greenskin jobs, an escorted caravan supplies a castle, a raided granary raises food prices ([dev blog 95](https://battlebrothersgame.com/dev-blog-95-contract-changes/)). Pushing too hard ends talks ([search snippets](https://battlebrothersgame.com/?p=7430)).
- **Wartales.** Contract kinds include bandit hunts, escorts, smuggling and assassinations, some region-specific, with negotiable prices ([GameBanshee dev Q&A](https://gamebanshee.com/aywx4)).
- **Cyberpunk 2077 fixers** (memory): gigs are placed by district and fixer, Street Cred unlocks more gigs and stock, and each fixer has a voice. Demand is spatial and personal.
- **Monster Hunter** (memory): delivery quests ask for a count of a gathered or carved item. Their real role is to unlock things: an armor set, a new shop item, a facility. Nobody does them for money.
- **Darkest Dungeon** (memory): no selling side. The Nomad Wagon's stock rotates each week and is drawn up by rarity, a visible "what can I afford this week" sink, like airaider's trader.
- **Kenshi** (memory): shopkeepers carry finite cash and restock over time, and trade-good prices differ by town.
- **Kingdom Come.** Merchants run out of money. "The items you sold him gives the trader coin when he resets", and refill timing varies by merchant ([Steam](https://steamcommunity.com/app/379430/discussions/0/3730700312409956472), [Steam](https://steamcommunity.com/app/379430/discussions/0/1696040635914666284)). KCD haggling is a numeric offer against a patience gauge, moved by reputation (memory).

### Board games (memory)

- **Roll for the Galaxy:** a shipped good is either **traded** for cash by its colour (novelty 3, rare 4, genes 5, alien 6) or **consumed** for points, with a bonus for colour matching. It is the cleanest "money now versus progress" fork on one good.
- **Concordia:** goods sell at fixed prices through the Mercator card. Demand lives on personality cards that score you for goods produced, so demand is *for a pattern*, not a unit.
- **Merchants of the Dark Road:** contracts and pick-up-and-deliver, with final score the lower of coin and recognition ([listing](https://www.analog.games//gameItem/show/419cd83f96833367019684143db20f33?lang=EN), [Gaming Trend](https://gamingtrend.com/reviews/merchants-of-the-dark-road-review-in-the-grim-darkness-of-winter-there-is-only-trading)). The **lower of two tracks** scoring stops pure gold-farming; I could not verify the details of its contract cards.
- **Generic contract-card design** (Orléans, Great Western Trail, Le Havre; memory): a few open contracts, each a small set of requirements, refilled from a deck, with the next card visible. It is fixed-size, scannable, and always has an obvious next target.

---

## 2. Answers to the questions

### (1) Generation: mostly fillable, sometimes a stretch

**What the games do.** Fillability comes from one of four sources:

| Source of fillability | Example | Cost |
|---|---|---|
| **Ask from what you can make**: level- or recipe-gated pools | FFXIV GC supply by class level; Stardew's season-available items | can feel like a to-do list |
| **Offer a menu** inside one order | FFXIV's 5 crafted, 5 gathered, 5 fish per client; Shop Titans "suggest" | dilutes urgency |
| **Supply the inputs** | WoW public orders (basic reagents), patron orders (finishing reagents) | less ownership |
| **Give time to pursue** | Stardew Special Orders 7–28 days; DF mandates ~1 year; airaider's D-0382 preparation contract | needs a pursue path |

The failure mode is **orders generated from the global recipe list**, not the player's: WoW patrons asking for a specialization you lack, or for a quality you can't reach ([EU forum snippet](https://eu.forums.blizzard.com/en/wow/t/feedback-npc-crafting-orders/520506)). The fix Blizzard actually shipped was to stop requesting high-cost items and supply more reagents, which means they tuned fill rate up.

**Fill rate: what designers say.** No source I found publishes a target fill rate. What exists is indirect. Blizzard said the system was "not perfect", wants more orders so that "more crafters ... have a chance to fill them", and wants lower-skilled crafters to benefit ([mein-mmo](https://mein-mmo.de/en/blizzard-wants-to-improve-one-of-the-most-confusing-new-systems-in-wow-dragonflight-its-not-perfect,932054)). FFXIV builds near-100% fillability into the menu. Stardew guarantees Help Wanted is fillable by season and puts all the stretch into Special Orders with long windows. The usual flow reasoning (memory: Csikszentmihalyi, Schell's *Art of Game Design*) supports a mix of easy wins with some stretch.

**My recommended numbers** (a judgment, not a citation), counted over a whole board across divisions:

- **Floor: at least one order per division fillable this week** from stock or one craft. A board where nothing can be done is Dragonflight's empty board.
- **About 50–60% of open orders Ready** (fillable now), **30–40% Reach** (fillable inside the deadline by one planned step), **0–15% Long shot** (needs a thing you can see but don't have: a trader item, a better crafter, a rare drop).
- **Above about 80% Ready the board is a chore list** (FFXIV dailies). **Below about 40% Ready it reads as "not for me"** (WoW public orders).
- **Every Reach and Long shot order must carry a witness**: the engine stores one concrete path, shown on request. "Ash haft: Crafting can make one (Bram, Crafting 6) from Ash Timber, which is in stock." Or "Iron Ingot ★3: the trader brings two in week 34." Or "Bone Glue: Barrow quests drop it."

**Look-ahead and hunting goals.** Orders should be the main way a hunting goal gets set: "I need a ★3 Ash-family haft before week 41." That is already D-0382's **Pursue** action for people. Extend it to materials: a Reach order's witness *is* a pursue target (a quest drop filter, a trader reservation, another division's craft). Stardew does this by accepting first and gathering after. DF does it by letting you tell next year's caravan what to bring.

### (2) How orders are described

Across the games, an order card carries:

| Field | Seen in | Note |
|---|---|---|
| **Client**: name, face, voice | FFXIV clients, Stardew villagers, DF nobles, Cyberpunk fixers | the AI's job in airaider (D-0382 already) |
| **The ask**: item, family or tag pattern | Stardew ("any ★gold crop"), DF ("a steel item"), RimWorld (exact items) | tag patterns give more legal fills than exact items |
| **Gate**: minimum quality | WoW patron, FFXIV collectability minimum, RimWorld "normal or better" | the single most important field |
| **Bonus tiers above the gate** | FFXIV 3 collectability tiers; GC HQ ×2; starred items | over-delivering pays gold, not progress |
| **Exclusions**: "no Bitter", "untainted" | RimWorld untainted, DF mandates on material | cheap variety from the same tags |
| **Deadline** | Stardew 2 days or 7–28 days; DF ~1 year | the stretch knob |
| **Rewards** | gold, unique items, recipes, currency (Qi Gems), reputation, knowledge | best: a choice of 2–3 (RimWorld) |
| **Provided inputs** | WoW reagents and finishing reagents | lowers risk; good for Long shots |
| **Next step** | FFXIV rank-up story; Stardew unlocks | the hook to come back |

### (3) Against exploits and against dullness

**Exploits, and the rule that stops each:**

- **Farming repeat orders** → **weekly cap per client and in total** (FFXIV 6/12) and **finite slots** (Stardew 2 per week; D-0382's one preparation contract).
- **Dumping loot for money** → **sale multipliers by category** (RimWorld weapons ×0.2) and a **finite buyer purse** (RimWorld silver, KCD merchant coin).
- **Flooding one good** → **saturation by stock** (Patrician's two-week stock, Bannerlord oversupply, Moonlighter's "too often") and **budget per category** (Bannerlord).
- **Negotiation as a free premium** → **fixed totals, negotiable terms** (Battle Brothers).
- **Quality RNG making orders unfair** → **show the gate and the odds before commit**. Players hated WoW's opaque odds.
- **Rerolling the board** → never free. Unaccepted orders rotate out on their own schedule (D-0382).

**Dullness, and what fixes it:**

- **Client types with needs**: FFXIV's clients each want a different mix, and DF nobles' wants come from their preferences.
- **A weekly "starred" order or bonus category**: FFXIV ×1.5 and starred items. One knob makes a different order the interesting one each week.
- **Rare high-value orders** with unique rewards: Stardew Special Orders and Qi orders, Monster Hunter's unlock quests.
- **Chains**: FFXIV rank stories, and Battle Brothers' escorted caravan that supplies a castle.
- **World- and calendar-driven demand**: Battle Brothers situations, Bannerlord wars moving prices, RimWorld trader kinds.
- **Conflicts**: two clients want what only one piece can fill. That is a real decision, unlike WoW-style sniping.

### (4) Reputation and rank ladders

**What a ladder adds:**

- **Pacing.** FFXIV's 3/6/6/6 deliveries with a weekly cap means at least 4 weeks per client ([consolegameswiki](https://ffxiv.consolegameswiki.com/wiki/Custom_Deliveries)).
- **Unlocks that are not gold**: story, glamour and titles in FFXIV, cards in Potionomics ([Game Developer](https://www.gamedeveloper.com/road-to-igf-2023/how-potionomics-turned-price-haggling-into-a-card-game)), customer budget in Recettear ([Steam](https://steamcommunity.com/app/70400/discussions/0/1474222595290587328)), pay and offers in Battle Brothers ([dev blog](https://battlebrothersgame.com/dev-blog-95-contract-changes/)), offer tiers I–III in Songs of Syx ([devlog](https://itch.io/devlog/224835/project-update-trade-offers.amp)), gigs and stock from Street Cred in Cyberpunk (memory).
- **A reason to fill a dull order:** standing toward the next tier.

**Is it worth building?** Yes, if it is small and changes the board. Build it as **Standing per division, 4 tiers**. Each tier changes three things: (a) the band mix (more Reach and Long shot), (b) the gate ceiling (★ and level asked), (c) the reward menu (tier 2 adds recipe or family hints, tier 3 adds trader reservations, tier 4 adds the notable client chain). Don't build per-client reputation for every AI-named client: those clients are throwaway flavor. Keep per-client memory only for **recurring patrons** (see §7), where the AI can voice continuity. Don't let Standing mint Prestige (D-0382: "no automatic request Prestige faucet"). Rank should count fills that meet the gate, not quality above it (FFXIV's rule), so a modest crafter still climbs.

### (5) Direct sale as the floor

The working designs share three properties:

1. **A spread**: RimWorld 60% sell and 140% buy; Battle Brothers 110% versus 150% for non-local goods; airaider's Market already buys at 2 × value (D-0391).
2. **A category multiplier** for things the game doesn't want sold in bulk (RimWorld weapons ×0.2).
3. **A finite purse that refills on a schedule** (RimWorld trader silver, KCD merchant coin).

Stardew's uncapped shipping bin works as a floor only because raw prices are low next to processing. That suits a farming game where shipping *is* the business, and it is wrong for airaider.

**Recommendation.** Direct sale at **50–60% of value, scaled by quality**, into a **weekly buyer purse per division** (for example 150–300 gold early, growing with base tier). Excess beyond the purse does not sell: say "the buyer is out of coin". Do not give it away the way RimWorld does. Add one simple saturation rule for the same family sold within 4 weeks: each further piece sells at −10%, floor 30%, shown on the sale line. Purse plus spread is enough for v5. Add saturation only if a test shows repeat-dumping.

### (6) Fun ways to deliver

- **Which piece goes to which order.** FFXIV's menu and Roll for the Galaxy's trade-or-consume fork, applied to the squad: "this ★3 haft fills the Warden's order (+180 gold, Standing) or goes on Kael's kit". Show both on one line. This is the core decision and it is free to build.
- **Bundles.** Stardew's Community Center bundles (memory) and RimWorld trade requests ask for a set. A bundle order ("3 Stews, total Hearty 20+") lets the player spread quality across pieces.
- **Gates with bonus tiers.** The gate passes, and gold rises by tier above it (FFXIV). Over-quality is rewarded but never required.
- **Rejection risk.** Hidden rejection is WoW's lottery and is hated. Make **pass or fail visible before commit**. The only risk lives in the craft gamble, and it never destroys anything (D-0393, D-0394). A failed craft stays in stock for another order or the squad (D-0382 already allows unassigned commission gear).
- **Bidding and terms.** Battle Brothers style: the total is fixed, and the player picks terms such as "half in advance" or "bonus if delivered early". A full bidding minigame isn't worth it: Battle Brothers itself judged a deeper negotiation minigame "not feasible".
- **Rival clients.** Two orders want the same rare input or piece. Rivals compete for *your* output, never against you for orders.
- **Substitution at a cost.** Shop Titans' "suggest": deliver a near-miss with the client's consent at a lower premium. This keeps fill rate up without lowering gates.

---

## 3. (7) Recommended order system for airaider

### 3.1 The order card

```
[Smithing] The Warden of Hollin Ford  (AI: name, purpose, one line)
  Wants:   kit, built on BLADE + HAFT, Guard +2 or better, ★3+
  Bonus:   ★4 → +40%   |   any Iron-family blade → +1 Standing
  Not:     Cursed
  Due:     week 41 (5 weeks)          Band: Reach
  Witness: haft — Bram can make Ash Haft ★3 (Crafting 6); blade — in stock
  Reward (pick 1):  260 gold  |  Iron Ingot ★4 ×2  |  reserve 1 slot at the week-44 trader
```

The engine owns every field except the client's name, purpose and line (D-0382). Gates, bonus tiers and witness come from the engine's tables. Pass or fail and the payout show before commit.

### 3.2 Order types per division (with tags)

| Division | Ask shapes | Example |
|---|---|---|
| **Smithing** | base-type pattern + skill mod gate + ★/level | "blade + haft, Guard 2+, ★3+"; "any plate base, Iron family, level 20+" |
| **Tailoring** | modify a supplied kit, or a garment | "sew a Stealth trim onto *their* kit ★2, keep its mods"; "3 garments, Wool family, Warmth 6+ total" |
| **Cooking** | family rule + tag thresholds + exclusions, often a bundle | "Stew, Hearty 8+, no Bitter"; "Feast ×1 or Roast ×3, Fresh 12+ total" |
| **Alchemy** | property + tier + forbidden side effect | "Tonic, Clotting II, no Drowsy"; "Flux ×2 for the Smiths' guild" (feeds another division) |
| **Crafting** | part or fixture by base type + family + ★ | "Ash Haft ×3, ★2+" (bulk); "Bunk frame, Oak family, ★3" |

There are three kinds across all divisions: **Single**, **Bundle** (a set, the total counts) and **Modify** (the client supplies the base; this suits Tailoring and Smithing re-tunes).

### 3.3 Generation rules

Each week, per division:

1. **Build the candidate pool** from (a) **known families and recipes** (the journal, D-0393), (b) **stock**: materials, finished pieces, this week's loot, (c) **crafters**: each crafter's ceiling in the division (★ and capacity from skill and talent, D-0394), (d) **visible supply**: the trader calendar's next two visits and the quest drop tables the player can target.
2. **Classify each candidate** by its cheapest witness path:
   - **Ready**: the solution exists in stock, or one craft by an available crafter reaches it now.
   - **Reach**: one step is missing, and that step can be done inside the deadline (another division's craft, a targetable quest drop, the next trader, training a crafter up by a reachable amount).
   - **Long shot**: two steps, or a step that depends on a rare drop or a crafter you don't have, still with a stated witness.
   - Drop any candidate with no witness, the WoW rule.
3. **Deal the board by Standing tier** (§3.6). Three slots per division board (two at unlock):

   | Standing | Ready | Reach | Long shot |
   |---|---|---|---|
   | 1 | 2 | 1 | – |
   | 2 | 1–2 | 1–2 | 10% chance replaces one |
   | 3 | 1 | 1–2 | 1 |
   | 4 | 1 | 1 | 1 (plus the notable chain) |

4. **Bias toward fresh things.** Weight toward families and base types from **this week's loot** and **the newest recipe**, so new drops create new demand. Never the same family twice on one division board within 4 weeks.
5. **Event modifiers from the world**, Battle Brothers style: a war season adds one Smithing Reach, winter lifts Tailoring and Cooking, a plague lifts Alchemy, and the trader's kind for the coming visit skews one board. All engine-chosen from the calendar, all shown.
6. **Deadlines by band**: Ready 1–2 weeks, Reach 3–6 weeks, Long shot 6–12 weeks. Terms are fixed when posted, unaccepted orders rotate out, and the D-0382 rules on due weeks and the one preparation contract carry over. Recommendation: allow **one held Reach or Long shot per division**, not one in total, since five divisions now exist. That is a tunable.
7. **One starred order a week** across all boards (FFXIV), with ×1.5 gold. The engine picks a Ready or Reach order in the division the player has neglected longest.

### 3.4 The reward menu

Each order offers **2 choices** (Long shot: 3), RimWorld's "pool of 3":

- **Gold premium**, by band, as a share of value: Ready 115–125%, Reach 135–155%, Long shot 170–200%. This fits D-0393's 120–150% and stays below the Market's 2 × buy price (D-0391). Quality bonus tiers above the gate add up to +40%.
- **An input the player lacks**: a material ticket of a family or base type that is short. This feeds the next order.
- **Standing**, as an alternative to gold. RimWorld lets goodwill replace items; here it doubles the Standing gain instead of gold.
- **A recipe or family hint**: "the Warden's cook shows you the Roast rule". From Standing 2.
- **A trader reservation**: hold one slot of the next visit's stock, or see one hidden slot early. From Standing 3. It ties orders to the gold sink (D-0393): orders don't only *make* gold, they shape what gold can buy.
- **A recruit lead**: a Stranger ticket with one guaranteed trait. Long shot only.

### 3.5 Saturation rules (all shown in the UI)

- Finite slots: 3 per division board. **12 deliveries per week in total** is reasonable for v5 (FFXIV's number; airaider's boards are smaller, so in practice the slots bind first).
- Direct-sale purse per division per week, at a 50–60% spread (§2.5).
- Same-family repeat penalty on direct sale, −10% per piece within 4 weeks (add only if needed).
- A client's premium never rises from haggling; terms are negotiable, the total is not (Battle Brothers).
- A board never refreshes on demand.

### 3.6 Reputation ladder: Standing per division

Four tiers per division: **Unknown → Known → Trusted → Renowned**. Thresholds count **fills that pass the gate** (FFXIV), for example 3 / 8 / 16 fills. Standing changes the band mix, gate ceilings and reward menu (§3.3, §3.4). It decays to no lower than its current tier, so it is never lost. At Trusted, one **recurring patron** per division appears: a named client who keeps their AI voice in memory across orders and has a 3-step chain (FFXIV's rank stories, Battle Brothers' consequences). For example, the Warden asks for a guard captain's kit, then arms for the ford garrison, then a masterwork for the Warden; the last step is a Long shot with a unique reward. Cost to build: one counter per division, one table, one recurring-client record. Cheap.

### 3.7 With and without material type tags

**With tags** (a base type such as blade, haft, plate, cloth panel, trim, liquid base or reagent salt, plus a family such as Iron, Bronze, Ash, Oak, Wool, Silk, Barrow herbs):

- Orders can ask for **structure** ("blade + haft") and **origin** ("Iron family"). That gives many legal fills per order, which raises fill rate without lowering gates.
- Witness paths are **specific and huntable**: "needs a haft: Crafting makes it from Ash, or Hollin quests drop hafts". Orders turn into pursue targets for quests and the trader.
- **Cross-division demand appears naturally**: Smithing orders create Crafting demand for hafts and Alchemy demand for flux.
- Exclusions and bonuses ("no Cursed", "Iron family +1 Standing") come free.
- Saturation can work per family ("Iron goods saturated this month"), as Patrician does per good.

**Without tags** (today: star, level and skill mods only, D-0304):

- Orders can only ask for numbers: "kit ★3, +2 Guard, level 20+". Every Smithing order is the same order with different digits, the "everyone only wanting the highest quality" funnel from the WoW retrospective.
- The witness is always "get a higher star", so look-ahead has no direction. Cross-division demand needs hand-written links, and Cooking and Alchemy still need *their* tags (Hearty, Bitter, Clotting) anyway.
- Generation is simpler, and a fill-rate floor is still possible. But variety then rests on the AI's client flavor, and our findings say variety only comes from dealt inputs.
- **Minimum viable fallback:** a family tag only (Iron, Ash, Wool…) with no base type. That alone enables "Iron family" asks, family saturation and directed hunting.

### 3.8 Three sample weekly boards

The numbers are illustrative tunables. Value V is the engine's value of the piece.

**Early, week 8.** Standing 1 everywhere. Smithing, Cooking and Crafting are open; one Smith (Smithing 4, ceiling ★2), one Cook, one carpenter. Recent loot: Iron scraps, Ash timber, river herbs.

| Division | Order | Band | Reward (pick 1) | Why it's interesting |
|---|---|---|---|---|
| Smithing | Ferryman: kit on blade + haft, Guard 1+, ★2, due wk 9 | Ready | 1.2V gold · Iron Ingot ★2 ×2 | First commission; teaches gate and witness. Competes with putting that kit on your own merc |
| Smithing | Militia sergeant: any plate base, Iron family, ★2, due wk 12 | Reach | 1.4V gold · Standing ×2 | You have no plate. Witness: Hollin quests drop plate; set a Pursue target |
| Cooking | Mill workers: Stew ×3, Hearty 6+ total, due wk 9 | Ready | 1.2V gold · Spice ×3 | A bundle: spread your herbs across three pots or eat them yourself (Morale) |
| Cooking | Wedding: Roast ×1, Fresh 5+, no Bitter, due wk 11 | Reach | 1.35V gold · Roast rule hint | The river herbs are Bitter; you need another herb (trader wk 10) |
| Crafting | Smiths' yard: Ash Haft ×2, ★1+, due wk 9 | Ready | 1.15V gold · Ash Timber ★2 | Feeds your own Smithing order: sell the hafts or keep them for the Ferryman kit |

The ★ starred order: Crafting (newest division) at ×1.5. Direct-sale purse: 150 gold per division. Five orders, three Ready, two Reach; every order has a witness.

**Mid, week 80.** Smithing Trusted (3), Cooking Known (2), Alchemy Known (2), Tailoring Unknown (1), Crafting Known (2). Two Smiths (ceilings ★3 and ★4). Recent loot: Bronze relic shards, a Silk bolt, Barrow herbs.

| Division | Order | Band | Reward | Why |
|---|---|---|---|---|
| Smithing | Warden of Hollin Ford (recurring patron, chain 1/3): blade + haft, Guard 2+, ★3+, ★4 bonus +40%, due wk 85 | Reach | 1.45V gold · Iron Ingot ★4 ×2 · trader reservation wk 84 | The haft is the missing step (Crafting); the ★4 bonus tempts the gamble (D-0394 temper); opens the chain |
| Smithing | River guild: any Bronze-family kit, level 30+, Stealth 1+, due wk 81 | Ready | 1.2V gold · Standing ×2 | Fresh loot creates its own demand; quick Standing |
| Smithing | Mercenary rival company: masterwork kit ★5, Guard 3 + Valor 2, due wk 92 | Long shot | 1.9V gold · recruit lead (Stranger ★3) · Silk ★4 | Needs the ★4 smith to get lucky or a trained crafter; the witness names the trader's ★5 ingot in wk 88 |
| Cooking | Garrison: Feast or Roast ×3, Hearty 15+ total, no Bitter, due wk 82 | Ready | 1.2V gold · Spice ★3 | Barrow herbs are Hearty but Bitter, so you pick which pots get them |
| Alchemy | Smiths' guild: Flux ×2, Purity II, due wk 83 | Reach | 1.4V gold · Standing ×2 | Cross-division: the same flux would raise your own Smith's ceiling for the Warden order. Sell or keep? |
| Alchemy | Plague doctor: Tonic, Clotting II, no Drowsy, due wk 81 | Ready | 1.25V gold · Barrow reagent ×2 | Infirmary competition: you need tonics too |
| Tailoring | Courier: sew a Stealth trim on *their* kit ★3, keep mods, due wk 84 | Reach | 1.35V gold · Silk trim | The botch risk lands on the client's kit; preview shows it. Grows Tailoring Standing |
| Crafting | Warden's men: Ash Haft ×3, ★3, due wk 83 | Reach | 1.35V gold · Oak Timber ★3 | Conflicts with the Warden kit: your best haft can go to only one of them |

Starred: Tailoring (most neglected). War season in the calendar added the third Smithing slot's Long shot. Mix: 3 Ready, 4 Reach, 1 Long shot.

**Late, week 180.** Smithing Renowned (4), the rest Trusted (3). Five crafters, two of them ★5-capable. The bank is large, so the order rewards that still bite are not gold.

| Division | Order | Band | Reward | Why |
|---|---|---|---|---|
| Smithing | The Warden (chain 3/3): masterwork, blade + haft + plate, Guard 4 + Command 2, ★5, Iron family, due wk 190 | Long shot | 2.0V gold · unique named relic · Renowned title | The chain's payoff; needs three divisions' parts and one gamble |
| Smithing | Duke's armoury: 3 kits, any base, level 60+, total Guard 9+, due wk 184 | Reach | 1.5V gold · 2 trader reservations | A bundle: spread mods across three kits, or put your best one on a merc |
| Smithing | Border fort: Bronze kit ★4, due wk 181 | Ready | 1.2V gold · Standing | The routine fill that feeds the purse |
| Cooking | Royal hunt: Feast, Hearty 20+, Fresh 15+, no Bitter or Smoky, ★5, due wk 186 | Long shot | 1.8V gold · the Royal Feast rule | Two exclusions against your common stock; the new rule is the prize |
| Alchemy | Rival alchemist bids for your Flux ×4 Purity III, due wk 182 | Reach | 1.5V gold · or decline and keep it | Your Warden masterwork needs the same flux. A rival client, not a race |
| Tailoring | Spymaster: Stealth 3 trim onto a Silk-family kit, due wk 185 | Reach | 1.4V gold · Spy recruit lead | The recruit lead is the late game's real currency |
| Crafting | Guild hall: fixtures ×4, Oak family, ★4, due wk 188 | Reach | 1.35V gold · Refinement discount 1 step | Ties orders into the main gold sink (D-0393 §5) |

Late boards pay in **things gold cannot buy**: chain uniques, rules, recruit leads, trader reservations, Refinement discounts. That keeps orders wanted when gold is plentiful, the WoW patron lesson (knowledge points over commission). Mix: 1 Ready, 4 Reach, 2 Long shot.

### 3.9 Build order

1. **Card, gates, witness, and the Ready/Reach bands** on the Smithing board, with direct sale at a spread plus a purse.
2. Starred order and reward menu.
3. Standing tiers and the Long shot band.
4. Recurring patron chains, world and calendar modifiers, rival clients.

Test with a fill-rate log: for each week, the share of orders filled per band and the share expired with a witness the player never used. Targets as in §2.1. A board that expires many Reach orders whose witness was available means the witness is not shown well enough.

---

## 4. What would change the recommendation

- If a playtest shows the trade-or-squad fork rarely bites (orders always win or always lose), raise or lower the Ready premium, not the gates.
- If players ignore Long shots, tie more unique rewards to them before adding new mechanics.
- If tags are rejected, use the family-only fallback (§3.7). If even that is rejected, cut the boards to 2 slots per division and put variety into exclusions and bundles, accepting the "numbers only" sameness.
