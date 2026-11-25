# Songs of Syx: factions, diplomacy, the world and its scoring model

A research sweep of Songs of Syx (Gamatron, solo developer Jake; Early Access, current build V71 "Reign of Terror", 15 June 2026; 1.0 aimed at the first half of 2027). It was done on 2026-11-25 to learn what makes its world feel alive and how its numbers work. It is read-only reference, not airaider design.

The main sources are the developer's own patch notes (V52 to V71, read in full through the Steam news feed), the two community wikis, and Steam forum threads, some with developer replies (Vanir is the developer's helper and tester). The official wiki (songsofsyx.com) is mostly pre-V66 and was down with a database error during this sweep; an archived copy was used. Reddit could not be reached. The game publishes almost no formulas, so many numbers come from players reading tooltips, and they are marked as such. The world systems changed a lot between V64 and V71; each mechanic is tagged with its version.

## 1. The world

### Map and regions

- **The map** is generated: regions with borders, climates (warm, temperate, cold), terrain, and resource prospects. You pick a capital site; the climate decides which crops and animals work and which species immigrate.
- **Regions** (since V52, 2020) are bordered areas. Some belong to AI factions, some are free land.
  - **What a region gives you:** taxes (money or raw resources), tribute from production buildings, and conscripts. Output falls with distance to the capital and with devastation (players, V64).
  - **Development:** in V64 to V66 regions used build points, then "organisation"; V68 removed organisation. Since V68 a region's City Hall is built with Government Points from nobles you assign as governors.
  - **Worth (V68):** a function of mineral deposits, fertility and area. The AI uses it to judge how much it wants a region.
  - **Prospects (V69):** every region has semi-random prospects for all industries, shaped by terrain.
  - **Squeeze (V71):** replaces the tax rate. You get a burst of resources for heavy devastation.
- **Havens** are small Cantor or Argonosh enclaves (two species that do not immigrate). They join the faction that holds their area once it meets their needs. The old wiki lists the Cantor needs as faith, awe, law, a Cantor slave population and total population; the Argonosh need food days, food rations, faith, dread, slaves and population. V66 lowered the requirements, and exceeding them brings more joiners.

### AI factions

- **Kingdoms (V64, 2023):** each AI faction has a ruler with heirs and traits. "He will like you differently depending on his characteristics, and your history together" (Jake). You can flatter the ruler, back an heir, sabotage, or assassinate.
- **What they do on their own:**
  - **Civil war and collapse:** they get civil wars, and single regions break away. Players saw a faction die as its regions seceded one by one and its neighbour took them (v64-v65).
  - **Picking on the weak:** small, rich AI factions get attacked by their neighbours.
  - **The World Log** (compass icon) records the simulated timeline of faction events (players, 2024).
  - **Contact (V65):** they send proposals, requests and gifts, such as trade agreements, or "give up a region or face our armies".
  - **Armies (V66):** every faction has an army that "grows slightly as you expand". Since V69 the AI must wait for its conscript pool to refill before it can raise new armies.
- **Expansion is tied to you:**
  - **V66:** the generator places neighbours so that you get "nice progression". They are immune to events until you are ready to expand.
  - **Developer, Feb 2025:** "As long as you do not expand, the other factions will not expand either." He called this unintended and wants a more local version, because otherwise the map fills with small factions and free land.
  - **Players** read this as a world that waits for the player.
- **War logic:**
  - **No war from dislike alone (V66):** factions do not attack just because they dislike you. "They will make sure they can beat you in auto resolve."
  - **Agreements first (V68):** a faction must break off its agreements back to neutral before it can declare war.
  - **Distant enemies (V68):** they cannot start wars, but they lend their armies to a neighbour already at war with you.
  - **Border pressure (V68):** neutral factions station armies along your border.
  - **Allies are targets (V69):** AI factions can attack your allies.
- **The ruler's lifespan follows the species:** players note that some live to about 160 (Dondorians) and others not much past 30 (Argonosh). That changes how long flattery pays off.

### Raiders and rebels

