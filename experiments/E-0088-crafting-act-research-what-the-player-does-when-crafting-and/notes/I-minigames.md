# I: The best-loved crafting minigames and interaction models

Agent I, E-0088, 2026-11-06. Web research plus my own knowledge. **(memory)** marks a fact I did not confirm on a fetched page in this session. Many wiki and press pages refused the fetch (fandom 402, PC Gamer truncated, Icy Veins, Gamer Guides and Massively OP 403). For those, only the search snippet or headline is cited. Several guide sites in the results looked machine-written and contradicted each other. I used them only where a better source agreed.

## 0. Short answer

Yes, there are crafting acts that players love and that are widely copied. In nearly every case the craft is **a short puzzle with a visible state, one decision per step, and a result you can trace to your own choices**. Nearly every one of them also lets a player who has mastered a recipe **skip it at the quality they already proved** (KCD1 Routine, the Potion Craft recipe book, FFXIV macros and Quick Synthesis, Fantasy Life's auto-craft, BioShock's auto-hack tool). Players hate a craft act for four reasons, in this order: it never changes after mastery, it cannot be skipped, there is no real decision in it (timing or button mashing only), and RNG overrides skill. The fun parts that survive translation to a turn-based text UI are FFXIV's resource rotation, Potion Craft's map, Atelier's placement and allocation, Potionomics' ratio fit, and Zelda's hidden-recipe discovery. The parts that do not survive are KCD's hand work, Fantasy Life and Spiritfarer's timing, Stardew fishing and Cooking Mama.

---

## 1. Game by game

### 1.1 Potion Craft: Alchemist Simulator (niceplay games, 2021-22)

