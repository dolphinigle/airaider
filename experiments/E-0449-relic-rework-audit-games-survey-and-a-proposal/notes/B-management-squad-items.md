# B. Management, colony, strategy and squad games: how items work and how they are shown

E-0449 games survey, part B (2026-12-04). Research only, no design. The question behind it: our relic stacks random layers and its effect is unclear on screen ("i assign relic A to merc B and i have no idea what it does"); the designer dislikes adding a pick-1-of-3 step. Added scope from the coordinator: for each game, WHERE the buff lands: on the **character** (follows the unit), on the **workplace** (a building or slot), or **global** (company or realm-wide).

**Source marks.** Unmarked facts come from a page I fetched and read (listed at the end). **[S]** = from a search-result snippet only (I did not read the page). **[M]** = from my own memory of the game, not checked this session. Treat [M] as likely but unverified.

**Blocked sources.** The Anno 1800 Fandom wiki answered HTTP 402 (paywall), so I could not read its item tables. The Against the Storm wiki (wiki.hoodedhorse.com) answered 403. The Paradox wikis (CK3, Stellaris) and the Paradox forum loaded only an error page ("a required part of this site couldn't load"), so I read the dev diaries through mirrors (devtrackers.gg, gamewatcher, ck3db.com). naguide, game8, raiderking, nexusmods (articles), bloxodes and the Songs of Syx wiki were 403 or timed out. Where a fact could only come from these, it is marked [S] or [M].

---

## 1. Anno 1800 (and the Anno 117 follow-up). Key case for "an item in a building"

**Scope: workplace, with an area.** Items sit in a slot of a special building (Trade Union, Town Hall, Harbourmaster's Office; the Guild House in the dev blog's wording) and act on every matching building inside its radius. Some items also go on ships. "Specialists" are people as items: a named person (Chef Michel, Perfumier Prunella) socketed in a building.

1. **How gained.** The 2018 dev blog: "Common items can be purchased from traders", rarer ones "through quests and challenging tasks", and specialists can arrive with tourists; "our plan is that all items are earned through gameplay". Side quests marked with stars reward items; expeditions bring back specialists (gamepressure). Traders show a random stock that you can refresh, and "each time you refresh the page the cost doubles" (Steam player). So the randomness is in **which item you can get**, never in the item's numbers.
2. **Data.** Every item is a **fixed named item with fixed numbers**. Rarity tiers: Common, Uncommon, Rare, Epic, Legendary in the shipped game [S] (the 2018 blog planned five other names). A typical Trade Union item carries 1 to 3 effect lines from a small fixed menu: **Productivity +X%**, **Workforce −X%**, **Replaced input** ("instead of Beef, the building processes Fish Oil"), **Extra goods** ("occasionally produces extra Rum every 3rd cycle") [S]. Examples (thegamer): Chef Michel lets you skip most of the canned-food chain; Hervé Savonne makes soap factories more productive, cuts their workforce, and gives dynamite every third cycle; Gerhard Fuchs removes half of the spectacles chain and gives pocket watches every third cycle.
3. **Equip act and screen.** You drag the item into a slot. When placing a Trade Union, Town Hall or Harbourmaster, a circle shows the range and "any buildings whose services it would use that are in range will be highlighted" (Steam player) [S]. The item tooltip names the target buildings and the effect lines with exact numbers [M]. The production building's panel shows its productivity, and the tooltip lists where the bonus comes from [M]. Update 8 added an item overview where you can "search for any missing items, and information on how to obtain them" [S]; a player: "The search-items feature helps a lot", you type a stat like Force and see what you have.
4. **Loop and demand.** Each item is valuable only next to its target chain, so demand is "the item for the chain I am building now". Items change the **shape** of the economy (skip an input, cut workers), not only its size. Duplicates of the same item are useful in a second union on another island. Sinks: sell or discard; slots are capped (the union has a few slots).
5. **Praise and complaints.** Praised: "the bonuses offered by unique items cannot be overestimated" (gamepressure); trade unions with good items "make the game noticeably easier" (Steam) [S]. Complained: the **volume**. A guide writer: "it's difficult trying to play the game and try to keep track of them all", about 105 found and "200 or so in the game, maybe even more"; on character items: "What are character items used for?" "No clue, no one really knows." For Anno 117 the developers wrote that they "eagerly followed the discussions around the item mechanic (and the sheer volume of different items)" and "decided to adjust it on some levels". Anno 117 renames items to **specialists**, keeps four rarities ("Higher rarity specialists have stronger effects but are ... harder to obtain"), states effects as plain numbers ("-25%" workforce, "-50%" upkeep for taverns, "+1.8" happiness), and adds a placement rule: villa and officium radii "cannot overlap".

**What it teaches.** The cleanest "item boosts a building" model in the genre: a named item, 1 to 3 exact lines, a visible area, the building's own number goes up. All RNG is in acquisition. The cost is volume and inventory search, which the developer cut back in the sequel.

---

## 2. RimWorld (quality tiers, persona weapons, Royalty implants, Ideology relics)

**Scope: character** for gear, persona weapons and implants; **global (colony mood)** for relics in a reliquary; quality also applies to furniture and buildings (workplace: a better workbench or bed).

