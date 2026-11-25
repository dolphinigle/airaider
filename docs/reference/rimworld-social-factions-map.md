# RimWorld: social, factions, world map and storytellers

A research sweep of the RimWorld wiki (versions 1.5 and 1.6, DLCs included), plus Battle Brothers, Crusader Kings 3 and Dwarf Fortress for contrast. It was done on 2026-11-25 for the core pages on relationships, factions, the world map and events (D-1103 point 337). It is read-only reference, not airaider design. The wiki has no numbers in places, and some of its pages disagree; both are noted.

## 1. Relationships and social

### Opinion

- One pawn's view of another, from −100 to +100.
- It is asymmetric: A can count B a friend while B counts A a rival.
- **Labels:** rival −100 to −20, acquaintance −20 to +20, friend +20 to +100.
- **What it sums:**
  - **Beauty:** ±20 a level, capped at ±40; disfigured −15.
  - **Traits:** Annoying voice and Creepy breathing −25. Misandrist and Misogynist −25 toward that gender. Body modder and Body purist ±8 a part, capped at ±40. Industrious −5 to −30 toward lazy pawns.
  - **Ideology bigotry precepts:** −5, −15 or −25.
  - **Family:** parent and child +30, sibling +20, half-sibling +15, cousin +10.
  - **Partners:** lover +35, fiancé +30, spouse +30, ex −15.
  - **Memory thoughts:** these expire after a fixed number of days rather than decaying, with stack caps and a ×0.9 multiplier for each extra stack.

### Social interactions

| Interaction | Opinion effect | Lasts | Stacks | Weight |
|---|---|---|---|---|
| Chitchat | +0.66 each, +10 in total | — | — | 1 |
| Deep talk | +15 | 20 days | 10 | 0.075 × compatibility (0 at compatibility −1.5, ×3 at +2) |
| Kind words (Kind pawns only) | +15, and +5 mood for 2 days | 20 days | 10 | 0.01 |
| Slight | −5 | 20 days | 10 | 0.02 (×2.3 if Abrasive) |
| Insult | −15, and −5 mood for 2 days | 20 days | 10 | 0.007 (×2.3 if Abrasive) |

- **Feedback loop:** slights and insults grow more likely as opinion falls (×6 at −100, ×4 at −50, ×2 at −25, ×1 at 0, ×0.1 at +50, ×0 at +100), so dislike tends to become rivalry.
- **Compatibility** is 0.45 × (1 − min(2, age gap ÷ 10)), plus a hidden per-pair random value with mean 0.3.

### Social fights

- A fight starts with 4% of insults and 0.5% of slights.
- **Multipliers:** Bloodlust ×4, drunk ×1.5 to ×5, malnourished ×1.5 to ×3.
- **Damage:** cuts and bruises, with a small chance of losing an eye or dying.
- **Afterwards:** each pawn, at even odds, finds it cathartic (+38 opinion) or angering (−22), for 20 days. Being hit gives "Harmed me" −15 for 10 days.

### Relationship types

- **Social:** friend and rival (opinion labels only), lover, fiancé, spouse, ex-lover, ex-spouse.
- **Family:** parent, child, sibling, half-sibling, grandparent, cousin and the rest.
- **Bonded animal:** its death is −8 mood.

### Romance

- **Requirements:** older than 16, attracted to the target's gender (the Gay, Bisexual and Asexual traits), not close kin.
- **Timing:** at most one attempt every 12 days. None if the target's opinion of the initiator is negative.
- **Success** scales with the target's opinion and the age gap. The initiator's beauty matters a lot (Ugly ×0.3, Pretty ×2.3); the target's beauty does not.
- **Loyalty:** a target content with their partner can drop the chance to 0%.
- **Not on the wiki:** the full formula, and the breakup and proposal chances.

Romance opinion effects:

| Effect | Opinion |
|---|---|
| Honeymoon phase | +40 |
| Got some lovin' | +10 (3 stacks) |
| Rebuffed me | −10 (5 stacks) |
| Failed to romance me | −15 (5 stacks) |
| Rejected my proposal | −30 |
| I rejected their proposal | −15 |
| Broke up with me | −50 |
| Affair | −70 |
| Divorced me | −70 |

