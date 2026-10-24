# Darkest Dungeon 1 economy: numbers and ratios

Research for E-0013 (rewards / failure / economy), gathered 2026-10-24. This is outside reference material. It is not v4 law.
Confidence tags: **[data]** = game data file or wiki table; **[wiki]** = wiki prose; **[forum]** = player anecdote; **[est]** = my own arithmetic or estimate.

**Unit M = 6,750 gold**, the quest-completion gold for a Veteran Medium quest, which is the typical mid-game mission. Every ratio below is a multiple of M unless it says otherwise.
DD1 runs one expedition per in-game week, so "per mission" and "per week" are the same thing.

## 1. Mission rewards

### Quest-completion gold by level and length [data]
Source: DD1 `quest.generation.json` `item_table`, copied in the Reinisch Unity remake. Two cells (3000 and 15000) are also confirmed against a current install by Darkest2in1's tests.

| Level (hero resolve) | Short | Medium | Long |
|---|---|---|---|
| Apprentice (1) | 3,000 (0.44 M) | 4,500 (0.67 M) | 7,500 (1.1 M) |
| Veteran (3) | 4,500 (0.67 M) | **6,750 (1.0 M)** | 11,250 (1.67 M) |
| Champion (5) | 6,000 (0.89 M) | 9,000 (1.33 M) | 15,000 (2.2 M) |
| Darkest (6) | 9,000 | 13,500 | 22,500 |

- Length multiplier is **1 : 1.5 : 2.5**. Level multiplier is **1 : 1.5 : 2**.
- Boss quests are always Medium. They give Long-level resolve XP and a guaranteed Very Rare trinket [wiki].
- The tutorial pays 5,000 gold, and the Ruins tutorial pays 3,000 gold + 4 crests. A new estate starts with 0 gold and 10 busts / 10 portraits / 10 deeds / 20 crests [data, Darkest2in1 PARITY.md].

### Heirlooms per quest (each quest pays 1–2 dungeon-specific types) [data]

| Type | Apprentice S/M/L | Veteran S/M/L | Champion S/M/L |
|---|---|---|---|
| Bust, Portrait (rarer) | 2 / 2 / 4 | 2 / 3 / 6 | 3 / 5 / 9 |
| Deed, Crest (common) | 3 / 5 / 9 | 4 / 6 / 12 | 6 / 9 / 18 |

Heirlooms found as loot add to this. A forum player reports 30–40 deeds from one long Weald run, and one guide mentions about 150 heirlooms from a Champion Long [forum]. Heirlooms cannot be bought with gold. They can only be traded between types at a loss (for example 9 deeds → 6 busts → 4 deeds) [wiki].

### Trinket per quest: rarity is fixed by level × length [data]

| | Short | Medium | Long |
|---|---|---|---|
| Apprentice | Common | Uncommon | Rare |
| Veteran | Uncommon | Rare | Very Rare |
| Champion | Rare | Very Rare | Ancestral |

Every successful quest pays exactly **1 trinket**, and you see which one before you pick the quest. The guides say this trinket is usually the main reason to choose a quest [wiki]. Extra trinket sources are bosses, secret rooms, the Collector, Madmen (about 4%) and the Shambler [wiki].

### Loot gold (found in the dungeon)
- A gold stack holds 1,750 per slot, +750 per Antiquarian. Gem values: citrine 250, jade 375, onyx 500, emerald 750, sapphire 1,000, ruby 1,250, with 5 per stack. The inventory has 16 slots [data/wiki].
- The wiki says loot "most often surpasses" the quest reward [wiki]. A Long quest has a secret room worth about 7,500 gold [wiki fandom].
- Player reports: 25k from a long run; "+30k per run" on Champion; 15–30k from a short run with an Antiquarian; "netting maybe 1k" after supplies with a weak roster [forum].
- **Estimate: loot ≈ 1–2× the quest reward, so gross gold per mission ≈ 2–3× the quest reward** [est].

### A typical mid-game mission (Veteran Medium) [est]
6,750 reward + about 7–13k loot + a Rare trinket (sells for 2,250) + 3–6 heirlooms of each of 2 types, minus about 4k provisions. That nets **about 13k ≈ 2 M of gold**, plus the trinket and heirlooms.

## 2. Provisions [data prices; guide quantities]

| Item | Price | Item | Price |
|---|---|---|---|
| Food | 75 | Torch | 75 |
| Shovel | 250 | Skeleton key | 200 |
| Bandage | 150 | Antivenom | 150 |
| Medicinal herbs | 200 | Holy water | 150 |
| Laudanum | 100 | Firewood | free (Medium 1, Long 2) |