- **Raiders** are unaffiliated armies that demand denari and goods or attack the capital.
  - **V66:** raid chance depends on your riches (resources, slaves, money), your military power and your military reputation. Raiders have a named captain. Some raids cannot be avoided.
  - **V67 ladder:** a fixed set of raider groups of different strengths exists from the start, and only a band of them is interested in you at any time. "The system is self-balancing, sort of like a ladder that you climb with your wealth. If the raids are too hard, they will grab your stuff and bump you down the ladder. If it's too easy, you'll climb the ladder."
  - **Killing raiders:** a killed raider pays a bounty and can respawn. If all are dead, a new one spawns every 10 years at most.
  - **Range (V68):** raiders cross other factions' land to reach you. Sometimes they destroy one of your trade partners instead of you.
  - **Floor (V71):** no raids below 200 population.
- **Rebels** (old wiki, pre-V66) cannot be paid off like raiders. They ask for "protection" money instead (4 days to decide), and if refused they march on you later. Unnamed raiders also hit your regions, which can push a region into open rebellion (wiki.gg, 2026).
- **Conquest outcomes:** after taking a region you choose mercy (it owes you), sack (it hates you) or annihilate. You then either incorporate it or liberate it, and a liberated region becomes rebels or free cities.

## 2. Diplomacy

### Opinion

- **Scale:** opinion is a plain number with no stated cap. Samples from players:
  - **Trade:** about 1.0 is too low for a trade pact, and about 1.5 is enough.
  - **Puppets:** a new puppet starts at 6.
  - **Hostile:** a neighbour after trespass sat at −2.46.
  - **Penalties:** an army crossing a friend's land costs −4.0 (v71). Holding about 10 million denars gave −20 from every nation (v64).
  - **Extremes:** one player reports "−1000%".
- **Thresholds (V68):** each stance has a minimum opinion: trade, then pact, then alliance. "This is so you know what opinion is expected to upkeep your stance." When opinion falls below a stance's floor, that stance is at risk.
- **What raises it:**
  - **Flattery:** emissaries spend embassy points on flattery. Flattery works on small neighbours and barely moves big ones: "300 points doesn't even get a +2 change" (player).
  - **Gifts:** a gift's effect scales with the receiver's wealth, so gifts work on small kingdoms and new vassals. V69 made gifts more generous.
  - **Trade:** having a trade agreement, being a trade neighbour (V65), and long steady trade all add opinion.
  - **Conduct:** mercy after battle, not enslaving their species, and liberating a region (one player got +8).
  - **Traits:** a ruler's traits multiply all of the above (V66 trait system).
- **What lowers it:**
  - **Rivalry** (below), betrayal, trespassing ("massive diplomatic penalties", Vanir, 2025), and refused demands.
  - **Allies at war (V68):** a war you are fighting lowers your allies' opinion over time, along with city and region loyalty.
  - **Tourists (V67):** banning tourists costs opinion.
  - **Bias:** racism and persecution of their species. Since V66 "all kinds of racism is now connected in the world and your city, and other factions".
- **Decay:**
  - **Refused demands:** the penalty is small early on and "decays slowly" (players).
  - **Betrayal points:** they "decrease over time".
  - **Treaty freshness:** every diplomatic act resets it to 100%, and it then fades to 0%. Declaring war at 0% freshness costs about −0.10 opinion; at 100% it costs about −10, which makes everyone hate you (players, confirmed in spirit by Vanir).
- **Poisoning (V66, V68):** a faction with low opinion that cannot attack you itself "will poison all other factions against you. Given enough time, war will break out."

### Rivalry (formerly "threat")

- **V66:** threat was based on your population against the AI's, "meaning small states will hate you more/faster".
- **V66 plan for V68:** Jake wanted to hide it, "so that you'll be under the impression that they love you, but as you grow, you'll be targeted for backstabbing."
- **V68:** threat was renamed Rivalry and no longer counts against trade.
- **Players, v68 to v71:** rivalry is "comparative wealth", so don't hoard denari. It "grows exponentially" as you strengthen. Each vassal carries about 100 points of rivalry. One neighbour reached −60.
- **V69:** rivalry returns for vassals after 8 years.
- **Developer, June 2025:** demands "are also based on how many factions dislike you", counting factions that could be dragged into a war. "There is some scaling going on here, aiming to keep the late game non-trivial."
- **Trust (V71):** a new value, which players believe is fed by rivalry. Low trust raises the risk of sabotage or war.

