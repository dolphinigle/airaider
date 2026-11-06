# Q: Quest targeting and weekly quest boards

Agent Q, E-0090, 2026-11-06. These are research notes only; nothing here is decided. Many wiki pages blocked automated fetches during this run (fandom.com returned 402 or 403, stardewvalleywiki.com 403, poewiki.net a bot wall, ufopaedia 526). A claim with a URL inline was confirmed from a page I fetched or from a search summary. A claim marked **(memory)** comes from my own knowledge of the game and was not checked this run. Numbers marked (memory) should be checked before anyone quotes them.

The designer's ask: "we really need to think through the 'I want to find a specific quest that gives xxx' with the new systems; it has to be a proper system. A Darkest Dungeon style is fine (random quests per week like now), just maybe more options, maybe 4 offered." Our current baseline ([docs/design/quests.md](../../../docs/design/quests.md)) is a 3-quest board (easy, medium, hard). The War Room at T2 offers a tick list of reward kinds plus one named good. That list guarantees one quest next week carries the wanted drop (on a random card, inside its budget) and weights the ticked kinds ×3 in the other drops' rolls.

---

## 0. Short answer

1. Most of the games I looked at that make chasing satisfying use **three layers**:
   - **A place-based table.** The player learns that a place or monster gives a kind: Darkest Dungeon regions give heirlooms, Monster Hunter monsters give parts, Diablo III acts give materials, Warframe nodes give items.
   - **An exact preview of the offer on the card or door.** Darkest Dungeon's reward strip, Hades' door icon, XCOM's mission reward, the Slay the Spire map node.
   - **A floor that ends long droughts.** Darkest Dungeon's heirloom exchange, the Monster Hunter melder, Warframe Void Traces, gacha pity.

   The table makes the hunt something the player can plan. The preview makes each week a real decision. The floor turns bad luck into a slower route rather than a wall.