### Mood effects (days in brackets)

- **Partners and weddings:**
  - New lovers: about ±1 mood per 10 opinion.
  - Sleeping apart from partner −4; lovin' +8 (3).
  - Got married +40 (30); attended wedding +20 (10).
- **Endings and rejections:**
  - Broken up with −15 (25); cheated on −20 (25); divorced −20 (30).
  - Proposal rejected −18 (25); rebuffed −5 (3, 5 stacks); had to rebuff −3 (3).
- **Deaths:**
  - Of a child or spouse −20 (30); fiancé −18; lover −16; sibling −14; grandchild −12.
  - Of a friend −10 (20); parent −8; distant kin −4 or −5.
  - Any colonist −3 (6); a rival +10 (10).
- **Other:**
  - Loved one sold −10 (120).
  - Rescued relative +18 (30); failed to rescue relative −18 (30).
  - Banished −3; banished to die −6.

### Marriage

- **Proposals:** high-opinion lovers may propose; the threshold is not documented.
- **Accepted:** they become fiancés, and a wedding follows.
- **Rejected:** it may end the relationship.
- **Affairs** happen at high opinion of another pawn and low opinion of one's partner.
- **Ideology precepts** set the spouse count and can rule out affairs. **Biotech** adds pregnancy and children.

### Traits that drive social behaviour

- **Kind:** never slights or insults; gives kind words; ignores looks.
- **Abrasive:** slights and insults ×2.3.
- **Psychopath:** gains no opinion from chitchat or deep talk.
- **Bloodlust:** social fights ×4.
- **Recluse:** mood +12 alone, down to −8 in a crowd.

### The Social skill (per level)

- **Prices:** +1.5% per level.
- **Negotiation ability:** 0.4 + 0.075 a level. It sets recruiting speed, goodwill from gifts and the outcome of peace talks.
- **Social impact:** 0.82 + 0.0275 a level.
- **Conversion:** 0.3 + 0.0875 a level.
- **Arrest:** 0.6 + 0.075 a level.

### What players think

- **They like** the emergent drama: grief after a death, rivals' fights, weddings and the honeymoon, couples worth protecting, families as a story engine.
- **They dislike:**
  - **Romance spam:** one pawn hitting on married or uninterested colonists and stacking rebuff debuffs ("turned down 45 times"; a bride "rebuffing 5 men on her wedding day").
  - Unwanted affairs and breakups.
  - Long grief penalties that chain into mental breaks.
  - Little player control: only a Romance button since 1.4.

Mods fix the spam ("Less Stupid Romance Attempts").

## 2. Factions

### Kinds

- **Outlanders:**
  - Civil: starts neutral.
  - Rough: starts hostile, can be won over.
- **Tribes:**
  - Gentle: neutral.
  - Fierce: hostile, can be won over.
  - Savage: locked hostile.