### Stances and deals (V66 list, still current)

| Stance | What it does |
|---|---|
| Neutral | Default; a faction must return here before declaring war (V68) |
| Trade agreement | Auto-trade through your depots at better prices; needs a neighbour (players) |
| Colleague | Non-aggression pact |
| Alliance | Shared enemies; cheap if you help someone already at war |
| Vassal | Pays a yearly tribute (15% of its goods in V66, cut slightly in V68); its armies attack your enemies; you are punished hard for failing to protect it (V68) |
| Protector | The reverse: you are the vassal |
| Unite / Join Federation | Pay "a hefty sum" to absorb a faction without war (V69 made it dearer; players paid 15M+ for small desert provinces) |
| Sabotage | Spend points to make a faction attack you without a betrayal penalty |

- **Betrayal (V66):** "If you act like a jerk, you will be severely punished by all factions." It stops exploits such as selling a region and attacking it soon after. V69: attacking after a peace deal counts as betrayal.
- **Peace (V68):** one peace treaty ends all your wars at once. Peace deals got weaker: to get money you "seriously need to threaten the AI by having armies in their territory".
- **Trespass (V68):** moving armies through non-allied land costs opinion, and a distant faction may declare war on you if your army sits in its land.
- **Demands:** AI demands of about half your goods or double your net worth are common complaints. Vanir in July 2025: demands from nearly beaten factions "are functionally broken right now".

### Emissaries and gifts

- **Embassy:** each worker "slowly" makes 1 embassy point. Fabric (40), jewelry (2) and sithilon (2) are optional inputs, and each doubles the rate (×2 each, ×8 with all three). Cretonians work it at 300% fulfilment and Argonosh at 10% skill (wiki.gg).
- **Points stay with the court (V66):** points given to a ruler stay with the court when he dies.
- **Spending points:** flatter (opinion up), sabotage (opinion down), assassinate a ruler or heir, or fill a conquered nation's support meter early (that meter also fills by itself over time).
- **Diminishing returns:** one player saw flattery top out near +4 (later retracted). Another describes "a gradual increase up to a cap". V68 raised flattery.
- **Emissary office for nobles (V71):** emissaries also matter for trade, because where you send them now changes your profit.

### Trade

- **V52:** a supply-and-demand market. Caravans pay tolls along their road, so sitting between two traders earns money.
- **Inflation (V58):** "10% of credits per year will be lost". V67 raised inflation, and players still cite 10% a year. Hoarding money gives a small Riches fulfilment, but it draws raiders and jealous neighbours.
- **V65:** trade was deferred to later in a run. Jake called early trade "a semi-exploit".
- **V71:** two-way tariffs as a percentage of the price, a per-item logistics toll, and no trade caps. Instead, AI factions are more reluctant to sell their surplus, so each faction's local price matters.

## 3. The scoring and stat model ("no caps, with decay")

Jake's stated aim (V69): "My only vision has been a game that doesn't snowball with progress, because I want a game that you can learn from for as long as possible." Most of his core stats follow one pattern: **a ratio with no ceiling, pushed down by a denominator that rises with your own size, read against fixed thresholds.** True time decay is used for money, memories and diplomacy.

### Happiness: fulfilment against expectations (the main match)

- **Formula, as players read it:** happiness = (fulfilment ÷ expectations) × boost.
  - **Fulfilment** is the weighted sum of what a species likes and gets: food and drink preference, services, housing, furniture, roads, monuments, faith, work, law, the "Others" racial mix, and so on.
  - **Expectations** rise with the city's population (old wiki; Vanir: "Low pop leads to low expectations").
  - **Boost** adds city level, titles, indoctrination, handouts and difficulty.
- **No ceiling:**
  - **Tooltips:** players report happiness at 1000% with loyalty at 700%, and loyalty at 332% in V71.
  - **Wheedies' city (v71):** at 144 dwarfs the tooltip read base +1, fulfilment +3.22, titles +0.05, about 3.27 in total. At 690 dwarfs, fulfilment had fallen to +1.03 with the same services, because expectations grew.
  - **Peppel:** "dipping below 100%" came at 1,500 to 2,000 people.
