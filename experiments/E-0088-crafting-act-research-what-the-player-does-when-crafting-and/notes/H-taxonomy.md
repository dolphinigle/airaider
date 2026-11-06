# H: Taxonomy and prevalence of the crafting act

Agent H, 2026-11-06. Question: is crafting in most games just "choose a recipe, or throw in materials, and press craft" with a roll? What do games actually do at the moment of crafting, how common is each kind, and which kinds do players love?

Sourcing key: claims with a URL come from a page fetched or searched in this session. Claims marked **(memory)** come from my own knowledge and were not checked against a page this session. Prevalence percentages that are my estimates are marked **(estimate)**.

---

## 1. Academic baseline: Grow et al., "Crafting in Games" (DHQ 11.4, 2017)

Source: https://dhq-static.digitalhumanities.org/pdf/000339.pdf (full text extracted). The paper does not print its per-game scores. They are in the companion visualization's data file, which I downloaded and tallied: https://github.com/agrow/craftsystems (`media/data/craftingDimensions.tsv`, 64 rows, 47 games, each dimension scored 0-100).

### The seven dimensions (paper's definitions)

1. **Recipe Definition**: how tightly the inputs are fixed. It runs from *strongly defined* recipes (Don't Starve pickaxe: 2 twigs + 2 flint, open the menu, click "build"), through *parametric* recipes (Don't Starve crockpot: Stuffed Eggplant takes 1 eggplant + 1 vegetable + 2 fillers, which the authors count as 135,200 valid input sets; Minecraft pickaxe, where the head material changes durability), to *undefined* recipes, where a simulation decides the result (Minecraft block placement, Besiege, Kerbal).
2. **Fidelity of Action**: how detailed and embodied the act is. It runs from "nothing but a progress bar and/or an end result" (a WoW tailor makes cloth "at a click of a button") to Knitting Simulator's motion-sensing needles. The paper puts Atelier "slightly above average": "the player progresses through a series of menus, managing ingredients, item properties, and alchemical skills".
3. **Completion Constraints**: consumed resources, present resources (tools, stations), time and location, scored by how many of these apply.
4. **Variable Outcome**: whether the same inputs and actions can give different results.
5. **System Recognition of Outcome**: how much the rest of the game "understands" what was made. It runs from a counter ticking up (Kittens Game) to physics simulation (Besiege).
6. **Player Expressiveness**: how much reasonable creative choice the player has during the craft.
7. **Progression**: leveling, resource unlocking, recipe unlocking, prerequisite crafting and mechanics changes.

They also discuss **Automation** (macros, batches, machines) and **Social** aspects outside the seven dimensions. They borrow David Pye's distinction between the "workmanship of risk" (quality can be thwarted or improved during making) and the "workmanship of certainty" (quality fixed at design time), and say "crafting systems almost always fall under the workmanship of certainty."

### What the paper says about prevalence (its own words)

- "Strongly defined recipes are so pervasive in games that such systems are more commonly called 'crafting' by game designers, player communities, games journalists, and in-game terminology."
- "Variable outcome is not particularly common... Most of the crafting systems analyzed do not have any variable outcome."
- When outcomes do vary, the variation "often works against Pye's dream of aesthetic variability." Results differ on stats that matter, so players "grind until they get the optimal bit of gear, repeating the crafting attempt as many times as it takes."
- The paper raises FFXIV's progress/quality/durability procedure as the case of "mastery of randomness [that] is pleasing and powerful."

### My tally of their data (computed from the TSV, not printed in the paper)

All 64 systems. The corpus includes city building, character creators and drawing, not only item crafting:

| Dimension | Median | Systems scoring 0-19 | Systems scoring 80-100 |
|---|---|---|---|
| Variable Outcome | **0** (41 of 64 score exactly 0) | 51 | 4 |
| Recipe Definition | 75 | 12 (freeform builders) | 30 |
| Fidelity of Action | 50 | 18 | 7 |
| Player Expressiveness | 58 | 18 | 14 |

Only 8 of the 64 systems score 50 or more on Variable Outcome: Wildstar gear, Wildstar coordinated crafting, SWTOR crafting, Diablo II and III cubing, Terraria crafting (random modifier), Pokémon breeding and Lichdom synthesis.

**The item-crafting subset.** I picked the 28 systems that turn materials into items (WoW, Skyrim/Oblivion/Dragon Age crafting, Minecraft grid, Terraria, Stardew/Harvest Moon, Diablo cube and gems, FFXIV, Atelier, Cooking Mama, Lost in Blue ×3, EVE industry, Wildstar ×3, SWTOR, Kittens Game, Castleville, Lichdom synthesis, Knitting Sim). Across those 28:

