# RimWorld quests and events
A reusable base-game/all-five-DLC catalogue and design-pattern reference for airaider, researched 2026-11-05 in E-0082; reference facts and proposed adaptations are kept separate.

## Scope and how to use this catalogue

Scope is unmodded PC RimWorld's documented 1.6-era content: Core, Royalty, Ideology, Biotech, Anomaly and Odyssey. Update 1.7 was announced as an unstable engine migration in October 2026; this is not a claim to have audited its executable or incident definitions. [Official October announcement index](https://ludeon.com/blog/2026/10/), [developer-posted announcement](https://www.reddit.com/r/RimWorld/comments/1x47v0u/announcing_the_waylith_engine_and_update_17/).

This lists **all named types in the checked public quest/event indexes**, plus documented variants and supplementary categories below. It is not a certified enumeration of every internal QuestScriptDef, IncidentDef, rule-pack title, hidden trigger or notification. The quest index explicitly flags possible missing Biotech/Anomaly/Odyssey entries; the event index flags Ideology gaps. Anomaly's incident table is more complete than its individual sections. These are coverage gaps in the sources, not evidence those DLCs lack content. Installed game assets were not inspected to establish source-code completeness. Mods, including Vanilla Expanded, are excluded.

Legend: **C** Core; **R** Royalty; **I** Ideology; **B** Biotech; **A** Anomaly; **O** Odyssey. DLC sections identify provenance; a family can appear through multiple systems. The same threat may be a random incident, an accepted quest complication or a quest follow-up. Do not count these appearances as unrelated mechanics.

## Quest catalogue

