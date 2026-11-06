# K: Where depth lives in item and material structure, and what type tags do

Agent K, E-0089, 2026-11-06. Research notes; nothing here is decided.

**How to read the sources.** **[F]** marks a fact read on a fetched page during this research; the URL follows inline. **[M]** marks a fact from memory that I did not re-check this session. Several wikis blocked fetching (poewiki.net, every Fandom wiki, icy-veins, wiki.gg for Wartales and Cassette Beasts, dwarffortresswiki rate limit). The shared web-search budget ran out partway through, so Anno, Songs of Syx, Cassette Beasts, Torchlight and Dwarf Fortress material physics come from memory and are marked [M].

---

## 0. Bottom line

1. **Every deep crafting game I studied gives items at least one categorical tag, a "kind", besides its ordinal axes (tier, level, rarity).** Usually it has two. airaider today has only ordinal axes (star, level) and affixes (skill mods). Nothing says what a material *is*. That missing axis is the main structural gap, more than the craft act.
2. **In the deepest systems the craft act is close to a button, and the depth lives in the item structure and the economy.** Path of Exile's act is "right-click an orb". Monster Hunter's act is a menu. Warframe's act is a timer. They are deep because inputs are **non-fungible**: a *Vaal Regalia* is not a *Two-Toned Boots*, a *Rathalos Plate* is not a *Rathalos Webbing*, and Neurodes do not come from Mercury. Diablo 4 is the cleanest evidence. When Blizzard simplified dropped items, it said the complexity it removed moved into crafting (Tempering, Masterworking), and **item types and slot gates stayed** ([F] mmos.com, below).
3. **So, is crafting really this shallow?** airaider's current crafting *is* shallow, and the reason is structural: every material can stand in for every other. With 1 to 4 mods drawn from about 26 skills, there is no "right kind" to hunt, no order can ask for a kind, no division owns a kind, and two materials of the same star differ only in which skills they rolled. A type tag is the cheapest fix, because one tag does four jobs: it gates the mod pool, routes the material to a division, gives orders a noun to ask for, and makes regions and quests sources of specific kinds.
4. **D-0394's proposed acts already need tags.** The pot needs Hearty/Fresh/Bitter on ingredients, the map needs a push vector per reagent, the rotation needs a "Grain" state on wood, and the fusion bench needs to know what can fuse with what. D-0304's "gear exists only for its mods, no subtype" contradicts D-0394 as proposed. One of the two has to give.
5. **Recommendation: Scheme 1 (one Kind tag, about 12 kinds) now.** Hold Scheme 2's Family axis in reserve until play shows kinds alone give too little variety. Scheme 3 (base plus trims) is the version that answers "type: weapon base" literally; it touches the one-kit ruling, so it is a designer decision. Details in section 6.

---

## 1. What tags and categories items and materials carry

### 1.1 Game by game