Unused provisions are refunded "at a greatly reduced price" [wiki]. The Bumper Crop town event makes provisions free (−100%) [wiki].

| Length | Wiki guide load (Ruins) | Wiki cost | Lean player load [forum] | Ratio |
|---|---|---|---|---|
| Short | 8–12 food, 8 torches, 2 shovels, a few keys/water | 2,400–3,550 | about 1,500 | ≈ 0.25–0.5 M |
| Medium | 16–20 food, 10–13 torches, 3 shovels, more | 3,350–5,625 | about 2,500–3,500 | ≈ 0.4–0.8 M |
| Long | 24–28 food, 14–16 torches, 3–4 shovels, more | 5,125–7,250 | about 4,000–5,000 | ≈ 0.6–1.1 M |

Rule of thumb: **provisions ≈ 50–80% of the quest's own gold reward at Apprentice, and about 30–50% at Champion.** The reason is that provision prices don't scale with level but rewards do. This is why guides say Short quests "don't pay for expenses" [wiki fandom].

## 3. Recovery sinks per hero per week

### Abbey and Tavern (both have identical cost tables) [data/wiki]
Each building has 3 activities with the same prices:

| Activity | Stress healed (base → upgraded → max) | Apprentice (res 0–2) | Veteran (res 3–4) | Champion (res 5–6) |
|---|---|---|---|---|
| Meditation / Bar | 45 → 56 → 70 | 1,000 | 1,400 | 1,800 |
| Prayer / Gambling | 55 → 69 → 86 | 1,250 | 1,750 | 2,250 |
| Flagellation / Brothel | 65 → 81 → 100 | 1,500 | 2,100 | 2,700 |

- **Costs do scale with hero resolve level: ×1 / ×1.4 / ×1.8.** Two heirloom upgrades cut them by 15% each (−30% total). Each activity starts with 1 slot and can be upgraded to 2, then 3.
- Tavern activities have a 37.5% side-effect chance: the hero vanishes for 1–2 weeks, loses 500–1,000 gold, loses a trinket, gets a quirk, catches a disease, or wins 2,000 gold. The Abbey's chance is 40% in older data [wiki/data].
- A treated hero is unavailable that week, so throughput (slots) is a second sink besides gold.
- **Per hero: 0.2–0.33 of a same-level Medium reward.** At Veteran that is 1,400–2,100 = **0.21–0.31 M**. Because cost scales ×1.8 while reward scales ×2, the ratio stays roughly flat across levels.
- **A party of 4, all treated: ≈ 0.85–1.25 M**, roughly the whole quest reward of a Medium.

### Sanitarium [wiki]

| Treatment | Apprentice | Veteran | Champion | Veteran in M |
|---|---|---|---|---|
| Remove negative quirk | 1,500 | 2,100 | 2,700 | 0.31 |
| Remove a locked negative quirk | 5,000 | 7,000 | 9,000 | 1.04 |
| Lock (or remove) a positive quirk | 7,500 | 10,500 | 13,500 | 1.56 |
| Cure disease (cures all diseases) | 750 | 1,050 | 1,350 | 0.16 |

The same ×1 / ×1.4 / ×1.8 resolve scaling applies. Upgrades reduce costs by 10% per level, down to −50% for quirks and −40% for disease. Base capacity is 1 quirk slot + 1 disease slot, upgradable to 3 + 3.

## 4. Recruitment (Stage Coach)
- **Recruiting costs no gold** [wiki: "Since recruiting new heroes is free, it is not Game Over if you run out of Gold"]. Dismissing a hero is also free; you only lose what you invested in them.
- Recruits per week: base 2 in older data, upgradable to 7. Roster cap: base 9 in older data; the current wiki says it rises through 12/16/20/24/28. Both upgrade paths cost heirlooms (deeds + crests), from 3/4 up to 25/26 [wiki/data].
- **Levelled recruits** come only from the Experienced Recruits upgrade (busts + crests, plus matching Guild/Blacksmith levels). The chance per recruit is about 18.75% for level 1, 12.5% for level 2, 6.25% for level 3, and 3.1% for level 4 (Radiant mode only). A levelled recruit arrives with maxed gear and skills for its level and extra quirks [wiki]. Rarer high-level recruits is the same idea as our rarer high stars.
- There is always at least one Apprentice quest on the board, so a fresh recruit always has a mission [wiki].

## 5. Upgrade sinks