- 26 of 28 (93%) have strongly defined recipes (Recipe Definition of 75 or more).
- 20 of 28 (71%) have low fidelity (25 or less): a menu or button.
- 20 of 28 (71%) have little or no variable outcome (15 or less); 14 score exactly 0.
- 23 of 28 (82%) have low expressiveness (25 or less).
- **19 of 28 (68%) combine a strongly defined recipe with a low-fidelity act. That is the "pick a recipe, press craft" pattern.** 14 of 28 (50%) are also deterministic.
- The exceptions with fidelity of 60 or more are FFXIV (70), Atelier (60), Cooking Mama (75), Lost in Blue (75), Wildstar coordinated crafting (75) and Knitting Sim (90).

The sample is biased *toward* interesting systems: the authors kept adding games "even capturing edge-case crafting systems." The share of menu-and-press systems in the general population of commercial games is therefore probably higher than 68%.

### Other analyses that give the same kind of evidence

- **Alexander King, "5 Approaches to Crafting Systems" (Envato Tuts+, 2015)**, https://code.tutsplus.com/5-approaches-to-crafting-systems-in-games-and-where-to-use-them--cms-22628a. This is a practitioner taxonomy, cited by DiGRA 2019:
  1. "Money by another name": fixed exchange (Skyrim smithing, XCOM, Terraria, Bioshock).
  2. "Find the recipe" (DA:I, Diablo III, WoW, Fallout). Its stated con is "can become a chore", with DA:I's 200+ schematics as the example.
  3. "Guess and see what sticks" (Skyrim alchemy, Diablo II cube, Amalur, ESO).
  4. "Made-to-order customization" (Monster Hunter, Mass Effect 3, DA:I, Skyrim enchanting).
  5. "Anything is possible" (Vagrant Story, Legend of Mana, Atelier, Morrowind spellmaking). This one is "very hard to design, implement, and test."

  King's own example lists put most mainstream AAA titles in types 1 and 2.
