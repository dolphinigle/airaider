# E. Chase loot with readable RNG: a survey

E-0449, survey agent E, 2026-12-04. This is research only, not a design. The question: how do chase-loot games keep random items **readable** (the player knows what an item does on the unit wearing it) and the chase **fun** (an endgame hunt worth doing) without a pick-1-of-N choice step? Each game also gets a tag for where the buff lands: **G** = global (the whole account, roster or company), **C** = character (the unit holding it), **W** = a place or a thing (a weapon, a slot, a building).

**How to read the marks.** A fact with no mark was read on a fetched page (the source is named in the line or in the sources list). **[S]** = only from a search-result summary; the page was not opened or was blocked. **[M]** = from my memory only, not checked this session. Quotes in "double quotes" come from fetched pages, or from search summaries where marked [S].

**Blocked sources.** poewiki.net and poe2wiki.net (Anubis bot wall, "Access Denied"). The pathofexile.com Harvest manifesto thread (401). icy-veins.com (403 on every page, D4 and Genshin), kotaku.com (403), gamespot.com (403), mobalytics.gg (403), support.lastepoch.com (403), wowhead.com (SSL error), bungie.net (JavaScript-only, empty), sportskeeda.com (405). PC Gamer and GamesRadar article bodies came back cut to the headline, so their claims are headline-only or [S]. Fandom wikis were avoided (agent A found they all return 402). Pages that did work: news.blizzard.com, maxroll.gg (D4, Last Epoch, PoE2), devtrackers.gg, forum.lastepoch.com, pathofexile.com forum threads (not the manifesto), wiki.warframe.com, warframe.com patch notes, darkestdungeon.wiki.gg, eldenring.wiki.gg, bandainamcoent.com, grimdawn.com, battlebrothersgame.com, taptap.io, mein-mmo.de, gamerant.com, us.forums.blizzard.com, dtgre.com, dexerto.com, gamedeveloper.com.

---

## Quick table

| Game | What is random | How the screen makes it readable | How the chase is steered | Scope |
|---|---|---|---|---|
| Path of Exile 1 | base, 1-6 affixes from a big pool, tier, value in tier range | tier and range in the Alt view; colour by rarity; loot filters | currency crafting, essences, item level, trade | C |
| Path of Exile 2 | same, tier numbers reversed | "T#" on mods, but the top tier differs per base and is not shown | essences and omens give targeted mods | C |
| Last Epoch | up to 4 affixes, T1-T7, value in range, forging potential | tier and range in a Ctrl+Alt view; Exalted items purple; filter by affix | deterministic crafting to T5; T6-7 drop-only; Legendary Potential | C |
| Diablo 4 (S4 onward) | 2-3 (later 4) affixes from a cut pool, Greater Affix chance | Greater Affix icon and sound; advanced compare view (green/red) | Tempering picks the affix (S11), Masterworking ranks | C |
| Diablo 3 | Ancient / Primal tag, stat values | Ancient label, Primal red border | smart loot, Kanai's Cube, guaranteed first Primal | C |
| Grim Dawn | prefix + suffix on bases; MIs with fixed core | name colour per rarity; filter | monster-specific drops (MIs), fixed-stat epics and legendaries | C |
| Torchlight Infinite | 6 affixes, tier, corrosion gamble | tier numbers, rarity colour | two-stage crafting, lock up to 2, keep before or after | C |
| Borderlands | parts, manufacturer, element, rarity | the item card: rarity colour, stat bars, compare arrows | farm a named boss for its fixed legendary | C |
| Destiny 2 | perks per column, tier (2025) | perk columns, all options visible; tier pips | patterns (crafting), focusing, tier drop odds | C (weapon) |
| Warframe Riven | 2-3 good stats, 0-1 curse, values | "veiled" until a challenge is done; stats on the mod card | Kuva reroll showing old and new | W (one weapon) |
| Monster Hunter | talisman skills and slots; decorations | skill names and levels, slots drawn | craft decorations (Wilds); melding pot | C |
| Lost Ark | accessory engravings, polish effects | effect names; "keep the old roll" option | lock options, keep-old rerolls | C, some G |
| Genshin / HSR | set, piece, main stat, 3-4 substats, which substat grows | stat list only; no tier or range shown | choose main stat (resin, elixir); later choose substats | C |
| Darkest Dungeon | only which trinket you get | one fixed effect sentence per trinket, plus its penalty | expedition length and level set rarity | C |
| Hades 2 | which boon, its rarity | rarity colour = bigger number of the same effect | keepsakes level up by use | C (run) |
| Elden Ring Nightreign | relic colour, 1-3 effects | effect names, clashes dimmed, colour slots | fixed relics from bosses and shops; filter (patch 1.02) | C |
| Battle Brothers | a "named" item's bonus stats | normal stat lines | stronger foes, bigger camps | C |

---

## 1. Path of Exile 1 (scope C)