### Blacksmith: weapon OR armour, cost per rank [wiki]
| Rank | Radiant | Darkest (standard) | Stygian | Resolve needed | Darkest in M |
|---|---|---|---|---|---|
| 2 | 750 | 750 | 750 | 1 | 0.11 |
| 3 | 1,500 | 1,750 | 2,000 | 2 | 0.26 |
| 4 | 2,500 | 3,000 | 4,000 | 3 | 0.44 |
| 5 | 4,000 | 6,000 | 8,000 | 5 | 0.89 |

- One item from rank 1 to rank 5 costs 11,500, so **weapon + armour cost 23,000 ≈ 3.4 M** per hero (Darkest).
- Each rank is also gated behind a building upgrade that costs heirlooms (deeds + crests: 8/8 → 44/49). The Furnace upgrade gives −10% per level, down to −50%. The Tinker quirk gives −20%.

### Guild: per skill [wiki]
| Step | Unlock | Rank 2 | Rank 3 | Rank 4 | Rank 5 | Total to rank 5 |
|---|---|---|---|---|---|---|
| Gold | 1,000 | 250 | 750 | 1,250 | 2,500 | 4,750 (excluding unlock) |

A hero uses 4 of their 7 skills at a time. A typical player maxes about 5 skills, which costs **about 24k ≈ 3.5 M** [est]. The Training Regimen upgrade gives up to −50%. Rank gates cost portraits + crests.

### Survivalist [wiki]
Each camping skill costs 1,750 (0.26 M), or 875 with the Bonfire upgrade fully bought (crests).

### Full kit and how gold-limited players are [est from the tables above; forum]
- **One hero, fully kitted, at base prices: ≈ 23k gear + 24k skills + 3–5k camping ≈ 50k ≈ 7.4 M** (≈ 25k with every discount bought).
- A late roster of 8–12 Champions therefore needs **≈ 400–600k gold** at base prices.
- Mid game is gold-bound: "can't even fully equip half their teams" between resolve 1 and 6; "farm up 40k to upgrade to final tier"; a dev said "Gold was the biggest concern" [forum].
- Heirlooms also gate everything. Fully upgrading all buildings needs about 534 busts, 241 portraits, 421 deeds and 2,042 crests [wiki].

## 6. Nomad Wagon (the weekly merchant) [wiki/data]
- **Stock: a fresh set of trinkets every week.** It holds 2 in older data; upgrades raise it through 4/6/8/12 and cost only crests (10 → 58).
- Rarity of each item: very common 33%, common 28%, uncommon 22%, rare 11%, very rare 6%.
- **Price is set by rarity; sell-back is 15% of base price.** The Merchant Network upgrade gives −10% per level, down to −50%. The Nomad New Year event halves prices.

| Rarity | Wagon base price | In M | Sell value | In M | Comes from |
|---|---|---|---|---|---|
| Very common | 5,000 | 0.74 | 750 | 0.11 | tutorial |
| Common | 7,500 | 1.1 | 1,125 | 0.17 | App Short |
| Uncommon | 10,000 | 1.5 | 1,500 | 0.22 | App Med / Vet Short |
| Rare | 15,000 | 2.2 | 2,250 | 0.33 | App Long / Vet Med / Champ Short |
| Very rare | 25,000 | 3.7 | 3,750 | 0.56 | Vet Long / Champ Med / bosses |
| Ancestral | not sold | – | 7,500 | 1.1 | Champ Long, Darkest Dungeon |

- Rarity steps form a ladder: **1 : 1.5 : 2 : 3 : 5** (×10 for ancestral sell value).
- A quest's trinket is "worth" its sell value. That is about 0.2–0.5 of its quest's gold at most tiers, and Ancestral = 0.5 of a Champion Long's gold. The real value players see is the buy price, about 2–3 M.
- Buying a Rare trinket costs about 1 week's net gold mid-game, so the wagon is a luxury sink that competes with upgrades.

## 7. Overall weekly flow [est unless noted; ranges are wide]

| Stage | Typical quest | Gross gold per week (reward + loot) | Provisions | Recovery (2–4 heroes) | Left for upgrades / wagon | Binding constraint |
|---|---|---|---|---|---|---|
| Early (weeks 1–15, Apprentice) | App Short/Med | 6–12k | 2–4k | 2–5k (+ quirks/disease) | 0–4k | gold + bodies (heroes die, free recruits fill in) |
| Mid (Veteran) | Vet Med/Long | 15–25k | 3–5k | 5–9k | 3–10k vs a 50k-per-hero kit | **gold** (and heirlooms) |
| Late (Champion, buildings upgraded) | Champ Long | 35–50k (+ Ancestral 7.5k) | 5–7k | 6–9k (after −30%) | 20–35k | **nothing**: gold piles up |