**Path of Exile.** The canonical tag-gated system.
- *Item class* (Body Armours, Boots, Rings, two-handed swords…) and inside it the *base type* (Vaal Regalia, Two-Toned Boots…). Each base carries machine **tags** that the mod tables key on. Vaal Regalia's tags are `int_armour, top_tier_base_item_type, body_armour, armour`, with drop level 68 and base Energy Shield 171 to 197 [F] ([poedb Vaal Regalia](https://poedb.tw/us/Vaal_Regalia)). Two-Toned Boots come in three variants that share the class but differ in one tag: `dex_int_armour`, `str_dex_armour` or `str_int_armour`. Each variant has a different implicit (+8 to 12% to two elemental resistances) and drops at level 70 [F] ([poedb Two-Toned Boots](https://poedb.tw/us/Two-Toned_Boots)). The attribute tag (str/dex/int) decides which defence mods can roll at all.
- *Item level* gates which mod tiers can roll, and a base drops only at or above its drop level [F] ([poedb Item Level](https://poedb.tw/us/Item_Level)). Item level also caps sockets: 4 sockets need ilvl 25, 5 need 35 and 6 need 50; chests, bows and two-handers allow 6 and gloves, boots and helmets 4 [F] (same page).
- *Mod tags* sit on the mods themselves (fire, cold, lightning, physical, chaos, life, defence, attack, caster, elemental, ailment). They are what fossils push and block. Pristine Fossil: more Life, no Defence. Dense: more Defence, no Life. Scorched: more Fire, no Cold. Metallic: more Lightning, no Physical. Aetheric: more Caster, less Attack [F] ([poedb Fossil](https://poedb.tw/us/Fossil)).
- *Rarity*: normal, magic (1 prefix + 1 suffix), rare (up to 3 + 3), unique [M].
- *Influence* (Shaper, Elder, and the four conquerors) adds a tag to the base that opens an extra mod pool only that influence can roll [M]. Vaal Regalia's data flags `CanHaveInfluence` [F] (poedb, above).
- **The same input reads differently by item class.** Whispering Essence of Hatred guarantees +6 to 11% Cold Resistance on armour pieces, belts and shields; adds 2–3 to 6–7 Cold Damage on two-handers; adds 1–2 to 3–4 on one-handers and wands; and gives 6 to 10% increased Cold Damage on rings and amulets [F] ([poedb Essence](https://poedb.tw/us/Essence)).
- *Crafting bench* recipes list the item classes each one applies to. For example, "+(65–74) to maximum Mana" is Two Hand Melee only and costs 6 Orbs of Augmentation, and a warcry mod is Ring, Amulet and Belt only [F] ([poedb Crafting Bench](https://poedb.tw/us/Crafting_Bench)).
- **Axes: about 6** (class/base, attribute tag, ilvl, rarity, mod tags, influence).

**Last Epoch.**
- Base type with implicits. Affixes come in **tiers T1 to T7**, with T7 rare and a Rune of Evolution turning a T7 into a sealed T8 "Primordial" affix. Every item has a **Forging Potential** budget, and at 0 no more crafting is possible [F] ([Maxroll beginner crafting](https://maxroll.gg/last-epoch/resources/beginner-crafting-guide)).
- The crafting material is the **affix shard**, a material typed by the affix it adds. Removing an affix returns shards equal to its tier [F] (Maxroll, above; [gfinity summary](https://www.gfinityesports.com/guides/last-epoch-crafting-explained)).
- Affixes are gated by item type, and class-specific shards go only on class-specific bases. Players report an Acolyte-only shard that fits only Acolyte helmets, and a shard labelled "bows" that did not show in the bow's list [F] (forum threads surfaced by search: [Last Epoch forum, shred on bow](https://forum.lastepoch.com/t/cant-craft-add-chance-to-shred-armour-on-hit-on-a-bow/51978), [shared bleed shard](https://forum.lastepoch.com/t/shared-bleed-on-hit-prefix-shard-c/45412)).
- Rarity runs up to Exalted. Glyphs and runes modify the act; Glyph of Hope gives a 25% chance that a craft costs no Forging Potential [F] (Maxroll).
- **Axes: about 5** (base, affix type, tier, rarity, class restriction). The material axis is "which affix", so the material *is* a tag.

**Diablo 4.**
- Slot and weapon type, item power, rarity, affixes. Tempering adds one affix from a recipe. Recipe **categories are gated by slot**: Weapons (weapons, off-hand); Offensive (amulet, weapons, off-hand, rings, gloves); Defensive (amulet, helm, chest, pants, shield); Utility; Mobility (amulet, boots); Resource (amulet, rings). Each item has 3 tempering charges [F] ([Maxroll tempering](https://maxroll.gg/d4/resources/tempering-guide)).
- Masterworking: 25 ranks, then a capstone that adds +50% to one random affix. Two-handed weapons cost double [F] ([Maxroll masterworking](https://maxroll.gg/d4/resources/masterworking-guide)).
- Season 4 "Loot Reborn" (May 2024) cut base affixes. Rares dropped with 2 affixes and legendaries with 3, the pool was condensed, and the developers said "Dropped Items are now simpler to evaluate". The complexity moved to "our new crafting systems, Tempering and Masterworking" [F] ([mmos.com](https://mmos.com/news/diablo-4-season-4-loot-reborn-item-revamp); counts via [mp1st](https://mp1st.com/news/diablo-4-season-4-loot-reborn-out-may-14-brings-item-updates-and-here-are-the-changes) and search summary).
- Aspects come in the same five categories (offensive, defensive, utility, mobility, resource) and are slot-gated the same way [M].
- **Axes: about 5.**

**Grim Dawn.** Components are slot-typed materials. "Chilled Steel: used in all weapons, shields and caster off-hands." Void-Touched Ammo: guns, crossbows, caster off-hands. Sanctified Bone: chest and head. Ancient Armor Plate: chest and legs. Hallowed Ground: chest only [F] ([grimdawn.com components post](https://www.grimdawn.com/?p=340)). There are over 80 components. They drop as **fragments that combine**, completing one grants a random completion bonus, and weapon components grant an active skill [F] ([wikiwiki.jp Components](https://wikiwiki.jp/gdcrate/Game%20Guide/Items/Components)). Some monsters are likelier to drop specific components [F] (same page), which is a hunting goal. Augments are a second slot-typed layer, sold by factions at reputation tiers [M]. **Axes: slot, component, faction, item level, rarity.**

**Monster Hunter (World).**
- 14 weapon types [M]. Each weapon sits in a **tree** whose nodes cost specific monster parts [F] ([Push Square lance trees](https://www.pushsquare.com/news/2018/02/guide_monster_hunter_world_weapons_-_all_lances_upgrade_trees_and_how_to_craft_them)).
- Materials are typed by **monster × body part × rank**. Rathalos gives Scale, Shell, Webbing, Marrow, Plate and Tail in Low Rank, and Scale+, Carapace, Wing, Medulla, Plate and Ruby in High Rank. Specific parts come only from **breaking** the head, back, wings or tail. Ruby is a 1 to 3% carve and 13% at best from a gold reward [F] ([Fextralife Rathalos](https://monsterhunterworld.wiki.fextralife.com/Rathalos)).
- One part feeds a whole family. Radobaan Carapace (rarity 6, sells for 1,350z) is used ×5 in seven "Datura" weapons and ×3 to ×6 in each Baan armour piece [F] ([Fextralife Radobaan Carapace](https://monsterhunterworld.wiki.fextralife.com/Radobaan+Carapace)).
- **Axes: weapon type, monster (= theme/element), part kind, rank, rarity.** The monster *is* the theme: Rathalos parts make fire weapons [M].

**Warframe.**
- A blueprint needs **component blueprints** plus resources. Rhino needs Neuroptics, Chassis and Systems; Chassis costs 1,000 Ferrite, 450 Circuits and 300 Rubedo. The component blueprints drop from the Jackal on Fossa, Venus at 22.56% (Systems) and 38.72% (the others) [F] ([wiki.warframe.com Rhino](https://wiki.warframe.com/w/Rhino)).
- Resources are tiered common, uncommon and rare. Rare ones like Orokin Cell, Argon Crystal and Neurodes drop 1 to 3 at a time and **come from specific planets**: Neurodes from Lua, Earth, Deimos and Eris; Orokin Cells from Deimos, Ceres and Saturn [F] ([wiki.warframe.com Resources](https://wiki.warframe.com/w/Resources)). Argon Crystal decays daily [M].
- Mods are gated by item class (rifle, pistol, melee, warframe) and polarity [M].
- **Axes: component kind, resource tier, origin (planet), item class.**

**Mount & Blade II: Bannerlord.**
- A weapon is assembled from **four part roles: blade, guard, grip, pommel**. Parts are unlocked designs, and part length tunes reach, speed and damage [F] (search summary of [Prima](https://primagames.com/gaming/mount-blade-ii-bannerlord-guide-crafting-and-increasing-the-smithing-skill), [gamewatcher](https://www.gamewatcher.com/mount-and-blade-2-bannerlord-smithing)).
- Parts have tiers and cost ingots of a tier: at least 2 for a blade and 1 each for the others. Example: a T3 blade from 2 steel and a T4 handle from 1 fine steel [F] (same).
- The ingot ladder runs crude iron, wrought iron, iron, steel, fine steel, thamaskene steel, made by smelting and refining with charcoal [M].
- Notables in towns post **smithing orders that name a weapon class and minimum stats** [M]. That is a commission asking for a type.
- **Axes: weapon class, part role, part tier, material tier.**

**Elden Ring.**
- Two upgrade *paths*: regular weapons use Smithing Stones up to +25, special (unique) weapons use Somber Smithing Stones up to +10 [F] ([Wccftech](https://wccftech.com/elden-ring-armament-reinforcement-and-ashes-of-war-explained/), [PC Gamer](https://www.pcgamer.com/where-to-get-smithing-stones-elden-ring)).
- **Affinities** (13) are a categorical axis with explicit trade-offs. Heavy, Keen and Quality move scaling to Str, Dex or both and *reduce* base attack and other scaling. Cold, Poison and Blood trade base scaling for higher upgrade multipliers. Elemental affinities cannot be buffed. Whetblades unlock affinity groups: Iron (Heavy/Keen/Quality), Glintstone (Magic/Cold), Red-Hot (Fire/Flame Art), Sanctified (Lightning/Sacred), Black (Poison/Blood/Occult) [F] ([Fextralife affinities](https://eldenring.wiki.fextralife.com/affinities)).
- **Axes: weapon class, upgrade path, affinity, level.**

**Tinkers' Construct (modded Minecraft).** This is the clearest "part role" design. A tool is made of parts in roles: head, handle, binding, and in newer versions bowstring, armor plating and maille. **The same material gives different stats depending on the role**: head stats are additive and primary, handle stats are multipliers, and a binding carries only the material's trait [F] ([SlimeKnights stat types](https://slimeknights.github.io/docs/json/stat-types)). A material can be used only in the roles it defines. Magmaskin works as binding, bowstring, maille and cuirass; Silky Cloth works only as armor maille [F] ([SlimeKnights material guide](https://slimeknights.github.io/docs/guides/material)). **Axes: part role, material, trait per material.**

**Dwarf Fortress.**
- Item type × material × quality × decoration. Quality grades are Standard, Well-crafted, Finely-crafted, Superior, Exceptional, Masterful and Artifact. Value multipliers are 1, 1.1, 1.2, 1.333, 1.5, 2 and 20, and the weapon to-hit and armour deflect modifiers run 1 to 2 for masterful and 3 for artifacts. Masterwork chance is capped at 1/3 [F] ([DF wiki Item quality](https://dwarffortresswiki.org/index.php/Item_quality)).
- Material is physical. Edged weapons want high shear yield and fracture plus max edge, so steel and adamantine; blunt weapons want density, so silver, platinum and lead hammers [M]. Adamantine is a superb edge and a terrible hammer because it is light [M]. The tag is "made of X", and X has a role-dependent goodness. Same idea as Tinkers', emerging from physics.

**Pathfinder 2e.**
- Base weapons carry **traits** (agile, finesse, reach, deadly, sweep…) [M].
- **Precious materials** are typed by what they can make: metal items take any precious material except duskwood, wooden items take only duskwood, and only duskwood makes tower shields [F] ([AoN rules 3161](https://2e.aonprd.com/Rules.aspx?ID=3161)). Cold iron hurts fey and silver hurts devils and werecreatures [M], which turns hunting goals into material goals.
- **Runes**: fundamental runes (potency, striking, resilient) plus property runes. The number of property runes allowed equals the potency value. Shields take only a reinforcing rune. Moving a rune to an incompatible item type ("melee to ranged") automatically fails critically. The item's level is the highest level among the base and its runes [F] (same page).
- **Axes: base, traits, material, fundamental tier, property runes, item level.**

**D&D 5e** [M]. Material is a tag with one clear rule each: adamantine armour turns critical hits into normal hits, mithral removes the stealth penalty and strength requirement, silvered weapons bypass some resistances. Few tags, each one memorable, each one a reason to want a specific thing.

**Terraria** [M except stations]. An ore tier ladder in which each world picks one of each ore pair (copper/tin, iron/lead, silver/tungsten, gold/platinum, then cobalt/palladium, mythril/orichalcum, adamantite/titanium in Hardmode). Higher-tier stations inherit lower recipes [F] ([terraria.wiki.gg Crafting stations](https://terraria.wiki.gg/wiki/Crafting_stations)). Kind = ore, tier = ladder position. That is the minimal two-axis scheme.

**Torchlight 2** [M]. Embers are socketables with a different effect by slot: in a weapon a fire ember adds fire damage, in armour it adds fire resistance. Same pattern as PoE essences and Diablo 2 gems and runes [M].

**Cassette Beasts / monster fusion** [M]. Fusing two forms takes body parts and types from each donor. The structure is "which donor gives which part", and variety comes from the combination space (100+ forms squared), not from more tags on each form.

**Anno 1800 and Songs of Syx** [M]. Goods are typed by *category in a chain*: raw → intermediate → finished. Anno's tiers of residents each demand a basket of finished goods (farmers: fish, work clothes, schnapps; later tiers: bread, soap, beer and so on). In Songs of Syx, races prefer food categories (grain, meat, fruit, vegetables, mushrooms), so a food's *category* decides who wants it. Here the type tag exists so that **demand can name a category**.

**Wartales** [F, thin]. Crafting is assigned per station and profession (forge for gear, workshop for camp gear, apothecary for alchemy). Recipes name typed resources, for example stocks cost 5 iron ore, 9 wood and 2 chains [F] ([itemlevel.net](https://itemlevel.net/wartales-how-to-craft-blacksmith-guide/), [gamepressure professions](https://www.gamepressure.com/S013-amp.asp?ID=21562)). Quality comes from a forging minigame (E-0088 covers the complaint).

### 1.2 How many axes is typical

| Game | Kind (class/base/part) | Material family | Element/theme | Tier/level | Rarity | Affix tags | Count |
|---|---|---|---|---|---|---|---|
| Path of Exile | class + base + attribute tag | – | influence, mod tags | ilvl, mod tier | 4 | yes | ~6 |
| Last Epoch | base, class-only bases | (shard = affix) | – | T1–T7(8), FP | 5 | yes | ~5 |
| Diablo 4 | slot, weapon type | – | – | item power, MW rank | 5 | categories | ~5 |
| Grim Dawn | slot | component | faction | level | 4 | – | ~5 |
| Monster Hunter | weapon type, part kind | monster | monster element | rank | 1–12 | – | ~5 |
| Warframe | component role | resource | planet origin | resource tier | – | mod class | ~4 |
| Bannerlord | class, part role | ingot | – | part and ingot tier | – | – | ~4 |
| Elden Ring | class, path | – | affinity | +level | – | – | ~4 |
| Tinkers' | part role | material | – | – | – | traits | ~3 |
| Dwarf Fortress | item type | material | – | – | quality 7 | – | ~3 |
| PF2e | base + traits | precious material | – | item level, potency | – | runes | ~5 |
| Terraria | item | ore | biome | ladder | – | modifier | ~3 |
| **airaider now** | **–** | **–** | **–** | **star, level** | **(star)** | **skill mods** | **2–3** |

**Pattern.** Ordinal axes (tier/level, rarity) are universal, and airaider already has both. **At least one categorical "kind" axis is also universal.** In loot-heavy ARPGs the kind is the base or slot. In crafting-heavy games it is the *part role* and/or the *material family*. The deep ones add a second categorical axis (theme, element, origin or affinity) that ties items to places, enemies or builds. Typical totals are 4 to 6 axes, of which 1 to 2 are categorical. airaider has zero.

---

## 2. What each tag enables

| Tag does… | How it works | Examples |
|---|---|---|
| **Gates the mod pool** | Mod tables key on base tags; a kind can only roll some affixes | PoE `int_armour` only rolls ES mods [F]; D4 tempering categories by slot [F]; Last Epoch affix by item type [F]; Warframe mods by class [M] |
| **Defines recipe slots** | Recipe asks for roles, not exact items | Bannerlord blade/guard/grip/pommel [F]; Tinkers' head/handle/binding [F]; Warframe Neuroptics/Chassis/Systems [F]; Grim Dawn slot-typed components [F] |
| **Lets an order or commission name it** | Demand speaks in kinds | Bannerlord notable orders (class + min stats) [M]; Anno tier baskets [M]; Songs of Syx race food preference [M] |
| **Routes to a division** | Kind → station/profession | Wartales station per profession [F]; MH weapon-type smiths [M]; airaider's five divisions |
| **Makes scarcity and hunting** | Kind comes from somewhere specific | MH part breaks and 1–3% Ruby [F]; Warframe resource by planet [F]; Grim Dawn components favoured by some monsters [F]; PoE ilvl-gated bases (Vaal Regalia from 68) [F] |
| **Creates trade-offs between kinds** | Kinds differ in kind, not just amount | Elden Ring affinities lower base attack for scaling [F]; DF steel edge vs silver hammer [M]; PoE str/dex/int bases [F]; Terraria ore pairs [M] |
| **Same input, different reading** | One material's effect depends on the slot it fills | PoE essence by class [F]; Tinkers' material by part role [F]; Torchlight embers [M] |
| **Gives AI and text a noun** | The name says what it is | "Rathalos Webbing", "Chilled Steel", "Vaal Regalia": the tag is readable as a word |

Two of these matter most for airaider.

**(a) Mod-pool gating turns a lottery into a hunt.** airaider's mods are drawn from about 26 skills (5 crafting, Doctor, 5 magic, 15 battle). A material with an average of 2.5 mods carries one specific skill roughly 2.5/26 ≈ 10% of the time, and nothing a player does changes that number. If a kind gates the pool to 6 to 8 skills, the odds for a skill inside the gate rise to roughly 30 to 40%, and the player knows *where* to look: "I want +Fire for Maren, so I want crystals, and crystals come from the ember wastes." The hunt gets a direction without any new act. This is the whole of PoE's base-tag mechanism scaled down to one tag.

**(b) Kind is what an order can ask for.** With today's structure an order can only say "★3 with +Swords". That is the same sentence for Smithing, Tailoring and Crafting, so the divisions collapse into one, which is B's warning from E-0087. With a kind, an order says "a blade piece", "a hide coat", "a bitter tonic", and each division has its own nouns.

---

## 3. Loot variety and chase goals, compared with star-level-mod items

**What the chase is in each game:**
- **PoE**: the right base (top-tier base, right attribute tag, e.g. Vaal Regalia for ES) × high enough ilvl (top tiers need ilvl 82+ [F, search summary]) × the right mods. Three different questions, each with its own source [M/F].
- **Monster Hunter**: "I need 2 Rathalos Rubies", which means a specific monster, part breaks and luck. The whole hunt follows from one material noun [F].
- **Warframe**: "I need Neurodes", so go to Lua or Deimos; "I need Systems", so kill the Jackal about 4 times [F].
- **Grim Dawn**: "Scaled Hide for my legs and shoulders" means farm the monsters that drop it [F, Steam thread via search].
- **D4 after Loot Reborn**: fewer affixes, but the right *slot* with the right greater affix, then temper and masterwork [F].

**What the chase is in airaider now:** higher star, higher level, the skills I want. That is one question asked of every item, with only the skill identity giving direction, and that identity is a uniform draw from all skills. Consequences:
- **Every drop competes with every other drop on one scale.** A ★3 Lv 20 material is simply better than a ★2 Lv 18 one unless the skills differ. There is no "this is a bad star but it is the *right kind*", which is the most common reason a low-rarity item is exciting in PoE (a white ilvl 86 base) or MH (a 1-star Rathalos Plate that completes a weapon).
- **Variety is only skill-pair combinations.** It is real (26 skills choose 1 to 4) but invisible at a glance. The player has to read the mods to know whether an item matters, which is exactly the "hard to evaluate" problem D4 removed.
- **No sink differentiation.** All materials go to one Smithy, so no material is "for" anything, and the five divisions have no input identity.
- **No geography.** Regions and quests cannot be "where X comes from", so the world map adds nothing to crafting.

**What one kind tag adds:** a second, independent axis of interest ("right kind?" next to "how good?"); low-star items worth keeping because they are the right kind for an order; regional drop tables that make destinations matter; and divisions with distinct inputs. A family axis (Scheme 2) adds the "same kind, different trade-off" choice of Elden Ring affinities and DF metals, but that is a second step.

---

## 4. Where the depth is, and is crafting really this shallow?

Four candidate places: **the act**, **the item structure**, **the economy loop**, **specialization chains**. For each deep game, where does the depth actually live? (●● major, ● present, – negligible.)

| Game | Act | Item structure | Economy loop | Specialization chain |
|---|---|---|---|---|
| Path of Exile | – (click orb; Harvest/fossil add choice of *which* orb) | ●● tags × weights × tiers × ilvl × influence | ●● player trade, currency as material | ● bases → crafts → meta-crafts |
| Last Epoch | ● (pick shard, spend FP, glyph) | ●● affix tiers, FP budget | ● | – |
| Diablo 4 | – (pick recipe, roll) | ●● slot-gated tempering, masterwork ranks | – | – |
| Monster Hunter | – (menu) | ●● part kinds × monster × rank | ● | ●● weapon trees |
| Warframe | – (timer) | ● component roles | ●● planets, platinum trade | ●● blueprint → component → resource |
| Bannerlord | ● (assemble parts) | ●● part roles × tiers | ● orders | ● ingot refining ladder |
| Tinkers' | ● (assemble) | ●● material × role | – | ●● modpack tech chains |
| Dwarf Fortress | – | ●● material physics × quality | ● | ●● ore → bar → item, many workshops |
| Anno / Songs of Syx | – | ● goods categories | ●● tier demand baskets | ●● chains |
| FFXIV, Potion Craft (E-0088) | ●● | ● | ● (FFXIV market board) | ● |

**Reading.** In 8 of these 10 games, the act is negligible or minor and the depth lives in item structure plus either the economy or a chain. Only the act-first games from E-0088 (FFXIV, Potion Craft, Atelier) put real depth in the act, and even those rely on typed inputs: Atelier's categories (e.g. "(Ore)", "(Fuel)"), Potion Craft's ingredient vectors and FFXIV's material grades [M].

**Diablo 4 is the controlled experiment.** The same game, the same team: they moved complexity *out* of drops and *into* crafting, and kept slot and type gates as the skeleton both systems hang on [F, mmos.com and Maxroll tempering]. Reducing affix count and keeping types made drops easier to evaluate; types stayed because the crafting runs on them.

**The honest answer to "is crafting really this shallow?":**
- **Yes, in most games the act of crafting is a button.** E-0088 already measured that (60 to 75% menu-and-press).
- **No, the games people call deep are not deep because of the act.** They are deep because inputs are non-fungible (kinds and families), sourced from specific places (geography, enemies, parts), and demanded by specific sinks (slots, orders, trees, populations). A button over a structured item space feels deep; a minigame over a fungible item space feels shallow.
- **airaider's crafting is currently shallow for that structural reason.** A well-designed act (D-0394) on top of fungible materials would be a good minigame with nothing to decide *before* it. The decisions that make PoE and MH crafting compelling happen before the bench: which kind to chase, where to go, which order to fill, which division gets the scarce hide.
- **The fix with the best depth for its cost is a kind tag plus kind-aware demand and drops,** not a richer act. The act (D-0394) and the tags are complementary; the acts as drafted cannot run without tags anyway.

---

## 5. What goes wrong with tags

| Failure | Example | Mitigation for airaider |
|---|---|---|
| **Tag soup / hidden machine tags** | PoE's real tags (`top_tier_base_item_type`, `str_dex_armour`, `atlas_base_type`) are invisible in game; players learn them from poedb [F tags; M invisibility] | Tags are player-facing words, few, and the tag *is* the noun in the name ("Notched blade") |
| **Spreadsheet solutions** | Craft of Exile simulates crafts, odds and chaos costs by base and ilvl [F] ([craftofexile.com](https://www.craftofexile.com/)) because weights are hidden and the pool is huge | Few kinds, small pools, visible odds (D-0394 order sheet already shows odds) |
| **Label disagrees with reality** | Last Epoch shard said "bows" but did not appear on a bow [F, forum via search] | One source of truth: the kind's skill list printed on the material |
| **Inventory clutter** | Grim Dawn: 80+ components, plus fragments [F]; Warframe dozens of resources [F]; MH 12 Rathalos materials alone across two ranks [F] | Kinds are coarse (≈12), not per monster; materials stack by kind only if identical; old-tier materials sell easily |
| **Grind for one noun** | MH Rathalos Ruby 1–3% carve [F]; Warframe Systems 22.56% [F] | One rare per order at most; a pity or trade-in route |
| **Parallel ladders that confuse** | Elden Ring regular vs somber stones; players misread which stone fits [F structure; M confusion] | One level ladder (airaider's level), never per-kind currencies |
| **Trade-off axes nobody understands** | Elden Ring's 13 affinities with soft-cap scaling text [F list] | If families exist, each states one plain sentence ("Steel: +Swords, +Spear more likely") |
| **New-player confusion** | PoE base choice is a wiki topic; new players cannot tell a good white base [M] | Show the kind's gate on hover/text; tutorial order asks for one kind |
| **Text UI crowding** | Each extra axis widens every list line; D4 cut affixes so items could be judged at a glance [F] | Max 4 fields per line: name (kind inside), star, level, mods; family folded into the name |
| **Divisions renamed, not different** | E-0087 B's warning | Kinds belong to divisions; overlaps are few and deliberate |

**How many tags a player can hold in their head.** Working memory holds about 4 chunks (Cowan 2001); Miller's "7±2" overstates it [M]. A tag vocabulary is not held in working memory all at once: concrete nouns (blade, hide, herb) are learned like words, with real-world knowledge doing the work. Abstract codes (`dex_int_armour`, "Occult affinity") must be learned as rules. Practical guidance from the games:
- **Per item, at a glance: 3 to 4 fields.** D4 cut drops to 2 to 3 affixes for this reason [F].
- **Kind vocabulary: 10 to 15 concrete nouns**, learned over the first hours. MH players carry 14 weapon types and a part vocabulary (scale, shell, plate, gem, tail, wing) because the nouns are concrete and every monster reuses them [M].
- **A second categorical axis: 3 to 6 values**, ideally readable as adjectives ("ember", "frost"), or 2 to 3 per kind folded into the name ("steel blade").
- **Avoid a third categorical axis** in a text-first game unless it replaces something.

---

## 6. Tag schemes for airaider

Common ground for all three schemes:
- **Star** stays first impression and quality (D-0304's floor and reveal ladder).
- **Level** stays the cap on mod stars (D-0299).
- **Skill mods** stay +0.6 skill levels per star.
- **The kind shows on the Unidentified ticket**, before Identify: "Unidentified ★★ blade: a notched sabre blade from the salt marsh". The kind is the one thing a stranger-object honestly shows. The star stays a floor; the kind never changes on reveal.
- The kind's **skill gate** filters the engine's deal (D-0304's picker deals from the pool "filtered by its rules"). The kind becomes one more filter; the picker is unchanged.
- In D-0304 terms, Kind is the material's binary trait (it already has the "Type, subtype" slot for relics).

### Scheme 1 (minimal): one Kind tag

About 12 kinds. Each has a **home division** and a **skill gate** of 6 to 9 skills; a few kinds overlap two divisions on purpose.

| Kind | Home division(s) | Skill gate (examples) | Comes from |
|---|---|---|---|
| ore | Smithing | Smithing, Swords, Axes, Shields, Heavy armour | mines, bandit stores |
| blade | Smithing | Swords, Daggers, Spear, Axes | battlefields, armouries |
| plate | Smithing | Shields, Heavy armour, Endurance | fortresses |
| cloth | Tailoring | Tailoring, magic schools, Stealth | towns, temples |
| hide | Tailoring, Crafting | Tailoring, Crafting, Archery, Survival, Light armour | beasts |
| wood | Crafting | Crafting, Archery, Spear, Staff | forests |
| bone/horn | Crafting, Alchemy | Crafting, Alchemy, Necromancy-type school | monsters, graves |
| meat | Cooking | Cooking, Endurance, Strength-type skills | beasts, farms |
| grain/root | Cooking | Cooking, Doctor, Leadership-type skills | farms, markets |
| herb | Alchemy, Cooking | Alchemy, Doctor, Cooking, Nature-type school | wilds |
| reagent | Alchemy | Alchemy, all five magic schools | ruins, sorcerers |
| crystal | Alchemy, Smithing | magic schools, Smithing | caves, relic sites |

(Skill names are placeholders; map them to airaider's real 15 battle and 5 magic skills.)

**Divisions.** Each bench accepts its kinds. The overlaps (hide, herb, bone, crystal) are where the player decides which division gets a scarce piece this week.

**Orders.** They name a kind and optionally a skill inside its gate.

**Squad.** One kit per merc as now. The kit's piece is made from one main material; its kind sets the kit's *style* and which skills it can carry. A blade-made kit is a "fighter's outfit" and can only carry blade skills, so the "weapon base vs armor base" question becomes "blade-, plate-, cloth- or hide-made kit". Cooking and Alchemy output consumables or goods, not kits.

**Cost:** one word per material, one filter in the deal, one column in drop tables.

Sample loot (text UI):
```
MATERIALS                                     8 / 30
  ★★★  Lv 14  Notched cavalry blade   blade   +Swords 1.8  +Spear 1.8
  ★     Lv 16  Salt-marsh boar hide    hide    +Survival 0.6
  ★★    Lv 12  Bundle of grave yarrow  herb    +Doctor 1.2  +Alchemy 1.2
  ★★★★  Lv 20  Cracked emberglass      crystal +Fire 2.4  +Smithing 2.4  +Ice 2.4
  ★★    Lv 15  Temple linen bolt       cloth   +Holy 1.2
  ★     Lv 10  Sack of rye             grain   +Cooking 0.6
  ★★★   Lv 18  Ironwood stave          wood    +Archery 1.8  +Crafting 1.8
  ★★    Lv 13  Bog-iron lump           ore     +Smithing 1.2  +Axes 1.2
```
Sample order:
```
ORDER · Smithing · Captain Vey, Saltgate watch         due week 41
  Wants   a blade piece, ★2 or better
  Bonus   +40 g if it carries +Spear
  Pays    150 g  (market 95 g)          filled 0 of 2
```

### Scheme 2 (medium): Kind + Family

Scheme 1 plus a **Family** of 2 or 3 per kind, folded into the name. A family is a **trade-off, not a tier**: it re-weights the kind's gate (Elden Ring affinities, DF steel vs silver) and maybe one property an act uses (Grain for wood in the rotation, Bitter/Hearty for food in the pot, a push direction for reagents on the map). Level stays the only ladder.

| Kind | Families (each one sentence) |
|---|---|
| ore / blade / plate | **iron**: balanced; **steel**: edge skills (Swords, Daggers) likelier; **bronze**: shield and armour skills likelier |
| wood | **ash**: Spear/Staff likelier, straight grain (easy rotation); **yew**: Archery likelier, twisted grain (hard rotation, better top quality) |
| cloth | **linen**: Tailoring, Doctor; **silk**: magic schools likelier |
| hide | **boar**: Endurance; **wolf**: Stealth, Archery |
| herb | **bitter**: Doctor/Alchemy, pot tag Bitter; **sweet**: Cooking, pot tag Fresh |
| reagent / crystal | one family per magic school: **ember, frost, grave, storm, holy** (this doubles as the theme axis; it ties to regions) |

**Divisions.** Families give each division's act a material property: the rotation reads wood families, the pot reads herb and meat families as flavour tags, the map reads reagent families as directions. This is the scheme that satisfies D-0394's acts most directly.

**Orders** can say "steel blade" or "frost reagent", or just the kind.

**Squad.** Same as Scheme 1; the family adds flavour to the kit name and weights its mods.

**Cost:** about 25 to 30 family names. That is the edge of comfortable, and it works only because each name is a concrete adjective.

Sample loot:
```
MATERIALS                                          9 / 30
  ★★★  Lv 14  Steel cavalry blade      blade · steel    +Swords 1.8  +Daggers 1.8
  ★★    Lv 15  Bronze buckler boss      plate · bronze   +Shields 1.2
  ★     Lv 16  Wolf pelt                hide  · wolf     +Stealth 0.6
  ★★    Lv 12  Grave yarrow             herb  · bitter   +Doctor 1.2  +Alchemy 1.2
  ★★★★  Lv 20  Emberglass shard         crystal · ember  +Fire 2.4  +Smithing 2.4
  ★★★   Lv 18  Yew stave                wood  · yew      +Archery 1.8  +Crafting 1.8
  ★★    Lv 15  Temple silk              cloth · silk     +Holy 1.2  +Tailoring 1.2
  ★     Lv 10  Sweet barley             grain · sweet    +Cooking 0.6
  ★★★   Lv 19  Frost salts              reagent · frost  +Ice 1.8  +Alchemy 1.8
```
Sample order:
```
ORDER · Alchemy · The Drowned Chapel                   due week 44
  Wants   a frost tonic: brewed from a frost reagent, ★3 or better
  Must    carry +Ice
  Pays    310 g  (market 180 g)         filled 0 of 1
```

### Scheme 3 (role-based): Base and Trim, the literal "type: weapon base"

Each kind is either a **base** or a **trim**. A forged piece is **1 base + up to N trims**, where N is the crafter's capacity (the D-0394 fusion bench's cap, set by skill).
- **The base decides what the piece is**: weapon base (blade, haft, stave, focus) or armour base (plate, mail, cloth, hide). It also decides the gate, which order the piece fills and its sale category.
- **Trims (reagent, crystal, thread, oil, bone charm) carry mods into either kind of base.** Like PoE essences and Tinkers' roles, a trim's mod can read differently on a weapon base than on an armour base: on a weapon, Fire is +Fire; on armour, it could be fire ward (only if the designer wants that, since airaider mods are skill levels).

**Squad.** This forces one of two choices, and it is a **core design decision**:
- **3a:** keep one kit (D-0304). The kit has one base, so "weapon kit" and "armour kit" are kit styles, a role choice per merc (a front-liner wears a plate kit, an archer a stave kit).
- **3b:** split the kit into **arms + garb** (two pieces per merc, locker of 4 pieces each). This doubles gear decisions and orders, and costs a text-UI line per merc.

**Divisions.** Smithing makes weapon and plate bases; Tailoring makes cloth and hide bases; Crafting makes stave, haft and bone trims; Alchemy makes reagent and oil trims; Cooking stays outside gear (food orders, morale, the squad's weekly meals). Trims make divisions **trade intermediates** with each other, the Warframe/DF chain: Alchemy's oils go into Smithing's blades, Crafting's bone charms into Tailoring's coats.

**Cost:** the biggest, but it is the only scheme where divisions feed each other, which is where Warframe, DF and Anno get their chain depth.

Sample loot:
```
MATERIALS                                             8 / 30
  BASES
  ★★★  Lv 14  Cavalry blade         weapon base · blade   +Swords 1.8
  ★★    Lv 15  Brigandine plates     armour base · plate   +Shields 1.2  +Endurance 1.2
  ★     Lv 16  Wolf pelt             armour base · hide    +Stealth 0.6
  ★★★   Lv 18  Yew stave             weapon base · stave   +Archery 1.8
  TRIMS
  ★★★★  Lv 20  Emberglass shard      trim · crystal        +Fire 2.4  +Smithing 2.4
  ★★    Lv 12  Grave yarrow oil      trim · oil            +Doctor 1.2
  ★★    Lv 13  Horn toggles          trim · bone           +Leadership 1.2
  ★     Lv 11  Silk thread           trim · thread         +Holy 0.6
```
Sample order:
```
ORDER · Smithing · Lady Orsa's household guard         due week 47
  Wants   a weapon on a blade base, ★3 or better, level 15+
  Trim    any fire trim (carries +Fire)
  Pays    420 g  (market 260 g)         filled 0 of 1
```

### Comparison and recommendation

| | Scheme 1 Kind | Scheme 2 Kind + Family | Scheme 3 Base + Trim |
|---|---|---|---|
| New words to learn | ~12 | ~12 + ~25 | ~12 + role pair |
| Fields per list line | 4 | 4 (family folded into name) | 4 + group heading |
| Gates mod pool | yes | yes, weighted | yes, by base |
| Divisions distinct | yes | yes, plus act properties | yes, plus cross-division trade |
| Orders can name | kind | kind, family | base, trim |
| Hunting by region | kinds | kinds, families (themes) | bases, trims |
| Supports D-0394 acts | partly (needs per-act properties) | fully | fusion bench fully; others partly |
| Touches D-0304 rulings | adds a trait to materials | same | kit structure (3a/3b) |

**Recommendation:**
- **Adopt Scheme 1 now.** One concrete noun per material, a home division, a skill gate and regional drop tables. It answers the designer's question ("yes, a type tag") at the lowest cost, and it creates hunting goals, distinct divisions and orders that name things.
- **Hold Scheme 2's families in reserve,** to be added for the acts that need a property (wood grain, food flavour, reagent direction) once the acts are chosen. They can be per-division instead of global.
- **Put Scheme 3 to the designer as the one core question:** "Do you want weapon base vs armour base as separate pieces?" If yes, 3a keeps one kit per merc; 3b is a bigger game.

**What not to do:**
- No per-monster materials (MH-style "Rathalos Webbing"). In a 240-week game that becomes clutter. Monster and region identity goes in the *name and text* (the AI's job), never in a new tag.
- No second ladder: level is the only ladder, and a family must never be "better iron".
- No hidden tags. Every gate is printed as the list of skills the kind can carry.
