# A. Which crafting mechanics are fun, and why?

Research note for E-0087, question A. Sources are linked inline. **[mem]** marks a fact I state from my own memory rather than from a page fetched or a search snippet read on 2026-11-06. Steam discussion pages were age-gated to the fetcher, so player quotes from Steam come from search snippets.

Our lens, set by the designer: airaider is a squad builder and a turn-based RimWorld. So each system gets three extra checks. **Who:** does the crafter's skill, talent or trait matter? **Squad:** does the output shape a particular merc or squad? **Bench:** does it fit colonist work at a workstation, or is it a stand-alone minigame?

---

## 1. Potion Craft (designer favourite)

**What the player does.**
1. Pick a base. Water at the start, Oil and Wine later; each base is its own map with the same effects in different, rotated or flipped spots ([Steam store](https://store.steampowered.com/app/1210320): "Add the base: water, oil, or… something else"; players on [Steam](https://steamcommunity.com/app/1210320/discussions/0/595134792309256570) note the oil map "has access to the same early effects... slightly rotated", the wine map is "completely flipped"). That makes three maps in all.
2. Drop an ingredient into the cauldron. Each ingredient has a fixed path shape (a line, an arc, a zigzag) that is added to the potion's planned route ([StackUp](https://www.stackup.org/post/review-potion-craft): "each herb has a pre-determined track"). A fire potion is "a single air herb to move the needle north, then a bunch of fire herbs to move the needle to the west" ([Twinfinite via search](https://twinfinite.net/2022/12/potion-craft-alchemist-simulator-review-panacea-hecticness/)).
3. Grind the ingredient in the mortar first to lengthen its path ("Just like espresso, the fineness of the grind matters!", [Steam store](https://store.steampowered.com/app/1210320)). Grinding extends the path; it does not change its direction.
4. Stir to move the marker along the queued path. Add water to pull it straight back toward the map origin. Use bellows heat on whirlpools [mem for whirlpools].
5. Salts are bought or made late: Sun and Moon salt rotate the marker and its pending path, about 1,000 grains per full turn. Void salt deletes the queued path ([Steam threads](https://steamcommunity.com/app/1210320/discussions/0/3448087938660481342)).
6. The fog lifts as you travel. Landing on an effect icon gives that effect, at up to three strength tiers by how exactly you hit it ([Wikipedia](https://en.wikipedia.org/wiki/Potion_Craft): "closer alignment makes stronger potions"). Bone zones on the map destroy the brew [mem].
7. Name the bottle and pick its shape, label and colours. This is cosmetic ([Steam store](https://store.steampowered.com/app/1210320); I found no source saying shape affects strength). Finished recipes are saved and can be re-brewed in one click [mem].
8. Customers state needs in words ("a healing potion for a headache"). You sell, haggle on price, or turn them away, and wrong answers cost reputation ([Wikipedia](https://en.wikipedia.org/wiki/Potion_Craft)). The garden yields a random set of ingredients each day.

**Why it's fun.** Ingredients are vectors and the recipe is a route, so you are doing spatial planning, not reading a checklist. PC Gamer: it "captures the magic of invention and creation in a way more 'realistic' crafting systems often don't". RPS: "tactile but never difficult" (both quoted on [Wikipedia](https://en.wikipedia.org/wiki/Potion_Craft)). Uncovering the map "captures the feeling of being an alchemist conducting experiments" (Twinfinite via search).

**Failure modes.** Exploring burns stock: "precious ingredients have been wasted for a discovery that is only useful in the future". Demand runs ahead of knowledge, since customers "can order potions you haven't discovered yet". Once you know the map, discovery is over and only repetition is left. [StackUp](https://www.stackup.org/post/review-potion-craft) compares it to "'clicker' games where you are barely needed to be present". One review calls haggling "the least intuitive of the mechanics" (search snippet; source page not confirmed).

**Fun decision vs busywork.** The fun decisions are which ingredients, in what order, how far to grind each, which base, and when to spend salt. Mouse-grinding and stirring are dexterity, and re-brewing a known recipe is busywork, which the auto-brew button already admits.

**Text-playable weekly version.** Each material has a 2-D vector (say Fire +3 / Earth -1). A brew is an ordered list of up to 4 materials, each with a grind step 1-3 (more distance, costs labour). The engine prints the end coordinate and which effect zone it lands in: *"Lands 0.4 from Vigor (tier 2). Passes through Rot (spoils 1 dose)."* A base (water/oil/spirit) rotates the frame, so the same herbs mean different things. The map is a fogged effect grid that gets revealed as you brew. Saved recipes repeat automatically as bills.

**Transfer: HIGH.** The vector-and-threshold core is pure arithmetic and lives on a printed preview. Who: none in Potion Craft, but grind or labour points could come from the alchemist merc's skill, and a talent could reveal fog. Squad: potions are consumables a merc carries. Bench: good, since design-once-then-repeat-as-a-bill is exactly how RimWorld works.

## 2. Kingdom Come: Deliverance 1 and 2 (designer favourite)

**Alchemy, step by step** ([KCD wiki](https://kingdomcomedeliverance.wiki.gg/wiki/Alchemy)).
1. Hold the recipe from the Herbarium; Henry must be literate to read it ([Prima via search](https://primagames.com/?p=35887)).
2. Pour the base (water, wine, oil or spirits) into the cauldron. This is "always the first step".
3. Grind herbs in the mortar if the recipe says so.
4. Add herbs in the written order and at the written time.
5. Pump the bellows to boil. Each extra pump adds a boil turn, timed with the sand-glass (optional).
6. Distil or pour into phials.

Getting an ingredient amount wrong "always causes failure". Every other mistake costs one potion out of three, and you get one free error, plus more with perks. You can auto-brew a recipe you have made before (Routine perk). KCD2 has quality tiers Weak/Normal/Strong/Henry's ([Raiderking via search](https://raiderking.com/?p=12283)).

**Blacksmithing (KCD2)** ([Destructoid](https://www.destructoid.com/kingdom-come-deliverance-2-blacksmithing-guide-and-tips/), [Sportskeeda](https://www.sportskeeda.com/esports/blacksmithing-kingdom-come-deliverance-2-explained)).
1. Heat the blank in the furnace with bellows.
2. Strike it on the anvil in rhythm ("hammer the piece evenly according to the rhythm and you will get a higher quality workpiece").
3. Reheat when it cools.
4. "Quench and Finish"; the stats are revealed.

KCD1 had no forging, only a grindstone sharpening minigame (rotate the blade against the wheel) [mem]. KCD2 weapon sharpening still uses the grindstone [mem].

**How it is rated.** Alchemy: the realism is the draw. One player "enjoyed the alchemy system on the first playthrough but found it too tedious to repeat" (Steam, via search). One potion takes "a few minutes" ([Gamepressure guide via search](https://www.gamepressure.com/kingdom-come-deliverance/alchemy/zcaa7c)). PC Gamer: "After 75 hours, I finally cracked what I was doing wrong in ... KCD2's terribly explained alchemy system" ([headline](https://pcgamer.com/games/rpg/after-75-hours-i-finally-cracked-what-i-was-doing-wrong-in-kingdom-come-deliverance-2s-terribly-explained-alchemy-system)). Smithing: Gamepressure's review calls it "one of the most relaxing things in the game" but also "surprisingly shallow", adding that it "quickly stops gaining further depth" ([review](https://www.gamepressure.com/editorials/reviews/kingdom-come-deliverance-2-review-henry-has-come-to-visit-us-agai/z174f)). A Steam player calls it "about as basic as you get" (via search).

**Fun decision vs busywork.** Almost everything in KCD crafting is execution: following steps, counting turns, keeping rhythm. The real decisions are few: which recipe, which quality of herb, whether to hand-brew (more potions) or auto-brew, and whether to spend scarce herbs. What players actually love is the ritual and the fiction (reading a period recipe, the smell of the workshop), plus mastery that pays: perks and errors allowed, and Henry-quality output from your own hand.

**Text-playable weekly version.** Keep the ritual as fiction and the mastery as a stat. A recipe lists its steps ("wine base, ground nettle, boil 2, add sage, distil"). The alchemist merc runs it as a bill. Each step makes one skill check against difficulty, and fumbles cost doses the way KCD errors do. The player's decisions are which merc runs it, whether to "hand-supervise" (spend the merc's week for +1 tier but no fieldwork), and whether to deviate from the recipe on purpose (swap sage for a rarer herb) to try a variant. The LLM narrates the brew from the step log.

**Transfer: MEDIUM.** The minigames themselves transfer LOW, because they are dexterity. Mastery-as-error-tolerance and step-recipes transfer HIGH. Who: strong, since the skill sets how many errors you are allowed (exactly "quality from the worker"). Squad: potions and gear go to one person. Bench: yes once auto-brew exists.

## 3. Atelier series (Arland, Mysterious, Ryza)

**What the player does.** Pick a recipe whose slots take either a named item or a category ("(Vegetable)"). Choose which specific stack fills each slot. Each material carries element values (fire/ice/bolt/air), a quality number and 0-3 traits. Element totals cross thresholds that unlock effect tiers ("Physical DMG XS → S"), and a running Estimate previews quality and effects as you add each item ([Ayesha manual](https://www.koeitecmoeurope.com/manual/duskdx/ayesha/en/3600.html); [Lulua](https://moegamer.net/2020/12/11/atelier-lulua-the-scion-of-arland-fourth-generation-alchemy/)). You pick up to 3 traits to inherit. Two compatible traits **merge** into a higher one, and top traits need 4-8 merges ([Giant Bomb via search](https://www.giantbomb.com/games/3030-50154/)). Sophie lays materials as shapes on a grid, and Firis/Sophie 2 add catalysts that reshape the grid or add bonuses ([GameSkinny via search](https://www.gameskinny.com/?p=68826)). The output can itself be a material, so traits climb across chains: craft an intermediate with a trait, then feed it forward [mem].

**Why fun.** Lulua: the "lack of guesswork in creating effects" makes it "a puzzle to be solved", "never feels daunting". Consumption happens only when you finalise, so failures are visible beforehand. The Mysterious grid "keeps the synthesis process engaging since you're thinking about each item placement" (GameSkinny via search).

**Failure modes.** Uniform materials kill the choice: "ingredient uniformity sucks a lot of fun out of the alchemy system" ([HonestGamers, Ayesha](https://www.honestgamers.com/11856/playstation-3/atelier-ayesha-the-alchemist-of-dusk/review.html)). Optional depth goes unused: "all the awesome traits aren't really necessary" (Sophie DX review via search). Trait-chain farming runs long through wiki trees [mem].

**Transfer: HIGH.** It is all numbers with a preview, and inheritance maps 1:1 onto our materials with skill mods. Who: in Atelier the alchemist level caps trait count (Lulua). For us, a smith's skill could set the trait slots (2 at Novice, 4 at Master). Squad: inherited mods tailor gear to one merc. Bench: good; the design is a one-time choice and the bill can repeat it.

## 4. Path of Exile (orbs, bench, Harvest) and Diablo 2 (runewords, Cube)

**What the player does.** PoE: apply currency orbs to an item. Each orb is one operation: reroll all mods (Chaos), add one random mod (Exalt), remove one random mod (Annul). Then lock a slot with the crafting bench (one deterministic mod for a known price). Harvest briefly offered targeted operations. D2: socket a white base, insert runes in exact order (Enigma = Jah Ith Ber in 3-socket armour) to get a fixed, powerful output, and use the Cube to upgrade 2-3 runes to the next tier ([D2 wiki](https://www.purediablo.com/d2wiki/Ber)).

**Why fun.** Each orb press is a tense decision under risk. GGG: players should keep "the tension of using a currency orb without knowing the outcome". If results are guaranteed there is "nothing left to achieve" ([Harvest manifesto](https://www.pathofexile.com/forum/view-thread/3069670)). D2 runewords: a fixed recipe whose difficulty sits entirely in collecting rare inputs, producing "a lot of variety while keeping the mechanics extremely simple" (search summary).

**Failure modes.** "glorified slot machine", "gambling instead of crafting" ([PoE forum](https://www.pathofexile.com/forum/view-thread/3766365)). Experts only: it is "so easy to make massive, expensive mistakes" that players hand items to others (Reddit via search). When Harvest made crafting deterministic, near-perfect items flooded in and other systems became redundant, so GGG nerfed it.

**Transfer: MEDIUM.** The operations-as-cards idea is great in text ("Annul: remove a random mod. Cost 1 Void essence"). Open-ended spam rerolls are bad for a weekly cadence. Who: none in PoE, which is the gap to fill: skill could add a "protect one mod" option. Squad: strong; runewords are build-defining. Bench: fine as a queued job; bad as a gold-spam button.

## 5. SMT / Persona fusion; Monster Rancher combining

**What the player does.** Pick two (or three) demons; the arcana/race table plus average level fixes the result species. Then choose which skills from the parents carry over: random in older games, player-picked in SMT IV and later ([Siliconera](https://www.siliconera.com/demon-fusion-is-more-convenient-than-ever-in-shin-megami-tensei-iv/)). In Persona Portable, inheritance types weight which skill families pass down ([MegaTen wiki](https://megatenwiki.com/wiki/Skill_Inheritance)). Monster Rancher: the first-picked "seed" parent sets technique inheritance, and stats are a weighted average of the parents' ([LegendCup FAQ](https://legendcup.com/faqmr2combining.php)).

**Why fun.** Breeding toward a planned build across generations is "half the fun", and a "min/max gamer... will have a field day" (review via search). It turns surplus units into progress.

**Failure modes.** Random inheritance led to "veterans abandoning fusions" ([Siliconera](https://www.siliconera.com/demon-fusion-is-more-convenient-than-ever-in-shin-megami-tensei-iv/)). Fusion calculators solve the tree, so the player is just executing a web lookup [mem].

**Transfer: MEDIUM-HIGH.** "Fuse two of your materials: the result's base comes from the table, you pick 2 of the parents' mods to keep" is text-native. Who: weak in source, but our smith's skill could raise kept-mod count. Squad: strong. Bench: fine.

## 6. Monster Hunter; Battle Brothers taxidermist

**What the player does.** MH: each weapon node in an upgrade tree lists exact monster parts (Rathalos Plate, etc.). You pick a target node, hunt that monster repeatedly, carve parts (rare parts drop at ~2-5% [mem; plate rates on fan wikis vary]), then forge. Battle Brothers: beasts drop trophies, and the taxidermist "for a price" turns them into cloaks, armour attachments, shields and drugs. You see a recipe only when you hold all its parts; after one craft, "its recipe and all components stay visible", telling you "what to hunt for next" ([dev blog #103](https://battlebrothersgame.com/dev-blog-103-crafting)).

**Why fun.** The crafting picks the next fight. Battle Brothers devs: trophies make "fighting beasts more rewarding" and rare trophies drive exploration. MH: the tools to steer drops plus guaranteed-rarity bounties keep the farm bearable ([PC Gamer](https://www.pcgamer.com/au/how-monster-hunter-world-makes-grinding-fun), per search summary).

**Failure modes.** "frustration when that one item I needed... won't drop" (same piece). Battle Brothers players found trophies' sale value made crafting feel like a poor trade ([Steam](https://steamcommunity.com/app/365360/discussions/2/1649918058735855496/?ctp=2)).

**Transfer: HIGH.** Contracts already take a week. "Ghoul Mantle needs 3 Ghoul skins (you have 1)" can be shown on the contract board. Who: Battle Brothers ignores the crafter, so we would add the worker. Squad: excellent (attachments per merc). Bench: yes.

## 7. RimWorld quality; Dwarf Fortress moods

**What the player does.** RimWorld: queue a bill at a bench and pick which colonist may work it. Quality is rolled once from a distribution set by skill. At skill 0, 64.6% of results are Awful; at 20, 9.5% are Masterwork. Legendary "can never be made naturally" and needs Inspired Creativity (+2 tiers) or a production specialist (+1) ([RimWorld wiki](https://rimworldwiki.com/wiki/Quality)). DF: a dwarf enters a strange mood, claims a workshop, demands specific materials, and makes an artifact (above masterwork) while rising to Legendary skill. Failure means insanity ([DF wiki](https://dwarffortresswiki.org/Strange_mood)).

**Why fun.** The worker is the story: which colonist made the legendary longsword. DF moods are emergent quests ("he wants bone and a rare gem, now") [mem for the player-sentiment framing].

**Failure modes.** In RimWorld the player only decides who works, so it is near-automatic. DF moods can demand materials you do not have [mem].

**Transfer: HIGH.** This is the designer's model. Who: maximal. Squad: recruit for crafting talent, and then which merc's gear gets the inspired roll matters. Bench: definitionally.

## 8. Skyrim alchemy

**What the player does.** Each ingredient has 4 hidden effects. Two or three ingredients that share an effect make a potion with every shared effect. Eating reveals the first effect, and perks reveal up to all four. The UI greys out pairings already tried and failed ([UESP](https://en.uesp.net/wiki/Skyrim:Alchemy)).

**Why fun.** Deduction across a shared-property graph; some players alchemise "purely to... discover new effects" (forum via search). **Failure.** A known exploit loop with Fortify Enchanting and Restoration [mem], and web tables end discovery. **Transfer: HIGH** for the logic (hidden tags, overlap, a journal of tried pairs). Who: perks reveal more effects, which suits an "Herbalist" talent. Bench: yes.

## 9. FFXIV synthesis

**What the player does.** A turn-based puzzle: push Progress to 100% before Durability hits 0, while raising Quality, spending CP on actions. A random Condition each turn (Normal/Good/Excellent/Poor) boosts some actions ([Icy Veins](https://www.icy-veins.com/ffxiv/crafting-basics-in-ffxiv)).

**Why fun.** Resource juggling with a random state each turn, and it is fully turn-based. **Failure.** Solved: the Raphael solver gives "quality-optimal rotations" ([r/ffxiv](https://reddit.birdcat.cafe/r/ffxiv/comments/1dwaisz/i_made_a_crafting_rotation_finder_raphael_xiv)). Players call it "convoluted and boring" and macro it (Reddit via search). **Transfer: LOW-MEDIUM.** It is text-playable, but 15-30 steps per item is too many for a weekly decision, and per-item repetition is busywork. Who: stats gate it. The one idea to keep: a single "Good/Excellent condition this week" modifier.

## 10. Terraria reforging

Pay the Goblin one-third of the item's value to reroll its prefix uniformly at random, with no memory ([wiki](https://terraria.wiki.gg/wiki/Reforging)). Guides estimate ~20 tries for a target, and the dev added a 1-second lock "to prevent accidentally skipping the 'best' modifier". That lock is a symptom of mindless click-spam. **Transfer: LOW.** No decision, no worker, a gold sink. Note: our current Smithy roll is this pattern, with one roll.

## 11. Cultist Simulator; Little Alchemy; Dragon Quest pot

Combine cards or elements in slots and see what results, with almost no hints. Opacity "works with the narrative framing" ([MetaFilter citing PC Gamer/Kotaku](https://metafilter.com/180456/So-two-Shoggoths-walk-into-an-opticians)), but it is "overwhelming" (search summary). Little Alchemy has 500+ elements, which drives players to hints, and players praise clear "can't combine" feedback ([Pratt critique](https://ixd.prattsi.org/2024/02/design-critique-little-alchemy-2-ios-app/)). The DQ pot needs "experimentation or consulting guides" ([dragon-quest.org](https://dragon-quest.org/wiki/List_of_alchemy_recipes_in_Dragon_Quest_VIII)). **Transfer: MEDIUM.** Discovery is a nice one-shot, but blind search without feedback becomes a wiki lookup. *DOS2* is the cautionary sibling: combinable junk with unclear use ("everything past that looks like junk", Steam via search).

## 12. Slay the Spire campfire; Hades hammer; Loop Hero camp

StS: at a rest site, choose upgrade-one-card or heal 30% ([guide](https://sts2.untapped.gg/en/guides/rest-sites)). Hades: the hammer offers 3 weapon mods, choose 1, no reroll ([Maxroll](https://maxroll.gg/hades-2/guides/hades-2-daedalus-hammer-upgrades)). Loop Hero spends run resources on camp buildings between runs [mem]. **Why fun.** One scarce slot and a sharp opportunity cost. **Transfer: HIGH.** "This week the Smith can do one: temper Brak's axe, or forge from the wyrm scale." Who: weak in source; for us the offer count could come from the smith's skill. Squad: Hades-style mods define a build.

---

## The 6 strongest transferable patterns

1. **Materials as additive property vectors with threshold effects (Atelier elements, Potion Craft map).** Each material prints numbers. A brew or forge sums them, and crossing a threshold unlocks an effect tier, all shown in a preview before anything is consumed. *Example:* "Wolf pelt (Warm 2, Tough 1) + Bog resin (Tough 2, Rot 1) → Tough 3 = Padded II; Rot 1 shy of 'Stinks'. Add a salt? (cancels Rot)".

2. **Choose what to inherit, under a slot cap set by the crafter (Atelier traits, SMT IV skills, Monster Rancher seed).** Inputs carry mods, and the player picks which pass into the output. The worker's skill or talent sets how many, so WHO crafts is the lever. *Example:* "Hilde (Smithing 3★) may keep 3 of 5 mods from these two materials into Brak's axe; Odo (1★) keeps 2."

3. **Quality from the worker, with rare inspiration spikes (RimWorld, DF moods, KCD error tolerance).** Bills run at a workstation, and the assigned merc's skill shifts the quality distribution or how many fumbles they can absorb. Rare events (an "inspired" week, a DF-style mood that demands a named material) are the only route to Legendary. *Example:* "Hilde is inspired: her next forge rolls +2 tiers. She asks for the wyvern bone you hold." This makes recruiting a crafter a squad-building decision.

4. **Recipes that point at the next contract (Monster Hunter tree, Battle Brothers trophy book).** Once a recipe has been seen, it stays listed with its missing parts, and the contract board flags fights that drop them. Crafting then chooses the week's mission, and its output is gear for a specific merc. *Example:* "Ghoul Mantle (+2 Resolve, for Brak): needs 3 Ghoul hide (have 1). Contract 'Barrow at Eld' drops Ghoul hide."

5. **One bounded, chosen gamble on top of a deterministic base (PoE bench + orb, Hades pick-1-of-3).** The base result is certain and previewed. The player may then spend a scarce essence on one risky operation with stated odds, or pick from an offered set. That keeps PoE's tension without the slot machine. *Example:* "Base result known. Optional: Quench in dragon-blood (40% +½★ one mod, 15% lose a mod). Or pick one of 3 tempers offered by Hilde's skill."

6. **Discovery that persists as a journal (Potion Craft fog, Skyrim greyed pairs, Battle Brothers sticky recipes).** Experimenting reveals properties or map regions permanently. Failed combinations are recorded, and a talent ("Herbalist") reveals more per test. That makes first-time play exploratory, and later play becomes queued bills. *Example:* "Tested Nightcap + Ash: no shared effect (logged). Ilsa (Herbalist) tasted Nightcap: reveals Sleep, Numb."

## The 6 worst pitfalls

1. **The uniform reroll button (Terraria, PoE chaos-spam, our current Smithy roll).** It involves no decision, ignores the worker and drains gold. The fix is to make each roll a chosen operation with a worker-set ceiling.
2. **A fixed puzzle that gets solved (FFXIV solvers, fusion calculators, Skyrim tables).** If the inputs are the same every game, a spreadsheet wins. Variety must come from dealt inputs: which materials dropped and which mercs you have.
3. **Execution and ritual as gameplay (KCD hourglass and rhythm, Potion Craft hand-grinding, FFXIV 20-step crafts).** It is charming once and a chore the hundredth time. Keep the ritual as LLM flavour and the mastery as a stat, and auto-repeat any recipe after its first design as a bill.
4. **Blind discovery with no feedback or demand ahead of knowledge (Cultist Sim, Little Alchemy, DQ pot; Potion Craft customers asking for undiscovered potions).** Players go to the wiki or feel cheated. Always print why a combination failed, and never demand an output the player cannot yet find.
5. **Materials and traits that don't matter (Atelier Ayesha uniformity, "traits aren't really necessary", DOS2 junk, low-value Battle Brothers trophies).** If any stack is as good as another, or the output is optional, the system is inventory clutter. Every material must differ along a printed axis, and crafted output must beat what the shop sells for that specific merc.
6. **Crafting detached from the squad (any minigame in which the crafter is the player's hand, or deterministic best-in-slot like PoE Harvest).** If WHO crafts doesn't matter, the bench stops being a reason to recruit or assign mercs. If perfect gear is deterministic, it kills loot hunting. Tie quality ceilings and inheritance slots to the worker, and keep the final half-star to a chosen, bounded gamble.