- **What keeps it in check:** your own growth, not a cap. The developer (Dec 2024): "There are no sudden bumps in that formula, but it can feel like there are."
  - **Late-game pressure:** V67 made the fulfilment formula "a lot easier for early game, and harder for late". Services got more diminishing returns, and service access can never reach 100%.
  - **Other pushback that grows with size:** crime "should also increase as you grow indefinitely" (V67), with tech to offset it. Admin overhead "increases exponentially" (V68). Accident rates scale exponentially with population (V71).
- **Who expects what:**
  - **Immigrants** have lower expectations, but they arrive with much lower fulfilment, so a big wave drops happiness. The developer's target is at most about 100% to 90%.
  - **Non-starting species** get ×2 expectations (V65), so a mixed city is harder.
  - **Natives** get a fulfilment boost (V69).
- **Thresholds that read the uncapped value:**
  - **Immigration** starts above 80% happiness and speeds up toward 100%.
  - **Low happiness** makes citizens leave.
  - **Riots:** they can start at 70% loyalty or lower (wiki.gg, 2026). The old wiki said anything below 100%.
- **Despot difficulty:** a player says happiness and loyalty each carry a ×0.8, so happiness "trends toward 0.8". Vanir (Sept 2025): "you are effectively capped at a low point, even if your subjects are happy", and a fix is planned.

### Loyalty

- **Loyalty is happiness times its own boosts** (players).
- **Sources:** indoctrination, education, soldiers in the city, armies stationed abroad, being the starting species, and since V71 law. Law "is now primarily about trading happiness for loyalty", with returns that grow exponentially as you invest; "A utopia with full happiness needs no law at all."
- **Short boosts:** a temporary boost when invaded or during an epidemic (V67). Handouts and days off are "expensive tools for emergencies" (Vanir). One day off took loyalty to 230% while happiness fell to about 80%, then "slowly recovered".
- **Region loyalty:**
  - **Inputs:** an army stationed there (a large boost that ends when it leaves), all four temples, guard posts and entertainment.
  - **The "Others" malus:** it grows with the population of disliked species.
  - **Capital effects (V66):** persecution and the share of each species and of nobles in your capital affect regional happiness.
  - **Drift:** left alone, one player's region drifted from 70% to near 0% before rebellion (v64).
- **Planning targets (V66):** region loyalty and health are computed against the population target, not the current population, "enabling you to know exactly what to build".

### Values that move toward a target

- **No source gives a per-day rate.** The evidence that values drift rather than jump:
  - **Handouts:** happiness after a handout "slowly recovered".
  - **Retirement age (V67):** it "will slowly make its way to whatever you set as the target, so you hopefully can't cheese it".
  - **Conquest support** fills over time.
  - **Flattery** builds gradually to a cap.
  - **Admin and knowledge (V66):** they have "sticky production" so they do not swing during the day.

### Stats with no cap and real decay over time

| Stat | Cap | What holds it in check |
|---|---|---|
| Treasury (denari) | none | Inflation, 10% a year (V58, raised in V67); rivalry, raids and demands all scale with riches |
| Knowledge | none since V58 | Tech costs; overhead that grows exponentially |
| Wrongful deaths, cannibalism | none | A memory that is "slowly forgotten" |
| Soldier training | level 15 | Level 1 skill lasts 5 years untrained; level 15 needs daily training (old wiki) |
| Opinion | none seen | Penalties fade; treaty freshness fades to 0; betrayal points decay |
| Raider interest | none | The ladder: losing a raid drops you down, winning moves you up |
| Rooms and furniture | — | Degrade without janitors (about 8 days to show, V69); furniture is used up yearly |

## 4. Species inside the city, as they touch the world

- **Liking is a tolerance ratio (V65):** "If A likes B with 0.5, they will only tolerate having 0.5 of that species relative to their own population." Below 100% you get brawls, and the "Others" fulfilment falls. Every species except Cantors and Argonosh also wants to be the only one present ("Majority" fulfilment).
- **The liking table** (row likes column, wiki.gg, 2026):