- **Pirates:** locked at −100.
- **The Empire (Royalty):** trades only with titled pawns.
- **Monsters:** mechanoids, insectoids and Anomaly's entities. Always hostile, and they have no leader.
- **DLC variants:** pig, Neanderthal, impid, Yttakin, waster, cannibal and nudist factions; the Traders Guild; hidden Salvagers.
- **Leaders:** a human faction has a leader who sometimes leads raids. Killing or recruiting the leader replaces them.
- **Eradication:** destroying every base of a faction ends it.
- **Count:** up to 11 or 12 factions in a world (the wiki's pages disagree).

### Goodwill (−100 to +100)

- **Thresholds:**
  - At ≤ −75 a faction turns hostile; it is neutral again at ≥ 0.
  - At ≥ +75 it becomes an ally; it stays one until goodwill drops to 0.
- **Natural drift:**
  - Neutral kinds drift into −50 to +50: −0.4 a day from above, +0.2 a day from below.
  - Hostile kinds drift into −100 to −80.
- **Raises goodwill:**
  - Prisoner returned +12 (+15 toward natural goodwill).
  - Downed member rescued +16 (reportedly broken since 1.4).
  - Trade request filled +12.
  - Mutual enemy's base destroyed +20; outpost +8.
  - +1 for every 500 silver traded.
  - Gifts: 1 goodwill per 40 silver below 0, falling to 1 per 160 above +75. About 2,041 silver for 0 to +40, 5,539 for 0 to +75.
- **Lowers goodwill:**
  - Hitting a member: ranged ×1.5 of the damage, melee ×2.
  - Arresting a visitor sets goodwill to −75.
  - Unjustified organ removal −20.
  - Stripping a downed pawn −40.
  - A visitor dying near the colony −5.
  - Settling within 4 tiles of their base.
  - The Raider or Supremacist precepts −50 with everyone.

### What factions do

- Hostile factions raid.
- Neutral factions send trade caravans, visitors and travellers, have settlements to trade with, and give quests.
- **Allies** also send gifts and help. On the comms console:
  - **A trade caravan:** costs 15 or 19 goodwill (pages differ), with a 4-day cooldown.
  - **Military aid:** costs 31 goodwill, with a 24-hour cooldown. About 150 to 400 points of troops arrive by drop pod (outlanders and the Empire only).
- **Prisoners:** sell to the Empire's tribute collector for honor.
- **Peace talks:** the outcome follows the negotiator's ability, from +100 to +110 goodwill down to −40 to −50 and an attack.

### The Empire's ladder (Royalty)

- **Honor buys titles:**

| Title | Total honor | Psylink |
|---|---|---|
| Freeholder | 1 | — |
| Novice | 7 | 1 |
| Acolyte | 13 | 2 |
| Knight or Dame | 21 | 3 |
| Praetor | 31 | 4 |
| Baron or Baroness | 45 | 5 |
| Archon | 65 | 6 |

- **Demands of a title:**
  - Throne room and bedroom requirements (a Knight: 30 area, 60 impressiveness, a harp).
  - Apparel and food rules.
  - Refused work: Praetors and above do no manual labour.
- **Permits:** each title from Acolyte on gives 1 permit point (5 at Archon).
  - Troops: troopers, janissaries and cataphracts, on 40- to 60-day cooldowns.
  - An aerodrone strike, a shuttle, resource drops.
  - A permit can be used during its cooldown for 4 to 8 honor.
- **Honor comes from:**
  - quests;
  - the tribute collector (67 gold or 3 a prisoner for 1 honor);
  - ceremonies (0 to 3).
- **Trade:** a Knight may trade at Empire bases; a Baron with its orbital traders.
- **Inheritance:** titles pass to an heir.

### What players think

- **They like:**
  - the Empire's titles and permits (a clear ladder);
  - allied military aid;
  - buying peace with gifts;
  - quest rewards.
- **They dislike:**
  - A world that "feels dead": factions never fight each other or move borders.
  - Diplomacy that is just gifts and trade.
  - Locked-hostile factions, which leave no diplomacy at all.

Mods add faction wars (Rim War, Dynamic Diplomacy, Vanilla Factions Expanded).

## 3. The world map

- **The globe:** generated from a seed, with coverage 30%, 50% or 100%, and sliders for rainfall, temperature, faction population and pollution.
- **Tiles:**
  - 12 base biomes; Odyssey adds 5 and an orbit layer.
  - Hilliness from flat to mountains.
  - Roads (path to highway) and rivers (creek to huge).
- **Settlements:** house icons for outlanders, tents for tribes, skulls for pirates. No settling next to a base.
- **The start:** the player clicks a landing tile or picks one at random. Each tile shows its biome, temperatures, growing period, rainfall, elevation, stone types and seasonal travel times.
- **Caravans:**
  - **Speed:** 13.6 tiles a day; mounts ×1.3 to ×2; load from about ×2 (empty) to ×0.5 (full).
  - **Terrain cost:** flat 1, small hills 1.5, large hills 2.5, mountains 4; roads halve it.
  - **Hours:** they travel from 06:00 to 22:00.
  - **Capacity:** 35 kg × body size; food spoilage limits range.
  - **Trading in person** gives +2% prices.
  - **Ambushes:** 20% for a caravan of 1, 36% for one of 2.
- **Quest sites:** temporary tiles such as bandit camps, stashes, peace talks, ancient complexes and distress signals.
- **Odyssey's gravship** flies the whole base around the planet and to orbit.

**What players think:**
- **They like:** choosing the landing site (a real choice of difficulty and biome), and expeditions.
- **They dislike:** caravan micro (food, mass, travel), and a map that is mostly static scenery.

## 4. Storytellers and events

### The storytellers

| Storyteller | First major threat | Rhythm | Threats per cycle | Notes |
|---|---|---|---|---|
| Cassandra Classic | Day 11 | 4.6 days on, 6.0 off | 1 or 2 | At least 1.9 days apart; about 8.5 major threats a year |
| Phoebe Chillax | Day 13 | 8 days on, 8 off | 1 | 8 to 24 days apart |
| Randy Random | Day 1 | No cycle; an event every 1.35 days | Random | A major threat forced after 13 quiet days; threat size ×0.5 to 1.5; threats can stack |

- **Randy's category weights:** Misc 3.5, FactionArrival 2.4, ThreatBig 1.4, OrbitalVisitor 1.1, ThreatSmall 0.6, ShipChunk 0.22.
- **Population intent** makes joiners likelier for a small colony: ×8 at 0 colonists, ×1 at 5, ×0 at 12, −1 at 20 or more.
- **Difficulty's threat scale:** Peaceful 0.1, Community builder 0.3, Adventure story 0.6, Strive to survive 1.0, Blood and dust 1.55, Losing is fun 2.2.

### Raid points

- **Formula:** raid points = (wealth points + pawn points) × threat scale × starting factor × adaptation.
- **Wealth** is items + creatures + 50% of buildings.
- **Wealth points:** 0 up to 14,000 wealth, 2,400 at 400,000, 3,600 at 700,000, and 4,200 (the cap) from 1,000,000.
- **Pawn points:** 15 a colonist up to 10,000 wealth, 140 at 400,000, 200 at 1,000,000.
- **Starting factor:** 0.7 up to day 10, 1.0 from day 40.
- **Adaptation:**
  - It starts at 0.8 and ranges 0.4 to 1.47, after a 30-day grace period.
  - A colonist's death lowers it by about 20 to 30 days' worth; a downing by 3.5 to 8.
- **Range:** raid points run from 35 to 10,000.
- **Wealth-independent mode** ramps on fixed points instead: 10,000 at day 0, 180,000 at day 180, 1,000,000 at day 720.

### Event kinds

- **Major threats, base-game weights:**
  - raids 7.4 (assault, siege, sappers, breachers, drop pods);
  - infestations 2.7;
  - manhunter packs 2.0;
  - mass insanity 1.3;
  - crashed ship parts 2.0 each.
  - Royalty adds mech clusters 1.9 and problem causers 0.95.
- **Bad non-threats:**
  - blight, heat wave, cold snap, eclipse, solar flare, short circuit;
  - psychic drone (−12 to −40 mood);
  - toxic fallout (not before day 60, with a 90-day cooldown).
- **Good events:** wanderer joins, cargo pods, animals joining, traders, visitors, transport pod crash, aurora, psychic soothe, ambrosia.

### Quests

- **Frequency:** about one every 10 days (two every 12 days with Royalty).
- **Size:** the raid points × a 1 to 3 star rating, then ×0.7 to 1.3.
- **Timers:** most have an accept-by timer and a completion timer.
- **Rewards:** one fixed reward or a choice of three: items, goodwill, honor or a colonist.
- **Kinds:** bandit camp, item stash, prisoner rescue, peace talks, threatened joiner, trade request, hospitality, pawn lending, monuments and decrees.

### What players think

- **They like:**
  - the storyteller framed as a narrator;
  - Cassandra's readable rhythm, Phoebe's calm and Randy's chaos.
- **They dislike:**
  - Wealth scaling that punishes building a nice base, which leads to "wealth management".
  - Unfair or stacked raids.
  - Death spirals after losses.

## Contrast games

- **Battle Brothers:**
  - Every settlement and noble house holds a relation with the company. Contracts raise it; hostile acts lower it; helping one house can hurt its rivals.
  - Relation sets prices, contract terms and recruits, and decides whether a faction attacks on sight.
  - Houses own towns, compete, and generate contracts from their rivalries.
  - Late crises (a noble war, a greenskin invasion, the undead) reshape the world.
  - Contracts are negotiated (pay up front or on completion, a few haggles), and noble contracts need renown.
  - Renown, per a fan wiki: +5 a battle won, +10 a camp destroyed, +25 a contract, +100 an ambition.
- **Crusader Kings 3:**
  - Opinion runs −100 to +100.
  - Named relations: friend (about +60), rival (−60), nemesis (−120), crush, lover, soulmate. Each has stress effects when the other dies.
  - Relations record why and when they began.
  - Memories (since 1.7) log key events, public or private, and events read them back.
  - Stress rises from acting against one's traits.
- **Dwarf Fortress:**
  - **Short-term memory:** each dwarf keeps 8 slots for the year's strongest emotional events and relives them for stress.
  - **Long-term memory:** after a year a strong memory can move to one of 8 long-term slots, replacing the weakest, and keeps coming back.
  - **Personality change:** reliving can change a dwarf's personality.
  - **Relationships:** friend, lover, spouse and grudge form from repeated talks, filtered by personality.

## Sources

- **RimWorld wiki:** [Social](https://rimworldwiki.com/wiki/Social), [Opinion](https://rimworldwiki.com/wiki/Opinion), [Romance](https://rimworldwiki.com/wiki/Romance), [Marriage](https://rimworldwiki.com/wiki/Marriage), [Thoughts list](https://rimworldwiki.com/wiki/Thoughts_list), [Traits](https://rimworldwiki.com/wiki/Traits), [Social skill](https://rimworldwiki.com/wiki/Social_(skill)), [Goodwill](https://rimworldwiki.com/wiki/Goodwill), [Factions](https://rimworldwiki.com/wiki/Factions), [Comms console](https://rimworldwiki.com/wiki/Comms_console), [Precepts](https://rimworldwiki.com/wiki/Precepts), [Honor](https://www.rimworldwiki.com/wiki/Honor), [Permits](https://rimworldwiki.com/wiki/Permits), [Quests](https://rimworldwiki.com/wiki/Quests), [Caravan](https://rimworldwiki.com/wiki/Caravan), [World generation](https://rimworldwiki.com/wiki/World_generation), [World](https://rimworldwiki.com/wiki/World), [Odyssey](https://rimworldwiki.com/wiki/Odyssey_(DLC)), [AI Storytellers](https://rimworldwiki.com/wiki/AI_Storytellers), [Cassandra](https://rimworldwiki.com/wiki/Cassandra), [Phoebe Chillax](https://rimworldwiki.com/wiki/Phoebe_Chillax), [Randy Random](https://rimworldwiki.com/wiki/Randy_Random), [Raid points](https://rimworldwiki.com/wiki/Raid_points), [Events](https://rimworldwiki.com/wiki/Events).
- **Players:** Steam discussions [1](https://steamcommunity.com/app/294100/discussions/0/359543951730035328), [2](https://steamcommunity.com/app/294100/discussions/0/1839063537803210662), [3](https://steamcommunity.com/sharedfiles/filedetails/comments/2013144996), [4](https://steamcommunity.com/app/294100/discussions/0/6006138415296555838), [5](https://steamcommunity.com/sharedfiles/filedetails/comments/2222935097), [6](https://steamcommunity.com/app/294100/discussions/0/3598968030053816464).
- **Battle Brothers:** [dev blog](https://battlebrothersgame.com/?p=7263), [contracts on IndieDB](https://www.indiedb.com/games/battle-brothers/news/how-contracts-will-work-part-1), [fan wiki](https://battlebrothers.fandom.com/wiki/Loading_Screen_Tips).
- **Crusader Kings 3:** [SegmentNext](https://segmentnext.com/crusader-kings-3-characters-and-personalities/), [MP1st](https://mp1st.com/title-updates-and-patches/crusader-kings-3-new-update-1-023-marches-out-for-friends-foes-content-this-aug-26), [PC Gamer](https://pcgamer.com/crusader-kings-3s-best-feature-is-that-you-can-get-so-stressed-out-you-die).
- **Dwarf Fortress:** [wiki: Memory](https://dwarffortresswiki.org/index.php/Memory_(thought)), [Game Developer](https://gamedeveloper.com/game-platforms/-i-dwarf-fortress-i-is-giving-its-dwarves-the-ability-to-form-and-dwell-on-memories).
