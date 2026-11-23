# E-0395 research: places, unit credit, the quest board and juice

Research only (web and decompiled code, 2026-11-23; an Opus research agent). It builds on E-0385 (what makes a watched fight satisfying: tiered hit-stop, hit words, Break, the result card) and E-0389 (sprite decoration: flash, tint, aura, dissolve, impact stamps, numbers). Nothing here repeats those. Read them first.

**Tags.** **[E]** means a cited source says it. For Slay the Spire and Darkest Dungeon the "source" is often the shipped or decompiled code, which is hard data. **[R]** is my own reading, from knowing the games or inferring from the sources. Many fan wikis (Bulbapedia, Fandom, the XCOM wiki) blocked fetching, so some well-known facts are [R].

**The short version.**
1. **Places are kits, re-rolled per room.** Slay the Spire builds every Act 1 room from one atlas: a background, a middle layer, three wall pieces in about four combinations, a ceiling with 6 optional overlays, torches placed to fit, and a random faint colour tint. It re-rolls all of that at every room. Darkest Dungeon gives each region 7-10 corridor wall tiles, one far layer, one middle layer, top and bottom foreground strips and a few named room walls. That is about 15-20 images per region, for a whole game's worth of rooms.
2. **Credit is shown three times:** at the moment it happens (a word and an icon on the unit), when it builds up (a bark, a banner), and after the fight (a recap with per-unit numbers). The games that make units matter do all three. Most autobattlers stop at the first.
3. **A quest is an object with a fixed info order:** threat as a colour or skulls, the target's face, the length, the reward as icons, and the boss visible from the start. The send-off and the return are staged beats, not menus.
4. **Juice for few-frame sprites is timing:** hold the wind-up, lunge, an impact frame, a tiered freeze, knock-back, and a death that leaves something behind. The art supplies poses. Code supplies when they play.

---

## 1. Games list

