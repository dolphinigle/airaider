# A. Roguelike, tactics and RPG item / trinket systems: a survey

E-0449, survey agent A, 2026-12-04. Research only, no design. Coordinator's added question: where does an equipped item's buff land? **G** = global (whole company / whole run), **C** = character (the unit holding it), **W** = workplace / slot / position (a building, a floor, a board cell, a slot order). Each game is tagged.

**How to read the marks.** A fact with no mark was read on a fetched page (the source is named in the line or in the sources list). **[S]** = only from a search-result summary, page not opened. **[M]** = from my memory only, not checked this session. Quotes in "double quotes" are from fetched pages or search summaries as marked.

**Blocked sources (said plainly).** Fandom wikis returned HTTP 402 for every page tried (Slay the Spire, Hades, Inscryption, Loop Hero, Monster Train). balatrowiki.org refused the connection. hades.wiki.gg and monster-train.wiki.gg returned 404; intothebreach.wiki.gg 401. Wowhead (SSL error), GameSpot (403), TV Tropes (403), diablowiki.net (403), pcgameshardware.de (403) and maxroll (404) were blocked. Two PC Gamer / GamesRadar articles on Larian came back with only the headline; the Larian quotes are taken from FRVR and from the search summaries. Where a wiki was blocked, facts are [S] or [M].

---

## 1. Slay the Spire: relics (scope G)

