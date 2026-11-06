# B. Colony, management and city-builder conditions

Research agent B for E-0099, 2026-11-06. Question: how do colony, management and city-builder games make weekly, seasonal or timed conditions that change which activity is worth doing, and which condition shapes could airaider's existing systems carry?

**Source legend.** **[V]** verified from the linked source (a fetched page, or a search result that quoted the page). **[V-]** partly verified: the source confirms the system exists but not every detail I give. **[M]** from memory, not checked this session. Several wikis (Stardew, Against the Storm, Theme Hospital, Northgard fandom) blocked direct fetches with 403/402; for those I used search-result quotes of the same pages and mark them [V] only where the quote covers the claim. All airaider numbers are placeholders.

Builds on [docs/reference/rimworld-quests-events.md](../../../docs/reference/rimworld-quests-events.md), which catalogues RimWorld's event *names*. This note adds the *mechanics* (effect, duration, cooldown, counterplay) and the storyteller pacing, then everything else.

---

## 1. RimWorld: conditions, good incidents and storyteller balance

### 1.1 Game conditions (non-raid, timed)

Source for every row: [RimWorld wiki, Events](https://rimworldwiki.com/wiki/Events) [V]. "Cooldown" is the wiki's "will not reoccur for N days". A RimWorld day is very short in play, so read durations as "a fraction of a season".

| Condition | Effect | Duration | Cooldown and gating | Counterplay the game expects | Shape |
|---|---|---|---|---|---|
| Eclipse | Solar generators stop; outdoor crops stop growing | 0.75 to 1.25 days | 15 days | Batteries, other generators (stored reserve) | One producer type paused |
| Toxic fallout | Toxic buildup outdoors; −5 mood outside; outdoor plants wither | 2.5 to 10.5 days | Not before day 60; 90 days | Stay under roofs, masks, indoor farms | Outdoor work becomes costly; food production loss |
| Volcanic winter | −7 °C, −30% light; wildlife halved; no outdoor enjoyment | 7.5 to 40 days | Not before day 60; 140 days | Lit, heated greenhouses; big farms before it | Long output cut to farming and hunting |
| Heat wave | +17 °C outdoors; random fires | 1.5 to 3.5 days | Only in warm biomes; 30 days | Coolers, summer clothes | Need spike (cooling) |
| Cold snap | −20 °C; most plants inedible; crops can die | 1.5 to 3.5 days | Only in mild biomes; 30 days | Heaters, warm clothes, harvest early | Need spike (warmth) and crop risk |
| Flashstorm | Lightning every 320 to 800 ticks; blocks rain afterwards; fires | 0.075 to 0.1 days | 15 days | Firefighting | Short hazard (we would skip) |
| Solar flare | All electrical devices stop; hydroponics degrade | 0.15 to 0.5 days | none listed | Wood/chemfuel generators, harvest first; an orbital trader may follow | One input type (power) switched off |
| Psychic drone | −12 to −40 mood to one gender; severity scales with raid points (low <800, mid 800 to 2000, high >2000) | 0.75 to 1.75 days | 15 days | Mood buffers: drugs, rec, foil hats | Morale drain on a subset |
| Psychic soothe | ~+16 mood to one gender | 1.5 to 3.0 days | 15 days | none needed | Morale boost on a subset (mirror of drone) |
| Aurora | +14 thought to pawns watching outside; skygazing restores more recreation | 0.125 to 0.35 days | n/a | Send idle pawns outside | Free need refill if you schedule for it |
| Blight | Short-cycle crops stop growing and spread blight within 3 tiles | until cut | 30 days | Cut infected crops fast | Act-now production loss, contained by labour |

Observations from the table [V, same source]:
- **Every bad condition has a named counter that is either a stored reserve (batteries, food stock, medicine), an assignment (move work indoors, cut blight) or a purchase (masks, heaters).** That is exactly airaider's settled rule.
- **Conditions are environmental and gated by biome and by colony age** (toxic fallout and volcanic winter not before day 60). Severity of the drone scales with colony strength.
- **Cooldowns are long relative to duration** (eclipse 1 day on, 15 days off; volcanic winter up to 40 on, 140 off), so the same condition rarely repeats back to back.
- **Mirrored pairs** exist: Psychic drone and Psychic soothe share a form and target selection.

### 1.2 Good incidents

| Incident | What it gives | Choice or action | Source |
|---|---|---|---|
| Cargo pods | Random amount of one random resource drops in | Collect; pods can damage what they hit | [Events](https://rimworldwiki.com/wiki/Events) [V] |
| Ambrosia sprout | A grove of mood-drug bushes sprouts; only in growing season, six biomes | Zone it, forbid sowing, harvest later | same [V] |
| Wanderer joins | A free colonist offers to join; 24 hours to decide | Accept or reject (reject costs like banishing) | same [V] |
| Orbital trader | A trade ship passes; needs powered comms console and trade beacons | Sell surplus, buy what is short | same [V] |
| Land trader caravan | A faction caravan visits; can also be requested for goodwill | Trade; requesting has a cost | same [V] |
| Visitors | Friendly visitors with small stock and silver | Minor trade | same [V] |
| Herd migration | 3 to 5 or more animals pass quickly (five biomes) | Hunt or tame now or miss it | same [V] |
| Animals join | Tamed animals join free | none | same [V] |
| Transport pod crash | Injured person falls in; may join after healing | Spend medicine and a bed for a possible recruit | same [V] |

Pattern: most good incidents are **windows**, not gifts. The trader is valuable only if you have stock to sell; the herd only if you have hunters free now; the wanderer only if you want another mouth. Even "positive" events cost assignment time or stock. The existing reference says the same ("a category label is not a guarantee of free value").

### 1.3 How the storyteller balances good and bad

- **Cassandra Classic**: major threats in 4.6-day "On" phases separated by 6-day "Off" phases, first On on day 11; 1 or 2 major threats per On phase, at least 1.9 days apart; about 8.5 major threats a year. Misc (non-threat) events on a mean time of 4.8 days. [Cassandra Classic](https://rimworldwiki.com/wiki/Cassandra_Classic) [V]
- **Phoebe Chillax**: 8 days On, 8 days Off, exactly 1 major threat per On phase, first on day 13; misc events also on a 4.8-day mean; "a trade caravan or two typically arrives before the first full season (15 days)" and the colony usually gains one or two early colonists. [Phoebe Chillax](https://rimworldwiki.com/wiki/Phoebe_Chillax) [V]
- **Randy Random**: one event on average every 1.35 days, drawn by category weight: Misc 3.5, FactionArrival 2.4, ThreatBig 1.4, OrbitalVisitor 1.1, ThreatSmall 0.6, ShipChunkDrop 0.22, so roughly 78% of his draws are non-threats; if no major threat in 13 days, the next event is forced to be one. [Randy Random](https://rimworldwiki.com/wiki/Randy_Random) [V, page tagged unverified]
- **Inputs**: wealth, colonist and animal count, recent deaths or injuries, and time since the last major event; an **adaptation** score grows over time and drops when the colony takes damage. **Population intent** makes colonist-adding events rarer as population rises (a wanderer's base 0.4 chance falls near zero at 20+ colonists). [AI Storytellers](https://rimworldwiki.com/wiki/AI_Storytellers) [V, population curve flagged as user analysis]

Lessons for airaider:
1. **Threats run on a cycle; non-threat events run on a separate, steady timer.** Good and economic events are not "rewards for surviving a threat"; they are a background drizzle. airaider's weekly event is closer to the misc timer than to the threat cycle.
2. **Quiet stretches are designed in** (the Off phase). The existing reference already says quiet weeks are legitimate.
3. **Category weights, not a single pool**: a few categories with weights is enough to steer the mix (Randy has six).
4. **State feedback**: the director reads colony state (population, recent damage) and adjusts. Population intent is the clearest example: a recruit-supply event becomes rarer when the roster is full. airaider can do the same with Inn tickets or Market stock.
5. **Forced spacing and caps** (minimum gap, "force one if none for N days") keep the random feel without streaks.

---

## 2. Other games: condition systems and lessons

28 games beyond RimWorld. "Status" gives the evidence level and URL.

| # | Game | Condition system (one line) | Lesson for airaider (one line) | Status |
|---|---|---|---|---|
| 1 | **Stardew Valley** | TV gives tomorrow's weather and Fortune Teller's daily Luck; rain waters crops for free and changes which fish appear; Traveling Cart sells random stock at random prices only Fri and Sun | A one-day condition that makes one job free (no watering) frees labour for another; luck is a "today is a mining day" signal; a rare shop on known days is a buying window | [V] [TV/forecast](https://stardewvalleywiki.com/Television), [Fortune Teller](https://stardewvalleywiki.com/Fortune_Teller), [Traveling Cart](https://stardewvalleywiki.com/Traveling_Cart) (via search quotes) |
| 2 | **Timberborn** | Alternating temperate seasons and droughts/badtides; drought stops water sources, badtide makes them poisonous; forecast panel warns ahead, HUD shows days left; durations grow each cycle, first one capped by a handicap | Announce the bad condition before planning and show its length; start mild and ramp; the counter is storage built earlier | [V] [Weather](https://timberborn.wiki.gg/wiki/Weather), [Game Mode](https://timberborn.wiki.gg/wiki/Game_Mode) |
| 3 | **Against the Storm** | Drizzle, Clearance, Storm seasons; "Forest Mysteries" are seasonal modifiers, positive ones in Drizzle (1 to 2 per game), negative ones in Storm (3 to 5, unlocked by Hostility); all shown on a screen at settlement start; "complex" ones can be prevented by a named action, "simple" ones cannot | Every bad modifier lists its counter up front ("−5 Resolve unless you build housing"); good and bad are counted separately; a pressure stat (Hostility) decides how many bad ones are live | [V] [Forest Mysteries](https://hoodedhorse.com/wiki/Against_the_Storm/Forest_Mysteries), [Steam reply](https://steamcommunity.com/app/1336490/discussions/0/3825299364579193750), [Seasons](https://wiki.hoodedhorse.com/Against_the_Storm/Seasons) (search quotes) |
| 4 | **Northgard** | Winter every year cuts food and raises firewood use; random events: Blizzard (production halved, firewood doubled, in winter), Rat infestation (eats a share of food not in silos), Earthquake (damages up to 3 buildings, repaired with wood) | A condition that hits *unprotected* stock (rats spare silo food) rewards a prior storage choice; clan traits that soften a condition make roster/upgrade choices matter | [V] [Disasters](https://northgard.fandom.com/wiki/Disasters), [GamePressure](https://www.gamepressure.com/northgard-game-guide/time-and-random-events/z9aacd) (search quotes; numbers differ between sources) |
| 5 | **Battle Brothers** | Settlements carry temporary "situations" (23 added in one patch): city fairs, mine cave-ins or rich veins, boats lost or full nets, refugee crises, rebuilding that pays well for materials, ambushed trade routes that raise buy prices, beasts that cut recruits and change prices | Closest analogue to airaider: a mercenary company reads short town conditions that move price, goods and recruit supply; many come in good/bad pairs on the same industry | [V-] [Dev Blog #105](https://www.gamebanshee.com/k4hp6), [Dev Blog #95](https://www.moddb.com/news/dev-blog-95-contract-changes), [Steam](https://steamcommunity.com/app/365360/discussions/0/135512625249242072) |
| 6 | **Frostpunk / Frostpunk 2** | Temperature forecast for coming days; storms or Whiteouts telegraphed on a weather bar; during a Whiteout heat demand rises and expeditions stop, so the city runs on stockpiles | Forecast + stockpile is the core loop; a condition that suspends one activity (expeditions) makes the stockpile the plan | [V-] [Pixel Twelve guide](https://pixeltwelve.com/guides/frostpunk-beginner-guide-workers-heat-map-screen), [Dot Esports](https://dotesports.com/frostpunk/news/how-to-survive-a-whiteout-in-frostpunk-2) |
| 7 | **Dwarf Fortress** | Caravans by season: elves spring, humans summer, dwarves autumn, about one per race per year if relations allow; migrant waves | A known-season visitor turns the weeks before it into "produce trade goods" weeks; relations gate the visitor | [V-] [Trade](https://dwarffortresswiki.org/index.php/23a:Trade), [Caravan](https://dwarffortresswiki.org/index.php/DF2014:Caravan) |
| 8 | **Oxygen Not Included** | Geysers alternate active and dormant periods on long timers (e.g. 100 active cycles of 150); analysing a geyser reveals when it next becomes active | A source with a known on/off schedule lets the player plan storage; "analyse to see the schedule" is a research-gated telegraph | [V-] [Geyser](https://oxygennotincluded.wiki.gg/wiki/Geyser), [Klei forum](https://forums.kleientertainment.com/forums/topic/112066-geysers-dormancy-and-emission-calculation/) |
| 9 | **Animal Crossing: New Horizons** | Daisy Mae sells turnips Sunday morning at a weekly random price; Nook's Cranny buy price changes daily Mon to Sat; turnips rot after a week; four hidden price patterns | A weekly buy-then-sell window with a perish date is a complete one-week economic event; but hidden patterns are guessing (see airaider's no-guessing rule) | [V] [Nookipedia Stalk Market](https://nookipedia.com/wiki/Stalk_Market), [pattern analysis](https://mcpower.github.io/turnips/info) |
| 10 | **Recettear** | Item prices fluctuate like a market; players sell into a rising category and buy a falling one; over-selling one item can crash its price | A posted "category up / category down" for the week tells the player what to sell or buy; flooding a market should have diminishing returns | [V-] [Steam](https://steamcommunity.com/app/70400/discussions/0/1474222595290587328), [Hardcore Gaming 101](https://www.hardcoregaming101.net/recettear-an-item-shops-tale/); daily news-style market announcements [M] |
| 11 | **Moonlighter** | Each item has a popularity (demand) state; overpricing lowers it temporarily; high popularity lets you charge more | Demand as a visible per-item state that shifts week to week is a cheap, readable lever on what to craft | [V-] [TrueAchievements](https://www.trueachievements.com/game/Moonlighter/walkthrough/9), [Steam](https://steamcommunity.com/app/606150/discussions/0/1697174779858273462) |
| 12 | **Two Point Hospital** | Epidemics (find and vaccinate infected patients for a payout scaled by vaccines left, rep loss on failure); emergencies arrive by letter with a timer and rewards per patient treated; inspector visits with a stated focus | An opt-in "surge" with a deadline and a stated reward turns spare capacity into gold; announced inspections tell the player which stat matters this time | [V] [GamePressure epidemics](https://www.gamepressure.com/two-point-hospital/epidemics/zbb531), [Steam](https://steamcommunity.com/app/535930/discussions/0/1734340257885217861) |
| 13 | **Theme Hospital** | Emergencies (a batch of patients, accept or decline, bonus if enough cured in time), epidemics, earthquakes, VIP visits | Accept/decline is the cleanest form of an opportunity event: the player prices it against the week | [V-] page exists [StrategyWiki Events](https://strategywiki.org/wiki/Theme_Hospital/Events) (403); details [M] |
| 14 | **Civilization VI: Gathering Storm** | Floods and volcanic eruptions damage tiles but may leave fertile soil that raises yields | A bad event with a lasting upside (or a good one with a cost) is more interesting than a pure loss; for a one-week event, a cost now and a bonus next week | [V] [Civilopedia Volcanic Soil](https://www.civilopedia.net/gathering-storm/features/feature_volcanic_soil), [Civ wiki](https://civilization.fandom.com/wiki/Volcanic_eruption_(Civ6)) |
| 15 | **Kingdom Two Crowns** | Farms do nothing in winter (farmers forage instead); Blood Moon nights where enemies keep attacking past sunrise, often after the player destroys a portal | Seasonal job swaps (farmer becomes forager) instead of idle workers; player actions can schedule the bad event | [V-] [Kingdom wiki Farms](https://kingdomthegame.fandom.com/wiki/Farms?oldid=9605), [TV Tropes](https://tvtropes.org/VideoGame/Kingdom) |
| 16 | **Persona 5 Royal** | Daily weather with a week's forecast on the menu; rain blocks outdoor hangouts and limits stock but opens a bathhouse stat bonus; heavy rain/thunder raises rare finds in Mementos; cold wave and flu-season days alter dungeon and shop behaviour | The best "which activity is worth doing today" design: each condition closes one activity and boosts another, and the forecast lets you plan the week | [V-] [Samurai Gamers](https://samurai-gamers.com/persona-5/weather-conditions-guide/), [game8.jp](https://game8.jp/p5r/485642), [Megaten wiki](https://megatenwiki.com/wiki/Weather) |
| 17 | **Anno 1800** | The newspaper periodically prints articles that shift happiness (about ±5) and productivity; the player can buy propaganda to steer articles, too much causes unrest | A periodic "edition" that carries a modifier is a natural UI for a weekly event; letting the player spend to tilt it adds agency | [V-] [Anno wiki Happiness](https://anno1800.fandom.com/wiki/Happiness), [dev post GU8](https://devtrackers.gg/anno-1800/p/da6115bb-balance-changes-coming-with-game-update-8) |
| 18 | **Offworld Trading Company** | Dust storm (90 s): halves solar, ice and farm output, doubles wind; Solar flare: doubles solar; shortages/surpluses move one resource's price; Pipeline Leak raises three prices together | One condition that cuts producer A and boosts producer B forces a reassignment rather than a loss; the designer says the event "forces the player to consider the situation carefully" (scrap or wait) | [V] [Designer Notes](https://www.designer-notes.com/?p=1151), [OTC wiki Market](https://offworldtradingcompany.fandom.com/wiki/Market?oldid=4901) (search quote) |
| 19 | **Songs of Syx** | Climate changes crop output (cotton favours heat, herbs favour cold); orchards take years and events can kill trees; seasonal single harvest | Fixed, readable modifiers per crop instead of many random events; keep the system lean (matches D-0397) | [V-] [Farming](https://songsofsyx.wiki.gg/wiki/Farming), [Steam](https://steamcommunity.com/app/1162750/discussions/0/3759977946668483866); random-event list not found |
| 20 | **Banished** | Winter stops farming and drains food and firewood; an early frost kills unharvested crops; traders and nomads arrive at the trading post [M] | Seasonal pressure alone creates the plan; a single surprise (early frost) is punishing when nothing could prepare for it | [V-] [Banished wiki Winter](https://banished-wiki.com/wiki/Winter); traders/nomads [M] |
| 21 | **Patrician IV** | Supply and demand prices; events such as harbour siege, bad food supply and fire disrupt a city's market | A city in trouble is a selling opportunity for whoever has stock; the event is good or bad depending on what you hold | [V-] [Patch 1.2 notes](https://www.moddb.com/games/patrician-iv-return-of-the-hanse/downloads/patch-v1-2-patrician-iv), [Manual](https://www.rune-soft.com/upload/documents/Manual_PDF_Patrician4%20.pdf) |
| 22 | **Graveyard Keeper** | A six-day week; key NPCs (merchant, bishop, inquisitor) appear only on their day; missing them costs a week | Service availability by day is a calendar condition; for a weekly game, "this week the X is in town" | [V] [GamePressure](https://www.gamepressure.com/graveyard-keeper/when-can-i-meet-special-npcs/z0b392) |
| 23 | **Cities: Skylines (Natural Disasters)** | Earthquakes, storms, tsunamis, fires, meteors; early warning buildings let you prepare and evacuate | Telegraph quality can itself be an upgrade (warning systems); players found unanswerable disasters "more annoyance than challenge" | [V-] [Epic store page](https://store.epicgames.com/p/cities-skylines--natural-disasters), [Vaporlens](https://vaporlens.app/app/515191/cities_skylines_natural_disasters.md) |
| 24 | **Harvest Moon / Story of Seasons** | TV forecast for tomorrow; typhoons and blizzards keep the player indoors in older titles and lower crop quality; festivals on fixed calendar days | A known "you cannot go out tomorrow" day turns today into prep day; fixed festivals create a calendar of good days | [V-] [Harvest Moon wiki Weather](https://harvestmoon.fandom.com/wiki/Weather), [FoMT weather](https://harvestmoon.fandom.com/wiki/Weather_(SoSFoMT)) |
| 25 | **Slay the Spire (Daily Climb)** | Each day, everyone gets the same seed and 3 modifiers from a pool of about 15 | A small rule set rolled per period and shown up front gives variety from combinations, not content volume | [V] [Custom Mode](https://slaythespire.wiki.gg/wiki/Custom_Mode), [Kotaku](https://kotaku.com/slay-the-spires-daily-challenges-keep-getting-better-1823780588) |
| 26 | **Farthest Frontier** | Crop disease cuts a share of yield and spreads; low soil fertility raises disease risk; rotation keeps a town fed through a bad year | A bad event's size depends on an earlier management choice (fertility); diversification is insurance | [V-] [GameSkinny](https://www.gameskinny.com/tips/farthest-frontier-farming-guide/) |
| 27 | **Game Dev Tycoon** | Genre and topic popularity drift; market research shows trends; platforms rise and fall | A slowly drifting demand signal rewards watching the board each period | [M] (sources found were low quality) |
| 28 | **Crusader Kings III** | Events with 2 to 4 choices that trade one resource for another; seasonal-ish plague and famine; struggle phases | Every event is a choice between costs, never a pure tax | [M] |
| 29 | **Tropico 6** | Random events (hurricanes, festivals, foreign demands) plus edicts that buy temporary modifiers | Spending to buy a temporary modifier (edict) is the player-driven version of an event | [M] |
| 30 | **Rune Factory 4** | Calendar festivals; the player can also declare custom festival days; weather affects crops | Letting the player pick a "good day" is a cheap agency lever | [M] |
| 31 | **Football Manager** | Fixture congestion weeks, injuries crises, transfer windows open on fixed dates | Fixed calendar windows (transfer window) tell the player which weeks a market is open | [M] |
| 32 | **Port Royale 4** | Towns have needs and production that shift; events like famine raise demand for food in one town | Same as Patrician: a shortage is a delivery opportunity | [M] |

Count: 26 games with a source (10 [V], 16 [V-]), 6 from memory only. With RimWorld, 27 sourced.

---

## 3. Extracted condition shapes

Each shape is what the condition *changes*. Columns: examples, good/bad, the decision it creates, typical duration, frequency, and how it is telegraphed.

### 3.1 Output rate of one job (up or down)

| Variant | Examples | G/B | Decision | Duration | Frequency | Telegraph |
|---|---|---|---|---|---|---|
| One producer paused or halved | Eclipse (solar), Solar flare (power), OTC dust storm (solar ×0.5), Kingdom winter farms, Banished winter farming | Bad | Move workers to another job; run on stock | Short (RimWorld ≤1 day; OTC 90 s; seasonal for winter) | Long cooldown | RimWorld: none; seasonal: known calendar |
| One producer boosted | OTC solar flare (solar ×2), Stardew good luck (mining), Battle Brothers rich vein / full nets | Good | Move workers *into* that job this period | Short | Random | Shown on the day |
| **Flip: one down, one up** | OTC dust storm (solar ×0.5, wind ×2), Persona rain (outdoor closed, bathhouse open, rare finds up), Kingdom winter (farm → forage) | Mixed | Reassign; the question is "which job wins this week" | Short | Random or seasonal | Forecast |
| Free work | Stardew rain waters crops | Good | Spend the freed labour elsewhere | 1 day | Random by season | TV the night before |

### 3.2 Price and trade

| Variant | Examples | G/B | Decision | Duration | Telegraph |
|---|---|---|---|---|---|
| One good's price spikes or drops | OTC shortage/surplus, Recettear category swings, Patrician famine, Battle Brothers ambushed trade routes (buy prices up) | Depends on holdings | Sell what is high, buy what is low, hold or delay purchases | Days to weeks | Shown when it starts |
| Several prices together | OTC pipeline leak (food, oxygen, fuel up) | Bad for buyers | Use stock instead of buying | Short | Shown |
| Buy-then-sell window | Animal Crossing turnips (buy Sunday, sell Mon to Sat, rot in a week) | Opportunity | Gamble stock on a later price | 1 week | Weekly fixed day |
| Rare vendor visit | Stardew Traveling Cart (Fri, Sun), RimWorld orbital/caravan traders, Dwarf Fortress seasonal caravans, Graveyard Keeper merchant day | Good | Prepare surplus to sell; buy what the normal shop lacks | Day or season | Fixed calendar or random arrival |
| Buyer pays well for one input | Battle Brothers rebuilding settlements pay well for materials | Good | Divert stock or production to that input | While it lasts | Shown |

### 3.3 Need drain (consumption up or down)

| Variant | Examples | G/B | Decision | Telegraph |
|---|---|---|---|---|
| A need drains faster | Heat wave, Cold snap (warmth/cooling), Northgard winter and blizzard (food, firewood up), Frostpunk Whiteout (heat demand up) | Bad | Spend stored goods; stock up before; buy | Forecast or season |
| Morale hit on a subset | Psychic drone (one gender), Anno negative articles (about −5) | Bad | Use mood buffers (entertainment, drink) | None in RimWorld |
| Morale boost or free refill | Psychic soothe, Aurora (better recreation if you schedule it), festivals | Good | Schedule people to use it; lighter need spending | Shown |

### 3.4 Capacity and service availability

| Variant | Examples | G/B | Decision |
|---|---|---|---|
| An activity is closed this period | Frostpunk Whiteout stops expeditions, Persona rain blocks outdoor hangouts, older Harvest Moon storms keep you inside | Bad | Do the other things; prep the day before |
| A service is only open on certain days | Graveyard Keeper NPC days, Stardew cart, Football Manager transfer window | Neutral | Plan around the window |
| Opt-in surge with a deadline | Theme Hospital emergencies, Two Point epidemics and emergencies (payout scaled by result) | Opportunity | Spend spare capacity for a stated reward, or decline |

### 3.5 Stock loss that rewards earlier protection

| Examples | G/B | Decision |
|---|---|---|
| Northgard rats eat food not in silos; Timberborn drought spares water in tanks; Farthest Frontier disease hits low-fertility fields harder | Bad | The damage is set by a prior choice (storage, upgrade), so the event teaches a reserve rule |

(For airaider, keep this mild and temporary: "unprotected" means "not yet delivered to a building", never lost permanently. Permanent damage is excluded by the first-list rules.)

### 3.6 Recruit and roster supply

| Examples | G/B | Decision |
|---|---|---|
| RimWorld wanderer joins, transport-pod survivor, Phoebe's early colonists; population intent makes these rarer as the roster grows; Dwarf Fortress migrant waves; Battle Brothers beasts cut recruits in a town | Good / bad | Accept the extra mouth or not; hire now while supply is high, or wait |

### 3.7 Quest and contract quality

| Examples | G/B | Decision |
|---|---|---|
| Persona heavy rain raises rare finds in Mementos; Stardew luck raises mining finds; Two Point inspector focus tells you what will be scored; Battle Brothers situations generate matching contracts | Good / bad | Pick this week's adventure based on the boost, or prepare for a tougher board |

### 3.8 Cross-cutting patterns

- **Duration vs. frequency.** RimWorld conditions are short with cooldowns 10 to 15 times their length; seasons (Timberborn, Northgard, Against the Storm) are long and certain. airaider's "one week, shown at the start" sits between: one decision period, short enough to be a twist, long enough to plan around.
- **Telegraphing** splits into: none (RimWorld incidents), next-day forecast (Stardew, Harvest Moon), week forecast (Persona), duration countdown (Timberborn), full list at run start (Against the Storm), and research-gated warning (ONI analysis, Cities warning buildings). airaider's rule (shown before planning) matches the forecast group; showing *all* modifiers and their counters together is what Against the Storm does best.
- **Named counter.** Against the Storm states the counter in the effect text; RimWorld's wiki notes list one per condition. Players complained about disasters without counterplay (Cities: Skylines).
- **Ramp and gate.** Timberborn caps the first drought with a handicap; RimWorld gates fallout and volcanic winter to day 60; Against the Storm unlocks bad modifiers with Hostility. All three start with mild conditions and harsher ones come later.
- **Separate good and bad budgets.** Against the Storm deals 1 to 2 good and 3 to 5 bad; Randy rolls ~78% non-threat. The ratio is a dial worth owning explicitly.
- **Pairs on one system.** Psychic drone/soothe, Battle Brothers cave-in/rich vein, lost boats/full nets, OTC shortage/surplus. A pair costs one implementation and gives two events.

---

## 4. Which airaider systems could carry which shape

Each row: the carrier, the shape, a placeholder example, and why it creates a decision. All framed as one-week, shown before planning.

| airaider system | Shape | Placeholder example | Why it creates a decision |
|---|---|---|---|
| **Gatherer jobs** (Farm, Work Yard, Mine, Hunter, Pasture) | Output up / down / flip | "Rich seam: Mine +50% coal" / "Wet week: Farm −50%, Hunter herbs +50%" | The player re-slots gatherers; a flip makes the question "which job wins this week" rather than a flat loss (OTC, Persona) |
| **Workshops** (Smithy, Tailor, Kitchen, Alchemy, magic) | Output or input cost change | "Fuel glut: Smithy uses half coal" / "Kitchen fire drill: Kitchen one slot fewer" | Changes which craft is cheapest to run this week, so the player picks what to produce and whether to accept craft requests |
| **Need buildings and Morale** | Need drain up or down; free refill | "Heat wave: drink drains ×2" / "Town festival: entertainment need met free" | Stored drink becomes the answer (use reserves) or must be bought; a free refill frees stock to sell (RimWorld heat wave, Aurora, Northgard winter) |
| **Market and Trader** | One price up/down; rare stock; buyer for one good | "Wool shortage: cloth sells +60%" / "Travelling merchant: rare Materials on sale" / "Toll on the road: all Market buys +20%" | Sell what you hold now or keep it; buy now or wait a week; a toll week makes stored goods worth more than gold (Patrician, Battle Brothers, OTC pipeline leak) |
| **Contracts Office orders** (Supply, merc loan, relic buyer) | Demand up for one family | "Garrison levy: merc loans pay +50%" / "Collector in town: relic buyer pays more" | Lend a merc (lose them for the week's quest) or keep the squad intact; it changes the order mix's value, not the board's rules (Battle Brothers rebuilding, Two Point emergencies). Kept distinct from the requests themselves, as D-0370 requires |
| **Crafting desk** | Client demand for one item category | "Wedding season: clothing crafts pay more" | Points the Tailor at client crafts this week (Moonlighter, Recettear demand) |
| **Infirmary** | Healing pace up or down; medicine cost | "Visiting surgeon: injuries heal in half the time" / "Herb blight: medicine costs +50%" | Either a hurt merc is back for this week's quest, or the player stocks herbs, risks a lighter squad, or picks an easier quest (no disease: it changes recovery only) |
| **Inn** | Recruit ticket supply and quality | "Caravan of sellswords: +1 ticket" / "Quiet road: no ticket this week" | Hire now while supply is high or save; tie the frequency to roster size like RimWorld's population intent |
| **War Room and quest board** | Quest quality or reward type | "Clear roads: +1 quest quality" / "Bandit truce: fewer combat quests, more escort" | Changes which adventure to take and whether to push this week (Persona Mementos, Stardew luck) |
| **Training Ground** | Training pace | "Veteran drillmaster visiting: training +1 step" | Leave a merc home to train instead of questing; it competes with the quest roster |
| **Library** | Research cost in Prestige | "Scholar's visit: next research costs less" | Spend Prestige this week rather than hold it; touches held contribution only, as the settled rules say |
| **Stored supplies (any)** | Reserve payoff | "Road closed: Market shut this week" | A week with no buying makes the pantry the plan (Frostpunk Whiteout, Timberborn tanks); a quiet way to reward reserves without loss |

**Notes on fit.**
- The **flip** (one job down, a neighbour up) and the **price swing on one good** carry the most decisions per line of text and need no new system; both are table rows (OTC, Persona, Battle Brothers).
- The **"service closed this week"** shape (Market shut, Trader absent, Infirmary short-staffed) is the purest "use your reserves" event and fits the bad-event rule exactly.
- **Recruit supply** should read roster size (RimWorld population intent) so it does not flood a full roster.
- For telegraphing, the closest match to "shown at the start of the week" is Against the Storm's list plus counter: title, effect, and the obvious counter in one line, all as plain text.
- To keep it lean (Songs of Syx principle), one table of `system × direction × magnitude` with good/bad pairs covers most of the 30-odd examples above; the AI only writes the title and flavour.

---

## Source list (main)

- RimWorld: [Events](https://rimworldwiki.com/wiki/Events), [AI Storytellers](https://rimworldwiki.com/wiki/AI_Storytellers), [Cassandra Classic](https://rimworldwiki.com/wiki/Cassandra_Classic), [Phoebe Chillax](https://rimworldwiki.com/wiki/Phoebe_Chillax), [Randy Random](https://rimworldwiki.com/wiki/Randy_Random)
- Offworld Trading Company: [Soren Johnson, Designer Notes](https://www.designer-notes.com/?p=1151)
- Timberborn: [Weather](https://timberborn.wiki.gg/wiki/Weather), [Game Mode](https://timberborn.wiki.gg/wiki/Game_Mode)
- Against the Storm: [Forest Mysteries](https://hoodedhorse.com/wiki/Against_the_Storm/Forest_Mysteries)
- Battle Brothers: [Dev Blog #105](https://www.gamebanshee.com/k4hp6), [Dev Blog #95](https://www.moddb.com/news/dev-blog-95-contract-changes)
- Others as linked in the table rows above. Accessed 2026-11-06.