**What the player does.** Every potion starts at the centre of an alchemy map. Effects sit at fixed spots on the map, and danger zones (bones/skulls) destroy the potion if the marker touches them **(memory)**. The press describes it this way: "Players don't pick ingredients from a list and click on a 'Craft' button. Instead, players carefully prepare and mix ingredients into their cauldron. The game uses an Alchemy Map... Every potion starts at the center of the map" ([Wikipedia via search](https://en.wikipedia.org/wiki/Potion_Craft)). Step by step:

1. **Choose a base**: water, oil or (later) wine. Each base is a different map with different effects ([Gamezebo maps](https://www.gamezebo.com/walkthroughs/potion-craft-maps/)).
2. **Grind** an ingredient in the mortar. Each ingredient carries a fixed path shape, and grinding lengthens the path it adds. "Just like espresso, the fineness of the grind matters!" (store copy, via [Vaporlens](https://vaporlens.app/app/1210320/potion_craft_alchemist_simulator.md)). Partial grinding is a real tool: "something that doesn't seem helpful if you fully grind it can be immensely so when partially ground" ([Steam discussion via search](https://steamcommunity.com/app/1210320/discussions/0/3105764536425529790)).
3. **Drop it in.** The path is appended to the end of the current path. It is drawn on the map as a dotted line, so you see the plan before committing.
4. **Stir.** The marker travels along the path, and it cannot go back. You can stop part-way.
5. **Add water** (ladle) to pull the marker straight back toward the centre. This is the fine-correction tool, used to slide onto an effect's exact spot for tier III ([search summary of guides](https://www.gamenguides.com/how-to-make-an-efficient-potion-in-potion-craft-alchemist-simulator)).
6. **Heat** (bellows) only matters inside vortex zones in the 1.0 maps. It spirals the marker in **(memory)**.
7. **Salts** are late-game correctors **(memory)**. Void salt walks the marker back along the path, Sun and Moon salt rotate the marker's orientation to match the effect icon's angle (orientation decides tier), and Life salt heals the damage from touching bones.
8. **Several effects:** stop on effect A, then keep moving to effect B. Strong multi-effect potions are route-planning problems **(memory)**.
9. **Bottle, label and icon** are cosmetic. Customisation was a top positive theme (~71% weight on Vaporlens).
10. **Sell** to a customer who asks for "something for X". A **real-time haggling bar** follows **(memory)**.

**Duration.** First brew of a new potion: about 1 to 5 minutes of planning and nudging. A routine potion: none. "Once you've brewed a potion, the book stores the recipe. Opening the book lets you brew a batch of 5 potions with a single click"; on 2.0 there are separate "brew 5" and "brew 1" buttons, and shift-click brews everything you can afford ([Steam threads via search](https://steamcommunity.com/app/1210320/discussions/0/597388807236533061); [Recipe Book wiki](https://potion-craft.fandom.com/wiki/Recipe_Book)). Book pages are limited and are extended by buying Enchanted Paper. A mod, "Brew From Here", lets a player resume brewing from a mid-recipe point ([Thunderstore](https://thunderstore.io/c/potion-craft/p/AndrewFahlgren/Brew_From_Here)).

**Skill versus luck.** Pure skill. The map is deterministic and the path preview shows the outcome before you commit. Luck lives only in which ingredients the shop stocks and what customers ask for.

**After 20, 100 and 300 crafts.** Vaporlens' review clustering gives "enjoyable brewing mechanics" ~95% weight and "repetitive late-stage gameplay" ~78% weight. It notes "players report fun from the start, but enjoyment drops after the first few hours", with ~10 h to endgame and ~30 h to completion ([Vaporlens](https://vaporlens.app/app/1210320/potion_craft_alchemist_simulator.md)). One review says it becomes "a real slog by the end when you need to make the advanced potions, salts and the Philosopher's Stone", and some late potions need 22 prerequisite potions (search summary of [TrueAchievements reviews](https://www.trueachievements.com/game/Potion-Craft/reviews)). In my reading the curve runs like this. Around 20 crafts, every potion is a fresh navigation puzzle and this is the peak. Around 100, the book handles repeats and fresh puzzles get rarer. The tedium comes from the real-time haggling, from walking ingredients through the shop, and from long prerequisite chains. The map itself is not the source. Players praise the map and blame the grind *around* it.

**Why it is loved.** (a) A spatial puzzle that is a metaphor for alchemy: ingredients literally push you somewhere. (b) The preview line makes planning possible, so it is a puzzle and not a dexterity test. (c) Every tool corrects a different error: grind is length, water is distance to centre, salt is angle, stopping the stir is truncation. (d) The output is visibly yours (bottle and label). (e) Once solved, it is automated.

**Where it grows tedious.** Long prerequisite chains, real-time haggling, recipe-book clutter (~5%), and mid-to-late potions that need precise drag work with the mouse. The founder said the game was partly inspired by KCD's alchemy minigame. He liked its "atmosphere" but "didn't like some control problems and the controls weren't flexible" ([Shacknews](https://shacknews.com/article/127752/how-kingdom-come-deliverance-influenced-potion-craft-alchemist-simulator)). So Potion Craft is, explicitly, KCD alchemy with the manual clumsiness replaced by a readable map.

### 1.2 Kingdom Come: Deliverance 1 (2018) and 2 (2025)

**KCD1 alchemy, step by step** ([KCD wiki.gg](https://kingdomcomedeliverance.wiki.gg/wiki/Alchemy)). You stand at a physical bench that holds a herbarium (recipe book), a shelf of bases, a cauldron, bellows, a sandglass, a mortar and pestle, and a distiller. You read a recipe written as prose ("pour wine, add two nettles, boil for one turn of the hourglass, grind belladonna..."). Then you do it by hand: pour the base, add herbs whole or ground, work the bellows, flip the sandglass, distil or not, and pour into a phial. "The recipe steps must be adhered to precisely." A deviation fails the potion and loses the ingredients. A perfect brew yields 3 potions. Each failed step costs a potion, and you get one free mistake (Trial and Error adds another). A wrong ingredient amount always fails.

**Mastery and skip.** KCD1 has **Routine I** (Alchemy 10): "auto-brew potions you've brewed before" one at a time. **Routine II** (Alchemy 13) makes autobrew yield 3. Autobrew gives about 10% of normal XP (wiki.gg). The lesson is explicit: hand-craft once to prove the recipe, then auto-craft it, at lower XP. Players called that perk the fix. "Alchemy can be a bit tedious till you reach level 10 though, at level 10 you can pick the 'Autobrew' perk which helps a lot". "It's too tedious to do it all again on subsequent playthroughs" ([Steam via search](https://steamcommunity.com/app/379430/discussions/0/600769217628790659)).

**KCD2 alchemy.** The same bench, with clearer cues (flame colour and sound for simmer versus boil), and hourglass flips timed against bellows pulls ([Sportskeeda](https://sportskeeda.com/esports/brewing-potions-kingdom-come-deliverance-2-explained)). The difference that matters: **KCD2 shipped without autobrew**, and players complained: "losing entire ingame days just to stock up on potions is annoying" ([Steam via search](https://steamcommunity.com/app/1771300/discussions/0/601896014188660587)). Mods answered: one removes the grinding, boiling and bellows ([Easy Alchemy](https://nexusmods.com/kingdomcomedeliverance2/mods/283)), another fast-forwards smithing and alchemy ([mod 575](https://nexusmods.com/kingdomcomedeliverance2/mods/575)). A PC Gamer headline: "After 75 hours, I finally cracked what I was doing wrong in KCD2's terribly explained alchemy system" ([PC Gamer](https://pcgamer.com/games/rpg/after-75-hours-i-finally-cracked-what-i-was-doing-wrong-in-kingdom-come-deliverance-2s-terribly-explained-alchemy-system)). Following the book literally "rarely gives you the strong potions", so knowing when to deviate is a hidden mastery layer (Steam via search).

**KCD2 blacksmithing** ([game-checklists guide](https://game-checklists.com/kcd2/guides/blacksmithing-guide/)). Pick a sketch you have read. Heat the billet in the forge with the bellows and judge the heat by glow colour, from dull red through orange to yellow and white. Move it to the anvil and hold-and-release to strike, aiming at rough spots. Clean hits give a deep clank and more sparks. Cover the whole surface. Reheat when it cools, then quench. About two minutes for a skilled player. Craftsmanship skill raises swing speed and unlocks higher quality tiers, and the top tier ("Martin quality") needs Craftsmanship 16. Henry's spoken comments warn that the piece is near ruin ([Sportskeeda](https://sportskeeda.com/esports/blacksmithing-kingdom-come-deliverance-2-explained)).

**Why KCD is memorable:** *diegetic procedure*. You read a medieval recipe and enact it with period tools, so getting it right feels like learning a trade, and the RNG is small. **Why it grows tedious:** the same dexterity-gated procedure every time, with no new decisions once known, and the sequel removed the skip. **Translatability:** low for the hand work. The structure transfers: **read a recipe, follow it, deviate knowingly for a better result, then auto-craft once proven.**

### 1.3 Final Fantasy XIV crafting (Disciples of the Hand)

**What the player does** ([Icy Veins basics via search](https://icy-veins.com/ffxiv/crafting-basics-in-ffxiv); [consolegameswiki](https://ffxiv.consolegameswiki.com/wiki/Crafting)). A craft has a **Progress** bar (must reach 100% or it fails), a **Quality** bar (sets the HQ chance, or a collectable's rating), **Durability** (35-80; most actions cost 10, and you fail if it reaches 0 before Progress completes) and **CP** (the resource that pays for buffs and better touches). Each turn shows a **condition** (Normal, Good, Excellent, Poor; expert recipes add Centered, Sturdy, Pliant, Malleable, Primed, Good Omen **(memory)**). The player picks one action per turn from about 30 **(memory)**: progress actions (Basic/Careful/Groundwork/Prudent Synthesis), quality touches (Basic/Standard/Advanced/Prudent/Preparatory Touch, Byregot's Blessing as the finisher), buffs (Veneration multiplies progress for 4 steps, Innovation multiplies quality, Great Strides doubles the next touch, Inner Quiet stacks up to 10 with each touch), durability tools (Waste Not halves the cost, Manipulation restores 5 per step, Master's Mend), openers (Muscle Memory, Reflect) and condition exploits (Tricks of the Trade restores CP on Good, Intensive Synthesis and Precise Touch only on Good or Excellent). The craft is a short **resource-scheduling puzzle**: buff windows, durability budget, CP budget, and the order of touches before the finisher.

**Duration.** An endgame craft is 15-25 actions, about 2.5-3 s each, so 40-75 s. In practice most are macros of up to 15 lines each **(memory)**.

**Skill versus luck.** Since the 2013 rework, actions "do something at a fairly reliable rate", and the design leaves you no longer "banged around unfairly by an uncooperative random number generator" ([Engadget, 2013](https://www.engadget.com/2013-05-25-the-mog-log-final-fantasy-xiv-beta-phase-1-and-2-crafting.html)). Luck survives only in the conditions, which *create* decisions: a Good turn means you spend your best touch now. Expert recipes amplify the conditions and "require dynamically reacting to conditions" ([consolegameswiki Expert](https://ffxiv.consolegameswiki.com/wiki/Expert_Recipes)).

**What the solvers did.** Teamcraft's simulator lets you paste a rotation and see the result of each step. It has a "safe mode" that treats any action below 100% success as a failure, so you can build a fully deterministic rotation. It exports and imports in-game macros and shares community rotations ([Teamcraft wiki](https://wiki.ffxivteamcraft.com/general-features/simulator)). The Raphael solver (2024) takes your stats and a recipe and "spits out a macro that is ready to use", ranking by quality reached and then by macro length ([r/ffxiv via search](https://reddit.birdcat.cafe/r/ffxiv/comments/1dwaisz/i_made_a_crafting_rotation_finder_raphael_xiv); [GitHub](https://awesome.ecosyste.ms/projects/github.com%2Fkonaeakira%2Fraphael-rs)). Normal recipes are effectively solved. A player designs (or downloads) a rotation once per recipe tier and stat breakpoint, then plays it as a macro. Normal crafting became "gear up, find the macro, press it". The real puzzle survives only where conditions are random (expert recipes), and solvers handle those poorly ("aren't aware of reliability issues with... primed or expert-recipe conditions"). Opinion on expert crafting is split: "Expert crafting is not fun. It's not difficult. It's not rewarding" versus players who enjoy it (SE forum threads via search, e.g. [thread](https://forum.square-enix.com/ffxiv/showthread.php?p=5382089)).

**Skip.** Out-levelled recipes finish in one step (an early-2013 change the press called "not nearly as frustrating"). Trained Eye gives instant max quality on recipes 10+ levels below you **(memory)**. Quick Synthesis batch-crafts normal quality without the minigame **(memory)**.

**Why crafters love it.** "The complex interplay between quality, durability, and progress meant that your successes or failures were truly your own" (Engadget 2013, via search). It is the only system here that a *combat-class player* recognises as a rotation: crafting has a skill ceiling. The love is for **the act of designing the rotation**, not for executing it a hundredth time. Crafters love the first solve of a new tier at patch launch, then macro it.

**Translatability:** the highest of any game in this survey. It is already turn-based, already a resource puzzle, and already printable as four numbers and a condition word.

### 1.4 Fantasy Life (3DS, 2012) and Fantasy Life i (2025)

The six crafting Lives share one minigame and differ only in stations and icons ("only the Alchemist and Cook minigames require rotating", [Gamer Guides via search](https://www.gamerguides.com/fantasy-life-i-the-girl-who-steals-time/guide/lives/all-lives/blacksmith-starter-guide)). A recipe is a chain of stations (furnace, anvil, whetstone). At each one you press, mash or hold in timing windows to fill a progress gauge before a timer ends, and bonus sparkles raise the grade **(memory)**. The outcome is mostly stats: "Your Crafting Ability overwhelmingly determines the outcome more than what buttons you press" (search summary). **Skip:** an auto-craft skill, with auto-crafted items always standard quality ([Gamer Guides via search](https://www.gamerguides.com/fantasy-life-i-the-girl-who-steals-time/guide/getting-started/introduction/crafting-system-explained)). The 3DS auto mode also cut XP. Players: "If you don't wanna do the mini game get the auto craft skill as early as possible." After many crafts: "more or less the same regardless of which type of crafting... the only thing that changing is the images" ([Steam](https://steamcommunity.com/app/2993780/discussions/0/596276591945850009)). The game is loved for its loop, not its minigame. **Transfers:** the auto-craft-at-standard-quality rule, not the act.

### 1.5 Dave the Diver (2023): Bancho Sushi

At night Dave picks the menu from the day's catch, hires staff by Cooking/Serving/Appeal stats and upgrades recipes with fish ([Boiling Steam](https://boilingsteam.com/dave-the-diver-review)). Service is real-time waiting, and cooking minigames appear only in set pieces such as the cook-offs **(memory)**. Reviewers found the sushi nights "slightly weaker" than diving ([search summary](https://punishedbacklog.com/dave-the-diver-review/)). **Lesson:** the satisfying decision is **upstream** (which catch goes on which dish, which recipe gets the scarce fish). That is a text-playable table. The real-time service is padding that staff automate away.

### 1.6 Spiritfarer (2020)

Each boat workshop has its own minigame: smithy (hammer), foundry (hold the heat in a band), loom (release as the shuttle crosses the beam), sawmill (trace a line) ([review summaries](https://gameinformer.com/review/spiritfarer/spiritfarer-review-the-long-way-home)). It is the clearest case of a minigame wearing out. GameSpot defends the variety, but Game Informer finds "simple button presses to work bellows, hammer glass, and crush seeds... boring, especially considering how often you need to repeat these tasks", and Edge says the appeal "wears thin through grinding repetition". There is no skip. **Lesson:** variety between stations does not save a repeated act with no decision. The exception is the kitchen, a no-minigame *discovery* system (combine ingredients, learn recipes, feed each spirit its favourite), which is remembered warmly **(memory)**.

### 1.7 Atelier Ryza 1-3 (Koei Tecmo/Gust, 2019-23)

**What the player does** ([official manual: flow](https://www.koeitecmoamerica.com/manual/ryza/en/4200.html), [basics](https://www.koeitecmoeurope.com/manual/ryza/en/4100.html)). Pick a recipe. The screen shows a **graph of Material Loops** (rings). Core loops (thick border) must be filled. Each material you place adds its **element value** (fire, ice, lightning, wind) and quality. Filling a loop to a threshold **unlocks adjacent loops**, and some unlock only with a set amount of a specific element. Loops raise effect levels, add quality, add trait slots, or (special loops) trigger a **Recipe Morph** into a different item. A **quantity cap** limits total materials, and it rises with alchemy level. Finally you **choose up to three traits** carried over from the materials you used. Auto-Add can fill a loop with your best or worst materials, but never the special loops.

**Duration.** 30 s to 3 minutes manual, seconds with auto-add. **Skill versus luck.** No execution RNG. The puzzle is knapsack-plus-routing: which material, how many, into which loop, so that the element thresholds open the loops you want before the cap runs out. The luck is in which materials (and which traits) you gathered.

**After many crafts.** Atelier players love it because a synthesis is where gathered materials with traits become a *built* item, and the hundredth craft is still different because the materials differ **(memory; general fan consensus)**. Endgame "trait transfer" chains are notorious homework (players follow wiki chains). Auto-add makes routine crafts one press. **Translatability:** high. A loop graph is a small table ("Loop 2: fire 4/6, unlocks Loop 4 (+1 effect level)"), and the decision is placement.

### 1.8 Potionomics (2022)

**What the player does** ([search summaries of guides](https://kosgames.com/potionomics-beginners-guide-33268/), [Steam](https://steamcommunity.com/app/1874490/discussions/0/3493130356490717216)). There are five magimin types (A-E). Each potion is defined by a **target ratio** (Health = 1A:1B). You pick a cauldron with a maximum ingredient count and a maximum magimin total, then add ingredients, each carrying amounts of some magimins. A ratio chart shows how close you are. "If the ratio isn't matched closely enough, no potion can be created". Near-perfect gives "Stable" and a quality bonus, while a far miss can cost a star. Total magimins set the star tier. Ingredient traits (taste, touch, smell, sight, sound) add or subtract value. The selling side is a **deck-building haggling** card battle against each customer **(memory)**.

**Duration.** 30 s to 2 minutes. **Skill versus luck.** Pure arithmetic optimisation under a capacity cap, with the market (what you can buy) as the luck. Players find exploits ("aim for 5 stars with stable ratio+ rather than perfection"). **Translatability:** native. It is numbers on a table. **Weakness:** once you know a strong recipe per tier you repeat it, so the game rotates ingredient availability to force re-solving.

### 1.9 Cooking Mama and Palia

Cooking Mama strings real-time gesture minigames (chop, stir, peel, fry) into a recipe: fun "in short bursts", but "there aren't too many ways to cut an onion", recipes reuse the same minigames, and failure is rare ([review summaries](https://gamesradar.com/cooking-mama-bon-appetit-review)). Palia copies it as a station chain under a 3-minute timer, with co-op as the hook ([TechRaptor](https://techraptor.net/gaming/guides/palia-cooking-guide)). **Lesson:** gesture minigames work as novelty, not as a 240-week routine. Not translatable.

### 1.10 Stardew Valley: crafting with no minigame; fishing as the minigame

Stardew crafting is a menu click, and nobody minds, because the decision lives in the economy **(memory)**. Fishing is the minigame: keep a real-time bar over a darting fish. Eric Barone: "a lot of people hate it, but I think it's fun", and it "starts too hard". A **Skip Fishing Minigame mod has almost 2.5 million Nexus downloads** ([PC Gamer](https://www.pcgamer.com/games/life-sim/a-lot-of-people-hate-it-but-i-think-its-fun-eric-barone-backs-stardew-valleys-fishing-minigame-but-does-admit-that-it-starts-too-hard); [VideoGamer](https://www.videogamer.com/news/stardew-valley-creator-admits-the-games-minigame-is-too-hard), via search). **Transferable idea** (not the dexterity): skill and gear **change the shape of the challenge**. Cork bobber and fishing level widen the bar, the trap bobber slows escape, and the treasure chest is an optional side objective. **Warning:** when a large share of players skip a minigame, it is one they wanted to skip.

### 1.11 Recettear (2007/2010) and Moonlighter (2018): pricing as the minigame

Recettear: the customer brings an item, you type a markup percentage, and they accept, counter or leave. Hidden bonuses reward pricing near the ideal and chains of first-try sales ([search summary](https://pcgamer.com/10-years-on-recettear-an-item-shops-tale-is-still-the-best-fantasy-shopkeeper-tycoon-game)). Moonlighter: shelf prices plus emoji reactions on four price bands. It is praised as "puzzle-like" ([Game Informer](https://gameinformer.com/games/moonlighter/b/playstation4/archive/2018/05/31/moonlighter-review-gameinformer.aspx)) and criticised because it "gets dull once you've discovered the perfect prices". **Lesson:** a hidden-value guess lasts only if the values move (demand, mood). It is text-native, though it belongs to selling, not crafting.

### 1.12 Monster Hunter: the forge is a menu and still loved

Pick a node on a weapon tree and pay materials. Trees open after you hunt the monster, so the loop is "check the recipe... hunt the relevant target, then return to the smithy" ([guide summary](https://jeu.video/en/guide/monster-hunter-rise-build-weapons-materials-progression)). Rise refunds materials on rollback. **Why it is loved without a minigame:** the craft is the *payoff of a goal the player chose and hunted for* (a rare drop such as a Rathalos Ruby **(memory)**). The decision (branch, armour skills) lives on the tree screen. **Lesson:** a one-click craft thrills when it ends a self-set quest and the choice before it is rich.

### 1.13 Dark Souls / Elden Ring: the upgrade as ritual

Bring stones to an anvil, pick a weapon, upgrade +1. Costs rise each level and stone tiers gate the bands ([GameSpot](https://www.gamespot.com/articles/elden-ring-how-to-upgrade-weapons/1100-6501026/)). Scarcity makes it a **commitment**: "every time I start a run... I struggle to upgrade even one weapon" ([search summary](https://www.gamesradar.com/games/action-rpg/elden-ring-shadow-of-the-erdtree-makes-one-change-to-weapon-upgrading-thats-so-good-i-want-fromsoftware-to-patch-it-into-the-base-game-immediately)). Dark Souls infusions add a fork **(memory)**. **Lesson:** with no minigame, a craft feels weighty when it is scarce, hard to undo and personal.

### 1.14 Zelda: Breath of the Wild / Tears of the Kingdom: cooking and Fuse

Cooking: toss up to 5 items into a pot, with no recipe list up front. Effects come from ingredient types (two different effect types cancel), potency and duration add up, and certain combos give named dishes **(memory)**. The developers made it simpler on purpose: "much more complex, but we wanted to make it easy and fun" ([Zelda Dungeon via search](https://www.zeldadungeon.net/breath-of-the-wilds-developers-explain-the-cooking-system-in-depth/)). Critics name a dominant strategy and sessions that are "long and infrequent", with effects hard to remember ([Dalhousie blog](https://web.cs.dal.ca/~marzlin/tabea/blog/cooking-the-legend-of-zelda-breath-of-the-wild/index.html)). TotK added cooking straight from a recipe log **(memory)**. Fuse (glue anything onto a weapon) is loved because anything combines, with visible and often funny results **(memory)**. **Lesson:** the fun is discovering a rule you can infer. After discovery, cooking is a menu, and the logged recipe removes the repeat labour.

### 1.15 No minigame at all: Dwarf Fortress, RimWorld, Kenshi, Wartales

Dwarf Fortress and RimWorld: queue work orders or bills, and quality comes from the crafter's skill plus RNG (RimWorld awful to legendary, DF up to masterwork) **(memory)**. The drama is *emergent*: a DF dwarf in a strange mood seizes a workshop, demands materials and makes a named artifact with a written description, and a RimWorld pawn with "inspired creativity" makes a guaranteed masterwork. Kenshi: research unlocks benches, and quality comes from skill and blueprints **(memory)**. **Wartales is not minigame-free**: its blacksmith has a short anvil minigame where you click each of four plates as a sparkle appears, and hitting all four gives a better chance of "Superior" ([search summaries of guides](https://itemlevel.net/wartales-how-to-craft-blacksmith-guide/)). Players report it as confusing and RNG-diluted: "you will have to forge a bunch of items before you get one superior. i think i had to do about 7-8" ([Steam via search](https://steamcommunity.com/app/1527950/discussions/0/596266163566101789)). **Lesson for a squad-management game:** the genre baseline is *no act at all*. Characters do the work, and story comes from **who** crafted and from rare events. That is our closest genre neighbour. Where a minigame was bolted on (Wartales), it was timing with hidden RNG, the worst combination.

### 1.16 Small skill games that do or do not last: lockpicking and hacking

- **Oblivion** pins (timing) and **Skyrim/Fallout 3-4** sweet-spot rotation: 5-20 s, one fixed form. "Anyone who's played a considerable amount of Fallout 3 or Skyrim is probably sick to death of this by now" (search summaries). Yet a writer who played the playable Museum of Mechanics: Lockpicking exhibit came away with "a renewed appreciation for Bethesda's lockpicking" ([PC Gamer](https://pcgamer.com/the-museum-of-mechanics-lockpicking-demonstrates-why-some-minigames-just-click), via search). They survive because they are **short**, **optional** (keys, magic) and **skill visibly widens the sweet spot**.
- **Fallout 3 / New Vegas terminal hacking (memory):** a screen of words, pick one, and the terminal answers "Likeness = 2/7". You have 4 attempts, and bracket pairs remove duds or reset attempts. It is **text-native, turn-based deduction** (Mastermind), Science skill gates the lock tier, and it lasts because every grid is new. It is the best existence proof in this list that a text skill game can survive hundreds of plays in a big RPG.
- **BioShock pipe hacking (memory):** a turn-ish routing puzzle. The game sells **Auto-Hack Tools** that skip it, an early "pay to skip once you are tired" rule.
- **Dishonored (memory):** no lock minigame at all. Safes open with codes found in the world, so the puzzle is exploration, not dexterity.

### 1.17 Other praised crafting acts

- **Star Wars Galaxies (2003-11).** Resources spawn with random stats (conductivity, malleability, flavour) that shift every few days, so crafters hunt spawns. At the end you **spend experimentation points** across the item's stats to "customize a weapon to client specifications". Materials set the ceiling ("you cannot craft past the ceiling set by your input materials"), and skill, stations and gear add points ([SWGR wiki](https://swgr.org/wiki/crafting); [Massively OP](https://massivelyop.com/?p=273601), via search). It is still the most-cited "best MMO crafting". Dissent: "it's still just click-to-craft." **Very text-friendly.**
- **Vanguard: Saga of Heroes (2007).** Stages (refining, finishing, assembly) spend an **action-point pool**. Random **complications** arise, and you pay points to counter them or let them play out, so each stage involves "risk and reward, much like traditional adventuring" ([Wikipedia](https://en.wikipedia.org/wiki/Vanguard:_Saga_of_Heroes); [Ten Ton Hammer](https://www.tentonhammer.com/guides/11-08-06-crafting-preview-pg-1), via search). Fans still ask new MMOs to copy it: "the most fun, challenging and creative" ([DevTrackers](https://devtrackers.gg/ashes-of-creation/p/7908ef3e-crafting-system)). EQ2 used similar counter-the-event crafting **(memory)**.
- **Puzzle Pirates (2003-).** Each trade is its own puzzle (alchemistry, blacksmithing, distilling, weaving), and "the quality of the labor you produce depends on how well you perform"; shoppes without puzzles get random quality ([YPPedia](https://yppedia.puzzlepirates.com/Official:Puzzles)). The puzzles are real-time, but the structure (each division its own puzzle, performance converts to grade) is the clearest precedent for **per-division craft acts**.

---

## 2. Synthesis

### 2.1 What the loved ones share

1. **A decision every step, made with visible state** (FFXIV's four bars and condition, Potion Craft's path preview, Ryza's thresholds, Potionomics' ratio chart). You can plan.
2. **Mastery is learning a system, not drilling a gesture.** Understanding buff windows, map geometry or loop thresholds transfers to new recipes. Gesture drills (KCD, Fantasy Life) stop teaching after a few crafts.
3. **Low execution RNG, randomness in the inputs.** Luck sits *before* the act (what you found, the condition of the turn) and the act is fair. Surviving randomness creates a decision (FFXIV Good, Vanguard complications), not a verdict (Wartales' hidden Superior roll).
4. **Short:** 30 s to 2 min for a new problem, zero for a solved one.
5. **The output is traceable to you:** HQ star, tier III, your label, your traits, your allocated stats.
6. **Mastery buys the skip at proven quality:** KCD1 Routine, Potion Craft's book, FFXIV macros, Quick Synthesis and Trained Eye, Fantasy Life auto-craft, TotK recipe log, BioShock auto-hack. Removing the skip (KCD2) or never offering it (Spiritfarer) draws the worst reception.
7. **New inputs keep it fresh.** Material variety (Ryza, SWG) and requests (Potion Craft) make the hundredth craft a new problem. With fixed inputs the act gets solved, then macro'd or modded away.

### 2.2 What makes the hated ones hateful

Repetition without a new decision (Spiritfarer, Cooking Mama, Fantasy Life, KCD after level 10). No skip (KCD2, Spiritfarer, Stardew's 2.5 M-download skip mod). Execution only, with no decision (timing bars, mashing). RNG overriding skill (Wartales, pre-2013 FFXIV). Length and chains (Potion Craft's 22-prerequisite potions, KCD2 "losing entire in-game days"). Badly taught rules (KCD2 alchemy, Wartales' timing cue). A hidden value that, once learned, stays solved (Moonlighter prices).

### 2.3 Which fun survives a turn-based, text UI

| Source | Survives? | Why |
|---|---|---|
| FFXIV synthesis rotation | Yes, fully | Already turn-based numeric state + action menu |
| Vanguard/EQ2 complications | Yes | Event + choose a counter, a pure decision |
| Potion Craft map | Yes, with care | Deterministic vectors; needs a small printed grid or coordinate table |
| Atelier loops / SWG experimentation | Yes | Placement and point allocation are tables |
| Potionomics ratio | Yes, natively | Arithmetic on a table |
| Zelda discovery / Fallout terminal | Yes | Inference from text feedback |
| Recettear pricing | Yes (selling, not crafting) | Typed number + reaction |
| KCD procedure | Partly | The "read a recipe, deviate knowingly" structure survives; the hand work does not |
| Fantasy Life, Spiritfarer, Cooking Mama, Stardew fishing, Wartales anvil, lockpicking | No | The fun (if any) is dexterity |
| Monster Hunter / Elden Ring | Yes, as framing | One-click craft at the end of a self-chosen goal; scarcity and commitment |

### 2.4 Text-UI flows (concrete)

**A. "Forge rotation" (FFXIV + Vanguard), 4-6 turns.**

```
FORGE: Steel longsword  | smith: Brannoc (Smithing 6, talent: Patient Hand)
Progress  0/100   Quality 0/80   Heat 40   Focus 12
Condition: STEADY
  1 Draw out     +30 progress, -10 heat
  2 Fold         +20 quality, -10 heat, 2 focus
  3 Planish      +35 quality if quality>0, -10 heat, 4 focus
  4 Reheat       +20 heat, 1 focus
  5 Temper       next 2 quality actions x1.5, 3 focus
> 5
```
Each turn prints the bars and a condition (STEADY / HOT: next action x1.5 / FLAWED: a complication, "a cold shut forms: spend 3 focus to fix, or accept -1 quality tier"). The craft ends when Progress reaches 100 (success, quality tier from the Quality bar) or Heat reaches 0 (botch: item at one tier lower, materials kept or lost by rule). There are 4-6 turns, about 30-60 s.

**B. "Map brew" (Potion Craft), 3-5 additions.**

```
BREW on oil base. Target: Fire Resist II at (4,-3) +/-1   Bones at (2,-1),(5,0)
Marker at (0,0)
Ingredients (dx,dy per grind level):
  a) Ember root   whole (2,0)  ground (4,0)
  b) Ash moss     whole (0,-2) ground (0,-3) bends +1 x at end
  c) Salt (moon)  rotates heading 45 deg
Water: move 1 step toward centre (free, 3 uses)
> b ground
Marker path (0,0)->(0,-3)   preview, not stirred. [s]tir full / [s2] stir 2 / [u]ndo
```
The craft ends with "bottle" when the marker sits inside an effect's ring. Tier comes from the distance to the centre (and the heading, if salts are on). There are 3-5 additions, about 45-90 s. A small ASCII grid can be printed for clarity, and the GUI draws the curve.

**C. "Loop placement + allocation" (Ryza + SWG), 2-3 decisions.**

```
SYNTHESIS: Field ration (Cooking)   capacity 5 items
Loop A core   [salty 0/2]  -> fill to make it
Loop B        [hearty 0/3] -> +1 heal tier, opens Loop D
Loop C        [spicy 0/2]  -> trait slot
Loop D (locked) [sweet 0/2] -> morph into "Feast ration"
Your ingredients: jerky(salty 2,hearty 1) turnip(hearty 2) chili(spicy 2,★3) honey(sweet 2)
> jerky A, turnip B, honey D, chili C
Then: 4 experimentation points: Heal / Duration / Shelf life / Morale
> 2 heal, 2 morale
```

**D. "Ratio fit" (Potionomics), 1 screen.** Target ratio, capacity and the ingredients' tag values are printed, the player picks a multiset, and the game prints the deviation and the star tier. This is best for cooking with tags.

---

## 3. Recommendation: four candidate craft acts

The common rule for all four, taken from every loved precedent: **the first craft of a recipe at a new quality band is played. After that, "Repeat best" makes it in one click at the best quality you have proven with these input classes. Playing it again is optional and only pays off when the inputs are better or different.** That is KCD1 Routine plus Potion Craft's book, without KCD's XP penalty (or with a small one, see the failure modes).

### 3.1 Forge rotation: smithing, tailoring, carpentry

- **Steps:** 4-6 turns. **Time:** 30-60 s.
- **Decision that matters:** sequencing a fixed budget. Spend Heat (durability) and Focus (CP) on progress versus quality, when to buff, and how to answer the condition or complication of the turn.
- **Skill and talent change the options:** skill tiers *add actions* (Smithing 3 unlocks Temper, Smithing 6 unlocks a Planish that scales with prior folds) and raise the Heat and Focus pools. Talents add a *unique* action or rule: "Patient Hand: Reheat costs no Focus"; "Brute: Draw out +50 but -15 heat"; "Lucky Forge: HOT appears twice as often". A loot material's skill mods can add a material-specific action ("Starsteel: Quench once for +20 quality"). So different crafters genuinely play differently, and the squad-building angle shows up inside the craft.
- **Master one-click:** a solved sequence is saved per recipe+material class and replayed. "Repeat best" uses the recorded result if the inputs are the same class or better. A master (high skill) also gets the FFXIV out-levelled rule: recipes far below their skill finish at max quality automatically.
- **Failure modes:** (a) a solver-style dominant opener, which is FFXIV's fate: mitigate with dealt conditions and material-specific actions so the best sequence differs by input, while accepting that routine crafts get automated (that is fine). (b) Too many actions for a text menu: cap at 5-6 shown per turn. (c) Complications that feel like the Wartales hidden roll: always show the odds and the choice. (d) The same act for three divisions feels samey (the Fantasy Life complaint): give each division one signature resource (tailoring "Tension", carpentry "Grain" that restricts which actions are legal).

### 3.2 Map brew: alchemy

- **Steps:** 3-5 additions plus "bottle". **Time:** 45-90 s, and more for multi-effect potions.
- **Decision that matters:** route planning. Which ingredient, how fine, how far to stir, when to spend water or a salt, how to dodge the bone zones, and whether to stop at tier II or risk a detour for tier III or a second effect.
- **Skill and talent change the options:** skill unlocks finer grind levels (more vector lengths), more water uses and salts. Talents reshape tools ("Steady Hand: stir in half-steps"; "Bonewise: may touch one bone zone"). Ingredient star and level scale the vector length, so better loot literally reaches further. Bases (water, oil, wine) are new maps unlocked by division progress.
- **Master one-click:** the recipe book records the exact path and brews 1, 5 or all from it when the same ingredients exist (Potion Craft's actual rule). A substitute ingredient with a different vector forces a re-solve or a lower tier, and that is where repeat brewing stays interesting.
- **Failure modes:** (a) the text representation of curves is the hardest of the four. Keep vectors straight or single-bend, and use a coarse grid (about 15x15). (b) Long prerequisite chains (Potion Craft's slog): no chains beyond one intermediate. (c) Once the map is learned it is solved, so new bases and new effects must arrive over the 240 weeks, or the book takes over (that is acceptable). (d) Overlap with D-0393's tag-rule recipes: the map must *be* the tag rule (tags are vectors), not a second system.

### 3.3 Loop placement + allocation: cooking (or any division as the cheap act)

- **Steps:** 2 decisions (place ingredients into 3-5 loops, then spend 3-6 points). **Time:** 20-45 s.
- **Decision that matters:** knapsack under a capacity cap. Which dealt ingredient fills which loop so that thresholds open the bonus or morph loop, then which stats get the points.
- **Skill and talent change the options:** skill raises capacity, reveals hidden loops, and adds experimentation points. Talents add loop rules ("Spice Hand: spicy counts double in trait loops") or unlock a morph target. Ingredient tags and stars are the element values, so the dealt materials drive variety (as in Ryza and SWG).
- **Master one-click:** auto-add best (Ryza) plus the last allocation. The default is good; the played version is better by a step.
- **Failure modes:** (a) auto-add being as good as playing, which leaves no reason to play: auto-add should fill core loops only and leave the morph and trait loops to the player. (b) Trait-transfer homework chains (Atelier endgame): keep traits one hop. (c) An allocation with an obviously best answer: tie the stats to the *request* (this customer or quest wants duration, not potency).

### 3.4 Recipe discovery (any division, only for new recipes)

- **Steps:** 1-4 tries, each one combination. **Time:** 15-60 s per try, rare by design.
- **Decision that matters:** inference. You propose ingredients or parts and get textual feedback ("close: the fire is right, the base is wrong"; a Fallout-style "2 of 3 tags match"). It ends in the named recipe, which the AI names per D-0393.
- **Skill and talent change the options:** skill shows more feedback per try (how many tags match, then which). Talents give a hint ("Old Cook's Nose: one tag revealed"). The crafter's background can reveal a regional recipe outright.
- **Master one-click:** once discovered, the recipe goes in the book. This act never repeats per recipe.
- **Failure modes:** (a) guesswork without inference (the Zelda criticism that effects are hard to remember): feedback must narrow the space. (b) Wiki-solved, since a fixed recipe list gets looked up: deal or seed recipes per campaign. (c) Wasting scarce materials on tries: failed tries return a weak generic item rather than nothing.

### 3.5 Where the time goes

At ~15 minutes per week of planning, a played craft must be rare and chosen. Most weeks: a few one-click "repeat best" crafts plus at most one or two played acts, when a new recipe, a better material or a demanding request appears. That matches how the loved games are actually played after 100 crafts: the act is the *first solve*, and everything after is the book.

## 4. Failure modes common to all four

1. **Players skip it entirely** (the Stardew 2.5 M-download lesson). Acceptable *if* the skip is honest ("repeat best"). Fatal if the played version is mandatory for every item.
2. **Solved and macro'd** (FFXIV). Unavoidable for fixed inputs. Varying dealt inputs and per-crafter actions keep new solves coming. Do not try to stop the automation.
3. **Samey across divisions** (Fantasy Life). Use different acts per division family (rotation for metal, cloth and wood; map for alchemy; loops for cooking), or one engine with a signature resource per division.
4. **Hidden RNG verdict** (Wartales). Show every probability. Randomness only in the inputs and the condition of the turn.
5. **Text clutter.** Each act must fit one screen of 8-12 lines with numbered choices. The GUI may draw curves and rings but must never show information the text lacks (text-UI parity).
6. **XP versus skip tension.** If played crafts give much more XP (KCD1: autobrew gets ~10%), players feel forced to play every craft to level. Give the played act a *quality* reward and keep the XP equal or nearly equal.
