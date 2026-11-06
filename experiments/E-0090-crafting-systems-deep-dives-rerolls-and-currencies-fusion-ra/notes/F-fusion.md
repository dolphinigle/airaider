# F: Fusion and combination systems

Agent F, E-0090. Research notes for the designer's line: "FUSION might be good to look into as well, in both Path of Exile (Recombinator) and Persona."

**How to read this.** I fetched sources where the shared budget allowed. Several primary wikis (poewiki.net behind Anubis bot protection, megatenwiki.com 403, Fandom 402) blocked fetching. Where I fell back on memory I mark it **(memory)**. Numbers without that mark come from the cited page.

---

## 1. Path of Exile: Recombinators

### 1.1 Three eras

1. **Sentinel league (3.18, May 2022).** Recombinators were one-use currency items found in the league: Armour, Weapon and Jewellery Recombinators (memory for the drop source; the item names are on [poewiki: Armour Recombinator](https://www.poewiki.net/wiki/Armour_Recombinator)). One item combined two items of the same class. A small chance added a **recombinator-only modifier**, which was the chase. The wiki estimates that chance at about 2%, marked "confirmation needed" ([poewiki: List of recombinator-only modifiers](https://www.poewiki.net/wiki/List_of_recombinator-only_modifiers), via search summary). Examples: Cold damage per Dexterity on Evasion boots, Fire per Strength on Armour boots, Lightning per Intelligence on Energy Shield boots, and the Enhance, Empower and Enlighten support levels on gloves of matching defence type ([itemlevel.net guide, June 2022](https://itemlevel.net/?p=17535)). Recombinators did not stay in the core game after the league (memory).
2. **Settlers of Kalguur (3.25, mid-2024).** Recombination came back as a **bench in Kingsmarch**, the league town. In GGG's words it was "a community-favourite recombination system", but "not entirely the same as it used to be in the Sentinel league" ([poedb: Settlers league](https://poedb.tw/us/Settlers_league)). Each use costs **Gold plus Thaumaturgic Dust**. Dust comes from disenchanting unwanted items, and **both costs scale with the item levels** of the inputs ([poe-vault Settlers crafting guide](https://www.poe-vault.com/guides/settlers-of-kalguur-league-mechanic-guide-crafting-and-services)). A Kingsmarch reference table lists the unlock as 900 Gold, 60 Bismuth Ore, 35 Corn and 15 Pumpkin (poedb Kingsmarch, seen only in a search summary). The wiki says recombinator-exclusive mutations can no longer be obtained in this version.
3. **Settlers in core, Mercenaries patch notes (3.26 era).** "Isla has continued to make modifications on the Recombinator. You are able to decide which modifiers on the two items you input into the Recombinator", and the success chance is shown before you commit. "This new method of Recombinating can result in the items being destroyed." The old random method stays: "Isla's previous method of Recombinating is still available if you'd prefer to leave it up to fate" ([poedb: Settlers league](https://poedb.tw/us/Settlers_league)). Guides call the two modes Predictable and Unpredictable. Unpredictable "always has a 100% chance to succeed" but you cannot pick the mods. In Predictable, "as you select more mods, the chance of success decreases", and a failure destroys both inputs (search summary of community guides). **Path of Exile 2** also has a recombinator as of patch 0.4. A community calculator models it as a 50/50 base flip plus a hypergeometric draw from pooled prefixes and suffixes ([gamecalcs PoE2 recombinator](https://gamecalcs.pages.dev/poe2/recombinator)).

So GGG has tried all three shapes on one system: pure chance, chance with a cost, and choice with a failure risk.

### 1.2 The algorithm (random mode), from [poedb: Recombinator](https://poedb.tw/us/Recombinator)

- **Inputs:** two items of the same class. In Sentinel you picked which one gives the **base**. Later sources describe a 50% coin flip for the base, so crafters use two copies of the same base. The base keeps its influence, Mirrored, Split and Corrupted state, quality, implicits, enchants and anoints.
- **Pools:** all prefixes from both items go into one pool and all suffixes into another. Each pool is resolved separately.
- **How many mods survive from each pool:**

| Mods in pool | keep 0 | keep 1 | keep 2 | keep 3 |
|---|---|---|---|---|
| 1 | 33.3% | 66.6% | | |
| 2 | | 66.6% | 33.3% | |
| 3 | | 30% | 50% | 20% |
| 4 | | 10% | 55% | 35% |
| 5 | | | 50% | 50% |
| 6 | | | 30% | 70% |

- Which mods survive is a random draw from the pool. A mod present on both items ("doubled") raises its odds. Tiers can shift up or down. The output item level is the average of the inputs. A new random mod may be added, less often when the pools are large, and only on some item classes. Essence, legacy and up to two fractured mods are allowed. **Meta-crafting mods are not respected**, so "prefixes cannot be changed" does nothing here.

### 1.3 How the community used it ("recomb crafting")

From the [itemlevel.net guide](https://itemlevel.net/?p=17535):

- **Keep pools small.** Three wanted prefixes out of a pool of four means (3/4)(2/3)(1/2) = 25% that the right three are drawn, times 35% that three are kept: 8.75%. People prepare **half-items**: item A carries only the wanted prefixes, item B only the wanted suffixes, often as cheap magic items.
- **Double a mod** by putting it on both inputs. With a 2+2 prefix setup, doubling one prefix and one suffix gives 49.5%.
- **Build in stages.** A perfect 6-mod item from two perfect 5-mod items: 24%. The 5-mod inputs from four perfect 4-mod items: 17%. This is a tree of crafts, each step a gamble on cheap inputs, and the guide says recombinators are weak at the 5 to 6 mod end.
- **Move a mod to a new base.** One prefix onto a fresh base: 33.3% plain, 40% if you double an unwanted filler mod.

Players praised it (memory, general sentiment): it gives two half-good items a future; the planning is a real puzzle; outcomes are exciting; and it made chase items reachable for people who could not afford a Mirror. Players complained (memory): the odds were opaque until the community reverse-engineered them (the probability tables are credited to Reddit users on the wiki); the base coin flip; losing both items; Sentinel recombs produced a wave of very strong items and high prices for the currency; and in Settlers the dust and gold scaling made high-level recombs expensive. The 3.26 Predictable mode answers the opacity complaint directly: you choose, you see the chance, and you accept the risk.

### 1.4 Safety-net properties (what to copy)

- **Random mode never fails.** You always get an item, but you can lose every mod: a 1-mod pool keeps nothing 33.3% of the time.
- **Predictable mode trades certainty of choice for risk of loss.** The chance shown is the safety net; destruction is the price.
- **No undo.** Inputs are always consumed. The only cushion is that cheap magic half-items are the usual inputs, so a loss costs little.
- **The cost scales with item level** (Gold and Dust). That makes every attempt carry a price, and **Dust comes from disenchanting junk**, so junk feeds recombination.

### 1.5 Pointers only

- **Orb of Fusing** rerolls socket links. Despite the name it is a reroll, not fusion (memory). That belongs to Agent R.
- **Imprints.** Beastcrafting could save an imprint of a magic item and restore it after a failed craft (memory). This is the clearest **undo** in any ARPG: pay up front for insurance.
- **Tainted currency** applies reroll effects to corrupted items, with risk (memory). Also Agent R's territory.

---

## 2. Persona and Shin Megami Tensei fusion

### 2.1 The core rule: a type-pair lookup plus a level rule

- **Pair table.** Each pair of arcana (Persona) or races (SMT) maps to one result arcana or race. "A given pair always gives the same result regardless of level", for example Chariot + Justice = Moon ([search summary of samurai-gamers](https://samurai-gamers.com/?p=34682)). Atlus prints the chart (P5's in the manual).
- **Level rule (P5R).** The lowest possible result level is "the average of each of the ingredient Persona's default levels, rounded up". "0.5 is added instead of one if the average contains a decimal", and "the game will always round up to the next Persona of that arcana". Only base levels count: "the level to which you've raised them since then doesn't matter" ([TheGamer P5R chart](https://www.thegamer.com/persona-5-royal-p5r-fusion-chart-cheapest-recipes-compendium/)). Worked example: Orobas (17) + Anzu (25) → average 21 → Phoenix (22) ([samurai-gamers P5 fusion guide](https://samurai-gamers.com/persona-5/persona-fusion-guide/)).
- **Same-arcana fusion goes down.** If both ingredients share an arcana, the result is the next Persona of that arcana *below* them, and an ingredient can never be the result. Example: Obariyon (8) + High Pixie (16) → Arsene (1) (same source).
- **Player-level cap.** The result "cannot exceed the Protagonist's current level" (same source). That cap gates power.
- **Special (Advanced) fusion.** Named results need fixed recipes of three to six Personas: Chi You takes five, Metatron six ([TheGamer](https://www.thegamer.com/persona-5-royal-p5r-fusion-chart-cheapest-recipes-compendium/)). Ultimate Personas also need the matching Confidant at max rank.
- **Treasure demons (P5R)** are rare fusion fodder that bend the arcana rules ("takes the arcana into account seemingly more than anything else", TheGamer).
- **Triple fusion** (P3, P4, and P5 through Advanced) uses its own table and takes a higher level (memory).
- **SMT element fusion.** Two demons of the same race give an Element (Erthys, Aeros, Aquans, Flaemis). Fusing an Element with a demon moves that demon up or down one rank inside its race (memory). That makes a clean ladder: elements are rank-shift tokens.
- **Sacrifice fusion.** In Nocturne, at Full Kagutsuchi, a third demon is sacrificed and its experience goes to the result. In P5, the **Gallows** sacrifices one Persona to give its experience to another (memory). The **Electric Chair** turns a Persona into an item, a weapon or accessory (memory). That is a direct junk sink: unwanted units become gear.
- **Accidents.** Nocturne and SMT IV had random fusion accidents. P5R's **Fusion Alarm** turns that into a telegraphed bonus event, for example a result above your level or extra skills (memory).
- **Confidant bonus (P5R).** A Confidant of the same arcana gives the result bonus experience after fusion, more at higher rank ([samurai-gamers](https://samurai-gamers.com/persona-5/persona-fusion-guide/)). So fusion is tied to the social game.

### 2.2 Skill inheritance: choice under a cap

- **P5/P5R.** After you confirm, "you choose which skills the new Persona inherits". P5R also lets you choose the **Trait** from either component or keep the result's own ([samurai-gamers](https://samurai-gamers.com/persona-5/persona-fusion-guide/)). Inheritance types (fire, physical and so on) bar some skills: a Persona with a physical inheritance type cannot take some magic. The number of slots grows with the total number of skills the components know, up to about 4 (memory; the exact table varies by game).
- **P3 Reload.** It lets you pick inherited skills, "instead of the randomized inheritance of the original versions". The limit rises with the materials' level, and **skill cards bypass compatibility** ([Game8 / samurai-gamers, search summary](https://samurai-gamers.com/persona-3-reload/p3re-skill-inheritance-guide/)).
- **Old random inheritance** in P3, P4 and Nocturne produced the classic chore: **cancel and retry** at the confirm screen until the dealt skills were right (memory). When the reroll is free, a random roll is only a slower menu. Atlus moved toward choice, and that move is the clearest lesson in this report.
- **SMT IV and SMT V** let you choose inherited skills. SMT V adds **skill potential** (affinities: a demon with Fire +3 boosts fire skills and lowers their cost) (memory).
- **SMT V Essences.** An Essence is an item that holds a demon's skills and affinities. You apply it to a demon or the Nahobino, choose skills or affinities, and the **essence is consumed but no demon is**. You can carry only one copy of each demon's essence. Essences come from chests, battles, levelling demons and a shop, and a Miracle ("Art of Essences") adds one more chosen skill ([search summary: samurai-gamers, nintendoeverything](https://samurai-gamers.com/shin-megami-tensei-v/essences-guide/)). This separates the donor's qualities from the donor itself, which kills fusion regret.

### 2.3 The Compendium

You register a Persona or demon and can re-summon it later at its registered level, stats and skills for a price that rises with its level and stats (memory). That is the regret valve: fusing away your best unit is safe if you registered it. It also makes money the real fusion currency. TheGamer's chart lists only the cheapest recipes because "bulk fusing gets expensive fast". There are 197 Personas in P5R's Compendium (TheGamer).

### 2.4 Calculators

Fans use web planners (for example aqiu384's megaten fusion tool, aqiu384.github.io/megaten-fusion-tool, memory) for every game. P5 and later added an in-game **reverse search** ("what fuses into X"), and DQM3 has the same thing ("Reverse Search", [search summary](https://adserver.reel-reel.com/cnn/dragon-quest-monsters-the-dark-prince-synthesis-guide-sarkariresult.html)). The pattern: a hidden N×N table plus level offsets plus special recipes is too much state to hold in your head, so players either run a calculator or the game ships one. Once you have a reverse search, the act turns from discovery into planning: "I want Skill X on Persona Y; what path gets there?"

### 2.5 Why fans love or hate it

- **Love:** you build a party member from parts, the target is visible (skills on a sheet), and every new Persona is a collection tick. Inheritance builds ("Arsene with Mabufu") give it personality. Fusion also turns grinding into a plan: you level a Persona for the skills it will pass on, not for itself.
- **Hate (memory, recurring forum themes):** random inheritance with cancel loops in older games; money costs late game; the player-level cap blocking a planned fusion; needing a calculator; special recipes that are pure lookup; and the moment you notice a single *best* path exists for each build.

---

## 3. Other fusion and combination systems

Format for each: **inputs → consumed → carries over → chance or choice → scaling → after fifty uses.**

**Monster Rancher (disc stones and combining).** Discs generate monsters, which is generation, not combination. Combining two monsters at the lab with an optional item gives offspring whose breed comes from the parents' main and sub breeds and whose stats derive from the parents' (memory). Chance shapes the result and the item nudges it. Whether parents are lost varies by entry, and I could not verify it. Fun comes from discovery, and players remember it fondly as a "what will this make" toy rather than an optimisation tool (memory).

**Dragon Quest Monsters: The Dark Prince (synthesis).** Two monsters of level 10 or higher (the tips say "the 10/20 rule") → **both consumed** → one child. Its species comes from a family and rank table, with fixed special recipes. The child inherits **Talents**: monsters "can have up to three Talents", and the player chooses which ones from the parents and the child's own (memory for the choice; the three-talent cap is from [Shacknews](https://shacknews.com/article/138088/5-synthesis-tips-to-become-a-better-monster-wrangler-dragon-quest-monsters-the-dark-prince)). "Many Talents, when maxed out, will evolve into stronger versions upon that monster's next synthesis" (same source). Four-parent chains exist for top monsters, and a Reverse Search plans them. **Choice under a cap**, with a family table and a talent ladder. After fifty uses it becomes generational play: each generation carries the best talents forward, so the long chain is the fun. The game autosaves after synthesis, which tells you how much players fear a mistake.

**Pokemon breeding.** Two parents of the same egg group (or Ditto) → **nothing consumed**, both parents kept → an egg. **Egg moves** pass from parent to child. An **Everstone** passes the holder's nature. A **Destiny Knot** passes 5 of the parents' 12 IVs (Gen 6 on). Hidden abilities pass by chance (memory, [Bulbapedia](https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_breeding)). Chance plus held-item steering. The cost is time: walking off egg steps, the "bike in circles" chore. After fifty eggs it is a chore for most players. Gen 8 and 9 added mints (change nature), Bottle Caps (max IVs) and easier egg moves, and the breeding grind mostly died. **Lesson: once a direct sink exists, the chance loop around it stops being worth doing.**

**Temtem breeding.** Two parents → an egg. Each parent spends **fertility**: it starts at 8 and each breeding costs 1 (memory). SVs (IVs) and techniques inherit, with breeding items steering them. Fertility makes a unit's breeding potential a resource that is used up. **The donor is used, not destroyed.**

**Cassette Beasts.** Any two forms fuse **in battle only**, once a fusion meter fills. **Nothing is consumed**: "Fusions are temporary and battle only." The fused form "combines statistics of both members" and "fusions gain the moves of both monsters" ([Cassette Beasts wiki: Fusion](https://wiki.cassettebeasts.com/wiki/Fusion)). The game markets more than 14,000 combinations, each with a procedural sprite and name (memory). Fully deterministic, fully reversible. After fifty uses it is still fun because it costs nothing and the joy is seeing the combination, but it is a combat trick, not an economy.

**Digimon (digivolution, DNA).** DNA digivolution (Jogress) fuses two Digimon into one, and the inputs are consumed (memory). In Cyber Sleuth and Hacker's Memory you de-digivolve and re-digivolve freely: learned skills persist, and **ABI** raises stat caps each cycle (memory). The fun is the deliberate down-then-up loop. It is a ladder, not a lookup.

**Monster Sanctuary.** I could not verify a fusion system. Its variety comes from eggs and Light/Dark Shifting (memory). Not a reference for fusion.

**Fire Emblem.** In *Fates*, two identical weapons plus gold forge into a +1 weapon, up to +7 (memory). That is merge-same-for-higher: deterministic, a clean duplicate sink. In *Three Houses*, forging spends ore and gold. In *Engage*, a unit spends SP to **inherit** a skill from an Emblem. Nothing is consumed and the player chooses; the cost is points (memory).

**Atelier (traits).** Ingredients carry **traits**. On synthesis you choose which traits carry into a limited number of slots, and some trait pairs **merge** into a stronger trait, for example two lower "Quality Up" traits into a higher one (memory). In Ryza, unwanted items **reduce into gems**, and gems **duplicate** items or **rebuild** finished ones (memory). Choice under a cap, plus a merge ladder, plus a junk-to-currency loop. After fifty items, fans call trait chains the soul of Atelier, but mastery leans on wikis that list which material carries which trait (memory).

**Terraria (Tinkerer's Workshop).** Two accessories → **both consumed** → one accessory with both effects, for example Hermes Boots + Rocket Boots toward Spectre Boots (memory). Fixed recipes. The point is **slot compression**: accessory slots are scarce, so fusing two into one frees a slot. Reforging (random prefix for gold) is a separate reroll. Directly relevant: airaider has **one kit per merc**, so fusion can mean compressing more qualities into the one slot.

**Minecraft (anvil).** Target + sacrifice; "the sacrifice item is destroyed". The target keeps the higher level of each enchantment; two **equal levels give +1** (until the maximum); incompatible enchantments are refused. Every anvil use raises a **prior work penalty** of 0, 1, 3, 7, 15, 31 levels (2^n − 1). In Survival, "an anvil can only apply an operation worth 39 experience levels or less" before it shows "Too Expensive!" ([Minecraft wiki: Anvil mechanics](https://minecraft.wiki/w/Anvil_mechanics)). The rising cost makes **combine order** matter, so players use calculators (the page links three). **The rising cost is a good cap on refinement; the hidden optimal order is a bad chore.**

**Diablo III.** Jeweler: **3 gems of one tier + gold → 1 gem of the next tier**. Kanai's Cube **extracts** a legendary power, destroying the item, into a cube slot you can swap later. It also upgrades rares to legendaries and rerolls legendaries (memory). Extraction is fun because it **turns duplicates into permanent unlocks**. The gem merge is a chore that later got batch buttons ("combine all").

**Diablo IV.** Gems merge 3 → 1 at the Jeweler for gold. The **Occultist** extracts an aspect, destroying the legendary, and imprints it onto another item. From Season 4 the **Codex of Power** stores aspects permanently, and **salvaging a duplicate upgrades its stored roll** (memory). Tempering and Masterworking came in the same rework. The arc: extraction-per-item (tedious) became a codex with merge-on-salvage (one click). Players liked the Codex change (memory).

**Grim Dawn.** Component **parts** combine into a complete component (memory). The component is consumed into an item slot and overwritten, not removed. Merge-same-for-higher at the low end.

**Last Epoch.** Legendary crafting in the Temporal Sanctum: a **Unique with Legendary Potential (LP 1 to 4) + an Exalted item** of the same base → a Legendary that gets that many of the Exalted item's affixes ([Last Epoch support](https://support.lastepoch.com/hc/en-us/articles/46361924310555-Legendary-Items); [primagames](https://primagames.com/tips/legendary-potential-in-last-epoch-explained)). At LP below 4 the transferred affixes are random. In a Tier 2 or higher Sanctum you **pick one affix to guarantee** (support page). Players reported random transfers grabbing low-tier affixes ([Steam discussion](https://steamcommunity.com/app/899770/discussions/0/4300445619230633869)). This is **chance-per-mod with a capacity number on the item (LP) and one guaranteed pick**, very close to the hybrid I propose below. Elsewhere in Last Epoch, a Rune of Shattering breaks an item into **affix shards** you craft with later, and **Forging Potential** is a per-item crafting budget that each craft spends (memory). Junk becomes shards, and shards plus a budget become targeted crafting.

**Warframe.** Mods rank up by spending **Endo + credits**, with cost doubling per rank and rarer mods costing more. Before Update 18 (2015) you fed specific mods and **Fusion Cores** into the target; that system was replaced by Endo, and duplicate mods now **dissolve into Endo** (memory). Players overwhelmingly preferred the change: one fungible currency instead of matching specific fodder. **Lesson: if the inputs don't need to be specific, turn them into currency.**

**Hearthstone Battlegrounds.** Holding **3 copies** of a minion fuses them automatically into a **golden** minion (double stats, stronger effect) plus a Triple Reward card: "Discover a minion from Tavern Tier +1" (memory). Automatic, instant, and it comes with a reward. It never feels like a chore because the game does the fusing; the choice is whether to chase the third copy.

**Balatro.** No item fusion in the base game. Its "combination" is Joker synergy and levelling hands with Planet cards (memory). Fan mods add "fusion jokers" (memory). Useful only as a reminder that synergy can give combination joy without consuming anything.

**Elden Ring.** A smithing and somber stone ladder; no fusion. **Kingdom Rush:** towers upgrade along branches; no fusion. Neither is useful here.

**Gloomhaven (enhancements).** Stickers on ability cards cost gold by sticker type, more for multi-target, **+25g per card level above 1, +75g per enhancement already on the card** (memory, first edition). The same rising-cost cap as Minecraft, but **the costs are printed**, so the order puzzle is visible and short.

**Magic: The Gathering.** Not useful. Drafting is about choosing from what's dealt; nothing is fused.

---

## 4. Design synthesis for airaider

### 4.1 The five models

| Model | Exemplars | What it needs from the item | Player attention | Junk sink? | Main failure |
|---|---|---|---|---|---|
| **A. Choose-what-carries under a cap** | P5/P3R/SMT inheritance, DQM3 talents, Atelier traits, PoE Predictable recomb, LE guaranteed pick, Engage | Discrete, named qualities; a capacity number; ideally a type gate (same Type) | Medium: one real decision per fusion | Yes, if donors are consumed | Fully solved: everyone builds the same item; needs a cost or a cap that bites |
| **B. Chance-per-mod carry** | PoE Recombinator, LE LP under 4, Pokemon IVs | A mod pool with counts; a survival table; cheap inputs | Low per try, high for planners (odds math) | Very good: gambles want cheap fodder | Opaque odds lead to calculators; feels bad if inputs were valuable |
| **C. Type-pair lookup table** | Persona arcana, SMT races, DQM families, Monster Rancher, Terraria recipes | A small closed set of types; a table of N² entries; results are catalogued items | High (discovery, then planning) | Medium | Hidden table leads to calculators; combinatorial explosion; mostly pure lookup after discovery |
| **D. Merge-same-for-higher** | D3/D4 gems 3→1, FE Fates forge, HS triples, Minecraft equal-level +1, Grim Dawn parts, D4 Codex, SMT Elements | A tier ladder; "same" defined by a key (Kind + star) | Minimal; batchable | Excellent for duplicates | Inventory janitor work unless automatic or batched |
| **E. Sacrifice-to-boost** | P5 Gallows, Nocturne sacrifice, Minecraft repair, Warframe Endo, SMT V Essences, Electric Chair | An XP/level/rank track on the target, or a currency | Minimal | Excellent | Nothing to decide, so it's dull alone; best as the floor under A |

What each demands of airaider's item structure:

- **A** fits Pieces as they are: 1 to 4 rolled qualities (Skill, Element, Style) are exactly the discrete, named list a choice screen needs. The cap comes from the smith's skill, as the earlier fusion-bench idea had it. The Type gate (same Type, or same Subtype for Equipment) keeps the pool to at most 8 qualities, which a text screen can show.
- **B** fits Pieces too. It needs a survival table (copy PoE's per-pool table, or a simpler "each quality 60%, at least one kept"), and inputs must be cheap or it feels cruel.
- **C** needs a closed type set. airaider has two: **Kind** (12 values) and **Type** (about 7 plus subtypes). Kind × Kind gives 144 entries, too many to hand-author and too many to show. A **sparse** table, about 8 to 12 named alloys or blends with every other pair invalid, is the only workable form.
- **D** fits Materials: Kind + star is a natural "same" key, and the star ladder (1 to 5) already exists.
- **E** fits whatever has a level. Materials and Pieces both have one, and Craftsmanship is a second track on Pieces.

### 4.2 Which suit Materials, which suit Pieces, and a "thing" per division

**Materials (they feed a division, and they are many and similar):** D first, with a touch of A. Three same-Kind, same-star Materials become one of the next star, and the player **picks one skill mod to keep** from the inputs. This is DQM's talent pick and Atelier's trait slots shrunk to one choice. A sparse C (alloys) is a possible flourish for one division, not a system.

**Pieces (unique, persistent, worn or slotted, few per player):** A as the main act, B as a cheap option, E as the floor (feed junk Pieces for Craftsmanship or level), and an **extraction** layer (SMT V Essences, D4 aspects, LE shards) so a good quality can be saved before the item that carries it is fused away.

**Each division's "thing"** (fusion lens only; Agent P covers ratio play for Alchemy):

- **Smithing: the Fold.** Model A on Weapon, Armor, Restraint and Tool Pieces. The smith's skill sets capacity. This is the signature act, and the earlier "fusion bench" idea lands here.
- **Tailoring: Unpick and Restitch.** Extraction plus imbue (SMT V Essence, D4 Occultist). Unpick a Clothes, Decor or Bauble Piece into a **Thread** (one Style or Skill quality, saved); stitch the Thread into another Piece's free quality slot. Tailors trade in Style, so the "thing" moves *style* between pieces.
- **Crafting (carpentry): Joinery.** Terraria-style slot compression for slotted Pieces: two small Pieces of the same room slot family join into one with both qualities' slot scores, capped by Craftsmanship. That frees a room slot. Its weak side is that rooms may not be slot-scarce enough to make compression matter; the balancer decides.
- **Alchemy and Cooking** make goods, not Pieces, so fusion of persistent items does not apply. Model D still fits their inputs (the Material ladder), and Alchemy's own act is ratios (Agent P).

Smithing folds, Tailoring moves a quality, and Crafting compresses. Those are three different verbs built on the same quality list, which keeps the engine to one data shape.

### 4.3 Fusion as a repeatable sink for junk and gold

Loot is dealt randomly, so the player always holds several mediocre Materials and Pieces with different qualities. Fusion gives each of them one of four futures:

1. **Ladder (D).** Three ★2 hides become one ★3 hide. Duplicates leave the stash.
2. **Donor (A or B).** A mediocre Piece with one good quality gives that quality to the Piece a merc actually wears. Without a use like this, a bound Piece (D-0304: bound pieces never sell) is dead weight. **Fusion and salvage are the only exits for bound junk**, which makes them a needed sink, not a luxury.
3. **Feed (E).** Pieces with nothing worth keeping are fed to a target for Craftsmanship or experience (Gallows, Endo). This is the floor: no item is ever worthless.
4. **Extract.** The one good quality on an otherwise bad item becomes a stored token (Thread). This kills fusion regret.

**Gold** enters through rising fees. Take Minecraft's prior-work penalty and Gloomhaven's per-enhancement surcharge: each fusion on the same Piece adds a **Work mark**, and the fee multiplies with marks. That gives a soft cap with no hard rule: refining one Piece forever gets expensive, so a fifth fold must matter to be worth it. Scale fees by star and level as PoE scales Gold and Dust by item level. Fees then grow with the campaign without a separate tuning table.

**Repeatability.** Hearthstone and D4's Codex show that a merge the game performs, or performs in batch, never becomes a chore. Each act needs a **"repeat"** and an **"auto"** path: repeat the last fold with the next matching donor; ladder every eligible stack; feed everything under ★2 of a Type. Warframe shows that when the specific donor doesn't matter, it should be currency, not an item to drag around.

### 4.4 Risks

- **Spreadsheet solution.** Model A with no cost is solved once: everyone stacks the four best qualities. The guards: capacity below the candidate count (a real pick), rising Work fees, the level cap on quality stars (the shared cap table of D-0299 and D-0304), and the fact that qualities arrive by random deal, so the *set on offer* is never the same twice. Choice then means "the best of what I have", which is the Sultan's Game and RimWorld kind of choice.
- **Calculators.** These come from hidden tables (Persona), hidden odds (PoE before 3.26) and hidden order effects (Minecraft). The rule: **the preview is the calculator.** Every fusion screen shows the exact result or the exact chance before you commit. P5's inheritance screen and PoE's Predictable chance display show this works. No sparse table entry is hidden after first discovery: once found, it is listed.
- **"Fuse away the best" regret.** The guards: the **target is never consumed** (anvil model: target plus donor, never two-into-a-new-third); extraction exists; and the confirm line names what will be destroyed. A Compendium-style re-summon is **not** recommended. airaider's Pieces are unique and have AI-written tales, so re-buying a copy breaks provenance and becomes an infinite-duplicate exploit.
- **Combinatorial explosion.** Same Type (or Subtype) only, two inputs only (three for the ladder, all identical in key), at most 4 qualities per Piece. Worst case on screen: 8 qualities. No pair tables over Pieces.
- **Text-UI clarity.** Pools must be lettered or numbered lists. Toggles are single keys. The result is printed in full before confirming. Chance is a single percentage, not a table. Every screen ends with what is consumed and what it costs.
- **Power creep.** PoE Sentinel's flood of perfect items is the warning. The level cap on quality stars, the one-kit rule and the Work fee bound it, and the balancer must test a 240-week fold path.
- **Attention budget.** A week is about 15 minutes of planning. Fusion must be a short loop, at most one or two folds a week by hand, with batch for the ladder and feed. If fusion eats the planning budget, it is crowding out the squad game.

### 4.5 Three candidate designs

Numbers are illustrative placeholders for the balancer.

#### Design 1: The Fold (Smithing, model A with a B option)

**What:** Target Piece + 1 donor Piece of the same Type (Subtype for Equipment). The donor is consumed; the target stays.
**Choices:** which donor qualities carry over. **Capacity** = the smith's skill tier (for example skill 1 to 3 → 1, 4 to 6 → 2, 7+ → 3). The target's total stays at 4 or fewer; to carry into a full Piece, you mark target qualities to drop. **Sure** mode carries exactly your picks up to capacity. **Push** mode lets you pick one more than capacity at a shown chance; failure destroys the *donor only* and adds the Work mark anyway (gentler than PoE 3.26, where both items break).
**Rules:** Carried quality stars are capped by the target's level (the existing cap table). If the target already has the same quality, the higher star wins, and equal stars give +1 star (Minecraft rule, capped). Craftsmanship gains +1 if the smith outranks the target's maker (optional).
**Cost:** gold = base × target star × (1 + Work marks)², plus the donor. Each fold adds 1 Work mark. A smith's time: a fold takes the smith's work slot for the week (or half of it).
**Repeat path:** "Fold again" picks the next donor of the same Type with a wanted quality; "Auto-fold" works through a queue of donors against a wanted-quality list.

```
SMITHY — Fold                                   Smith: Brannoc (Smithing 5, capacity 2)
Target: [A] Notched Falchion  Sword ★3 L12  Craft 2  Work 1   worn by Ysra (bound)
   1  +Swords ★2
   2  Element: Frost ★1
   3  (empty)
   4  (empty)
Donor:  [B] Rusted Sabre      Sword ★2 L9   Craft 1  Work 0   in stash (bound, unused)
   a  +Swords ★2        → would make +Swords ★3 on target (equal stars +1)
   b  +Riding ★1
   c  Style: Rakish ★2

Carry (pick up to 2):  [x] a   [ ] b   [x] c
Mode:  (S)ure  · (P)ush 3rd pick at 55%  — fail breaks donor only

Result: Notched Falchion  Sword ★3 L12  Craft 2  Work 2
   +Swords ★3 · Element: Frost ★1 · Style: Rakish ★2 · (empty)
Consumes: Rusted Sabre.  Cost: 180 gold (base 20 × ★3 × (1+1)²) + Brannoc's week.
[F]old   [N]ext donor (2 more Swords)   [Q]ueue auto-fold   [X] back
```

**Why it fits:** It uses airaider's existing quality list and level cap. The smith's skill matters, which gives Smithing its "thing". Bound junk gets a use. The Work fee gives a soft cap. The preview is the calculator.

#### Design 2: The Material Ladder (all divisions, model D with one pick)

**What:** 3 Materials of the same Kind and star → 1 Material of star +1. All three are consumed.
**Choices:** which **one** skill mod from the three inputs is guaranteed on the output; the rest of the output's mods are drawn from the inputs' remaining mods (B-style, shown as a single chance). The output's level is the average of the inputs rounded down (PoE's averaging).
**Optional sparse alloys (Smithing only):** a short, listed table of named blends, for example ore + crystal → *starsteel* (Kind ore, carries one Element). Undiscovered entries show as "???" with the pair once tried. Keep it to 8 to 12 entries so it stays a flourish, not a Persona chart.
**Cost:** gold = base × output star (flat per step, cheap), and no worker time. The ladder is janitor work, so it must be cheap and instant.
**Repeat path:** "Ladder all" merges every eligible triple by a rule (keep the most-wanted mod), with a one-line summary.

```
STORES — Ladder                                       Gold 1,240
Hide ★2  (7 held)                     → 2 merges possible, 1 left over
   pick 3:  [x] #14 L8  +Tracking ★1
            [x] #15 L10 +Stealth ★1
            [x] #19 L9  +Tracking ★1, +Endurance ★1
   keep for sure:  (1) +Tracking  (2) +Stealth  (3) +Endurance
Result: Hide ★3 L9   +Tracking ★1 (sure)  · 1 more mod from the rest: 50%
Consumes: #14, #15, #19.   Cost: 30 gold.
[M]erge   [A]ll eligible stacks (5 merges, 150 gold, keep by wanted list)   [X] back

Ladder all — done: Hide ★2→★3 ×2, Herb ★1→★2 ×2, Ore ★3→★4 ×1. 150 gold.
```

**Why it fits:** Random deals mean stacks of near-duplicates, and this clears them. It feeds every division, including Alchemy and Cooking, whose outputs are goods. It is batchable, so it never eats the weekly budget. The single pick gives a little agency without a puzzle.

#### Design 3: Unpick and Restitch (Tailoring; extraction plus imbue; the regret valve)

**What:** **Unpick** destroys a Piece and saves **one** of its qualities as a **Thread** (Skill or Style; Element too if allowed), shelved by quality and star. **Restitch** spends a Thread to put that quality into an empty quality slot on any Piece whose Type accepts it. The Thread's star is capped by the receiving Piece's level.
**Choices:** which quality to save (one of 1 to 4); where to put it later. The Thread shelf has a cap (for example 6 Threads, more with Tailoring rooms), so you can't stockpile forever, which is SMT V's one-essence-per-demon idea turned into a shelf limit.
**Cost:** Unpick is cheap gold plus the item. Restitch costs gold by Thread star and receiving star, plus a Work mark on the receiver, the same fee curve as the Fold, so Fold and Restitch share one price rule.
**Repeat path:** "Unpick all junk" (Pieces below a star, keeping each one's best quality by the wanted list, discarding the rest); "Restitch best" (fill a merc's kit's empty slots from the shelf).

```
TAILOR'S LOFT — Unpick                     Tailor: Mirela (Tailoring 4)   Shelf 3/6
Piece: Faded Doublet   Clothes ★2 L7  (bound to the dead Kovar, can't be sold)
   1  +Persuasion ★2
   2  Style: Courtly ★1
Save as Thread:  (1) +Persuasion ★2   (2) Style: Courtly ★1
Consumes: Faded Doublet.  Cost: 15 gold.
[U]npick   [J]unk sweep (4 Pieces ★≤2: keep each one's top wanted quality)   [X] back

TAILOR'S LOFT — Restitch
Thread: +Persuasion ★2  →  Velvet Mantle  Clothes ★3 L11  worn by Anselm  (1 empty slot)
Result: Velvet Mantle  +Riding ★2 · Style: Grim ★2 · +Persuasion ★2   Work 1
Cost: 60 gold.   [S]titch   [B]est fill for Anselm   [X] back
```

**Why it fits:** It removes "fuse away the best" regret without a Compendium. It gives the dead merc's bound kit a use. It gives Tailoring a different verb from Smithing. It also turns single-quality junk into a small, capped stock, which is Last Epoch's shards and D4's aspects with a limit so they can't replace the dealt economy.

### 4.6 Recommendation

- Adopt **Design 2 (Ladder)** as the universal junk and duplicate sink. It is low risk and batchable, and it is the "merge-same-for-higher" loop every reference converged on (D3 to D4, Warframe, Hearthstone).
- Adopt **Design 1 (Fold)** as Smithing's signature. Keep **Push** as the PoE-style gamble, because the designer likes PoE's reroll feel, but let failure break only the donor.
- Prototype **Design 3** if Tailoring needs its own act. Otherwise fold extraction into the Fold as "donor gives 1 quality to the shelf instead".
- Skip Persona-style pair tables over Pieces. Borrow Persona's **choice-of-inheritance screen** and P5R's lesson that **random-with-free-cancel is just a slow menu**. Keep a sparse alloy table only if Smithing wants discovery.
- One price rule across all three: **base × star × (1 + Work)²**. Gold scales with the campaign, a sink appears at every tier, and endless refinement prices itself out, which matches Song of Syx's "costs that bite at every scale" rule.

## Sources (fetched or seen in search)

- https://poedb.tw/us/Recombinator (algorithm and survival table)
- https://poedb.tw/us/Settlers_league (Settlers return; Mercenaries patch: predictable mode, destruction)
- https://www.poe-vault.com/guides/settlers-of-kalguur-league-mechanic-guide-crafting-and-services (Gold and Thaumaturgic Dust, scaling)
- https://itemlevel.net/?p=17535 (Sentinel strategy math, exclusive mods)
- https://www.poewiki.net/wiki/List_of_recombinator-only_modifiers and https://www.poewiki.net/wiki/Armour_Recombinator (search summaries only; site blocked)
- https://gamecalcs.pages.dev/poe2/recombinator (PoE2 0.4 recombinator model)
- https://samurai-gamers.com/persona-5/persona-fusion-guide/ (P5 fusion rules, trait choice)
- https://www.thegamer.com/persona-5-royal-p5r-fusion-chart-cheapest-recipes-compendium/ (P5R level formula, 197 Personas)
- https://samurai-gamers.com/persona-3-reload/p3re-skill-inheritance-guide/ (P3R choice of inheritance, search summary)
- https://samurai-gamers.com/shin-megami-tensei-v/essences-guide/ (SMT V essences, search summary)
- https://shacknews.com/article/138088/5-synthesis-tips-to-become-a-better-monster-wrangler-dragon-quest-monsters-the-dark-prince (DQM3)
- https://wiki.cassettebeasts.com/wiki/Fusion (Cassette Beasts)
- https://minecraft.wiki/w/Anvil_mechanics (anvil penalty, 39-level cap)
- https://support.lastepoch.com/hc/en-us/articles/46361924310555-Legendary-Items and https://primagames.com/tips/legendary-potential-in-last-epoch-explained (Last Epoch LP)
- https://steamcommunity.com/app/899770/discussions/0/4300445619230633869 (LE random-transfer complaints)
- Unverified (memory): Pokemon (Bulbapedia), Temtem, Digimon, Fire Emblem, Atelier, Terraria, Diablo III and IV, Grim Dawn, Warframe, Hearthstone Battlegrounds, Gloomhaven, Persona Gallows, Electric Chair and Compendium details, SMT element fusion, aqiu384 fusion tool.