- **Mid-game spend split** [est]: recovery ≈ 45–55%, provisions ≈ 25–30%, upgrades/wagon ≈ 20–30% (whatever remains).
- **Why late DD1 has excess gold:**
  - Rewards rise ×5 from Apprentice Short to Champion Long, while recovery cost rises only ×1.8 and provision prices stay flat.
  - Heirloom upgrades cut every sink by 30–50%.
  - Kit sinks are finite: once a roster is maxed there is nothing left to buy.
  - The Bank district pays about 5%/week interest [forum].
  - Players report "almost 1 mil saved up after finishing heirlooms" [forum].
  - The only late sinks left are wagon trinkets and the quirk-locking luxury (1.56 M each).
- **Failure costs:**
  - **Retreat / abandon:** keep loot, lose the quest reward + trinket + heirlooms (≈ 1/3–1/2 of gross). Abandoning adds +20 stress per hero (+25 for retreating from a battle) and raises the odds of negative quirks. A Darkest Dungeon retreat kills 1 hero [wiki].
  - **Party wipe:** all loot lost, all 4 heroes lost, equipped trinkets lost. Objectives completed before the wipe still pay [wiki].
  - **Death:** recruits are free, so the cost of a death is the **sunk investment**: up to about 7 M for a maxed hero, plus the weeks of XP. In DD1 death is a time-and-investment loss, not a gold bill.

## 8. DD2 (brief)
- **Main mode:** gold (Relics) and Baubles exist only within one run. Relics buy consumables, healing, disease cures and quirk fixes at Inns and the Field Hospital. Baubles, a separate currency, buy trinkets. The only meta currency is Candles of Hope, spent on unlocks at the Altar of Hope. There are no persistent weekly sinks [fandom DD2 Currency].
- **Kingdoms mode (2024 DLC):** a persistent campaign over a fixed number of days. Inns are upgraded with gathered resources. Sieges escalate over time, and losing 5 inns ends the run [press].
- **Relevant idea:** DD2 uses separate currencies for consumables (relics) and gear (baubles). Otherwise it drops the DD1 weekly economy, so DD1 is the better model for us.

## What we should copy
Mapped to the designer's rule: gold hires a recruit after a ticket pull, gold buys materials after a material-ticket pull, gold forges gear, an infirmary treats injuries and stress, and a weekly merchant sells items.

