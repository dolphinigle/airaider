# R: Reroll and currency crafting systems (Path of Exile at the centre)

Agent R, E-0090, 2026-11-06. Research notes only, nothing decided. Many wiki pages (poewiki.net, fandom, icy-veins, lastepochtools) blocked automated fetches during this run. Claims I confirmed from a fetched page carry the URL inline. Claims marked **(memory)** come from my own knowledge of these games and were not checked this run. Patch numbers marked (memory) should be checked before anyone quotes them as fact.

---

## 1. Path of Exile in depth

### 1.1 The item frame: rarity, slots, tiers, weights

PoE's crafting works because the item is a **small, bounded container**. Everything else follows from that.

- **Rarity sets the slot cap.** A Normal (white) item has no explicit mods. A Magic (blue) item can have up to **1 prefix and 1 suffix**. A Rare (yellow) item can have up to **3 prefixes and 3 suffixes**, so 6 in all. Jewels are 2+2. Sources: [poe-vault crafting basics](https://poe-vault.com/guides/crafting-basics), [Craft of Exile basics](https://craftofexile.com/basics).
- **Prefix and suffix are two separate pools.** Roughly, prefixes are "flat" and offensive-scaling stats (flat life, flat damage, % physical damage) and suffixes are resistances, attributes, speed and crit **(memory)**. Because the pools are separate, a full prefix side is a hard stop: an Exalted Orb can only land in the open side. This is what turns each roll into a decision. "I have 3 good suffixes and 1 open prefix" is a different problem from "I have 2 open suffixes".
- **Mod groups.** An item can carry only one mod from each group, so you cannot get two "+# to maximum Life" mods. An Exalted Orb "can't add a mod the item already has" ([Craft of Exile basics](https://craftofexile.com/basics)).
- **Tiers and item level.** Each mod has tiers (T1 is the best). Each tier has a minimum item level, and the top resistance tiers usually unlock at ilvl 84 ([Craft of Exile basics](https://craftofexile.com/basics)). Players sometimes use a *lower* ilvl on purpose to remove unwanted tiers from the pool (cluster jewels; [poe-vault](https://poe-vault.com/guides/crafting-basics)).
- **Weights.** Every eligible mod-tier has a spawn weight. The chance of a roll is its weight divided by the sum of all eligible weights. Common mods sit around 1000 and rare, strong ones much lower, so the best tiers are rare even when eligible **(memory: exact weights live on poedb / Craft of Exile)**. Weights are hidden in game but public on fan tools. This is the root of the "spreadsheet solution": [Craft of Exile](https://craftofexile.com) simulates crafts and prints the expected cost of a target.
- **Values within a tier** are rolled too, for example 100–109 life. A **Divine Orb** rerolls values without changing tiers ([Craft of Exile basics](https://craftofexile.com/basics)).

**The design property:** three nested random layers (which mods, which tiers, which values), each with its own currency. Players can choose which layer to gamble on.

### 1.2 The currency orbs (PoE1), each with one job

Unless noted, the PoE1 effects below are **(memory)** but well established. The PoE2 entries are from [Maxroll's PoE2 crafting overview](https://maxroll.gg/poe2/resources/path-of-exile-2-crafting-overview).

| Orb | PoE1 effect | Layer | Identity |
|---|---|---|---|
| Transmutation | Normal → Magic (1–2 mods) | rarity | "start" |
| Alteration | Reforges a Magic item with new random mods | mods (magic) | "cheap spin" |
| Augmentation | Adds 1 mod to a Magic item with an open slot | mods | "fill the gap" |
| Regal | Magic → Rare, adding 1 mod | rarity + mods | "promote and keep" |
| Alchemy | Normal → Rare (4+ mods) | rarity + mods | "skip ahead" |
| Chaos | Rerolls all mods of a Rare | mods (rare) | "rare spin" |
| Exalted | Adds 1 random mod to a Rare with an open slot | mods | "the gamble that might brick" |
| Annulment | Removes 1 random mod | mods | "risky cleanup" |
| Scouring | Removes all mods (→ Normal) | rarity | "reset" |
| Divine | Rerolls the numeric values of explicit mods | values | "polish" |
| Blessed | Rerolls implicit values | values | "polish the base" |
| Vaal | Corrupts: unpredictable result, then the item is locked from most further crafting ([poe-vault](https://poe-vault.com/guides/crafting-basics)) | everything | "final gamble" |
| Chance | Normal → random rarity, possibly a unique | rarity | "lottery" |
| Jeweller's / Fusing / Chromatic | Reroll socket count / links / colours (PoE1). The bench can add sockets incrementally ([poe-vault](https://poe-vault.com/guides/crafting-basics)) | sockets | "fix the frame" |
| Mirror of Kalandra | Makes a mirrored copy that cannot be modified | — | "the jackpot item" |

**PoE2 (early access, Dec 2024 on)** reshaped the set toward *additive, one-mod-at-a-time* steps ([Maxroll PoE2 overview](https://maxroll.gg/poe2/resources/path-of-exile-2-crafting-overview); [saschb2b analysis](https://saschb2b.github.io/game-mechanics/games/path-of-exile-2/crafting-pulled-back)):
- **Chaos now removes 1 random mod and adds 1**, a targeted swap instead of a full reroll.
- **Exalted adds 1 mod** and became common. Chaos became rare. The two orbs swapped economic roles.
- **No Alteration and no Scouring.** You cannot reset an item to white.
- **Greater and Perfect** Transmutation, Augmentation, Regal, Exalted and Chaos add mods with a minimum modifier level. A Perfect Transmutation adds a mod of min level 70. This is a cost-scaled floor on outcomes.
- **Fracturing Orb** locks one random mod on a Rare with 4+ mods.
- **Omens** (from Rituals) modify the *next* currency. For example, Omen of Dextral Annulment makes the next Annulment remove only a suffix. This is a way to buy a narrower outcome space.
- **Essences**: regular essences upgrade Magic → Rare with one guaranteed mod. Perfect essences add a strong mod to a Rare and remove a random one.
- **No crafting bench** at launch. The analysis says the bench "had become too central" ([saschb2b](https://saschb2b.github.io/game-mechanics/games/path-of-exile-2/crafting-pulled-back)). Sockets moved onto gems, so the socket orbs are gone, and Jeweller's now adds support sockets to gems.

### 1.3 The canonical loops ("craft until it hits")

- **Alt spam:** Transmute a base, then spam Alterations until the one prefix or suffix you want appears. The pool is small (1+1 slots), so the odds are readable. One Alteration costs a fraction of a Chaos **(memory)**.
- **Alt-aug:** after each Alteration that rolls only one mod, Augment the empty side. One target mod plus a lucky second mod.
- **Alt-aug-regal:** promote the good magic item to Rare. The Regal adds a random third mod and keeps the two good ones.
- **Imprint safety net (Beastcrafting, PoE1):** a beast craft **imprints a magic item**, and you can restore the imprint after a failed Augment or Regal **(memory)**. This is a paid undo, and players loved it.
- **Finish on the bench:** fill an open slot with a deterministic bench mod (§1.4).
- **Exalt slam:** with a Rare that has 4–5 good mods and an open slot, throw an Exalted Orb and hope. "Closing your eyes and Exalting an item" is the emotional peak GGG explicitly wants to keep ([Chris Wilson, Harvest manifesto, 2021-03-11](https://www.pathofexile.com/forum/view-thread/3069670)).
- **Metacraft-protected slam:** first bench "Prefixes Cannot Be Changed" (2 Divine) or "Suffixes Cannot Be Changed" (2 Divine) ([Maxroll metacrafting](https://maxroll.gg/poe/crafting/metacrafting)). Then a Scour or Annul can only remove the unprotected side. Note: Chaos ignores this, because everything is rerolled (Steam discussion via search; **memory** that this is still current).
- **Chaos spam / essence spam / fossil spam:** for low-stakes rares, keep rerolling the whole item with a cheap currency until it is "good enough". Essences guarantee one mod while rolling the rest. Fossils (in Resonators) reweight the pool.

**The design property:** every loop has a **cheap wide spin** at the bottom and an **expensive narrow add** at the top. Each step *keeps* what the previous step earned. The player is always choosing between "spin again" and "lock in and climb".

### 1.4 The crafting bench: deterministic finishing

- Added with Forsaken Masters (2.0) and later reworked so recipes are found in the world and unlocked permanently (Betrayal 3.5 moved it to the hideout bench) **(memory)**.
- It adds one **chosen** mod into an open slot for a basic-currency price. Bench mods are capped **below the best random tiers** **(memory)**, so a bench mod is a floor, not a ceiling.
- **Only one crafted mod per item**, unless you buy "Can have up to 3 Crafted Modifiers" (the "multimod"), which itself uses a suffix slot ([poe-vault](https://poe-vault.com/guides/crafting-basics); [Craft of Exile](https://craftofexile.com/basics)). The metamods also cost **2 Divine** each ([Maxroll metacrafting](https://maxroll.gg/poe/crafting/metacrafting)).
- Bench crafts are removable (a cheap bench recipe), so the slot can be reused **(memory)**.
- The bench also does deterministic socket work, priced in bulk socket currency. The famous 6-link costs 1500 Fusings **(memory)**.

**The design property:** random acquisition, then a **deterministic finish with a cap**. The bench fills the last gap, never the whole item. It also uses up the slot you were hoping to Exalt, so it is a real choice.

### 1.5 Targeting systems layered on top (PoE1)

These are all ways to *narrow the outcome space* at a price.

- **Essences** (Essence league, 2.4): guarantee one specific mod and reroll the rest. They come in tiers, Whispering up to Deafening, and three lower ones upgrade into one higher. Dropping one tier gives "about three times the chance at a good item" for the same essence budget ([Craft of Exile basics](https://craftofexile.com/basics)).
- **Fossils and Resonators** (Delve, 3.4): fossils socket into 1–4 socket Resonators and reforge a Rare with altered weights. Some fossils block mod groups entirely, and some add mods that exist nowhere else ([Craft of Exile basics](https://craftofexile.com/basics)). This is "pay to tilt the dice", and combining fossils multiplies the effect.
- **Harvest** (3.11, June 2020): the most deterministic system PoE ever had. Crafts like "reforge keeping a Life mod", "augment a Fire mod" and "remove a non-Attack mod and add an Attack mod" **(memory for the exact list)**. Its history is the core cautionary tale (§1.7).
- **Beastcrafting** (Bestiary, 3.2): captured beasts are sacrificed for crafts. The examples are adding an "Aspect" skill suffix, splitting an item into two, and imprinting a magic item **(memory)**.
- **Veiled mods** (Betrayal, 3.5): Syndicate items drop with a veiled prefix or suffix. Unveiling at Jun shows **three options; you pick one**, and it permanently unlocks that recipe on your bench **(memory)**. Aisling's research slot replaces a random mod with a veiled one, and the Veiled Chaos Orb rerolls a Rare with one veiled mod guaranteed **(memory)**. The **pick-one-of-three** is the most-praised feeling in the set: randomness that gives you a choice instead of a verdict.
- **Influence** (Shaper/Elder 3.1, Conquerors 3.9): influenced bases open extra base-specific mod pools. The Awakener's Orb merges two influences, and Conqueror Exalted Orbs add influence plus an influenced mod. **Eldritch implicits** (3.17) come with Eldritch Chaos, Exalted and Annulment Orbs **(memory)**.
- **Metacrafting** (§1.3): bench mods that change how other currencies behave.
- **Recombinators** (Sentinel 3.18, later returned): combine two items, and the result draws mods from both at random. This is a pointer only; agent F studies fusion.
- **Fractured mods** cannot be changed by any currency. A common use is to fracture a wanted mod, then spam essences until a good second mod appears ([poe-vault](https://poe-vault.com/guides/crafting-basics)).
- **Corruption** blocks almost all further crafting. Delve and Incursion mods, once removed, cannot be re-added ([poe-vault](https://poe-vault.com/guides/crafting-basics)).

### 1.6 Currency as money, and trade

- In PoE1 the orbs **are** the money. There was no gold for most of the game's life (gold was added in 3.25 for Kingsmarch and fees, **memory**). Chaos was the everyday unit, and first Exalted, then Divine (after the 3.19 drop-rate changes, **memory**), was the high-value unit. A craft burns money, so **every crafting attempt is a sink**. The more a player crafts, the more currency leaves the economy.
- The sink grows with wealth without per-item price ladders. A rich player does not pay *more per Chaos*. They pursue *rarer targets*, which take more attempts and more expensive orbs (Exalts, Divines, Awakener's, Eldritch). The cost scales with ambition, not with a price tag.
- Each orb has **use value and exchange value at once**. A new player spends Transmutations; a rich one sells Transmutations in bulk or uses them for alt spam. Low orbs keep a long tail of use (alt spam never stops being valid), so they never become trash.
- The vendor recipes recycle junk into low orbs, so even trash loot feeds the currency layer: the "chaos recipe" (a full set of unidentified ilvl 60–74 rares sells for Chaos) and scraps into shards **(memory)**.
- **Trade and crafting interact.** Crafters buy bases and currency, then sell outcomes. Most players buy finished items, because the expected currency cost of a targeted craft often exceeds the market price of an equivalent drop. This is the "trade manifesto" tension GGG talks about. Deterministic crafting floods the market with perfect items and makes drops worthless, which is exactly why Harvest was cut.
- PoE2 and late PoE1 added a **Currency Exchange** with a gold fee (Faustus in 3.25), a gold sink attached to trade itself **(memory)**.

### 1.7 Harvest: the deterministic-crafting cautionary tale

- **3.11 (June 19, 2020)**: Harvest launched. Each crop gave Lifeforce plus a random one-time crafting option ([poewiki via search, Harvest league](https://www.poewiki.net:443/wiki/Harvest_league)). Players crafted near-perfect gear on purpose. It was enormously popular.
- **3.13** (Ritual): Harvest went into the core game with Horticrafting Stations to store crafts **(memory)**.
- **3.14 manifesto (Chris Wilson, March 11, 2021)** ([pathofexile.com](https://www.pathofexile.com/forum/view-thread/3069670)). The changes: only some seeds grant a craft; overly deterministic annul crafts and all type-specific divine crafts are removed; crafts that add specific mod types work only on non-influenced items. The rationale, verbatim:
  - "we're concerned by how deterministic some Harvest Crafts are and how easily players can craft near-perfect items."
  - "Why would I use a regular Exalted/Divine/Annul Orb when I can get one through Harvest that has a deterministic result?"
  - Items should be "hard to perfect," with "significant diminishing returns" in currency crafting, keeping "the feeling of closing your eyes and Exalting an item."
- Later patches moved Harvest to paying Lifeforce for chosen crafts, then made Lifeforce an **itemised, tradeable** currency **(memory: 3.16 / 3.19–3.20)**. Some crafts survived as sacred-lifeforce endgame options.
- **The reaction:** the nerfs were among the most protested changes in PoE history. Players had found deterministic crafting *fun* and did not want to lose it. GGG said it had to protect the drop economy and the value of every other orb. The lesson for us is double. Deterministic crafting is **beloved** by players, and deterministic crafting **without a cap** removes the reason to use every random tool and to play for drops.

### 1.8 What players praise, and what they complain about

**Praised:**
1. **Every currency has a clear identity.** "Alt = spin a magic", "Exalt = add one". The verb is the item name.
2. **Bounded outcome spaces.** The slot cap plus mod groups mean you can see the pool, so the odds are readable (and computable on Craft of Exile).
3. **Gambles with a safety net.** Imprint, metamods, Fracturing, Omens, and the essence's guaranteed mod.
4. **Deterministic finishing after random rolls.** Bench mods and veiled pick-one-of-three.
5. **A long tail of use.** Low orbs stay useful for alt spam, bench fees and vendor recipes, and nothing goes dead.
6. **Sinks at every wealth level.** A new player alchemies a ring; a rich player chases a mirror-tier item.
7. **Agency inside randomness.** You choose the order of steps: what to lock, when to stop, what to sacrifice.

**Complaints:**
1. **RNG frustration and "bricking".** One bad Exalt or Annul destroys hours of work. In effect it does destroy the value, even though the item survives.
2. **Complexity and a new-player cliff.** It takes a third-party simulator and YouTube to craft at all. Many players never craft beyond alt-aug.
3. **Power creep via deterministic crafting.** Harvest made perfect items routine (§1.7).
4. **Economy inflation.** Currency piles up across a league, and prices of top items explode while low orbs lose value. Trade-league economies collapse late.
5. **Grinding currency.** Crafting a top item can need thousands of attempts, so players farm instead of play.
6. **Hidden weights.** The real game is fan spreadsheets, and the in-game UI tells you almost nothing.
7. **Subsystem sprawl.** PoE2's reset was partly a reaction to "12 years of subsystems" ([saschb2b](https://saschb2b.github.io/game-mechanics/games/path-of-exile-2/crafting-pulled-back)).

---

## 2. Other reroll and currency systems

Each entry covers what is rerolled, what it costs, how the cost scales, the safety net, how it works as a sink, and how players feel.

### Last Epoch: the bounded reroll budget
- **What changes:** an item has up to 4 affixes (2 prefixes + 2 suffixes) plus one sealed slot. You add an affix or upgrade an affix tier by spending an **Affix Shard** of that affix **(memory for the cap and the T5 craft limit)**. Tiers T6–T7 come only from drops (Exalted items) **(memory)**.
- **Cost: Forging Potential (FP).** Every craft spends a random amount of the item's FP. Example: upgrading T3 Minion Damage to T4 costs **1 to 18 FP**, or 0 on a critical success ([Maxroll LE beginner crafting](https://maxroll.gg/last-epoch/resources/beginner-crafting-guide)). At 0 FP the item can no longer be crafted ([same](https://maxroll.gg/last-epoch/resources/beginner-crafting-guide)).
- **Modifiers:** **Glyph of Hope** gives a 25% chance of no FP cost. **Glyph of Chaos** changes the affix while still upgrading the tier. **Glyph of Order** keeps the roll range. **Glyph of Despair** may seal an affix into the 5th slot. **Runes:** Removal removes a random affix and returns shards; Refinement rerolls values; Discovery adds T1 affixes to open slots at no FP cost; Shattering destroys an item to make shards; Creation duplicates the item with both copies at 0 FP; Redemption and Havoc do Exalted-only rerolls ([Maxroll](https://maxroll.gg/last-epoch/resources/beginner-crafting-guide)).
- **Safety net:** **no destruction on failure.** Before 0.8.4 ("Eternal Legends"), items carried *instability* and could *fracture*, a random item-ruining failure. That was replaced by FP ([LE forum, 0.8.4 crafting changes](https://forum.lastepoch.com/t/crafting-changes-coming-to-eternal-legends-update-0-8-4/45597); content **memory**). The worst outcome is "this item is finished", never "this item is gone".
- **Sink:** shards and glyphs drop constantly, and gold is a separate economy.
- **Feel:** widely called the friendliest ARPG crafting. Every action is chosen and readable, and the budget is visible on the item. Complaints are that the endgame is decided by Exalted drops and Legendary Potential rather than crafting, and that FP rolls are swingy **(memory)**.
- **Lesson:** a **per-item budget** turns "spin forever" into "spend this item's potential well". That bounds the outcome without a gold price ladder.

### Diablo 4: tempering, masterworking, enchanting
- **Enchanting (Occultist):** you pick one affix to reroll, and from then on only that affix can be rerolled. Each reroll offers alternatives plus "keep" **(memory)**. The gold cost rises with each reroll, and since Season 4 it has a maximum ([Season 4 itemization summary via search](https://chrysalis-rhino-basr.squarespace.com/diablo4/guides/itemization-changes-season-4)).
- **Tempering (Season 4, 2024):** adds a "tempered" affix from a manual's pool. Attempts are limited, and current guides say rerolls are capped at 5 and cost materials only (search summary of a Season 13 guide; **memory** for details). When the attempts run out the item was "bricked" for that slot. Players advise tempering *before* enchanting so they don't waste enchant gold on an item a bad temper bricks ([Prima Games](https://primagames.com/gaming/diablo-4-players-warn-us-about-tempering-your-items-before-you-enchanting-them-heres-why)). A Scroll of Restoration that resets the count was added later **(memory)**.
- **Masterworking:** 12 ranks. At ranks 4, 8 and 12 a random affix gets a large boost **(memory)**. On the PTR steps could fail; Blizzard made **every step succeed** and raised costs roughly 20×, with rank 12 going from 525k to **10 million gold** plus materials. Players welcomed this: they would "rather pay more materials than waste them on failed attempts", and high cost reserves masterworking for gear that is already excellent ([MeinMMO, 2024-05-10](https://mein-mmo.de/en/diablo-4-masterworking-teurer,1124079/)). Patch 1.4.1 cut rank-12 gold from 10M to 2.5M (search result, [mp1st 1.4.1 notes](https://mp1st.com/news/diablo-4-version-1-4-1-patch-notes-released-ahead-of-download)). Masterworking can be reset at a material cost ([PureDiablo](https://purediablo.com/diablo4/Masterworking)).
- **Lesson:** **guaranteed steps at a high price beat cheap steps that fail.** A rising per-item cost needs a cap. Limited attempts that brick feel bad, and the fix was a paid reset.

### Diablo 3: Mystic and Kanai's Cube
- **Mystic enchanting (Reaper of Souls, 2014):** reroll **one** property per item. After the first choice that property is locked as the only one you can change. Each enchant shows two new options plus the current one, and the gold and material cost rises with each enchant on that item up to a cap **(memory)**. It works as a gold sink, and it is loved because the worst case is "keep what I had".
- **Kanai's Cube (2.3, 2015):** recipes such as extracting a legendary power to wear passively, rerolling a legendary ("Reforge"), converting set pieces, and upgrading rares to legendaries. They cost bounty materials plus Death's Breath **(memory)**. The Reforge recipe was the hunt for Ancient and Primal rolls: a pure slot machine, and players both loved it and called it a grind.
- **Lesson:** **"show two, keep one"** is the gentlest reroll. The cube's power extraction turns old items into permanent collection value.

### Diablo 2: Horadric Cube
- **Recipes:** 3 perfect gems + a magic item → a new magic item (a reroll); 3 runes → the next rune; crafted items from a magic item + rune + jewel + gem (Blood, Caster, Hit Power, Safety) **(memory)**. They cost goods, never gold. Gold in D2 was famously worthless, with repairs and gambling as the only sinks.
- **Lesson:** goods-as-currency recipes give junk value. Without a gold sink, though, the money dies (as in E-0027 here).

### Terraria: reforge at the Goblin Tinkerer
- **What changes:** one modifier per item, rerolled from an equal-chance pool. Reforging never leaves the item unmodified, and the same modifier can come up again ([Terraria wiki, Reforge](https://terraria.wiki.gg/wiki/Reforge)).
- **Cost:** a third of the item's current buy value. That value includes the current modifier, so a good modifier costs more to reroll away. A Discount Card or Greedy Ring takes 20% off, and NPC happiness adjusts the price ([same](https://terraria.wiki.gg/wiki/Reforge)).
- **Safety net:** none, and there is "no memory". The only guard is a one-second lockout after you roll the best modifier, so you don't click past it. A 50% chance to hit a specific modifier takes about 10–28 tries depending on the weapon class ([same](https://terraria.wiki.gg/wiki/Reforge)).
- **Sink:** the main late-game coin sink, priced by the item, not by the number of rerolls.
- **Feel:** a beloved ritual ("spam reforge until Legendary or Menacing"), because the pool is tiny, the best result is famous, and the price is fair to the item. It is the simplest working "craft until it hits".

### Grim Dawn: components and augments
- Each gear slot takes one **component** (crafted from parts at the blacksmith, often by completing a component from fragments) and one **augment** (bought from faction vendors, gated by reputation, paid in Iron Bits). Both can be overwritten freely by applying a new one **(memory)**.
- **Lesson:** deterministic, overwrite-allowed add-ons are a steady sink tied to reputation progress. There is no gamble at all, and nobody misses it, because the base item drops are where the randomness lives.

### Torchlight 1 and 2: the enchanter
- Torchlight 1: each enchant adds a random enchantment at a rising price, with a chance to **wipe all enchantments** **(memory)**. Players hated losing stacks, and the wipe was the classic destroy-on-failure trap (compare E-0014's hone).
- Torchlight 2 kept enchanters with limited enchant slots per item and a separate disenchanter **(memory)**.
- **Lesson:** a wipe chance on a stacking investment makes players stop exactly when they care most.

### Warframe: Forma, catalysts, Riven rerolls
- **Forma** sets a slot's polarity and resets the item to unranked, which you must level again. It needs a max-rank item. It comes from relics, Nightwave, Teshin, and the Market at 20 Platinum, and it is untradeable ([Warframe wiki, Forma](https://wiki.warframe.com/w/Forma)). An **Orokin Catalyst or Reactor** doubles mod capacity **(memory)**.
- **Riven rerolls:** you spend **Kuva** to reroll all stats of a Riven mod, and each reroll on the same Riven costs more, rising to a cap (900 up to 3500 Kuva) **(memory)**. You then choose to keep the old or the new roll. The rising-then-capped cost plus keep-old is a two-part safety net.
- **Feel:** Forma is a time sink that players accept, because each one is a visible permanent step ("this weapon has 5 Forma"). Kuva rolling is a known slot-machine loop, but it is accepted because the market for good Rivens is real.
- **Lesson:** "keep the old or the new" removes the brick. A capped rising cost per item stops runaway prices but keeps volume as the sink.

### Elden Ring and Dark Souls: reinforce paths
- **Deterministic:** each upgrade level costs runes plus smithing stones. Regular weapons use Smithing Stones 1–8 to +25, and unique weapons use Somber stones to +10. There is no failure. Bell Bearings make lower stones buyable, which turns runes into upgrades and works as a soft sink **(memory)**. Dark Souls adds infusion paths (Ember, slabs) that change scaling **(memory)**.
- **Lesson:** a known ladder gives steady goals but no excitement. The interest comes from *which* weapon you commit your scarce top stones to, not from the roll.

### Hades: Pom of Power
- Gives +1 level to a chosen boon, and the boon's gain per level shrinks as levels rise. Poms come from room rewards and Charon's shop for obols **(memory)**.
- **Lesson:** a deterministic "+level" with built-in diminishing returns is a one-line sink that never snowballs, and the choice is *which* boon.

### Slay the Spire: campfire smith
- At a rest site you choose to rest (heal) or smith (upgrade one card, deterministically). The price is opportunity cost, not gold **(memory)**.
- **Lesson:** a free deterministic upgrade can still be a hard choice when it competes for the same scarce action. This maps to our week's labour.

### Gloomhaven and Frosthaven: enhancements priced by what is already there
- Each sticker has a base cost by effect. A multi-target ability doubles the base cost ([Dized rules via search](https://rules.dized.com/gloomhaven/rule/enhancements/enhancement-cost)). There is a surcharge per card level and per previous enhancement on the same action (+25 per level and +75 per previous enhancement in Gloomhaven, **memory**). Frosthaven keeps the system with updated costs ([Frosthaven update via search](https://frosthaven.backerkit.com/hosted_preorders/project_updates?page=13)). Gloomhaven Digital cut prices sharply, with one card going from 180 to 85 gold ([dev thread via search](https://lr.us.psf.lt/r/Gloomhaven/comments/qwxz8k/gloomhaven_digital_big_upcoming_changes)).
- Enhancements are permanent and deterministic, with no failure.
- **Lesson:** "price by what is already on the item" puts a soft cap on per-item stacking without a global ladder. The digital price cut shows that when stickers are too dear, players hoard gold and never use them, which echoes E-0013 C2.

### Genshin Impact artifacts: the cautionary example
- Enhancing an artifact with EXP adds or upgrades a random substat every +4 levels. Main stat, set and substats are all random, and the drops are gated by resin (stamina) **(memory)**. Later updates added tools to choose a main stat and some substats **(memory)**.
- **Feel:** chronically resented. It is RNG on RNG, the time gate makes the grind feel like a chore, and it never ends. The fix was more targeting.
- **Lesson:** stacked random layers with no player choice in between, gated by a stamina currency, are the "slot machine" we must not build.

### MapleStory cubes: the trust failure
- Cubes reroll an item's potential lines and are sold for real money. In early 2024 Korea's Fair Trade Commission fined Nexon about 11.6 billion won for quietly lowering top-line odds **(memory)**.
- **Lesson:** odds must be **shown and true**. A reroll with hidden, changeable odds becomes a trust problem, not a design problem.

### Wizard101 and other gacha-free systems
- I did not research Wizard101 this run. Pet "talent manifestation" is a random reroll-by-breeding loop with no money cost **(memory, thin)**. Monster Hunter's melding (paying materials to roll talismans) is a similar gacha-free slot machine that players tolerate because the materials come from play, not purchase **(memory)**.

### Cross-game patterns

| Property | Best examples | Failure examples |
|---|---|---|
| Worst case is "unchanged" or "keep old" | D3 Mystic, Warframe Riven, LE (no fracture) | Torchlight wipe, our hone (E-0014) |
| Bounded per-item budget | LE Forging Potential, D4 temper count | D4 bricked tempers (until the reset scroll) |
| Rising per-item cost **with a cap** | D3, D4 enchant (S4 cap), Warframe Kuva | uncapped ladders, which leave gold idle (E-0013 C2) |
| Cost priced by the item's current state | Terraria, Gloomhaven | — |
| Deterministic finish, capped below the best random | PoE bench, veiled pick-one-of-three | Harvest (uncapped) |
| Guaranteed step at a high price | D4 masterworking, Elden Ring | D4 PTR failure chance |
| Visible, honest odds | Terraria (wiki), LE (on screen) | MapleStory cubes, PoE's hidden weights |

---

## 3. Design synthesis for airaider

Framing for our game: a week is about 15 minutes of planning across about 240 weeks, so a reroll session must take **seconds to minutes, not hours**. Song of Syx principles (D-0397) apply: **labour is the value unit, money is for spending, a runaway income source is a bug, pressure scales with size**. PoE's sink works through *volume of attempts*. In a turn-based game we must cap the volume per week with **labour**, or the player either spams for an hour or ignores it.

### 3a. A tool set ("the Edits") for Pieces

Seven tools, each with a single verb. Each is used at a division's bench, costs gold plus a reagent good, and uses one **bench action** of a crafter's labour that week. The names are drafts.

| # | Tool | PoE analogue | Effect on a Piece | Outcome space | Cost scaling |
|---|---|---|---|---|---|
| 1 | **Reforge** | Alteration / Chaos | Rerolls every unlocked quality (kinds and values), keeping the count | wide, cheap | gold × tier; flat per use |
| 2 | **Recast** | PoE2 Chaos, D3 Mystic | One chosen quality is rerolled; you see the new roll and choose **keep old or take new** | narrow, safe | gold × tier × 1.5 |
| 3 | **Add** | Exalted / Augment | Adds one random quality into an open slot of the right family | the slam | gold × tier × (1 + filled slots) |
| 4 | **Strip** | Annulment | Removes one quality: random by default, chosen if you pay a second reagent | cleanup | gold × tier; chosen ×3 |
| 5 | **Hone** | Divine / LE tier upgrade | Raises one chosen quality by half a star. Success odds are shown, failure leaves the Piece unchanged and adds 1 **pity** | climb | gold × tier × star; pity guarantees on the Nth try |
| 6 | **Lock** | metamod / Fracture | Seals one quality for the next Reforge or Strip; it uses up the Piece's single Lock | protect | adds 100% to the protected action |
| 7 | **Inscribe** (bench) | crafting bench | Writes one **known** quality (from the journal) into an open slot, capped at ★2 of the Piece's star band; only one inscribed quality per Piece | deterministic floor | gold × tier × 2, plus a recipe unlock |
| (8) | Merge | Recombinator | pointer to agent F (fusion) | — | — |

**Tier** means the Piece's level band times a star factor, the same `P(L) × 1.3^(★−1)` shape E-0014 used for forging. That shape is known to land gear at about 20% of spend.

Notes on identity:
- **Reforge** is the "alt spam" of the game: cheap, wide, done in bulk.
- **Recast** is the safety-net reroll the designer asked about (the E-0014 lesson): it can never make a Piece worse.
- **Add** is the only real gamble. You may get a dud quality, but the Piece never loses anything, and the dud can be Stripped. A "brick" costs the price of a Strip, so it is recoverable.
- **Hone** replaces the old destroy-on-fail hone. Failure costs only the fee, and pity bounds the worst case.
- **Inscribe** is the deterministic finish, capped *below* the best random roll so it never makes Reforge and Add pointless (the Harvest lesson).

### 3b. The slot structure that turns rerolls into decisions

A Piece's quality cap (1–4) becomes typed slots, our version of prefix and suffix.

- **Slot families:** **Skill** slots (the merc-facing power), **Element** (one at most), **Style** (one at most, the slotted/Prestige-facing power). A 4-quality Piece could be "2 Skill + Element + Style" or "3 Skill + Style". The Type sets the shape: a Weapon leans Skill, Decor leans Style.
- **Craftsmanship sets the cap.** A Piece's Craftsmanship (from the maker's skill) decides how many slots exist, from 1 to 4. Better crafters are a reason to recruit (D-0393). Like PoE's ilvl, the star band decides which quality stars can appear.
- **Mod groups:** no two qualities of the same skill on one Piece, so you can't stack +Melee twice.
- **The decisions this creates:**
  - "Skill slots are full with 2 good ones; my Style slot is open. Do I **Add** (random Style), **Inscribe** (a known Style at ★2), or leave it open for a later Add?"
  - "One Skill is bad. **Strip** it at random (risking a good one) or pay 3× to choose? Or **Lock** the good one and Reforge?"
  - "I have one Lock per Piece. Do I use it now or save it for the Hone?"
- **Worn versus slotted** (D-0396): the same Piece is judged by different families depending on where it goes. A Seat with +Cooking and Style Rustic is a furniture Piece *and* an order item. Rerolling becomes a question of "what is this Piece for?", which is the PoE "what base for what build" question in our terms.

### 3c. A repeatable, wanted sink, not a tax and not a slot machine

- **Volume is the sink, not price.** As in PoE, the price per use is flat per tier. A richer company pursues higher-star Pieces and more Pieces, so spend rises with ambition, not with a ladder (the D-0393 principle: "scales with ambition, not the bank"). This meets the designer's ask for a repeatable sink without reviving the dropped per-item price ladder.
- **Labour caps the volume.** Each Edit uses one bench action from that division's crafters, for example Smith skill 3 = 3 actions a week. That keeps a session to about a minute, ties the sink to labour (Song of Syx), and makes a better crafter mean *more* editing, not just better forging. Bench actions compete with new forging projects, the Slay the Spire choice.
- **It must be wanted.** Every Edit improves a Piece toward a *known use*: a merc's kit, an order on the board, a room's wanted quality. Orders that ask for exact qualities ("a Blade ★3 with +Melee and Element Fire") create targets, the way PoE builds create targets. With no target, rerolling is a tax.
- **Not a slot machine:**
  - Odds are shown before every action (the D-0393 "preview, then confirm"; the MapleStory lesson).
  - Every tool's worst case is "unchanged", "keep old", or "recoverable with a Strip".
  - There are no stacked hidden layers (the Genshin lesson): each tool changes one layer.
  - Inscribe gives a deterministic floor, so the player always has a sure route at a known price.
- **Reagents tie in the goods divisions.** The reagent for each Edit is an Alchemy good (see 3e). This drains goods stock (E-0027) and gives Alchemy a buyer that never fills up.
- **Long tail:** cheap Reforge stays useful at ★1 forever, for order fodder and Decor. Hone at ★4–5 is the endgame sink. This matches PoE's "sinks at every wealth level".

### 3d. Safety without boredom

- **No destruction, ever** (E-0014; LE's fracture removal; Torchlight). The excitement has to come from the **reveal**, not from risk to the Piece.
- **Pity on Hone:** a visible counter ("Hone 2/5: guaranteed by the 5th"), like D4's guaranteed masterwork steps, but cheaper and odds-based.
- **Undo once:** the **Pattern**, our Beastcraft imprint. Before a risky Add, pay a small fee to snapshot the Piece, and restore it if you dislike the result. One Pattern per Piece per week.
- **Caps:** one Lock per Piece; one Inscribed quality per Piece; a Hone ceiling at the Piece's star band (the level cap table, D-0299). These make a "finished" Piece possible, so the player can stop and feel done (LE's 0 FP).
- **Excitement:**
  - *Pick one of three* on Add at a premium price (PoE's veiled unveil). You see 3 random qualities and take one.
  - *Crit:* a 5% chance a Hone gives a full star, or an Add lands at +½ star (the forge's current 5% "+half star", kept).
  - *Named moments:* when a Piece reaches 4 qualities at ★4+, the AI names it and writes a line (D-0396 naming). That becomes the "mirror-tier" trophy.
  - *Crafter quirks:* a crafter's trait can tilt a tool. "Steady hands" makes Strip choose for free; "Reckless" gives 2 Adds in one action at doubled odds of a dud.

### 3e. Each division has its own thing

| Division | Its own Edit verb (identity) | Notes |
|---|---|---|
| **Smithing** | **Hone** (raise a quality by half a star) and **Reforge** | The heat-and-hammer climb. Works Weapon, Armor, Tool, Restraint. |
| **Tailoring** | **Recast** (reroll one chosen quality, keep old or new) and **Inscribe Style** | Unpicking and resewing: precise and safe. Clothes, Tapestry, Baubles. |
| **Crafting (carpentry)** | **Add** with **pick one of three** (fit an inlay) and **Lock** (a joint) | Assembling: the slam with a choice. Furniture and Decor for slots. |
| **Alchemy** | **Makes the reagents** (the "orbs") by its Potionomics ratio puzzle: *Solvent* (Strip), *Quicksilver* (Reforge), *Fixative* (Lock), *Aqua Fortis* (Hone) | Alchemy becomes the currency mint, as PoE orbs are both money and tools. Reagents sell, and they fill orders. |
| **Cooking** | **Makes crafter feasts**: a dish served to a crafter gives +1 bench action or a one-week trait tilt that week | Cooking's act is reopened (D-0397). This gives it a clear demand from the crafting divisions without becoming a reroll tool itself. |

All three Piece divisions can use the basic Strip and Reforge. The signature verbs are where each division is better, cheaper or the only one that can act. For example, only Smithing Hones and only Carpentry offers pick-one-of-three.

### 3f. Sample text-UI screens

```
SMITHY — Week 61 — Bench actions left: 3 (Bruna, Smith 3)        Gold 1,840
Piece: "Gutter-Saint's Cleaver"  Weapon/Blade  ★3  Lv 9  Craft 3 (3 slots)
  Skill   +Melee      ★3.0
  Skill   +Intimidate ★1.5     <- weak
  Style   Grim        ★2.0
  [open]  Element     (empty)

Edits                         Cost              Odds / result
 1 Reforge (all unlocked)     152g + Quicksilver  all qualities rerolled
 2 Strip  (random)            152g + Solvent      removes 1 of 3 at random
 3 Strip  (chosen)            456g + 2 Solvent    removes the one you pick
 4 Add    Element             304g + Salt         1 random Element; 8% ★+½
 5 Hone   +Melee ★3→3.5       456g + Aqua Fortis  55%  (pity 1/4)
 6 Lock   (one per Piece)     +100% next action   unused
 7 Pattern (snapshot)         40g                 undo next action, this week
 > 3
Strip which? [1 +Melee] [2 +Intimidate] [3 Grim] > 2
Removed +Intimidate ★1.5.  Skill slot open.  Bench actions left: 2
```

```
CARPENTRY — Week 61 — "Rustic Seat" Furniture ★2  (2 slots, 1 open)
Add (pick one of three)   220g + Salt      [1 action]
  a) Style   Homely  ★2.0      Morale +, matches the Barracks' wanted quality
  b) Skill   +Cooking ★1.5     Order #14 wants "+Cooking ★1+"  (pays 480g)
  c) Element Earth   ★2.0
> b
Rustic Seat now fills Order #14 (Inn of the Three Crows, due week 64).
```

```
TAILORING — Recast  "Ash-Grey Doublet" ★4   Skill +Stealth ★2.5
Recast costs 610g + Quicksilver.  Rolled: Skill +Lockpick ★3.5
 [K]eep old (+Stealth 2.5)   [T]ake new (+Lockpick 3.5)   > T
```

```
SMITHY — Reforge until...   (auto-run, stops on a hit or the budget)
Target: any Skill ★3+ in both Skill slots   Budget: 3 actions, 600g
 Try 1: +Athletics 2.0, +Melee 3.5    miss
 Try 2: +Melee 3.0, +Shoot 3.0        HIT  -> stop. Spent 2 actions, 304g.
```

The "until" helper is the text-UI answer to PoE's alt-spam clicking: same odds and same costs, with the labour cap still binding.

### 3g. Risks and exploits

1. **The spreadsheet solution.** Pools are small and odds are shown, so the expected cost of any target is computable. That is fine; Terraria and LE thrive with this. The risk is a single dominant route (for example Inscribe plus Hone for everything). Mitigation: Inscribe capped at ★2 below the band and one per Piece; Hone limited by the star band; the best stars come only from Add, crit or found Pieces (the Harvest rule).
2. **Runaway cost.** Per-use cost is flat per tier, and only Add rises (with filled slots, capped at 4). There is no global ladder, so gold is never left idle (E-0013 C2). The balancer checks that the next "worth it" Edit sits within about 1–4 weeks of tier surplus, cheaper than Refinement's 4–8 weeks (D-0393), because Edits are small and frequent.
3. **Forced grinding.** If combat needs perfect kits, editing becomes mandatory. Keep the win-rate gain of a fully edited kit small: E-0014 measured +2pp per mod at ★3 and +4pp at ★5, so an on-level forged kit must stay enough to win. Editing makes a better kit, an order filled, or a room raised; it is not a gate.
4. **Slot-machine compulsion.** The weekly labour cap bounds the clicks. Pity, keep-old and Pattern bound the losses, and visible odds keep trust.
5. **Runaway income (Song of Syx bug).** Edited Pieces fill high-paying orders. If an edited Piece sells for more than its inputs plus labour plus edit spend, editing becomes a money printer. Orders must pay for the *target* (the quality asked for), not for star inflation, and found Pieces from quests compete on the order board.
6. **Reagent loop.** Alchemy sells reagents and the smith buys them. An NPC buy price above the cost of making reagents is a loop. Reagents must sell low to NPCs (the money is in using them), as PoE's low orbs vendor for almost nothing.
7. **Complexity cliff.** Seven tools is near PoE2's simplified count. Mitigation: unlock tools with division tiers (Reforge and Strip at start; Add and Recast with tier 2; Lock, Hone and Inscribe later), and teach each with a single verb and a single-line effect.
8. **Too much micro per week.** If every Piece wants edits every week, the 15-minute week breaks. Bench actions and an "until" helper keep it to one short session per division. Edits on a Piece queued for an order could run as a standing bill.

### Open questions for the designer (core only)
1. Should per-use prices stay flat (PoE volume sink, labour-capped), with no per-item rising cost?
2. Is Alchemy as "the mint" (reagents are the orbs) the right "own thing" alongside its ratio puzzle?
3. Do Pieces get typed slot families (Skill, Element, Style) as our prefix and suffix?
