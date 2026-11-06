# G: Song of Syx's balance principles, and how other management games make pressure, sinks and a next goal

Agent G, E-0087, 2026-11-06. Web research only; no code, no model calls. Every source is linked inline. **(memory)** marks a fact from my own knowledge that I did not confirm on a fetched page. Several Syx primary sources (songsofsyx.com wiki, the Steam history page, SteamDB) blocked the fetch, so some wiki lines below are taken from search-result snippets. Those are marked **(snippet)**.

---

## 1. Song of Syx: the developer's balance principles

Song of Syx is by Jake ("Gamatron" on Steam; a second account, "Vanir", replies as [developer] in recent threads). The developer has never published one "balance philosophy" post. The principles below are pieced together from his devlogs, patch notes and forum replies. They are ordered by how directly they bear on airaider.

**1. A city is not meant to be self-sufficient; trade and holdings bring what home can't.**
- Jake, 2020 interview: "a city is not supposed to be self-supportive". Goods have to come from "the villages and towns that is under your control", and he wants to "emphasise the importance of trade" ([Indie Game Picks interview](https://indiegamepicks.wordpress.com/2020/04/18/songs-of-syx-interview/)).
- Devlog "The World and Beyond": "Regions can produce resources if you tax them", and shipments "are needed to accept any form of resources from the outside world" ([itch devlog](https://songsofsyx.itch.io/songs-of-syx/devlog/157425/the-world-and-beyond)).
- This is the source of our "home and quests feed each other" principle (vision.md, D-0289). Some goods are cheaper, or only possible, from outside. The developer said domestic vegetables and fruit are "a 'never' thing" because importing them through trade or tribute costs less. He called that something to revisit, not something he intended ([Steam, farm balance](https://steamcommunity.com/app/1162750/discussions/3/4141689292532033842/)). The lesson is that make-versus-buy should be a live choice. One side should not always win.

**2. Money is for spending, never for hoarding, and it decays.**
- "You start with 0 credits, so if you want to get into the game, you'll have to export something first." Also: "There's no benefit to hoard credits, you should use them to import stuff." ([itch devlog](https://songsofsyx.itch.io/songs-of-syx/devlog/157425/the-world-and-beyond)).
- The world-economy rule is "simply money = money*0.9 each year". Credits are "a credit value really that goes from 0-1, visualized as money". Buying lowers the value and selling raises it, and the decay "balances the whole world economy" ([Steam, inflation thread](https://steamcommunity.com/app/1162750/discussions/0/4510921146057354604/?l=english)).
- Wiki: "Denarii (Syx's currency) loses value over time to inflation." "Hoarding money does provide a small Riches fulfillment" but "attracts the attention of raiders and jealous neighbors" ([wiki.gg Trade](https://songsofsyx.wiki.gg/wiki/Trade)).
- So a pile carries three pressures at once: it decays, it draws threats, and it gives only a token reward. Players hated the plain decay. One called it a fixed cash removal that "works like theft", penalises saving and rewards debt (same Steam thread). The threat half (wealth draws raiders) drew no such complaints.

**3. Labour is the value unit, and all industries pay the same per worker-day.**
- Vanir: "All industries have the same income. A day of working somewhere is worth 200 denari for the AI." Fish at speed 3 therefore costs about 200/3. Processed goods add their input costs ([Steam, v68 balance](https://steamcommunity.com/app/1162750/discussions/0/604146154959070913/)).
- This is the same idea as our work point pegged to gold (D-0321 #6). Syx confirms it holds up at scale.

**4. Every path has the same ceiling but peaks at a different time. That is how Syx avoids a dominant strategy.**
- V68: "All industries now have the same possible maximum boost at the same cost, making it viable to specialise in whatever." Also: "Farms are best at first, then comes mines, refiners and finally workshops that are best late game." ([GamingOnLinux, V68 notes](https://gamingonlinux.com/2025/01/impressive-colony-building-sim-songs-of-syx-is-getting-ready-to-leave-early-access-with-a-big-new-beta)).
- V71: "Early trade is more expensive, but in the late game every resource can turn a profit depending on circumstance"; "Trade prices rewamped with more randomness to balance climate/race bonuses" ([Steam announcements, V71](https://steamcommunity.com/app/1162750/announcements/)).
- When one source runs away, the developer treats it as a bug. On conquered-city banks out-earning a whole industry: "The banks thing is not really intended… the global buildings are probably too effective" ([v68 thread](https://steamcommunity.com/app/1162750/discussions/0/604146154959070913/)).
- Focus beats spread: "It's better to focus on one resource than several" (regional tax, [devlog](https://songsofsyx.itch.io/songs-of-syx/devlog/157425/the-world-and-beyond)).

**5. Growth raises the bar. Expectations climb with population.**
- Wiki **(snippet)**: expectation "increases with the population in your settlement". "Happiness is fulfillment in proportion to expectations". Growth "will also increase standards and expectations of everyone", and "Immigrants have lower expectations" ([Citizens](https://songsofsyx.com/wiki/index.php/Citizens), [Settlement](https://songsofsyx.com/wiki/index.php/Settlement)).
- V61 **(snippet)**: law "much easier at first and climbs with your population" ([wiki Steam history](https://songsofsyx.com/wiki/index.php/Steam_history)).
- V71: "Accident rates are now reduced and disabled below 150 employees, but scale up exponentially with larger populations." Raiders are locked out below 200 population ([V71 summary](https://simstructures.com/songs-of-syx/)).
- So the start is gentle, and pressure is a function of size, not of time. This is our D-0321 #5, "growth slows, never stops".

**6. What you own costs you every turn, and a perpetual cost is the goal.**
- V69: nobles "have no perpetual cost, and that's something 1.0 will address" ([announcements](https://steamcommunity.com/app/1162750/announcements/)). The developer treats a missing upkeep as a defect.
- Technology needs ongoing labour and paper. A player's collapse report: research points decay without labour, unlocked techs are lost, and "Technology isn't something you just achieve" ([Soban, "songs of societal collapse"](https://sobanthestranger.substack.com/p/songs-of-societal-collapse)). Players report a third of a 300-pop city maintaining tech ([Steam, progression problems](https://steamcommunity.com/app/1162750/discussions/0/594031066432449244/)).
- V68: "Hospitals need fabric to function" ([GOL V68](https://gamingonlinux.com/2025/01/impressive-colony-building-sim-songs-of-syx-is-getting-ready-to-leave-early-access-with-a-big-new-beta)). Services consume crafted goods, so services create steady demand for workshops.

**7. Staples first, luxuries and variety later. Variety is a multiplier, not a gate.**
- "I see grain as the staple food, and the others as subsidiaries and mid-game luxuries." Food preferences should matter later, not early ([farm thread](https://steamcommunity.com/app/1162750/discussions/3/4141689292532033842/)).
- Wiki Food: "A typical citizen will eat one unit of food every two days"; there is "an additional health bonus and fulfillment for food variety if multiple preferred foods are available"; "Food Stalls are necessary for species to receive extra fulfillment for eating their preferred foods" ([wiki.gg Food](https://songsofsyx.wiki.gg/wiki/Food)).
- This matches our split baskets (D-0302): a new good adds to the score and does not split it.

**8. Rations are a crafted consumable whose demand comes from the army.**
- "No species enjoys eating Rations, but they do decay very slowly and are used to feed armies on the world map." Rations are made from food plus a preserver such as herbs ([wiki.gg Food](https://songsofsyx.wiki.gg/wiki/Food); Rationmakers on [wiki.gg Crafting](https://songsofsyx.wiki.gg/wiki/Crafting)). V68: "Considerable logistics is needed for large armies."
- Syx has a production chain whose only sink is going out to fight. For airaider, that sink is the quest. I found no "banquet" mechanic in Syx sources. The closest things are food stalls and taverns ("If a tavern is nearby, they will go there to eat and enjoy it so much more", [v49/50 devlog](https://songsofsyx.itch.io/songs-of-syx/devlog/117688/v49-v50-tastyness-in-hd)).

**9. The next goal is to expand, to reach bigger markets and more land.**
- "They are fully mature all the time. The idea is that you should simply expand to get access to more and bigger markets" ([farm thread](https://steamcommunity.com/app/1162750/discussions/3/4141689292532033842/)). Jake wants the player expanding "until it becomes a true metropolis" ([interview](https://indiegamepicks.wordpress.com/2020/04/18/songs-of-syx-interview/)).

**10. Logistics, spoilage and tolls are friction that keeps trade a choice and not a vending machine.**
- Shipments arrive "every other day". Tolls go to caravans, so "being between to trading factions will earn you credits" ([devlog](https://songsofsyx.itch.io/songs-of-syx/devlog/157425/the-world-and-beyond)).
- V68: "Export depots have spoilage."
- V71: tariffs work both ways; there is a per-item logistics cost; and "grain price increased to reflect real transport cost". In place of hard trade caps, "ai factions are more reluctant to trade their excess with others" ([announcements](https://steamcommunity.com/app/1162750/announcements/)).
- Selling too fast crashes the price ([inflation thread](https://steamcommunity.com/app/1162750/discussions/0/4510921146057354604/?l=english)). An oversaturated good becomes "almost worthless" without a price floor ([wiki.gg Trade](https://songsofsyx.wiki.gg/wiki/Trade)).

**11. Short-term levers are bought with long-term cost.**
- V71: "Tax rate replaced with 'Squeeze' — temporarily gain a lot of resources at the cost of high city devastation". Law is "primarily about trading happiness for loyalty" ([announcements](https://steamcommunity.com/app/1162750/announcements/)).

**12. There is always a floor, and idle capacity turns into money.**
- V68: "Excess world workforce generates denari" ([GOL V68](https://gamingonlinux.com/2025/01/impressive-colony-building-sim-songs-of-syx-is-getting-ready-to-leave-early-access-with-a-big-new-beta)). Net worth counts the population, with each person worth "upbringing time x the cheapest food in Syx x 2".

**13. Prefer depth and learning over frustration and boredom.**
- V69: "I've also balanced the game to be easier in general, allowing for more freedom and creativity." Harder balance "generally creates more frustration". "I want a game that you can learn from for as long as possible, not quit because of boredom" ([announcements](https://steamcommunity.com/app/1162750/announcements/)).
- The developer's advice to new players is to start with worker-less services (wells, dorms), because "advanced services… aren't worth it early game" **(snippet, Gamatron on Steam)**.

**Points I could not confirm.** That Syx has "no money for much of the game" is only partly confirmed: you start with 0 credits, and credits exist only for trade. That citizens draw no wages and the domestic economy runs on goods and labour is **(memory)**. Explicit banquets: no evidence found.

**Syx in one line.** Value is labour. Needs and services make the demand, and the bar rises with size. Every asset has upkeep. Money buys only what home can't make or chooses not to make, and it decays or draws threats if hoarded. Paths share a ceiling but peak at different times. The next goal is always to expand.

---

## 2. Other games: repeatable sink, next goal, pressure

| Game | Repeatable sink (what drains every cycle) | Next goal (what pulls the player) | Pressure (why you can't coast) |
|---|---|---|---|
| **Song of Syx** | Needs/services eat goods daily; tech and nobles carry upkeep; credits decay ×0.9 a year; rations feed armies | Expand to bigger markets and more regions; the next population tier | Expectations, law and accidents scale with population; hoarded wealth draws raiders |
| **RimWorld** | Food, medicine, apparel wear **(memory)**; buying at ~140% and selling at ~60% of market value ([wiki Trade](https://rimworldwiki.com/wiki/Trade)) | Aspirational trader stock: exotic traders sell "bionic body parts", glitterworld medicine, advanced components (same page); orbital traders about every 15 days | Raid points scale with wealth: "Storyteller Wealth = Items + Creatures + (Buildings × 0.5)", plus points per colonist ([wiki Raid points](https://rimworldwiki.com/wiki/Raid_points)); getting rich makes you a target |
| **Battle Brothers** | Daily wages per brother, food, tools to repair armour, medicine, ammo **(memory, consistent with forum reports)**: "I do contracts, get paid, and then spend that money on upkeep, food, supplies, ammunition, and filling in lost brothers" ([Steam](https://steamcommunity.com/app/365360/discussions/0/575994948960164271)) | Better recruits and named gear; renown unlocks bigger contracts **(memory)** | Pay rises by "a cumulative percentage of base wage per level" (Dev Blog #110 via [GameBanshee](https://gamebanshee.com/k4hqy)); wage demand depends on background ([Dev Blog #33](https://battlebrothersgame.com/?p=1345)); brothers ask for raises once the company holds ~30k crowns (forum); losses compound into a death spiral |
| **Darkest Dungeon** | Gold per hero per visit: stress relief at Abbey/Tavern, quirk and disease treatment, provisions before each dungeon, skill and gear upgrades, trinkets ([wiki.gg Gold](https://darkestdungeon.wiki.gg/wiki/Gold)) | Hamlet buildings bought with a separate currency, heirlooms (same page) | Stress and injury make the roster need care every week; recruiting is free, so heroes are expendable and gold is the scarce thing |
| **Dwarf Fortress** | Food, drink, clothing wear **(memory)** | Fortress rank titles from created and exported wealth ([wiki Siege](https://dwarffortresswiki.org/index.php/Siege)) | "More wealth attracts more attacks"; sieges start at a created-wealth rank ([wiki Wealth](https://www.dwarffortresswiki.org/index.php/DF2014:Wealth)) |
| **Banished** | Tools and clothes wear out with use: "these tools wear out and need to be replaced", and without them work is "much slower" ([banished-wiki Tool](https://www.banished-wiki.com/wiki/Tool)); firewood and food every winter **(memory)** | Grow the town; the next building tier | No money at all; winter and population growth eat stock; the tailor needs tools, so chains depend on each other |
| **Frostpunk** | Coal for the generator, food rations ([Wikipedia](https://en.wikipedia.org/wiki/Frostpunk)) | Survive the next cold snap; research | Hope and discontent; "if hope stays too low or discontent too high" the city revolts (same) |
| **Anno 1800** | Each tier consumes its goods continuously **(memory)** | Upgrade houses to the next population tier, which needs all basic goods ([community summaries](https://anno1800.fandom.com/wiki/Population?oldid=3313)) | Each tier needs workforce from every tier; luxury needs raise tax income |
| **Mount & Blade: Bannerlord** | Troop wages each day **(memory)** | Fiefs, renown, a kingdom | Passive income gets a weak write-up: "Active income (loot, prisoners, smithing, ...) makes you wealthy. Passive income helps you maintain that wealth"; caravans "a complete waste of money" ([Steam threads](https://steamcommunity.com/app/261550/discussions/0/3596716230237568922)); late loot dwarfs everything |
| **Kingdom Come: Deliverance II** | Repairs, food, gear (weak) | Better armour, but looted gear beats shop stock | The economy "kind of falls apart once you reach the Kuttenberg region"; Vávra reportedly called the economy one of the biggest problems ([Destructoid](https://www.destructoid.com/kingdom-come-deliverance-2s-late-game-economy-may-get-rebalanced-soon-ish/)); merchants run out of cash and there is nothing to buy |
| **Stardew Valley** | Seeds, buildings, upgrades early **(memory)** | Community Center bundles, house and tool upgrades **(memory)**; late game the 10M Gold Clock, a "money dump" ([TheGamer](https://www.thegamer.com/stardew-valley-gold-clock-guide/), [forum](https://forums.stardewvalley.net/threads/do-you-think-if-the-value-of-golden-clock-is-reasonable.32177)) | Little pressure; late content priced in Qi Gems, so "gold has become obsolete" ([Steam](https://steamcommunity.com/app/413150/discussions/0/3059619574654262497)) |
| **Football Manager** | The weekly wage bill against a board-set wage budget ([FM Scout finances](https://www.fmscout.com/finances.htm)) | Sign the next better player; fit them under the wage budget | Wages are long contracts, so a signing is a recurring cost, not a one-off; overspending angers the board **(memory for board mechanics)** |

**General writing on economies.**
- **Daniel Cook, "Value chains"** ([Lost Garden](https://lostgarden.com/2021/12/12/value-chains/)). Every chain must end in an anchor, a player motivation. When surplus pools, "there is no longer a pull on the earlier nodes". An "abundance in one location might be driven by a lack of sinks further down the chain". Keep sinks slightly larger than sources. "Identify your value anchors and tell them to the player at the very start". "You almost never want a true exponential source."
- **Lehdonvirta and Castronova, *Virtual Economies*** (via a [reading summary](https://www.antoinebuteau.com/virtual-economies-book-summary/), not the book). Judge a sink on efficacy, adjustability and user acceptance. The most effective sinks are often the least acceptable, so disguise sinks as gameplay. Designers often fail by adding sinks late.
- **Jesse Schell, the Lens of Economy.** "How can my players earn money?" and "What can my players buy? Why?"; is money too easy or too hard to get; are the earning and spending choices meaningful ([gitbook copy](https://gamefroot-developer.gitbooks.io/jesse-schell-the-art-of-game-design-lenses-1-to-1/content/046.html)).
- **Ian Schreiber and Brenda Romero, *Game Balance*** (book, not fetched): economic systems, time as a currency, and balance as continuous iteration **(memory/secondary)**.
- **Soft versus hard caps (memory, general practice).** A hard cap stops a stat. A soft cap makes each extra point cost more or give less (diminishing returns), so the player always has something to spend on but is steered to spread out. Syx's V70 "Hunters effective for a bit longer, but diminishing returns per employee" and the exponential accident rate above 150 employees are soft caps.

---

## 3. What transfers to airaider's weekly loop, and what clashes

### Transfers well
1. **Labour as the value unit (Syx 3).** We already have it in WP = 10 gold. Syx shows it scales. Every crafted good can be priced as its inputs plus the worker's WP, and the price follows from that.
2. **Demand from needs and services, with variety as an add-on (Syx 6, 7).** Our six needs and split baskets already do this. Crafting divisions slot in as the makers of need goods: cooking for Food and Drink, tailoring for Clothing, alchemy for Medicine. That is Syx's "hospitals need fabric" pattern.
3. **A consumable whose sink is the expedition (Syx 8; Darkest Dungeon provisions; Battle Brothers food, tools and medicine).** This fits best. A quest is our army march. Provisions, bandages, potions, ammunition and repair kits consumed per quest give crafting steady demand every week and scale with how much the squad goes out, which is the core loop.
4. **Upkeep on what you own (Syx 6; Battle Brothers wages; Football Manager wage bill).** We have wages that rise with level (balance.md). The lesson from Syx is to make every owned asset a weekly cost, not a one-time price. Gear upkeep (wear and repair) is the missing one, and it lands on the squad.
5. **Equal ceilings, different peaks (Syx 4).** This is a direct template for crafting divisions and the D-0392 branches: each division's best return comes at a different stage of the game, so no division dominates and the player re-plans as they grow.
6. **Home can't make everything; outside brings the rest (Syx 1; RimWorld exotic stock).** This is our principle already. For crafting it means the top-tier reagents and materials come only from quests or trade, so gold buys the last ingredient, not the whole item.
7. **Pressure scales with size, not time (Syx 5; RimWorld raid points; Dwarf Fortress sieges).** It suits "growth slows, never stops". A soft cap on per-merc upkeep that grows with roster size and level is the Football Manager wage-bill shape.
8. **The next goal is visible and on a schedule (Syx 9; RimWorld traders every ~15 days; Anno house upgrades).** In a weekly loop this is a stall rotation or a visiting trader with known high-end stock the player can save toward. That is the designer's RimWorld point.
9. **Easier but deep (Syx 13).** This matches D-0321 #1 ("hard is good") only partly. Syx's experience says to prefer depth over harsher numbers, which echoes our finding that higher fees made players take less risk (E-0013 C).

### Clashes, or needs care
1. **Money decay (Syx 2, ×0.9 a year).** Players resented it ("works like theft"). In a 240-week game where the player plans the week, a visible tax on savings punishes the very saving-toward-a-goal we want (balance.md: the bot "saves gold for such a goal"). Use the other half of the rule instead: a pile draws threats or prices go up, not a deletion.
2. **Wealth-scaled threat (RimWorld, Dwarf Fortress, Syx raiders).** Our quests are chosen, not imposed, and the player picks difficulty. A wealth-scaled raid would be a new system and would cut against D-0321 #9 ("player's choices are the lever"). If it is used at all, keep it soft and optional: richer companies attract richer and harder quest offers.
3. **Spoilage and logistics friction (Syx 10).** Fiddly in text-UI at 15 minutes a week. One tunable such as "rations keep N weeks" is enough. Shipments and tolls are not.
4. **Losing tech you've unlocked (Syx 6, the collapse story).** Too punishing for a squad game whose core is roster building, and it would clash with "nobody leaves" and "nothing decays" in our merc rules (mercs.md, D-0298). Keep upkeep on consumables and wages, not on unlocks.
5. **"No money for much of the game".** Our gold comes from quests from week 1 and pays wages, so this does not transfer. What does transfer is that gold should mostly buy what home cannot make, not substitute for home production (E-0044).
6. **Squeeze-style trades (Syx 11).** These are interesting as one-offs, such as a "rush order" crafting toggle that burns double input for this week's output. They are not a sink.

---

## 4. Suggestions for the crafting system and the gold sink

The design question is what gold buys every week and why the player wants it. These are drafts in the spirit of "drafts carry my own ideas"; the designer judges.

**A. Make the quest the main weekly sink for crafted goods, Syx's rations pattern.**
- Each quest has a **provision cost** scaled by squad size and difficulty: rations from cooking, bandages or salves from alchemy, ammunition and repair kits from smithing.
- Short provisions cost odds or HP. They should not block the quest, so it doesn't become a chore wall.
- The player either crafts provisions (WP plus materials) or buys them at the Market at 2× value (balance.md's Market rule). Gold is spent every week, in proportion to how hard the squad works, and crafting saves gold. Make-versus-buy stays a live choice, which is Syx's open problem with imports.
- It ties every division to squad building: what you pack shapes the run.

**B. Gear wear and repair, the Battle Brothers and Banished tool pattern.**
- Kits lose condition per quest fought, more on hard quests. Condition lowers mods, not the kit's existence; "never destroys the piece" stays true.
- Repair costs smithing or tailoring WP plus a little material, or gold at a repair service. This is a per-merc weekly sink that grows with the roster's gear tier.
- Repair cost as a fraction of item value is the soft cap: better gear is dearer to keep. This lands on the squad-building decision of whether a 4★ kit on a mid merc is worth it.

**C. Consumable boosts that shape a merc for one quest.**
- One-quest buffs: an alchemy draught for +0.5 to a skill, a cooked feast for +Morale this week, a tailored ward-cloak against one damage type. Each is a crafted single-use item that feeds squad building directly.
- These are the "disguised sink" from Lehdonvirta and Castronova: players spend because it helps them win, not because a fee exists.
- Quality from the crafter's skill and traits answers the designer's "who crafts matters" test.

**D. Aspirational, schedule-visible stock that crafting needs, the RimWorld pattern without the E-0013 C2 failure.**
- A visiting trader (or the Trader-staffed Market's premium row) rotates **rare crafting inputs**: master reagents, rare hides, star-metal, and so on. These make tier-4 crafted gear and consumables possible, or let the forge push a mod past the cap.
- Show next visit's category a week ahead (Cook: show the anchor).
- Players buy these because a recipe they want needs them, which is Cook's chain-to-anchor rule. Premium stock is never just better versions of goods the base already makes.

**E. A weekly per-merc service, the Darkest Dungeon stress-relief pattern.**
- One optional gold-paid service per need building, such as "private room", "physician", or "bathhouse attendant". It adds a Morale step for named mercs this week.
- It scales with roster size and level, like the Football Manager wage bill, and it is chosen per merc, which is squad building again.
- Keep it as an option on top of goods-fed needs, not a replacement. A substitute would recreate "gold buys everything" (E-0044).

**F. Rules for the divisions, from Syx 4.**
- Give each division the same ceiling but a different best phase. For example, cooking is best early (provisions, Food), tailoring mid (Clothing need, cloaks, repairs), smithing mid to late (gear, repair), and alchemy late (tier-4 consumables, rare-reagent dependent).
- When one division out-earns the rest, treat it as a bug ("the banks thing is not really intended").

**What gold buys each week:** wages; provisions shortfall; repairs; one-quest consumables; per-merc premium services; rare inputs when the trader visits.

**Why the player wants it:** every item spent makes this week's quest safer or a specific merc stronger, so it is the squad-building loop with a price tag.

---

## 5. Risks, including lessons already recorded in our repo

1. **A premium merchant nobody needed (E-0013 C2, findings.md).** A shop is a sink only if crafting or something else wants its goods. Suggestion D must sell inputs to recipes the player already wants, never standalone luxuries. Check: what share of rare-stock purchases end in a crafted item the squad uses.
2. **An always-open Market makes gold buy everything (E-0044).** Suggestions A, B and E all offer a buy-it-with-gold path. If the Market always stocks provisions and repair, crafting becomes optional and gold the one currency. Mitigation: the Market's version costs 2× and is limited in stock, or premium services top up goods-fed needs and never replace them. Syx's answer is the same: trade has friction (tolls, logistics, reluctant factions), and the developer even calls domestic-never-wins a bug.
3. **Quest-only gold piled with nothing to buy (E-0026, E-0027).** If crafting runs entirely on home WP and materials, it gives gold nothing to do. Every division needs at least one gold-shaped input: rare inputs, a repair service, or buying shortfall. That keeps balance.md principle 7.
4. **Price as the lever for a sink's share (E-0014).** Raising repair or provision prices will not raise their share of spending; players do fewer quests or skip it. A sink's share follows its reasons, so tune what the consumable does, not what it costs.
5. **Raising recovery prices to make sinks real (E-0013 C).** Pricier healing made the player take less risk. Wear and provisions have the same danger. Keep them modest and tied to reward (hard quests pay more and consume more), so risk-taking still pays.
6. **Money decay is resented (Syx inflation thread).** Do not adopt ×0.9 a year. If a pile line fails, add a goal to spend toward (Cook, Schell) before taxing savings.
7. **Late-game collapse in other games: gold piles once the big buys are done.** Stardew ("gold has become obsolete"), KCD2 ("falls apart"), Bannerlord ("passive income… maintain that wealth"). Repeatable sinks must scale with roster tier (repair as a share of gear value, provisions as a share of difficulty), or week 150+ repeats it. Our bench's pile line ("no pile lasting over 10 weeks") is the test.
8. **The chore risk in a 15-minute week.** Wear, provisions and services are three new weekly checks. Following our text-UI parity rule, each must be one line with a sensible default (auto-provision from stock, auto-repair when below X%), or crafting becomes the chore wall the way wood once was (E-0039 playtest 5).
9. **A dominant division.** Without equal ceilings (Syx 4), one division, likely smithing given gear's squad-building pull, will absorb all workers. The bench should print each division's share of crafted value per stage.
10. **Tech-loss and upkeep on unlocks (Syx collapse story).** Do not copy it. It clashes with "nothing decays" (D-0298) and with a squad-building core.

**Sources not reachable:** the songsofsyx.com wiki pages (Mod_Security block), SteamDB, the Kotaku Darkest Dungeon endgame article, the Battle Brothers fandom wiki, and the RimWorld orbital trade page. Lines from these are marked **(snippet)** or **(memory)** above.
