# J. Turn-based, puzzle, deduction, card and tabletop crafting acts

Agent J, E-0088, 2026-11-06. The question: which crafting acts are a decision or a puzzle rather than execution, and which ones could make one airaider craft a satisfying 30 to 90 second turn-based choice in a text UI.

**Sourcing.** URLs are inline where I fetched or searched a page. **(mem)** marks a fact from memory that I did not confirm against a fetched page in this session. Fandom wikis refused fetches (402/403), so several video-game details are search summaries or memory, and are marked that way.

---

## 1. Short answer

Most turn-based and tabletop games settle crafting by **recipe + cost + a roll or a fixed outcome**. The player decides only whether to craft, which recipe, and when. That covers D&D 5e, Pathfinder 2e, Battle Brothers, RimWorld, Dwarf Fortress, Mount & Blade, Songs of Syx, Dragon's Dogma and most of Cataclysm. The designer's suspicion ("put random materials and go boom") is right for the majority.

A smaller group makes **each craft a real decision**, and it includes some of the most loved systems in their genres. They use eight recurring mechanisms:

| Mechanism | Where it comes from | What the player decides |
|---|---|---|
| **Slot-and-merge inheritance under a cap** | SMT/Persona fusion, Atelier traits, Mystic Vale sleeves, Inscryption sigil altar, Caves of Qud mods, Pillars enchant points | which traits from several inputs survive into the limited slots of one output |
| **Ratio or vector against a target** | Potionomics magimins, Potion Craft map, Roll Player backstory | which dealt ingredients, and how many, land in a target zone without overflowing a capacity |
| **Budget of effort points across steps** | Dragon Quest XI Fun-Size Forge (focus), Blades long-term clocks, PF2e extra days | how to spend a fixed pool across several properties, with overshoot risk |
| **Declared intent with factors** | Burning Wheel / Mouse Guard / Torchbearer factors, Blades quality and coin | how ambitious to be: each extra feature raises the difficulty you roll against |
| **Push-your-luck reveal** | Mystic Vale decay, Potion Explosion chains, Blades coin after the roll | when to stop revealing more |
| **Draft of 2 or 3 offered options** | Hades Daedalus Hammer, Slay the Spire, Monster Train merchants | which of a few dealt upgrades fits your plan |
| **Deduction from partial reveals** | Alchemists, Frosthaven brewing chart, Little Alchemy, DQ alchemy pot, Cultist Simulator | which experiment tells you the most, and how much you dare promise |
| **Spatial fit** | Atelier Sophie grid, Backpack Hero, Kingdom Death gear-grid affinities, Opus Magnum | where pieces go so adjacencies line up |

For airaider the strongest candidates, ranked for a player who crafts several items a week for 240 weeks (section 5):

1. inheritance under a capacity cap (Smithing, Tailoring)
2. a recipe pot that balances a ratio (Cooking, Alchemy brewing)
3. an order sheet with factors (intent, odds, commit), the shared wrapper for every bench
4. a three-step technique draft from the crafter's own deck
5. a temper push with a visible bag (the bounded gamble D-0393 already has)
6. reagent deduction as a long-running Alchemy layer, not a per-craft act

Spatial fit is left out: it plays poorly as text.

---

## 2. Survey: what the player decides in each craft

The per-craft verdicts are collected in the table in 2.6.

### 2.1 Board games and tabletop