1. **Gained.** From elites, chests, the Merchant, events and the Shovel, as a single random relic with no choice. After a boss you pick one of three boss relics (slaythespire.wiki.gg). Rarity odds for most sources are Common 50%, Uncommon 33%, Rare 17%. Chests are skewed (large chest 75% Uncommon, 25% Rare).
2. **Structure.** One relic is one named effect in one sentence with fixed numbers. Example: Burning Blood, "At the end of combat, heal 6 HP." No rolled numbers, no relic levels. The only "upgrade" is swapping your starter relic for its boss version (Burning Blood to Black Blood). There is no relic cap, except at most two campfire relics per run.
3. **Equip and screen.** Nothing to equip. A relic is active the moment you take it. It sits as an icon in the top bar, hovering shows its sentence, and counters (for example Pen Nib's attack count) are drawn on the icon [M]. There is no before/after preview, and none is needed because the sentence is the whole effect.
4. **Loop and demand.** You want more relics because each one is pure gain and they combine. Boss relics carry a cost (energy relics have "stiff downsides"; a third-party analysis sums them up as "huge upside, real downside" [S]). Duplicates never appear in a run [M].
5. **Players.** The fights are over choice, not clarity. Steam threads argue whether boss energy relics should all carry a downside, and whether Snecko Eye is the best or the worst boss relic [S]. A player's reply on why it is a pick of three: "every boss relic has to be evaluated in terms of what else you have" [S]. Giovannetti's GDC 2019 talk tracked the win rate and pick rate of every relic [S]. On Dead Branch, Giovannetti says one relic can redefine a run ("your run is likely all about exhausting now") [S].

**Lesson:** a fixed name, one sentence, fixed numbers. The randomness is in which relic arrives, never in what it does. Only the boss reward adds a choice step.

## 2. Monster Train 1 and 2: artifacts, plus MT2 equipment and rooms (artifacts G; equipment C; rooms W)

1. **Gained.** From reward nodes on the path between battles, from Merchant of Trinkets shops (three artifacts at random prices of 175-225 gold, drawn from the generic pool and both of your clans' pools), and from events [S]. You choose a route node on the map, not a pick from a list [M].
2. **Structure.** About 88 artifacts in MT1, in clan pools and a clanless pool, each one a fixed sentence: "ongoing effects that work exactly the same as Slay the Spire's Relics" [S]. Many are tied to a clan or a keyword ("giving specific unit types bonus keywords") [S].
3. **Scope variety (MT2).** MT2 added **equipment cards**, attached to one unit permanently ("Losing that unit loses the equipment with it") [S], and **room cards** installed on a floor, which buff or debuff whatever stands there: "Floor level installations that buff whatever stands there, rewarding a stable formation over constant repositioning" [S]. So one game carries all three scopes as three card types.
4. **Loop.** Artifacts stack for the whole run. The clan pools mean an artifact usually fits your deck [M].
5. **Players.** I found no artifact-specific complaints. Reviews praise MT2's new equipment and room types [S].

**Lesson:** each scope is its own item kind, named on the card (artifact = everywhere, equipment = this unit, room = this floor). Players never have to guess where an effect lands.

## 3. Hades and Hades II: keepsakes and boons (keepsakes C, but with one hero that also means run-wide; boons C/G)

1. **Gained.** Keepsakes are fixed, named gifts. Giving Nectar to an NPC for the first time gives that NPC's keepsake (fextralife). There is no randomness in which keepsake you get or what it does. Boons are offered as a pick of one from three, from a god, with a rarity (Common, Rare, Epic, Heroic) that only changes the numbers [M].
2. **Structure.** One effect per keepsake, a fixed sentence, and the numbers grow with rank. Examples: Old Spiked Collar adds +25-50 Life (ranks 1-3); Skull Earring, "Deal +20-40% damage while at 30% Health or less" (fextralife). **Rank goes up with use**: 25 cleared rooms for rank 2, then 50 more for rank 3 (fextralife). In Hades II, ranks are counted in Encounters, and the Hera-Demeter duo boon Cherished Heirloom pushes a max-rank keepsake one rank further [S].
3. **Equip and screen.** One keepsake at a time, chosen at the cabinet between runs. A House Contractor upgrade lets you swap between regions (fextralife). The keepsake screen shows rank pips and the current numbers [M]. Pom of Power level-ups on boons show the old and new value side by side [M]. That is the clearest "exact before/after" in the survey: the reward screen shows the new number.
4. **Loop and demand.** No duplicates. Demand comes from leveling each keepsake by use, collecting all of them through relationships, and fitting the keepsake to a region. Hades II keepsakes were made shorter-lived and situational on purpose, to encourage swapping (n4g community roundup).
5. **Players.** Hades II: "these ones are so creative and they incentivize switching them around more often", and "Most keepsakes were pretty lacklustre" in Hades I (n4g). A Steam player says the cost is the swap rule, not the leveling: "the flexibility is the issue, not the investment" [S].

**Lesson:** no random stats at all. The item's identity is a person, its power grows deterministically with use, and the next number is shown. The equip choice is free and reversible between runs, so it is not an extra choice step in the reward flow.

## 4. Darkest Dungeon 1 and 2: trinkets (C, with many position- or state-conditional effects that act like W)

1. **Gained (DD1).** One trinket per completed expedition, with rarity **set by the dungeon**: "starting at Common for short Apprentice dungeons and increasing one level of rarity for each additional difficulty or length (up to Ancestral for long Champion dungeons)". A boss expedition always gives Very Rare. Also from quests, the Nomad Wagon shop and specific enemies (darkestdungeon.wiki.gg). Which trinket you get is random; its tier is known in advance from the mission you chose.
2. **Structure.** Fixed named items with fixed numbers, usually a bonus paired with a penalty. Examples: Warrior's Bracer "+10% DMG Melee Skills, -4 DODGE"; Bleed Charm "+20% Bleed Resist, -2 DODGE"; Lock of Patience "+10% Virtue Chance". **Hero trinkets** can only be worn by the named class (one to three common/uncommon plus one rare/very rare per class). Two slots per hero. Unique trinkets are limited to one copy. **Sets:** each hero has a two-trinket Crimson Court set that adds a bonus when both are worn.
3. **DD2.** Adds a "varying" ladder with **the same name at fixed tiers**: Sharpness Charm "+10% DMG" (Vague), "+15%" (Distant), "+20%" (Indelible). Hero trinkets are fixed and Indelible. Region trinkets only appear in their region (darkestdungeon.wiki.gg DD2 page; GameBanshee on the Trinkets and Baubles update). Red Hook's stated goal: "push hero boundaries further via strategy-altering effects"; "some trinkets confer generous bonuses, but not without a cost"; the rarest should be "run-altering"; looting should be "exciting, dynamic, and non-trivial" (GameBanshee).
4. **Equip and screen.** Drag onto the hero's sheet (two slots). The hero's stat panel updates [M]. Tooltips list each + and - line in green and red [M]. There is no "what this does in a fight" preview.
5. **Loop and demand.** Trinkets are sold for gold (1 to 7,500), sets push you to find a partner piece, and losing a hero loses the trinkets unless the party wins the fight and scavenges them.
6. **Players (Steam comments on a trinket rebalance mod).**
   - Rarity does not match value: "why is that a thing, when common trinkets can be better than ancestral"; "majority of very rare and ancestral trinkets are not worth using, the best one usually are uncommon or rare".
   - Penalties: "I don't like the idea of 'penalties' of items... This makes all trinkets a situational items where you may not equip them". Others defend the negatives.
   - Most of the pool is dead: "70% of trinkets are trash"; "90% of the trinkets are unusable because some are just too good not to use".
   - Position-locked effects: "embarrassing trinkets like guardian's shield that only work in position 4".
   - DD2 reviews: a big unlockable pool "can dilute the loot pool of random drops" [S].

**Lesson:** fixed trinkets read well, but a rarity that does not track usefulness, and effects that only work in one place or state, produce dead items. The trinket tier tied to the mission chosen is a "you know what you get" lever with no choice step at the reward.

## 5. Wildfrost: charms (C: on one card, permanently)

1. **Gained.** Charm Dispensers on the map give one random charm free. The Woolly Snail sells up to three random charms, the Charm Merchant three specific ones, and the Sun Vault offers charms after the first two bosses (wildfrostwiki.com).
2. **Structure.** One fixed effect per charm: "Gain 8 Shell", "Set Health, Attack and Counter to 3", "When destroyed, deal 8 damage to enemies in the row", "Gain Draw 2 on kill". Up to 3 charms per card. **They cannot be removed**, and order matters (a charm's change is applied once, then baked in). Charms that do not fit a card cannot be attached at all.
3. **Equip and screen.** Drag the charm onto a card, and the card's printed numbers change at once [M]. That is a direct before/after on the unit itself.
4. **Loop.** The whole decision is which card gets it, because it is permanent. Charms do not carry between runs.
5. **Players.** No charm-specific complaints found this session.

**Lesson:** the "preview" is the unit's own card redrawn with the new numbers. Invalid targets are refused, so a wasted equip is impossible.

## 6. Balatro: jokers (G, but slot order matters, so partly W)

1. **Gained.** Bought from the shop (with rerolls), from Buffoon packs, and from tags [M]. Shop weights are reported as Common 70%, Uncommon 25%, Rare 5% (unofficial source) [S]. Legendaries only come from the Soul card [M].
2. **Structure.** About 150 jokers, each a fixed sentence [S]. Scaling jokers show a live "(Currently +X Mult)" on the card [M]. An Edition layer (Foil, Holographic, Polychrome, Negative) adds a fixed extra effect, and Negative adds a slot [M]. You get five joker slots [M]. Jokers trigger **left to right**, so +Mult jokers go to the left of xMult jokers, and Blueprint copies the joker to its right [S].
3. **Equip and screen.** Buy it and it sits in the row. Drag to reorder. When a hand scores, each joker pops its number in sequence [M]. There is no pre-play score preview; the hand type shows its base chips and mult [M].
4. **Loop.** Selling gives back money. Scaling jokers grow with play. Slot limits force swaps [M].
5. **Players and dev.** Rarity tiers are deliberately fixed: "a Common Joker should feel different from a Rare one". LocalThunk tunes by feel, not by stats (unofficial analysis page, paraphrase) [S]. Version 1.1 revamped a "really confusing" existing joker (headline only, body not readable).

**Lesson:** a fixed sentence per item plus a **live counter on the item** keeps a growing effect readable. Order-as-position is the one W-like twist.

## 7. Inscryption: sigils and totems (sigils C, on one card; totems G-by-category: all cards of one tribe)

1. **Gained.** Sigils are printed on cards. At the Sacrifice Stones you sacrifice a card to inscribe its sigil onto another card. **Totems** are built from a head (which tribe) and a body (which sigil). The Woodcarver offers a pick of three pieces, and the totem gives that sigil to every card of that tribe in a fight [S].
2. **Structure.** A sigil is an icon with one fixed rule [M]. A rulebook item explains each icon [M]. Some sigils change sacrifice value (Worthy Sacrifice counts as +3 blood instead of +1) [S].
3. **Scope note.** The totem is a "category-wide" buff: not global, not one unit, but every unit that matches a tag. It reads as one rule on the board.
4. **Players.** No specific sigil-clarity complaints found. The Kaycee's Mod guide warns that transfer restrictions can leave no valid pair at a Sigil Transfer node [S].

**Lesson:** a buff aimed at a tag ("all Beasts", "all Insects") is a fourth scope, between G and C, and it reads as one rule.

## 8. Loop Hero: gear (C; random-stat contrast inside a roguelike)

1. **Gained.** Dropped by enemies, with an item level set by the loop number [S].
2. **Structure.** A main stat for the slot plus extra random stats by rarity: grey 1, blue 2, yellow 3, orange 4. Rings have no fixed main stat (PC Gamer tips; Loop Hero wiki snippet) [S]. Flat (integer) stats fall behind because enemies level each loop [S].
3. **Screen.** Drag to a slot; the tooltip compares against the equipped item [M].
4. **Players.** Steam advice: check stats before and after building or Oblivion, because owned items' stats can change, and low-level items are often understated, so they compare badly [S]. Constant drag-and-compare is part of play, and the game leans on the colour tier to make it quick [M].

**Lesson:** even a small random-stat system needs a fast compare. The colour tier is a stat count, which gives a readable shorthand.

## 9. Backpack Hero and Backpack Battles (W: the grid position is the scope)

1. **Gained.** Backpack Battles: a five-item shop each round. Rerolls cost 1 gold for the first four, then 2. Right-click locks ("Reserved") an item. Each item has a 10% chance to be on sale at 50% off. Rarity odds by round go from Common 90 / Rare 10 at round 1 to an even 20% each across Common, Rare, Epic, Legendary and Godly from round 12 (backpackbattles.wiki.gg).
2. **Structure.** Fixed items whose effects depend on neighbours. "Star" and "diamond" markers show which neighbour cells count, and "Usually an item can only fill one star of another item, and one diamond" (wiki). Recipes: blue lines show combinable items while dragging, and a recipe completes after you win a fight with the connected items still in place [S]. Backpack Hero: positional conditions ("One spear may deal area-of-effect damage, but only when it's not adjacent to another weapon"; a helm must sit at the top) [S].
3. **Screen.** Hovering or dragging shows the star cells and whether they are filled [M/S]. The preview is spatial.
4. **Players.** Backpack Hero reviews praise the synergies ("placement... often dictates their power") [S]. OpenCritic "Fair" 71 [S].

**Lesson:** when the scope is a place, the screen draws the place (stars, lines). Duplicates or pairs merge into a known recipe: you know what you get.

## 10. Into the Breach: pilots, weapons, cores (pilots C; weapons W: they belong to the mech slot)

1. **Gained.** Pilots come from time pods, perfect-island rewards and the shop [M]. Weapons and reactor cores are bought with reputation after each island [M].
2. **Structure.** Named pilots have one fixed unique skill ("Gain +2 bonus XP per kill"; "Mech starts every mission with a Shield"). Level-ups at 25 XP and 75 XP each add one **random** skill from a pool (+1 Reactor, +1 Move, +2 HP, +3 Grid DEF). Artificial pilots get none (ludo.guide) [S for pool]. A random skill can never be rerolled: "If your Pilot gets a level-up skill you don't like, you're stuck with it unfortunately" [S]. Weapons carry fixed upgrade options with fixed reactor costs (for example "+1 Damage" for 2 cores) [M].
3. **Scope split.** The **pilot** carries the character effect and moves with the pilot between mechs. The **weapon and upgrades** belong to the mech. Each layer does one kind of thing [M].
4. **Screen.** ITB's signature is showing the exact outcome of every action on the board before you commit (damage, push, death) [M]. Upgrade screens show the next weapon text [M].
5. **Players.** The only friction found was the random level-up skills [S].

**Lesson:** fixed items, upgrades bought deterministically, and an exact outcome preview. The one random layer (pilot level-up skills) is the one players grumble about.

## 11. Fire Emblem: Three Houses and Engage (C)

1. **Weapons and accessories [M].** Fixed named items with fixed stats (an Iron Sword always has the same Mt/Hit/Wt). Forging at the blacksmith is a fixed upgrade at a known cost. The battle forecast shows exact damage, hit % and crit % before you attack. The equip screen shows stat changes in blue and red.
2. **Battalions (Three Houses).** Hired at the battalion guild or earned from paralogues and quests. Equipping needs an Authority rank, and flying units can only use flying battalions. Each battalion has **fixed stat bonuses per level**, levels 1-5, and gains exp with the unit that holds it. Increases can be fractional (Jeralt's Mercenaries +2.5 avoid per level, shown as 2/3/2/3). Endurance works like HP, does not refresh after battle and is restored at the guild (fireemblemwiki.org). So the item is fixed and named, and it grows deterministically with use.
3. **Bond Rings (Engage).** A **gacha-style random pull**: 100 bond fragments for one, 1,000 for ten. But each ring's stats at each rank (C/B/A/S) are fixed per ring. Only S rank can carry a skill. **Duplicates merge upward**: 2 C to B, 3 B to A, 4 A to S. A unit holds one ring, Bond or Emblem (fireemblemwiki.org). Randomness is in which ring you get, never in a ring's numbers, and duplicates have a sink.
4. **Emblem Rings (Engage).** Fixed and named, story-given, levelled through bond, with inheritable skills [M]. Devs did not want Emblems to be "just another item". Early Sigurd let a unit move five extra spaces, which "would break" the tactics, so the team rebalanced (gameranx).
5. **Players.** A reviewer found Emblem rings "an annoying gimmick at first" [S]. I found no strong Bond Ring complaints; the common view is that they matter little [M].

**Lesson:** fixed stats per named item and rank, use-based levels, a duplicate merge ladder, and exact numeric previews (battle forecast, stat arrows).

## 12. Diablo 4 / Diablo 3 / Path of Exile / Grim Dawn / Last Epoch: the random-affix contrast (C)

1. **Diablo 4 players** (mein-mmo quoting Reddit):
   - "if I read effects like these I fall asleep" (Shaka_Walls); "Why does this game insist on being so boring???"
   - Affixes should be "simple, clean, clear"; items are "arbitrarily complex".
   - Diablo 2 items were exciting because their effects were easy to read. Others point at "200 affixes".
   - The "damage on Tuesday" joke, about stacked conditional chances.
   - Checking and selling after every dungeon is "simply very annoying".
2. **Diablo 4 Season 4 "Loot Reborn"** (Blizzard news): Legendaries were cut to **3 affixes** and Rares to 2, each stronger, explicitly to "make it easier to understand which items are upgrades when they drop". Greater Affixes are 1.5x versions. **Tempering** (crafting manuals add affixes) and **Masterworking** move the build work from random drops to deterministic crafting. The aim: "spend more time obliterating and less time sorting". Coverage calls it a large part of D4's recovery [S].
3. **Diablo 4 compare tooltip.** The default tooltip compared only **Item Power** (one abstract number). Den of Geek: "Item Power Level isn't always a great indicator of an item's actual value to you". The hidden "Advanced Tooltip Compare" setting lists every stat gained (green) and lost (red).
4. **Diablo 3** collapsed comparison into a few character-level summary numbers in green and red [S]. Blizzard later replaced Life/Protection with **Toughness** (effective HP) and Healing with **Recovery**, because "some of the more variable stats (like Life Per Kill) caused confusing inflations and muddled the information given to the player" (GameBanshee summary of Blizzard's anniversary post). D3 Loot 2.0 added **Smart Loot**, which biases drops to the character's class and stats [S] ("less frequent, but better items" [S]). BlizzardWatch: "tooltips lie" when a stat is not counted in the summary [S].
5. **Grim Dawn.** A colour ladder: Magic/Rare are rolled; **Epics "come with predetermined stats"**; Legendaries are fixed; **Monster Infrequents "always have some base attributes"** plus rolled affixes and drop from named monsters only. Set pieces have lower stats, and "Completing a Set grants powerful bonuses that will be difficult to give up" (grimdawn.com). Crate's own verdict on MI affix hunting: "a bit too much prayer to RNGesus". Players said "just GDStash it" (cheat it in). So Crate guaranteed two affixes and raised the rare-affix odds (Grim Misadventure #169).
6. **Path of Exile [M].** Deep random affixes and tiers. Players lean on third-party trade sites and loot filters. Last Epoch is praised for a built-in loot filter and for tooltips that show "what every stat on your gear does, and exactly which skills it will impact" [S]. In PoE "using a loot filter is basically mandatory... but it requires third-party tools" [S].

**Lesson:** the genre that lives on random affixes has spent ten years adding tools to cope with them: fewer affixes, crafting to remove randomness, smart loot, filters, and summary deltas. An abstract single power number was the misleading default in D4.

## 13. Dead Cells: affixes vs scrolls (C; colour tags say which stat an item scales with)

1. **Structure.** Gear rolls affixes by weight within rules (deadcells.wiki.gg): one major affix normally, minor affixes capped by gear level, and stat-boosting affixes only on amulets. The bulk of an item's power comes from **your scroll stats** (Brutality red, Tactics purple, Survival green), and each weapon shows which colour it scales with as an aura on the ground [S]. A fan rule of thumb says DPS doubles every +5 stats [S]. Gear level is a roman numeral [S]. Early Access abandoned forging stats onto weapons [S].
2. **Screen.** On pickup a DPS number is compared with the equipped item [M].
3. **Lesson.** The item says **whom it is for** (its colour) before you read any number. The big growth comes from a deterministic track (scrolls), not from the item's roll.

## 14. Vampire Survivors: passives (G: one character, one run)

1. **Gained.** A level-up offers 3-4 random weapons or passives to pick from (a choice step) [M]. Each passive has fixed levels with fixed increments (Spinach +10% Might per level, 5 levels) [M]. The level-up card shows what the next level adds [M].
2. **Evolutions.** A max-level weapon plus a specific passive, then a chest after 10 minutes, gives a fixed evolved weapon [S].
3. **Players.** Evolution recipes were learned from charts (Twinfinite, Prima and others publish "evolution charts" [S]). The fixed recipes made the community document them; they were not hidden by randomness.

**Lesson:** fixed per-level increments shown on the offer card. Pairing two named items into a known third gives demand with zero number randomness.

## 15. Cult of the Lamb: tarot and relics (G for the run)

1. **Tarot [S].** Temporary run buffs. Clauneck offers a pick of two random cards in the dungeon. Three are sold per overworld location at 25 coins. They are unlocked permanently by picking, buying, Knucklebones or quests. "+" and "++" versions are stronger fixed tiers.
2. **Relics [M].** Added in the Relics of the Old Faith update. You carry one, it charges in combat, and it is a fixed named active effect.
3. **Lesson.** Same pattern as Hades boons: fixed effects with fixed tiers, offered by choice. The "+/++" ladder is a fixed-number tier, like DD2's.

## 16. Persona 5 (Royal) and Octopath Traveler: JRPG equipment (C)

1. **Structure [M].** Every weapon, armour and accessory is a fixed named item with fixed stats or one fixed effect. Persona accessories like the Star Bracelet (Nuke attacks +25% [S]) and Will Seed accessories crafted after palace collectibles [S]. Some are restricted to certain characters [S].
2. **Screen [M].** The standard JRPG shop and equip screen shows, **for each party member, whether the item raises or lowers their numbers** (up/down arrows or coloured deltas) before you buy, and greys out those who cannot equip it. Octopath shows per-character stat deltas in the shop list. I could not verify the exact UI from a fetched source; search returned only accessory lists.
3. **Lesson.** The before/after is shown per character, at the point of decision, including "can't use".

## 17. Pillars of Eternity 1/2: uniques, enchanting, soulbound (C)

1. **Structure.** Hand-placed named uniques with fixed enchantments [M]. In Deadfire, **only unique items can be upgraded** with new enchantments, and some upgrades are either/or (Wood Splitter to Feller **or** Wood Bane) [S]. Soulbound items unlock new properties by meeting stated conditions as you use them [S/M].
2. **Players.** A Grim Dawn forum post: because every named item can be upgraded through crafting, you can keep a unique weapon all game, and that "kept me starting characters over and over", at the price of "far fewer options" (Crate forum). A modder: "excellent itemization", but uniques unevenly spread across weapon types [S]. Josh Sawyer loves "unique, magic items... with these long histories" [S].
3. **Lesson.** One named item kept and upgraded on a known path gives long-term demand with full clarity.

## 18. Baldur's Gate 3 (and Larian's reversal on random loot) (C, some party-wide auras [M])

1. **Structure.** Every magic item is hand-made with fixed effects (Larian).
2. **Dev.** Head of design Nick Pechenin (Jan 2026 AMA): "The BG3 approach of handcrafting every magic item worked well", random loot in Original Sin was "frequently confusing", and "Randomization did not save us much time" (FRVR; PC Gamer / GamesRadar headlines; the full articles were truncated). David Walgrave: "We don't do mathematical balancing... We go for 50 [percent] or 100 [percent]", rejecting a robe with "4.5 percent fire damage" as "not cool". Big items stay useful all game, and handmade "is a lot more time-consuming" (Game Developer).
3. **Players.** Praise for a huge, varied, "mostly very good" handmade pool (Bottomfeeder) [S]. Complaints are about inventory sorting, not item clarity (Dexerto) [S].
4. **Lesson.** The studio that shipped random loot twice went back to fixed handmade items, citing confusion. Few, big effects read better than many small ones.

## 19. Others that teach something

- **Monster Hunter World / Wilds (C) [S].** Armour is crafted to a known recipe: you know what you get. Decorations (gems) were random drops, and the RNG was "notoriously stingy". The Wilds director said he "ended up finishing the game without having completed my build". Wilds makes key decorations craftable, which coverage calls an improvement (GamesRadar headline, Steam threads).
- **Anno 1800 / Anno 117 items and specialists (W, by area) — management, but it answers the scope question.**
  - Anno 1800: items slot into a guild house / trade union (production), a town hall (residents) or a harbour office, and affect buildings in that building's radius. Five rarities. Common items come from traders, rarer ones from quests (Anno Union devblog). Devs: "buildings act almost like characters", and items are "the control dials to modify your production chains".
  - Anno 117: renamed them **specialists** (people), slotted in a governor's villa (large radius, slots grow with Prestige), officia (small radius, two slots, no overlap) or one per ship. Devs "followed the discussions around the item mechanic (and the sheer volume of different items)" and adjusted it (devtrackers mirror of the devblog).
  - Anno 1800 Steam: one player asked to drop trade unions and place items per building; another defended the radius because "it makes you plan and focus" [S].
- **Against the Storm (G) [M].** A management roguelite: "cornerstones" are global run-wide perks chosen from a pick of several each season. It is the management-genre twin of Slay the Spire's boss relics; probably in agent B's scope.
- **Pokémon held items (C) [M].** One fixed named item per creature, one sentence ("Leftovers: restores 1/16 HP each turn"). The simplest one-item-per-unit model there is.

---

## Synthesis

### A. What makes an item "I don't know what it does" (the failure modes found)

1. **Random numbers on the item.** D4 affixes ("fall asleep reading"; "arbitrarily complex"), Grim Dawn MI affixes ("too much prayer to RNGesus"), Larian ("frequently confusing"), ITB random pilot skills ("you're stuck with it"), MHW decorations. Every studio here that changed course changed in the same direction: fewer rolls, or rolls moved into deterministic crafting (D4 tempering and masterworking, Wilds craftable decorations, Grim Dawn's guaranteed two affixes).
2. **An abstract single power number.** D4's default compared only Item Power, which is "not always a great indicator of an item's actual value to you". D3 had to split its summary into Toughness and Recovery because variable stats "muddled the information given to the player". A summary number helps only when it is in the unit the player plays for (damage, survival) and shown as a delta on the character.
3. **Rarity that does not track usefulness.** DD: "common trinkets can be better than ancestral". Rarity then misleads instead of informs.
4. **Conditional or position-locked effects.** DD "only work in position 4", D4 "damage on Tuesday". An effect that is dead most of the time reads as "it does nothing".
5. **Too many items.** DD "70% of trinkets are trash", DD2 pool dilution, Anno's "sheer volume of different items", D4 sorting time.

### B. Patterns that give clarity and low frustration with **no added choice step**

1. **Fixed named items: randomness only in which one arrives.** StS, MT, Balatro, Hades keepsakes, DD trinkets, Wildfrost, BG3, FE, Pokémon. One name means one sentence with fixed numbers. The drop can be random, but once you hold the item you know it fully. This is the most common pattern and the one with the fewest complaints.
2. **Same name, fixed tier ladder.** DD2 Sharpness Charm +10/+15/+20%, CotL tarot / + / ++, Hades boon rarities, FE Engage Bond Rings C/B/A/S with fixed stats per rank, Grim Dawn Epic (fixed) vs Rare (rolled). The tier is the only variable, and it maps to one number.
3. **Grows by use, deterministically, with the next value shown.** Hades keepsakes (rank 2 at 25 rooms, rank 3 at 50 more), FE3H battalions (levels 1-5, fixed per-level gains), Pillars soulbound unlocks, Balatro scaling jokers with a live counter. Demand comes from keeping and growing an item, not from rerolling it. The player always knows the next step.
4. **Duplicates merge upward into a known result.** FE Engage 2C to B, 3B to A, 4A to S; Backpack Battles recipes; VS evolutions (weapon plus named passive gives a known evolved weapon). Duplicates become fuel, and the result is known before you merge.
5. **Deterministic upgrades at a shown cost.** ITB weapon upgrades for reactor cores, FE forging, Pillars enchanting (only uniques), D4 tempering and masterworking. Randomness leaves the item and goes into what you can afford.
6. **The reward tier is known from the effort chosen.** DD1: trinket rarity set by dungeon length and difficulty, boss means Very Rare. D3 Smart Loot biases drops to the class. The player knows roughly what they will get before the reward, without a pick screen.
7. **"Whom it is for" tags.** DD hero-only trinkets, Dead Cells colour auras, Wildfrost refusing invalid targets, JRPG shops greying out "can't equip". The item says who it fits before any number is read.
8. **Smart previews in the game's own units, on the unit.**
   - Wildfrost redraws the card with the new numbers.
   - JRPG shops show per-character up/down deltas.
   - The FE battle forecast and ITB's board preview show exact outcomes.
   - Hades Pom level-ups show the old and new value side by side.
   - D3 shows green/red summary deltas.
   - D4's Advanced Compare lists every gain and loss.
   The best previews show the change on the specific character, in the number the player already cares about.
9. **Few, big effects.** D4 cut to 3 stronger affixes so upgrades are readable. Larian: "We go for 50 [percent] or 100 [percent]", not "4.5 percent". Big effects are noticed; small scattered ones are not.
10. **Sets (no choice step, a demand driver).** DD Crimson Court pairs, Grim Dawn sets ("difficult to give up"). A second fixed item adds a fixed bonus, and the player knows what to hunt.

### C. How games use choice (recorded, as asked)

- **Pick 1 of N at a reward:** StS boss relics (3), Hades boons (3), CotL tarot (2), VS level-ups (3-4), Inscryption Woodcarver (3), Against the Storm cornerstones [M].
- **Shops:** Balatro, Backpack Battles (with reroll and lock), MT merchants, ITB, DD Nomad Wagon.
- **Route choice:** MT and StS map nodes, DD mission length (sets the trinket tier).

Choice appears where the item's value depends on the build. Players argue about it ("every boss relic has to be evaluated in terms of what else you have"). The games that avoid a reward pick still give choice elsewhere: in **where to equip** (Hades between runs, Wildfrost which card, DD which hero) or in **which mission to run** (DD). Those choices are part of the equip act or the mission pick, not an extra step. They carry no RNG and come with a preview.

### D. Where the buff lands: global vs character vs workplace (coordinator's question)

| | **Global (G)** | **Character (C)** | **Workplace / slot / position (W)** |
|---|---|---|---|
| Examples | StS relics, MT artifacts, Balatro jokers, VS passives, CotL tarot, Against the Storm cornerstones; Inscryption totems as "all of one tag" | DD trinkets, Hades keepsakes, FE items, rings and battalions, Wildfrost charms, BG3, JRPGs, MT2 equipment, ITB pilots, Pokémon | MT2 rooms ("buff whatever stands there"), Anno items and specialists (building radius), ITB weapons (belong to the mech), Backpack Battles stars, Balatro order, DD position-conditional trinkets |
| Clarity | Highest: one sentence that is always on. A sentence that changes a rule reads better than "+5% to everything", which is invisible. | Good when the unit's own sheet or card shows the delta (Wildfrost, JRPG arrows, FE forecast). Poor when stats are rolled (Loop Hero, D4). | Good when the screen draws the place: stars and lines (Backpack Battles), radius (Anno [M]), the floor (MT2). Poor when the condition is hidden or rarely met (DD "position 4"). |
| Decision interest | Low per item, high as a build (combos: Dead Branch, Balatro order). Usually needs a pick or shop to create a decision. | "Who gets it": matching item to unit, hero-locked or "whom it is for" tags, and attachment (Hades keepsakes as gifts from people; FE Emblems "not just another item"). | "Which place to boost": what to concentrate (Anno "it makes you plan and focus"), and formation planning (MT2 "rewarding a stable formation over constant repositioning"). |
| Micromanagement | None: nothing to reassign. | Re-equip when units die, leave or change role. DD loses trinkets with a dead hero unless the party wins and scavenges. Hades limits swaps to between runs or regions (Steam: "the flexibility is the issue"). Permanent attach (Wildfrost) removes swaps but makes the first decision heavy. | None when workers move (the item stays with the place); the cost moves to placing the building or slot. Dead items when nobody or nothing fits the place (DD). Anno players debated a per-building vs radius scope; Anno 117 cut the item volume. |
| Ties to the rest of the game | To the economy and run arc. | To unit identity, leveling and relationships (Hades, FE). Items that grow with the unit (battalions, keepsakes) tie into "units grown, not replaced". | To layout and production chains (Anno: "the control dials to modify your production chains"; buildings "act almost like characters"). |

**Mixed games read best when each item type has one scope.** MT2 splits artifact (G), equipment (C) and room (W) into three card types. ITB splits pilot (C) from weapon (mech slot). Anno 117 made W-scope items into "people" slotted in a place. No game in this survey had one item whose effects land on several scopes at once; where an item's effect depended on a hidden condition, players called it dead or confusing (DD, D4).

---

## Sources

Opened and read (fetched):
- Slay the Spire Wiki (wiki.gg), Relics: https://slaythespire.wiki.gg/wiki/Relics
- Game mechanics analysis pages (unofficial): https://saschb2b.github.io/game-mechanics/games/slay-the-spire/design-tensions ; https://saschb2b.github.io/game-mechanics/games/balatro/design-tensions
- Darkest Dungeon Wiki, Trinkets (DD1): https://darkestdungeon.wiki.gg/wiki/Trinkets_(Darkest_Dungeon) ; Trinkets (DD2): https://darkestdungeon.wiki.gg/wiki/Trinkets_(Darkest_Dungeon_II)
- Steam Workshop comments, DD trinket rebalance mod: https://steamcommunity.com/sharedfiles/filedetails/comments/931204308
- GameBanshee, DD2 Trinkets and Baubles update: https://www.gamebanshee.com/xfwcx
- Hades Wiki (Fextralife), Keepsakes: https://hades.wiki.fextralife.com/Keepsakes
- n4g, Hades 2 keepsakes community: https://n4g.com/articles/hades-2-community-approves-the-new-and-improved-keepsakes
- Wildfrost Wiki, Charms: https://wildfrostwiki.com/Charms
- Backpack Battles Wiki, Game Mechanics: https://backpackbattles.wiki.gg/wiki/Game_Mechanics
- ludo.guide, Into the Breach pilots: https://www.ludo.guide/guide/into-the-breach/pilots
- Fire Emblem Wiki, Bond Ring: https://fireemblemwiki.org/wiki/Bond_Ring ; Battalion: https://fireemblemwiki.org/wiki/Battalion
- gameranx, FE Engage team on emblems and balance: https://gameranx.com/updates/id/430110/article/fire-emblem-engage-team-discusses-emblems-and-game-balance/
- Blizzard, D4 Season 4 Loot Reborn: https://news.blizzard.com/en-us/article/24077223
- mein-mmo, D4 items frustrate players: https://mein-mmo.de/en/why-does-the-game-insist-on-being-so-boring-items-frustrate-players-in-diablo-4,1087697/
- Den of Geek, D4 Advanced Tooltip Compare: https://www.denofgeek.com/games/diablo-4-best-hidden-setting-compare-gear
- GameBanshee, D3 item comparison then and now: https://www.gamebanshee.com/kxf39
- Grim Dawn official guide, The Hunt for Loot: https://www.grimdawn.com/guide/items/the-hunt-for-loot
- Crate forum, Grim Misadventure #169: https://forums.crateentertainment.com/t/grim-misadventure-169-frequently-infrequent/97645/1 ; Item Design in Gaming: https://forums.crateentertainment.com/t/item-design-in-gaming/45330
- Dead Cells Wiki, Affixes: https://deadcells.wiki.gg/wiki/Affixes
- Game Developer, BG3 item balancing (Walgrave): https://gamedeveloper.com/design/baldur-s-gate-3-s-item-balancing-went-big-because-small-stat-changes-are-not-cool-
- FRVR, Larian on hand-crafted loot: https://frvr.com/blog/news/baldurs-gate-3-proved-hand-crafted-loot-is-better-for-crpgs-than-randomised-says-larian/
- Anno Union devblog, All about items: https://www.anno-union.com/devblog-all-about-items/ ; Anno 117 specialists (devtrackers mirror): https://devtrackers.gg/anno-1800/p/c092b889-devblog-an-empire-built-on-specialists

Search-summary only [S] (page not opened or truncated):
- PC Gamer, Giovannetti interview: https://pcgamer.com/slay-the-spire-designer-discusses-new-characters-and-card-game-inspirations ; StS Steam boss-relic threads: https://steamcommunity.com/app/646570/discussions/0/1742232339939829970
- Monster Train: https://www.supercheats.com/monster-train-walkthrough-guide/artifacts-guide ; https://gameplay.tips/guides/7842-monster-train.html ; MT2 equipment and rooms: https://github.com/Monster-Train-2-Modding-Group/Trainworks-Reloaded/wiki/Custom-Equipment-and-Room-Cards ; https://pcgamer.com/games/roguelike/monster-train-2-review
- Hades keepsake Steam threads: https://steamcommunity.com/app/1145360/discussions/2/2632850678907577686
- Balatro joker order and odds: https://www.destructoid.com/how-to-order-jokers-in-balatro/ ; https://saschb2b.github.io/game-mechanics/games/balatro/jokers ; PC Gamer 1.1 revamp (headline only): https://pcgamer.com/games/roguelike/balatro-1-1-will-include-new-jokers-plus-a-revamp-of-a-really-confusing-existing-one
- Inscryption totems and sacrifice: https://inscryption.fandom.com/wiki/Totem (blocked; snippet) ; https://sites.google.com/view/kaycees-mod-general-info/tips/map-nodes
- Loop Hero: https://www.pcgamer.com/uk/loop-hero-tips-guide ; https://steamcommunity.com/app/1282730/discussions/0/3112522283872804131
- Backpack Battles recipes: https://www.pcgamesn.com/backpack-battles/recipes ; Backpack Hero: https://store.epicgames.com/news/backpack-hero-makes-inventory-management-a-blissful-delight
- ITB pilots: https://steamcommunity.com/app/590380/discussions/0/2650805212055727912
- FE Engage reviews: https://kotaku.com/fire-emblem-engage-review-nintendo-switch-three-houses-1850059780
- D3 Loot 2.0 and Smart Loot: https://www.escapistmagazine.com/?p=94454 ; https://di.diablowiki.net/Smart_loot (blocked) ; BlizzardWatch "tooltips lie": https://blizzardwatch.com/2015/05/23/9-important-diablo-3-gear-stats/ ; Windows Central D4 compare: https://www.windowscentral.com/gaming/the-one-diablo-4-tip-i-wish-i-knew-before-i-started-playing
- Last Epoch: https://www.pcgamesn.com/last-epoch/review ; https://sportskeeda.com/mmo/diablo-4-vs-last-epoch-5-major-differences-between-the-two-arpg
- Dead Cells stats and scrolls: https://deadcells.fandom.com/wiki/Stats (blocked; snippet) ; https://kotaku.com/dead-cells-the-kotaku-review-1828108795
- Vampire Survivors evolutions: https://primagames.com/gaming/vampire-survivors-weapon-evolution-guide
- Cult of the Lamb tarot: https://www.gameskinny.com/tips/cult-of-the-lamb-how-to-get-tarot-cards-and-their-effects/ ; https://www.gamepressure.com/cult-of-the-lamb/tarot-cards/zc101d6
- Persona 5 accessories: https://segmentnext.com/persona-5/best-accessories
- Pillars: https://www.gamepressure.com/pillars-of-eternity-2/crafting-and-enchanting-items/z4ae59 ; https://www.nexusmods.com/pillarsofeternity2/mods/111 ; https://www.pcgamer.com/au/pillars-of-eternity-interview/
- BG3 / Larian: https://www.pcgamer.com/games/rpg/larians-learnt-a-lot-from-baldurs-gate-3-going-into-divinity-including-the-fact-that-hand-crafted-loot-is-probably-better-randomization-did-not-save-us-much-time (truncated) ; https://www.gamesradar.com/games/rpg/larian-learned-divinity-original-sins-random-loot-is-frequently-confusing-and-didnt-save-us-much-time-which-is-why-baldurs-gate-3-and-now-divinity-are-handcrafted (truncated) ; https://bottomfeeder.substack.com/p/picking-apart-baldurs-gate-3-part-266 ; https://dexerto.com/baldurs-gate/baldurs-gate-3-players-have-one-major-complaint-about-items-2369062
- Monster Hunter decorations: https://gamesradar.com/games/monster-hunter/monster-hunter-wilds-lead-was-also-crushed-by-monster-hunter-worlds-brutal-decoration-rng-i-ended-up-finishing-the-game-without-having-completed-my-build
- Anno 1800 trade union debate: https://steamcommunity.com/app/916440/discussions/0/6770657417429068181
