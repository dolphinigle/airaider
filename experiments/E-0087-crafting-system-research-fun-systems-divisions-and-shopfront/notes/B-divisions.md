# B: How crafting divisions are made to feel different, and a scheme for airaider

Research notes for E-0087, question B. **Draft to critique, not a decision.** Facts from fetched pages carry their URL. Facts I state from memory, not from a page fetched in this session, are marked **[memory]**. Stardew, Valheim, Zelda and Dwarf Fortress wikis blocked fetching, so those entries lean on search snippets ("via search") or memory.

## 0. A frame: the seven axes a crafting system can vary on

Grow, Dickinson, Pagnutti, Wardrip-Fruin and Mateas ("Crafting in Games", DHQ 11.4, 2017, 64 systems across 47 games: https://dhq-static.digitalhumanities.org/pdf/000339.pdf) split crafting into seven dimensions: **recipe definition** (how well-defined the steps are), **fidelity of action** (how detailed the performed act is), **completion constraints** (resources), **variable outcome** (how much the same inputs can vary), **system recognition of outcome** (how far other game systems take account of what was made), **player expressiveness**, and **progression**. This gives us a test for "renamed": **two divisions are the same thing if they sit at the same point on every axis and only the nouns differ.** In a text UI we must give up *fidelity of action* (no minigames), the axis many games spend on profession identity; the cheap axes left are *variable outcome*, *system recognition* (what consumes the output), *completion constraints* (the material) and *recipe definition* (known vs discovered).

## 1. Professions by game: the central verb and what the output is for

| Game | Profession | Central verb | Output used for | Fun / tedium evidence |
|---|---|---|---|---|
| **Kingdom Come: Deliverance** (1 and 2) | Alchemy | **Follow a written procedure by hand**: pour base, add herbs, grind, boil by sand-glass, distil; deviation lowers yield or fails (https://kingdomcomedeliverance.wiki.gg/wiki/Alchemy) | Potions: healing, buffs, Savior Schnapps (save), poisons | Fun: the ritual feels real. Tedium: "brewing one potion can take you a few minutes", one player found it "too tedious to do it all again" (search results incl. https://steamcommunity.com/app/379430/discussions/0/2860219962084281935); PC Gamer called KCD2's system "terribly explained" (https://pcgamer.com/games/rpg/after-75-hours-i-finally-cracked-what-i-was-doing-wrong-in-kingdom-come-deliverance-2s-terribly-explained-alchemy-system). KCD1 answers the tedium with perks: one free mistake, then Routine I lets you auto-brew a known potion and Routine II gives 3 for 1 (wiki.gg above). |
| Kingdom Come: Deliverance 2 | Blacksmithing | **Heat, then strike the right spots before it cools**; quality tiers I–IV, IV only through a Craftsmanship perk (https://www.destructoid.com/kingdom-come-deliverance-2-blacksmithing-guide-and-tips/) | Weapons, horseshoes, quest items; Craftsmanship also covers sharpening and repair | Players complain the quality caps feel arbitrary (quest swords capped at III) and one called it "about as basic as you get" (Steam threads in search, e.g. https://steamcommunity.com/app/1771300/discussions/0/601895662819229871). KCD1 had only sharpening and repair **[memory]**. |
| **Potion Craft** | Alchemy | **Navigate a hidden map**: each ingredient is a path that moves the potion marker; grinding lengthens the path; stir and ladle steer; reach an effect node; the path becomes your saved recipe (search summary of reviews and guides, e.g. https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/PotionCraft) | Sell potions to customers who describe a need | Steam summary: liked for "enjoyable potion brewing mechanics" (95 mentions), relaxing, creative; disliked for "repetitive gameplay in late stages" (78), "excessive grinding" (https://vaporlens.app/app/1210320/potion_craft_alchemist_simulator). A reviewer notes late potions needing 22 prerequisite potions and salts that "felt like busywork after the first time" (TrueAchievements reviews in search). **The fun is discovery; tedium starts when a known recipe must be re-made.** |
| Skyrim | Smithing | **Climb a deterministic ladder**: perks unlock material tiers; grindstone/workbench improve an existing item Fine → Legendary by a fixed formula, no randomness (https://en.uesp.net/wiki/Skyrim:Smithing) | Permanent weapon/armour stats | Reliable power; famously "solved" and exploited **[memory]**. |
| Skyrim | Alchemy | **Discover and combine**: each ingredient has 4 hidden effects; eat to reveal the first; 2–3 ingredients sharing an effect make a potion (shared harmful effect makes a poison); unwanted shared effects ride along until the Purity perk (https://en.uesp.net/wiki/Skyrim:Alchemy) | Consumable buffs, poisons, sale value | Discovery is the hook; shown failed combos are greyed out. |
| Skyrim | Enchanting | **Learn by destroying, then modify an existing item**: disenchant teaches an effect; enchanting needs item + learned effect + soul gem whose size sets magnitude; one effect per item (two at 100); weapons trade charges against magnitude (https://en.uesp.net/wiki/Skyrim:Enchanting) | Permanent effect on gear; weapon charges are a consumable | The three skills feed each other in a loop (Fortify Alchemy gear → Fortify Enchanting potions). |
| FFXIV | 8 crafters (Carpenter, Blacksmith, Armorer, Goldsmith, Leatherworker, Weaver, Alchemist, Culinarian) | **One shared synthesis puzzle** for all eight: fill Progress (Craftsmanship) before Durability runs out, push Quality (Control) with CP, react to Good/Excellent/Poor conditions (https://ffxiv.consolegameswiki.com/wiki/Crafting) | Different item families (weapons, armour, accessories, consumables, EXP-buff meals); crafters feed each other intermediates | The puzzle is praised: "little as satisfying as finally puzzling out the perfect ability rotation" (https://www.engadget.com/2013-09-27-second-wind-final-fantasy-xiv-a-realm-reborn-part-two.html). **Mechanically the eight are one profession with eight recipe lists**; players level them as a block **[memory]**. |
| FFXIV | Materia melding | **Modify**: socket stat materia into an existing piece (same page) | Customise gear stats | Another player can meld for you for a fee: a service market (same page). |
| WoW Dragonflight | All professions | **Reach a quality tier by stacking skill sources**: recipe difficulty vs skill from specialization points, reagent quality, finishing reagents, profession gear; Inspiration only ever helps; "you will never need to rely on luck"; crafting orders let customers supply reagents and pick optional stat reagents (https://worldofwarcraft.blizzard.com/en-us/news/23827585/dragonflight-preview-an-eye-on-professions) | Gear at raid item levels, consumables with quality, profession tools | Players: "every recipe is for a generic item", "no incentive for crafting professions to be truly unique in their offerings", "17 different hurdles", non-resettable specialization (https://us.forums.blizzard.com/en/wow/t/feedback-dragonflight-profession-system-redesign-failure/1549387). Differentiation went to **who** (your specialization) not **what** (the profession's verb). |
| Stardew Valley | Artisan machines (keg, preserves jar, cheese press, loom) | **Load and wait**: put a raw good in a machine, collect a higher-value good days later; profit per day = (product − input) / time (wiki formula via search: https://stardewvalleywiki.com/User:Pangaea/Artisan_Jars_vs_Kegs) | Sale value; the keg has a higher multiplier, the jar is faster | Casks age wine/cheese for quality over weeks **[memory]**. **A time verb, not a skill verb.** |
| Valheim | Cooking | **Pick a 3-food loadout**: three different foods at once, no duplicates; food sets max HP, stamina and Eitr; no hunger (https://eip.gg/valheim/guides/how-food-health-and-stamina-work-valheim/ via search) | Pre-fight build: tank picks HP, dodger picks stamina, mage needs Eitr food | Food is the character build, which is why players care about cooking. |
| RimWorld | Smithing / Tailoring / Art / Cooking / Drugs | **One quality roll for all crafted goods**: one roll at completion, skill shifts the distribution, Inspired Creativity +2 levels, production specialist +1, Legendary only via those (https://rimworldwiki.com/wiki/Quality) | Each output goes to a different system: weapons → damage/accuracy; apparel → protection/insulation; art → room beauty (×8 at Legendary) and a generated tale of colony events (https://rimworldwiki.com/wiki/Art); meals → mood, food-poisoning risk below Cooking 4, fine meals need meat **and** vegetables (https://rimworldwiki.com/wiki/Meals); drugs → mood/capability vs addiction, tolerance, overdose, set by a drug policy (https://rimworldwiki.com/wiki/Drugs) | **The key case for us**: one shared roll engine, yet divisions feel distinct because each output is consumed by a different system with its own trade-off. |
| Wartales | Blacksmith, Cook, Alchemist, Tinkerer, Scholar … | Per-companion profession, one active at a time; Blacksmith has a click minigame where a perfect run gives better quality; Cook turns ingredients into more nutritious meals that cut troop hunger; Alchemist makes medicine and battle consumables (https://www.gamepressure.com/S013-amp.asp?ID=21562) | Gear, camp food (upkeep), battle items | Close to our shape: a mercenary band whose members hold professions. |
| Songs of Syx / Anno 1800 | Production buildings | **Chain and supply**: goods feed population needs by tier (Anno basic needs grow population, luxury needs raise happiness and taxes) (https://www.pcgamer.com/anno-1800-tips-guide/ via search); Songs of Syx clothing raises happiness; tools speed workers (https://songsofsyx.com/wiki/index.php/Leather_tailor) | Need satisfaction, upkeep | No crafting verb at all: the "division" is just a node in a chain. This is our current workshop layer. |
| Breath of the Wild | Cooking | Throw up to 5 ingredients in a pot; one effect type per dish, mixed effect types cancel; more of an effect's ingredient adds duration/strength **[memory; wiki 402]** | Temporary buffs (cold resist, attack, stealth) and healing | Cheap discovery: the combination rules are few and readable. |

## 2. Patterns: what makes divisions distinct, and what makes them samey

**P1. Same verb with different nouns reads as one profession.** FFXIV's eight crafters share one synthesis puzzle; the profession is the recipe list. EQ2 added a durability minigame but "the same principle applied, it was the same across all tradeskills" (https://seforums.pantheonmmo.com/content/forums/topic/10593/crafter-s-roundtable-profession-differences). The same thread's opposing view: "Stuff goes into box and we click a button", recipes being the only difference. Black Desert's cooking and alchemy share one delivery-box and mastery shape (https://www.blackdesertfoundry.com/imperial-crafting-delivery-guide/). In our game a division that adds only nouns adds only list length.

**P2. In a turn-based game, distinctness comes mostly from what consumes the output, not from the crafting act.** RimWorld is the proof: one quality roll for every bench, yet smithing, tailoring, art, cooking and drugs feel different because weapons go to combat, apparel to protection and insulation, sculptures to room beauty, meals to mood and food-poisoning risk, drugs to a mood-vs-addiction policy. Grow et al. call this *system recognition of outcome*. WoW is the failure case: "we still don't quite know ... what niche professions are supposed to fill" (https://www.engadget.com/2014-03-08-the-puzzling-problem-of-professions-in-endgame.html). **For us the engine can share one roll function across all divisions, as long as each division's output lands in a different system with its own trade-off.**

**P3. Different relations to time.** Permanent (smithing: gear bound to a merc), consumed per use (cooking, alchemy, OSRS doses, Skyrim weapon charges), persistent environment (RimWorld art and furniture), and process over time (Stardew keg/cask: load now, collect later, value grows with waiting). A weekly game suits the last one well.

**P4. Different kinds of uncertainty.** Deterministic ladder (Skyrim smithing; Dragonflight's "you will never need to rely on luck"); one random roll shifted by skill (RimWorld, Kenshi, our current forge); discovery (Skyrim alchemy's hidden effects, Potion Craft's hidden map, BotW); risk with a downside (RimWorld drugs' addiction, Skyrim alchemy's unwanted effects). Two divisions with the same uncertainty and the same consumer are a reskin; a different uncertainty type per division is the cheapest strong differentiator.

**P5. Create vs modify.** Skyrim enchanting and smithing improvement, FFXIV materia, Dragonflight recrafting and optional reagents all *modify an existing item*. A modify verb is distinct by construction: its input is something you already own and care about, with a natural trade-off (one slot; magnitude vs charges).

**P6. Consumables need a loadout limit to matter.** Valheim's three different foods, Stardew's one food and one drink buff **[memory]**, RimWorld's drug policy, OSRS's 3-dose potions whose boosts fade (https://oldschool.runescape.wiki/w/Herblore). Without a limit, buffs become "always eat everything", a chore.

**P7. Combination rules create cooking's fun.** RimWorld fine meals need meat and vegetables; BotW mixes cancel; Valheim forbids duplicates; Dwarf Fortress values multi-ingredient meals and dwarf preferences **[memory]**. The rules are few and readable enough to plan without a wiki.

**P8. Discovery wears off; plan for the known-recipe phase.** Potion Craft's top complaint is late-game repetition (78 mentions) and busywork salts; KCD alchemy is loved the first time and "too tedious to do again". Both games add auto-brew for known recipes (KCD Routine perks; Potion Craft saved recipes **[memory]**). The lesson for us: **discovery is a one-time pleasure per recipe; after that, re-making must be one click, and new decisions must come from new inputs or new demands, not from re-doing the procedure.**

**P9. Who crafts must visibly matter.** RimWorld (skill shifts the roll, inspiration, specialist role), Kenshi (armour grade set by smith skill, Prototype at 0 to Specialist at 80; https://www.kenshi.wiki/w/Armour_Smith via search), Albion (per-item-line specialization raises quality odds; https://guildorder.com/th/games/albion/wiki/crafting-and-gathering), Wartales (each companion's own profession), Dragonflight (specialization as "the main way you differentiate yourself"). When the worker matters, crafting feeds recruiting: "I need a 4★ Tailor" becomes a reason to hunt recruits.

**P10. Failure modes.** Generic outputs; fast obsolescence; too many hurdles; irreversible specialization; outputs with no consumer; prerequisite-filler chains (Potion Craft's 22-potion chains).

## 3. Recommended division scheme for airaider (draft)

**What we have.** Workshops (Carpenter, Tailor, Smith, Alchemist, Cook, five essence makers) turn recipes into plain goods for the six needs and for builds. The Smithy forges an identified *material* (star, level, 1–4 skill mods) into a *kit* with one random roll (as is / +1 mod / one mod ±½★), bound to one merc; a merc wears **one kit, no slots**, with a locker of 4 (docs/design/mercs.md, docs/design/quests.md). Forging uses no worker today. Combat has tokens (Strength, Block+) and answer shapes (Area, Random, Fast, Slow, Sure hit, Wound) (docs/design/combat.md).

**The rule I propose for every division** (from P2, P4, P9): it must have (a) its own material, (b) its own uncertainty type or verb, (c) its own consumer system, and (d) a worker whose skill, stars and traits change the result. One shared "skill shifts the roll" function can sit underneath, as in RimWorld. Every division is one weekly text decision: pick inputs and a worker, see a preview with odds, confirm; the result lands in the week report.

### D1. Smithing: forge (create permanent gear)

- **Material:** the existing materials (star, level, skill mods) from quest drops.
- **Verb:** create, with one random roll (as now). Change: **the Smith matters.** The assigned Smith's Smithing level and stars shift the roll's odds (fewer −½★, more +mod), like RimWorld's skill-shifted distribution; a trait such as a "steady hand" removes the −½★ outcome.
- **Output:** the kit, permanent and merc-bound.
- **Who / squad:** a high-star Smith becomes a recruit worth hunting; the kit shapes one merc.
- **Text UI:** "Forge Ironbark Mail (3★ L12: +1.2 Doctor, +0.8 Shield) for Tamsin, smith Oskar (Smithing 9, 3★). As is 62%, +1 mod 26%, +½★ 9%, −½★ 3%. Cost 140g."

### D2. Tailoring: alter (modify an existing kit, with a trade-off)

- **Material:** *trims* (cloth, hide, silk): small pieces carrying one skill mod at a star, from drops, the Market and the Tailor workshop's goods.
- **Verb:** modify, as Skyrim enchanting and FFXIV materia do. Sew a trim onto a merc's worn kit: it either **adds** its mod into a free seam or **replaces** a chosen mod. A kit has a few seams (by kit star). The risk is on the existing piece: a botched stitch can shave ½★ off another mod. The tailor's level and stars set the botch odds and how many seams they can open.
- **Output and consumer:** the same kit as D1, re-tuned toward a role. A forged "+Doctor, +Shield" kit can be turned toward the merc who heals without re-forging.
- **Who / squad / base:** the Tailor's stars decide how far you can push a kit; base Clothing goods stay as they are.
- **Reskin warning:** **if Tailoring forges a second piece of gear, it is Smithing renamed** (and it breaks "one kit, no slots"). It stays separate only while its verb is *modify what exists*.

### D3. Cooking: provision (combine for a squad-wide quest buff, plus the Food need)

- **Material:** *provisions*: ingredients with one or two tags (hearty, spiced, preserved, sweet, fresh). Mostly existing farm and hunter goods; rare ones from quests.
- **Verb:** combine to a readable rule, for a squad. Before a quest the Cook packs a ration: pick up to 3 ingredients (Valheim: no duplicates); the tag mix decides the buff (BotW-style: two tags of one kind stack, opposed tags cancel). E.g. hearty+hearty = +HP each fight; spiced = a Strength token in fight 1; preserved = lasts the whole quest. **Freshness:** a ration is packed for this week's quest and is gone after it (P3, P6), so the choice recurs and nothing piles up.
- **Who matters:** the Cook's level sets the tag slots (2 at low skill, 3 later) and the chance of a "spoiled" ration (RimWorld's food poisoning below Cooking 4). A cook's trait can favor a tag.
- **Output / squad / base:** squad-wide combat buff plus the existing Food need goods.
- **Text UI:** "Ration for the Moor Barrow (4 mercs): Smoked Boar (hearty, preserved) + Barley (hearty) + Pepper (spiced). Gives +12% HP in every fight and a Strength token in fight 1. Spoil risk 4% (cook Hild, Cooking 6)."

### D4. Alchemy: brew (discover, then dose one merc, with a side effect)

- **Material:** *reagents* with hidden properties (Skyrim: several hidden effects each). The engine owns the table; the LLM only names them.
- **Verb:** discovery plus risk. Combine 2 reagents; each shared property becomes the tonic's effect, and a reagent's other properties may ride along as a side effect (Skyrim's unwanted effects; RimWorld drugs' trade-off). An unknown pair costs its reagents and shows its result; a found tonic enters a recipe book and re-brews in one click (P8). After discovery the weekly decision is *who gets which dose for this quest*.
- **Who matters:** the Alchemist's INT and stars reveal a reagent property on inspection (Skyrim's Experimenter) and lower side-effect odds (Skyrim's Purity); a careless trait raises them.
- **Output / squad:** a dose for **one** merc for one quest: strong and targeted ("+1.5 Fire for this quest; side effect −2 CHA for two weeks") or a cure (treat an injury trait early, overlapping the Infirmary). Side effects reuse trait/attribute shapes; a "dependence" trait for overuse is the RimWorld addiction lever. Medicine need goods stay with the Alchemy Lab.
- **Reskin warning:** **Cooking and Alchemy are the most likely pair to collapse into one** ("pick ingredients, get a temporary buff"). Keep their axes apart: Cooking = whole squad, known rules, safe, weekly fresh; Alchemy = one merc, discovered, risky, stronger. If either loses its distinguishing axis, merge them.

### D5. Carpentry (Crafting skill): furnish (quality fixtures for the base)

- **Material:** *timber stock* graded by star (seasoned oak, ironwood), plus the existing planks.
- **Verb:** create with one quality roll, but the output is **fixed in the base**, not worn: a fitted bed, a long table, a training dummy, a carved idol (RimWorld: quality multiplies comfort, recreation and beauty).
- **Who matters:** the Carpenter's Crafting level, stars and traits set the quality distribution; a masterwork fixture gets an LLM-written name and a short tale drawn from the company's history (RimWorld's art tales), a flavor job that suits our cheap LLM.
- **Output:** need points and building effectiveness: a masterwork bathtub adds Hygiene points, a carved games table Entertainment, a training dummy trainer WP, an idol Prestige.
- **Flag:** **D5 does not feed squad building directly.** It feeds the RimWorld-style base, and the squad only indirectly through Morale (which caps levels) and training. Keep it if base quality is wanted as a division; it is the cheapest to add, reusing the forge roll.

### D6 (optional). Essences: imbue (charged enchantments from the magic workshops)

- **Material:** the five essences the magic workshops already make (frost, holy, dark, fire, lightning).
- **Verb:** modify with a consumable charge (Skyrim weapon charges and soul gems as fuel). Imbue a merc's kit with a school's charge for N fights: it adds one of our answer shapes or tokens (frost = Slow, lightning = Fast, fire = Area, holy = Block+, dark = Wound) and burns essence each quest, so essence goods get a steady consumer.
- **Who matters:** the imbuer must hold that school's battle skill (as the magic workshops' Jobs already require), so a mage at home is a crafter; their level sets charges.
- **Output / squad:** combat, per merc.
- **Reskin warning:** **D6 overlaps D2** (both modify the kit). They stay distinct only if D2 changes *skill mods permanently* and D6 adds *combat answer shapes for a limited number of fights*. If that line blurs, fold D6 into D2 as a trim type.

### Summary of the scheme

| Division | Material | Verb (uncertainty) | Output → consumer | Who matters | Squad / base |
|---|---|---|---|---|---|
| Smithing | materials (star, level, mods) | create, one roll | kit, permanent | Smith's skill shifts roll | squad |
| Tailoring | trims (one mod) | modify existing kit, botch risk | re-tuned kit | Tailor's seams and botch odds | squad (+ Clothing need) |
| Cooking | provisions (tags) | combine by readable rule, fresh weekly | squad quest buff | Cook's tag slots, spoil risk | squad + Food need |
| Alchemy | reagents (hidden properties) | discover, then dose; side effects | one-merc dose or cure | Alchemist reveals and purifies | squad (+ Medicine need) |
| Carpentry | timber stock (star) | create, one roll, fixed in base | fixtures: needs, WP, Prestige | Carpenter's quality roll | base only (flagged) |
| Essences (opt.) | five essences | modify with charges | combat shapes for N fights | mage at home | squad (overlaps Tailoring) |

**Why this set is not one system renamed:** it uses four different consumers (kit, squad ration, single-merc dose, base fixture), four uncertainty types (skill-shifted roll, botch risk on an owned item, known-rule combination, discovery with side effects), and both create and modify verbs. Each division's worker matters through a different number (roll shift, seams/botch, tag slots/spoil, reveal/purity, quality), so each division gives the player a reason to look for a different kind of recruit.

**Open points for the designer** (core design only):
1. Is modifying a forged kit (Tailoring) acceptable, given forged gear is currently one-roll-and-done?
2. Should there be pre-quest consumables at all (Cooking rations, Alchemy doses)? They add the strongest "who do I send and how do I prepare them" moment, at the cost of one more weekly step.
3. Is a base-only division (Carpentry fixtures) wanted, or should every division touch the squad?
4. Five divisions, or four (dropping Essences or Carpentry)?

**Time-verb note (Stardew casks):** a "matures over weeks" verb fits our weekly loop perfectly (a cask of mead gains a star every few weeks, then the Tavern serves it for more Drink points). No worker skill matters in it, so it is better as a property of Drink goods than a division.