**Alchemists (CGE, 2014).** There are 8 ingredients, and each is secretly one of 8 alchemicals. Every alchemical has red, green and blue aspects, each with a sign (+/−) and a size (large/small). Mixing two gives the potion of the colour where the two share a sign but differ in size, and an alchemical mixed with its opposite gives a neutral potion. Each mix reveals one colour and sign to you. Other players see the result but not the ingredients. You cross off possibilities on a private grid ([BGA game help](https://en.doc.boardgamearena.com/Gamehelpalchemists); [rulebook](https://world-of-board-games.com.sg/docs/Alchemists.pdf)). Two craft decisions:

- **Which pair to test.** It is an information-value choice: some pairs split the possibilities far better than others ([BGA tips](https://en.doc.boardgamearena.com/Tips_alchemists)).
- **What to promise a buyer.** 4 coins for the exact potion, 3 for the right sign, 2 for the right sign or neutral, 1 for anything. Missing the promise costs reputation.

That **guarantee ladder** is the most transferable idea in this survey: a craft becomes a bet on your own knowledge. The weakness: the mapping is solved once per game, and then the deduction is over.

**Potion Explosion (2015) (mem).** You take one marble from a five-rail dispenser. If marbles of the same colour then collide they "explode" and you take those too, filling ingredient slots on your potion tiles. Everything is visible and the fun is reading chains. It shows that taking a dealt input whose side effect gives you more is fun without hidden information. But it is spatial, and awkward as text.

**Gloomhaven enhancements, Frosthaven brewing (mem; 2 to 3 herbs from a [guide](https://www.treyexgaming.com/?p=18698)).** In Gloomhaven you pay gold for permanent stickers in marked slots on ability cards. The price rises with card level, the number of targets and the enhancements already present (mem). The decision is which slot on which card: a plan for your future deck. In Frosthaven you spend 2 or 3 herbs and look the combination up on a chart, and a new combination unlocks a sealed potion card as a known recipe (mem). Experiment once, then it is a recipe. A wiki solves both.

**Roll Player (Thunderworks, 2016).** You draft dice into six attribute rows of three spots, filled left to right. A Backstory card asks for particular dice in particular places, class colours score, and market cards let you change dice later ([Dized rules](https://rules.dized.com/roll-player/rule/sequence-of-play/dice-phase); [review](https://zatu.com/en-us/roll-player-board-game-review); scoring details mem). The idea to keep: **a dealt target pattern makes each build different.** Our equivalent is the order on the request board.

**Mystic Vale (AEG, 2016).** Twenty cards in sleeves with 3 slots each. You slide transparent advancements into free slots, and some advancements reward combining in one sleeve. Each turn you reveal cards until three decay symbols show, then decide whether to push one more. A fourth decay spoils the turn ([Opinionated Gamers](https://opinionatedgamers.com/2016/09/20/dale-yu-review-of-mystic-vale/); [Meeple Mountain](https://www.meeplemountain.com/reviews/mystic-vale/)). It has two mechanisms: **slot-limited permanent crafting**, where filled slots never come back, and **push-your-luck**.

**Kingdom Death: Monster (mem; partial [search](https://boardgamematcher.com/game/kingdom-death-monster-–-syncretic-vestments)).** Gear comes from a fixed recipe list. The cleverness comes after crafting: each survivor has a 3×3 gear grid, and coloured half-affinities on card edges complete when adjacent, switching on bonuses ("requires 3 red affinity"). This moves the puzzle from the craft to the loadout.

**Pandemic Legacy and worker placement (mem).** Pandemic Legacy puts permanent stickers into scarce slots, one decision per session. In Lords of Waterdeep, Everdell or Caverna, crafting is resource conversion on a contested action space, and the craft itself has no decision.

**D&D 5e (Xanathar's).** A magic item needs a formula, an exotic ingredient from a monster whose challenge rating matches the rarity, and fixed time and gold: common about 1 workweek and 50 gp, legendary about 50 workweeks and 100,000 gp (numbers mem). There is a 10% complication chance per 5 workweeks ([summary](https://www.thievesguild.cc/core/downtime/craftamagicitem)). No in-craft decision: it is a sink with a quest hook.

**Pathfinder 2e Craft.** The item's level must be at or below yours, master proficiency covers item level 9 and up, legendary 17 and up. You need materials worth half the price and 2 days of setup (1 with the formula), then one check against a level DC. A critical failure ruins 10% of the materials, a failure salvages them, and the degree of success sets how fast extra days lower the remaining cost ([Archives of Nethys](https://2e.aonprd.com/Actions.aspx?ID=2385)). Proficiency **gates which items exist** for you, but nothing is decided inside the craft beyond "pay now or spend more days".

**Blades in the Dark.** A long-term project is a clock, usually of 8 segments (several clocks for big projects). Each downtime roll marks 1 segment on 1-3, 2 on 4/5, 3 on a 6 and 5 on a critical. **After the roll you may spend coin to raise the result one level per coin** ([Roll20 compendium](https://roll20.net/compendium/BITD/Rules:Downtime%20activities); [FAQ](https://community.bladesinthedark.com/t/bitd-rules-faq-clarification-reference-doc/1611)). Craft quality defaults to the crew's Tier, and inventions may carry a drawback (mem). Paying coin after you see the roll is a clean text decision and a gold sink with a reason.

**Burning Wheel / Mouse Guard / Torchbearer factors.** The player states an intent, and the obstacle (Ob) is the sum of the applicable factors. Each feature added to the intent raises Ob, and a superior weapon is about +2 Ob ([BW forum](https://forums.burningwheel.com/t/making-superior-quality-weapons/14094)). Factor lists that do not apply are skipped, which lowers Ob ([Mouse Guard forum](https://forums.burningwheel.com/t/i-love-skill-factors/6948)). You roll dice equal to your skill, and helpers add +1D. Ambition is declared up front, not bought afterwards. Players praise it as fast and legible: **the factor list is the menu, and a better crafter can afford a bigger intent.**

### 2.2 Puzzle games

**Opus Magnum / Infinifactory / SpaceChem (Zachtronics).** You build a machine that turns reagents into a product. Any working solution advances, and solutions are then scored on **cost, cycles and area** against global histograms ([Wikipedia](https://en.wikipedia.org/wiki/Opus_Magnum)). Players accept that no single machine is cheapest, smallest and fastest at once ([Steam](https://steamcommunity.com/app/558990/discussions/0/3109142236146697165); [backloggd](https://www.backloggd.com/u/SGS_Man/review/112337)). At 10 to 120 minutes a puzzle it is far too long for us. Two lessons transfer: **any valid answer passes, and optimising is optional**; and **show where a result sits** ("your Smith's best Guard on a spear was 4").

**Little Alchemy 2 / Doodle God.** You start with 4 elements and combine any two. A valid pair makes something new (about 720 items in Little Alchemy 2), an invalid pair just shakes ([Pratt design critique](https://ixd.prattsi.org/2024/02/design-critique-little-alchemy-2-ios-app/); [official hints](https://hints.littlealchemy2.com/)). It is semantic guessing ("fire plus water?") and fully wiki-solvable, so the fun ends with discovery. For our AI-named dishes: guessing "what would this make?" is fun **only while outcomes follow intuitive rules**, which is what D-0393's tag-rule families give.

**Backpack Hero.** Shaped items fit a grid that grows over a run, and adjacency and diagonals buff ([Indie Ranger](https://indieranger.com/review-backpack-hero); [wiki](https://backpackhero.wiki.gg/)). Every pickup is a fresh puzzle. It is very poor as text.

**Atelier.** Atelier Sophie places ingredient shapes Tetris-style on a 4×4 grid (up to 6×6). Overlaps overwrite, colour and fill give bonuses, and the cauldron type changes the rules ([Siliconera](https://siliconera.com/atelier-sophie-has-a-new-puzzle-like-synthesis-system); [LadiesGamers](https://ladiesgamers.com/atelier-sophie-guide-to-synthesis/)). Across the series (mem) an output keeps up to 3 **traits chosen from its inputs**, and traits fuse into stronger ones. Players chain intermediates to carry a trait into the final item, and that inheritance chain is what fans praise most (mem).

**Potion Craft.** Each ingredient is a vector that moves a bottle across a map. Grinding changes the distance, water pulls back toward the start, salts give special moves, and effects sit at map locations ([GOG reviews](https://www.gog.com/en/game/potion_craft_alchemist_simulator?page=3); [Steam](https://store.steampowered.com/app/1210320)). It is a path-to-target puzzle: real-time on screen, but each ingredient is a discrete step.

**Potionomics (2022).** Ingredients carry amounts of five magimins (A to E). A recipe needs a ratio (Health = equal A and B). The accuracy gives Unstable, Stable, Very Stable or Perfect (about 1% error), which removes or adds star tiers. Total magimins set quality, up to the cauldron's **maximum magimins**. The cauldron's **maximum ingredient count** sets how many potions you get (every 2 ingredients add one). Ingredients also carry ± sensory traits worth ±5% of the price, and opposite traits cancel. Customer requests ask for traits ([KosGames](https://kosgames.com/potionomics-beginners-guide-33268/); [GamePretty](https://gamepretty.com/potionomics-how-to-make-super-potions/)). It is the closest existing match for our Cooking and Alchemy: a light knapsack over your current stock, with the caps raised by better cauldrons.

### 2.3 Deckbuilders and roguelites

**Slay the Spire (mem).** A rest site offers heal or smith (upgrade one card you pick). Upgrades are fixed per card, so the decision is **which card, and whether to give up healing for it**. Card rewards are a draft of 3 with a skip. It is never solved, because the deck differs each run.

**Hades.** The Daedalus Hammer offers weapon modifications, usually at most 2 hammers a run (mem: 3 options per offer). The Anvil of Fates swaps one for two random ones, and Aspects are the permanent layer, levelled with Titan Blood ([RPG Site](https://www.rpgsite.net/feature/10254-hades-infernal-arms-weapon-aspects-guideevery-weapon-aspect-and-upgrade-unlock); [Steam](https://steamcommunity.com/app/1145350/discussions/0/4416424435092085134/?l=turkish)). **A draft of 3 dealt upgrades against your current build** is quick and stays fresh because the offers are dealt.

**Vampire Survivors.** A max-level weapon plus its max-level passive evolves at the next chest ([Pocket Gamer](https://www.pocketgamer.com/vampire-survivors/weapon-evolution-combos)). There is no act, only recipe knowledge, and it is wiki-solved. It works because the recipe **steers your next 10 minutes of choices**, not because the evolution itself is a decision.

**Monster Train.** The Merchants of Steel and Magic sell upgrade stones, and a card has 2 upgrade slots by default; some stones add capacity ([Bluestacks](https://www.bluestacks.com/blog/game-guides/monster-train/mstn-beginners-guide-en.html); [Steam](https://steamcommunity.com/app/1102190/discussions/0/3062995463254658444)). Scarce slots force "which card deserves this".

**Inscryption.** At the sigil altar one card dies and its sigil moves to another, and Goobert copies a card with one random change ([PC Invasion](https://www.pcinvasion.com/inscryption-beginners-guide-card-upgrades-vendors/3)). **A donor dies so a trait can move**: inheritance in its purest form.

**Dicey Dungeons and Balatro (mem).** Dicey Dungeons upgrades equipment at a workshop, but its fun is the combat dice. Balatro has no crafting: tarots add enhancements, editions and seals to playing cards. In both the decision is **which card to modify**, given the plan.

**Shin Megami Tensei / Persona fusion.** Two demons fuse: their races set the child's race and their levels set its level. In SMT IV, V and Persona 5 the player **chooses which parent skills the child inherits**. Older games rolled them randomly, and players rerolled by backing out of the menu ([Megatenwiki](https://megatenwiki.com/wiki/Inheritance); [Game8](https://game8.co/games/Shin-Megami-Tensei-V/archives/350025)). Persona limits which skill elements can pass by the child's inheritance type, and the slot count grows with the parents' skills (mem). The fusion table is public and calculators exist ([example](https://everycalculators.com/smtv-fusion-calculator.html)), but **chains are not solved**: you plan backwards from the demon and skills you want, through the stock you happen to own. It is the longest-lived decision-only craft loop in turn-based RPGs. **Dragon's Dogma** enhancement (mem) is the opposite: pay materials, stars go up.

### 2.4 Turn-based RPGs and text roguelikes

**Caves of Qud tinkering.** Bits come from disassembly. Schematics come from data disks, Reverse Engineer (25% per disassembly, 15% per mod) and Tinker I/II/III, each needing more Intelligence ([Qud wiki](https://wiki.cavesofqud.com/wiki/Tinkering)). Items hold at most 3 mods in almost all cases. A mod costs its highest bit plus the item's tier, plus 1 for each mod already on the item, and higher-tier items hold more but cost more ([wiki, search summary](https://wiki.cavesofqud.com/wiki/Tinker_I); [devlog](https://freeholdgames.itch.io/cavesofqud/devlog/526938/feature-friday-may-5-2023)). Decisions: **which 3 mods on which item**, paid in scarce bits, and disassemble versus keep. The tinker tier changes which items and mods exist for you. It is the text-roguelike precedent for "the crafter's skill sets the menu".

**Cataclysm: DDA (mem).** Recipes list component alternatives ("2 rags or 1 leather patch"), tool qualities, a skill and proficiencies that cut time and failure. The only real decision is **which alternative to burn**, given scarcity.

**Battle Brothers.** The taxidermist turns trophies plus gold into fixed items. You learn a recipe the first time you bring its ingredients ([dev blog #103](https://battlebrothersgame.com/dev-blog-103-crafting); [Steam](https://steamcommunity.com/app/365360/discussions/0/4098792306737153575)). No in-craft decision: Battle Brothers' depth lives in loadouts and brothers.

**Wildermyth.** Villagers gather five resource kinds that you spend between chapters on crafting and upgrades. Enchantments arrive through story events ([wiki](https://wildermyth.com/wiki/Resource); [Gfinity](https://www.gfinityesports.com/pc-gaming/wildermyth-how-to-craft-upgrade-weapons-armour-equipment/)). The memorable items come from **events tied to one hero** (mem), a story hook rather than a craft act.

**Darkest Dungeon, Sunless Sea (mem).** Neither has a crafting act. A beloved squad game can skip crafting entirely.

**Cultist Simulator / Book of Hours.** Verbs have slots, and a card in the first slot opens more. Recipes check numbered **aspects** on cards, including aspects that must be absent ([Weather Factory](https://weatherfactory.biz/nerdpost-content-frameworks-in-cultist-simulator-and-book-of-hours/)). Aspects were added for "more inventiveness" than fixed pairs. They are the precedent for tag-rule recipes. The usual complaint about vague hints plus slow timers (mem) is a warning.

**Pillars of Eternity.** An item has 12 enchantment points (14 with White March II). Each enchantment costs points, one per category and one quality tier at a time, and enchantments cannot be removed ([GOG forum](https://gog.com/forum/pillars_of_eternity_series/enchanting_question); [Steam](https://steamcommunity.com/app/291650/discussions/0/2936867947886181553)). It is a points knapsack on one item, with no skill check (mem): who enchants does not matter. That is the classic complaint, and the reason for our "crafter sets the ceiling".

**Divinity: Original Sin 2 (mem).** Combine any two items, and recipes are learned by trying or from books. It is Little Alchemy inside an RPG: discovery once, then menu crafting.

**Dragon Quest.** DQVIII's alchemy pot takes 2 or 3 items and recipes come from books and hints (mem). **DQXI's Fun-Size Forge is turn-based** despite its look. Each section of an item has a gauge with a highlighted zone, and its centre is the +3 target. Every strike or technique spends **focus**, and running out ends the forging. Techniques raise or lower the temperature (harder or softer hits), double or halve a strike, or hit several sections; a half-power Lightening Bash avoids overshooting. The result is base, +1, +2 or +3, and Perfectionist's Pearls let you reforge items at +2 or lower ([RPG Site](https://www.rpgsite.net/feature/7692-dragon-quest-xi-s-fun-size-forge-guide-getting-a-grasp-on-forging-great-gear); [dragon-quest.org](https://dragon-quest.org/wiki/Fun-Size_Forge)). Character levels bring more focus and new techniques, so **the crafter's growth changes the options**. Strikes have some randomness (mem). It is the clearest "minigame that is really a budget puzzle", and it can be played as text.

### 2.5 Management sims

**RimWorld.** A bill is a standing order ("make until 10"), and a colonist with the skill executes it. Quality is rolled when the work finishes: the average reaches normal at skill 6, and at skill 20 the odds are about 51% good and 9.5% excellent. Inspired Creativity adds 2 quality levels and, with the Ideology production specialist (+1), is the only route to legendary ([RimWorld wiki](https://rimworldwiki.com/wiki/Quality)). There is no per-craft decision. **Who crafts** and **when to spend an inspiration** are the only choices, and players love them anyway. **Dwarf Fortress (mem)** adds strange moods: a dwarf seizes a workshop, demands specific materials, and makes an artifact if supplied, or goes mad. That is D-0393's "rare inspiration". **Mount & Blade** workshops are passive income and **Songs of Syx** industries are labour allocation (mem). Neither has an act.

### 2.6 Per-craft verdicts

n = rough number of meaningful options per craft. Solved by a sheet = a spreadsheet or wiki answers it once. Skill sets options = the maker's skill changes what exists, not only the odds.

| Game | Choice per craft | n | Time | Deduction | Solved by a sheet | Skill sets options | Rewards |
|---|---|---|---|---|---|---|---|
| Alchemists | test pair; promise level | ~28 × 4 | 1–3 min | **yes** | no (shuffled) | no | plan |
| Potion Explosion | which marble | ~25 | 30 s | no | no | no | eye |
| Gloomhaven / Frosthaven | sticker slot; herb set | dozens | 1 min | mild | yes | building gates | plan |
| Roll Player | die and spot | 3–5 × 18 | 20 s | no | no | no | plan |
| Mystic Vale | advancement × card; push | ~6 × 20 | 30–60 s | no | no | no | both |
| D&D 5e / PF2e | recipe; days vs gold | 1–2 | — | no | yes | **rank gates** | — |
| Blades | coin after roll | 1–3 | 10 s | no | no | dice pool | plan |
| Burning Wheel family | intent size | 2–5 | 20 s | no | no | **dice pool** | plan |
| Opus Magnum | whole machine | ∞ | 10–120 min | no | no | no | plan |
| Little Alchemy | a pair | ~hundreds | 5 s | semantic | **yes** | no | — |
| Atelier | grid / traits | many | 1–3 min | no | partly | cauldron | both |
| Potionomics | multiset of stock | 10–30 | 30–90 s | no | per stock | **cauldron caps** | plan |
| StS / Hades | 1 of 3 | 3 | 5–15 s | no | no | no | plan |
| Monster Train / Inscryption | target of an upgrade | 5–20 | 10 s | no | no | no | plan |
| SMT / Persona | parents; inherited skills | ~10 × 4–8 | 1–2 min | no | table yes, chains no | level caps | plan |
| Caves of Qud | mod × item; scrap vs keep | ~10 | 30 s | no | partly | **tinker tier** | plan |
| Pillars | enchant points | ~10 | 30 s | no | yes | no | — |
| DQXI forge | strikes against focus | 4–8 per step | 1–2 min | no | no | **focus, techniques** | eye |
| RimWorld / DF | who crafts | 2–5 | 5 s | no | yes | quality odds | — |

**What the majority does:** in management and squad games, crafting is a production decision (what, who, when), not a craft act. The loved exceptions (SMT fusion, Atelier inheritance, Qud tinkering, Potionomics, the DQXI forge, Alchemists) give **dealt inputs with visible properties and a cap that forces a trade-off**, and most let the maker change the cap or the menu.

---

## 3. What makes one craft a good 30 to 90 second text decision

1. **Dealt inputs, visible properties.** The puzzle differs every time because the stock differs (SMT parents, Potionomics stock, Hades offers). Fixed recipes with fixed inputs are solved by a wiki in a week.
2. **A cap that forces trade-offs.** 3 slots (Qud, Mystic Vale, Atelier), 12 points (Pillars), ingredient and magimin limits (Potionomics), focus (DQXI). Without a cap the answer is "take everything".
3. **A target from outside.** A backstory card, an adventurer's request, a customer's trait demand, the current build. For us: a named merc's needs, or an order on the split request board.
4. **The maker changes the menu.** Tinker tiers, PF2e ranks, DQXI focus and techniques, cauldron upgrades. Pillars, Battle Brothers and DOS2 ignore the maker and feel flat.
5. **Preview, commit, then at most one bounded gamble.** Burning Wheel declares intent before the roll, Blades buys up after it, Alchemists bets a guarantee. Each makes the gamble a sized choice.
6. **A fast path.** Fusion search, RimWorld bills, a known good mix. After the hundredth craft the player must be able to skip the act and get a sensible result.

Two things never last as text: **reflex execution** (timing bars, stirring) and **open-ended spatial building** (Opus Magnum, grids).

---

## 4. Candidate craft acts for airaider

All six follow D-0393: the engine owns the numbers, failure never destroys (it falls back to the base), results are the same on reload, and the AI only names the result in the end-of-week batch. Vocabulary: loot has stars, a level and 1 to 4 skill mods; ingredients have tags and numbers. Examples are illustrative, not balanced.

### Candidate 1. Inheritance under a capacity cap ("the fusion bench")

**Source.** SMT/Persona chosen inheritance, Atelier traits, Pillars point budget, Qud's "each extra mod costs more", Inscryption's donor that dies. It makes D-0393's Smithing verb a concrete decision.

```
SMITHY — Brana (Smithing ★★★, trait: Meticulous)  Capacity 9  Merge 1
For: Oskar (Spear, Tank) — order "Polearm, Guard 2+, ★3+" pays 340g

BASE  [1] Ash spear ★3 L12
DONORS (up to 2, consumed):
  [2] Rusted glaive ★2 L10   Guard 1 · Reach 2
  [3] Wolf-tooth pike ★3 L11 Guard 2 · Bleed 1 · Haste 1
  [4] Bandit buckler ★2 L9   Guard 1 · Thorns 1
> 3 2
MOD POOL                                  cost
  a Guard 2 + Guard 1 (merge → Guard 3)    4
  b Reach 2                                3
  c Bleed 1                                2
  d Haste 1                                2
Pick mods (each mod after the first costs +1):
> a b
RESULT  Ash spear ★3 L12  Guard 3 · Reach 2   capacity 8/9
  Order met · fee 40g · Brana busy this week
  [c]onfirm  [b]ack  [t]emper (Candidate 5)
```

**Steps and time.** Three choices (donors, mods, confirm), 30 to 60 seconds.

**Who crafts.** Skill sets the capacity, and talent stars set the **merge count** (how many same-skill pairs fuse to a higher level). Traits discount costs ("Meticulous: first mod −1"). At high skill one mod may shift within its family (Guard → Ward). A poor smith cannot reach Guard 3 + Reach 2 at all, the Qud/PF2e principle.

**Not a spreadsheet.** The inputs are dealt loot, the target is a named merc or order, and the capacity differs by crafter. The real question, "do I burn the pike Oskar could wear today?", depends on the roster.

**Master one-click.** `[a]uto for Oskar` fills the best fit for the merc's role and the open order as a preview. A master smith also gets `[r]epeat plan`.

**Failure mode.** With too little conflict it becomes "take the biggest numbers" (Pillars). The capacity must bind about half the time, and mods need roles (Guard is wasted on an archer). Donor loot competes with equipping and selling it, which only works if prices don't make burning always wrong.

### Candidate 2. A recipe pot that balances a ratio ("the pot")

**Source.** Potionomics' ratio, caps and side traits, Potion Craft's vectors, Cultist Simulator's aspects, D-0393's tag-rule families. For Cooking and Alchemy brewing.

```
KITCHEN — Ilse (Cooking ★★, trait: Frugal)  Pot: 6 items, 30 points
Family STEW: Liquid ≥ 1 · Solid ≥ 2 · Hearty:Fresh = 2:1
Order: "Feast for 8, Morale +, no Bitter"  pays 120g

STOCK            Hearty Fresh Rich  side
 1 Barrow mutton    4    0    2    —
 2 River leeks      0    3    0    Bitter
 3 Broth (liquid)   1    1    1    —
 4 Turnips ×3       2    1    0    —
 5 Honey            0    0    3    Sweet
> 3 1 4 4
NOW  Hearty 9 · Fresh 3 · Rich 3   ratio 3:1  (target 2:1)  STABLE
     points 15/30 · 4 items → 3 portions   hint: more Fresh
> 2
NOW  Hearty 9 · Fresh 6 · Rich 3   ratio 1.5:1  STABLE · Bitter breaks order
> undo ; 4
NOW  Hearty 11 · Fresh 4 · Rich 3  ratio 2.75:1 STABLE · 5 items
     → Stew ★2, 4 portions, Morale +2   [c]onfirm
```

**Steps and time.** Four to six adds with undo, 40 to 90 seconds.

**Who crafts.** Skill sets the pot size and points. Talent sets the **tolerance band** for Perfect. **Visibility**: a novice sees "Hearty: high", a skilled cook sees exact numbers. Traits bend rules ("Frugal: one ingredient doesn't count toward size").

**Not a spreadsheet.** The stock is dealt weekly, families are rules over tags, and orders add side constraints. Each instance is solvable, which is why auto exists, but the real choice is which stock to spend this week given other orders and the next trader visit.

**Master one-click.** `[a]uto best for order`; `[k]nown` reuses a journal dish with the closest stock.

**Failure mode.** Arithmetic homework. Keep single digits, 3 axes plus side tags, a live hint, and auto. Second risk: Cooking and Alchemy merging (D-0393 warns of this). Cooking uses open numbers; Alchemy uses the same pot with **hidden** numbers learned through Candidate 6.

### Candidate 3. The order sheet: intent, factors, odds, commit

**Source.** Burning Wheel factors, Blades' coin after the roll, Alchemists' guarantee ladder, PF2e rank gates. It is the commit step for every bench, and the whole act for low-attention benches (carpentry, simple tailoring).

```
WORKSHOP — Tobin (Crafting ★★)  dice 5
Make: Field bunk (base fixture)   base difficulty 1
Add features:
  [1] Sturdy (+1 Rest)            +1
  [2] Carved (+Prestige)           +1
  [3] Superior (quality tier +1)   +2
> 1 3
Difficulty 4 vs 5 dice → 62% · on a miss: plain bunk, materials kept
Promise to order "2 sturdy bunks ★3+" (160g; miss = −Rep)?  [y/n]
> y
ROLL … 3 successes, 1 short.  Pay 15g for +1 success?  [y/n]
> y   → Sturdy superior bunk ★3. Order paid.
```

**Steps and time.** Two to four choices, 15 to 30 seconds.

**Who crafts.** Skill sets the dice. Talent stars **unlock feature lines** (★★★ Tailoring offers "Hidden pocket"). Traits remove a factor ("Patient: Superior +1, not +2") or grant a reroll. A helper adds a die at the cost of their week.

**Not a spreadsheet.** The choice is risk appetite against orders, gold and reputation. The odds are shown, so it is a real bet, not hidden arithmetic.

**Master one-click.** `[s]afe` takes the most features that stay at 90% or better; `[r]epeat`.

**Failure mode.** Alone it is a dial and a roll, and rote by week 50. It is best as the commit step of 1, 2 and 4. It needs promise stakes (orders) or players always press safe.

### Candidate 4. Three-step technique draft from the crafter's deck

**Source.** The Hades hammer and Slay the Spire 3-card draft, Atelier's steps and DQXI's techniques, recast as cards. **The crafter's skill and traits build a technique deck.** A craft has three steps (Shape → Temper → Finish for Smithing, Prep → Cook → Plate for Cooking), and at each step 3 cards are dealt and you play one.

```
Brana forges: Ash spear ★3 (Guard 3 · Reach 2)
STEP 1/3 SHAPE
  [1] Long draw   Reach +1, 20% risk of −1 quality tier
  [2] Fold        +1 quality tier, uses 1 extra iron
  [3] Fuller      Weight −1
> 2
STEP 2/3 TEMPER  (wolf-tooth adds "Bloodied" cards)
  [1] Blood quench  add Bleed 1 (uses the last capacity point, 9/9)
  [2] Oil quench    lock Guard against Finish risks
  [3] Hard temper   Guard +1, 30% crack → back to Guard 3
> 1
STEP 3/3 FINISH
  [1] Engrave (Showman)  Prestige +1, order +20g
  [2] Polish             sale value +10%
  [3] Re-deal (1 left)
> 1   → preview → [c]onfirm
```

**Steps and time.** Three picks, 30 to 50 seconds.

**Who crafts.** **The deck is the crafter.** Skill adds better cards, talent stars add re-deals, traits add signature cards (Showman → Engrave), and material tags add cards. Two smiths on the same spear make visibly different pieces. This gives the strongest "who crafts matters" and a reason to recruit.

**Not a spreadsheet.** The offers are dealt, and decks differ per crafter and material.

**Master one-click.** `[a]uto` plays the best card for the merc's role, with a preview. A master always draws one signature card.

**Failure mode.** A bad deal feels arbitrary ("no Fold this time"), so it needs re-deals and decks with few duplicates. Authoring is real work (15 to 30 cards a division), and weak cards make it a fake choice. It overlaps Candidate 1. Combined, inheritance decides which mods and the draft decides how the piece is finished.

### Candidate 5. Temper push with a visible bag (the bounded gamble)

**Source.** Mystic Vale's push or stop, Potion Explosion's "take more", Blades' coin push, DQXI's reforge, D-0393's "one chosen bounded gamble that falls back". A bag of tokens is built from the inputs. Each push draws one: sparks improve the item, and the third flaw ends the push with the item **back at its pre-push state**.

```
TEMPER (optional) — bag from inputs: 6 spark · 3 flaw · 1 star
  (★3 inputs add sparks; the rusted glaive added 2 flaws)
  Meticulous: may return one drawn flaw to the bag, once
Now: Ash spear ★3  Guard 3 · Reach 2
> push   spark → Guard 4 (pending)     flaws 0/3
> push   flaw                          flaws 1/3
> push   star  → ★4 (pending)          flaws 1/3
  Bag: 5 spark · 2 flaw   (bust needs both flaws)
> stop   → Ash spear ★4  Guard 4 · Reach 2
```

**Steps and time.** Zero to six pushes, 10 to 30 seconds.

**Who crafts.** Skill sets the flaw limit (2 to 4). A skilled crafter can **peek** at the next token, and traits return or convert a flaw. Clean, high-star inputs make a better bag, so the gamble ties back to what you put in.

**Not a spreadsheet.** The odds are visible and the choice is risk appetite under varying stakes (an order deadline, a merc who needs the piece now), like Alchemists' guarantee.

**Master one-click.** `[s]top at safe` (push while bust risk is under 20%), or skip, which must stay a strong default.

**Failure mode.** Pure luck with no plan, which brings a feeling of being cheated and save-scumming. Seed the bag (same result on reload) and keep it optional, after the decision-rich step, never the whole act.

### Candidate 6. Reagent deduction (Alchemy's long layer)

**Source.** Alchemists' hidden aspects, partial reveals and guarantee ladder, Frosthaven's "a new combination unlocks a recipe", D-0393's journal. Each campaign seeds hidden aspects on reagents. **Per craft**, the alchemist either tests a pair (learn) or brews for an order at a promise level (earn).

```
LAB — Mirela (Alchemy ★★★, trait: Keen Nose)  tests left this week: 2
JOURNAL      Vigor  Calm   Venom      (✓ known · ? open)
 Ghostcap     +?    −L✓     ?
 Bog myrrh    ?     ?      +S✓
 Ash salt     −S✓   ?       ?
 Red lichen   ?     +?      ?   (Keen Nose: one aspect shown on inspect)
Order: "Calming draught, Calm+" for the Infirmary
  [t]est a pair   [b]rew for order
> t ghostcap red lichen
RESULT Calm +  → Red lichen Calm is +L (journal updated, 2 rows narrowed)
> b red lichen bog myrrh   promise: [1] exact 90g [2] sign only 60g [3] any 25g
> 2
```

**Steps and time.** One or two decisions, 20 to 60 seconds. The deduction runs across weeks.

**Who crafts.** Skill sets tests per week. Talent and traits (Keen Nose) **reveal aspects on inspection**. A novice cannot offer "exact".

**Not a spreadsheet.** The mapping is seeded per campaign, so a wiki cannot hold it. Inside a campaign it is solvable, and that is the reward.

**Master one-click.** A fully known reagent becomes an ordinary ingredient in Candidate 2's pot, and `[b]rew known` is one click.

**Failure mode.** It runs out, as Alchemists does after one game. Over 240 weeks it needs **new reagents dealt by region** (3 or 4 unknowns per map tier), or it is a solved chart by week 40. The journal must record and cross out automatically, while the player still picks the experiments. Tests must cost reagents and the alchemist's week, or the deduction is trivial.

### Dropped: spatial fit (Atelier grid, Backpack Hero, Kingdom Death affinities)

It is loved, but as text it means coordinates on a grid and trial-and-error. If Tailoring later needs depth, a **one-dimensional seam** works: mods sit in order along a garment's seam, and adjacent same-family mods link, as in Kingdom Death. Not recommended until playtests ask for it.

---

## 5. Ranking for airaider (several crafts a week, 240 weeks)

| Rank | Candidate | Fresh at week 200 | Who crafts matters | Text clarity | Build cost | Best fit |
|---|---|---|---|---|---|---|
| 1 | **Inheritance under capacity** | high (dealt loot) | high | high | medium | Smithing, Tailoring |
| 2 | **Ratio pot** | high (dealt stock, orders) | medium-high | medium | medium | Cooking, Alchemy |
| 3 | **Order sheet** | low alone, high as wrapper | medium | very high | low | every bench's commit; Crafting |
| 4 | **Technique draft** | high | **very high** | high | high (cards) | Smithing finish, Cooking |
| 5 | **Temper push** | medium | medium | very high | low | optional on any bench |
| 6 | **Reagent deduction** | low unless renewed | medium | medium | medium | Alchemy only |

**A combination to offer the designer (not decided).**

- **Smithing (slice 1):** 1 + 3 + 5. Inheritance is the decision, the order sheet is the commit and promise, and the temper push is D-0393's optional gamble.
- **Cooking:** 2 + 3.
- **Alchemy:** 2 + 6.
- **Candidate 4 is the one to prototype if the designer wants the crafter to feel like a person at the bench.** No other mechanism makes two crafters differ so visibly.

Every bench needs `auto` and `repeat`, so the hundredth routine craft takes one click and the act is played when the inputs are interesting. That is the RimWorld/SMT pattern: a fast path for routine work, a decision for the special piece.

**Open questions for play, not research.** Does inheritance still feel good when the loot is boring (does auto cover it)? Is the pot fun or homework with 3 axes and single digits (hand-play 5 dishes)? In Candidate 4, can a player tell two crafters' pieces apart without reading numbers?