These names follow the [community quest index](https://rimworldwiki.com/wiki/Quests). Names are lookup keys, not copied quest dialogue. The groupings below are for retrieval, not a proposal to implement everything.

| Edition | Documented quest families / named variants |
|---|---|
| C | Bandit Camp; Downed Refugee; Item Stash; Peace Talks; Prisoner Rescue; Threatened Joiner; Trade Request; Ore Lump |
| R | Noble Wimp; The Deserter; Desperate Refugees; Build Monument; Title Inheritance; Ferried Bandit Camp; Forced Weather; Hospitality; Pawn Lending; Rewarded Warfare; Shuttle Crash; Condition Causer; Noble Ceremony; Decree |
| I | Ancient Complex; Beggars; Work Site; Relic Hunt; The Villagers; Cryptodrone Intel Hack; Relic Retrieval; Pilgrims |
| B | Ancient Transport; Ancient Mechanitor Complex; Bloodthirsty Parley; Sanguophage Transport; Wastepack Dumping |
| A | Mysterious Cargo; Distress Signal |
| O | Mechanoid Signal; The Gravship; Gravship Wreckage; Orbital Fugitive; Survey Site |

Work Site is a world-site opportunity rather than a formal quest; Pilgrims straddle visitation and quest-like content. They remain indexed here because the source lists them beside quests. Do not infer identical acceptance/timing rules.

### Variants and progression content

- **Royalty hospitality:** imperial visitors, refugees, animals and prisoners. Guests can bring illness, dependency, accommodation requirements or pursuers. Refugees can work, join, reward later or betray; another party can offer payment for betraying them. Lending removes some colonists temporarily. Monument work consumes materials/construction capacity; rewarded conditions exchange a burden for payment. These are distinct resource commitments. [Official Royalty description](https://rimworldgame.com/index.php/royalty).
- **Ideology relic hunt:** terminal village, spacedrone hacking, ancient compound, ferried compound, then relic recovery. The separate relic page explicitly distinguishes ferried transport. [Relic acquisition](https://rimworldwiki.com/wiki/Relic#Acquisition), [official Ideology overview](https://rimworldgame.com/ideology/).
- **Biotech boss calls:** Diabolus, War Queen, Apocriton. These are player-summoned progression encounters, not ordinary random requests. [Mechanoid commanders](https://rimworldwiki.com/wiki/Mechanoid_commander), [official Biotech overview](https://rimworldgame.com/biotech/).
- **Anomaly cargo outcomes:** unnatural corpse, golden cube, revenant spine. Distinguish accepting cargo from the subsequent incidents it causes. [Anomaly incident index](https://rimworldwiki.com/wiki/Events/Anomaly).

**Odyssey gravcore sites:** Mechanoid Relay; Insect Lair; Ancient Reactor; Ancient Stockpile; Crashed Mechanoid Platform; Frozen Terraformer; Mechanoid Platform; Abandoned Orbital Platform. **Space sites:** Resource Asteroid; Orbital Item Stash; Abandoned Platform; Orbital Wreck; Mechanoid Platform; Satellite. **Planet sites:** Ancient Mercenaries; Ancient Structure, including warehouses/garrisons/launch sites/infested settlements; Alpha Thrumbo Spotting. These supplement the short O row rather than replace it. [Odyssey quest index](https://rimworldwiki.com/wiki/Quests#Odyssey).

Rumors, maps and exploration can reveal locations; many rewards are physically found at a site rather than a separate cash payment. [Official Odyssey quest preview](https://ludeon.com/blog/2025/07/odyssey-preview-4-quests-the-mechhive-endgame-drones-and-more/).

### Endgame / scenario entries

Ship to the Stars or a player-built escape ship (C); Royal Ascent (R); Archonexus (I); Monolith/Void Onslaught and the void resolution (A); Gravcore Mechhive (O). Colony abandonment and scenario-enabled Planetkiller are game-over paths, not ordinary work offers. [Endings catalogue](https://rimworldwiki.com/wiki/Endings).

### Quest design observations

Airaider's designer fixes requests to the current week; multi-week commitments from the reference are inspiration only. Our proposed rewards can include gold, goods and tickets.

RimWorld's procedural variety comes partly from combining a job with guests, helpers, conditions and threats, rather than requiring a different minigame for every title. [Official Royalty quest generation](https://rimworldgame.com/index.php/royalty#Quests).

## Storyteller event catalogue

The following groups cover the **42 rows** in the checked storyteller table. Some entries are variants of another family. [Event index](https://rimworldwiki.com/wiki/Events#Storyteller_events).

| Group | Named entries |
|---|---|
| Major | Enemy attack; Infestation; Wastepack infestations (B); Manhunter pack; Psychic wave; Crashed ship part; Mech cluster (R); Problem causer (R) |
| Weather | Flashstorm; Toxic fallout; Volcanic winter |
| Positive / arrivals | Ambrosia sprout; Animals join; Animal self-tamed; Aurora; Cargo pods; Herd migration; Party; Psychic soothe; Orbital trader; Land trader; Transport pod crash; Paralytic abasia (R); Baby (B); Wanderer joins; Wild person; Traveler visit; Visitors; Royal Tribute Collector (R); Gauranlen pod sprout (I); Polux tree sprout (B) |
| Adverse | Beavers; Blight; Eclipse; Heat wave; Cold snap; Mad animal; Psychic drone; Solar flare; Zzztt; Ghoul crash (A); Gray pall (A) |

Arrivals called positive can still carry costs. A category label is not a guarantee of free value. Raids also have arrival/tactic variants; those are combat configurations, not separate weekly economic events.

### Threat and condition variants

Crashed parts include psychic and defoliator variants. Condition-causing structures include psychic droner, psychic suppressor, toxic spewer, smoke spewer, sun blocker, weather controller, EMI dynamo and defoliator. Some impose a persistent regional burden until removed. [Condition causers](https://rimworldwiki.com/wiki/Condition_causer).

**Airaider interpretation:** temporary production/service/trade conditions can borrow the pressure and counterplay without importing an escalating colony-defense game. D-0291's growth focus remains in force; the designer's approval of bad events does not itself choose a base-raid system.

## Incidental events and notifications

These arise from other mechanics, rather than each being an independently rolled storyteller event. The main summary contains 46 rows; the detailed page additionally includes Disturbing Vision. [Incidental events](https://rimworldwiki.com/wiki/Events/Incidental).

| Group | Named entries |
|---|---|
| Positive / outcome | Friendlies; Legendary work; Masterwork; Man in Black; Meteorite; New recruit; Outpost destroyed; Quest completed; Ransom; Rare thrumbos; Reactor ready; Ship chunks; Trauma savant; Anima tree sprout (R) |
| Negative / consequence | Ancient danger; Animal revenge; Birthday; Death; Disease; Drug addiction; Heart attack; Mental break; Overdose; Predator hunting; Prison break; Roof collapse; Too Deep infestation |
| Faction | Allied; Enemy now neutral; Hostile faction; Leader died; New leader |
| Information | Electricity; Advanced components; Launching ship; Persona core offer; Summer; Unwaveringly loyal; Anima linking; Baby preparation; Disturbing vision (A) |
| Social | Affair; Breakup; Divorce; Marriage; New lovers; Rejected proposal |

A birthday notification can indicate an age-related ailment; it is not simply a party bonus. This table is an index of message/event families, not evidence that all should become random rolls here.

### Disease variants (supplement)

Flu; Malaria; Plague; Sleeping Sickness; Gut Worms; Muscle Parasites; Fibrous Mechanites; Sensory Mechanites; Organ Decay. Situational/quest families additionally include Infection; Scaria; Lung Rot; Blood Rot; Paralytic Abasia; Infant Illness. Human/animal targets are variants; a medical condition is not automatically a standalone quest. [Disease overview](https://rimworldwiki.com/wiki/Disease).

**Airaider interpretation:** a temporary reduced-output illness would be a new adaptation, not a faithful implementation of RimWorld's lethal disease/immunity simulation.

## World events / site sub-events

All 13 rows in the checked world-event table: Attack begun; Bandit camp opportunity; Caravan ambush/manhunters; Caravan battle won; Caravan arrived; Caravan lost; Caravan meeting; Caravan ready; Demand; Peace talks; Rescuee joins; Ambush; Sleeping mechanoids. Many are status messages or site complications rather than independent offers. [World events](https://rimworldwiki.com/wiki/Events#World_events).

## Anomaly incidents

All **34 rows** of the checked tier table are grouped below; triggers with zero random chance are still listed. Monolith gating and ambient-horror settings affect availability. [Anomaly incident catalogue](https://rimworldwiki.com/wiki/Events/Anomaly).

| Tier | Named entries |
|---|---|
| 0 | Small Shambler Swarm; Psychic Ritual Siege; Shambler Assault; Creepjoiner Arrival; Shambler Swarm; Distress Call |
| 1 | Sightstealer Arrival; Fleshbeast Attack; Chimera Assault; Hate Chanters; Gorehulk Assault; Devourer Assault; Sightstealer Swarm; Devourer Water Assault; Shambler Animal Swarm; Ghoul Attack; Metalhorror Implantation; Death Pall; Revenant; Twisted Obelisk; Corrupted Obelisk; Warped Obelisk; Cargo—Unnatural Corpse; Cargo—Golden Cube; Cargo—Revenant Spine; Frenzied Animals |
| 2 | Pit Gate; Fleshmass Heart; Unnatural Darkness; Nociosphere; Blood Rain; Unnatural Corpse Arrival; Golden Cube Arrival; Creepjoiner Metalhorror Offer |

Tier3/4 add the Monolith endgame progression, rather than another ordinary random-event pool. The table's detailed explanatory sections have gaps; do not invent missing triggers or odds. Anomaly broadly builds mysteries into threats the colony studies and confronts. [Official Anomaly design overview](https://ludeon.com/blog/2024/03/anomaly-expansion-and-update-1-5-announced/).

**Airaider interpretation:** accepting a paid burden could be an optional request. Hidden horror infection/betrayal systems would require separate design; do not smuggle them into ordinary captive services or AI flavor.

## Odyssey incidents

All **11 rows** checked: Seasonal Flooding; Gill Rot; Orbital Debris; Volcanic Ash; Lava Flow; Lava Emergence; Volcanic Debris; Boomshroom Sprout; Bioluminescent Spores; Drought Initial; Drought. The initial drought trigger and announced drought are distinct rows of one broader condition. These depend on biome/map circumstances; they are not all universally available. [Odyssey event catalogue](https://rimworldwiki.com/wiki/Events/Odyssey).

**Airaider interpretation:** borrow the pattern of conditions affecting particular production/needs. Lava, orbit and ecosystem simulation are not prerequisites for making a weekly choice interesting.

## Legacy / scenario separation

The general event page labels Bonded Animal Death, Bonded Master's Death, Machine Breakdown and Tornado under legacy material. Do not treat that section as proof of current storyteller availability. Planetkiller is scenario-only. Ending messages belong to the endgame list above. [Legacy event section](https://rimworldwiki.com/wiki/Events#Legacy_events), [scenario ending](https://rimworldwiki.com/wiki/Endings#Planetkiller).

## Proposed adaptations worth discussing

This section is our design interpretation, not claims about RimWorld mechanics or accepted airaider rules.

| Pattern | Possible airaider request | What it spends |
|---|---|---|
| Trade demand | Deliver goods; barter goods for a different good or ticket | Stock and its alternative uses |
| Pawn lending | Mercenary or captive service for one week | Specialist time |
| Hospitality | Host adult guests for the week | Spare room/service/food capacity |
| Prisoner hospitality | Hold a client's captives for the week | Spare cells and care capacity |
| Monument commission | Complete a one-week craft commission | Skilled work plus specified goods |
| Paid harmful condition / cargo | Store troublesome cargo for the week for an explicit reward | Capacity or reduced output |
| Downed refugee / rescue | Medical service using an available healer | Specialist time and medicine |
| Threatened joiner / distress site | Rescue premise for the big weekly quest | Squad and quest opportunity |

Airaider ruling after this research (D-0372): core families are goods orders, mercenary/captive services and captive buyers, with difficulty stars. Medical help, performance, labor and skilled commissions are potential service variants. **Designer rejected hosting**, including paid prisoner accommodation; the hosting rows above document RimWorld, not airaider scope. Paid burdens and betrayal remain reference ideas. Events are now framed around Darkest Dungeon town events; that game has not been researched in this record.

For events, propose a mixture of positive and negative one-week conditions disclosed before commitment. Production booms, migrating game and merchant opportunities invite reassignment; heavy rain, crop trouble and temporary service shortages make another activity preferable or create a need to buy supplies. Each should have an understandable effect and a useful possible response; avoid pure unanswerable taxes. Some quiet weeks are legitimate.

Requests use the same quest area: one large adventure plus smaller instant/one-week cards. They remain separate mechanically from orthogonal conditions. Rewards may be gold, goods and appropriate tickets, with value budgets and sinks checked together. Do not make a common instant request a substitute for the late-game material chase. Main UI design follows the designer's read of this research/proposal.

## Coverage audit and maintenance

Research inventory: 42 storyteller rows + 46 incidental summary rows + 13 world rows + 34 Anomaly rows + 11 Odyssey rows = **146 source rows**, not 146 unique mechanics. Detailed incidental page adds Disturbing Vision. Quest subtypes, ending triggers, diseases and condition structures are supplemental; overlaps are intentional and named. Raid tactics, mental-break subtypes, all ritual outcomes and every notification string are treated as variants/categories, not falsely claimed as individually audited incident definitions.

Known gaps: incomplete upstream quest/DLC sections, especially Biotech/Anomaly/Odyssey and Ideology events; no game-data audit; the 1.7 beta is not an independently verified content catalogue. A later exhaustive internal-ID audit would need the installed version's Core/DLC Defs, distinguishing random incidents from scripted quest triggers. Do not erase these caveats when reusing this page.

Collector and source snapshots: [E-0082](../../experiments/E-0082-rimworld-quest-and-event-taxonomy-for-weekly-requests-and-co/README.md). collect.py downloads public wiki headings/tables into ignored raw/; curated notes above contain lookup names and short paraphrases, not copied quest prose. Sources accessed 2026-11-05; external pages can evolve.