1. **Reward curve.** Quest gold = base × length (1 : 1.5 : 2.5) × level (1 : 1.5 : 2). On top of that, the loot or side gold should be about equal to the quest reward. A Long quest should feel big: 2.5× a Short, plus a guaranteed better item.
2. **Infirmary scales with hero level, a bit slower than rewards** (DD ×1.8 vs ×2). Target **≈ 0.25 M per hero per visit for stress, ≈ 0.15 M per injury, ≈ 0.3 M to remove a lasting scar, ≈ 1.5 M to lock in a good trait**. A full party's recovery should cost about one quest reward. Treatment should also take the hero out for the week (DD's throughput sink).
3. **Recruit fee after a ticket pull: keep it cheap and never the only way in.** DD makes recruits free so that a broke player can always field a party. Suggest ≈ 0.1–0.25 M for a base recruit, scaled by stars (×1.5 per star?) [est]. Keep a free fallback so that a party wipe never soft-locks the game. High-star recruits should be rare (DD's levelled-recruit odds go 19% → 12% → 6% → 3%).
4. **Forge ladder ≈ 1 : 2.3 : 4 : 8 per tier** (750/1,750/3,000/6,000). The top tier is ≈ 0.9 M per item, and fully kitting one hero is ≈ 3–4 M in gear. Gate tiers by hero level so that gear spending tracks progress.
5. **Materials bought with gold must not replace questing.** DD never sells heirlooms for gold, which keeps quests the only material source. If our material ticket lets gold buy materials, price them so that a week's material reward costs more than ≈ 1 M, or cap purchases per pull.
6. **Weekly merchant = DD's Wagon.**
   - A small weekly stock (about 3–6), fully rerolled each week.
   - Prices on a rarity ladder **1 : 1.5 : 2 : 3 : 5**, with the base tier ≈ 0.75 M, so a top item ≈ 3.7 M.
   - **Sell-back 15%.** Use the sell value as the "value" shown on rewards. In DD a quest's item is worth ≈ 0.2–0.5 of its quest gold when sold, but 2–3 M to buy.
7. **Make item rarity a deterministic function of level × length** (DD's diagonal table), and show it before the player picks the quest. This is the main reason players choose one quest over another.
8. **Avoid DD's late glut.** DD's sinks are finite and get discounted (−30–50%), while rewards keep growing ×5. Options: keep one open-ended gold sink (merchant re-rolls, high-star forging, trait locks), or let rewards grow more slowly than costs at high levels.
9. **Failure.** Retreat keeps loot but forfeits the reward (DD: a retreat costs ≈ half the gross). A death costs the sunk investment, not a gold bill. Both fit D-0125 (retreat without injury).

## Sources
- Unity remake data copy, `JsonQuests.json` (gold `item_table`, `heirloom_amount_table`, `trinket_chance_table`, quests per visit) and `Buildings/*.building.json`: https://github.com/Reinisch/Darkest-Dungeon-Unity/blob/master/Assets/Resources/Data/JsonQuests.json
- Darkest2in1 tests (current-install check: Gold(1,1)=3000, Gold(5,3)=15000, bust(1,3)=4, crest(5,3)=18; starting wallet; sell = price − 85%): https://github.com/Stephane-Dedu/Darkest2in1 (tests/DarkestDungeon3.Core.Tests/CampaignTests.cs, HamletTests.cs, PARITY.md)
- Provisions: https://darkestdungeon.wiki.gg/wiki/Provisions
- Abbey: https://darkestdungeon.wiki.gg/wiki/Abbey · Tavern: https://darkestdungeon.wiki.gg/wiki/Tavern
- Sanitarium: https://darkestdungeon.wiki.gg/wiki/Sanitarium
- Stage Coach: https://darkestdungeon.wiki.gg/wiki/Stage_Coach
- Nomad Wagon: https://darkestdungeon.wiki.gg/wiki/Nomad_Wagon
- Trinkets (sell values, rarity by quest): https://darkestdungeon.wiki.gg/wiki/Trinkets
- Blacksmith: https://darkestdungeon.wiki.gg/wiki/Blacksmith · Guild: https://darkestdungeon.wiki.gg/wiki/Guild · Survivalist: https://darkestdungeon.wiki.gg/wiki/Survivalist
- Loot (stacks, gem values): https://darkestdungeon.wiki.gg/wiki/Loot · Heirlooms: https://darkestdungeon.wiki.gg/wiki/Heirlooms
- Expeditions (loot exceeds reward, retreat, wipe): https://darkestdungeon.wiki.gg/wiki/Expeditions
- Fandom (via API): Expedition, Choosing a quest (secret room 7,500), Retreating (+20/+25 stress), Town Events, Expeditions Guide (provision loads/costs), Gold (free recruiting): https://darkestdungeon.fandom.com/wiki/Choosing_a_quest , https://darkestdungeon.fandom.com/wiki/Retreating , https://darkestdungeon.fandom.com/wiki/Expeditions_Guide , https://darkestdungeon.fandom.com/wiki/Town_Events , https://darkestdungeon.fandom.com/wiki/Gold
- DD2 currency: https://darkestdungeon.fandom.com/wiki/Currency_(Darkest_Dungeon_II) · Kingdoms: https://bloody-disgusting.com/video-games/3853119/kingdoms-for-darkest-dungeon-ii-remixes-excellent-core-loop-with-compelling-new-structure/
- Forum anecdotes:
  - quest gold complaints, dev comment: https://steamcommunity.com/app/262060/discussions/2/412446292761060320/
  - 15k + 12 deeds, +30k per run: https://steamcommunity.com/app/262060/discussions/0/412446292776108327/
  - medium vs long, 25k runs, bank: https://steamcommunity.com/app/262060/discussions/0/1458455461474111311
  - lean provisions, bank 5%, Antiquarian: https://steamcommunity.com/app/262060/discussions/0/3055112985301898561/
  - about 1M saved late: https://steamcommunity.com/app/262060/discussions/0/618459405717382198
  - quest.json 3000/4500: https://steamcommunity.com/app/262060/discussions/0/412446890562318216

**Uncertain:**
- The Unity data copy is from an older DD1 version. Its gold table matches the current game on the 2 cells I could check; the other cells are unverified.
- Base recruit / roster / wagon sizes may differ in the current version.
- Loot-per-run, weekly flow and spend shares are estimates built from anecdotes.
- Whether a dead hero's trinkets can be recovered mid-run was not checked.