- **Sullivan, Salter & Smith, "Beyond the Recipe" (DiGRA 2019)**, https://dl.digra.org/index.php/dl/article/download/1858/1858 (extended abstract, full text read): "This aspect of material choice is missing from most craft systems in games, where materials are typically categorized to neatly fit into recipe definitions."
- **Matt Margini, "Against Crafting" (Kill Screen, 2016)**, https://www.killscreen.com/against-crafting/. Crafting is "spreadsheet management, data entry," "boring, because it's never more than a form of waiting," and "a form of friction that is never physical, only temporal." He exempts FFXI, FFXIV and SWG, where crafting has risk and skill.
- **Terry Barber, "Somehow the worst part of crafting games is the crafting" (PC Gamer, 2024-07-31)** (read via mirror https://gjos.pages.dev/posts/somehow-the-worst-part-of-crafting-games-is-the-crafting). Crafting is "reduced to an interface where there's nothing for me to actually do." He would "take a crafting game with a digital crank, truly." He calls the old Minecraft grid "a little puzzle unto itself," and says the recipe book's auto-fill killed it. He praises Potion Craft's crushing and stirring, Kynseed and Palia's cooking minigames as the "best crack at crafting in recent years."
- **Bryant Francis, "7 crafting systems game designers should study" (Game Developer, 2015)**, https://www.gamedeveloper.com/design/7-crafting-systems-game-designers-should-study. Most of the praise is for what crafting does *around* the act: scarcity tension in RE4/TLOU, economy and social roles in WoW/EVE, Witcher alchemy rituals reinforcing the world's rules, and Fire Emblem forging where the player sets Might/Hit/Crit/Weight and *names* the weapon.
- Bit-Tech says hunting basic items "turns your exciting adventure into glorified shopping": https://bit-tech.net/features/developers-heres-how-to-fix-your-stupid-crafting-system/1 (search snippet only).
- GDC talks exist on Witcher 3's crafting economy (Steinke, GDC Europe 2015), Astroneer's crafting overhaul (GDC Summer 2020) and CastleVille (GDC 2013): https://gdcvault.com/play/1026869/Mining-Your-Own-Design-Crafting. They are about economy and progression more than the act. I did not watch them.
- **Scale**: about 8,300 Steam games carry the "Crafting" tag: https://datahumble.com/tags/crafting.

---

## 2. Taxonomy of the craft act

For each type: what the player decides at the moment of crafting, time per craft, how it holds up after 100 crafts, and the evidence. "Prevalence" means my estimated share of item-crafting systems in commercial games that use this as their main act **(estimate, anchored on the DHQ tally and King's example lists)**. Types overlap: a system often combines one act type with a roll (g) or a queue (m).

### (a) Recipe menu + press craft ("shopping list")
- **Prevalence: about 55-70% (estimate)**; 68% of the DHQ item subset.
- **Examples**: Don't Starve item crafting, WoW, Skyrim smithing, Stardew, Valheim, Terraria, Monster Hunter, Dragon Age: Inquisition, Minecraft after the recipe book (memory for Valheim and MH).
- **Decision at the bench**: almost none. The decisions happen *before* the bench: which recipe to aim for, and which materials to go and get.
- **Time per craft**: 1-3 seconds.
- **After 100 crafts**: the act stays fast, so it never becomes a chore in itself. It becomes a chore when the *gathering* or the *gates* get long: Bannerlord stamina, DA:I's 200+ schematics, 22 potions to make one salt in Potion Craft (https://www.trueachievements.com/game/Potion-Craft/reviews).
- **Praise**: when the materials are trophies of upstream play, the list *is* the goal tracker. Monster Hunter's loop of hunt, break parts, forge is the series' identity (memory). Game Developer praises RE4/TLOU because scarcity makes each craft a tense trade-off.
- **Complaints**: Kill Screen, PC Gamer and Bit-Tech (above). King: "Money by another name" can feel "too shallow."

### (b) Shaped or shapeless grid
- **Prevalence: under 5% (estimate)**.
- **Examples**: Minecraft 2x2/3x3 grid, Terraria's predecessors, Unturned, Don't Starve crockpot (shapeless 4 slots), Diablo II Horadric Cube (shapeless).
- **Decision**: recall or discover a pattern. With a recipe book, the only task left is placing items.
- **Time**: 3-10 seconds.
- **After 100 crafts**: the pattern puzzle is solved once, then becomes motor memory. Mojang added the recipe book in 1.12 (2017) once the recipe count passed the point where memorizing was reasonable (https://sportskeeda.com/minecraft/how-unlock-recipes-minecraft, https://craftdex.net/ru/articles/the-recipe-book-and-unlocks).
- **Praise**: Game Developer praises the grid because the missing in-game recipe guide made players share knowledge. PC Gamer calls the grid "a little puzzle unto itself."
- **Complaints**: it is wiki-driven, and the discovery happens once.

### (c) Property or tag matching (parametric recipes)
- **Prevalence: about 10% (estimate)**, common for cooking and alchemy.
- **Examples**: BotW/TotK cooking, Skyrim alchemy (shared effects between ingredients), Don't Starve crockpot (tag fills), The Witcher alchemy (memory), Valheim food (memory), Monster Hunter Stories (memory).
- **Decision**: which of my many items fit the slots, and which to spend. Cheap fillers or rare items, which effect to stack. DHQ: the player "can see resources in the world as classes of ingredients connected by abstract properties."
- **Time**: 5-20 seconds.
- **After 100 crafts**: medium. Players settle on 3-5 known formulas. BotW's cooking was simplified on purpose to stay "easy and fun" (developer interview, https://www.zeldadungeon.net/breath-of-the-wilds-developers-explain-the-cooking-system-in-depth/). GameRant notes that recipes "become easy to remember the more that players cook" (https://gamerant.com/zelda-breath-of-the-wild-food-cooking-guide/). Skyrim alchemy gets exploited through the Fortify Alchemy and Enchanting loop (https://steamcommunity.com/app/489830/discussions/0/3196991412369592414).
- **Praise**: BotW cooking is one of the most-liked cooking systems because every pot is a small, legible experiment tied to the world (the cook-at-pot cutscene and jingle; memory for the jingle). Dal.ca: cooking "changes the entire combat system" (https://web.cs.dal.ca/~marzlin/tabea/blog/cooking-the-legend-of-zelda-breath-of-the-wild/index.html).
- **Complaints**: math exploits, and a one-at-a-time interface (memory: BotW lacks batch cooking).

### (d) Discovery by experiment
- **Prevalence: about 5% of systems as the core act (estimate). It is more common as a *first-time* layer** (Skyrim alchemy effects, King's "guess and see").
- **Examples**: Little Alchemy, Doodle God, Infinite Craft (an LLM produces the results; https://pcgamer.com/this-browser-based-endless-crafting-game-starts-you-off-with-fire-and-water-but-it-quickly-escalates-to-god-the-big-bang-and-yin-yoda), Potion Craft (route discovery), Skyrim/Amalur alchemy, Diablo II cube.
- **Decision**: what to try next.
- **Time**: seconds per try. Discovery takes minutes, repeats take seconds.
- **After 100 crafts**: low *as discovery*. Once everything is known, the act collapses into (a). Doodle God "revolves entirely around trial and error" and its charm "soon gives way to dull, repetitive play"; Pocket Gamer says it offers "nothing to keep you coming back" (https://www.pocketgamer.com/doodle-god/review/, https://www.windowscentral.com/windows-phone-xbox-live-review-doodle-god). Little Alchemy is wiki-solved, with cheat lists everywhere (https://screenwiseapp.com/guides/little-alchemy-game).
- **Praise**: the moment of discovery. Infinite Craft's shared "First Discoveries" went viral in 2024.
- **Complaints**: King says harsh penalties discourage experimenting, arbitrary combinations feel like guessing, and players look answers up.

### (e) Component or part assembly (made-to-order)
- **Prevalence: about 5-10% (estimate)**.
- **Examples**: Bannerlord smithing (blade, guard, grip, pommel), Holy Potatoes! A Weapon Shop, Monster Hunter Stories, Mass Effect 3 weapon mods, Fire Emblem forging (memory for MH Stories), Wildstar sub-components, SWG schematics with sub-components.
- **Decision**: which part goes in each slot, reading a live stat preview, plus naming the result in Bannerlord and Fire Emblem.
- **Time**: 20 seconds to 2 minutes.
- **After 100 crafts**: medium. Designing a weapon stays fun while new parts and new needs keep arriving. Once the optimum is known, players repeat a template. Bannerlord's act is liked, but its unlock grind and stamina are the most-cited complaints: one estimate is "750,000 tier 6 swords to unlock all the parts", and stamina "only refills in towns". Mods removing both appeared within days of release (https://steamcommunity.com/app/261550/discussions/0/2264689848035472610). Holy Potatoes, where worker stats and assigned stations set the weapon's stats, is reviewed as "simple and repetitive, engaging at first but tedious over time" (https://gamebrain.co/game/holy-potatoes-a-weapon-shop, https://www.cgmagonline.com/reviews/holy-potatoes-a-weapon-shop-pc-review).
- **Praise**: King says it offers "deep, rewarding customization," trade-offs add strategy, and crafting "can become a core mechanic." Game Developer singles out Fire Emblem's naming of forged weapons as a source of attachment.

### (f) Modification or enchanting of an existing item
- **Prevalence: about 25-35% of games with crafting have *some* modification layer (estimate)**; rarely the only act.
- **Examples**: Skyrim enchanting, Diablo II/III gems, sockets and runewords, Witcher 3 runestones (memory), Last Epoch forging, Monster Hunter decorations (memory), XCOM 2 weapon mods (memory).
- **Decision**: which item to invest in, which affix, and when to stop.
- **Time**: 5-30 seconds.
- **After 100 crafts**: high when it is deterministic and tied to a build goal, because each application is a build decision. Last Epoch's forging is praised as "deterministic and straightforward" compared with PoE and Diablo. Its Forging Potential cost is random, though, and that randomness is the contested part (https://www.gfinityesports.com/guides/last-epoch-crafting-explained, https://forum.lastepoch.com/t/i-dont-see-why-forging-potential-exists/49569).
- **Praise**: it upgrades loot that already has history. That keeps the point Margini makes about found items ("crafted items lose the context that makes found items memorable"): the item keeps its story.

### (g) Quality roll from skill
- **Prevalence: about 20-30% of systems have a skill-driven roll on top of (a) (estimate)**. In the DHQ data it is uncommon: 41 of 64 systems have no variable outcome at all.
- **Examples**: RimWorld (quality rolled from crafter skill; Legendary only from an Inspired Creativity inspiration, https://rimworldwiki.com/wiki/Bills), Dwarf Fortress (quality tiers, strange moods), SWG experimentation (resource quality caps results), Kenshi (memory), Ultima Online exceptional items (memory), WoW skill-up colors (DHQ).
- **Decision**: *who* crafts and *with what*, not *how*. RimWorld bills can restrict crafter skill ranges but cannot target output quality; a 2016 thread asking how to "keep crafting until minimum quality" was left unanswered (https://steamcommunity.com/app/294100/discussions/0/154642447920076979).
- **Time**: 0 seconds of player time. It is assignment plus waiting.
- **After 100 crafts**: high *as management, low as an act*. The fun is the emergent result: who made the masterwork, and the story. Dwarf Fortress moods (a dwarf grabs a workshop, demands materials, makes an artifact or goes insane) are a famous story generator. Artifacts are "120 times more valuable than base quality items" (https://dwarffortresswiki.org/Strange_mood).
- **Complaints**: no control. The RimWorld "Crafting Quality Rebalanced" mod exists to put minimum quality floors by skill (https://ludeon.com/forums/index.php?msg=419755).

### (h) Multi-step procedure: progress / quality / durability puzzle
- **Prevalence: about 2-5% (estimate)**, mostly MMOs.
- **Examples**: FFXIV, EverQuest 2 (counter "reactions" during a progress bar), Wildstar coordinated crafting (hot-cold grid), SWG experimentation points, Vanguard (memory for EQ2/Vanguard details; EQ2 praise in https://reddit.sentinel-team.org/posts/1sjxnt0/snapshots/2026-04-13T20%3A34%3A45.442612Z).
- **Decision**: one action per step, choosing from about 10-30 skills. Each spends durability and a CP resource and moves the progress bar or the quality bar. A random condition each step (Good/Excellent/Poor) changes the best move. The crafter's stats (Craftsmanship, Control, CP) set the budget, so **character and player skill both matter**.
- **Time**: 30 seconds to 2 minutes manually; seconds with macros.
- **After 100 crafts**: the community *solves* it. Solvers produce optimal rotations (Raphael XIV, Teamcraft's simulator and rotation finder: https://wiki.ffxivteamcraft.com/general-features/simulator), and players run them as macros. Players call levelling crafting "convoluted and boring to the point that I honestly don't even blame people for using plugins to automate" it (https://reddit.sentinel-team.org/posts/1v3t3sv/snapshots/2026-07-23T22%3A32%3A45.0003Z). Square Enix keeps the act alive by adding "expert" recipes with harsher random conditions that defeat macros (https://icy-veins.com/ffxiv/expert-crafting).
- **Praise**: "your successes or failures were truly your own" (Engadget 2013, https://www.engadget.com/2013-05-25-the-mog-log-final-fantasy-xiv-beta-phase-1-and-2-crafting.html); "crafting... has hands" (r/ffxivdiscussion, 2025). DHQ calls its mastery "pleasing and powerful." Kill Screen exempts it. MassivelyOP contrasts FFXIV's action-based quality with SWG's experimentation, which is "still just click-to-craft."
- **Mixed**: deep enough to be a hobby on its own, but heavy for players who want the item. Macros and quick synthesis (memory) exist because of this.

### (i) Execution minigame (timing, dexterity, motion)
- **Prevalence: about 3-5% of games with crafting, rising in cozy and life-sim games (estimate)**.
- **Examples**: Kingdom Come: Deliverance 1 and 2 alchemy and smithing, Fantasy Life (i), Cooking Mama, Dave the Diver, Palia cooking, Potion Craft grinding and stirring, Vintage Story voxel forging, Kynseed.
- **Decision**: mostly motor execution, with some sequencing in KCD alchemy (follow the steps in the book).
- **Time**: 30 seconds to 3 minutes.
- **After 100 crafts**: **low, and every major example ships or gets an escape hatch**:
  - KCD1 has the Routine perk to auto-brew potions already brewed once. KCD2 players say "I miss the... Auto Brew from KCD1" and share AutoHotKey scripts (https://kingdom-come-deliverance.fandom.com/wiki/Alchemy, https://steamcommunity.com/app/1771300/discussions/0/601895436993737915). KCD2 smithing draws "very slow and tedious minigame" complaints and requests for automation (https://steamcommunity.com/app/1771300/discussions/0/601895917151374123/?ctp=2).
  - Fantasy Life i reviews: "every crafting Life uses the same minigame," "sadly all the same" (https://www.dbltap.com/reviews/fantasy-life-i-girl-who-steals-time-review, https://gamingtrend.com/reviews/fantasy-life-i-the-girl-who-steals-time-review-get-a-life).
  - Vintage Story has a repeat-layer feature plus "Automatic Clay Former" and "Knapster" mods: "tired of endless clicking?" (https://mods.vintagestory.at/show/mod/48100, https://mods.vintagestory.at/knapster).
  - Dave the Diver: "consistently fun... can get repetitive," and staff hires absorb the load (https://www.thereviewgeek.com/davethediver-gamereview/).
- **Praise**: critics praise the *first* crafts as immersive. The Sixth Axis calls KCD2's heating and hammering "far more immersive and bespoke than a hasty QTE" (https://www.thesixthaxis.com/2025/02/03/kingdom-come-deliverance-2-review/), and PC Gamer wants "a digital crank."

### (j) Spatial puzzle or node grid
- **Prevalence: about 2% (estimate)**, concentrated in Atelier and its imitators.
- **Examples**: Atelier Sophie and Firis (shape-placing panel grid, memory), Atelier Ryza 1-3 (material loop node graph: fill element rings, unlock nodes, transfer traits), Atelier Yumia (memory), Mana Khemia (memory), Vintage Story (voxel target).
- **Decision**: which material goes on which node, managing element counts to hit quality thresholds and pass on chosen traits. **It is a real optimization over the materials you were dealt.**
- **Time**: 1-5 minutes.
- **After 100 crafts**: medium-high because it is *the* progression loop: better materials, then better traits, then better gear. It ships with skips. Ryza 3 adds Auto-Add (High/Low Quality), "great when you want to quickly make items" (https://progameguides.com/?p=558062), and the series has "recipe morph" chains (memory).
- **Praise**: reviews say synthesis has "always been something of a highlight" for the series (OpenCritic Ryza 3, https://opencritic.com/game/14460/atelier-ryza-3-alchemist-of-the-end-the-secret-key/reviews); Ryza 2's is "incredibly enjoyable to work with" (search snippets). DHQ calls it "extraordinary depth in its menus." King puts Atelier in "anything is possible."
- **Complaints**: too opaque for newcomers in older entries (memory). Grinding for traits.

### (k) Card, deck or ratio puzzle
- **Prevalence: under 2% (estimate)**. It is a newer indie pattern.
- **Examples**: Potionomics (hit the magimin ratio of A/B/C/D/E in the cauldron for the potion's tier; the selling is a card battle), Potion Craft (a 2D map route: each ingredient is a vector, and you navigate to an effect while avoiding bones), Strange Horticulture (identification, memory), Cobalt Core-style deckcraft (not crafting).
- **Decision**: choose inputs to hit a ratio or position under a capacity limit. **It is turn-based arithmetic.**
- **Time**: 30 seconds to 3 minutes.
- **After 100 crafts**: medium. Potion Craft's map is the praised core, and it is also the late-game complaint: "repetitive and grindy, especially in the late game" (https://gamebrain.co/game/potion-craft, https://vaporlens.app/app/1210320/potion_craft_alchemist_simulator). Saved recipes in the recipe book let you replay a solved route (https://potion-craft.fandom.com/wiki/Recipe_Book). Potionomics is 90% positive on about 6,900 Steam reviews and Metascore 80. Its complaints are about time limits and grind, not the brewing (https://clutchpoints.com/potionomics-review, https://gamebrain.co/game/potionomics).

### (l) Gamble or currency crafting
- **Prevalence: under 5% of games, but it dominates ARPGs (estimate)**.
- **Examples**: Path of Exile (orbs), PoE 2, Diablo III and IV enchanting/masterworking (memory for D4), Terraria reforging, Monster Hunter Wilds Artian weapons (https://pcgamer.com/games/action/monster-hunter-wilds-artian-weapon-crafting), Lichdom synthesis (DHQ variable outcome 85).
- **Decision**: which currency to spend on which item, and when to stop. Expected-value play.
- **Time**: 1-5 seconds per click, hundreds of clicks.
- **After 100 crafts**: it splits the audience. Enthusiasts call PoE1 "the deepest crafting system in any RPG"; others call PoE2 "gamble craft... odds many hundreds of times worse than POE1," and "only very rich high-end players do crafting" (https://www.pathofexile.com/forum/view-thread/3693744, https://www.pathofexile.com/forum/view-thread/3770834). Terraria reforging takes about 20 tries on average for a target prefix, and an Auto-Reforge mod exists (https://terrariaguide.pages.dev/guides/late-game/endgame-reforge-guide/, https://terraria.wiki.gg/wiki/Reforging). DHQ: variable outcome "doesn't actually improve the aesthetic diversity" and drives re-roll grinding.

### (m) Queued bills and automation
- **Prevalence: universal in colony and factory games, about 10-15% of crafting games (estimate)**.
- **Examples**: RimWorld bills ("Do until X", ingredient filters, skill ranges), Dwarf Fortress work orders (memory), Factorio and Satisfactory (memory), Oxygen Not Included (memory), EVE industry jobs (DHQ: real-time job lengths), Kittens Game, Song of Syx (memory).
- **Decision**: *policy*. What to keep in stock, from which inputs, by whom. Not per-item.
- **Time**: seconds to set up; it then runs.
- **After 100 crafts**: very high, because the player never does 100 crafts. They make one decision that covers 100. DHQ: "a crafter is creating an operation, rather than the items." Players praise production chains as a core pleasure of colony sims (memory, from general RimWorld reception). Complaints are about micromanaging bills, with mods like Better Workbench Management (https://rimworldwiki.com/wiki/Bills), and having no control over quality (g).

### (n) Other acts found
- **Free design and naming** (Fire Emblem forge names, Potion Craft custom labels, Spore, Scribblenauts' typed nouns): expressiveness without numbers.
- **Haggle or sell as the second half** (Recettear, Potionomics, Moonlighter): the craft is judged by a customer. DHQ notes that Recettear models customer reputation and that this space is "very under-explored."
- **Breeding as crafting** (Pokémon: DHQ variable outcome 85, expressiveness 65). Game Developer praises Pokémon for crafting that players "may not realize they are crafting at all."
- **Resource-quality crafting** (SWG): the *specific* lot of ore matters. "No two crafted items are exactly identical. The same sword schematic with different resource quality and different crafting skill produces dramatically different results" (https://swgr.org/wiki/crafting). This is the one major answer to DiGRA's "material choice is missing."
- **Conditions-based implicit recipes** (Terraria NPC housing, Viva Piñata): build freely, and the system recognizes the pattern afterwards (DHQ).
- **Tense in-world crafting** (TLOU, RE4): crafting in real time during danger, where scarcity is the design.

---

## 3. Direct answers

**What share of crafting systems are "pick a recipe and press craft"?**

Most of them. In Grow et al.'s own sample, which was chosen for diversity, 19 of 28 item-crafting systems (68%) are a strongly defined recipe with a low-fidelity act, and half of all 28 are also fully deterministic. 41 of all 64 systems have no outcome variation at all. The paper says strongly defined recipes are "so pervasive" that they define what people *call* crafting, and that crafting "almost always" falls under the workmanship of certainty. King's practitioner taxonomy puts the bulk of AAA titles in "money by another name" and "find the recipe". DiGRA 2019 says material choice is "missing from most craft systems." **My estimate for commercial games overall: about 60-75% are menu-and-press, with or without a skill or quality roll; about 10-15% add input choice (tags or parts); under 10% make the act itself a puzzle or minigame (estimate).**

**Is that what players find boring?** Yes, as an *act*, critics and players repeatedly call it boring: Kill Screen ("a form of waiting"), PC Gamer ("nothing for me to actually do"), Bit-Tech ("glorified shopping"), and King ("too shallow"). There is an important qualification. Menu crafting is *not* what players complain about most when the menu is the fast payoff of upstream play: Monster Hunter, Terraria and Diablo-style loot games. The complaints concentrate on:
1. Materials that are just currency ("money by another name").
2. Bloat: DA:I's 200+ schematics, and 22 potions to make one salt.
3. Gates: Bannerlord stamina and part unlocks.
4. Re-roll grinds: Terraria reforging, PoE2.

The verdict: a press-craft act is neutral if it is instant and the item is the trophy, and boring if it is where the game asks you to spend your time.

**Which types are praised as the fun part of a game?**
- **(h) procedure puzzles**: FFXIV is the most-cited "crafting is real gameplay" MMO, and Kill Screen and DHQ both exempt it.
- **(j) Atelier synthesis**: "always been something of a highlight."
- **(k) ratio and map puzzles**: Potion Craft's map is the praised core, Potionomics is 90% positive.
- **(c) BotW cooking**.
- **(e) part assembly**: Bannerlord weapon design, Fire Emblem naming.
- **SWG resource-quality experimentation** (n): repeatedly called the best MMO crafting.
- **(g) DF and RimWorld quality and artifact stories**: loved as *stories*, not as acts.

**Which are called a chore?**
- **(i) execution minigames after the first dozen**: KCD2 smithing, Fantasy Life i, Vintage Story clicking. Each grew an auto-skip.
- **(d) discovery** once it is solved.
- **(l) gamble crafting** for anyone short of currency.
- **(a) when it comes with timers, stamina or bloat**.
- **(h) when it is mandatory for levelling** (FFXIV players macro and bot it).

**The cross-cutting pattern: "solve once, then batch."** Every hands-on act that survives long play has an automation valve, whether shipped or modded:
- KCD1 auto-brew after the first manual brew
- FFXIV macros and quick synthesis
- Ryza Auto-Add
- Potion Craft saved recipes
- Vintage Story repeat layers and mods
- Terraria and Bannerlord mods
- Dave the Diver staff

The act players love is the *first* time they solve a craft, or the *high-stakes* one. The hundredth identical craft is wanted as one click or a standing order. Designs that keep the act interesting through 100 crafts do it by making **the inputs different each time**, rather than by making the motion harder:
- Atelier: dealt materials with traits.
- SWG: resource-quality lots.
- FFXIV: random conditions in expert recipes.
- Potion Craft: new ingredient vectors.

---

## 4. Verdict table

- **Fun@100**: fun after 100 crafts of that type, given the evidence above.
- **Text TB**: playable as a turn-based plain-text UI.
- **Crafter matters**: does the crafting character's skill or traits change the outcome or the option space?
- **Player matters**: does the player's skill or choice change the outcome?

| Type | Prevalence (est.) | Fun@100 | Text TB | Crafter matters | Player matters | Note |
|---|---|---|---|---|---|---|
| (a) Recipe menu + press | 55-70% | Low as act; neutral if instant payoff | Yes | Only if a roll is added | No (choice is upstream) | Fine as the repeat path |
| (b) Grid pattern | <5% | Low | Partly (grid as text is awkward) | No | Once (recall) | Solved by wiki or recipe book |
| (c) Tag/property matching | ~10% | Med | **Yes** (slots, tags) | Possible | Yes: input choice | BotW: kept simple on purpose |
| (d) Discovery by experiment | ~5% | Low after solved | **Yes** | Possible (hints by skill) | Yes, once | Good as a first-time layer |
| (e) Part assembly | 5-10% | Med (high while parts are new) | **Yes** (slot picks + stat preview) | Possible (Holy Potatoes, Bannerlord) | Yes | Naming adds attachment |
| (f) Modify/enchant existing item | 25-35% have it | **High** if deterministic + build-driven | **Yes** | Possible | Yes | Keeps found-loot history |
| (g) Skill quality roll | 20-30% | High as management, nil as act | **Yes** | **Yes, central** | No (assignment only) | Story generator (DF, RimWorld); needs floors |
| (h) Procedure puzzle (FFXIV) | 2-5% | Med: solved by community, then macroed | **Yes** (literally a turn sequence) | **Yes**: stats set the budget | **Yes** | Needs random conditions or dealt inputs to resist solving |
| (i) Execution minigame | 3-5% | **Low**; every example adds auto-skip | **No** | Partly | Yes (dexterity) | Out for us |
| (j) Spatial/node puzzle (Atelier) | ~2% | Med-high (progression loop) | Partly (node graph yes, shape grid awkward) | Yes (in some entries) | **Yes** | Shipped with Auto-Add |
| (k) Ratio / card / map puzzle | <2% | Med; late-game grind | **Yes** (ratio, card); partly (2D map) | Possible (Potionomics deck) | **Yes** | Needs saved recipes |
| (l) Gamble / currency | <5% (ARPG-heavy) | Splits audience; low for most | **Yes** | No | EV choice only | Re-roll grind |
| (m) Queued bills / automation | 10-15% | **High** (one decision covers 100) | **Yes** | Yes (who works) | Yes (policy) | Turn-based fit |
| (n) Resource-quality experimentation (SWG) | ~1% | High in an economy | **Yes** | **Yes** | Yes (pick lots) | Answers DiGRA's "material choice missing" |

**Reading for airaider (my inference, not a design ruling)**: our constraints are turn-based, playable as text, ~240 weeks, a squad whose crafter matters, and dealt loot and ingredients. The evidence favours:
1. Inputs that differ every time (dealt materials with stars, mods and tags), so even a short act is a new decision. This covers the (c), (f) and (n) family.
2. A crafter whose stats set the option space, as in (h) and (g).
3. A short turn-based act for craft-worthy pieces only.
4. Queued or repeat crafting (m), with recipes saved after the first solve, for everything routine.

Types (i), (b) and (l) are poor fits. A pure (a) act is acceptable only as the fast repeat path.