1. **Item data.** An item is a **base type** (fixed implicit stats, size, requirements) plus random explicit modifiers. Magic items take at most 1 prefix and 1 suffix. Rares take up to 3 prefixes and 3 suffixes (maxroll's PoE2 primer gives the same limits; PoE1 is the same [M]). Each modifier has **tiers**, and each tier has a **value range**. In PoE1, **Tier 1 is the best**. A player on the PoE forum: "in PoE1, Tier 1 is always the best possible" outcome. **Item level** gates which tiers can roll [S]. A Divine Orb "rerolls the values of all explicit modifiers ... within their current tier" [S]. **Uniques** carry fixed, named modifiers that usually have small rolled ranges, written as "(100-150)%" [S], so a unique's *identity* is fixed and only its magnitude varies. Later systems pile on more layers: fractured (locked) mods, influence, eldritch implicits [M].
2. **Readability.** Name colour shows rarity (white, blue, yellow, orange for unique) [M]. Holding **Alt** with "Advanced Mod Descriptions" on shows each mod's prefix or suffix slot, its tier and its range [S/M]. The default view shows just the numbers. The **trade site** sums related mods into "pseudo" totals such as total resistance [M]. The game ships with very little help, and players rely on outside tools: the community-made **NeverSink filter**, built through FilterBlade, which draws light beams, plays sounds and changes font sizes by item value [S].
3. **The chase.** Two layers sit on top of each other. Uniques are fixed build-enablers you look for by name. The rare "god roll" is a base with top-tier mods in the right slots. You steer it with currency crafting (essences give one guaranteed mod, the bench, fossils [M]), with item level, and with trade. GGG fights determinism on purpose. Its 2021 Harvest manifesto: "We were concerned by how deterministic some Harvest Crafts are and how easily players can craft near-perfect items" [S, quoted by a secondary site; the forum thread returned 401]. A secondary analysis describes a repeating cycle: a deterministic crafting mechanic arrives, top-end wealth inflates, GGG nerfs it, players revolt (Harvest from 3.11 to 3.14) [S].
4. **Scope.** C. Everything is on the one character.
5. **Players.** Praise goes to depth and to uniques that change how a build plays [M]. Complaints are about onboarding ("notoriously harsh") and the need for outside tools [S]. A 2012 design essay praises PoE and Borderlands because "the attribute's purpose remains the same regardless of the item and the character" (Bycer, Game Developer).

**Lesson:** fixed *identity* (a base or a unique) with a random *magnitude* in a shown range is readable. Rares stay readable only to experts with Alt and outside tools.

## 2. Path of Exile 2 (scope C)

1. **Item data.** Same structure as PoE1: Magic 1+1, Rare 3+3, item level gates tiers (maxroll PoE2 primer). Tiers are **numbered upward** (a higher T# is better), and **the top tier differs by mod and base**. Example from the forum: Life tops out at T13 on body armour and T9 on gloves (PoE forum thread 3665378).
2. **Readability.** Mods show "T#". The forum thread asks for "T6/T13" (show the maximum beside the current tier) and colour-coding by distance from the top. A reply: "just make Tier 1 the best again. Then you ALWAYS know how many tiers away you are from the best mod." Another reply only recently learned the item holds this information at all. Maxroll on the Alt view: full tier data "is not available in a complete form in game", so it sends players to PoE2DB and Craft of Exile.
3. **The chase and steering.** Targeted crafting replaces some of the luck. A Greater Essence turns Magic into Rare "with a specific and guaranteed third Modifier". A Perfect Essence "removes one existing Modifier and replaces it with a specific, guaranteed Crafted Modifier of your choosing". Omens force the next orb to add or remove a prefix or a suffix. Greater and Perfect orbs raise the minimum mod level (maxroll).
4. **Scope.** C.
5. **Players.** The forum threads above. The complaint is about a **hidden scale**: a number without its ceiling does not tell the player how good the roll is.

**Lesson:** a tier number is only readable when the player also sees how high it can go.

## 3. Last Epoch (scope C)

1. **Item data.** Up to **2 prefixes + 2 suffixes** (Magic 1-2 affixes, Rare 3-4), plus one **sealed** affix slot. Every affix has **tiers 1-7, and higher is better**. Each tier has a roll range. Magic and Rare items top out at T5. **Exalted** items carry at least one T6 or T7 affix and only drop that way. **Uniques** have fixed effects with no tiers. **Legendary Potential** (LP 0-4) on a unique says how many Exalted affixes can be moved onto it to make a Legendary. Each base has its own implicits (maxroll gear walkthrough). **Forging Potential** is a random per-item crafting budget [S].
2. **Readability.** The scale is the same 1-7 for every affix (a forum user contrasts this with PoE2's varying top tier [S]). Exalted items "display as purple on the ground and in your inventory", and T6/T7 affixes show purple on the tooltip (dev post). Since patch 0.7.1, tiers and ranges sit behind **Ctrl+Alt**: "available but not always present" (dev Sarno, LE forum). Uniques, Legendaries and Sets have glowing tooltips. Players still ask for a "roll within range" indicator [S]. The built-in **loot filter** takes rules on affix, class, level, rarity and type [S], and the game can hide everything except items carrying the affixes you name [M].
3. **The chase.** **Deterministic crafting** up to T5: you pick the affix shard to add or upgrade, and the cost is random forging potential [S/M]. "The last attempted craft always still succeeds, regardless of how much forging potential was left" (0.8.4) [S]. The **T6/T7 tiers exist only on drops**. The devs added them because near-perfect items came "a little too easy", which made hunting "far less exciting ... instead of simply gambling and crafting". Mike Weicker: "Crafting is still very important in getting top tier gear", and "The chances of finding the exact right item in the wild that doesn't require any crafting is astronomically unlikely." "Items bought or gambled for cannot come with T6 or T7 affixes." The devs expect finished builds to carry one or two T6/T7 affixes per item at most. A player with about 400 hours reported never seeing a T7 [S]. Uniques with high LP are the deep chase: "don't expect to frequently find even 3Leg uniques in a level 100 zone" [S, dev quote via guide].
4. **Scope.** C.
5. **Players.** Last Epoch is widely called the readable ARPG: one 1-7 scale, chosen crafts, a filter that targets affixes [M]. The open debate is over forging potential's random budget ("Forging range a bit too high?" thread [S]) and over whether crafting is truly deterministic (a Steam poster says PoE's is more deterministic) [S].

**Lesson:** one tier scale for every stat, plus a **deterministic floor** (craft to T5) and a **drop-only ceiling** (T6/T7 in purple). The chase keeps going and you can still see where you stand.

## 4. Diablo 4: before Season 4, Season 4 "Loot Reborn" (May 2024), Season 11 (Dec 2025) (scope C)

1. **Item data.**
   - **Before S4:** up to 4 affixes on Rares and Legendaries, drawn from 200+ possible affixes, many of them conditional ("while healthy", "against close enemies") [M]. MeinMMO (August 2023): "Wer sich nicht eingehend mit dem Loot befasst, kann Upgrades unmöglich erkennen" (anyone who doesn't study loot closely can't recognise upgrades), and most affixes don't suit your build anyway.
   - **S4:** affixes cut to **3 on Legendaries and 2 on Rares**. Conditional affixes were replaced with flat ones ("base increases to Movement Speed, Max life, or single Core Skill ranks"). Values were raised. **Greater Affixes** are "1.5x more powerful versions of normal affixes", appear only on Ancestral items, carry "a distinct audio cue and a unique icon in the world and inventory", and cannot be enchanted in. **Tempering** adds an affix from a reusable recipe category, limited by Tempering Durability. **Masterworking** raises every affix, and every 4th rank "massively upgrades one of your equipped affixes", which changes colour Blue, then Yellow, then Orange (Blizzard S4 article). Maxroll's summary of the dev chat: Greater Affixes make "a more exciting drop that is immediately obvious", and "The Devs are re-focusing on having fewer items with better quality."
   - **S11:** non-unique items get **4 base affixes**. Tempering is now a choice: players "now always get their desired Tempering Affix". Each item holds one tempered affix, and charges restore without limit. Masterworking now raises Quality on "a direct path towards perfection", and only the final Capstone is random. The Capstone can turn an affix into a Greater Affix, and it can be rerolled (Blizzard S11 article). Maxroll's current guide gives a cap of 25 ranks and a +50% Capstone.
2. **Readability.** The stated S4 goal: "make it easier to understand which items are upgrades when they drop", and "Dropped Items are now simpler to evaluate", with the complexity moved into crafting the player chooses (Blizzard). A comparison tooltip shows green and red arrows. Before S4 they compared only **item power**, and a 2023 forum thread complains: "All it shows is if the item power level is higher"; "Affixes don't count to that"; "The actual values mean nothing when you are playing a game that relies heavily on synergies." A defender: "it's easier to glance at those 2 green stats and see if I care about them." An "Advanced Tooltip Compare" option shows each stat it would add (green) or remove (red) [S]. Rings and amulets don't show the arrows [S].
3. **The chase.** S4 moved the chase from "sort 50 yellow items" to "find a 3-Greater-Affix Ancestral of the right base" plus crafting you can see coming. World Tier gates what drops ("only Ancestral items appear in World Tier IV"). S11 took away more of the random crafting (the tempered affix is now chosen) but kept the Greater Affix drop and the Capstone as the random top.
4. **Scope.** C.
5. **Players.** The S4 start was called the "best season start so far", and fans "finally think Diablo 4 is in a good place" (GameSpot headline via search [S]). Before S4: "arbitrarily complex", "reading such effects makes me fall asleep" [S], and "künstliche Komplexität" (artificial complexity) (MeinMMO). In S4 the complaint moved to Tempering: either you get the skill your build wants or "a high chance that the tempered affix will be of absolute no use" [S, Blizzard PTR forum]. S11 fixed that by letting players choose the tempered affix.

**Lesson:** the strongest documented turnaround in the genre came from **fewer, flat, bigger affixes**, plus **one visible jackpot flag** (Greater Affix: icon and sound), plus **chosen crafting** after the drop. A single summary arrow that ignores what the stats do was distrusted.

## 5. Diablo 3: Loot 2.0, Ancient and Primal (scope C)

1. **Item data.** A Legendary has a fixed **legendary power** (one named effect) plus random primaries and secondaries [M]. **Ancient** versions roll higher ranges (about 30% higher base stats [M]). **Primal Ancients** (2.5.0) "have perfect Ancient-level stats on all affixes, including the item's Legendary Power" [S, Blizzard 2.5.0 notes].
2. **Readability.** The Ancient label sits on the tooltip [M]. From 2.6.4, "Primal Legendaries now have a red border" [S]. Perfection is a binary label, so nobody has to do arithmetic.
3. **The chase.** **Smart loot** (Loot 2.0, 2014) weights drops toward your class and main stat [M]. **Kanai's Cube** extracts a legendary power permanently: one weapon power, one armour power and one jewellery power stay active without wearing the item [M]. Duplicates become a currency: salvaging a Primal gives Primordial Ashes, and 100 ashes upgrade a chosen legendary to Primal [S]. A **deterministic floor** came in 2.6.4: "When completing a Greater Rift level 70 solo for the first time in a Season, a Primal Legendary is guaranteed to drop" [S]. Base odds are about 10% Ancient and about 0.25% Primal [S, sources differ].
4. **Scope.** C. Cube powers are still per character but are freed from the item slot [M].
5. **Players.** A player on the forum: the power gain from a Primal "is very minimal considering that getting almost perfect ancient is easier" [S]. So the chase is mostly the prestige of the label.

**Lesson:** a **perfect-roll label** (Primal, red border) turns "is this a good roll?" into yes or no. A **guaranteed first jackpot** teaches what the chase looks like. A duplicate becomes currency for the next upgrade.

## 6. Grim Dawn (scope C) and Titan Quest (scope C, [M])

1. **Item data.** Rarity by name colour: Common white, no affixes ("the backbone of all Magical and Rare items"). Magic yellow, a prefix and/or suffix, "Most yellow items boost 2-3 stats". Rare green, at least one rare affix. A "double rare" with a rare prefix and a rare suffix is among the best. **Epic** blue and **Legendary** purple have "predetermined stats" and unique art. **Monster Infrequents** drop only from a named monster, "always have some base attributes", and can also roll affixes: "A well-rolled Monster Infrequent is a highly desired item and worth hunting for" (grimdawn.com).
2. **Readability.** Colour by rarity, a HUD loot filter, and the official Grim Tools item database. Players asked for an in-game way to see what affixes do and asked to filter double-rare MIs. Community tools (Rainbow Filter, Grim Gleaner) colour-code affixes [S].
3. **The chase.** Fixed-stat legendaries and sets for the build, and MIs with a **fixed core plus a random top**. "Exalted" chests that are one-time each and "offer a guaranteed epic drop". The drop rates are "tuned to still allow players to amass an impressive collection" (grimdawn.com). Titan Quest has the same MI idea: one boss, one known item with a random part [M].
4. **Scope.** C.
5. **Players.** The complaints are about filter granularity, not item meaning [S].

**Lesson:** "where it drops" fixes "what it is". A known boss gives a known item with a random magnitude, so the hunt has a target.

## 7. Torchlight Infinite (scope C)

1. **Item data.** Up to 6 affixes. In the dev blog's crafting system, **Prototype Crafting** sets 4 of them and **Targeted Processing** sets the other 2. Lower tier numbers are stronger (T1, T2 are the top; endgame can roll T0 [S]). **Corrosion** is a final gamble that locks the item from further crafting [S].
2. **Readability.** Tier numbers and rarity colour [M]. Nothing more found.
3. **The chase.** Prototype Crafting gives "four random Affixes (type and Tier). You can lock up to two, and you can choose between the results from before and after each craft." Targeted Processing adds one affix "within the chosen direction" (for example, resistances). Devs' reasons: the old system "made endgame gear too easy to get, which reduced the thrill of finding top-tier items", and rigid acquisition removed surprise. Prototype Crafting makes more drops worth picking up (taptap dev blog).
4. **Scope.** C.
5. **Players.** Mixed. Some welcomed the surprise. Others said good gear got harder for new players (dev blog comments).

**Lesson:** lock what you like, reroll the rest, and keep the better of old and new. A binary keep-or-replace step is not a pick-from-N menu.

## 8. Borderlands (scope C)

1. **Item data.** A gun is assembled from **parts** (barrel, grip, sight and so on). Manufacturer, element and rarity are random; named legendaries carry a fixed red-text effect [M]. In BL4, **licensed parts** let a gun from one manufacturer carry another manufacturer's trait. Items have up to 3 part slots by type and rarity. Enhancements boost licensed parts [S].
2. **Readability.** The **item card**: rarity colour on the frame, manufacturer logo, element icon, stat bars or numbers with green/red comparison arrows against the equipped gun, and red flavour text for a legendary's unique effect [M]. BL3 added an "item score" number [M]. BL4's inventory was called "cumbersome in terms of readability" [S], and PC Gamer's headline complains it "doesn't let me filter my crap properly" (headline only).
3. **The chase.** Farm a named boss for its fixed-identity legendary, then hope for the good parts and element [M]. Gearbox for BL4: "we've overhauled our drop rates" and admitted BL3's legendaries "dropped too often" (GamesRadar headline). A patch made class mods drop more for your current character and added a "legendary loot indicator" [S]. On drop-rate theories the director said "RNGesus is a spiteful god at times" (headline).
4. **Scope.** C.
5. **Players.** Complaints are about the drop rate and the inventory, not about cards being unreadable [S].

**Lesson:** the **card** is the readable unit. One frame shows rarity, maker, element, numbers and the comparison, so you never open a second screen.

## 9. Destiny 2 (scope C; the weapon is the carrier)

1. **Item data.** A legendary weapon has a fixed archetype and frame. It rolls one perk in each perk column (barrel, magazine, two trait columns, masterwork) from that weapon's **known pool** [M]. **Enhanced perks** are stronger versions of the same perk [M]. **Edge of Fate** (July 2025) added **Gear Tiers 1-5** on legendary gear, and higher tiers add enhanced perks and more [S]. The Dev Insights page couldn't be read (JavaScript-only).
2. **Readability.** The pool is public: Collections, and the community site light.gg, show every perk a weapon can roll, so a drop reads as "which of the known options did I get" [M]. Perks are named and have icons. The "god roll" is a community label for the best pair of trait perks [M].
3. **The chase.** **Crafting** (Witch Queen, 2022): collect red-border "Deepsight" copies (about 5, some need 3 [S]) to unlock a **pattern**, then craft the exact perks you want and reshape them at any time [S]. Bungie framed crafting as a "catch-up mechanism for rolls you weren't able to nab" [S]. The backlash: crafting killed the drop chase. Dexerto (December 2024): "anyone can stroll over to The Enclave and make a perfect version in just a few minutes"; "why should I get excited when I can craft a perfect roll that's almost as good". The same writer also admits random drops have "effectively no form of bad luck mitigation". MeinMMO (2022) on crafting: "a large part of the random-generated principle is definitely lost", though a commenter notes everyone having identical gear is the other risk. Edge of Fate leaned back toward tiered random drops. Bungie later called it "the wrong path" for Destiny 2 [S]. A player complained that "4/5 T5 weapons I've earned so far are worthless" [S].
4. **Scope.** C. The buff lives on the weapon, which belongs to the character. A seasonal artifact gives account-wide unlocks (G) [M].
5. **Players.** The community splits between crafting (it ends the bad luck) and random drops (they keep the excitement) [S].

**Lesson:** a **public, small perk pool per item** keeps random rolls readable. Full crafting ends both the bad luck and the chase. Neither end of that slider pleased everyone.

## 10. Warframe: Riven mods (scope W, one weapon)

1. **Item data.** A Riven is tied to **one weapon** and has "two or three positive traits and may have one negative trait" (wiki.warframe.com). Its values were 90-110% of a base, times a per-weapon **Disposition** (0.5 to 1.55, set by how much the weapon is used), times a bonus/malus multiplier that depends on the trait count.
2. **Readability.** A Riven drops **veiled**, showing only a challenge, and becomes usable once the challenge is done. Disposition appeared as five dots in the weapon's mod menu. **Hotfix 44.1.3 (2026) removed Disposition**: "All Rivens now use the same multiplier for their possible value ranges, the equivalent of 1.2 Disposition in the old system". The reason given: investment still favoured already-strong weapons (warframe.com patch notes).
3. **The chase.** **Cycling** with Kuva rerolls the traits. Cost: 900 Kuva for the first cycle, capped at 3,500. Locking a trait doubles the cost. "After cycling, the old and new versions are both shown, and you choose which to keep." A circular arrow on the card counts the cycles (wiki). Rivens trade between players, and the player market is the sink and the price signal.
4. **Scope.** W. The buff lands on one named weapon, not on the character or the account.
5. **Players.** Disposition swings that devalued rivens were a long-running complaint, and the hidden per-weapon multiplier was finally removed [S/M].

**Lesson:** a buff bound to one thing (a weapon, which in airaider would be a workplace) is clear about where it lands. A hidden per-thing multiplier on top of the rolled values was removed for the sake of fairness and clarity.

## 11. Monster Hunter: decorations and talismans/charms (scope C)

1. **Item data.** **Decorations** are single-skill jewels with a fixed effect that go into slots. **Talismans/charms** roll random skills and slots (Rise's Qurio melding, Wilds' Appraised Talismans from patch 1.021, August 2025) [S].
2. **Readability.** A skill name and level, plus slot icons. Each piece is readable. The question is only whether you got it.
3. **The chase.** World made **decorations** random, and Wilds' director said of World: "I ended up finishing the game without having completed my build" (GamesRadar headline). Wilds lets you **craft** Lv1 skill decorations to guarantee key skills (IGN interview via [S]). Wilds then added random Appraised Talismans from 9★ Tempered monsters. Player complaints: "Why fight Gore Magala for 20 minutes just to get trash skills?", "Just let us craft Talismans already" (dtgre). Artian weapons: one player says a god roll comes about once in 200 rolls; others say rolls are seeded [S].
4. **Scope.** C.
5. **Players.** World's decoration RNG and Wilds' talisman RNG are the hated parts [S].

**Lesson:** a **readable fixed-effect piece** can still frustrate when the piece you need is a long, uncapped random draw tied to a long fight. A crafted path for the core pieces fixed it.

## 12. Lost Ark: accessories and engravings (scope C, some G)

1. **Item data.** Before Tier 4, accessories rolled random positive **engraving points** and a random **malus** (penalty) engraving, by rarity [S]. Since Tier 4 (2024), accessories are polished up to 3 times, and each polish rolls refining effects unique to the accessory type [S].
2. **Readability.** Effects are named. By default the game compares an accessory only against the top equipped ring or earring, and you press Alt for the second one [S].
3. **The chase.** Lock rolled options while rerolling. T4 bracelets add a "keep the current effects if the new rolls are worse" option [S]. Ability stones are a three-row facet gamble [S].
4. **Scope.** C for gear. Engraving books and some progression are roster-wide (G) [S].
5. **Players.** A MeinMMO reader asked D4 for "a filter like Lost Ark's where you choose which stats matter" (MeinMMO comments).

**Lesson:** a **lock and keep-old** reroll is a steering tool without a pick-1-of-N menu. A random malus line is a known pain [M].

## 13. Genshin Impact and Honkai: Star Rail: artifacts and relics (scope C)

1. **Item data.** Each piece has a set, a slot, a **main stat** (fixed on 2 slots, random on 3) and **3-4 random substats** from about 10. Each level-up step raises a random substat by a random amount [M]. GameRant (December 2021) lists six layers: set (a domain drops 2 sets), piece (5 slots, about 10% for the right piece of the right set), main stat, which substats, the 4th substat revealed on the first upgrade, and which substat each upgrade raises. HSR copies the structure: main stat, substats, and the number of starting substats [S].
2. **Readability.** The screen lists the substats. It shows no tier, no range and no roll quality [M]. Players invented **one summary number**, "crit value" (2 × crit rate + crit damage), plus outside raters [M].
3. **The chase.** This is the classic endless chase, eased late with steering tools. Self-Modeling Resin (HSR) and the **Sanctifying Elixir** (Genshin) let you choose the main stat and some substats. Genshin 5.5 guarantees the chosen substats get at least two rolls [S]. Genshin 5.7's **Dust of Enlightenment** reshapes the rolls on a finished artifact, and after enough uses ("Decreed Reshape") only the chosen substats receive upgrades [S, counts differ by source]. HSR 3.0 added Variable Dice to reroll substats and Wishful Resin to pick substats [S].
4. **Scope.** C, and players gear many characters, so the grind multiplies by roster size [M].
5. **Players.** Reddit's funglasquent asked to remove "at least one layer of RNG", saying a perfect set is "nearly impossible to roll" (GameRant). One player farmed "around 486 artifacts" for one usable Hydro piece [S]. HoYoverse said it was "noticing the spike in artifact discussions" (GamesRadar headline). HSR reviews call relic farming Genshin's "most unpopular mechanic" (Inverse headline [S]). Forum posts: "relic farming continues to suck" [S].

**Lesson:** this is the anti-pattern the designer named. Each layer is readable on its own; the trouble is that **stacked independent random layers make a good result rare and the farming tiring**, and the fixes added years later all pin a layer down: choose the main stat, choose the substats, guarantee where the rolls go.

## 14. Darkest Dungeon: trinkets (scope C)

1. **Item data.** **Nothing rolls on the item.** Each trinket is a fixed named item with a fixed bonus and (usually) a fixed penalty. Examples: Ancestor's Coat "+15 Dodge and +10% Stress"; Berserk Charm "+3 Speed and +15% Damage, with -5 Accuracy and -10% Virtue Chance". Rarities run Common to Very Rare, then Ancestral and special kinds. Some trinkets are class-locked. Two-piece class sets give a bonus. Each hero carries two (darkestdungeon.wiki.gg).
2. **Readability.** The effect is a fixed sentence and rarity is a colour. The inventory sorts by class, rarity and name.
3. **The chase.** Rarity is set by the **expedition**: "Common for short Apprentice runs and rise one tier for each harder or longer expedition, up to Ancestral on long Champion runs". Boss runs always award a Very Rare. Ancestral and some Very Rares are unique, so you never get a duplicate. Lost trinkets can return via a quest (the Shrieker returns eight). Spares sell by tier (750 to 7,500 gold).
4. **Scope.** C.
5. **Players.** "Why can common trinkets be better than ancestral ones?" [S]. Rarity doesn't always track power.

**Lesson:** random **which**, fixed **what**. Expedition choice is the steering wheel. The downside on each trinket is part of its fixed text, not a roll.

## 15. Hades 2: boons and keepsakes (scope C, per run)

1. **Item data.** A boon is a fixed named effect. **Rarity changes only the number**: Common, Rare, Epic, Heroic (white, blue, purple, red) [S]. Keepsakes are fixed effects that **rank up by use**, after 25 and then 50 cleared encounters (Common, then Rare, then Epic), for example "rank 1 ... 5% health ... rank 3 ... 15%" [S].
2. **Readability.** One sentence, one number, and the rarity colour shows the size of the number [S/M].
3. **The chase.** Within a run, boons come as a pick of 3 [M] (that is the step the designer dislikes). Keepsakes need no choice: equip one and it grows.
4. **Scope.** C (per run).
5. **Players.** No readability complaints found.

**Lesson:** **rarity = magnitude of one fixed effect** is the most readable way to tier. Grow-by-use is an upgrade path with no choice step.

## 16. Elden Ring Nightreign: relics (scope C) [added]

1. **Item data.** It is called a **relic**, like ours. A relic has a **colour** (four colours) and holds up to **three effects**. Expedition relics have a random colour and random effects, with rules against some combinations ("only one Attack Power ability per Relic"). **Fixed relics** with preset effects come from the shop, quests and first-time boss kills. **Deep relics** (the Deep of Night mode) carry "stronger versions of existing abilities that are offset by a negative effect" (eldenring.wiki.gg).
2. **Readability.** Each character's vessel has coloured slots, and a relic must match the colour (grey slots take any colour). Effects that don't fit the character are "dimmed out". A clash between two equipped relics is flagged with a red exclamation mark. Patch 1.02 (31 July 2025) added "New filtering options ... to the Relic Effect filter screen", raised presets to 100, and fixed relic damage effects not showing in the Status menu's attack power (Bandai Namco).
3. **The chase.** Fixed relics give a guaranteed floor. Random relics are the long chase, and spares sell for Murk by size (150, 350, 550). A relic inventory cap of about 1,960 blocks play until you sell (wiki, marked unconfirmed; PC Gamer headline).
4. **Scope.** C. The slot colour decides which character can use a relic.
5. **Players.** PC Gamer's headline: the relic system "could learn a lot from MMOs like World of Warcraft which figured out pure RNG loot sucks years ago". A review says the game "didn't need a randomized loot system" [S]. The fixes that shipped were filtering and sorting.

**Lesson:** the closest namesake. The fixes that shipped were filter, sort, show effects that don't apply as dimmed, flag clashes, and put relic effects into the stat screen. Fixed relics alongside random ones gave a floor.

## 17. Battle Brothers: named items (scope C) [added; a squad management game]

1. **Item data.** A **named** weapon or armour is a known base with stats "slightly randomized to excel in different areas", and "some of them are plain better than others" (dev blog #45). A mod table says one bonus stat is certain, two are 53% likely and three are 25% likely [S].
2. **Readability.** The named item shows its normal stat lines, and the numbers are compared against the plain base [M].
3. **The chase.** The strongest foes and the bigger camps carry named items. The dev blog says they fixed "a distinct lack of reward when prevailing against the strongest of opponents" [S for the camp detail].
4. **Scope.** C (one brother).
5. **Players.** No readability complaints found. The goal was that "named items should always be better than their common counterparts in some significant way" [S].

**Lesson:** in a squad management game, **a known base plus a small random bonus on the same stats** stays readable because every number is a stat the player already knows.

---

## Synthesis

### What keeps random chase loot readable (seen across the survey)

1. **Fixed identity, random magnitude.** The random part decides *which* item arrives and *how big* its numbers are, never *what kind* of thing it does. Seen in Darkest Dungeon trinkets, PoE/LE/D3 uniques with ranges, Grim Dawn MIs (fixed core plus a random top), Battle Brothers named items, Destiny's known perk pool and Hades rarity. The player reads the item's name and knows what it does, and the roll only says how much.
2. **Few stats, each flat and big.** D4's turnaround cut Legendaries from 4 affixes to 3, Rares from 4 to 2, and swapped conditional affixes for flat ones ("Dropped Items are now simpler to evaluate"). Last Epoch caps an item at 4 affixes plus 1 sealed. Pre-S4 D4 (200+ affixes, conditionals) is the documented failure.
3. **Show each number against its ceiling.** A tier on a single, shared scale (Last Epoch 1-7 for everything), or the range "[min-max]" in a detail view (PoE Alt, LE Ctrl+Alt). PoE2 fails here: "T6" means nothing when the top tier is T9 on gloves and T13 on body armour, and players ask for "T6/T13". A hidden extra multiplier (Warframe Disposition) was removed.
4. **One visible jackpot flag, not more arithmetic.** D4 Greater Affix (icon plus sound, "immediately obvious"), D3 Primal (red border, all stats perfect), LE Exalted (purple on the ground), D4 masterwork colours (blue, yellow, orange). The extra layer of luck is shown as a **label**, so it adds excitement without adding a sum.
5. **Two-level display.** A compact card by default; the full mechanics (tiers, ranges) on demand (PoE Alt, LE Ctrl+Alt "available but not always present", D4 advanced compare). The card is the unit that people read (Borderlands).
6. **Compare in the player's own terms, line by line.** D4's single "item power" arrow drew the complaint that it ignores what affixes do ("All it shows is if the item power level is higher"). Players trust a per-stat green/red diff ("glance at those 2 green stats and see if I care"). When the stats are commensurable, players build their own single number anyway (Genshin crit value [M]), which shows one summary number is wanted *when it measures something real*.
7. **Show what doesn't apply, and clashes.** Nightreign dims effects that don't fit the character and flags clashing relics. Patch 1.02 added an effect filter and put relic effects into the stat screen.
8. **Less noise.** Fewer, better drops (D4 S4 "fewer items with better quality"), loot filters by stat (PoE, LE, Grim Dawn, Nightreign 1.02), and a sell or salvage path for spares. Without them, inventory bloat becomes the complaint (Nightreign's 1,960 cap, BL4's inventory).

### What keeps the chase fun and steerable without a pick-1-of-N step

1. **Steer through the source.** The player chooses *where* to hunt, and the place decides what can drop. Darkest Dungeon's expedition length and level set the trinket rarity. LE's T7 drops only from level 90 or so. D4's World Tier gates Ancestrals. Grim Dawn's MIs come from named monsters. Genshin's domain picks two sets. D3's smart loot weights your main stat [M]. A choice of activity is not a menu of items.
2. **A deterministic floor under a random ceiling.** LE: craft to T5 by choice, T6-T7 only from drops. D4 S11: the tempered affix is chosen, the Greater Affix and Capstone stay random. Destiny: crafted is "almost as good", a random top-tier drop is better. Nightreign: fixed relics plus random ones. GGG, Last Epoch and Torchlight all said full determinism ("near-perfect items" too easily) killed the hunt. Destiny's crafting debate says the same from the players' side.
3. **Guarantees and bad-luck protection.** D3's first solo GR70 gives a guaranteed Primal. Genshin 5.5 guarantees two rolls on the chosen substats, and Dust of Enlightenment's Decreed Reshape guarantees only chosen substats grow. Destiny unlocks a pattern after about 5 red borders. LE's last craft always succeeds. Grim Dawn's one-time chests give a guaranteed epic.
4. **Upgrades the player can see coming.** D4 Masterworking ranks (a "direct path towards perfection" since S11). Hades keepsakes grow by use. Each is a progress bar, not a choice.
5. **Duplicates and spares become fuel.** D3 Primordial Ashes (100 upgrade a chosen legendary), Darkest Dungeon sells trinkets by tier, Nightreign sells relics for Murk, Warframe Rivens trade.
6. **Keep-or-replace rerolls.** Warframe shows "the old and new versions ... you choose which to keep". Lost Ark T4 keeps the current effects if the new roll is worse. Torchlight lets you "choose between the results from before and after". These are binary and about the item you already own, which is a different thing from a pick-1-of-3 offer, though it is still a decision.

### Anti-patterns (documented)

1. **Stacked independent random layers.** Genshin's six layers (GameRant) and the request to "remove at least one layer". Every fix since pins a layer down.
2. **Affix soup.** D4 before S4: 200+ affixes, conditionals and filler stats. Players couldn't recognise upgrades or didn't have time to read every item (MeinMMO, Blizzard forum). Blizzard's answer was fewer, flat, bigger affixes.
3. **A summary number that hides the content.** D4 "item power" arrows: players said they mislead because they ignore the affixes.
4. **A scale without its ceiling, or a hidden multiplier.** PoE2's T# with a varying top tier. Warframe Disposition, removed in 2026.
5. **A long uncapped draw for a core piece.** MH World decorations ("finished the game without having completed my build"), Wilds talismans ("trash skills" after 20-minute hunts), Destiny's random drops with "no form of bad luck mitigation".
6. **Full determinism.** Harvest (GGG), Destiny crafting ("why should I get excited"), Torchlight's old system ("too easy ... reduced the thrill"), LE pre-T6/T7 ("a little too easy").
7. **Rarity that doesn't track power.** Darkest Dungeon commons beating Ancestrals [S].
8. **Inventory bloat with no filter.** Nightreign's relic cap and the patch-1.02 filter; BL4's inventory.

### Where the buff lands (scope)

- **Character (C)** is the norm in every chase-loot game surveyed: PoE, LE, D3, D4, Grim Dawn, Torchlight, Borderlands, Monster Hunter, Genshin/HSR, Darkest Dungeon, Hades, Nightreign, Battle Brothers.
- **A thing (W):** Warframe Rivens bind to one weapon, and Destiny perks live on the weapon. In both, the item says on its face what it is bound to.
- **Global (G)** turns up only as account or roster unlocks beside the loot (Lost Ark roster engravings [S], Destiny's seasonal artifact [M], D3's Cube powers freed from slots but still per character [M]). No surveyed game makes **random chase loot** global.
- **Roster size multiplies item work.** Genshin and HSR, where players gear many characters, have the loudest fatigue complaints [M: the link to roster size is my reading]. Agent A's Monster Train note adds a game that has all three scopes as three item kinds, each named on the card.

### Observations against today's relic (not a design)

These match the designer's quotes ("i assign relic A to merc B and i have no idea what it does"; "rng is desired") to the survey findings. They do not propose anything.

- Today's relic has **14 independent random layers**. Genshin's six layers were already enough for players to ask for "at least one" to go. Every game that fixed this pinned layers down rather than explaining them better.
- The **abstract power number** is the D4 "item power" arrow pattern, which players distrusted because it hides what the item does. The games that stayed readable compare stat by stat, in the unit's own stats.
- The **Skill quality star that ignores the relic's rarity** and the **wanted-Type half effect** are a hidden multiplier on top of a rolled value. Warframe removed exactly this kind of multiplier (Disposition) in 2026. PoE2 is criticised for a scale whose ceiling is not shown.
- **Two separate stars** (rarity and Value) for one item mirror two luck layers without a single visible jackpot flag. The readable games show one discrete label (Greater, Primal, Exalted) on top of fixed-identity stats.
- The **"rng is desired / PoE-like chase"** goal is met in the surveyed games by a random *which* and *how big*, a deterministic floor, a drop-only ceiling and a visible jackpot label. None of them relies on a pick-1-of-N offer for that.

---

## Sources

Fetched (read):
- Blizzard, "Galvanize your Legend in Season 4: Loot Reborn": https://news.blizzard.com/en-us/article/24077223
- Blizzard, Season 11 article: https://news.blizzard.com/article/24243142/
- Maxroll, "The Itemization Campfire Chat Wrap Up" (D4 S4): https://maxroll.gg/d4/news/the-itemization-campfire-chat-wrap-up
- Blizzard forum, "Green/Red arrows on items ruin decision-making" (April 2023): https://us.forums.blizzard.com/en/d4/t/greenred-arrows-on-items-ruin-decision-making/14189
- MeinMMO, "In Diablo 4 there are over 200 affixes on loot and that is a problem" (August 2023): https://mein-mmo.de/en/in-diablo-4-there-are-over-200-affixes-on-loot-and-that-is-a-problem,1015712
- devtrackers.gg, Last Epoch "Introducing Tier 6 and 7 item affixes" (Trasochi, Mike Weicker): https://devtrackers.gg/last-epoch/p/7aab9351-introducing-tier-6-and-7-item-affixes
- Maxroll, Last Epoch Gear Walkthrough: https://maxroll.gg/last-epoch/resources/gear-walkthrough
- Last Epoch forum, 0.7.1 tooltip preview: https://forum.lastepoch.com/t/heres-a-preview-of-the-new-item-tooltip-design-coming-in-patch-0-7-1-updated-06-09/15137
- Maxroll, How to Craft in Path of Exile 2: https://maxroll.gg/poe2/resources/how-to-craft-in-path-of-exile-2
- PoE forum, "Better clarity in the item modifier tier options" (December 2024 to April 2025): https://www.pathofexile.com/forum/view-thread/3665378
- saschb2b game-mechanics, PoE design tensions (secondary; quotes the Harvest and Trade manifestos): https://saschb2b.github.io/game-mechanics/games/path-of-exile/design-tensions
- Grim Dawn, "The Hunt for Loot": https://www.grimdawn.com/guide/items/the-hunt-for-loot
- Torchlight Infinite dev blog, Prototype Crafting and Targeted Processing: https://www.taptap.io/post/5382819
- Warframe wiki, Riven Mods: https://wiki.warframe.com/w/Riven_Mods
- Warframe, Hotfix 44.1.3 patch notes: https://www.warframe.com/patch-notes/pc/44-1-3
- Darkest Dungeon wiki, Trinkets: https://darkestdungeon.wiki.gg/wiki/Trinkets_(Darkest_Dungeon)
- Elden Ring wiki, Nightreign Relics: https://eldenring.wiki.gg/wiki/Nightreign:Relics
- Bandai Namco, Nightreign patch notes 1.02: https://www.bandainamcoent.com/news/elden-ring-nightreign-patch-notes-version-1-02
- Battle Brothers Dev Blog #45, Named Items: https://battlebrothersgame.com/dev-blog-45-named-items
- GameRant, Genshin players want less RNG in artifact farming (December 2021): https://gamerant.com/genshin-impact-players-want-less-rng-artifact-farming/
- dtgre, MH Wilds talisman system: https://www.dtgre.com/2025/08/monster-hunter-wilds-talisman-system-rng-drop-rates-patch-1021.html
- MeinMMO, "Destiny 2 thrives on its random loot: does crafting destroy..." (July 2022): https://mein-mmo.de/en/destiny-2-thrives-on-its-random-loot-does-crafting-destroy-the-best-part-of-the-shooter,851213
- Dexerto, "Destiny 2 will never be a true looter shooter until crafting is gone" (December 2024): https://dexerto.com/destiny/destiny-2-will-never-be-a-true-looter-shooter-until-crafting-is-gone-for-good-3008057
- Game Developer, Bycer, "Loot Pinata Making 101" (2012): https://www.gamedeveloper.com/design/loot-pinata-making-101

Search summaries only [S] (page blocked, cut short or not opened):
- GameSpot, D4 S4 going over well with fans: https://www.gamespot.com/articles/diablo-4-season-4-loot-overhaul-is-going-over-very-well-with-fans/1100-6523491/
- Blizzard D4 S4 PTR forum, "Frankenstein's monster": https://us.forums.blizzard.com/en/d4/t/feedback-new-affix-system-ptrs4-frankensteins-monster-created/158909
- Maxroll D4 masterworking and crafting guides: https://maxroll.gg/d4/resources/masterworking-guide , https://maxroll.gg/d4/resources/item-crafting
- Icy Veins D4 S11 item system changes (403): https://www.icy-veins.com/d4/news/diablo-4-season-11-item-system-changes/
- Diablo 3 patch notes 2.5.0 and 2.6.4 (via search): https://news.blizzard.com/en-gb/article/20529333/patch-2-5-0-ptr-notes , https://news.blizzard.com/en-gb/article/22753282/patch-2-6-4-ptr-preview
- Last Epoch forum, 0.8.4 crafting changes (forging potential): https://forum.lastepoch.com/t/crafting-changes-coming-to-eternal-legends-update-0-8-4/45597
- PoE loot filter (PC Gamer on NeverSink): https://www.pcgamer.com/games/rpg/psa-the-creator-of-poes-foremost-loot-filter-released-an-experimental-light-filter-for-path-of-exile-2-just-in-time-to-help-sort-all-the-freshly-buffed-loot-drops
- Genshin 5.5 elixir change (GamesRadar headline; Destructoid, Sportskeeda via search): https://www.gamesradar.com/games/open-world/genshin-impact-announces-a-huge-change-for-update-5-5-your-custom-made-artifacts-cant-be-absolute-trash-anymore-so-hold-onto-your-sanctifying-elixirs
- Genshin, HoYoverse "noticing the spike" (headline): https://www.gamesradar.com/genshin-impact-artifact-discussion-hoyoverse
- Genshin Dust of Enlightenment (Icy Veins, Game8, Beebom via search): https://www.icy-veins.com/genshin-impact/artifact-rerolling
- HSR relic RNG (Inverse; Sportskeeda on 3.0 dice and resin): https://inverse.com/gaming/honkai-star-rail-keeps-genshin-impact-relic-artifact
- Destiny 2 Edge of Fate gear tiers (GamesRadar, PC Gamer, Bungie Dev Insights, all unreadable): https://www.bungie.net/7/en/News/Article/dev_insights_weapon_gear_tier
- Destiny 2 "wrong path" (PC Gamer headline): https://pcgamer.com/games/fps/this-was-the-wrong-path-for-destiny-after-4-months-of-dwindling-players-and-community-outrage-bungie-admits-that-the-edge-of-fates-bold-new-vision-for-destiny-2-was-a-mistake
- MH Wilds lead on World decorations (headline): https://gamesradar.com/games/monster-hunter/monster-hunter-wilds-lead-was-also-crushed-by-monster-hunter-worlds-brutal-decoration-rng-i-ended-up-finishing-the-game-without-having-completed-my-build
- Lost Ark accessories and bracelets (maxroll): https://maxroll.gg/lost-ark/news/kr-dev-letter-tier-4-season-3 , https://maxroll.gg/lost-ark/resources/bracelet-system-guide
- Borderlands 4 drop rates and inventory (GamesRadar, PC Gamer headlines; Sportskeeda review): https://www.gamesradar.com/games/borderlands/with-borderlands-4-gearbox-says-weve-overhauled-our-drop-rates-and-loot-across-the-game-and-admits-that-in-borderlands-3-legendaries-dropped-too-often
- Hades 2 keepsakes and boon rarity (various guides via search): https://maxroll.gg/hades-2/guides/hades-2-keepsake-guide
- Nightreign relic critique (PC Gamer headline): https://www.pcgamer.com/games/rpg/elden-ring-nightreigns-relic-system-could-learn-a-lot-from-mmos-like-world-of-warcraft-which-figured-out-pure-rng-loot-sucks-years-ago/