| | Amevia | Cretonian | Dondorian | Garthimi | Human | Tilapi | Argonosh | Cantor |
|---|---|---|---|---|---|---|---|---|
| Amevia | – | 10 | 10 | 25 | 10 | 10 | 10 | 10 |
| Cretonian | 5 | – | 75 | 2 | 5 | 75 | 0 | 100 |
| Dondorian | 100 | 100 | – | 2 | 100 | 75 | 1 | 100 |
| Garthimi | 100 | 2 | 2 | – | 2 | 30 | 100 | 2 |
| Human | 75 | 75 | 75 | 75 | – | 20 | 75 | 75 |
| Tilapi | 40 | 40 | 0 | 40 | 0 | – | 40 | 40 |
| Argonosh | 100 | 100 | 1 | 100 | 100 | 1 | – | 1 |
| Cantor | 100 | 100 | 100 | 1 | 5 | 100 | 1 | – |

- **The same table drives the world (V65, V66):** "Added more hate and racism. This will make sure the world map is less diverse, with more regions oppressing other races." Regions carry the same "Others" malus. A faction's ruler cares how you treat his species: enslaving them lowers opinion, and so do persecution and tourist bans.
- **Climate sets immigration:** a species prefers a climate (Cretonians warm, Dondorians cold), and the capital's climate decides who comes.

## 5. What players think

- **Praise:**
  - **Rulers:** rulers with traits and heirs, assassination, and backing a friendlier heir give the world faces.
  - **Live events:** factions collapsing in civil war, regions seceding, and the World Log make it feel live.
  - **Raiders:** named raider captains and the self-balancing ladder were well received ("a lot less complaints about the V67 raiders", developer).
  - **Happiness:** "the unique pop happiness system is thoroughly enjoyable to toy with". The happiness-against-expectations curve is the city builder's long-run engine.
  - **Overall:** reviews are Overwhelmingly Positive (about 5,000 English reviews), mostly for the city builder.
- **Complaints:**
  - **Everyone hates you:** "The world map quickly loses the illusion that there's political intrigue to engage in." Rivalry grows with wealth no matter how you behave, and vassals and puppets turn hostile within days or years.
  - **Absurd demands:** "Demand 5 of your cities, or else". Weak nations extort millions, and refusing feeds "hate spirals".
  - **Flattery fails on big neighbours:** it does nothing to them, so diplomacy feels like a fixed cost, not a choice (Vanir agreed, Nov 2025).
  - **Opaque penalties:** betrayal and trespass penalties are opaque ("a bit unintuitive at the moment", Vanir). You cannot see how other factions feel about each other.
  - **A static world:** AI wars between kingdoms are rare and the AI does not expand unless you do, so the world feels like a set of obstacles. The Region Rework mod's author: "'Fair' AI does not make for good, balanced or engaging gameplay", and he set out to make AI factions "competitors rather than obstacles".
  - **The catch-up machine:** the late game "punishes growth", and inflation is "a steady treasury drain of 10% per year". Players see the anti-snowball design, which Jake intends, as the AI catching up.
  - **The survey (Oct 2026):** diplomacy and the world map were among the most-mentioned topics in about 4,500 answers.

## Sources