| Game | Informs |
|---|---|
| Darkest Dungeon (2016) | A (corridor tiles, room walls, layers, curios), B (barks, the resolve check splash, crit zoom), C (quest card, provisions, debrief), D (corpses that hold the rank) |
| Darkest Dungeon II (2023) | A (biomes tied to foe factions, the horizon), B (relationship barks), C (the stagecoach send-off) |
| Slay the Spire (2019) | A (per-room re-rolled scene kits, act tint), C (map icons, boss visible from the start), D (1.8 s death fade, boss-death stinger) |
| Legend of Keepers (2021) | A (a straight line of rooms, side view, heroes walk room to room: the closest format to ours) |
| Banner Saga (2014) | A (up to 160 parallax layers, baked lighting, caravan travel scroll) |
| Battle Brothers (2017) | A (battle map from the world tile, camps and graveyards), C (contract skulls, negotiation, the engage screen) |
| Pokémon (Gen 3+) | A (about 10 battle terrains keyed by tile type, time-of-day variants from Gen 4, ground bases under sprites) |
| Fire Emblem Heroes / GBA | A (battle backdrop picked by the target's tile), D (crit cut-in) |
| Octopath Traveler (HD-2D) | A (flat sprites in a lit diorama, a point light per effect) |
| Hades (2020) | A (one strong palette per biome), C (door icons that show the next room's reward), D (last-kill slow-mo, in E-0389) |
| Kingdom Two Crowns (2018) | A (one continuous side-view strip, day-night and weather grading) [R] |
| Loop Hero (2021) | A (the player builds the place), B (small icons are easy to miss, per E-0385) |
| Cult of the Lamb (2022) | A (procedural room-to-room biomes) |
| TFT | B (combat recap: damage dealt, taken and healing per unit) |
| Backpack Battles / The Bazaar | B (items fire visibly, per-item stats after the fight, in E-0385) |
| Overwatch | B (Play of the Game: an automatic highlight picked from many variables) |
| XCOM: EU / XCOM 2 | B (nickname at Sergeant, kill and mission counts, memorial wall), C (operation names, choose 1 of 3 Guerrilla Ops, squad walk-in, debrief) |
| Wildermyth (2021) | B (gear, scars, transformations and age shown on the hero; comic panels cast with your heroes) |
| RimWorld | B (tales: events become art descriptions that name the colonist) |
| AFK Arena / Epic Seven / Arknights | B (ultimate gauges, time stops for the ultimate, an off switch for skill videos) |
| Monster Hunter | C (quest board fields: stars, target, locale, time, reward) |
| Into the Breach / FTL | C (each region's reward shown before you pick it) |
| Dragon Age: Inquisition | C (war table: send an advisor, wait, collect a report) |
| Fallout Shelter | C (exploration log of a dweller you don't control, loot handed over on return) |
| Vlambeer (Nuclear Throne talk), deepnight (Dead Cells designer's demo), Sakurai, Juice It or Lose It | D |

---

## 2. Area A: places and backgrounds

### Darkest Dungeon 1: a small kit per region
- **What a region is made of. [E]** A fan reimplementation that reads the real install lists each zone's art: numbered `corridor_wall` tiles, named `room_wall`s, `final_room_wall`s (one per boss or quest plot, then a generic one), one `corridor_bg`, one `corridor_mid`, `foreground_top` and `foreground_bottom`, a `corridor_door`, an `endhall` and an `entrance_room_wall` ([ZoneArt.cs](https://github.com/Stephane-Dedu/Darkest2in1/blob/main/src/DarkestDungeon3.Core/Dd1/ZoneArt.cs)). Wall counts differ per zone: "the Ruins 00-06, the Weald 01-10". The Necromancer's boss room reuses the Ruins' "library" room wall ([tests](https://github.com/Stephane-Dedu/Darkest2in1/blob/main/tests/DarkestDungeon3.Core.Tests/ZoneBossArtTests.cs)).
- **Sizes. [E]** Hallway tiles are 720x720 and room walls are 1920x720. All are PNGs ([Steam modding thread](https://steamcommunity.com/app/262060/discussions/4/1741106440019366509)).
- **How a corridor is built. [E]** The game lines wall tiles up side by side into one long strip and scrolls the far and middle layers behind it at their own speeds. Modders note that a 1-pixel misalignment shows a seam once the tiles are joined. One mod adds animated clouds to the corridor middle layer and fog to the foreground ([mod comments](https://steamcommunity.com/sharedfiles/filedetails/comments/1434609021)). Modders also say rooms are "fixed" by the map, so adding room art means editing the map.
- **[R] Why it works.** About 15-20 images per region give hundreds of corridors. The wall tiles are the variety. The far and middle layers set the mood once. The foreground strips frame the screen and hide the edges. Curios (shrines, sacks, bookcases) are props placed on the corridor, and they double as places where something can happen.
- **Torchlight changes the place. [E/R]** Torchlight is a meter: bright is safer but pays less, dark is riskier and pays more ([wiki glossary](https://darkestdungeon.wiki.gg/wiki/Glossary)). A community mod notes that dark runs give "a somewhat bland looking color palette" ([gamewatcher](https://www.gamewatcher.com/mods/darkest-dungeon-mod/fully-lit-darkness)). [R] One grade (light radius and saturation) changes every room at no art cost, and it tells you the danger level.

### Darkest Dungeon II: the biome is the foe faction
- **[E]** Each biome is themed to "express different emotional responses to the end of the world", and each has its own monster faction tied to its environment: burning cities with melted-flesh fanatics, gluttonous farmlands with the Harvest Child, forests with moss-and-bone soldiers. Seeing the horizon was "integral to the sense of scope and aspiration" ([Game Developer](https://gamedeveloper.com/design/how-a-theme-of-a-road-trip-from-hell-would-shape-darkest-dungeon-ii)). The road is narrow and forks, which NME compares to Slay the Spire ([NME](https://www.nme.com/features/darkest-dungeon-2-how-redhook-studios-are-reinventing-their-roguelike-classic-3085987)).
- **[R]** The place and the foes say the same thing, so a glance at either tells you where you are. The Mountain stays on the horizon all run, so the goal is always visible.

### Slay the Spire: every room re-rolled from one atlas (decompiled code)
- **Act 1 (`TheBottomScene`). [E]** Layers in draw order: `bg`, fog particles, `mg`, then three wall pieces (`midWall`, a hollow wall `mod2`, a left wall `mod1`) shown in about four combinations. Then a `ceiling` with six `ceilingMod` overlays, each on or off at random (64 combinations). Torches are placed to fit whichever wall combination came up, with fixed coordinates per combination. Torch and flare colour is green or normal at random. A random faint colour wash goes on top (red 0-0.05, green 0-0.2, blue 0-0.2, drawn additively). Then dust particles and one `fg` layer. All of this re-rolls in `nextRoom()`, at every room. Event and rest rooms clear the torches. A boss room silences the music ([TheBottomScene.java](https://github.com/Li-Binghui/MySlayTheSpire/blob/main/src/main/java/com/megacrit/cardcrawl/scenes/TheBottomScene.java)).
- **Act 2 (`TheCityScene`). [E]** Two backgrounds with glow layers, a floor, a ceiling, a wall, chains, five pillars, a throne, two middle layers and a foreground that can hide a window. Flies on or off, blue or not. The overlay tint is 0.8-0.9 and "dark day" comes up a third of the time. Act 3 (`TheBeyondScene`) has 2 backgrounds, 4 middle pieces, 4 ceiling, 5 floor, 5 "i" and 5 "s" pieces. A rarer alternate background shows 20% of the time, and the tint alpha is 0-0.2.
- **[R] The lesson.** About 15-30 pieces per act, all drawn to fit one fixed frame. Random on/off toggles plus a tint plus particles make rooms feel different with no new art. The characters always stand on the same floor line, so nothing has to be fitted per background.

### Legend of Keepers: our format, and its warning
- **[E]** The dungeon is "rooms connected in a straight line": two monster rooms, two trap rooms, a spell room and the boss room, which is always last. The rest shuffle each run. Reviewers praise "evocative backgrounds, unit sprites loaded with character, and gruesome deaths", but also say "rooms are stationary and most fights feel the exact same". These quotes come from search excerpts of a set of reviews; the sites blocked fetching, so I could not tie each quote to one site ([TechRaptor](https://techraptor.net/gaming/reviews/legend-of-keepers-review), [CogConnected](https://cogconnected.com/review/legend-of-keepers-review/), [Softpedia](https://www.softpedia.com/reviews/games/pc/legend-of-keepers-review-532764.shtml), [Prima](https://primagames.com/reviews/legend-of-keepers-review)).
- **[R]** The format matches ours: a side-view line of rooms, watched. Its weakness is that every room looks and plays the same. Variety has to come from the room's kind and its set piece, not only from re-rolled props.

### Banner Saga: depth from many layers, light baked in
- **[E]** "Nothing in The Banner Saga is painted flat, it's all bits and pieces so that we can move them against each other". Files reach 160 layers, "and since we control which layers are actually parallaxing, we can bake in lighting and shadows". A travel scene with a tiny caravan takes "a couple of weeks", each one hand drawn ([GameBanshee art blog](https://gamebanshee.com/news/108934-the-banner-saga-art-blog-on-combat.html)). Its background artist says details should sit "close to the battle zone, but they should not conflict with the characters" ([80.lv](https://80.lv/articles/the-banner-saga-background-artist-interview)).
- **[R]** The caravan scrolling across the land is the travel. No map screen is needed for the feeling of a journey.

### Battle Brothers, Pokémon, Fire Emblem: the backdrop comes from where you are
- **Battle Brothers. [E]** Battle maps are "randomly generated factoring in the place on the worldmap where the combat was initiated". A forest tile gives a map with lots of trees ([official](https://battlebrothersgame.com/tactical-combat/)). Locations add their own pieces: graveyards, ruins and camps. Small camps are "a loose collection of bedrolls around a campfire". Big camps have palisades, and camps in swamps sit on dry patches. Fortifications show in the world-map tooltip and on the engage screen before the fight ([Dev Blog #135](https://battlebrothersgame.com/?p=26041)).
- **Pokémon. [E]** The Gen 3 code has about ten battle terrains (grass, long grass, sand, underwater, water, pond, mountain, cave, building, plain), chosen from the map tile ([PokéCommunity](https://www.pokecommunity.com/threads/editing-battle-backgrounds.419571/)). From Gen 4 the time of day also changes the backdrop ([Bulbapedia](https://bulbapedia.bulbagarden.net/wiki/Battle_Environment)). [R] Each Pokémon stands on an oval "base" (grass, sand, water), which grounds any sprite on any backdrop.
- **Fire Emblem Heroes. [E]** "The background displayed depends on the cell where the targeted unit is located": forest, sea, river, lava, desert, bridge ([FEH wiki](https://feheroes.gamepedia.com/File:BG_CastleJP.png)).
- **[R]** For decades JRPGs have used about 10-50 terrain backdrops for hundreds of places. Players accept "a forest fight looks like the forest backdrop" without complaint.

### Octopath (HD-2D), Hades, Kingdom, Cult of the Lamb
- **Octopath. [E]** Flat pixel sprites stand in a 3D diorama, and a point light fires with each battle effect so characters cast shadows ([Unreal](https://www.unrealengine.com/en-US/spotlights/octopath-traveler-s-hd-2d-art-style-and-story-make-for-a-jrpg-dream-come-true)). [R] Depth of field (blur on the far layer and the foreground) separates the sprites from the background.
- **Hades. [R]** Each biome owns one palette: Tartarus red and stone, Asphodel lava orange and black, Elysium green and gold, Styx purple. A screenshot reads as one region at a glance. **[E]** The door symbols "preview what's ahead" so you can choose a room by its reward ([Inverse](https://www.inverse.com/gaming/hades-symbol-guide-hera-dionysus-apollo-ares-aphrodite)). The place tells you what is coming.
- **Kingdom Two Crowns. [R]** One continuous side-view strip. Day-night colour grading, rain and fog, and a mirrored water reflection under the ground line give most of the mood. The DLC biomes are mostly palette and prop swaps of the same structure.
- **Cult of the Lamb. [E]** Rooms are procedural, "room-to-room... Each room draws from a big pool of randomized encounters" ([Game Rant](https://gamerant.com/cult-of-the-lamb-interview-massive-monster-genres-art-style-replayability/)).
- **Loop Hero. [R]** The player places the landscape tiles, so the place is a record of their own choices.

### Transitions between nodes
- **[E/R]** Darkest Dungeon walks the party right along a scrolling corridor and cuts to the room. Darkest Dungeon II drives the coach down a road. Banner Saga scrolls the caravan. Slay the Spire returns to the map between rooms. Legend of Keepers moves the heroes from room to room. [R] Side-view games that are about a journey use a walk scroll. Games that are about choosing a route use a map. We have both: the route is fixed when the quest is picked, and the run is a journey.

### What recurs (A)
1. **A small kit per region, drawn to one fixed frame and floor line.** Far, middle, a few tile or set pieces, props and a foreground. About 15-30 images per region (StS, DD).
2. **Re-rolled toggles at every room**, plus a light tint and particles (StS), plus one global grade for danger or time of day (DD torchlight, Pokémon time of day, Kingdom).
3. **The place and the foes match** (DD2 factions, Battle Brothers camps). The backdrop comes from where you are (BB, Pokémon, FEH).
4. **Set pieces carry meaning:** the curio, the door, the camp palisade, the boss room. Variety that means something beats random variety (Legend of Keepers' "every fight the same").
5. **Characters sit on one ground line**, with a base or shadow and a foreground strip to frame the scene (Pokémon bases, DD foreground_bottom).
6. **What's coming is shown on the place:** Hades doors, Battle Brothers' engage-screen palisades, the StS boss icon.

---

## 3. Area B: making each unit feel like it matters

### At the moment: who did it, shown on the unit
- **Items fire visibly. [E]** Backpack Battles items "jump, swing, wave, squish etc depending on their type" when they trigger (E-0389, [Steam news](https://store.steampowered.com/news/app/2427700/view/1786573930650188)). [R] The Bazaar shows a cooldown sweep on each card, and the card pulses when it fires. In both, you can trace each event to the thing you chose.
- **Ultimates as a gauge, then a stop. [E]** AFK Arena charges ultimates by attacking. When one fires, "time is stopped for every other hero and the battle timer is paused" ([afk.guide](https://afk.guide/?p=1739)). Epic Seven puts an "Ultimate Skill Video" toggle in the pause menu ([Smilegate support](https://support-hwde.nexters.com/hc/en-us/articles/27358653231634-How-to-Turn-on-off-Skill-Animations)). [R] The gauge builds anticipation for that one unit's big moment. The off switch shows players tire of long cut-ins, which E-0385 also found.
- **Darkest Dungeon's resolve check. [E]** "A banner announces that a hero is being tested", then "after a (very tense) moment, the result is revealed in a fullscreen splash". "Since drama is the name of the game, we sunk additional time and effort into the presentation of these moments". Barks were written "for every class-plus-affliction combination", "almost every Affliction act out is preceded by a contextual bark", and the affliction symbol shows over the hero's head ([Game Developer](https://gamedeveloper.com/design/game-design-deep-dive-i-darkest-dungeon-s-i-affliction-system)). The narrator comments on crits, kills and deaths ([wiki](https://darkestdungeon.wiki.gg/wiki/The_Ancestor)).
- **Relationships in the fight. [E]** In Darkest Dungeon II, two heroes' affinity shows in yellow (good) or blue (bad). Pairs act on it mid-fight: an amorous pair heals each other, a hateful pair blocks each other's moves, and random barks heal or deal stress ([wiki](https://darkestdungeon.wiki.gg/wiki/Relationships), [PC Gamer](https://pcgamer.com/all-my-darkest-dungeon-2-characters-hate-each-other-and-im-having-a-great-time)). [R] A unit matters more when it matters *to another unit*.

### After the fight: the recap
- **TFT combat recap. [E]** Tab opens the recap. S cycles between damage dealt, damage taken and healing per champion ([patch 12.6](https://teamfighttactics.leagueoflegends.com/en-au/news/game-updates/teamfight-tactics-patch-12-6-notes/)). [R] All three columns are needed. A tank shows up only under damage taken, and a healer only under healing. A damage-only meter makes the support units look useless.
- **Backpack Battles. [E]** Each item's damage and trigger count after the fight, plus replay and pause (E-0385).
- **Overwatch Play of the Game. [E]** It was made "to capture those moments which slipped by", from "a lot of different variables", not only kill counts. Blizzard had to retune it per hero (Zenyatta's healing spike kept winning it) ([GameSpot](https://www.gamespot.com/articles/how-overwatch-picks-play-of-the-game-moments/1100-6440308/), [Gamesradar](https://www.gamesradar.com/uk/this-is-how-overwatchs-play-of-the-game-actually-works)). Players complain it favours damage heroes over "epic rescues by support players" ([forum](https://us.forums.blizzard.com/en/overwatch/t/potg-discrimination-where-are-the-cool-potgs-for-excellent-plays-by-tank-players-and-epic-rescues-by-support-players/218207?page=7)). [R] An MVP pick needs a score per role, or it always crowns the damage dealer.
- **Fallout Shelter. [E]** A report of an exploring dweller "informs you of everything that happens"; loot is handed over when they come home ([gamepressure](https://www.gamepressure.com/falloutshelter/exploration/z47a8d)).

### Over the campaign: the unit carries its history
- **XCOM: EU. [E]** A soldier gets a random class nickname at Sergeant. The profile counts missions and kills ([UFOpaedia](https://www.ufopaedia.org/index.php/Nicknames_(EU2012))). The memorial wall sits in the barracks bar: "at first the plaques are grayed out. It gets larger and larger as the game goes on" ([Kotaku](https://kotaku.com/remembering-the-fallen-and-the-decisions-for-which-the-5916627)). PC Gamer calls renaming soldiers "an engine for great stories" ([PC Gamer](https://pcgamer.com/xcom-2-will-offer-greater-soldier-customisation)). [R] XCOM 2 plays the mission's last kill in slow motion, and its post-mission screen shows each soldier with kills and a "Promoted" tag.
- **Wildermyth. [E]** "Every time you get a magical necklace or belt or something, it shows up on your character". A hero can grow "from a 20-year-old nobody farmer... into a 62-year-old hunter with a mechanical leg and a wolf head". "As your hero ages, their hair color changes and wrinkles slowly start to appear". The comic panels are "really fast to work with", and "the exact lines can be tailored to fit whoever did happen to get cast" ([interview](https://turnbasedlovers.com/10-turns-interview/with-wildermyth-developer)). Faces are kept "quite simple and cartoony" so heroes can have many expressions.
- **RimWorld. [E]** Statues depict a colonist, and their description includes a "tale", the record of an event such as a pawn being killed ([wiki](https://rimworldwiki.com/wiki/Statue), [Steam](https://steamcommunity.com/app/294100/discussions/0/1480982971164792251)). [R] Things that happened turn into objects the player can keep.
- **Darkest Dungeon. [E]** After a quest, surviving heroes gain Resolve XP and new quirks, and may catch diseases. Heroes 2+ levels above the quest refuse to go ([wiki](https://darkestdungeon.wiki.gg/wiki/Expedition)). [R] The debrief shows each hero's XP bar filling and new quirks popping in, one hero at a time.

### What recurs (B)
1. **Attribution at three times:** the moment (an icon or word on the unit: Bazaar, Backpack Battles, DD's affliction icon), the build-up (a gauge, a banner, a bark: AFK, DD), and the recap (per-unit numbers: TFT, Backpack Battles, XCOM).
2. **Per-role numbers, not only damage.** TFT's three columns, and the Overwatch complaint.
3. **The unit's choice or kit has a visible signature:** the item that fires, the ultimate gauge, the gear that shows on the body (Wildermyth).
4. **A few staged moments per unit beat many small ones:** DD's resolve splash, the ultimate's time stop, XCOM's last-kill slow motion.
5. **History becomes a mark on the unit:** nickname, kill count, scar, gear, the memorial, a tale.
6. **Units relate to each other** (DD2 affinity), so one unit's action matters to another.

---

## 4. Area C: the quest board, the send-off and the return

### The quest as an object
- **Darkest Dungeon. [E]** Each quest has a goal (Cleanse, Explore, Gather, Activate, Boss), a length (Short, Medium, Long) and a difficulty (Apprentice, Veteran, Champion), colour coded green, orange and red. It lists rewards: gold, heirlooms, a trinket, and progress toward the region's boss. Each region shows a progress bar under its name ([wiki](https://darkestdungeon.wiki.gg/wiki/Expedition)). Trinkets are often what players pick a quest for ([Black Reliquary wiki](https://blackreliquary.wiki.gg/wiki/Quest)). A colourblind mod exists for the difficulty colours ([Nexus](https://www.nexusmods.com/darkestdungeon/mods/754)).
- **Battle Brothers. [E]** Contracts rate difficulty in skulls, from 1 to 3 ([wiki](https://battlebrothers.fandom.com/wiki/File:Loot_two_named.png)). Pay can be negotiated: an advance, payment on completion, or pay per head, with reputation setting the odds ([Steam guide](https://steamcommunity.com/app/365360/discussions/0/604155424534458998)). Camp fortifications show on the world-map tooltip and the engage screen ([Dev Blog #135](https://battlebrothersgame.com/?p=26041)).
- **Monster Hunter. [E]** Each quest lists a star rank, a title, a goal ("Hunt an Aknosom"), requirements, the locale, the environment, a time limit, failure conditions and a zenny reward, in that order ([MH wiki](https://monsterhunterwiki.org/wiki/MHRise/Quests/Village_Quests), [Kiranico](https://mhworld.kiranico.com/ar/guide/quest)). [R] Event quests show the target monster's icon. The board is a physical object in the village.
- **XCOM 2. [E]** Guerrilla Ops list a timer, objectives and a reward. You pick one and the others go through ([UFOpaedia](https://new.ufopaedia.org/Missions_(XCOM2))). SITREPs that change the mission are "revealed to you before you accept the mission". [R] Each mission gets a two-word operation name ("Operation Silent Dagger"), so a plain mission becomes a story event.
- **Slay the Spire. [E]** "Every act ends in a fixed boss you can see from the moment the map loads". Guides say to look at the boss first and plan backwards from it ([guides](https://sts2.untapped.gg/guides/how-to-make-the-best-map-choices-in-slay-the-spire-2)). Node icons: monster, elite, rest, unknown, treasure, merchant, boss.
- **Into the Breach. [E]** Each region shows its bonus reward (reputation, grid power, a reactor core) before you pick it ([ludo.guide](https://www.ludo.guide/guide/into-the-breach/mission-select)).
- **Dragon Age: Inquisition war table. [E]** You send an advisor on a mission; time and reward depend on which advisor. "Each mission's details screen shows the time it needs before you send someone out". Every mission "ends in a mission report" that you collect for the rewards ([gamepressure](https://www.gamepressure.com/dragonageiii/the-war-room/za6c89)). [R] This is the closest reference for a quest the player doesn't control: a pin on a map, a choice of who goes, a report on return.

### The send-off
- **Darkest Dungeon. [E]** Choose four heroes, a formation and a location, buy provisions, then embark. Long quests need "bountiful amounts of food and torches" ([wiki](https://darkestdungeon.wiki.gg/wiki/Expedition)). [R] The provisions shop is the last decision, and the coach rolling out is the beat that commits you.
- **Darkest Dungeon II. [E]** The stagecoach even sounds heavier with more armoured heroes aboard ([Game Developer](https://gamedeveloper.com/design/how-a-theme-of-a-road-trip-from-hell-would-shape-darkest-dungeon-ii)).
- **XCOM 2. [R]** Soldiers walk onto the squad-select line-up one by one. "Launch" cuts to the squad seated in the dropship. The line-up is a group portrait of your choice.
- **Legend of Keepers. [E]** "the most iconic sound of the game is definitely the evil laughter accompanying your embarkation on a new dungeon defense" (one of the reviews in section 2's Legend of Keepers entry). One sound can make the departure memorable.

### The return and the report
- **Darkest Dungeon. [E]** The debrief shows the quest rewards (greyed out on failure), extra heirlooms, and gold from loot, coins and unused provisions. Then each hero gets Resolve XP, quirks, maybe a disease. A retreat keeps the loot but forfeits the quest reward ([wiki](https://darkestdungeon.wiki.gg/wiki/Expedition)).
- **XCOM. [R]** The squad walks off the dropship in the hangar, and the wounded limp. The debrief shows each soldier with kills, wounds and promotions.
- **Battle Brothers. [R]** You walk back to the employer, whose text window pays out. The battle result lists each brother: injuries, XP and the fallen.
- **Fallout Shelter / Dragon Age. [E]** A report of what happened, and loot handed over on return (above).

### What recurs (C)
1. **A fixed info order:** threat (colour, skulls, stars), target (a face or icon), length, then reward (icons). It reads in under two seconds (DD, MH, BB).
2. **The boss and the reward are visible before you commit** (StS, Into the Breach, XCOM SITREPs, BB fortifications).
3. **Who goes changes the outcome, and the board says so** (DAI advisors, DD level limits).
4. **The send-off is a staged beat:** a line-up, a vehicle, a sound (XCOM, DD, Legend of Keepers).
5. **The return pays out in order:** the place reward, then the loot, then each unit's growth, with losses struck out (DD, XCOM).

---

## 5. Area D: juice for few-frame 2D sprites

E-0385 and E-0389 already cover hit-stop numbers, flash, shake, impact stamps and dissolve. This section adds the timing and the deaths.

### The talks
- **Vlambeer, "The Art of Screenshake" (Nijman, 2013). [E]** He starts from a dull shooter and adds 30 small tweaks. A recreation lists them in order: lower time to kill, more fire rate, **bigger bullets**, muzzle flash, faster bullets, less accuracy, **impact effect**, **hit reaction**, **enemy knock-back**, **permanence** (bodies and debris stay), camera lerp, **screen shake**, player knock-back, **hit pause**, recoil, and **random enemy explosions** (33% of deaths) ([DK Liao recreation](https://dkliao.itch.io/the-art-of-screenshake-recreation/devlog), [Game Developer](https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games)). [R] For us, "bigger bullets" means bigger projectiles and slash arcs than looks realistic, and "permanence" means corpses and dropped loot stay on the stage.
- **Juice It or Lose It (Jonasson and Purho, 2012). [R]** A Breakout clone becomes lively through eased tweens on everything (blocks drop in with a bounce), squash and stretch on the ball and paddle, particles on breaks, shake, sound per hit, and a face on the paddle that watches the ball ([GDC Vault](https://gdcvault.com/play/1016789/Juice-It-or-Lose)). The point: motion with easing, not new art.
- **Sakurai. [E]** Hit-stop: "both parties momentarily freeze, emphasizing the power of impact" ([My Nintendo News](https://mynintendonews.com/2015/11/12/sakurai-talks-about-the-term-hitstop-used-in-fighting-games/)). A later episode gives eight refinements, such as shaking the hit character more and letting the shake die away ([TV Tropes summary](https://tvtropes.org/pmwiki/pmwiki.php/WebVideo/MasahiroSakuraiOnCreatingGames)). A separate episode covers screen shake, with flashes and shakes on the UI to pull the eye ([Kotaku](https://kotaku.com/super-smash-bros-masahiro-sakurai-game-design-youtube-1849457235)).
- **deepnight (Dead Cells designer), the game-feel demo. [E]** Each effect is a toggle in the source ([Options.hx](https://github.com/deepnight/gamefeel/blob/master/src/game/Options.hx)): a white blink on impact, a screen flashbang, a light halo particle, X/Y camera shakes, a camera bump (offset) and a camera zoom bump. Also squash and stretch on enemies when hit, bullet tails, impact particles, dust that falls at the impact point, blood that sticks to the ground "for a very long time", short control locks, physical enemy reactions, slow motion on dashes, and **cadavers**. The corpse code ([Cadaver.hx](https://github.com/deepnight/gamefeel/blob/master/src/game/en/Cadaver.hx)) flies *away from the attacker* with a small upward kick. It stretches tall and thin in the air (0.6 wide x 1.3 tall) and rotates toward the fall. It squashes flat on landing (1.5 x 0.2), bounces once, and bumps the camera 2 px if it hits a wall. That is a full death built from one rectangle and tweens.

### Timing for a few-frame attack
- **Anticipation hold. [R, after the animation principles and Sakurai]** Hold the wind-up pose a beat longer for bigger hits (about 0.1 s for a normal hit, 0.25-0.35 s for a crit or signature hit). Give it a small backward lean or squash (5%) and a glint or charge particle on the weapon. The hold *is* the telegraph. It tells the viewer which hit to watch.
- **Lunge with smear. [E/R]** Limbus and Library of Ruina move stills with tweens (E-0389). Add 2-3 fading afterimages during the lunge and a stretch of about 8% along the motion. Snap to the attack frame at contact, not before.
- **Impact frame. [E]** Anime "impact frames" swap the palette to stark black and white or inverted tones for 1-3 frames at the peak of a hit ([Know Your Meme summary](https://knowyourmeme.com/memes/cultures/impact-frames), [TV Tropes](https://tvtropes.org/pmwiki/pmwiki.php/Main/MonochromeImpactShot)). Old Samurai Shodown used a black screen with a white slash line for finishers. Some *Dragon Ball: Sparking! Zero* players complained about overuse ([Steam](https://steamcommunity.com/app/1790600/discussions/0/4764333678368793698)). [R] Keep it for crits, Breaks and last kills: 2 frames of the target as a pure silhouette (white on dark) under the freeze.
- **Projectile arcs. [R]** Arrows and thrown things follow a parabola and rotate along the curve. Flight time is fixed (about 0.3-0.45 s) whatever the distance, so the rhythm holds. The arc peaks higher for longer shots. A trail (E-0389) makes small fast shots visible, which matches TFT's warning about "tiny fast projectiles" (E-0385). Spells travel straight and land with the element stamp.
- **Knock-back and recovery. [E/R]** Slay the Spire staggers the target 20 px over 0.3 s (E-0389). [R] Scale knock-back by hit tier (normal 10-15 px, Weak or crit 30-40 px, Break 60 px with a stumble into the hurt pose), then ease back.
- **Camera. [E]** The DD crit-only zoom (E-0385) and the deepnight zoom bump. [R] In a line-up side view, punch in toward the midpoint of the attacker and target, 4-6% for crits and 10-12% for the last kill, then ease out over 0.4 s.
- **Slow-mo on the last kill. [E]** Hades: freeze, radial blur, zoom 1.25, 35% speed for 0.6 s (E-0389). [R] XCOM does the same on the mission's last kill.

### Deaths
- **Slay the Spire. [E]** A dying monster's tint fades out over 1.8 s (1.0 s in fast mode). A boss death adds 1.5 s, silences the music and plays a boss stinger ([AbstractMonster.java](https://github.com/Li-Binghui/MySlayTheSpire/blob/main/src/main/java/com/megacrit/cardcrawl/monsters/AbstractMonster.java)).
- **Darkest Dungeon. [E]** A slain monster leaves a corpse that holds its rank, unless the killing blow was a crit or bleed, blight or burn damage (per class flags). Monsters with no death class leave nothing and the ranks close up ([Dd1Corpse.cs](https://github.com/Stephane-Dedu/Darkest2in1/blob/main/src/DarkestDungeon3.Core/Dd1/Dd1Corpse.cs)). [R] So a crit kill looks different: the body is gone, not slumped.
- **Vlambeer and deepnight. [E]** Bodies stay (permanence), a third of deaths explode, and corpses fly away from the hit (above).
- **[R]** Pokémon faints slide down out of the frame. Old JRPG foes dissolve in a coloured fade. FE GBA foes flash and fade.

### Numbers: many small or one big
- **[E]** Merge hits on one target within a short window into one rising number, and stack or offset numbers that would land in the same spot ([bugnet](https://bugnet.io/blog/how-to-fix-damage-numbers-overlapping-and-performance), [RPG Maker article](https://rpgmaker.net/articles/2754)). Players in Last Epoch and Warframe find dense numbers "semi useless", and one found the game "surprisingly pleasant" with them off ([Last Epoch](https://forum.lastepoch.com/t/floating-damage-numbers-added-up-dmg/66016), [Warframe](https://forums.warframe.com/topic/1410889-request-proc-only-damage-numbers-option)). Star Rail splits multi-hit damage by fixed ratios (Acheron's ultimate is 10/10/10/70%) ([HSR wiki](https://honkai-star-rail.fandom.com/wiki/Damage)). [R] So the last hit is the big one, and that is where the number lands.
- **[R]** Rule of thumb: small numbers for normal hits, one merged big number with its word (WEAK, CRIT, BREAK) for the moments that matter, and a toggle.

### What recurs (D)
1. **Timing beats frames:** hold, lunge, contact, freeze, recoil, ease back. Every source builds feel from motion and pauses on few poses.
2. **Contrast:** only the big beats get the impact frame, the zoom and the slow motion.
3. **Permanence:** corpses, debris and dropped loot stay (Vlambeer, DD, deepnight).
4. **Deaths differ by how the unit died:** a crit leaves no corpse, a third explode, a boss gets the stinger.
5. **Numbers merge**, and the last hit is the big one.

---

## 6. Fits airaider

Our constraints: watch-only, side view, foes in a line facing the mercs, 6-8 poses a unit, AI-drawn art, a cheap art budget (backgrounds few and combinable), a desktop Steam game at full resolution. The approved E-0394 flow: checks with stakes, loot popping from a source that fits it, the boss guarding the hoard in the background.

### A. Places: a region kit, re-rolled per node (StS + DD)
- **One frame, one floor line for every place.** Draw every kit to the same stage size, with the ground line at a fixed height. Each unit gets a contact shadow, or a Pokémon-style ground patch, so any merc stands on any place with no fitting. This is what lets StS and DD reuse everything.
- **Per region (biome), about 12-16 AI images:**
  - a sky or far layer;
  - one middle layer;
  - 3-4 ground or wall strips that tile side by side (DD corridor walls);
  - 6-8 props (trees, rocks, ruins, bones, banners), toggled and placed per node at seeded fixed slots (StS torches and ceiling overlays);
  - one or two foreground silhouettes for the frame edges (DD foreground strips).
  
  Generate the layers on the magenta key we already use (E-0198), never as one painted scene. Tile seams are the known risk (the DD 1-pixel seam). Hide them under props, or cross-fade the strips.
- **Set pieces by node kind, shared across regions where possible:**
  - fight: an open clearing;
  - check: the obstacle the skill beats, such as a locked gate, a ravine, a ward stone or a trap;
  - hazard;
  - boss: the lair, with the hoard and its source in the background (E-0394).
  
  These carry meaning, which answers Legend of Keepers' "every room the same". A check's obstacle shows what skill it wants before the roll.
- **Region = foe faction** (DD2). The Greenskins region looks like Greenskin country, so the board's foe icon and the place agree.
- **One grade on top.** Time of day moves across the quest: morning at set-out, dusk or torchlit at the boss. Weather comes per quest, plus StS's faint random tint per node. A darker grade near the boss is our "torchlight" danger signal, at no art cost.
- **Transitions:** a walk scroll with parallax between nodes (DD corridor, Banner Saga caravan). The next node's set piece slides in from the right, so the viewer sees what's coming before the squad arrives. Keep a thin route strip on top with node icons, and the boss and hoard visible from the start (StS, Hades doors).

### B. Units mattering: attribution at three times
- **The moment.** When an item or perk fires, its icon pops over the merc with its name, and the merc does a small item-type bump (Backpack Battles). A check shows the merc stepping forward with face, skill and odds (already in E-0394). Weak and Break words carry the merc's colour, so the viewer knows whose hit it was.
- **The build-up.** Give each merc one visible gauge for their signature strike, using E-0385's shared treatment (freeze, a face strip, the strike). Allow at most one or two per fight, short, with a speed setting, because players switch off long cut-ins (Epic Seven). Merc barks come at the turn of the fight (a Break, a near-death save, the last kill), not at every hit (DD).
- **The recap.** A per-merc card after each fight and after the quest. Show three role columns (damage dealt, damage taken or blocked, healing or saves, after TFT), plus checks passed and item procs (Backpack Battles). Pick an MVP with a score per role, so the tank and the healer can win it (the Overwatch lesson). Facts are data, per our AI-text rule. The AI line stays flavour.
- **Growth on the screen.** XP bars fill one merc at a time on the return (DD). A "Level up" banner marks the beat. Earned marks come at milestones (XCOM's nickname at Sergeant, kill counts), and gear and scars show on the unit where the art allows (Wildermyth). This fits D-0468: units are grown, and the growth should be seen.

### C. The board, the send-off and the return
- **Each quest is a contract poster** with a fixed order: a threat colour or skulls (DD, BB), the foe faction's face, the region thumbnail (a crop of its kit, so it costs no extra art), the length as node pips, and the reward as icons, with the hoard item shown. The boss and the reward are readable in two seconds.
- **The send-off:** the squad walks onto a line-up one by one as picked (XCOM 2). Items show on or beside each merc. Then one departure beat: the line walks off to the right into the region's first layer, with one sound (Legend of Keepers' laugh, DD's coach).
- **The return:** the squad walks back in, and the wounded limp (XCOM). Then the payout in order: the quest reward, the loot from the bag, each merc's growth, and lost prizes struck out (DD's greyed rewards, E-0394's open point).

### D. Juice that needs no new art
These come in order of value per effort:
1. Wind-up holds scaled by hit tier.
2. Lunge afterimages and stretch.
3. Knock-back by tier.
4. Merged numbers, with the big one on the last hit.
5. Corpses that stay where they fell and fade (DD, Vlambeer permanence), flung away from the killer on crits or last kills (deepnight), and dissolved on element kills (E-0389).
6. A 2-frame silhouette impact frame and a 4-6% punch-in for crits and Breaks only.
7. Last-kill slow motion plus a boss stinger (Hades, StS).
8. Parabolic arrows with a fixed flight time and a trail.

None of these needs a new pose. All of them are timing on the 6-8 frames we already make.

### Open points for the designer (core design only)
1. Does a quest's place come from a region (one kit per foe faction or biome, as proposed), or does each quest name its own place?
2. Should the signature strike gauge be in the game (one big moment per merc per fight), or is the Break event (E-0385 C1) the only big beat?
3. Is the MVP a thing we name on the result, or do we only show the per-merc numbers?
