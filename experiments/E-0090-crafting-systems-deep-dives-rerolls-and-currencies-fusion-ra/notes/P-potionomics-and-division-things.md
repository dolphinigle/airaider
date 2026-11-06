# P: Potionomics in depth, and a distinct "thing" for Cooking, Tailoring and Carpentry

Agent P, E-0090, 2026-11-06. Research notes only, nothing decided. Many wikis blocked automated fetches during this run (potionomics.fandom.com returned 402, potionomics.wiki.gg 401, zeldawiki.wiki, zeldadungeon.net, nichegamer, speedrun.com and gamerjournalist returned 403, and the FFXIV Lodestone page returned 404). Claims checked against a fetched page carry its URL inline. Claims taken only from a search-engine summary are marked **(search summary)**. Claims from my own knowledge that I did not check this run are marked **(memory)**. Don't quote a (memory) number as fact without checking it.

---

## 1. Potionomics in depth

### 1.1 The facts

- Made by Voracious Games and published by XSEED Games / Marvelous USA. Released on Steam on 17 Oct 2022. Rated **Very Positive: 90% of 5,157 English reviews** ([Steam store page](https://store.steampowered.com/app/1874490/Potionomics/)). One aggregator gives 6,877 reviews across all languages, also 90% positive **(search summary)**.
- Metacritic 80. PC Gamer gave it 87, called the haggling "light, brisk, yet packed with charm" and the brewing "exhausting". RPGFan gave it 74 and found it repetitive and overly long. Rock Paper Shotgun found it stressful and somewhat too hard. It won the Audience Award at IGF 2023. The Masterwork Edition (22 Oct 2024) added difficulty settings, game modes and voice acting ([Wikipedia](https://en.wikipedia.org/wiki/Potionomics)).
- Premise: Sylvia, a witch, inherits her uncle's potion shop along with his debt. The game is turn-based, and **each day has six time units** to spend on the shop and other actions ([Wikipedia](https://en.wikipedia.org/wiki/Potionomics)). The base run is 50 days, and one reviewer calls that "just not enough" to befriend everyone and win the competitions ([ClutchPoints review](https://clutchpoints.com/potionomics-review), via search summary). Difficulty settings are Cozy, Classic and Capitalism ([Bonus Action walkthrough](https://bonus-action.com/guides/potionomics-walkthrough-all-potion-competitions-tips-and-faq/)).

### 1.2 Making a potion, step by step

**Magimins.** Every ingredient carries points of one or more of five magimins, coded by letter and colour (A, B, C, D, E). Some ingredients carry all five ([KosGames beginner's guide](https://kosgames.com/potionomics-beginners-guide-33268/)). Each recipe names a **target ratio** over two or three magimins ([TouchTapPlay full recipe list](https://www.touchtapplay.com/all-potionomics-potions-recipes-full-list/)):

| Family | Recipes and ratios |
|---|---|
| Basic potions (2 magimins, 1:1) | Health A:B · Mana B:C · Stamina A:E · Speed C:D · Tolerance D:E |
| Tonics (2 magimins, 1:1) | Fire A:C · Ice A:D · Thunder B:D · Shadow B:E · Radiation C:E |
| Enhancers (3 magimins, 3:4:3 shapes) | Sight 3A:4B:3C · Alertness 3B:4C:3D · Insight 4A:3B:3E · Dowsing 3A:3D:4E · Seeking 3C:4D:3E |
| Cures (3 magimins, 2:1:1 shapes) | Poison 2A:1C:1D · Drowsiness 1A:1B:2D · Petrification 1A:2C:1E · Silence 2B:1C:1E · Curse 1B:1C:2E |

So the 20 recipes are just **every pair or triple of five axes**, sorted into four "shapes" (1:1, 3:4:3, 2:1:1 and the pairs). With five axes and small ratios, a short list gives 20 distinct problems. This is the main thing to copy.

**Cauldron.** A cauldron has two caps: **maximum ingredients per brew**, which also caps how many potions come out, and **maximum magimins it can safely brew**, which caps quality ([KosGames](https://kosgames.com/potionomics-beginners-guide-33268/)). Examples: Storm Cauldron 7 ingredients / 240 magimins, Ocean Cauldron 8 / 240, Shadow Cauldron 7 / 255 **(search summary)**. The Ocean Cauldron costs 225 gold. You start with room for one cauldron, Muktuk sells better ones, and upgrades cost gold plus materials ([Bonus Action](https://bonus-action.com/guides/potionomics-walkthrough-all-potion-competitions-tips-and-faq/)). A forum user reports a glass cauldron allowing 7 ingredients ([Steam thread "Need help with understanding Advanced Potion crafting"](https://steamcommunity.com/app/1874490/discussions/0/5254037276327223026)).

**Quantity.** "Every two ingredients creates an additional potion" ([KosGames](https://kosgames.com/potionomics-beginners-guide-33268/)). A batch is several bottles of one potion, and one brew is several sales.

**Quality = total magimins, sorted into tiers and stars.** The total magimin count sets quality ([KosGames](https://kosgames.com/potionomics-beginners-guide-33268/)). There are **six tiers, Minor to Masterwork**, and stars inside each tier fill along a progress bar ([search summary](https://naguide.com/?p=44746)). The tier names are **Minor, Common, Greater, Grand, Superior, Masterwork**. Competitions ask for "Common 3-star", "Greater", "Grand" and "Superior" potions by name, which confirms four of them ([Bonus Action](https://bonus-action.com/guides/potionomics-walkthrough-all-potion-competitions-tips-and-faq/)). A speedrun guide gives rough tier cutoffs of about 150 magimins for Greater, 290 for Grand, 470 for Superior and 720 for Masterwork **(search summary; the guide itself returned 403)**. Higher quality and more magimins also mean a longer brew, counted in time slots. One forum report says brew time is base time plus 2 per tier ([Steam thread "Potion Brewing Points and Stars Bug"](https://steamcommunity.com/app/1874490/discussions/0/3493130356490717216)). **Fuel** shortens the brew (Hay 10g, 1 slot; Wood 20g, 2 slots; up to three fuel items at once) and does not go into the potion ([KosGames](https://kosgames.com/potionomics-beginners-guide-33268/)).

**Stability = how close you are to the ratio.** If the ratio is "not matched closely enough, no potion can be created". Above that floor are four bands ([KosGames](https://kosgames.com/potionomics-beginners-guide-33268/)):

| Stability | Effect on stars |
|---|---|
| Unstable | may lose one star |
| Stable | may gain one star |
| Very Stable | gains one star, chance of a second |
| Perfect | gains two stars, chance of a third |

The Perfect band is about **1% error**, and its tolerance **scales with the total**: "Low magimin totals require more precision, high totals allow more tolerance" ([KosGames](https://kosgames.com/potionomics-beginners-guide-33268/)). A small amount of off-target magimin is allowed ("you can be a ways off from the specified ratio and still make the potion at a penalty"), and some players go for raw total over a perfect ratio ([Steam thread "Gameplay question"](https://steamcommunity.com/app/1874490/discussions/0/651430500729128806/?ctp=2)). One expert trick: aim for "exactly two stars missing from the next tier", so the Perfect bonus pushes the potion up a tier while it keeps the lower tier's brew time (same thread). A stability bonus that can cross a tier line is what makes "ratio vs total" a real choice.

**Traits (the second layer).** Each ingredient may carry one positive or negative trait in one of five senses: Taste, Sensation, Aroma, Visual, Sound. Opposite traits cancel. **Each positive trait adds 5% to the price and each negative trait takes 5% off**, and some customer requests demand certain traits ([KosGames](https://kosgames.com/potionomics-beginners-guide-33268/)). So a perfect-ratio brew with a "smells foul" ingredient sells worse, and the player has to cancel the bad trait or substitute. This is a categorical constraint laid on the numeric one.

**Rare ingredients and stock.** Quinn the merchant stocks a set amount of each ingredient every day, and shortages show up as price changes rather than empty shelves ([KosGames](https://kosgames.com/potionomics-beginners-guide-33268/)). Heroes sent on missions (for example the Enchanted Forest, 25 gold) bring back ingredients and sometimes fuel (same guide). Rarer ingredients carry far more magimins per slot, which is how a 7-slot cauldron reaches higher tiers. This is the real "rarity" axis: magimins per slot **(memory)**. The **Slime Garden** duplicates an ingredient you feed it, and a slime of the matching colour doubles the input's magimin count. It takes 2 to 5 time slots, with steep diminishing returns ([KosGames](https://kosgames.com/potionomics-beginners-guide-33268/)).

**Aging.** Aging barrels unlock late, take six time slots, and add up to **+25%** to price in the best barrels. Brewing can go on while they age ([KosGames](https://kosgames.com/potionomics-beginners-guide-33268/)).

**Recipe discovery and levels.** Recipe families unlock as the story goes on: basics and tonics early, enhancers and cures later, gated by competition needs and NPCs **(memory)**. There is no per-recipe "level". Progress comes from tiers, which come from bigger cauldrons and richer ingredients. Early on the community found "magic numbers", exact totals such as 39, 74, 104, 114, 169, 194, 234, 314, 544 and 579 that max the stars in a tier ([GamePressure](https://www.gamepressure.com/newsroom/potionomics-recipe-for-the-best-potions/ze4b80)). Forum posters later said the "secret formulae" were removed, and the 22 Oct 2022 patch notes say "Tiering up a potion now gives you more consistent results" ([Steam thread](https://steamcommunity.com/app/1874490/discussions/0/3493130356490717216)). **The developers removed a solved-number exploit to keep the puzzle continuous.**

### 1.3 The loop around the cauldron

- **Selling = haggling.** Customers come to shelves and pedestals, and each sale runs a card minigame. The customer has an **Interest** bar (more interest means a better price), **Patience** (if it runs out you lose the sale) and a thought bubble showing their next move. They also try to raise Sylvia's **Stress**, which can lose the sale. Your deck is "limited to 20 total action points", and NPCs teach you new cards as your friendships grow ([Bonus Action](https://bonus-action.com/guides/potionomics-walkthrough-all-potion-competitions-tips-and-faq/)). Steam's feature list: "haggle with customers using cards, and befriend adventurers and shopkeepers to learn more tactics" ([Steam](https://store.steampowered.com/app/1874490/Potionomics/)). The price shown at the cauldron reflects only quality and ignores trait effects ([Steam thread](https://steamcommunity.com/app/1874490/discussions/0/3493130356490717216)).
- **Competitions as hard deadlines.** About every 10 days there is a competition with three fixed potion types at a minimum tier and star count. Competition 1: Common Health, Mana and Fire Tonic at 3 stars. Competition 2: Greater Ice Tonic, Speed and Sight Enhancer. Competition 3: Grand Poison Cure, Stamina and Thunder Tonic, plus a rule that bars selling some types in the run-up. Competition 4: Superior Silence Cure, Tolerance and Insight Enhancer. You win a round by **haggling your potion to a higher value than the rival's**, and the prizes pay toward the debt ([Bonus Action](https://bonus-action.com/guides/potionomics-walkthrough-all-potion-competitions-tips-and-faq/)). So the competition is a **set of ratio targets with a tier floor and a deadline**, which is exactly the shape of an order.
- **Staff and shop.** Saffron (carpenter) expands the shop for gold and supplies. Muktuk sells cauldrons. Quinn sells ingredients and coupons. Heroes run gathering missions. Decorations affect prices and potion quality ([KosGames](https://kosgames.com/potionomics-beginners-guide-33268/); [Steam](https://store.steampowered.com/app/1874490/Potionomics/)).
- **The debt** is the reason for everything and the run's clock ([Wikipedia](https://en.wikipedia.org/wiki/Potionomics)). I did not verify the amount or the repayment schedule.

### 1.4 Why players call it excellent, and why some call it a chore

**Excellent.**
1. **A knapsack with a ratio on it.** You want as many magimins as possible (quality) under two caps (slots and total) while holding a shape (ratio), so every ingredient choice trades potency against balance against slots. That can be worked out in your head and is never trivial, because the ingredients come in lumpy integer chunks.
2. **Visible state and a live preview.** The bar fills and the stability label updates as you add each ingredient, so the player learns by poking at it, not by reading formulas **(memory)**. One reviewer still called the details "slightly underexplained" ([Prima, 7.5](https://primagames.com/?p=74503), via search summary).
3. **The puzzle feeds an economy.** Every brew answers "what sells at what price this week" and "what does the next competition need". Haggling, the second minigame, sits between brew and money.
4. **Breakthrough moments.** Forum threads are full of "a pinch of slime pushed my potion from barely Greater to guaranteed Grand" ([Steam thread](https://steamcommunity.com/app/1874490/discussions/0/5254037276327223026)).

**A chore.**
1. **Volume.** PC Gamer called brewing "exhausting" ([Wikipedia](https://en.wikipedia.org/wiki/Potionomics)), and RPGFan called the game repetitive and overlong. On one aggregator, "grinding" draws 173 negative mentions against 834 positive mentions of gameplay **(search summary, gamebrain.co)**. The cause is re-solving the same five-ingredient Health Potion every in-game day to restock shelves, with no proper "repeat best from what I have" button. I could not verify whether a saved-recipe button exists, though I believe the original lacked a good one **(memory)**.
2. **"Solved" leaks.** Once the magic numbers or the best per-slot ingredient for a recipe are known, the puzzle becomes lookup. The team patched the secret formulae, but "fill with the densest ingredient in ratio" is still a dominant rule once a rich ingredient is cheap.
3. **Time pressure stacks on top.** The 50-day limit plus competitions make it "far stricter than it appears" ([Capsule Computers](https://www.capsulecomputers.com.au/?p=322307), via search summary), and RPS found it stressful.

**Lesson.** The first solve of a recipe with new stock is the fun part. The fifth identical restock is the chore. airaider's D-0394 rule ("play the first solve, then repeat in one click") fixes exactly the complaint Potionomics has.

### 1.5 Does the crafter matter in Potionomics?

**Barely.** Sylvia has no brewing skill stat. Quality comes entirely from **ingredients plus cauldron** (equipment) and fuel (time). Ingredient tier or level doesn't matter beyond the magimin count; testers found "only the magicule amount" counts ([Steam thread](https://steamcommunity.com/app/1874490/discussions/0/5254037276327223026)). Characters matter only on the **selling** side: friendships teach haggling cards and heroes gather. For airaider, where mercs are the crafters, this is the main thing to change. **The cauldron's two caps move onto the crafter**, and the lab building adds to them.

---

## 2. airaider ALCHEMY: a Potionomics-style ratio bench

### 2.1 Ingredient properties: four humours plus one note

- **Four axes, the classical humours:** **Sanguine (S, red, blood and vigour), Choler (C, yellow, fire and fury), Phlegm (P, blue, calm and ward), Melancholy (M, black, venom and shadow).** Four axes is one fewer than Potionomics. That gives 6 pairs and 4 triples, so 10 base "shapes" before ratios differ, which is about right for a game with five divisions. The humours suit a grim mercenary world and need no glossary.
- Each **reagent** has integer humour points (for example Bloodroot S4 M2) and **at most one note** from three opposed pairs: **Bitter/Sweet, Volatile/Settled, Foul/Clean**. Opposite notes cancel, as in Potionomics. Notes don't touch the ratio. They are what orders and buyers ask for.
- The **Kind tag** from D-0395 decides which reagents a quest drops (herb, reagent, crystal, bone), so a quest choice feeds the bench.

### 2.2 How a recipe's target is written

A recipe is a **target ratio over two or three humours**, using Potionomics' shapes: `1:1`, `2:1:1`, `3:4:3`. Examples: **Ironblood Tonic** S:P:M = 2:1:1 (wound recovery), **Wrath Draught** C:S = 1:1 (damage, then a Morale crash), **Ghostveil** M:P:C = 3:4:3 (stealth). Any humour outside the recipe counts as **contamination** in the deviation.

- **Deviation** = the largest absolute gap between each humour's actual share and its target share, over all four humours.
- **Stability bands** (deterministic, no rolled chance, following the single-shot lesson): **Perfect ≤ 2%** (+1 grade step) · **Very Stable ≤ 5%** (0) · **Stable ≤ 10%** (0) · **Unstable ≤ 20%** (−1 step) · beyond that the brew is **sludge**. Potionomics' scaling tolerance (wider at high totals) is optional, and I'd start without it.
- **Grade from potency** (total humour points) in bands per recipe tier, for example Crude < 30, Common 30–49, Fine 50–69, Superior 70+. Stability then shifts the grade. As in Potionomics, the interesting brews sit just below a band line, where a Perfect lifts them over it.
- **Doses** = reagent count ÷ 2, rounded up, so filling the vessel yields more bottles.

### 2.3 Worked text-UI example

```
ALCHEMY · week 31 · Hesk (Alchemy 3, talent: Assayer)
Vessel: 6 reagents, potency cap 80 · Perfect window 2%
Recipe: IRONBLOOD TONIC   target S:P:M = 2:1:1   (S 50% · P 25% · M 25%)
Grades: Common 30+ · Fine 50+ · Superior 70+

Stock                          humours        note       price  have
 a Bloodroot                   S4 M2          -           3g     5
 b Saltmoss                    P5             Clean       3g     3
 c Gravewort                   M6             Bitter      4g     3
 d Troll fat                   S12 P12        -          12g     1
 e Ember beetle                C10 S2         Volatile   10g     2
 f Wyrm blood (rare, quest)    S20 M10        -          40g     1

Order board: Captain Orsa — 3x Ironblood, Fine+, NOT Bitter, by week 33, 120g
```

Turn by turn (the preview updates after each add):

```
> add f d          S32 P12 M10 = 54   S59% P22% M19%  dev 9%   Stable   Fine
> add b            S32 P17 M10 = 59   S54% P29% M17%  dev 8%   Stable   Fine
> add c            S32 P17 M16 = 65   S49% P26% M25%  dev 1%   PERFECT  Fine->Superior   note: Bitter
                   (Orsa's order bans Bitter)
> undo c; add a a  S40 P17 M14 = 71   S56% P24% M20%  dev 6%   Stable   Superior         notes: none
> brew             5 reagents -> 3 doses Ironblood Tonic, Superior, Stable. Cost 61g. Hesk: 1 work slot.
```

The decision was a real trade. The Perfect brew needed Gravewort (Bitter, so not for Orsa). The clean brew reaches Superior on raw potency but keeps an off-ratio, which a **Perfect-only buyer** (a guild alchemist paying a premium) would reject. The second-best answer came from two cheap Bloodroots, not a rare reagent. A player who wanted the Perfect *and* no Bitter would need a fourth M source. That is a reason to run a quest that drops Melancholy reagents, which ties the bench back to quest choice.

### 2.4 What a master crafter does differently (the crafter matters)

- **Skill sets the vessel.** Alchemy 1: 4 reagents / cap 40. Alchemy 3: 6 / 80. Alchemy 5: 8 / 140. The lab (an alembic upgrade, like Potionomics' cauldrons) adds +1 slot or +20 cap. This moves Potionomics' equipment cap onto the merc.
- **Talents add options, not odds** (D-0394's rule):
  - **Distiller:** once per brew, halve one humour of one reagent (removes contamination).
  - **Catalyst:** one reagent's points count ×1.5 in one chosen humour.
  - **Steady Hand:** Unstable counts as Stable.
  - **Fine Palate:** widens the Perfect window to 4%.
  - **Assayer:** reveals the humours of unknown reagents from new regions. Others see "S? M?" until one is brewed.
  - **Batcher:** +1 dose per 4 reagents.
- A **novice** can reach Superior only with a dense rare reagent. A **master** reaches it with commons and spends the rares on Masterwork, so the master is both cheaper per bottle and higher at the top.

### 2.5 How stock and orders vary the problem each week

- **Dealt stock.** Each week the market deals 6–8 reagent types with limited counts and prices that drift (Potionomics' Quinn: shortages move prices, not availability). Quest drops add rares with unusual shapes, such as Wyrm blood's 2:1 S:M. A two-humour rare changes which recipes are cheap that week.
- **Orders** (the Stardew board from D-0397): about four at a time, each with **recipe + minimum grade + note rule + deadline + a reward choice**. Note rules ("not Bitter", "must be Volatile", "Perfect only") make the same recipe a different puzzle. Competitions in Potionomics are exactly this shape and are its best-liked deadlines.
- **New recipes** are learned from tomes and patrons. A new shape reopens the solve.

### 2.6 How it avoids the spreadsheet solution

1. **The game shows the math live** (preview after every add), so there is nothing to compute offline. A spreadsheet adds nothing to a 6-slot integer problem you can see.
2. **Stock is dealt and finite.** Last week's best recipe often can't be made this week, because the rare is gone or the price has doubled.
3. **Notes are categorical,** so the densest in-ratio reagent is often barred by an order.
4. **No magic numbers.** Bands are plain linear thresholds, published in the UI. Potionomics had to patch hidden totals out.
5. **Labour is the cost.** Each brew takes a crafter's work slot (the Song of Syx principle that labour is the value unit), so brewing 40 times a week isn't possible and every brew carries weight.

### 2.7 One-click repeat

`> repeat Ironblood` runs the game's own solver on **current stock**, capped at the best grade and stability already proven for that recipe. The reply looks like this:

```
Best proven: Superior/Perfect (wk 29). From today's stock: Superior/Stable, 61g, 3 doses
(Wyrm blood used; 0 left after). Brew? [y / play / n]
```

Playing by hand is only worth it when the stock is new, an order has an odd note rule, or a master's talent opens a better solve. This copies D-0394 and fixes Potionomics' main complaint (restock fatigue).

**Gold sink:** rare reagents, lab upgrades (vessel caps), tomes for new shapes, and an aging cellar (Potionomics' barrels, +price over weeks) as an optional late upgrade.

---

## 3. Each division's own "thing"

The verbs already taken: **Alchemy mixes to a ratio** (numeric shape), and **Smithing rerolls and fuses** (gambling plus inheritance on a Piece). The other three need verbs that differ from those and from each other. I looked for what each profession is *known and loved for* across games:

- **Cooking is about who eats.** Recognition and taste: hidden recipe names (BotW), favourite foods (Stardew, Spiritfarer), preferences (Dwarf Fortress), menus against demand (Dave the Diver), buffs for the next outing (Monster Hunter, FFXV).
- **Clothing is about how it looks, and to whom.** Sets, colours and identity (Diablo and MH set bonuses, FFXIV glamour and dyes, Bannerlord banners) and judged style (Nikki, FFXIV's Fashion Report).
- **Carpentry is about where it goes.** Rooms, set collections and comfort (RimWorld impressiveness, Valheim comfort, Animal Crossing's HHA, Two Point prestige, Dwarf Fortress room value).

### 3.1 COOKING

**Survey of signature acts**

- **BotW/TotK:** up to 5 ingredients in a pot ([RPG Site](https://www.rpgsite.net/feature/5363-the-legend-of-zelda-breath-of-the-wild-guide-cooking-recipes-and-bonuses-explained)). Each effect ingredient adds potency for its effect (Mighty, Tough, Chilly, Sneaky, Hasty, Hearty), and the more of it you use the stronger the effect (same source). Mixing two different effects cancels both. The dish's name comes from ingredient categories (meat + rice gives a rice bowl), so recipes are *discovered* by trying tag combinations. Critical cooks happen at about 5–10% and almost always on a Blood Moon ([GameWith](https://gamewith.net/zelda-botw/article/show/36033), via search summary). Bad mixes give Dubious Food **(memory for the canceling and dubious rules)**. Loved for: a discovery journal and a single-effect focus.
- **Dave the Diver:** you pick a nightly sushi menu from the fish you caught. Dishes level up by spending fish (a sink). Customers have favourites, and VIP or Cooksta orders ask for specific dishes **(memory)**. Loved for: menu composition against demand.
- **Stardew:** cooked buffs, plus a gift-taste table for every villager (loved, liked, hated) **(memory)**. Spiritfarer: each spirit has favourite and disliked foods, and feeding a favourite raises happiness **(memory)**. Loved for: *matching a person*.
- **Dwarf Fortress:** meals of 2, 3 or 4 ingredients (biscuits, stew, roast). Cooking applies a quality modifier per ingredient: 10 plump helmets worth 40 become a lavish meal worth 260 or more, up to 3,120 from a legendary cook. "Cooked meals count as each of their ingredients for dwarf preferences", so **more varied ingredients raise the chance an eater gets something they like** ([DF wiki, Prepared meal](https://dwarffortresswiki.org/index.php/DF2014:Prepared_meal)). That is a group-coverage mechanic.
- **RimWorld:** simple, fine and lavish meals give mood buffs that rise with ingredient count. The cook's skill and room cleanliness set the food-poisoning chance **(memory)**.
- **Valheim:** three food slots, each food a mix of health, stamina and duration. You pick a "plate" of three different foods because duplicates can't stack **(memory)**. **Monster Hunter World/Rise:** pre-hunt canteen meals, where ingredient picks or dango choices activate food skills for the next hunt **(memory)**. **FFXV:** Ignis invents recipes from ingredients the party has found, and a camp meal gives the next day's buff **(memory)**. **Banished:** a varied diet (protein, grain, vegetable) improves health **(memory)**. **Wartales:** the camp cook turns ingredients into meals that buff the company overnight, and food is an upkeep cost **(memory)**.
- **Coffee Talk:** base + primary + secondary in 3 slots. Customers describe what they want, and you deduce the named drink **(memory)**. **Cook, Serve, Delicious** and **Overcooked** are real-time dexterity and order-juggling, the contrast that can't be played as text.
- **Pairing teachers:** Slay the Spire relic synergies and Hades' boon duos teach players to look for *named pairs* that are worth more than their parts **(memory)**.

**Candidate C1: The Mess Table (feed the squad's tastes)**
- *Mechanism.* Each ingredient has a **flavour tag** (hearty, fiery, sweet, fresh, salty, smoky). A dish of 2–4 ingredients carries the union of their tags. Some mercs have **one loved and one hated flavour**, set on recruit and shown on the roster. Each week the cook sets a **menu of N dishes** for the whole squad. Each merc eats their best match, refuses a dish carrying their hate, and **a dish served two weeks running loses its bonus** (monotony). The act is a small **coverage problem over a group**: choose 2–3 dishes so the most mouths get a love and no one gets only hates. Named **pairings** (fiery + sweet = "Glazed", smoky + hearty = "Campfire") lift a dish's grade and are found by trying them (BotW names, StS pairs). Pairings are discovered once and logged.
- *Sources:* Dwarf Fortress preferences and variety, Stardew and Spiritfarer tastes, Dave the Diver menus, Banished variety, BotW names.
- *Text UI:*
  ```
  MESS · week 31 · Brann (Cooking 4: 2 dishes, 3 ingredients each) · 9 mouths
  Larder: mutton 6 [hearty] · trout 4 [fresh] · barley 8 [hearty] · chili 2 [fiery]
          honey 3 [sweet] · leek 5 [fresh] · salt pork 4 [salty]
  Tastes: Vex loves fiery, hates fresh · Oda loves sweet · Harl loves hearty
          Sen loves fresh, hates fiery · 5 others: none
  Last week: mutton stew [hearty] (served 2 wks: tired -1)
  > dish 1: trout leek barley    -> Trout barley [fresh, hearty]      Sen love, Harl love
  > dish 2: mutton chili honey   -> Glazed mutton [hearty,fiery,sweet] NEW PAIRING "Glazed" (+1 grade)
                                    Vex love, Oda love, Sen refuses (eats dish 1)
  Mess result: 4 loves, 0 hungry -> Morale +2 squad, +1 extra for the 4. Cost: 2 chili, 3 honey bought (14g).
  ```
- *Crafter:* skill sets dishes per week and ingredients per dish (who can make 3-ingredient pairings). Talents: **Palate** (reveals a merc's hidden second taste), **Signature Dish** (one named dish never goes stale), **Field Cook** (a dish packed as quest rations keeps a small buff), **Stretch** (+mouths per batch).
- *Ties:* weekly **Morale** (the main lever), recruits' tastes reshape the problem, patron **banquets** for Prestige (guests have listed tastes), tavern orders for cooked goods (stackable, graded).
- *Sink:* exotic flavours (chili, honey, saffron, wine) are bought weekly to cover loves, plus banquets.
- *Failure mode:* one universally liked dish solves it. Answer: hates, monotony and new recruits. With 20+ mercs, taste tracking gets tedious. Answer: only 3–6 mercs have strong tastes at a time, shown as one line, and **repeat** re-serves the best covering menu from current stock.

**Candidate C2: The Hidden Cookbook (tag stacking and discovery)**
- *Mechanism.* BotW-style. 2–5 ingredients; each effect ingredient adds potency to one buff (Mighty, Tough, Hasty, Warding). **Mixing two different buffs cancels**, so the decision is focus versus a cheaper mixed pot. Category combinations produce named dishes recorded in a cookbook. Unknown combos show "???" until cooked. Buffs apply to the next quest (MH canteen, FFXV camp meals).
- *Sources:* BotW/TotK, FFXV, Monster Hunter, Coffee Talk deduction, Spiritfarer.
- *Text:* `> cook boar boar mightybanana mightybanana rice` → `Mighty Meat Rice Bowl (NEW): +Might II for 1 quest, 5 servings`.
- *Crafter:* slots (3 to 5), a **critical** chance (or deterministic "+1 potency at skill 5"), and talents that reveal one "???" entry each week.
- *Ties:* quest prep (buff the squad sent out), orders for named dishes.
- *Sink:* buff ingredients, weekly.
- *Failure mode:* **discovery is finite.** Once the book is full it is a lookup table, and focus-stacking is a ratio-like "pile one stat" act close to Alchemy's. This is the weakest fit for the "own thing" brief.

**Candidate C3: The Larder (preserve, age, ration)**
- *Mechanism.* Food spoils by week. The cook decides **serve fresh** (full value now), **preserve** (salt, smoke or pickle: shelf life ×4, value −20%, adds the "salty" or "smoky" tag) or **age** (cheese, sausage or wine in a cellar slot: grade rises with weeks, like Stardew casks and Potionomics' barrels). Quests need rations by duration, and long quests need preserved food.
- *Sources:* Stardew casks (wine reaching iridium in about 56 days **(memory)**), Potionomics barrels (+25%, [KosGames](https://kosgames.com/potionomics-beginners-guide-33268/)), Valheim and Project Zomboid spoilage, Frostpunk and Banished food stores **(memory)**.
- *Text:* `Larder: venison 6 (spoils wk 33) · cellar 2/3 slots (sausage aging: Fine -> Superior at wk 35)  > smoke venison 4 → 4 smoked venison [smoky], keeps to wk 41`.
- *Crafter:* slower spoilage, more cellar slots, a "Cellarer" talent with faster aging.
- *Ties:* quest logistics (long expeditions), winter, aged goods for orders.
- *Sink:* salt, casks and cellar upgrades.
- *Failure mode:* it is **logistics, not an act**. It runs in the background and gives no per-craft decision worth playing, so it is better as a property of food than as the division's thing.

**Recommendation: C1, the Mess Table**, with C2's named pairings as its discovery seasoning and C3's spoilage as a quiet stock property. It is the only option whose verb, "feed *these people*", appears in no other division. It ties straight into squad building (who you recruit changes the menu) and into Morale, and its sink renews every week.

### 3.2 TAILORING (clothing)

**Survey of signature acts**

- **RimWorld apparel:** layers (Skin, Middle, Outer, Belt, Headgear, Eyes). Items conflict only when they share a layer and a body-part group. Quality runs from Awful to Legendary, scaling armor 0.6–1.8×, insulation 0.8–1.8× and market value 0.5–5×. Tainted clothing costs −5 to −14 mood, ratty clothing −3 and tattered −5, and ideoligion-preferred apparel gives +1 ([RimWorld wiki, Apparel](https://rimworldwiki.com/wiki/Apparel)). Ideology adds dyeing at a styling station and colour precepts **(memory)**. Loved for: layering as a fitting puzzle, and clothes as a mood need.
- **Set bonuses:** Diablo set items (2, 4 and 6 piece bonuses), Monster Hunter armor set skills, Dark Souls' look-driven "fashion souls" with no set bonus **(memory)**. Loved for: *collecting toward a threshold*.
- **Glamour and dye:** FFXIV glamour plates and dyes, and the weekly **Fashion Report**, a themed judging with slot hints that pays MGP **(memory; the Lodestone page 404'd)**. Black Desert's dye palette with dyes bought as consumables **(memory)**. Monster Hunter layered armor separates look from stats **(memory)**. Loved for: identity and a weekly themed target.
- **Judged style:** Infinity Nikki styling challenges. Each clothing piece has a score in every attribute (Cool, Elegant, Fresh, Sexy, Sweet), the stylist's faction sets the theme, harder challenges add a sub-theme, and up to three "Eurekas" add flat bonuses. It is "purely a numbers game" ([Inverse](https://inverse.com/gaming/infinity-nikki-styling-challenge-guide-cool-elegant-fresh-sexy-sweet)). In Love Nikki each stage weights several attributes, for example Simple 5, Lively 5, Cute 3, Pure 2, Warm 1 ([Newsweek guide](https://www.newsweek.com/entertainment/video-games/love-nikki-latest-event-guide-dream-dessert-sweet-invitation-tips-hints-stage-1290190), via search summary). Note: weighted-attribute scoring is **close to a ratio puzzle**, so airaider should not copy it as is.
- **Bannerlord:** a banner editor (background, sigil, colours) whose colours go onto the clan's troops and shields **(memory)**. Loved for: *company identity*.
- **Demand from trends:** Recettear's market swings by item category and Moonlighter's price reactions **(memory)**. The Sims and Animal Crossing make dressing a self-expression tool with no score **(memory)**.

**Candidate T1: The Livery (colours, emblem and sets across the squad)**
- *Mechanism.* The company designs a **livery once** (two colours plus an emblem, as in Bannerlord) and can change it at a cost. Every tailored piece chooses **cut** (Field: armor; Parade: Prestige; Shade: stealth) and **dye**: livery colours, the **season's trend colour** in a town, or the **merc's own colour** (some mercs are vain or proud). Livery pieces count toward a **squad set**: when 3, 6 or all of the mercs on a quest wear livery, the squad gets Cohesion (Morale on quest, fewer routs), as in Diablo and MH set thresholds. Trend dye adds Prestige and price in that town this season. Personal colour gives that merc Morale. **Every piece asks conform, chase fashion, or please the wearer.**
- *Sources:* Bannerlord banners, Diablo and MH set bonuses, FFXIV and BDO dyes, FFXIV Fashion Report, RimWorld Ideology colour precepts, Recettear trends.
- *Text UI:*
  ```
  TAILOR · Wren (Tailoring 3: 3 dye lots/week, 1 trim) · commission: coat for Vex
  Cloth: wool 4 [warm] · linen 3 [light] · silk 1 [fine] · wolf hide 2 [tough]
  Livery: crimson+black, crow emblem · squad set: 4/9 in livery (bonus at 6: Cohesion +1)
  Ashford trend (autumn): saffron, "fine" cloth -> +Prestige, +20% price in Ashford
  Vex: vain, loves saffron, -2 Morale in "plain"
  > cut field · cloth hide · dye livery   -> Crow Coat ★2, Armor+, set 5/9
  > cut parade · cloth silk · dye saffron -> Saffron Silk Coat ★3, Prestige+2 (Ashford), Vex Morale+2
  ```
- *Crafter:* skill sets the star, dye lots per week and trim slots. Talents: **Heraldist** (livery pieces count as 1.5 toward the set), **Couturier** (trend dye also counts as livery), **Fitter** (a piece made for one merc gains +1 quality on that merc only), **Mender** (repairs restore ratty pieces at half cost).
- *Ties:* squad building directly (who wears livery, who gets flair), quest Cohesion, Prestige with patrons and towns, Morale for vain mercs. Clothing wears out (RimWorld ratty and tattered), so it renews.
- *Sink:* **dyes are consumables** (BDO and FFXIV), trend colours change each season, re-dyeing a squad after a livery change, and wear.
- *Failure mode:* "everyone in livery, always" if the set bonus is too strong. Answer: Parade versus Field cuts and vain mercs' Morale pull the other way, and the trend changes by town and season. Also "dye choice is shallow". Answer: the decision is spread across the *squad* (which mercs carry the set count), not inside one piece.

**Candidate T2: The Brief (dress to a judged look)**
- *Mechanism.* A patron or town event posts a **brief of 2–3 style tags plus one banned tag** ("Noble + Martial, not Rustic"). A garment is **cut + cloth + dye + trim**, and each part contributes one tag. A piece scores on tags covered minus the banned tag, with no weighted sums (to stay away from Alchemy's ratio). Briefs rotate weekly like the Fashion Report. Winning briefs pay Prestige or gold.
- *Sources:* FFXIV Fashion Report, Nikki styling, Animal Crossing's Label challenges **(memory)**.
- *Text:* `Brief: Lady Ysolde's hunt — Noble + Martial, not Rustic.  > cut riding · silk [Noble] · dye black [Martial] · trim fox [Rustic!] → 2/2, banned −1 → swap trim brass [Martial] → 2/2 clean → ★ "Hunt Coat" wins 80g`.
- *Crafter:* more trim slots, a talent that reveals the hidden second judge tag, and signature tags.
- *Ties:* patron orders and Prestige. Weak on squad building, because briefs are for outsiders.
- *Sink:* rare trims and cloths.
- *Failure mode:* it feels like a minigame about strangers' clothes, cut off from the company. Also tag-covering is the same verb as the Mess Table (match tags to a target), so it **overlaps Cooking**.

**Candidate T3: The Layered Fit (coverage under layer rules)**
- *Mechanism.* RimWorld layers. The tailor decides **which layers and body groups a garment spans**. More coverage gives more protection or warmth but blocks other pieces. Each merc has a wardrobe of layer slots, and the act is fitting a set of pieces with no conflicts that meets a quest's climate and threat.
- *Sources:* [RimWorld apparel layers](https://rimworldwiki.com/wiki/Apparel), Monster Hunter layered armor, Kenshi armor slots **(memory)**.
- *Text:* `Vex: skin [linen shirt] · middle [—] · outer [hide coat: torso+arms] · head [—].  Quest: Frostmarch (cold 3).  > make middle: quilted vest [torso, warm 2] → cold covered 3/3`.
- *Crafter:* lighter pieces at higher skill (two layers in one slot).
- *Ties:* quest climate, armor.
- *Sink:* low; it's mostly a one-time fit.
- *Failure mode:* solved once per merc, and it is close to inventory management. It is better as a rule of how worn Pieces combine than as the division's act.

**Recommendation: T1, the Livery.** Its verb, *dress the company as a set and spend dye against identity, fashion and the wearer*, is distinct from Cooking's (feeding individuals' tastes), Carpentry's (furnishing places) and Alchemy's (ratio). It is the strongest squad-building tie of all, and dyes are a clean consumable sink. T2's briefs can come in as **occasional patron orders** ("a parade coat in saffron for the Duke") without becoming the core act.

### 3.3 CRAFTING (carpentry, furniture and structures)

**Survey of signature acts**

- **RimWorld room impressiveness:** from four room stats, Wealth (÷1500), Beauty (÷3), Space (÷125) and Cleanliness, each log-curved. **I = 65 × average + 35 × minimum**, so the **weakest stat weighs heavily**, with a soft cap. Bands run from awful (<20, −2 mood) to wondrously impressive (≥240, +8 mood) ([RimWorld wiki, Room stats](https://rimworldwiki.com/wiki/Room_stats)). Room beauty is the sum of tile beauty divided by a weighted size, so small rooms are penalized (same page). Furniture quality multiplies beauty (the quality table on the apparel page lists a beauty column from −0.1 for Awful to 8 for Legendary, [RimWorld wiki, Apparel](https://rimworldwiki.com/wiki/Apparel); I could not confirm it applies to furniture the same way). Loved for: *lifting the weakest axis of a room*, and a log curve that never quite ends.
- **Valheim comfort:** furniture near your bed or fire raises Comfort, which lengthens the Rested buff. **Only one piece per category counts** (one chair, one table, one banner), so variety by category is the rule **(memory)**.
- **Animal Crossing's Happy Home Academy:** points for furniture **series and sets**, themes, and in New Leaf feng shui colour placement by wall direction **(memory)**. Loved for: collecting sets and the reward of a "complete" room.
- **Two Point Hospital/Campus:** rooms have a prestige or attractiveness level from the items in them, and staff and visitors react. Item counts are capped by room size **(memory)**.
- **Dwarf Fortress:** room value from furniture material and quality. **Nobles demand rooms of a minimum value**, which is room-value-as-orders ([DF wiki](https://dwarffortresswiki.org/index.php/DF2014:Prepared_meal) shows the general quality-multiplier logic; noble room demands are **(memory)**).
- **The Sims build mode:** room "environment" score from decor. **Stardew:** furniture is cosmetic. **Planet Zoo:** habitat needs per species. **Project Zomboid:** carpentry skill unlocks sturdier structures. **Frostpunk and Banished:** buildings rather than furniture **(memory)**.
- **Part assembly:** Bannerlord smithing builds a weapon from parts (blade, guard, grip, pommel), each part changing stats, with parts unlocked by practice. Holy Potatoes! A Weapon Shop?! crafts items from a type plus materials, with smiths' stats setting the result **(memory)**.

**Candidate K1: Furnish the Room (weakest axis, pairs and sets)**
- *Mechanism.* Each base room (barracks, mess hall, infirmary, training yard, receiving hall) has a **room sheet** with four axes: **Comfort, Beauty, Order, Space** (RimWorld's four, recast). A room has a small number of **furniture slots** that grows with the building level. Its rank uses RimWorld's rule: **65% average + 35% weakest, on a log curve**, so the next piece should usually fix the weakest axis, and top ranks cost more and more. Two text-friendly links stand in for spatial layout: **pairs** (bunk + footlocker, table + benches, rack + whetstone bench: a bonus when both are in the room) and **sets** (a wood or style line like "Oak and Iron": a bonus at 3 or 4 matching pieces, as in AC series). Valheim's rule that only one piece per category counts keeps players from stacking one piece. **Each commission asks: which piece, from which wood, fills this room's gap best?**
- *Sources:* RimWorld impressiveness, Valheim comfort, Animal Crossing HHA, Two Point prestige, Dwarf Fortress room value and noble demands.
- *Text UI:*
  ```
  WORKSHOP · Tobin (Carpentry 4: ★ up to 4, 1 carving) · room: BARRACKS (lvl 2, slots 5/6)
  Sheet: Comfort 6 · Beauty 2 · Order 5 · Space 4 -> rank "Plain" (weakest: Beauty)
         next rank "Decent" at +6 Beauty-equivalent  ·  Rest: Morale +1/week
  Set: Oak & Iron 2/4 (at 4: +1 all) · pairs: bunks+footlockers ✓, rack+bench ✗
  Wood: pine 10 [cheap] · oak 6 [sturdy] · walnut 2 [fine, rare] · antler 1 [trophy]
   a) Weapon rack (oak)            Order+3, set 3/4, completes pair with bench later
   b) Carved chest (walnut)        Beauty+4, Order+1
   c) Trophy mantel (antler+oak)   Beauty+3, Prestige+1, set 3/4
  > make c  -> Trophy Mantel ★3: Beauty 2->5, rank "Decent" (+2 Morale/week), set 3/4
  ```
- *Crafter:* star and quality multiply the piece's axis values (RimWorld). **Carving** slots add a Beauty rider. Talents: **Joiner** (a piece counts in two categories), **Signature** (a named masterpiece adds Prestige when patrons visit), **Fitter** (a piece takes half a slot), **Restorer** (repairs at low cost).
- *Ties:* rooms are where the base pays the squad. The barracks rank gives weekly Morale, infirmary rank gives recovery speed, training yard rank gives XP, and receiving hall rank gives **Prestige** with visiting patrons. Patrons (DF nobles) can **order a room rank** ("the Margrave will visit in week 40 and expects an Impressive hall").
- *Sink:* refurnishing when rooms level up (new slots), rare woods, carving, **wear** (pieces lose a star over seasons in damp or busy rooms), and the log curve, so the last rank costs much more than the first.
- *Failure mode:* **rooms are static**. Once furnished, nothing asks for a new piece, so carpentry runs out of weekly demand. Answer: wear, room levels, patron room orders and *mobile pieces* (see K2). And "always fix the minimum" can become rote. Answer: pairs and sets pull toward a non-minimum choice, as option (c) does above.

**Candidate K2: Assemble by Role (frame, joint, finish)**
- *Mechanism.* A carpentry Piece (bow, shield, wagon, siege ladder, bunk, chest) is built from **three role slots**: **frame** (the wood Kind sets base stats), **joint** (pegged, dovetail or iron-bound: durability against weight) and **finish** (oil, lacquer, paint or carving: weather, Beauty, Prestige). Each role has 2–4 choices from stock, and the choices interact through **fixed named combinations** (yew frame + horn joint = "Composite": a range bonus), not sums. It is close to Bannerlord's part assembly, but the parts are picked by role, not rerolled, so it differs from Smithing.
- *Sources:* Bannerlord smithing, Holy Potatoes, Kenshi research-gated parts, Project Zomboid **(memory)**.
- *Text:* `Bow: frame [yew ✓ | ash | elm] · joint [sinew | horn ✓] · finish [oil | lacquer ✓] → Composite Lacquered Yew Bow ★3: range+2, weatherproof`.
- *Crafter:* unlocks joints and finishes, and talents add a 4th "ornament" role.
- *Ties:* merc gear (bows, shields), wagons for quest travel, and base fittings.
- *Sink:* finishes are consumables, and rare frames.
- *Failure mode:* it **overlaps Smithing's Piece logic**, and once the best combination per item is known it becomes a menu. It may serve better as the *structure* of all Pieces than as one division's act.

**Candidate K3: The Cut List (get the most from the timber)**
- *Mechanism.* Timber comes in lengths, and each piece needs a list of parts. The carpenter lays a **cut list** across the planks, and leftover offcuts are waste or become small items (pegs, arrows). This is a one-dimensional packing puzzle that works well as text: `plank 8: [4][3][1]`.
- *Sources:* real joinery, packing puzzles. Few games use it, and D-0394 already dropped 2D grid fitting.
- *Text:* `Planks: 8,8,6,5 · Bunk needs 4,4,3,3,2 · > plank1: 4+4 · plank2: 3+3+2 · waste 0 → spare planks 6,5`.
- *Crafter:* skill reduces kerf waste and talents allow glued joins (two short parts count as one long).
- *Ties:* weak, because it saves material but doesn't link to people or places.
- *Sink:* none of its own; it *saves* gold, so it pulls the wrong way for Song of Syx.
- *Failure mode:* pure optimisation that is solved fast, with no identity in play.

**Recommendation: K1, Furnish the Room.** Its verb, *fit a piece to a place*, is unique among the five, gives the base itself a reason to change, and uses the strongest proven formula in the survey (RimWorld's weakest-axis impressiveness). To fix its static-demand weakness, add wear and patron room orders, and let **K2's role-slot assembly** serve as the internal structure for carpentry's mobile Pieces (bows, shields, wagons) without making it the division's act.

---

## 4. How the five things differ (a check)

| | Alchemy | Smithing | Cooking | Tailoring | Carpentry |
|---|---|---|---|---|---|
| Verb | mix to a shape | gamble and inherit | feed people | dress a company | furnish a place |
| Target | numeric ratio | wanted mods | each merc's taste, over a group | set count, trend, wearer | a room's weakest axis |
| Puzzle type | constrained knapsack | press-your-luck | coverage | allocation across the squad | balance and collection |
| Repeats because | stock and orders change | rerolls | tastes, monotony, new recruits | wear, trend seasons | wear, room levels, patron visits |

No two use the same verb. Cooking and Tailoring both read people, but Cooking satisfies individual tastes in a shared menu, while Tailoring builds a group identity against personal flair. The two pull opposite ways.

---

## 5. Summary table

| Division | Its own thing | Source games | The decision per craft | The repeatable sink | How the crafter matters |
|---|---|---|---|---|---|
| **Alchemy** | **Ratio bench**: 4 humours, recipe = target ratio (1:1, 2:1:1, 3:4:3), stability bands, notes that cancel | Potionomics (ratio, caps, stability, traits, competitions), Potion Craft's recipe book only for the repeat idea | which reagents reach potency inside the vessel caps while holding the ratio and the order's note rule | rare reagents, lab/vessel upgrades, tomes, aging cellar | skill = vessel slots and potency cap (Potionomics' cauldron moved onto the merc). Talents: Distiller, Catalyst, Steady Hand, Fine Palate, Assayer |
| **Smithing** | PoE-style rerolls and fusion (other agents) | Path of Exile, Persona/SMT | (see R and F notes) | currency orbs, donor Pieces | (see R and F notes) |
| **Cooking** | **The Mess Table**: a weekly menu that covers the squad's loved and hated flavours, monotony decay, named pairings | Dwarf Fortress preferences and variety, Stardew and Spiritfarer tastes, Dave the Diver menus, Banished variety, BotW names | which 2–3 dishes give the most mercs a love and none only hates, without repeating last week | exotic flavours bought weekly, patron banquets | skill = dishes per week and ingredients per dish (pairings). Talents: Palate, Signature Dish, Field Cook, Stretch |
| **Tailoring** | **The Livery**: company colours and emblem, squad set thresholds, trend colours, wearer's taste | Bannerlord banners, Diablo and MH sets, FFXIV and BDO dyes, Fashion Report, RimWorld apparel quality and wear | each piece's cut and dye: livery (set Cohesion), trend (Prestige and price) or personal (Morale) | consumable dyes, seasonal trend re-dyes, livery changes, wear | skill = star, dye lots, trim slots. Talents: Heraldist, Couturier, Fitter, Mender |
| **Crafting (carpentry)** | **Furnish the Room**: room sheet (Comfort, Beauty, Order, Space), rank = 65% average + 35% weakest on a log curve, pairs and sets | RimWorld impressiveness, Valheim comfort, Animal Crossing HHA, Two Point prestige, DF room value and noble demands | which piece from which wood fills the room's gap, against completing a pair or set | room-level refurnishing, rare woods and carving, wear, the log curve at top ranks | quality multiplies axis values. Carving slots. Talents: Joiner, Signature, Fitter, Restorer. Mobile Pieces use role-slot assembly |