1. **How gained.** Gear: crafted, bought or looted. Quality "is rolled once, when crafting finishes, using a standard distribution weighted by the crafter's skill level". At skill 6: Awful 0.98%, Poor 24.28%, Normal 52.11%, Good 20.40%, Excellent 2.21%, Masterwork 0.02%; at skill 20: Normal 2.44%, Good 37.42%, Excellent 50.61%, Masterwork 9.52%. Legendary needs an "Inspired Creativity" (two levels up) or an Ideology production specialist (one level up). Persona weapons: Empire quests and rewards, "usually acquired in the mid-to-late game". Ideology relics: you **pick them when you create your ideoligion**, then find each through a 5-part relic hunt.
2. **Data.** Quality is **one multiplier on a fixed base item**. Seven tiers, Awful to Legendary. Weapons: melee damage ×0.80 / 0.90 / 1.00 / 1.10 / 1.20 / 1.45 / 1.65; apparel protection ×0.60 to ×1.80; market value ×0.50 to ×5. Persona weapons: base weapon plus quality plus "one or two traits", e.g. Kind thoughts "+6 mood, always active after bonding", Fast mover "+15% moving speed", Hunger pangs "+50% Hunger Rate Factor", Jealous "−15 mood" when the pawn equips another weapon. Traits are random [S]. Implants (Royalty): fixed effects per implant [M]; the psylink can be raised level by level [M]. Relics in a reliquary: "+2, +3, or +4 for one, two, or three relics, lasting 4 days"; all sacred relics found: "+15 mood for 15 days".
3. **Equip act and screen.** The item's name carries its quality: "Ragarmar, persona monosword (Legendary)". Stats are in an info pop-up ("stats can be viewed in a pop-up window by clicking the View Information icon"). Clicking a stat there shows its breakdown, e.g. base value, the quality factor, the material factor, final value [M]. There is **no before/after compare** in vanilla: mods exist for it (Awesome Inventory lets you "compare stats of items made of different stuff"; RPG Style Inventory adds "part-by-part break down for armor stats") [S].
4. **Loop and demand.** Better crafters make better gear; gear wears out (deterioration ×2.00 at Awful, ×0.10 at Legendary), so there is a steady replace loop. Masterwork or higher triggers a letter. Bonded persona weapons cannot be traded and the bond lasts until death.
5. **Praise and complaints.** Persona trait rolls are the complained part: the mod "Selectable Relic Weapon Traits" exists because a player was "tired of finding a relic only for its traits to be super bad" [S]; the wiki itself notes that reloading a save can re-roll unfavourable relic traits; a mod author advises "rollback and play for an ingame day or so and then try again" [S]. Quality tiers are not a common complaint [M]; the quality name is one readable word.

**What it teaches.** One random axis (quality) on a fixed base is readable because the tier word says the size. The second random axis (persona traits) is where players reach for save-scumming and mods. RimWorld put a **choice at setup** (pick your relics when you make your faith) instead of a choice per drop.

---

## 3. Battle Brothers (named and famed items)

**Scope: character.**