2. **Kind is the natural unit for the table.** If each quest family leans toward certain Material Kinds (Beast toward hide and bone, Construct toward ore, and so on), the player learns the table, and "I need a blade" becomes "I want a Humanoid quest". That is exactly Darkest Dungeon's "Warrens give portraits". The War Room tick stays as the free standing tilt on top, and a paid posting (section 3.5) adds the hard guarantee.
3. **Quality, not Kind, should be what the player keeps chasing.** If a Kind can be guaranteed, a hunt that only asks for Kind is solved. The order's quality bar (a 3★ hide, not just a hide) carries the remaining chance. Monster Hunter works this way: you know which monster drops the Ruby, and you still need luck at 1–3% per carve ([fextralife](https://monsterhunterworld.wiki.fextralife.com/Rathalos+Ruby)).
4. **Four quests is defensible and research-safe**, as long as the four are structured (labelled slots), not four interchangeable cards. Choice-overload research finds no harm on average from more options. The harm appears when options are complex and preferences are unsure ([Chernev et al. 2015](https://www.kellogg.northwestern.edu/faculty/research/detail/2015/when-product-assortment-leads-to-choice-overload-a-conceptual)), and our cards are complex. Four sits at the commonly cited working-memory span (Cowan, about 4 chunks, memory). My preferred layout is **easy, medium, hard and one "posted" quest** whose drop was asked for. The posted quest carries its own difficulty, so chasing still costs a squad decision.
5. **What the chase costs should be gold and budget share**, which makes it a repeatable gold sink: a posting fee, a reroll at a rising price, a scout. It should never be free and certain at once.

---

## 1. Survey, game by game

For each game: options at once, how the reward is shown, how specific targeting is, what randomness is left, how the player plans, and how players feel about it.

### 1.1 Darkest Dungeon (the designer's reference)

**Board.** The Estate map lists each unlocked dungeon (Ruins, Warrens, Weald, Cove, later Courtyard and Farmstead in DLC), each with several quests this week. Quests are "randomly generated each week", and "leveling a dungeon increases the amount and variety of quests offered each week" ([DD wiki, Expedition](https://darkestdungeon.wiki.gg/wiki/Expedition)). The typical total is about 2–4 quests per unlocked region, so roughly 8–12 on the map mid-game **(memory; the wiki gives no fixed count)**.
- Size and difficulty "are weighted by the current roster", and "there will always be at least one apprentice level mission possible" ([Expedition](https://darkestdungeon.wiki.gg/wiki/Expedition)). That is the same "set against the roster" rule we use, plus a floor that guarantees one quest you can do.
- **Axes on the card:** region (sets enemy family and heirloom lean), level (Apprentice, Veteran, Champion; Darkest only for the final dungeon), length (Short: no camp; Medium: 1 firewood; Long: 2 firewood), and objective (Cleanse, Explore 90%, Gather, Activate, Boss). Boss quests are always Medium ([Expedition](https://darkestdungeon.wiki.gg/wiki/Expedition)).

**Reward shown.** The quest card lists gold, a heirloom count by type, and a trinket. "A number of Heirlooms will be listed as a guaranteed reward for successful completion", and these "may not match the heirloom type the location commonly drops" ([DD wiki, Heirloom](https://darkestdungeon.wiki.gg/wiki/Heirloom)). So the card is an exact, guaranteed preview on top of the place's lean. Gather and Activate quests also pay a **town event** for a week: Ruins Gather gives free Abbey treatments, Cove Gather a free weapon upgrade, and Activate gives +33% Resolve and +15% damage in that location ([Expedition](https://darkestdungeon.wiki.gg/wiki/Expedition)).

**Targeting.**
- **By place.** Each dungeon "tends to drop one type more than others" ([Heirloom](https://darkestdungeon.wiki.gg/wiki/Heirloom)). Players report Ruins for busts, Warrens for portraits, Weald for deeds, and Cove for crests. The wiki's old text says each dungeon "used to reward exclusively one type" and that the lean remains ([search summary of the wiki and a Steam thread](https://steamcommunity.com/app/262060/discussions/0/612823460256241579)).
- **Floor.** The Hamlet's **heirloom exchange** converts types at a fixed loss: crest to bust 3:1, bust to deed 3:2, bust to portrait 3:1, portrait to the others 2:3 ([Heirloom](https://darkestdungeon.wiki.gg/wiki/Heirloom)). The wiki's advice: farm the location that leans your way, and trade only when the upgrade can't wait.
- **Trinkets** are the opposite case. You get one per quest, unshown beyond rarity, and boss quests give set trinkets. Players hunting a specific trinket rely on bosses and on curios **(memory)**. The common complaint is about trinket RNG, not heirlooms **(memory)**.

**Interplay with the roster.** The quest picks the heroes. Level gates stop over-levelled heroes: heroes 2+ levels above refuse, and entering under-levelled costs 20 stress per level ([Expedition](https://darkestdungeon.wiki.gg/wiki/Expedition)). So "I want portraits" means "I need a Warrens-ready party of this level this week". The heirloom chase rides on the squad-building decision instead of replacing it. **This is the property we most want to keep.**

**Feel.** Players praise that each week reads like a newspaper of opportunities. They criticise the late-game heirloom shortfall on upgrades and the grind of the "Champion level for everything" phase **(memory)**.

### 1.2 Monster Hunter (World, Rise)

**Board.** The quest counter lists fixed Assigned and Optional quests by monster and map. Investigations are random saved variants. **Event quests** rotate weekly on a published schedule **(memory)**.

**Reward shown.** The quest names its target monster. Players know the monster's part table from the in-game Hunter's Notes and from the wikis. Example: Rathalos Ruby (HR) drops at 1% per body carve, 2% per tail carve, 1% per capture, 3% per head break, 6% per silver reward and 13% per gold reward. Azure Rathalos gives 2% and 3% carves and a 14% gold reward. Three optional quests pay a fixed 3% box ([fextralife, Rathalos Ruby](https://monsterhunterworld.wiki.fextralife.com/Rathalos+Ruby)).

**Targeting is exact by monster and chance by part.** The player levers are:
- break the head (3%, the best repeatable source),
- capture instead of kill (a different table),
- pick Azure over plain (better rates),
- run **Investigations**. These have 3–8 attempts, 2–5 bonus reward boxes coloured bronze, silver or gold, and harsher conditions give more gold boxes. The box colour "seems to indicate different drop rate, but not a different loot table" ([fextralife, Investigations](https://monsterhunterworld.wiki.fextralife.com/Investigations)). Tempered investigations pay decorations per box.

**Floor (memory).** World's **Elder Melder** turns surplus materials into chosen decorations, the pity route for the decoration RNG, and Rise's melding pot does the same for talismans. World's **Wishlist** pins a weapon or armour piece, shows the missing parts and notifies you when it is complete.

**Feel.** Hunting a specific monster is widely loved because each run is itself a fight you are learning. The "Ruby wall" (needing 2+ rubies at 1–3%) is the canonical grind complaint **(memory)**. The lesson: **the chase is fun when the run is fun and the drop shows up a few times per dozen runs**. It turns sour when the item sits at 1–3% and gates progress.

### 1.3 Warframe

**Board.** The star chart has every node open at all times. Warframe publishes its own drop tables page (warframe.com/droptables, memory), so the information is total.

**Reward shown.** Every node has a fixed table. Endless missions rotate reward pools in A, A, B, C order, every 5 minutes or 5 waves **(memory)**.

**Targeting: exact by node.** The squad mechanic is the interesting part.
- A Void Relic holds 6 items: 3 common, 2 uncommon, 1 rare. Refining with Void Traces shifts the odds. Intact is 76/22/2% at 0 traces, Exceptional 70/26/4% at 25, Flawless 60/34/6% at 50, Radiant 50/40/10% at 100 ([Warframe wiki, Void Relic](https://wiki.warframe.com/w/Void_Relic)).
- In a squad, each player sees up to 4 rewards (their own and their teammates') and keeps one. A 4-squad on Intact relics has a 7.76% chance of at least one rare. On all Radiant it is 34.39% ([Void Relic](https://wiki.warframe.com/w/Void_Relic)).
- **Vaulting** removes relics from the tables "to keep drop rates from being diluted". Prime Resurgence brings vaulted ones back monthly for a currency ([Void Relic](https://wiki.warframe.com/w/Void_Relic)).

**Lessons.**
1. **"Choose 1 of 4 revealed rewards"** is a well-liked choice size.
2. **Spending a soft currency to improve the odds** (traces) is a fair, repeatable sink.
3. **Table dilution** is a real design risk. More items in a pool make each item rarer, so pools need pruning.

**Feel.** The complaint is "same mission 40 times for one part" **(memory)**. The farm is planned on spreadsheets and the wiki: fully solved, and players accept that because the moment-to-moment play is the fun.

### 1.4 Path of Exile (atlas, scarabs, sextants)

All PoE claims here are **(memory)**; poewiki.net blocked the fetch.

Maps drop as items. The **atlas passive tree** (cheap to respec) steers which league content appears inside maps: more Breaches, Expedition, Harvest, Essence. **Scarabs** in the map device add one mechanic to the next map, **sextants** (later Voidstone-linked mods) add map-wide modifiers, and **Kirac's missions** offer a choice of maps with preview modifiers. PoE2's waystones and tower tablets carry the idea forward. Steering is by **content type**, never exact item: the analogue of "tilt to Kind, roll the exact Material".

Players love that a farm becomes a build. They complain that scarab costs eat profit and that each league converges on one copied "atlas strategy". This is the **solved-menu risk at scale**: when steering is total, players pick the expected-value maximum and the board stops being a decision.

### 1.5 Diablo III and IV

All Diablo claims here are **(memory)**.

- **Diablo III bounties.** Each act has 5 bounties. Finishing an act's set pays a Horadric Cache with that act's crafting material: Act I Khanduran Rune, Act II Caldeum Nightshade, Act III Arreat War Tapestry, Act IV Corrupted Angel Flesh, Act V Westmarch Holy Water. One act a day carries a bonus. This is a **place-to-material table plus a rotating bonus**, as close an analogue as any to Kind-tagged Materials by quest family.
- **Diablo III Kadala.** Blood Shards buy a random item **of the chosen slot**. You pick the category, chance picks the item. It is the cleanest "tilt to kind, pay a currency" vendor.
- **Diablo III Greater Rifts.** An unlimited ladder. Its reward is a fixed type (gem upgrades), not a target.
- **Diablo IV.** Helltide Cinders buy chests, and Tree of Whispers caches pay for bounties. Boss summoning materials let you farm one boss, and each boss has its own short unique pool. Season 4 "Loot Reborn" trimmed affix pools, and players praised targeted boss tables over "everything drops everywhere". Lesson: **a short pool per source** keeps the hunt satisfying; a long shared pool makes it a lottery.

### 1.6 Hades (door previews)

Hades claims are **(memory)**; the fan wikis 404'd or blocked.

Each chamber has 1–3 exit doors, most often 2. The icon on each door shows the next room's reward: which god's boon, a Daedalus Hammer, Pom, Centaur Heart, Obols, or a meta currency. A boon room offers 3 boons. A god's keepsake guarantees that god's first boon. Players praise that the door is a real decision every few minutes (chase Zeus or heal), with reward and risk both visible. Lessons: show the reward kind before commitment, keep the options few, and offer one cheap "guarantee my first X" tool.

### 1.7 Slay the Spire, FTL, Into the Breach (path choice with visible rewards)

All claims here are **(memory)** except the card-reward count.

- **Slay the Spire.** Each act's map is 15 floors with node types shown in advance (monster, elite, event, rest, merchant, treasure, boss), and players route for elites, shops and rests. The card reward is "choose 1 of 3" ([Wikipedia, Roguelike deck-building](https://en.wikipedia.org/wiki/Roguelike_deck-building_game)). Targeting is **by route type**; the item stays random.
- **FTL.** Each sector exit offers 2 next sectors with a type label (Civilian, Hostile, Nebula). Seen beacons show stores, and the Long-Range Scanner augment reveals hazards: **scouting as an item**.
- **Into the Breach.** Each island turn offers 2–4 battles. Each lists its bonus objective and reward icon (reputation star, grid power, reactor core). That is very close to our card: a known reward pinned to a known risk.

Common lesson: **the player plans a route toward a reward category; exact content is random at the end of the route.**

### 1.8 XCOM 2 (the closest analogue to our one-of-three board)

- **Options.** XCOM 2's Geoscape offers **Guerrilla Ops in sets of three**. Each counters a different Dark Event, and you can only pick one. The others' Dark Events go live for about a month. "One of them is usually easier than the rest, but it also counters the weakest Dark Event" (Steam threads and [Ufopaedia's mission table](https://new.ufopaedia.org/Missions_(XCOM2)), via search; page fetch failed). The count of regions you have contacted caps how many ops can appear ([Steam discussion](https://steamcommunity.com/app/268500/discussions/0/412446890547022312)).
- **Reward shown.** Each op shows its reward (scientist, engineer, supplies, intel, a soldier) and the Dark Event it blocks. Players report that "sometimes the dark events dictate which mission you take, sometimes the rewards dictate" (LP archive, via the same search).
- **Targeting.** It comes from Geoscape scanning: scanning a resistance haven or a region gives chosen resource types. Contacting regions widens the pool **(memory)**.
- **Lesson.** The **opportunity cost made visible** (what you lose by not picking) makes a 3-option board feel weighty. Our board already vanishes the other two. A small "what you missed" note would carry the same weight.

### 1.9 Battle Brothers, Wartales, Kingdom Come

All claims here are **(memory)**.

- **Battle Brothers.** Each settlement offers 0–3 contracts fitting the place (farms want beast hunts, cities bandit raids), and you haggle the pay against the client's patience. **Named locations** on the map are fixed places with a known guarded prize, often a named or legendary item. You scout them and return when strong enough. Targeting is **by geography plus scouting**: the place is known, the squad is the work.
- **Wartales.** Region boards list 2–4 contracts, bounties name a target in an area, and crafting resources are region-themed, so players plan crafts by region.
- **Kingdom Come: Deliverance** has little board targeting. Its lesson is region-locked alchemy herbs: you go where the plant grows.

### 1.10 RimWorld quests

- **Frequency.** Without Royalty a quest arrives about once per 10-day interval. With Royalty it is 2 per 12-day interval (marked [Verify] on the wiki) ([RimWorld wiki, Quests](https://rimworldwiki.com/wiki/Quests)).
- **Reward shown.** "Quests may only have 1 reward, or they can have a pool of 3 rewards to choose from" ([Quests](https://rimworldwiki.com/wiki/Quests)). The quest letter lists the rewards before acceptance.
- **Preferences.** "Reward preferences can be altered at the bottom of the quest menu": you can opt out of goodwill or honour from a faction, and disabling those gives a different reward pool ([Quests](https://rimworldwiki.com/wiki/Quests)). This is a **standing tilt, not a guarantee**, and the closest model to our War Room tick list.
- **Scaling.** Quests scale by raid points (summed across colonies). A star multiplier applies (1★ standard, 2★ double, 3★ triple) with about 30% variance ([Quests](https://rimworldwiki.com/wiki/Quests)). This matches our star factor.
- **Feel.** Players like that rewards are listed. They grumble at "a choice of three rewards where two are useless" **(memory)**. The preference toggle is the fix, and it is coarse (faction currency only).

### 1.11 Shop Titans

All claims here are **(memory)**.

Hero quests go to named zones, each with a fixed component table and a boss with rarer components, shown on the quest. Players run the zone their crafting queue needs. This is our future loop almost exactly: a division needs Kind X, so you send the squad where X drops. It works because the crafting queue gives the hunt a reason. The complaint is late zones gated by hero power.

### 1.12 Dave the Diver

All claims here are **(memory)**. The Blue Hole's layout and fish change by day and time. Sushi-bar menus and customer orders say what to catch, and the later fish farm lets you breed what you lack. Lessons: **the request drives the hunt**, and **a buy-or-breed fallback** caps frustration.

### 1.13 Genshin Impact and gacha schedules

- **Schedule.** Talent-material domains rotate by weekday. Each region's three talent books sit on the Mon/Thu, Tue/Fri and Wed/Sat pairs, and **on Sunday all are open**. A run costs 20 Original Resin, or 40 via Condensed Resin for double rewards ([GG Recon](https://www.ggrecon.com/guides/genshin-impact-talent-books-how-to-get/), [theGamer](https://www.thegamer.com/genshin-impact-talents-guide/); third-party schedules disagree on which book sits on which day across versions).
- **Artifact domains** each offer 2 sets, and the set, slot, main stat and substats are all random **(memory)**.
- Resin regenerates at 1 per 8 minutes, capped at 160 and later 200 **(memory)**.
- **Feel.** Many players treat the rotation as friction ("it's Tuesday and I need Wednesday's book"). *Honkai: Star Rail*, from the same studio, made all its material domains available every day **(memory)**, which players read as an improvement.
- **Lesson.** A **schedule creates planning but also dead days**. It works only when something else is worth doing on the off day.
- **Pity.** Gacha pity (a guaranteed 5★ by 90 pulls in Genshin; Hearthstone's legendary within 40 packs) **(memory)** is the canonical "N misses then a hit".

### 1.14 Stardew Valley boards

stardewvalleywiki.com blocked the fetch, so these claims are **(memory)**.

- **Help Wanted** (Pierre's board) posts about one request on most days: item delivery, fishing, monster slaying, or gathering. A request lasts about 2 days, and a delivery pays about 3× the item's sell value.
- **Special Orders board** (from year 1 summer onward) offers **2 orders each Monday**. You take one, and it runs 1–4 weeks with a gold or recipe reward.
- **Mr. Qi's board** later offers 2 hard orders paying Qi Gems.
- **Lesson.** A **2-option weekly board of requests** gives a weekly goal without overload, and the requests point the player at places (the mines, the river) rather than handing over items.

### 1.15 Roguelike meta games and pity mechanisms

All claims here are **(memory)**.

Meta goal lists (Hades' Fated List) give a sense of pursuit without a board. Pity models seen across these games:
1. A hard counter (gacha 90).
2. A soft ramp, where rising odds per miss stack (Genshin past pull 74; the "PRD" pseudo-random distribution used in Dota 2 to make streaks rarer).
3. Conversion at a loss (Darkest Dungeon heirloom exchange, Monster Hunter melder, PoE vendor recipes).
4. Bad-luck tokens (Warframe Void Traces, Destiny 2 engrams that focus on a slot).

Conversion and tokens feel fairest because the player chooses to cash in. Hard counters feel like a timer, and soft ramps are invisible unless shown.

---

## 2. Choice-set size: what the research says

- **Iyengar and Lepper (2000), the jam study.** A table of 24 jams drew more stops, but only about 3% of those visitors bought, against about 30% at a table of 6 **(memory; widely cited)**. This is the origin of "choice overload".
- **Scheibehenne, Greifeneder and Todd (2010), a meta-analysis.** Across studies the mean effect of assortment size on overload was "virtually zero", with large variance ([meta-analysis record](https://www.econbiz.de/Record/can-there-ever-be-too-many-options-a-meta-analytic-review-of-choice-overload-scheibehenne-benjamin/10008756224); summary via search). So "more options hurt" is not a general law.
- **Chernev, Böckenholt and Goodman (2015), 99 observations, N = 7,202.**
  - Overload is significant once four moderators are considered: **choice-set complexity, decision-task difficulty, preference uncertainty, and an effort-minimising goal** ([Kellogg abstract](https://www.kellogg.northwestern.edu/faculty/research/detail/2015/when-product-assortment-leads-to-choice-overload-a-conceptual)).
  - Each raises overload. The outcome measures it uses are satisfaction, regret, deferral and switching.
- **Hick–Hyman law.** Decision time grows with log2(n + 1). Going from 3 to 4 options adds about 16% decision time (log2 5 / log2 4 = 1.16), and 3 to 5 adds about 29% **(memory; textbook)**.
- **Working memory.** Cowan (2001) puts the span at about 4 chunks, against Miller's older 7±2 **(memory)**. A board you hold in your head while comparing squads should stay at 4 or fewer.
- **Practitioner norms** in the games above:
  - Hades doors: 2–3.
  - Hades and Slay the Spire boons and cards: 3.
  - XCOM ops: 3. FTL sectors: 2.
  - Stardew special orders: 2.
  - Warframe relic picks: 4.
  - Into the Breach regions: 2–4.
  - Darkest Dungeon: about 8–12, grouped by region (memory).

  Darkest Dungeon is the outlier, and it copes by **grouping**: you first pick a region, then pick among 2–4.

**Reading for airaider.**
- Our card is **complex**: family, Weak and Resist, battle mods, each check's skill, drops by node, gold, length, squad size. The decision is **hard**, because it is also a squad decision.
- Both of those are Chernev's strongest moderators, so 4 is near the ceiling and 5+ would need grouping.
- Four works best if the slots are **labelled** (easy, medium, hard, plus a "posted" or "wildcard" slot). Labels lower complexity because the player compares within a role rather than across four unlabelled cards.
- **Preference uncertainty drops once the player has a goal** ("I need a 3★ hide for the Tanner's order"). A request system therefore makes a 4-board easier, not harder, to read.

---

## 3. Design synthesis for airaider

### 3.1 Targeting models compared

| Model | Seen in | Specificity | Randomness left | Cost / sink | Fit with Kind-tagged Materials and orders | Solved-menu risk |
|---|---|---|---|---|---|---|
| A. **Read the card** (information only) | Darkest Dungeon reward strip, Hades doors, XCOM, Into the Breach | exact, but only for what this week shows | which quests appear | none | the card shows "hide 2★ on node 3" | low; nothing is steered |
| B. **Standing preference tilt** | RimWorld reward preferences, our War Room ×3 weight | category, by chance | most | none, or a malus | tick "hide" and hides show up more often | low |
| C. **Place or family table** | Darkest Dungeon region heirlooms, Monster Hunter parts, Diablo III act materials, Shop Titans zones, Wartales regions | category, by place | exact item and quality, plus whether the place is on the board this week | none; knowledge is the tool | family leans toward Kinds (Beast toward hide and bone) | medium; once learned, a player may always pick the family |
| D. **Scheduled rotation** | Genshin weekdays, Diablo III bonus act, Monster Hunter event quests | category, by date | item and quality | waiting | "the season of hides": Beast quests are richer in weeks 1–4 of each month | medium; dead weeks |
| E. **Scouting** | FTL scanner, Battle Brothers map, a Darkest Dungeon-like preview | reveals the future | the reveal itself is random | gold or a building | see next week's 2 cards now and plan squad training | low |
| F. **Paid reroll** | PoE map device, a Diablo IV reroll, R-notes | any | full; it is a respin | gold, rising | reroll one card for a new one, same slot | medium; pay to solve |
| G. **Pity after N misses** | gacha, Warframe traces, Darkest Dungeon exchange | exact eventually | timing | time or a conversion loss | each week a ticked Kind misses its quality bar, the next roll's floor rises ½★ | low; it caps the grind |
| H. **Wanted posting** | Stardew special orders, Battle Brothers contracts, Dave the Diver customer orders | exact Kind, chosen by the player | difficulty, family, quality roll | posting fee plus budget share | an order or a division posts "Wanted: blade 2★+", and a quest carrying it appears | low to medium; it depends on who pays |
| I. **Conversion floor** | Darkest Dungeon heirloom exchange, Monster Hunter melder, Dave the Diver farm | exact | none | value loss (Darkest Dungeon 3:1 or 3:2) | trade 3 hide for 1 bone at the Market or a division | low; it is a fallback, not a farm |

### 3.2 How each interacts with Kinds, buildings and gold sinks

- **A, read the card.** This is required whatever else we choose. The card must show each Material drop's **Kind and quality** (not just "Material ticket"). Otherwise orders that name a Kind can't be planned. If Materials stay Unknown tickets with an identity revealed later, the card should still show the Kind (the box says "hide"), with the exact item and quality left to the reveal. That keeps one surprise layer. Darkest Dungeon shows the exact count on the card, and Monster Hunter shows the table but not the outcome. The Kind on the card and the quality at reveal sits between the two.
- **B, the War Room tilt.** Keep it as is (×3 for ticked kinds), but let the tick name a **Kind**, not just "material". It is free and weak, which suits a standing preference. Its risk is low.
- **C, family to Kind tables.** The cheapest "proper system": no new UI, just a learnable table. Each family leans toward 2–3 Kinds and every Kind can drop anywhere at low weight. This is the same lean-not-lock that Darkest Dungeon moved to after "each dungeon used to reward exclusively one type". Sketch:

  | Family | Leans to (×3) | Notes |
  |---|---|---|
  | Beast | hide, bone, meat | hunts |
  | Humanoid | blade, cloth, coin goods | bandits carry gear |
  | Undead | bone, reagent | grave goods |
  | Construct | ore, gear parts | scrap |
  | Eldritch | reagent, essence, gem | rare Kinds |
  | Unknown | any (flat) | the wildcard |

  The Kind names other than blade, hide, herb and reagent are placeholders until the Kind list is settled. The table also gives **family a second meaning on the card**: it now says "what you fight" and "what it pays". That ties the squad choice (Weak and Resist) to the reward choice, which keeps the "quest chosen = squad chosen" tension. The risk is a player who always picks Beast because the Tanner wants hides. That is exactly as solved as Darkest Dungeon's "go to the Warrens for portraits", and it is fine as long as the board does not always carry a Beast quest. Randomness of family per slot keeps it open.
- **D, rotation.** A Kind "season" (for example, the Market's or a request board's "this month: hides are in demand", with Beast quests carrying +1 drop) gives long-range planning. Genshin's lesson says don't lock: tilt only, never "hides only on Tuesdays". I'd use this lightly, if at all. It is better delivered through demand (orders pay more) than through supply.
- **E, scouting.** This is a War Room upgrade or a paid action: "reveal two of next week's cards now". It turns targeting into **planning** (see a Construct hard quest with ore 3★ next week, train a Blunt merc this week). It removes no surprise, only moves it a week earlier. As a sink it is weak unless paid per scout.
- **F, reroll.** Reroll one card this week, keeping its slot (easy stays easy), at a price that rises within the week (for example 1×, 2×, 4× of a base) and resets weekly. This is a clean, repeatable gold sink. The rising price stops "spin until perfect". D-0389 says "no current-board reroll" for ticket leanings. A board reroll is therefore a **new ask for the designer**, not something already agreed. The risk is that it lets the player bypass the squad tension: reroll the hard quest until its family suits your strongest merc.
- **G, pity.** Our tick already guarantees the Kind, so pity belongs on **quality**. Each week a ticked Kind lands below the order's quality bar, that Kind's next roll gets +½★ floor, reset when the bar is met. It is invisible until shown, so show it ("Hide search: 2 weeks, next floor 1½★"). It caps the Ruby wall.
- **H, wanted posting.** An order names a Kind and quality; posting it for a fee puts a quest carrying that drop on next week's board. One loop: **order → posting → quest → Material → craft → order paid**, with a gold sink (the fee) and a budget sink (the drop eats the quest's budget). Detail and risks in Design 2 below.
- **I, conversion.** A Market or division recipe: 3 of one Kind becomes 1 of another of the same tier, or 2 of a lower quality become 1 of the next quality. It is the floor of last resort, Darkest Dungeon style. It belongs to the crafting notes (R and F) rather than the board, but the board design should assume it exists, so no single Kind can wall progress.

### 3.3 Avoiding the solved menu and keeping surprise

The principles drawn from the survey:
1. **The player steers the category; chance picks the instance.** Kind is steered, quality and the exact Material are rolled. This is PoE's atlas, Kadala, and our D-0289 rule ("pick the kind, never the exact item or its roll").
2. **The steered drop rides on a quest you still have to be able to win.** Darkest Dungeon, Monster Hunter and Battle Brothers all keep "the chase = the squad's problem". Targeting must not pick the quest's family or difficulty for the player.
3. **Every steering tool costs something the player also wants.** That means gold (the sink), budget share (fewer other drops on that quest), or a week's delay (targeting applies next week).
4. **Show the miss.** XCOM's "the Dark Event goes live" teaches that what you passed on should register. A one-line "Passed: Undead Lv 8, bone 3★" in the week report keeps the board feeling alive.
5. **Prune pools.** Warframe vaults items "to keep drop rates from being diluted". If Kinds multiply, each family's lean must stay short (2–3 Kinds), or the table stops being learnable.

### 3.4 How many quests, and with what structure

Options:

| Layout | Pros | Cons |
|---|---|---|
| 3: easy, medium, hard (now) | fast, clear, proven (XCOM) | room for only one guaranteed drop, and it can land on a quest you can't take |
| 4: easy, medium, hard + **posted** | the chase gets its own slot; the other three stay a pure board; labels keep complexity low | the posted card could become the default pick |
| 4: easy, medium, hard + **wildcard** (random difficulty, Unknown family, richer budget) | surprise slot, "Darkest Dungeon newspaper" feel | doesn't solve targeting by itself |
| 4: two near power, one easy, one stretch (above power) | sharper power choices; the stretch is a real gamble | loses the difficulty-label clarity we already teach |
| 4: one per family group | strong Kind planning | rigid; the family is no longer a surprise |
| 5+ grouped by region | the Darkest Dungeon map feel | over Chernev's complexity threshold for our dense cards; needs a region layer we don't have |

**Recommendation for discussion:** four cards, **easy, medium, hard, and a fourth slot that is "posted" when the player has a posting or targeting active and "wildcard" otherwise**. The fourth card's difficulty is rolled (it can be any of the three). Its family is rolled, with the posted Kind's family lean as a 50% tilt, not a lock. It never shares a family with all three others, so the board always offers family variety. The War Room's output keeps raising quality, not count (D-0300), so the 4th slot is a rule change, not a War Room effect. That is a designer call.

**What each card shows.** Everything it shows now, plus:
- each Material drop's **Kind and quality floor** (the "hide 2★+ on node 3" line);
- a **"wanted" mark** when a drop matches an open order or a ticked Kind;
- on the posted card, **who posted it** (the order or division).

Gold, length, family, Weak and Resist, mods and checks stay.

### 3.5 Three candidate designs

Each design has a sample week-14 board in the text UI and a "chase a specific Kind" path. The sample assumes a squad level around 8, three mercs, and an open order "Tanner: 2× hide, 2★ or better, 4 weeks, pays 340 g".

#### Design 1: Learnable tables (family lean + War Room tick + read the card)

The smallest change from now: four cards, a family-to-Kind table, the War Room tick naming a Kind, and a quality pity shown on the tick.

```
WEEK 14 · QUEST BOARD                        War Room T2 · Tick: hide (search 2 wk, floor 1½★)
──────────────────────────────────────────────────────────────────────────────────────────────
[1] EASY    Lv 7 ★1  Squad 2  Humanoid (Weak Pierce · Resist Blunt)     Short: F C F(boss)
            Drops: blade 1★+ @boss · gold 210                          Mods: Swarm
[2] MEDIUM  Lv 8 ★2  Squad 3  Beast (Weak Fire · Resist Pierce)         F C F C F(boss)
            Drops: hide 1½★+ @3 ◆WANTED · meat ×8 @boss · gold 260     Mods: Armoured
            Checks: Nature, Athletics
[3] HARD    Lv 9 ★1  Squad 3  Undead (Weak Holy · Resist Slash)         F C F F C F(boss)
            Drops: bone 1★+ @2 · reagent 1★+ @4 · Recruit ticket @boss · gold 380
[4] WILD    Lv 8 ★2  Squad 3  Unknown (Weak ? · Resist ?)               F C F F(boss)
            Drops: Material (any Kind) 2★+ @boss · relic ticket @3 · gold 300
──────────────────────────────────────────────────────────────────────────────────────────────
Family leans: Beast→hide/bone/meat · Humanoid→blade/cloth · Undead→bone/reagent
              Construct→ore/parts · Eldritch→reagent/essence/gem · Unknown→any
Open orders:  Tanner 2× hide 2★+ (3 wk left)   Smith 1× blade 1★+ (2 wk left)
> pick 1–4, (d)etails, (s)kip week
```

- **Chase path.** Tick "hide" in the War Room (free, T2). Next week one card is guaranteed a hide drop, and the other drops weigh hide ×3. Beast quests lean hide anyway, so the player also simply picks Beast cards when they appear. If the hide lands under 2★, the search counter rises and next week's floor is +½★.
- **Cost to chase.** The guaranteed drop's value comes out of that quest's budget (gold falls). The ticked Kind can land on a card the squad can't take this week. There is no direct gold sink, which is the weakness.
- **Surprise kept.** Which family appears, which slot the guarantee lands on, the quality roll, and the Unknown wildcard.
- **Fits** a "KISS first" pass. Every piece reuses the existing engine rule (targeting rolls the drop first, out of the budget).

#### Design 2: Wanted postings (orders post their own quest)

The request board drives the 4th slot. Posting costs gold, and the posted quest carries the order's exact Kind and quality bar.

```
WEEK 14 · QUEST BOARD                                          Gold 1,240 · War Room T2
──────────────────────────────────────────────────────────────────────────────────────────────
[1] EASY    Lv 7 ★1  Squad 2  Construct (Weak Blunt · Resist Pierce)    F C F(boss)
            Drops: ore 1★+ @boss · gold 220
[2] MEDIUM  Lv 8 ★1  Squad 3  Humanoid (Weak Pierce · Resist Blunt)     F C F C F(boss)
            Drops: blade 1★+ @3 ◆Smith · cloth ×10 @boss · gold 240
[3] HARD    Lv 9 ★2  Squad 3  Eldritch (Weak Holy · Resist Magic)       F C F F C F(boss)
            Drops: essence 1½★+ @2 · gem 1★+ @4 · Captive ticket @boss · gold 410
[4] POSTED  Lv 9 ★1  Squad 3  Beast (Weak Fire · Resist Pierce)   Posted by: Tanner (fee paid 60 g)
            Drops: hide 2★ GUARANTEED @boss ◆Tanner · hide 1★+ @3 · gold 150
            Checks: Nature, Stealth                                     F C F C F(boss)
──────────────────────────────────────────────────────────────────────────────────────────────
POST A WANTED (fills next week's slot 4):
  Tanner  2× hide 2★+   fee 60 g   (the posted drop eats ~45% of that quest's budget)
  Smith   1× blade 1★+  fee 35 g
  Repost after a miss: fee ×1.5 this order (resets when filled)
> pick 1–4, (p)ost a wanted, (d)etails, (s)kip week
```

- **Chase path.** On the request board, an open order offers "Post wanted" for a fee scaled by the drop's value (for example 15% of it). Next week, slot 4 is a quest carrying that exact Kind at the order's quality bar, guaranteed and placed on the boss node. The quest's difficulty is rolled, and so is its family, with a 50% lean to a family that leans to the Kind. If the player doesn't take it or loses it, the order stays open. Reposting costs ×1.5 (it is a sink, and escalation stops spam).
- **Cost to chase.** The fee (a repeatable gold sink), a lean budget on the posted quest (the guaranteed drop takes a large share, so less gold), and the week. If the posted quest is a Lv 9 hard Beast with Pierce resist and your squad is spears, the chase costs a squad problem too. **This keeps the squad tension.**
- **Surprise kept.** Slots 1–3 are a pure random board. The posted quest's family, difficulty, mods and checks are rolled, and so is the posted drop's exact Material (any hide), above the bar.
- **Why it's a "proper system".** It joins requests (D-0389) to the board with one rule: **an order can buy a quest**. The War Room tick stays as the soft, free, standing tilt. The posting is the hard, paid, one-shot guarantee. RimWorld has the first, Stardew the second; we'd have both.
- **Watch.** If posting is too cheap, slot 4 is always posted and always picked. Tune the fee so that posting is roughly break-even against the order's pay. The profit should come from the order's other value (the division's output, reputation), not from the posting.

#### Design 3: Scout and steer (information economy)

The War Room sells **information and nudges** rather than guarantees. Scout next week's board, and pay to reroll one card, rising in price. It suits players who like planning (Battle Brothers, FTL).

```
WEEK 14 · QUEST BOARD                                War Room T3 · Scout report for week 15 ↓
──────────────────────────────────────────────────────────────────────────────────────────────
[1] EASY    Lv 7 ★1  Squad 2  Beast (Weak Fire · Resist Pierce)         F C F(boss)
            Drops: hide 1★+ @boss ◆Tanner · gold 200
[2] MEDIUM  Lv 8 ★1  Squad 3  Undead (Weak Holy · Resist Slash)         F C F C F(boss)
            Drops: bone 1½★+ @3 · reagent 1★+ @boss · gold 250
[3] HARD    Lv 9 ★1  Squad 3  Construct (Weak Blunt · Resist Pierce)    F C F F C F(boss)
            Drops: ore 2★+ @2 · parts ×6 @4 · relic ticket @boss · gold 360
[4] WILD    Lv 8 ★2  Squad 3  Humanoid (Weak Pierce · Resist Blunt)     F C F F(boss)
            Drops: blade 2★+ @boss ◆Smith · cloth ×10 @2 · gold 280
──────────────────────────────────────────────────────────────────────────────────────────────
REROLL one card this week (slot keeps its difficulty): 40 g · next 80 g · next 160 g
SCOUT week 15 (2 of 4 cards, revealed now; 50 g):
   [?] HARD   Lv 9 ★2  Beast (Weak Fire)   Drops: hide 2★+ @boss · Recruit ticket @3
   [?] EASY   Lv 7 ★1  Eldritch            Drops: essence 1★+ @boss
   (2 more cards roll at week's end)
> pick 1–4, (r)eroll, (c)scout, (d)etails, (s)kip week
```

- **Chase path.** Scout next week (50 g). It shows a hard Beast with hide 2★+. So this week you take the easy Beast (hide 1★) and train a Fire skill for next week's hard Beast. If no scouted card carries hide, reroll one card this week (40 g, then 80, then 160), keeping its difficulty.
- **Cost to chase.** Repeatable gold (scout plus rerolls) with escalating rerolls, so a perfect board costs a lot. Time is spent too, since planning is a week ahead.
- **Surprise kept.** Half of next week is unseen, and a reroll is a full respin (any family, any drops at that difficulty).
- **Watch.** The reroll is the solved-menu door. With enough gold the player shapes every board. The escalation cap and keeping difficulty fixed per slot limit that, but this design leans on gold scarcity. In a late game swimming in gold (as E-0039 saw), it collapses into "always perfect board". It also asks for something D-0389 ruled out for ticket leanings: no current-board reroll. The designer would need to reopen that.

#### Combination (my lean)

**Design 1's table and tick + Design 2's posting + quality pity**, with Design 3's scout as a later War Room tier if planning feels thin. The table makes knowledge pay. The tick is the free soft tilt. The posting is the paid hard guarantee tied to orders. Pity caps the quality grind. Conversion at the Market is the floor. Reroll stays out unless playtests show bad-luck weeks hurt more than the posting can fix.

### 3.6 Risks

1. **Grind loops.** If an order's quality bar sits at a 1–3% roll (Monster Hunter Ruby odds), players run the same quest family for weeks. Keep bar-meeting odds at roughly 25–50% per guaranteed drop, cap with ½★ pity, and keep the conversion floor. A weekly game has far fewer "runs" than Monster Hunter. Twenty weeks of misses is a whole campaign, so our tolerance for low odds is much lower than an action game's.
2. **The solved menu.** Total steering makes each week's "right" pick obvious (PoE atlas meta). Defence: steer Kind only, roll family and difficulty, make the fee and budget share bite, and keep the tick's guarantee one-per-week.
3. **Always the same quest.** If the posted slot is always the richest (because it serves an order), it becomes the default. Make the posted quest's gold lean (the guaranteed drop eats its budget) so the other three often pay more raw value. The posted card should be the "focused" choice, not the "best" one.
4. **Loss of squad-building tension.** The quest chosen is also the squad chosen. If targeting picks the family (and so Weak and Resist) or the difficulty to suit the roster, the squad question vanishes. Never let a targeting tool choose family, difficulty or mods. Only Kind and quality are steerable, and family is at most leaned (50%) by the posted Kind.
5. **Dead weeks.** A weekly rotation (Genshin) or a board with nothing for the open orders feels like a skipped turn. The 4th slot and the ×3 tick make dead weeks rare without making them impossible. A week with nothing you want is still a legitimate "skip and work at home" week (D-0289).
6. **Table dilution.** As Kinds and Materials grow, each family's lean list must stay short. Warframe's vaulting lesson: more items per pool means each is rarer and the chase feels hopeless.
7. **Information overload on the card.** Adding Kind, quality and "wanted" marks to an already dense card is the Chernev complexity moderator. The text UI should lead each card with one "pays" line (the Material Kinds in order) and keep the rest under (d)etails.
8. **Gold-flood collapse.** Every gold-priced chase (fee, scout, reroll) becomes free once gold piles up (E-0039 saw gold pile from week 20). Scale fees with level or week, or price them as a share of the targeted drop's value, so they remain a sink.

---

## 4. Open questions for the designer (core only)

1. **Four cards with a fourth "posted or wildcard" slot.** Or four equal random cards, or three cards plus posting that replaces one?
2. **Should an order be able to buy a quest** (Design 2's posting)? This ties requests to the board.
3. **Is a paid current-board reroll allowed?** D-0389 ruled out a current-board reroll for ticket leanings.
4. **Family-to-Kind lean as a learnable table**, shown on the card or the board footer. Is that the "Darkest Dungeon style" the designer means?