- **Developer patch notes and posts** (Steam news feed, full text): [news index](https://store.steampowered.com/oldnews/?appids=1162750&appgroupname=Songs+of+Syx&feed=steam_community_announcements), [Steam news API](https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=1162750&count=60&maxlength=0&feeds=steam_community_announcements). Posts read: V52 The world and beyond (2020-07-14), V58 Conquest (2021-06-24), V63 Tourism (2023-01-02), V64 What is best in life? (2023-06-27), Road to 1.0 (2023-09-26), V65 The way of water (2023-12-17), [V66 sneak peak](https://steamcommunity.com/games/1162750/announcements/detail/7377534039862149086) (2024-04-16), V66 stable (2024-05-20), V67 beta (2024-09-05), V68 All in good time (2025-01-15), V69 final showdown (2025-05-29), V70 Riders of Doom (2025-12-04), Songs of Syx in 2026 (2026-03-19), V71 Reign of Terror (2026-06-15), An update on the state of things (2026-10-15), What the survey told me (2026-10-23), Community Spotlight (2026-11-18). [SteamDB V71](https://steamdb.info/patchnotes/21664873/), [SteamDB V68](https://steamdb.info/patchnotes/17012756/).
- **Wikis:** [wiki.gg pages](https://songsofsyx.wiki.gg/wiki/Special:AllPages), [Embassy](https://songsofsyx.wiki.gg/wiki/Embassy), [Raider](https://songsofsyx.wiki.gg/wiki/Raider), [Riot](https://songsofsyx.wiki.gg/wiki/Riot), [Species Preferences](https://songsofsyx.wiki.gg/wiki/Species_Preferences), [Trade](https://songsofsyx.wiki.gg/wiki/Trade), [Denari](https://songsofsyx.wiki.gg/wiki/Denari), [Haven](https://songsofsyx.wiki.gg/wiki/Haven), [Nobility](https://songsofsyx.wiki.gg/wiki/Nobility), [Version history](https://songsofsyx.wiki.gg/wiki/Version_history). Official wiki (pre-V66, archived): [World](https://web.archive.org/web/20260617105314/https://www.songsofsyx.com/wiki/index.php/World), [Citizens](https://songsofsyx.com/wiki/index.php/Citizens), [Fulfillment](https://songsofsyx.com/wiki/index.php/Fulfillment), [Raid / Defense](https://songsofsyx.com/wiki/index.php/Raid).
- **Steam threads (players and developer replies):** [end game 2023](https://steamcommunity.com/app/1162750/discussions/0/4031349199260549984), [how opinion works](https://steamcommunity.com/app/1162750/discussions/0/4356746661275355810/), [betrayal score](https://steamcommunity.com/app/1162750/discussions/0/690872195393680964/), [diplomacy trade pact](https://steamcommunity.com/app/1162750/discussions/0/845131323417920152/), [diplomacy hopelessly broken](https://steamcommunity.com/app/1162750/discussions/0/587307353321531460/), [help with diplomacy](https://steamcommunity.com/app/1162750/discussions/0/694251506632871842/), [demands and diplomacy](https://steamcommunity.com/app/1162750/discussions/0/569291960381245038/), [vassals and sieges](https://steamcommunity.com/app/1162750/discussions/0/594027788789371428/), [rivals and trade agreements](https://steamcommunity.com/app/1162750/discussions/1/594025265594672205/), [expanding diplomatically](https://steamcommunity.com/app/1162750/discussions/0/845130836133058382/), [diplomacy and emissaries](https://steamcommunity.com/app/1162750/discussions/0/3800527029412023167/), [embassies](https://steamcommunity.com/app/1162750/discussions/0/562534659773390410/), [war logic](https://steamcommunity.com/app/1162750/discussions/0/690872195393818664/), [world log](https://steamcommunity.com/app/1162750/discussions/0/4354492211820361212), [V68 first region](https://steamcommunity.com/app/1162750/discussions/0/604146915402086170/), [feedback for the dev](https://steamcommunity.com/app/1162750/discussions/3/594010736966025027/), [region loyalty and population](https://steamcommunity.com/app/1162750/discussions/0/3808409598686998588/), [region management v64](https://steamcommunity.com/app/1162750/discussions/0/3806155261063329991/), [happiness stuck at 100%](https://steamcommunity.com/app/1162750/discussions/0/801218218523944780/), [loyalty and happiness v71](https://steamcommunity.com/app/1162750/discussions/0/571541224065992568/), [loyalty formula](https://steamcommunity.com/app/1162750/discussions/0/4335356530799089831/), [immigration and happiness](https://steamcommunity.com/app/1162750/discussions/0/3037102935226687281/), [population](https://steamcommunity.com/app/1162750/discussions/0/582804312418212222/), [automate handouts](https://steamcommunity.com/app/1162750/discussions/0/594032928485430584/), [fulfilment changes](https://steamcommunity.com/app/1162750/discussions/0/659359514129403625/), [Quick-start Guide V69](https://steamcommunity.com/sharedfiles/filedetails/?id=3595048806).
- **Reviews:** [Vaporlens review summary](https://vaporlens.app/app/1162750/songs_of_syx.md), [Steam store page](https://store.steampowered.com/app/1162750).