1. **How gained.** Loot from hard fights and legendary locations, sometimes shops [M]. Named items "are hard to obtain but can outperform regular gear" (dev blog #117 summary).
2. **Data.** A named item = a fixed base item plus random rolls. Players: "It always rolls 2 random stats, plus guaranteed extra durability" (Steam); sources disagree (a mod page says up to three stats) [S]. Durability "usually higher (sometimes very significantly)" but sometimes lower. Developer intent: "named items will always be better than their common counterparts in some significant way"; "We want to keep different levels of quality between items"; "Chasing after named items can be fun and a driving motivator in the later parts of a campaign."
3. **Equip act and screen.** You drag the item from the stash onto the paper doll; the tooltip lists the item's own numbers; the brother's bars (fatigue, initiative and so on) update after equipping. There is no hover compare against the equipped item [M]; my search found no vanilla compare and no clear compare mod (mods add base values in brackets) [S].
4. **Loop and demand.** Late-game chase: famed two-handers are rare ("only about one in ten famed drop will be frontline 2hander") [S]. Repair costs money; items break.
5. **Praise and complaints.** The chase is praised by the developers' own framing. Bad rolls disappoint: "Just hope you don't get a rare rusty cleaver with a -14 fatigue cost and 23 shield damage" (Steam). Players judge rolls by fit to the brother ("if your brother already has enough fatigue, damage or ignore is the better roll").

**What it teaches.** Random stats on a named item work as a late-game treat when the base item is already good and the rolls are all on the same few readable stats. The cost is the "bad roll" letdown.

---

## 4. XCOM 2 (PCS, weapon upgrades, the Proving Ground)

**Scope: character** (PCS, weapon upgrades on a soldier's weapon); **global** for Proving Ground items that unlock for the whole squad stock.

1. **How gained.** PCS: rare enemy drops ("an extremely rare occurrence") and the Black Market for Intel. Weapon upgrades: loot drops [M]. Proving Ground: you start a project; "Experimental Ammo" and "Experimental Grenades" give **a random item** each time [S].
2. **Data.** PCS: **one stat, three fixed tiers**. Speed +1/+2/+3 Mobility, Conditioning +1/+2/+3 Health, Focus +13/+17/+22 Will, Agility +13/+17/+24 Dodge, Perception +5/+9/+13 Aim (Basic/Advanced/Superior). "Each soldier can equip only one PCS at a time." Weapon upgrades: also one effect, three tiers (Scope +5/+10/+15% aim; Expanded Magazine +1/+2/+3 ammo) [S].
3. **Equip act and screen.** The armory lists items with their one effect line; the soldier's stat panel shows the bonus (green +N next to the stat) [M]. A PCS "can only be replaced, not removed" (gamepressure); replacing destroys the old one.
4. **Loop and demand.** Scarce slots, one per soldier; tiers are the upgrade path. You give Perception to a sniper, Speed to a ranger: the fit is read off one number.
5. **Praise and complaints.** The random Proving Ground project is the sore point: players reported repeats ("AP, Dragon, Venom, AP, Talon") [S], and the popular "Proving Ground Overhaul" mod "disabled the random experimental projects and replaced them with individual projects": "Autopsy -> Proving Ground Project -> Buildable Item" [S]. PCS themselves are not a common complaint [M].

**What it teaches.** One stat, three named tiers, one slot per unit, exact number on the soldier: very clear. The random project is what the community replaced with a deterministic recipe, not with a choice screen.

---

## 5. Sultan's Game (key reference for this designer)

**Scope: character** (an item on a character card adds to that character's attributes); some items stand in a ritual slot by themselves.

1. **How gained.** Event rewards with named outcomes (Orb of Wisdom: from the event "Role Model" when good reputation is above 5, by choosing "There will definitely be a reward"); the Equipment Merchant, unlocked by progress, with a stock that refreshes weekly, bought with gold (thegameslayer). Fate Points unlock "special items" for future runs [S].
2. **Data.** **Fixed named cards with fixed numbers**, usually one attribute: Orb of Wisdom "Wisdom +2"; Golden Armor "Physique 5". Eight attributes (Physique, Charm, Wisdom, Social, Combat, Stealth, Survival, Magic), item types (weapon, clothing, accessory, taming, treasure), and **four rarity tiers named for materials: Stone, Copper, Silver, Gold** (BWIKI index, about 180 items). Some items have a special text effect instead (silver jewellery can remove "Wife's Resentment") [S].
3. **Equip act and screen.** You drag the item card onto a character card; equipped items show as symbols above the character's name (thegameslayer). A guide says equipment "can't be changed" once placed (unverified; I found no confirmation). The payoff is legible because a check rolls **one die per attribute point**: "the game calculates how many six-sided dice you get to roll, and each die has one success face" (game8 snippet) [S]; RPGFan: events show "relevant stats for the event that'll guide our character placement" and successes are "fifty-fifty" rolls. So **+2 Wisdom = 2 more dice** in every Wisdom check, visible in the ritual slot [M for the exact UI].
4. **Loop and demand.** The four Sultan card types (Bloodshed, Carnality, Conquest, Extravagance) come in tiers and need certain attributes, so demand for an item is "I need more Charm this week". Rarity tier matches the card-tier vocabulary.
5. **Praise and complaints.** Overall "Very Positive" on Steam [S]. RPGFan: "Organizing cards and outfitting characters can be fiddly"; Game8: Sultan-card randomness "can doom a playthrough" [S]. I found no complaint that item effects are unclear.

**What it teaches.** The item number is in the **same unit as the check** (attribute points = dice). No conversion, no hidden formula; rarity is a material word.

---

## 6. Against the Storm (cornerstones, perks, blueprints)

**Scope: global** (settlement-wide), with many effects **targeted at one building or one race** (e.g. "Stonecutters' Camp: +2 Clay per production cycle"). So: global ownership, workplace-targeted text.

1. **How gained.** Cornerstones: once a year, **pick 1 of N** offered, with reroll charges (a trader perk "Lucky Charm grants 1 additional cornerstone reroll charge") [S]. Perks: "bought and earned instead of awarded annually", from traders and orders [S]. Blueprints: pick 1 of a small offer; "the last one from any particular choice is always a random wildcard blueprint" [S]. Stormforged cornerstones from the Forsaken Altar (meta progression) [S].
2. **Data.** Fixed text with exact numbers; four rarities (uncommon, rare, epic, legendary) [S]. Example: the Stonecutters' Camp epic perks each add "+2" of one resource (Clay, Stone or Sea Marrow) and "an additional Clay on every yield" [S].
3. **Equip act and screen.** No equip act: once picked, the effect is active and listed in the settlement's effect list with its exact text [M].
4. **Loop and demand.** Each run is a new deck; picks build a synergy engine. Under one world modifier you keep only three: "Attempting to choose a 4th cornerstone will force you to delete one" [S].
5. **Praise and complaints.** Blueprint randomness divides players: "new blueprints are curse instead of being a prize" vs "a lot of this game is about ... figuring out different ways to use the random stuff you get" (Steam thread, 118 replies). One player calls runs a roulette of "find the right building blueprints" [S].

**What it teaches.** Choice is the core of a roguelite city builder and still draws "too random" complaints. Effects stay clear because each is one sentence with numbers and lands on a named building.

---

## 7. Crusader Kings 3 (artifacts and the court)

**Scope: both character and court.** Personal slots (Weapon, Armor, Regalia, Headgear, Trinket, plus Brooch and Journal in later versions) buff the ruler; court slots (Throne, Pedestal, Wall ornaments, Furniture, Book) raise **Court Grandeur** and sometimes realm-level effects. Effects apply only when the artifact is "equipped in one of your ruler's slots"; there are no "slotless" artifacts.

1. **How gained.** Sponsor an inspired courtier who crafts one; events; adventurers; around 50 **unique historical artifacts** ("a much larger number of these unique artifacts will be rated higher than other artifacts") (dev diary 83).
2. **Data.** Two kinds. **Named artifacts** have fixed names and fixed effects (ck3db): Kogarasumaru, Famed weapon: "+2 Prowess, +0.2/month Prestige, …"; Throne of Charlemagne, Illustrious throne: "+4 Court grandeur baseline, +0.04/month Renown, …"; some are marked "Rarity varies". **Generated artifacts** (149 kinds) get rolled effects from a pool per type. Rarity comes from crafting quality plus capital wealth (each 0 to 100): Common ≥0, Masterwork ≥50, Famed ≥130, Illustrious ≥180; rarity sets durability 60 / 75 / 100 / 150. "Features" (Oak, Engraved, lapis lazuli) only drive the description. Design rules: "no overtly supernatural effects" and "you can only have a set number of artifacts benefiting a character at once".
3. **Equip act and screen.** The artifact tooltip lists each modifier with its number [M]; the character's stat tooltips list the artifact as a source [M].
4. **Loop and demand.** Durability decays and costs gold to repair; artifacts can be stolen, claimed, inherited. Court artifacts feed the grandeur meter, which has its own level effects.
5. **Praise and complaints.** Generated artifacts with filler: a player was "extremely disappointed when high-tier weapons come with useless modifiers such as extra monthly piety, prestige, or opinion" [S]; a modder removed "most of the useless modifiers" because they "dilute the chances of getting good ones" and said the system pushes save-scumming [S]. The design goal was that artifacts "feel truly distinct".

**What it teaches.** Named fixed artifacts are the loved ones; rolled modifiers from a wide pool produce "useless roll" complaints. The court slot is a neat **workplace-like scope**: a throne slot, a wall slot, each item feeds one shared meter.

---

## 8. Stellaris (relics)

**Scope: global** (empire-wide).

1. **How gained.** Fixed sources: e.g. Prethoryn Brood-Queen from capturing the Prethoryn Queen; the Surveyor from destroying a specific enemy (guides disagree which) [S]. Relic worlds and archaeology sites [M].
2. **Data.** Each relic = **one fixed passive + one fixed active "Triumph"** with a cost. Galatron passive "+3 Influence"; Prethoryn Brood-Queen "+30 Society Research", Triumph gives a controllable Prethoryn fleet for 10,000 Food [S]. "Only one relic can be activated every 3,600 in-game days" [S].
3. **Equip act and screen.** None: owning is enough. A relic list shows each passive and Triumph text [M].
4. **Loop and demand.** Collection; each relic is a story trophy.
5. **Praise and complaints.** Little debate found; tier lists rank them [S].

**What it teaches.** Global, fixed, owned not assigned: zero micromanagement, zero confusion, but no assignment decision at all.

---

## 9. Songs of Syx (tools and equipment). The designer's guiding principle game (D-0397)

**Scope: workplace / profession setting**, never an individual item.

1. **How gained.** Tools are made "by processing metal and coal in a tool smithy" or bought by trade "though their cost is high" [S].
2. **Data.** Tools are a **stock resource, not unique items**. "Citizens equipping tools will be able to perform their jobs much faster"; "the amount of tools allowed per citizen can be customized"; spoil rate 10% [S]. Military gear is set per division the same way (how many weapons/armour per soldier) [M].
3. **Equip act and screen.** No per-unit act: you set the tools-per-worker level for a workplace or profession and the citizens fetch them [S]/[M]. The room panel shows the production rate [M].
4. **Loop and demand.** Steady consumption: tools wear out, so a tool industry is a permanent production chain (a sink).
5. **Praise and complaints.** Not found as a topic; the game is praised for its lean, numeric systems [M].

**What it teaches.** The item is a quantity on a building's dial, with wear as the sink. No inventory, no assignment, no RNG. This is the Songs of Syx principle applied to gear.

---

## 10. Dwarf Fortress (artifacts)

**Scope: character** for artifact weapons and armour; **fortress value** for other artifacts.

1. **How gained.** A dwarf in a "strange mood" demands materials and makes one artifact; the dwarf also gains legendary skill, which the wiki calls often "far more valuable than the artifact produced" [S].
2. **Data.** A unique named item, "worth 120x base value". Weapons: "a large ×3 quality bonus to their weapon accuracy and armor deflection values (compared to ×2 to masterwork)", but edges are no sharper. "Artifact finished goods solely add to value of your fortress" [S].
3. **Screen.** Name plus a long generated description of its decorations [M].
4. **Loop.** Story trophy; enemies come to steal artifacts [M].
5. **Reception.** Loved as story, not as power [M].

**What it teaches.** A legendary item can be mostly story plus one simple multiplier, and the bigger reward can go to the maker.

---

## 11. Kenshi (manufacturer grades)

**Scope: character.**

1. **How gained.** Bought, looted, crafted; crafting tops out below the best grades (Meitou "is on no weapon smith bench's list") [S].
2. **Data.** **A fixed ladder of 15 named grades in 6 manufacturer bands**: Rusted Junk ... Catun No.1-3 ... Mk I-III ... Edge Type 1-3 ... Meitou. Katana cut: Catun No.3 0.98, Mk III 1.32, Edge Type 3 1.826, Meitou 2.2 [S]. Armour uses Prototype, Shoddy, Standard, High, Specialist, Masterwork [S].
3. **Screen.** Grade in the item name, stats in the tooltip [M].
4. **Loop.** Climb the ladder; the grade name is the whole story [M].
5. **Reception.** Players learn the ladder by name ("is this Edge 1?") [M].

**What it teaches.** No rolls at all: the grade name is the number.

---

## 12. Wartales (equipment, legendary items, trinkets)

**Scope: character** for equipment; **company-wide** for some trinkets that give passives while carried [S].

1. **How gained.** Crafting by the company's blacksmith through a forging mini-game: perfect hits give "superior-quality" items [S]; legendary items from bosses, quests and locations [S].
2. **Data.** Legendary items: "each with its own name and a special skill or passive", 89 of them [S]. Trinkets: some "offer passive bonuses for skills such as fishing", others are quest returns, others only sell [S].
3. **Screen.** Legendary names in purple [S]; tooltips list the effects [M].
4. **Loop.** Craft better, upgrade, sell trinkets.
5. **Reception.** "Why are legendary items weak" (Steam thread) [S]; guides tell players to "always read their description" for trinkets [S].

**What it teaches.** Only partly verified. Skill-based crafting quality (like RimWorld) and carried company-wide trinkets (global scope without an equip act).

---

## 13. Darkest Dungeon (trinkets in the hamlet layer)

**Scope: character** (two trinket slots per hero; some trinkets class-locked).

1. **How gained.** Expedition rewards, rarity rising with dungeon level and length ("Boss expeditions always give a Very Rare trinket"); the Nomad Wagon shop; enemy drops; trophies.
2. **Data.** **Fixed named trinkets with fixed effects, usually a bonus plus a drawback.** Accuracy Stone "+4 ACC, -1 SPD"; Life Crystal "+20% MAX HP, -1 SPD"; Lock of Fury (Abomination only) "+10% DMG, +3 SPD, -10% MAX HP"; Martyr's Seal "+60% DMG at Death's Door, +14% CRIT at Death's Door, +12% Death Blow Resist, +15% MAX HP". Rarities: Common up to Ancestral and Trophy; some are unique (one copy). Crimson Court added class set pairs with a bonus for wearing both.
3. **Equip act and screen.** Drag onto the hero sheet; the tooltip lists the lines; the hero's stat panel updates [M].
4. **Loop and demand.** Collect, fit to class and party; sell extras for gold (1 to 7,500). **Hero weapons and armour are not loot**: the Blacksmith upgrades them in fixed levels for gold and heirlooms [M]. So the core power path is deterministic and the trinkets are the random spice.
5. **Reception.** Trinket drawbacks are part of the game's identity [M]; a big rebalance mod calls low trinkets "good but situational" and late ones "very strong" [S].

**What it teaches.** A fixed named item can carry a trade-off and still be clear, because each line is exact. Split of roles: deterministic upgrades for the main power, collectible fixed items for spice.

---

## 14. Mount & Blade II: Bannerlord

**Scope: character** for gear; **party-wide or town-wide** for companions placed in a role (Quartermaster, Scout, Surgeon, Engineer; town governor) [M].

1. **How gained.** Shops, loot, smithing.
2. **Data.** Item = base item + one quality prefix with fixed deltas (Rusty, Cracked ... Fine, Masterwork, Legendary/Lordly). In Warband: "Rusty is 55% cost and -3 armor, and Lordly is 1150% cost and +6 armor" [S]. Loot skews to bad prefixes [S]. Smithing: "Fine" items reportedly get +3 points spread randomly (anecdote) [S].
3. **Screen.** The inventory tooltip compares a hovered item with the equipped one, differences coloured [M].
4. **Loop.** Buy up the prefix ladder.
5. **Reception.** Not researched deeply.

**What it teaches.** Prefix = one fixed delta; compare tooltip. And a character in a **role slot** whose skill gives a party-wide effect (role scope).

---

## 15. Frostpunk 2

**Scope: global and district.** No per-person items. Districts get "area effects" from adjacency, e.g. a heat bonus from three adjacent hexes [S]; buildings inside districts "truly determine the production efficiency" [S]; research and laws are global [M].

**What it teaches.** In a city builder with masses of people, boosts live on places and laws, not on people. One player report says some adjacency bonuses "didn't seem to work" while others did [S]: hidden math draws suspicion.

---

## 16. Football Manager (how a staff boost is shown)

**Scope: workplace-like (a coach assigned to a training category) feeding a squad-wide result.**

1. **Data.** Coaches have attributes; the game turns them into a **star rating per training category** (1 to 5 stars in the UI; some guides use a 7-step scale) [S]. Spreading one coach over several categories lowers his rating ("if you assign one coach to two successive aspects of training, his effectiveness drops") [S].
2. **Screen.** You see stars per category, not the formula; development shows later as attribute arrows [M].
3. **Reception.** Fan sites build "coach rating calculators" to reverse the formula [S]: players want the number behind the stars.

**What it teaches.** A summary star rating per job slot is readable; players still dig for the formula, so the star must be honest.

---

## 17. Kingdom Two Crowns

**Scope: global** (statues) and **workplace** (hermits).

Statues: unlock with gems, pay coins once, and the effect "holds on every island until your character dies"; e.g. Statue of Archery for 4 gems and 10 coins [S]. Hermits: a person you bring to a building to unlock a building type (ballista tower and so on) [M]. Mounts have fixed abilities [M]. No numbers on screen at all [M]: the game teaches by icon.

**What it teaches.** A person-as-item placed in a building, global blessings, and almost no text.

---

## 18. Oxygen Not Included (morale sources and suits)

**Scope: workplace/room** (morale from rooms and buildings) and **character** (suits).

Morale comes from rooms and buildings: "Great Hall ... Morale Bonus: +6", "Mess Hall ... +4", decor above expectation up to "+12 Morale" [S]. Suits: Snazzy Suit "Decor: 30" in a small area around the wearer; Jet Suit "Insulation +50 and Athletics -6" [S]. Each Duplicant's morale tooltip lists every source and its value [M]. Skill points cost morale expectations [M].

**What it teaches.** Morale as a **sum of listed sources**, each source a fixed integer: the breakdown tooltip is the clarity tool.

---

## 19. Banished (tools)

**Scope: character, automatic.** "Citizens without tools will still be able to work, but their productivity is significantly reduced"; tools wear with use; steel tools "last twice as long as iron" but do not work faster [S]. Running out of tools is a crisis players remember [S].

**What it teaches.** The item as a consumable that the AI equips; the player manages the supply, not the assignment.

---

## 20. Two Point Hospital (staff training)

**Scope: character, but the effect only matters in the room the staff member works in.**

Staff have rank-based trait slots ("a one-star staff member ... will only have one slot") and up to five qualifications, trained in the Training Room for money and time; e.g. General Practice: "each level increases the GP's diagnosis power by 15%" [S]; some rooms require a qualification (Radiology for the M.E.G.A Scanner) [S]. Qualifications are fixed and named, and you pick which to train [M].

**What it teaches.** A deterministic upgrade bought for a person, with a fixed listed effect tied to a room type. The "item" is earned by investment, not dropped.

---

## 21. Going Medieval

**Scope: character.** Quality tiers on crafted gear (e.g. Flimsy ... Flawless), equipment set by policy in a Manage menu [S]. I found no source for a work-speed effect of tool quality. Follows the RimWorld pattern.

---

## Other games that teach something (item boosts a worker or a building)

### 22. Fallout Shelter (outfits that boost a room's stat). **Character item, workplace payoff**
- 90 outfits: "16 casual, 36 rare, and 38 legendary"; higher tiers "either influence more skills or improve a single skill more significantly". Each outfit boosts SPECIAL stats; every room uses one SPECIAL stat and "the better the assigned Dweller's stat is for that room, the more they influence the room's effects" [S].
- Screen: on the dweller page, base stats show green and **outfit-boosted stats show blue**. The bonus works only while worn.
- Complaints: the **swap churn**. "It's tedious knowing which ones are upgrades to what people are already wearing" (Steam) [S]; players asked for an "upgrade to best gear" button and "sell/keep" tags; a heavily upvoted r/foshelter post called inventory management the biggest missing feature [S].
- Lesson: a character-scope item whose payoff depends on the workplace creates reassignment micromanagement.

### 23. Cult of the Lamb (necklaces on followers). **Character, fixed**
- Each necklace has one fixed effect: Feather (follower works faster), Skull (doubles lifespan), Flower (more devotion), Missionary (gathers better), Moon (never sleeps) [S]. No numbers, one plain sentence each.

### 24. Factorio (modules). **Workplace, fixed tiers**
- Modules socket into a machine: speed module "+20% crafting speed and +50% power" at tier 1 [S]; productivity module "+4% productivity" at tier 1 with a speed and power cost [S]. Tiers 1 to 3 crafted, no randomness. Beacons spread speed or efficiency modules to nearby machines at reduced strength [S]. The machine's panel shows the summed effect [M].
- Lesson: an item in a building, exact numbers, trade-off built into the item, a craft path for tiers.

### 25. Satisfactory (power shards, somersloops). **Workplace**
- Up to 3 power shards overclock a machine to 250%; a somersloop in a production amplifier slot doubles output when all slots are full, at much higher power ("4 times the power usage for a fully amplified machine") [S]. Somersloops are rare world collectibles.
- Lesson: a rare collectible with ONE known effect, socketed in a building; the cost is shown as power.

### 26. Civilization VI (governors, great works). **Workplace (a city or a building slot)**
- Governors are fixed named characters with a fixed promotion tree, assigned to one city; reassigning costs turns to re-establish ("Victor takes 2 turns, other governors take 3 turns" in one mod; vanilla longer) [S]. Great Works go into building slots and give fixed yields [M].
- Lesson: a switch delay is how a designer keeps a workplace-scope assignment from churning.

### 27. Europa Universalis IV (advisors). **Global, person in a slot**
- One advisor per category; skill 1 to 3; "each skill point gives one extra power of the corresponding type each month"; one fixed modifier per type (Statesman "+1 diplomatic reputation", Commandant "+5% discipline") [S]. Cost per level grows: 16/64/144 ducats to hire, 1/4/9 a month [S].
- The developers **cut the roster to five types per ability** because the EU3 version had "too many advisors, many of them weak" [S]. Same lesson as Anno 117: fewer, stronger, clearer.

---

## Synthesis

### A. What causes "I have no idea what it does"
1. **Several random axes on one item.** Every complaint thread I found sits on an item with two or more rolled layers: Battle Brothers famed rolls ("rare rusty cleaver with a -14 fatigue cost"), RimWorld persona traits (save-scum, a "selectable traits" mod), CK3 generated artifacts ("useless modifiers ... dilute the chances"), XCOM 2's random Proving Ground (replaced by a mod with fixed projects). Games with **at most one random axis** (RimWorld quality, Kenshi grade, Bannerlord prefix, XCOM PCS tier) draw no such complaints.
2. **Effects that land in a different unit from the thing the player watches.** Clarity is best when the item's number is in the unit the game checks: Sultan's Game "+2 Wisdom" = 2 more dice; Fallout Shelter "+3 Strength" in the room's stat; Anno "+25% productivity" on the building's productivity; Two Point "+15% diagnosis". Our relic scatters over skill level, fight damage, an attribute, Morale and Prestige, then sums into a "power" number that no check uses. I found no game in this genre that shows an abstract power sum as the main read-out of an equippable.
3. **Volume.** Anno 1800 (about 200 items) and EU3 advisors were both cut back by their own developers; Fallout Shelter and Anno players asked for search, filters and "upgrade to best" buttons.
4. **Conditional halving.** No game here halves an item when the holder's hidden preference does not match. The nearest cases are hard and visible: Darkest Dungeon class-locked trinkets (cannot equip), RimWorld "Jealous" (a named −15 mood line).

### B. Patterns that give clarity and low frustration WITHOUT a choice step
1. **Fixed named items with an exact effect list** (Anno 1800, Darkest Dungeon trinkets, Sultan's Game, Stellaris relics, Cult of the Lamb, Factorio modules, CK3 named artifacts). RNG lives in **which item you get**, never in the item's numbers. Once you have seen an item, you know every copy of it.
2. **One quality tier on a fixed base** (RimWorld 7 tiers, Kenshi 15 grades, XCOM PCS Basic/Advanced/Superior, Bannerlord prefixes, CK3 rarity, Sultan's Stone/Copper/Silver/Gold). The tier word tells the size; one multiplier. RimWorld ties the tier to the maker's skill, so even the roll is something the player steers.
3. **Deterministic upgrade paths instead of rerolls** (XCOM upgrade tiers, Darkest Dungeon blacksmith, Two Point training, Civ VI governor promotions, Factorio module tiers, EU4 advisor skill 1 to 3). The XCOM community answer to a random project was a fixed recipe, not a choice screen.
4. **The effect in the checked unit, shown where the check happens** (Sultan's dice, Fallout Shelter's blue stat, Anno's building productivity tooltip, ONI's morale breakdown, RimWorld's stat explanation). The best screens show the **source line inside the target's breakdown** ("Relic X: +N") rather than a separate summary.
5. **Before/after preview or compare** (Bannerlord compare tooltip [M], XCOM armory stat panel [M]). RimWorld and Battle Brothers lack it and modders added it, which shows players want it.
6. **Acquisition with known outcomes**: quest rewards that name the item (Anno starred quests, Sultan's "Role Model" event gives the Orb of Wisdom), a shop stock (Sultan's merchant, Anno traders, Darkest Dungeon's Nomad Wagon). The player picks by buying or by choosing which quest to run, without an extra pick-1-of-3 screen.
7. **Choice moved to setup instead of per drop** (RimWorld Ideology: choose your relics when you found the faith, then hunt them).
8. **Items as a stock with a building dial** (Songs of Syx tools, Banished tools): no individual items at all, a quantity per workplace with wear as the sink.

### C. How games use choice (recorded as asked)
- Pick 1 of N with rerolls: Against the Storm cornerstones and blueprints; drawn complaints ("new blueprints are curse instead of being a prize") even in a game built on it.
- Choice at a shop with a random stock: Anno traders (refresh cost doubles each time), Sultan's merchant (weekly stock), Darkest Dungeon Nomad Wagon, XCOM Black Market.
- Choice of what to train: Two Point Hospital.
- Choice once at setup: RimWorld Ideology relics.
- In this genre, the common alternative to a choice screen is a **fixed reward** or a **deterministic craft**.

### D. Where the buff lands: character vs workplace vs global (coordinator's question)

| Scope | Games | Clarity | Decision interest | Micromanagement cost | Ties to the rest of the game |
|---|---|---|---|---|---|
| **Character** (follows the unit) | RimWorld, Battle Brothers, XCOM 2, Darkest Dungeon, Sultan's Game, Kenshi, Bannerlord gear, CK3 personal slots, Fallout Shelter, Cult of the Lamb, Two Point training | High when the stat is the unit's own (XCOM +Aim, Sultan +2 Wisdom); low when the payoff depends on where the unit works | "Who gets it": fit to class or role; attachment to a unit grows (story, bonding) | Low if the stat is used everywhere the unit goes; **high if the payoff is job-specific**: Fallout Shelter's swap churn and "upgrade to best" requests | Feeds unit growth and identity; pairs with levelling and loss on death |
| **Workplace** (building or slot) | Anno 1800/117, Factorio, Satisfactory, Songs of Syx tools, CK3 court slots, Civ VI governors and great works, ONI rooms, Frostpunk 2 districts, Kingdom hermits | Highest: the building's own output number moves; the item names its target building; the area is drawn on the map | "Where does it go": place it on the chain you are building; can change the shape of a chain (Anno input swaps) | Lowest: it stays put when workers come and go; Civ VI adds a re-establish delay to stop churn | Ties to layout, chains and production goals; demand rises with each new chain; volume can bloat (Anno) |
| **Global** (company or realm) | Stellaris relics, Against the Storm cornerstones, Kingdom statues, EU4 advisors, Wartales carried trinkets, RimWorld relic mood, CK3 grandeur | High: one sentence, always on | Lowest at use: no assign act, so the decision moves to acquisition (pick, buy, hunt) | None | Collection and story trophies; works as a run-shaping modifier; weak link to individual units |
| **Hybrid: person in a role slot** | EU4 advisors, Bannerlord party roles and governors, Anno specialists, Civ VI governors, Football Manager coaches, Kingdom hermits | High when the role states one effect and a level | "Who fills the slot", using the unit's own skill | Low: the slot is fixed and the person stays | Ties a unit's skill to a building or the company |

**What players say works** (from the sources above):
- Workplace items get praise for impact ("the bonuses offered by unique items cannot be overestimated") and complaints only about **count and search**, never about not knowing what an item does.
- Character items get praise when the stat is the unit's own and complaints when the payoff depends on the current job (Fallout Shelter) or when the item rolls badly (Battle Brothers, RimWorld persona).
- Global items get the least discussion: clear but low engagement; in Against the Storm the debate is about the randomness of the offer, not about what an effect does.
- In a game where units move between buildings (as mercs do in ours), a character item with a building-specific payoff is the configuration that produced swap-churn complaints in this survey (Fallout Shelter). Workplace items avoid it; Civ VI shows the guard if churn is still a worry (a switch delay).

### E. Short list for the proposal writer (facts, not design)
- One random axis at most per item; the strongest games put RNG in acquisition only.
- A fixed named item with 1 to 3 exact lines (Anno, Darkest Dungeon) or a single stat with a tier word (XCOM PCS, Sultan) is the clearest form found.
- The effect should be in the unit the target already shows (a building's output %, a merc's skill level), with the item named as a line in that number's breakdown.
- A deterministic upgrade (tiers, merge, craft) is the genre's usual answer to "too random", more often than a choice screen.
- Developers who shipped many items (Anno 1800, EU3) cut the count in the next game.

---

## Sources

Fetched and read:
- Anno 1800 dev blog "All about items": https://www.anno-union.com/devblog-all-about-items/
- Anno 117 specialists dev blog: https://www.anno-union.com/?p=21923
- Anno 1800 best items (thegamer): https://www.thegamer.com/anno-1800-best-items/
- Anno 1800 items and ships (gamepressure): https://www.gamepressure.com/anno-1800/how-to-obtain-items-for-ships/zdc217
- Anno 1800 Steam threads: https://steamcommunity.com/app/916440/discussions/0/1680315447975632430 and https://steamcommunity.com/app/916440/discussions/0/3722820884758580778
- RimWorld Quality: https://rimworldwiki.com/wiki/Quality
- RimWorld Persona weapons: https://rimworldwiki.com/wiki/Persona_weapons
- RimWorld Relic: https://rimworldwiki.com/wiki/Relic
- RimWorld Stats: https://www.rimworldwiki.com/wiki/Stats
- Battle Brothers dev blog #117 summary: https://www.gamebanshee.com/k4yfq
- Battle Brothers named weapons thread: https://steamcommunity.com/app/365360/discussions/0/3787002282760874314
- XCOM 2 PCS (gamepressure): https://www.gamepressure.com/xcom2/pcs-personal-combat-sims/z4854c
- Sultan's Game BWIKI equipment index: https://wiki.biligame.com/sultansgame/%E8%A3%85%E5%A4%87
- Sultan's Game BWIKI Orb of Wisdom: https://wiki.biligame.com/sultansgame/%E6%99%BA%E6%85%A7%E5%AE%9D%E7%8F%A0
- Sultan's Game BWIKI Golden Armor: https://wiki.biligame.com/sultansgame/%E9%BB%84%E9%87%91%E7%94%B2
- Sultan's Game equipment guide (thegameslayer): https://thegameslayer.com/guides/how-to-get-use-equipment-in-sultans-game/
- Sultan's Game review (RPGFan): https://www.rpgfan.com/review/sultans-game
- Against the Storm blueprint thread: https://steamcommunity.com/app/1336490/discussions/0/3820782448894680784
- Against the Storm cornerstone tier list: https://gameplay.tips/guides/against-the-storm-cornerstone-tier-list.html
- CK3 artifacts database: https://ck3db.com/artifacts
- CK3 dev diary 70 (mirror): https://devtrackers.gg/crusader-kings/p/52e30805-dev-diary-70-the-facts-about-artifacts
- CK3 dev diary 70 write-up: https://www.gamewatcher.com/crusader-kings-3-artifact-features-modifiers-dev-diary-70
- CK3 dev diary 83 (mirror): https://devtrackers.gg/crusader-kings/p/e302a4c3-dev-diary-83-adventurers-royal-court-news
- Darkest Dungeon trinkets: https://darkestdungeon.wiki.gg/wiki/Trinkets_(Darkest_Dungeon)
- Fallout Shelter outfits (gamepressure): https://www.gamepressure.com/falloutshelter/outfits/z67a8f

From search snippets only ([S]):
- Anno 1800 fan wiki item pages (402 when fetched): https://anno1800.fandom.com/wiki/Trade_Union_items:_legendary , https://anno1800.fandom.com/wiki/Trade_Union_items:_epic
- Anno 1800 Update 8 notes: https://anno-union.com/?p=10422 ; range circle thread: https://steamcommunity.com/app/916440/discussions/0/3022387599804936024
- RimWorld persona trait mods: https://steamcommunity.com/sharedfiles/filedetails/comments/2863308112 ; Awesome Inventory: https://catalogue.smods.ru/?p=56253 ; RPG Style Inventory Revamped: https://steamcommunity.com/sharedfiles/filedetails/2478833213
- Battle Brothers mods and threads: https://gamewatcher.com/mods/battle-brothers-mod/stronger-named-weapons-mod , https://www.nexusmods.com/battlebrothers/mods/97
- XCOM 2 weapon upgrades: https://www.gamepressure.com/xcom2/weapon-upgrades/z5854d ; Proving Ground threads and the Overhaul mod: https://steamcommunity.com/app/268500/discussions/0/412446890547901303 , https://steamcommunity.com/sharedfiles/filedetails/comments/1372437219
- Sultan's Game review (game8, 403 when fetched): https://game8.co/articles/reviews/sultans-game-review ; Steam thread on Wife's Resentment: https://steamcommunity.com/app/3117820/discussions/0/604153636037093188
- Against the Storm wiki (403 when fetched): https://wiki.hoodedhorse.com/Against_the_Storm/Cornerstones,_Perks_and_Effects , https://hoodedhorse.com/wiki/Against_the_Storm/Stonecutters%27_Camp , https://wiki.hoodedhorse.com/Against_the_Storm/Blueprints
- CK3 artifact complaints: https://steamcommunity.com/sharedfiles/filedetails/comments/3379746931 ; Royal Court dev diary 81: https://forum.paradoxplaza.com/forum/threads/ck3-dev-diary-81-a-tour-of-your-royal-court-interface.1496879/
- Stellaris relics: https://www.mejoress.com/en/stellaris-relics-guide/ , https://forum.paradoxplaza.com/forum/threads/stellaris-dev-diary-148-relics-relic-worlds.1177865/
- Songs of Syx tools: https://songsofsyx.com/wiki/index.php/Tools (timed out when fetched)
- Dwarf Fortress artifacts: https://dwarffortresswiki.org/index.php/Artifact , https://dwarffortresswiki.org/Strange_mood
- Kenshi grades: https://pindrop.gg/kenshi/guides/weapon-grades
- Wartales: https://progameguides.com/wartales/wartales-legendary-weapons-list/ , https://commonsensegamer.com/wartales-trinkets-what-to-do-with-them/ , https://itemlevel.net/wartales-how-to-craft-blacksmith-guide/ , https://steamcommunity.com/app/1527950/discussions/0/5971271978948496599
- Mount & Blade: https://strategywiki.org/wiki/Mount%26Blade/Armor , https://steamcommunity.com/app/261550/discussions/0/3816290897711703818
- Frostpunk 2: https://sportskeeda.com/esports/how-synergy-bonus-district-placement-frostpunk-2 , https://steamcommunity.com/app/1601580/discussions/0/4853281214103948716
- Football Manager: https://www.fmscout.com/training_coaches.htm , https://www.fmscout.com/f-fm26-coach-rating-calculator.html
- Kingdom Two Crowns statues: https://www.magicgameworld.com/kingdom-two-crowns-statues/
- Oxygen Not Included: https://oxygennotincluded.wiki.gg/wiki/Great_Hall , https://oxygennotincluded.wiki.gg/wiki/Snazzy_Suit , https://oxygennotincluded.wiki.gg/wiki/Jet_Suit
- Banished tools: https://www.banished-wiki.com/wiki/Tool
- Two Point Hospital: https://gamersdecide.com/articles/two-point-hospital-best-staff-skills , https://segmentnext.com/two-point-hospital-staff-guide
- Going Medieval: https://staging2.eip.gg/going-medieval/guides/settlers
- Fallout Shelter complaints: https://steamcommunity.com/app/588430/discussions/0/1319962417042153443 , https://techraptor.net/gaming/opinion/18-things-fallout-shelter-needs-fix , https://www.gamesas.com/post5151723.html
- Cult of the Lamb necklaces: https://thegameslayer.com/guides/cult-of-the-lamb-all-necklaces-tier-list/ , https://progameguides.com/cult-of-the-lamb/best-gifts-in-cult-of-the-lamb-and-how-to-get-them/
- Factorio modules: https://wiki.factorio.com/Module , https://wiki.factorio.com/Productivity_module , https://wiki.factorio.com/beacon
- Satisfactory: https://satisfactory.wiki.gg/wiki/Production_amplifier , https://satisfactory.wiki.gg/wiki/Clock_speed
- Civilization VI governors: https://civilization.fandom.com/wiki/Governors_(Civ6)
- EU4 advisors: https://www.gamepressure.com/europauniversalisiv/advisors/z25472 , https://admin-forum.paradoxplaza.com/forum/threads/two-new-advisors-at-and-nt-decay.864167
