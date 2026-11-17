# Base, buildings and goods
The 39 buildings and their cards, the 71 goods, work points and production, and Morale and Terror as weekly consumption.

Every number on this page is a starting sketch that testing may change (D-0321). Week order: [loop.md](loop.md). Prestige and research: [prestige.md](prestige.md). Mercs, captives, thralls, relics and the Morale level gate: [mercs.md](mercs.md). Quests, tickets and the Market's wares: [quests.md](quests.md). Screens and AI: [ui-ai.md](ui-ai.md).

## Request-unlocking building: the Contracts Office (D-0379, D-0405, built D-0418)

The Contracts Office unlocks the weekly [board](requests.md) of Supply, Merc loan, Relic buyer and Captive buyer offers beside the single big weekly adventure (D-0405, D-0428; the Captive buyer built in S4, D-0434). It is built (research it from the Library, then build it with goods and gold at the tier-1 price, D-0409, D-0644; it starts with one small Supply a week and grows with its tier steps); the board needs no Broker, whose Negotiation work (the Broker Job) only raises the pay (D-0508). Independent good/bad start-of-week events begin around week 3–5, never game start (D-0372; [events.md](events.md)). Main desktop assignment UI/forecast should make home, quest and request commitments easy to compare. Innate personality/body traits and talent remain RNG; no trait courses. Working units (mercs, thralls) retain real EXP levels, support-limited effective HP and real-level wages (D-0389, D-0390). Captives are free stock in the pens that train skills, sell, fill a Captive buyer or upgrade to thralls (D-0428; [mercs.md](mercs.md)). See [training.md](training.md). Exact tuning and UI details remain open; no faction system in v5.

## The data

- **The ledger** ([production-chains.html](../production-chains.html)) holds every good, recipe, consumer and building card. The build ports its data into the engine's data file; every number lives in data tables, none in code (D-0302, D-0321).
- Its shape: `GATHER` (gatherers and their yields, some with feed recipes), `MAKE` (workshops, goods and recipe alternatives), `GOOD_TIER` (each good's tier), `NEEDS` (six needs, tiers 1–4, items with the goods they consume), `TERROR` (two dreads, same shape), `PRESTIGE` (each Prestige building's toggles by tier), `BUILDINGS` (the cards: category, Job, starting goods, upgrades as yield/toggle/special with a tier), `BUILD_MATERIALS` (a rough cost ladder) (D-0300, D-0303).

## Buildings

- **Base building has two moves: build a new building, or upgrade one.** Both are instant; there is no construction job (D-0291).
- **Build costs goods and gold, no Prestige.** Research must have unlocked the building first (D-0301, D-0307). Upgrades cost Prestige plus goods and gold (D-0307, D-0302); an unlimited Job's slot costs goods and gold only (D-0455, built).
- **Every purchase is bought on the Research screen** (D-0453): research, Build, every built building's upgrades and the output boosts; the building card shows status, tier and Jobs and links there. The Research layout is built in both UIs (D-0462, stage U2): the card and the Dormitory's and Captive Quarters' grids list no upgrade and buy nothing; the card sums up "k can buy · ∞ m boosts" and links to "Upgrades on Research".
- **Boosts (D-0453, amended by D-0549, built):** every good a gatherer or workshop makes (its starting goods and its yields once bought) has its own endless boost at that building, the end-game sink: each copy +5% Effectiveness for that good's tiles there (placeholder), costing Prestige AND gold, both compounding (◆5 × 1.25 and 400 g × 1.5 a copy; placeholders), no cap. Its Prestige is held like every Prestige cost: an entry, so a shortfall dims the newest boost first and it has Disable and Enable. It raises that good's units per WP at that building (its recipe's inputs per unit stay), not the Jobs' work points or other goods. Opens with the Library, like the rest of Research (prestige.md). Numbers: `P.base.boost`, [balance.md](balance.md).
- **The material ladder is a rough guide, not a rule:** wood T1; planks and stone T2; iron and clay T3; steel and glassware T4. Each upgrade takes the goods that suit it (D-0300).
- **An upgrade costs about 4–8 weeks of the base's slack at its phase** (sketch) (D-0302). Nothing refunds goods or gold; Disable frees only Prestige ([prestige.md](prestige.md); D-0307, D-0308).
- **Six groups** (D-0300's four categories, with production split in two and the captive buildings apart): Prestige, Gatherers, Workshops, Morale, Captives, Quest.

| Group | Building | Job (skill, max slots) | Build gives |
|---|---|---|---|
| Prestige | Library | Scribe (Lore, 2) | Prestige and research open once built, even unstaffed |
| Prestige | Colosseum | Gladiator (Melee, 3; thralls only, D-0428; Melee since D-0866, the first Job on a battle skill: any thrall may take it, one without Melee works at the unskilled floor) | |
| Prestige | Salon | Courtier (Roguery, 2) | |
| Prestige | Armory | Quartermaster (Smithing, 1) | |
| Prestige | Museum | Curator (Lore, 1) | |
| Prestige | Garden | Gardener (Nature, 1) | |
| Prestige | Zoo | Keeper (Animal Handling, 1) | |
| Prestige | Guild Hall | Steward (Leadership, 1; mercs only, D-0845) | |
| Gatherer | Farm | Farmer (Nature, unlimited) | vegetables |
| Gatherer | Pasture | Herder (Animal Handling, unlimited) | milk (fed vegetables or grain) |
| Gatherer | Hunter's Lodge | Hunter (Survival, unlimited) | herbs |
| Gatherer | Work Yard | Laborer (Athletics, unlimited) | wood |
| Gatherer | Mine | Miner (Mining, unlimited) | coal |
| Workshop | Workshop | Carpenter (Crafting, unlimited) | woodenware |
| Workshop | Tailor | Tailor (Tailoring, unlimited) | linen |
| Workshop | Smithy | Smith (Smithing, unlimited) | no good until its metal upgrades |
| Workshop | Alchemy Lab | Alchemist (Alchemy, unlimited) | oil |
| Workshop | Kitchen | Cook (Cooking, unlimited) | gruel |
| Workshop | Shrine | Priest (Spirit, unlimited) | spirit essence |
| Workshop | Laboratory | Mage (Magic, unlimited) | lightning essence; frost, fire and dark essence and strong fertilizer are its recipe upgrades (D-0574: the one Magic building, any Magic merc whatever its element) |
| Morale | Bathhouse | Attendant (Doctor, 1) | Hygiene: hot bath (wood) |
| Morale | Mess Hall | Server (Cooking, 1) | Food: raw vegetables |
| Morale | Tavern | Barkeep (Lore, 1) | Drink: water |
| Morale | Laundry | Launderer (Tailoring, 1) | Clothing: linen |
| Morale | Infirmary | Doctor (Doctor, 1) + Patient (injured merc, 2; none until its tier-1 Patient beds upgrade, D-0799) | Medicine: herbs; a bed heals one injury a week for its fee |
| Morale | Common Room | Entertainer (Artistry, 4) | Entertainment: the Common Room |
| Morale | Dormitory | none | 5 rooms |
| Captives | Captive Quarters | none | 5 cells, one thrall each (D-0428; the dorms' table, D-0852, E-0357) |
| Captives | Captives' Yard | Warden (Intimidation to break, Negotiation to win over, 1; mercs only) + Captive (one captive from the pens; captives only); both none until its tier-1 Interrogation Room upgrade (D-0857) | Keep: water, with nobody in it; the pens, 4 captives (sketch, +4 a tier; Claude's reading, D-0428) |
| Captives | Torture Chamber | Thrall master (Intimidation, 4; mercs only) | Discipline: the room |
| Quest | War Room | none | quest quality; reward targeting at T2 |
| Quest | Inn | Recruiter (Leadership, 1; mercs only, D-0845; included with Build, D-0349) | recruit tickets each week |
| Quest | Contracts Office | Broker (Negotiation, 2; mercs only, D-0845; slot 2 at T3; D-0405, D-0418, built; unlocked by research) | a board dealt with no Broker (he or she raises the pay, D-0508): Supply, Merc loan, Relic buyer, Captive buyer (D-0428, D-0434); D-0644: as built 1 Supply of tier-1 goods a week, each tier step more offers, dearer goods and the other kinds ([requests.md](requests.md)) |
| Quest | Training Ground | Trainer slots (Leadership, up to 3; mercs only, D-0845), each with attached Student places (1, upgrade "Student place 2" makes 2) (D-0405, D-0414; built) | XP for students |
| Quest | Training Pit | Trainer (Intimidation, 1; mercs only, D-0845) + Trainee (thralls only, 2) | XP for trainees; skill lessons for captives (D-0428) |
| Quest | Market | Trader (Negotiation, 1; mercs only, D-0845; the place opens at tier 2, D-0780) | the full stall and its premium tickets (a small stock sells without one, D-0329) |
| Quest and other | Warehouse | none (no staff; D-0968, not built) | its Effectiveness divides every decay rate (× 1 / E); +10% a tier step; Guild Vaults moves here; the relic combinator at T3; opens the inventory |
| Quest and other | Forge | Forger (the skill the ordered Type reads, 1, never more; D-0802, D-0803) | one Material place; a relic as the week ends; no toggles, one named upgrade a tier ([forge.md](forge.md)) |

Sources: D-0300 (Jobs, slots, groups), D-0303 (card), D-0305 (Patient Job, Market goods), D-0307 (Library).

## The building card

Every building is a card with three fields: its **Job**, its **toggles**, its **special effects** (D-0303).
- **Build** unlocks the Job (first slot included, including the Inn Recruiter, D-0349) and the base output: a production building's one starting good, a need building's tier-1 items (D-0303, D-0300).
- **Every other unlock is its own upgrade,** carrying the tier it opens at: each yield, recipe, toggle and special effect. More upgrades are more fun (D-0303).
- **Tiers 1–4 are effectiveness steps.** Each building (housing excepted, D-0300) has one effectiveness-only upgrade per tier, not listed on the card; it raises the building's effectiveness and its image's tier. Card items unlock at the tier they name (D-0303, D-0307, D-0317).
- **Each building opens its own mini tree:** Build at the root, each tier a node opening the next set. Repeatable nodes (slots) show their count; a node shows the net cost of its next level (D-0307). D-0453: the tree is bought on the Research screen; the card shows the building's status, tier and Jobs and links there, with no upgrade list (built in both UIs, D-0462).
- **Throughput is not tier-locked:** tiers lock what a building can make; output is the sum of its workers, so several weak workers can stand in for one strong one (D-0300).
- **A raw gatherable's yield upgrade costs some of that good** (the Farm's grain upgrade costs grain), from a quest drop or the Market. A building's starting good, workshop recipes and **a tier-1 good's yield** need no seed: the opening's first water and flax never cost themselves (D-0305, D-0308; D-0644, designer: "water building should not require water to build i think. its a weird starting game wall").
- **Theme (retired by D-0969; scenarios replace it, FT-017; still in the code until removed):** the AI reads the player's theme once per building and sets the Job's title and flavor, 0–2 wanted traits, and the Style its relic slot wants. Skill, slot count and output stay fixed. The Dormitory cannot be themed (D-0300, D-0303, D-0308). **Renovation:** the player may rewrite a building's theme later, for a cost; the AI re-picks only those themed fields (D-0299; the cost is the balancer's).

### Jobs and worker slots

- **One Job per building, one skill.** The card shows the maximum: "Scribe (Lore) (max 2)" (D-0300, D-0303).
- **The first slot comes with the building; every further slot is bought as an upgrade.** The Inn includes its first and only Recruiter slot when built at T1 (D-0349). A capped Job notes the tier a late slot opens at ("slot 2 at T3"); an unlimited Job buys slots from the start, each costlier (D-0303, D-0300).
- **Gatherers and workshops have unlimited slots;** every other building has a set maximum, and Morale Jobs are never unlimited (D-0300).
- **A production building with a Job does nothing unstaffed** (zero Base WP without workers). The War Room, Dormitory, Captive Quarters and Captives' Yard have no worker Job and run without one (the Yard's Warden works its captive, not the Keep, D-0857); a Prestige building with nobody working has no work and holds no Prestige (D-0666; D-0500's standing base is gone), and the Library opens Prestige and research unstaffed (D-0300, D-0303). A Morale building keeps its base value unstaffed (D-0490), and stands for `P.base.needStanding` work with nobody in it (D-0760, D-0771). The Terror dreads' buildings keep the staffed gate (D-0498).
- **A Job on a specific skill takes only a worker who holds that skill** (the Infirmary's Doctor needs Doctor); a common-skill Job takes anyone (D-0298, D-0299). The two magic workshops' Jobs need their combat class the same way: the Laboratory's Mage the Magic class, the Shrine's Priest the Spirit class (D-0574; the Icehouse, the Pyre and the Ritual Site merged into the Laboratory).
- **Jobs are standing:** a merc keeps its Job week to week; on a quest it is away and its slot idles (D-0320). Thralls work Jobs too, except merc-only ones; captives in the pens never work (D-0291, D-0300, D-0428).

### Toggles

- **A toggle is a building upgrade that consumes one input each week for more output,** switched on or off by the player. Tier 1 has none; a tier N toggle consumes goods of tier N or lower (D-0300, D-0303).
- **A toggle adds +25% of the building's Effectiveness and pays 2× its input's value,** so it only pays once there is surplus. Its input scales with the building's output (D-0302). D-0639, D-0643: the toggles carry the bulk of a building's Effectiveness growth (a tier step adds a small +5%), +25% each (was +8%; [balance.md](balance.md), E-0230).
- **Each building's toggles are on its ledger card;** the magic workshops have none (D-0300). Prestige toggles: [prestige.md](prestige.md).
- **A need or dread good is a toggle too,** bought as an upgrade on its core building, but it feeds the mercs' or thralls' baskets, not output (below; D-0300).
- **A toggle the week's stock can't cover does not run** (D-0308).

### Relic slots

- **Exactly one relic slot per building,** Prestige included; housing has its slots instead: a merc has a room relic slot (Morale) and one equipped relic slot, and each thrall's cell has one (D-0427, D-0428). The equipped slot opens for every merc with the Prestige ladder's first relic prize (D-0799; [forge.md](forge.md)). Each slot is gated to a Type; Style and qualities are wants that raise its bonus (D-0300, D-0303, D-0427).
- **One upgrade, bought at tier 2, opens the slot in every building;** the room-relic and cell-relic upgrades open the room and cell slots (D-0300).
- **Relics are trinkets:** a small building mod, never what makes a building run. Placed by hand (D-0300, D-0302). Relic rules: [mercs.md](mercs.md).

### Special effects (the essentials only in v5)

- **Library:** Prestige and research open once it is built (D-0300, D-0307).
- **Infirmary:** built, it has only its Doctor serving Medicine; its Patient beds open with the cheap tier-1 upgrade Patient beds (D-0799, the designer: "infirmary should not heal by default, it should be a tier 1 upgrade (cheap)"; the second bed after it). A Patient bed heals one injury a week as long as its treatment fee is paid (D-0671; the fee D-0662, D-0670: base + a part a merc level; short of it the injury waits in the bed); no Doctor is needed. The Doctor is the Medicine need's staff, like any need building's worker: its work serves Medicine. The building's card says "A bed heals one injury a week for its fee. The Doctor serves Medicine." and shows each Patient's fee, "can't pay" when gold is short. Detail: [mercs.md](mercs.md).
- **War Room** (no Job): output raises the quality of quests offered, not their number; reward targeting at T2; no toggles (D-0300). **Inn:** recruit tickets each staffed week; output raises their quality, not their number (D-0300); its tier-1 Wanted notice names any skill and every recruit's ticket leans to it, free (the odds at the Inn's full work); its tier-2 Race and Gender notices add a free race and gender lean (D-0669, D-0690, D-0939; [quests.md](quests.md)). **Market:** a small stock sells without a Trader; the Trader opens the full stall and its premium tickets, the late gold sink; output raises the wares' quality, never a discount; selling always works (D-0300, D-0320, D-0329). **Training Ground:** trainer slots with student places ([training.md](training.md), D-0405). **Training Pit:** its Trainee Job (thralls only) gains character XP, the Trainer's output setting how much (D-0300, D-0428); the Trainer's work points also become skill XP in one chosen skill for a captive in training ([training.md](training.md), D-0428). Quest-side detail: [quests.md](quests.md).
- **Every other upgrade on a quest building only raises effectiveness** (D-0300).

## Goods

- **Three kinds of things, plus the roster:** goods (bulk counts, no quality, flowing weekly), currency (quest-only, spent by click), items (Materials and relics) (D-0301, D-0427).
- **71 goods,** each with a tier in `GOOD_TIER`: 6 at T1, 23 at T2, 24 at T3, 18 at T4. A good's tier is the lowest tier at which a need, dread or toggle uses it, directly or through what it makes. Tiers are a balance frame: the player never sees a tier gate on a good. No recipe takes a later-tier input (D-0300, D-0301).
- **Workshops make goods only;** Materials come from drops and become relics at the Forge, a building of its own with no tie to the Smithy (its research a root in the Prestige tab, its build bringing one Material, D-0797, D-0802, D-0803; [forge.md](forge.md), D-0301, D-0427).
- **A good can have several recipes** (a meal is any three of vegetables, meat, fish and fruit), and several buildings can make it (meat from the Pasture and the Hunter's Lodge) (D-0300).
- **Goods never sell for gold.** The Market sells them at a markup; quests drop them (D-0301, D-0305).
- **No storage cap and no spoilage** (D-0301).
- **Durable goods** (vessels and tools) are consumed weekly at a lower rate, standing in for wear (D-0301).
- **A goods screen shows each good's stock and its production and use per week** (D-0308).

## Decay (D-0790, built)

The designer: "add song of syx style of resource "decay", including gold (inflation decay), with perishable decaying more. decay is percentage happens at each week. it should be very small so its not noticable early game but becomes more noticable at end game (you cant hoard too much, song of syx did this perfectly i think) (can have some ENDGAME tier research options that slows decay, e.g., a repeatble -10% decay up to max 80% or something (but its endgame!!!!)"

- **When:** as the week resolves, step 7e (loop.md), after the week's making, use, wages, the quest's pay and the loans: every good in stock loses its rate × what is left, the gold held loses floor(rate × gold). A debt and a small purse (under 100 gold at 1%) lose nothing. Only goods and gold decay (not Prestige, Unknowns, relics, Materials or XP).
- **Rates** (`P.base.decay`, the balancer's): goods 1% a week, perishable goods 3%, gold 1%. Perishable is a flag on the good (`PERISHABLE` in production-chains.html → ledger.json): vegetables, grain, fruit, milk, meat, fish, bread, meal, cheese, sweets, feast, gruel, juice, beer, wine, tea, liqueur. Water, the vessels, herbs, honey and spirits keep at the plain rate.
- **The research:** Guild Vaults, one repeatable node at the Market's tier 4 (`P.base.decaySlow`): each level slows every rate by 10% (rates × (1 − 0.1 × levels)), eight levels (−80%). Level k costs the tier-4 other node × 1.5^(k−1) in goods and gold and its Prestige + (k − 1): ◆6 / 600 g at the first, ◆13 / 10,252 g at the eighth.
- **In the open:** the goods breakdown (D-0740) shows each good's "−0.4 Decay (3% a week, perishable)" line from the projection, so the End week preview's after and net and the "lasts N weeks" read true; the Base report shows one line, "decayed: 2.1 vegetables, 0.4 wood · inflation −12 gold", and the gold tile's sub-line and tip "inflation −N"; the text UI prints the same line. The report's goods row and the End week popup list only goods made, used or brought home (a good that only decays is on the decay line).
- **The Warehouse (D-0968, designed, not built; the last layer of features, with the items):** a staffless building whose Effectiveness E divides every rate (rate × 1 / E; 1.0 unbuilt or bare), +10% a tier step; Guild Vaults moves from the Market to it, each level +10% to E; the plain rates rise ×1.15 to compensate (the balancer's). Until built, the research above stands.
- **The prepared week** (D-0721) resolves on the copy with the same step, so its key holds.

## Work points and output

- **The work point (WP)** is a week of work by a skill-1 worker; it is the one value unit, pegged to gold at a rate found by testing (D-0302, D-0321).
- **Worker output W = 1 + 0.35 × (skill level − 1)** (sketch): 1 at skill 1, about 7.7 at 20 (D-0302). The skill is the Job's, after the Morale cap (D-0298), at the level its attribute makes it: effective level × (1 + 5% × (attribute − 10)) (D-0346, D-0325; [mercs.md](mercs.md)). A Cook at Cooking 5 with CON 12 works at 5.5. W never drops below 1. A magic workshop's battle skill reads its own attribute the same way (D-0332).
- **Output = Σ over workers [W × (1 + worker mods)] × (1 + building mods)** (D-0302, D-0303).
  - **Worker mods add up:** traits (Diligent +10%), a wanted theme trait (D-0302, D-0298). The attribute acts on the skill level inside W instead (D-0325).
  - **Building mods add up:** active toggles (the bulk), tier steps (small), gold levels, the relic. A tier step adds +5% (D-0643) and opens the tier's toggles, yields and places, so with its toggles running the multiplier runs about ×1.0 / 1.3 / 1.6 / 1.9 by tier (D-0302). Built: +25% a running toggle, +5% a tier step, +5% a gold level, the relic up to +15% ([balance.md](balance.md)).
  - **The two categories multiply** (D-0302).
- **Effectiveness E = 1 + building mods.** A building without a Job outputs E alone; each card says what its output does (D-0300). Every building's output is WP = Base WP × Effectiveness, and how the two fill differs for production, Prestige and Morale buildings: see [wp-model.md](wp-model.md) (D-0492). **Built (D-0499):** `buildingWp(s, name)` in `engine/base/wp.ts` returns `{ base, eff, wp, work, parts }` and is the one place the formula lives; the week stores it (`base.wp`, `base.output`), and Prestige, the Morale service points and both UIs read it, so the tile, the card and the Prestige bar show the same figure. A Prestige building's Base is its workers' work alone (D-0666); the building screen lists the parts in the open (D-0664).
- **A good's value is the WP to make it, inputs included:** inputs' value plus its own work. Each refine step about doubles value: about 1 / 2 / 4 / 8 WP for T1 / 2 / 3 / 4 goods (sketch). Value is computed, never set; prices, costs and Prestige read off it (D-0302).

## Production

- **Tiles (D-0549, built; D-0553):** every gatherer and workshop has tiles in a grid (2 when built, D-0555; more bought with gold on the card: 25 / 80 / 200 / 400 g by the building's Build tier, × 1.2 a tile bought, D-0554's budget: the next tile about 0.2–0.5 weeks of that stage's income). Each tile is painted with one good it can make now (a workshop's tile is a station running one recipe) or left empty; painting is free in the plan phase. A bought tile copies the last painted tile's good.
- **The work fills the tiles in grid order:** one WP a tile, the last part-worked; Base WP = min(the workers' work, the tiles that can work). A tile that cannot work this week (its good at its make-until target, its inputs short, a food tile in winter) is skipped and its WP moves on. Inputs are shared in grid order (a tile may run out of an input part way). A tile's units = its share × the good's units a WP (1 / its unit work) × the building's Effectiveness (× the good's boosts). The old tick checklist is gone (D-0549 supersedes D-0461's split in Manual).
- **Skill gates (D-0552, built):** some goods need a minimum level in the building's Job skill (`P.base.tile.minSkill`, a RimWorld-strict table by good: flax 2, fruit 6, steel 7, jewelry 11 …; placeholders). The plan assigns workers to tiles itself, greedy: tiles in grid order, the qualified workers with work left fill each, the lowest skill first; a tile nobody present qualifies for is skipped ("Needs Cooking 3"), and work below every gate stays unused. No manual pinning.
- **Make-until targets:** the player can set a target on a good ("I want 100 wood"); a tile of a good at its target is skipped. A good with no target is never at target (D-0324).
- **Auto (D-0549, built):** one global Research node, Auto tiles (150 g, gold only, no Prestige; placeholder), open once a gatherer or workshop reaches its second step. It gives every production building a Manual/Auto switch; on Auto the planner paints the tiles itself, today's rule a tile at a time: the good with the lowest stock (counting the tiles before it) among those below their target that can work now.
- **A unit costs its own work in WP and consumes its recipe's inputs from stock** (D-0302).
- **Weekly:** every quantity (work, production, consumption, Prestige) is per week (D-0300).

## Morale: the six needs

- **Morale is consumption:** every way to raise it consumes something, progressively more, every week. It is upkeep, not built once (D-0291, D-0300).
- **The six needs:** Food, Drink, Hygiene, Clothing, Medicine, Entertainment (D-0300).
- **The five basic needs are always on** from week 1 (D-0449, D-0450, D-0451, built): Food, Drink, Hygiene, Clothing and Medicine. Every merc draws a weekly ration of each from stock, with no building needed. Before its building stands, a ration draws the need's tier-1 good: vegetables (Food), water (Drink), wood for the hot bath (Hygiene), linen (Clothing), herbs (Medicine) (Claude's reading of D-0451 item 0). A need with none of its goods in stock draws nothing that week. Short Food or Drink rations drive the leave ladder ([mercs.md](mercs.md) "Food and Drink leave"); Food and Drink are the only needs a merc leaves over (D-0426, D-0449, D-0450). Running out of every Medicine good stops the wounded healing that week ([mercs.md](mercs.md) "Injuries and death", D-0451). Entertainment (tier 1 the Common Room, a room with no goods) draws no ration.
- **No need but Entertainment can be switched off completely** (D-0450, built): every merc keeps at least one good on for each of the five basic needs; the access checkbox refuses to untick that need's last good, and both UIs grey it and say why. Entertainment may be switched off entirely. Since every basic need draws its ration from week 1 (D-0451), the floor holds from week 1, building or not. The floor adds pressure and keeps the starting Jobs' goods meaningful (designer, D-0450).
- **The starting stock** (D-0452, built): a new game opens with one tier-1 ration good for each basic need: Food (vegetables), Water, Herbs, Clothing (linen) and Wood (Hygiene's hot bath; also the opening's build material). It carries the rations until the Farm, a water source, the Work Yard, the Hunter's Lodge and a linen source keep them up. Entertainment has none. The sizes are the balancer's, so a sensible player has runway but the starting Jobs matter ([balance.md](balance.md); D-0452 item 3 flags linen versus basic clothes as a placeholder).
- **Every need's Morale opens through research:** researching a need unlocks its core building; the six are equal roots in any order (D-0300, D-0307).
- **Each need has one core building** (Mess Hall, Tavern, Bathhouse, Laundry, Infirmary, Common Room). Its tier-1 items come with it; every later good or room is a toggle bought as an upgrade at its tier (D-0300).
- **A need's goods give Morale once its core building is built (D-0490, replacing D-0300's "staffed" gate; not yet built).** The five basic needs' rations are drawn without their building but give no Morale until the Mess Hall, Tavern, Bathhouse, Laundry or Infirmary stands; Entertainment is consumed only through the Common Room. The goods consumed feed the building's Base WP and a worker adds more (D-0492; [wp-model.md](wp-model.md)). **Built (D-0495, 2026-11-10): a built, lit need building serves with nobody home too; a worker adds service points; the dreads' buildings (Terror) keep the staffed gate (D-0498).** Built (D-0499): the building's own work points come from `buildingWp`, one function every reader shares; the goods consumed stay each merc's own item points in the need score.
- **Tiers 1–4 per need,** listed in `NEEDS`. Items are goods, rooms and services. Within a need the player picks the order; the first item may be fixed (D-0300).
- **A need is a score per merc.** It counts the items that merc gets; a new good adds to the total, never splits it. More goods raise Morale by variety, and higher-tier goods are worth more (D-0300, D-0302).
- **Access:** a checkbox per merc per good, shown as one tab per need (D-0300); a merc's last good of Food, Drink, Hygiene, Clothing or Medicine cannot be unticked, and Entertainment may be fully off (D-0449, D-0450, built).
- **Each item its own budget (D-0927, superseding the split basket of D-0302 and D-0830):** each item a unit gets draws its tier's X WP a week (`P.morale.itemWp`, [balance.md](balance.md) section 5) whatever else is on, in units X ÷ the good's value (D-0791, D-0789: what an item draws follows how hard its good is to make), so Washing on water draws five times the units Boots does for the same points. Switching an item on adds its X and its Morale; the other items are not drawn less. A thrall's dread item draws `P.morale.dreadDraw` × X.
- **An unmet basic need costs Morale** (D-0546; the designer, 2026-11-11: "it should give negative morale when unfulfilled"): each merc loses `P.morale.unmetPenalty` (Food 2, Drink 2, Hygiene 1, Clothing 1, sketch) for each of those needs its week leaves unmet. Drink, Hygiene and Clothing are unmet when the merc got none of their goods (all out); a ration drawn before the building counts as met (D-0451). Food keeps its reading: unmet whenever it gives no Food Morale, the ration alone included (D-0307, D-0449, D-0456 item 2). Medicine and Entertainment have no penalty (Medicine's shortage keeps the wounded wounded, D-0451). Built: the Morale list's "No Drink −2" rows, the Needs screens' UNMET note, the "unmet:" clause on End week's and the Week plan's short warning.
- **Level anchors:** every need served through tier 1 / 2 / 3 / 4 is about enough for Lv 9 / 14 / 18 / 20 (sketch) (D-0300). The level gate and the skill cap: [mercs.md](mercs.md).
- **Entertainment is mostly a service:** heavy on workers, light on goods (D-0300).
- **Goods are the main Morale lever;** a room's relic adds a little (D-0300).

## Calendar (D-0426, built)

- **A year of 12 weeks in four seasons** (Spring, Summer, Autumn, Winter, 3 weeks each); game week 1 is the year's week 2, so the first winter is weeks 9 to 11, then weeks 21 to 23 and so on (Claude's proposal in D-0426; numbers in params `P.calendar`, the balancer's). A save keeps its calendar (`s.calendar.startAt`); an old save gets it from its week.
- **In winter no food is gathered:** the Farm, the Pasture and the Hunter's Lodge make none of their food goods (vegetables, grain, fruit, milk, honey, meat, fish); their other goods (flax, flowers) take the work, and the Kitchen still cooks from stock (Claude's reading of "food production may be halted"). Food does not spoil, so stockpiling is the answer, and the Market's food costs ×2 in a winter week.
- **The forecast** is on the top bar (both UIs, the CLI header), on End week and the Week plan from 4 weeks before the halt (week 5 for the first winter), and names the winter while it lasts.
- **Events compose with it** (D-0406): in a winter week no output event lands on the Farm, the Pasture or the Hunter's Lodge (the calendar already halts their food, so a Locust Summer or a Bumper Harvest there would be a double halt or a dud); need events (Hungry Week, Feast Day) still may, and Feast Day feeds everyone free.
- **Later (D-0426 item 2, not built):** hazards for other needs (Drink in a dry spell, Clothing in the cold, Medicine in sickness season), one per researched need, as the midgame widening.

## Terror: the thralls' dreads

- **Thralls have Terror in place of Morale,** with no needs of their own; it gates their level-ups as Morale does (automatic at End week, D-0544) (D-0299, D-0308, D-0428). Captives in the pens have no Terror and draw nothing (D-0428).
- **Two dreads, on the Morale template:** Keep (the Captives' Yard, served with nobody in it: its Warden is not the Keep's worker; water at tier 1) and Discipline (the Torture Chamber, Thrall master mercs; no goods at tier 1). Listed in `TERROR` (D-0300).
- **Thrall masters handle thralls by count (D-0812 point 3, D-0814, D-0816; built 2026-11-16):** one Thrall master at work (a merc in the Torture Chamber's Job, home that week: not on the quest, a loan or a lesson) handles `P.captives.thrallsPerMaster` (4) thralls. Handled share = min(1, masters x 4 / thralls); every thrall's Discipline score is multiplied by it (the dread's goods are drawn as before; the skill-based service points stay, the count rule sits on top). A master and his four thralls take the manpower of three mercs (D-0843: 1 + 4 x 0.5; the master is tied to the Torture Chamber, so the group is priced as if he were not counted). Only mercs can be Thrall masters. The Torture Chamber card, the thralls' Terror list (Needs, the Roster's Thralls tab, both UIs) write it ("2 Thrall masters handle 8 of 12 thralls: Discipline at 67%"); End week warns when thralls go unhandled and how many more masters they need.
- **Each dread is double a merc need:** it gives about twice the Terror and consumes 2× a merc need, so a thrall's upkeep is 2/3 of a merc's. Keep is twice as wide in goods; Discipline keeps 3 goods a tier and is heavy on workers instead. The level anchors are Morale's (D-0299, D-0300, D-0302).
- **Keep draws on the mercs' goods,** so mercs and thralls share one stock (D-0299, D-0428).
- **The Captives group comes into play around tier 2;** the balancer sets when (D-0300).
- **The cells screen says where Terror comes from:** each dread, its building, and whether it is served, not serving or not built (E-0043 round 8b; E-0042: seven captive workers, now thralls, sat at Terror 0, capped at Lv 2, all game with nothing on screen naming the Captives' Yard).

## Housing: the Dormitory, the Captive Quarters and the pens

- **Three limits on the company's size (D-0813, D-0815, D-0843; built 2026-11-16):** (1) mercs: each Dormitory room holds one; (2) thralls: each Captive Quarters cell holds one; (3) **overall manpower**: mercs + 0.5 a thrall (`P.base.thrallHousing`, D-0843; was 0.75) against `P.prestige.manpower` base 8 + 0.4 a Prestige ladder rung paid (D-0847; was 6 + 0.5) (rungs are paid once, so it never falls). Captives in the pens count for none. Rooms and cells block a join; rooms and cells together may add up to more than the overall limit. Buying a room or a cell is never blocked by it. Both UIs show "Manpower used / limit" in the top bar with the breakdown (mercs N, thralls N x 0.5); the Dormitory and Captive Quarters screens and their Research trees write the three limits and what is used. Figures show only the decimals needed, up to two.
- **The overall limit is a soft cap (D-0839, D-0840; built 2026-11-16):** it blocks nothing (a hire, a captive broken or won over by the Warden, any join goes through), but while the company is over it every merc's Morale and every thrall's Terror supports ceil(points over x `P.prestige.manpower.overLevels`) levels fewer, floor Lv 1 (6, set by E-0356: one merc over 6 levels, one thrall over 3, two mercs over 12; with the limit in steps of 0.4, a merc 0.2 over costs 2); captives are untouched. It applies the moment the company goes over and ends the moment it is back within (a rung paid, a merc dismissed, a thrall sold): the skill cap, the working level, the level-up click and the auto level-ups, the XP bar, quest odds and home work all read the lowered level at once (one function, roster's `supported`). Shown in both UIs, same words: the top bar turns red with the cost ("👥 9 / 8 manpower: everyone −6 levels"); each unit's Morale (Terror) list carries one row ("Over the manpower limit by 1: supports 6 levels fewer") and its "supports Lv N" figure is the lowered one; before a hire, or before a captive is seated beside the Warden (D-0857), that would put or keep the company over, a warning says the cost and the way back ("Over the manpower limit with this hire (9 of 8; a merc takes 1): everyone's Morale will support 6 levels fewer. Back within: the Prestige rung at ◆73 raises the limit to 9.2, or dismiss a merc (its card)."); End week carries one warning while over. The auto-player never goes over by choice; E-0356 set the number against a company kept one point over all game (on the final tree, 8 + 0.4 a rung: at 5 that company was not the worse game on every golden seed by week 60, at 8 it sat at work Lv 1, at 6 it is worse on every seed, quest gold 6% to 41% lower, with no wipe; by week 20 the rooms, not the limit, still hold most companies, so the two players barely differ there).
- **The pens cap the captives:** free stock, no upkeep; the Captives' Yard holds them (Claude's reading), 4 when built, +4 a tier (sketch). Cells scale as the rooms do (D-0852), pens are the plenty; captive tickets appear only once the pens are built (D-0428, BT-011).
- **The Captives' Yard's Job (D-0857, D-0859):** its tier-1 named upgrade, the **Interrogation Room** (D-0799; tier 1, the "other" node's price: 1 WP of wood, 15 gold, 1 Prestige; the balancer's), opens one Job pair: the **Warden** (a merc) and the **Captive** place beside it, which holds one captive from the pens (it stays in the pens and counts toward the pen cap). The order on the Captive place is **break** (to a thrall; the Warden works at Intimidation) or **win over** (to a merc; Negotiation). The Warden's work is any Job's (the order's skill, the Yard's tiers, gold levels and relic) and never the Keep's. Detail: [mercs.md](mercs.md) "Captives and thralls".
- **Housing has no Job, no consumption and no effectiveness upgrades;** its upgrades are rooms or cells (each pricier) and the room-relic or cell-relic upgrade, around tier 2 (D-0300).
- **Counts (the balancer's):** rooms and cells keep one by-tier ladder (`P.base.dormRooms`, `P.base.cells`, both 5 / 10 / 15 / 20 / 25 (E-0357, under D-0854; D-0852 set 4 / 8 / 12 / 16 / 20; was 4 / 8 / 12 / 15 / 17 and 2 / 2 / 4 / 8 / 10), and a room or cell holds no Prestige (`P.prestige.roomPrestige` 0, E-0357; was 1 + copies past the start). The overall manpower limit is the main gate, not the rooms (D-0854: "the MANPOWER should be the main gate not this"; too many hands is answered by lowering the limit, never the rooms). **No hard cap, a soft one (D-0809 point 3):** past the top tier's cap a further room or cell is still bought, each at the rising price times `P.base.extraRoomGrowth` (2) per room past the cap, compounding; the screens show the price and say how much dearer it is, never a "max" lock. With the overall manpower limit as the key knob the ladders may be relaxed by the balancer; the soft caps stay.
- **Clicking the Dormitory opens its own grid,** one tile per room: the room's image, its merc's face, its relic slot. Room upgrades add tiles. The Captive Quarters works the same with cells (D-0318). The pens open the Pens screen, a list of the captives held ([ui-ai.md](ui-ai.md), D-0428).
- **Room and cell images are made once and reused:** one image call draws four bedroom variants, one draws four cells; a room keeps its variant (D-0318). Image model: [ui-ai.md](ui-ai.md).

## The base grid

- **Only for show:** there are always enough tiles; where a building sits never changes play. No adjacency (D-0291, D-0317).
- **One building per tile,** placed anywhere and moved for free; the grid grows as buildings are added. "+ Build" lists what research has unlocked (D-0317, D-0320). Built (D-0493; the designer, 2026-11-09: "when you decide to build something you have to pick a location", "yes its show only"): the map is a row of plots, every plot up to the last building's and three free ones past it. Build asks which plot: a building picked in the palette waits for a plot, or the palette opens from an empty plot and builds there. A tile drags onto another plot (mouse), or is held (right-click or a long press) and then a plot tapped; onto a building it swaps the two. The engine's `place` command (any plot, outside the choices like a make-until target) moves it; the text UI's `move <building> <plot>` does the same and the base list prints the free plots. A plot orders the map and the b<n> lists and changes no number.
- **A tile shows the building's current tier image, its name and its workers' faces;** clicking a worker reassigns them. The Job board is the main place to assign (D-0317, D-0320). Built: each tile shows its Job slots, and a bench holds the mercs and thralls with no Job; a face is dragged, or tapped and then a slot or the bench tapped, and each drop sends the Job board's own unassign and assign choices, a refused one showing the engine's reason. An empty slot with nothing held opens the building's card, whose Jobs assign and unassign too (D-0485); the tile's picture opens the building's own screen when it has one (Library, Market, Smithy and the rest), else the card, and a building with its own screen keeps a ⋯ on its plaque for the card.
- **Each building has one four-tier image sheet, made once and reused** for every game; an AI theme never redraws it (D-0317).
- **Text UI:** the grid is a list of buildings with their tier and workers; the Dormitory lists rooms with each merc and relic (D-0317, D-0318).

## Not in v5

- Tier 5 (postgame) for every building, need and dread, and its images (D-0303, D-0317).
- The AI game master; AI-chosen materials (D-0289, D-0291).
- Faith; race preferences (D-0300).
- Relic auto-placement (D-0300).
- Adjacency bonuses (D-0291).
- A goods-for-goods trading building; day labor (D-0308).
- Storage caps and spoilage (D-0301).
- Custom Prestige mechanics (a Zoo that collects animals); more Prestige upgrades beyond toggles (D-0300, D-0303).
- Harder or elite quest unlocks, a second squad, the Inn's role focus beyond the one named skill (D-0669), the Training Ground's skill focus, scouting by region, a memorial (D-0300).
- Unique bonuses for the Salon and Zoo, until play finds one (D-0300).

## Open details

- **Building count:** the ledger holds 38 buildings (the table); D-0317's "all 39" image sheets means one sheet per ledger building, so 38 (Claude's reading).
- **Tier steps:** Build is tier 1. The step of tiers 2, 3 and 4 is the building's core tier upgrade: buying it raises the tier, swaps the image and opens that tier's items. D-0639, D-0643: a step gives a small +5% effectiveness; the bulk is what it opens (toggles, yields, places, need items), a Prestige building's ◆ held for the tier (and a Base-raising one's standing Base), the War Room's 2★ odds. Housing's step opens that tier's room or cell upgrades. The magic workshops keep the default tier steps and slot upgrades, with no other card items (Claude's reading of D-0300, D-0303, D-0307, D-0317).
- **The relic-slot upgrade:** one Research node priced as a tier-2 node; it opens the slot in every building, present and future (Claude's reading of D-0300).
- **Relic bonus:** a building mod of about +1% per point of the slot's score (Craftsmanship stars plus wanted stars plus trait bonuses, [mercs.md](mercs.md)), capped near +15% (sketch; Claude's reading of D-0299 and D-0302's "small").
- **Wanted traits:** a worker with one of the Job's wanted traits gets +10% as a worker mod (Claude's reading of D-0303).
- **Slots:** every Job starts with one slot when its building is built, including the Inn Recruiter (D-0349). A Job slot takes a merc or a thrall unless the card or the table says otherwise (mercs only: the Thrall master, the Patient, and by D-0845 the Recruiter, the Trader, the Broker, the Steward and both Trainers; thralls only: the Gladiator and the Pit's Trainee); each merc or thrall holds one Job; a captive holds none (D-0428). Capped slots without a stated tier open at T1, then T2, T3, T4 in order (Claude's reading of D-0300).
- **Starting buildings:** only Dormitory, Work Yard and War Room stand at T1; Farm and Inn must be researched, then built (D-0352). The Library is the encouraged next build ([loop.md](loop.md); D-0349).
- **The Market's Trader place opens at tier 2 too** (D-0780, the designer: "market trader slot should be unlocked later."): the same table, `P.base.placeTier` (renamed from `needPlaceTier` now it holds more than need buildings). Below it the Market is the no-Trader stall (the small stock of goods, and the rare Unknown at the no-Trader odds, D-0795; selling always works) and has no standing work. Neither UI draws a Trader place: the CLI says "no Trader place until Tier 2 (the stall sells the small stock of goods; Strangers turn up rarely, more often with a Trader)", the Market screen shows a locked Trader slot ("The Trader place opens at Tier 2"), and the Market's work lines say when it opens. A Trader left in the closed place (an old save) is no Trader and shows idle until moved. The auto-player scores the Market's tier step as a staffed building's (it opens the place), never as a dead one's.
- **A Morale building's worker place opens at a later tier** (D-0760, the designer: "most morale buildings should start unlocking theri worker slot when you reach tier 2 on them i think. nobody going to assign workers on them at tier 1.", "or rather, figure out what tier it should unlock (balncer work)"; the tiers D-0771, E-0340): `P.base.placeTier` gives each one the tier its worker place opens at (Mess Hall, Tavern, Bathhouse, Laundry, the Infirmary's Doctor, the Common Room's Entertainers). Below it the building has no worker place (both UIs draw none, the CLI says "no worker place until Tier N (it serves with nobody in it)", the tray has nothing to drop on, the auto-player staffs nothing) and serves its need at `P.base.needStanding` work (one starter worker's: W at skill 1), so no "has no worker" warning ever shows for it. Buying the opening tier step opens the place; a worker's work adds on top of the standing work, and the Job's bought places open no earlier. The Infirmary's Patient beds are not worker places: they open with its tier-1 Patient beds upgrade (D-0799). The Torture Chamber (a dread, Terror's side) keeps its tier-1 Thrall master place and its staffed gate; the Captives' Yard serves Keep with nobody in it (its Warden, D-0857, works a captive). An old save with a worker in a place that is now closed loads: that unit shows idle ("no usable slot") until moved.
- **Morale building output:** a need building serves its items from the moment it stands (D-0495); its standing work and a worker's output (E × workforce) add service points to each served merc's need score, 0.4 points a WP (sketch; E-0039 round 1, was 1 per 4 WP). The Captives' Yard (no worker Job: its Warden works a captive) adds E alone (Claude's reading of D-0300, D-0303).
- **Item points:** each served item gives Morale equal to its tier (1 / 2 / 3 / 4, sketch); rooms count once bought and staffed. Terror uses the same points doubled (a dread is double a need), against Morale's level table (Claude's reading of D-0299, D-0300, D-0302).
- **Access default:** every merc and thrall has access to every served good, switched off per merc by the player, down to the last good of each need but Entertainment (Claude's reading of D-0300; D-0450, built).
- **Shortage:** a need good whose stock can't cover every eligible merc's share this week is shared out: each draws the part the stock covers, and the item counts for that part of its points. A short item keeps its share of the basket, so a short good never moves its share onto the need's other goods; End week warns before (Claude's reading of D-0308; matches D-0291's shared shortfall; E-0043 round 8b: "served to nobody" plus the share moving made one short good drop Food for everyone, Morale 11.7 → 4.1, E-0042). An item the player unticks for a merc (Needs access) leaves that merc's basket, so its share goes to the rest. **A Food or Drink item whose good has none in stock is not eaten (D-0531, E-0192):** it leaves every basket for the week while the need has a consumed good in stock, so its share goes to the need's other goods and the need counts as served by what is there; it scores no Morale that week; a need whose consumed goods are all out is out. The other needs (a Morale score per item) keep an out item's share where it is, so their stocked goods are not drawn down faster.
- **A short seed is bought at the Market price** (E-0039 round 1): a yield upgrade's seed the stock lacks is paid in gold at 2 × its value, as balance.md's "Market price if not in stock"; without it Drink (water), Clothing (flax) and Medicine (herbs) waited on a Market goods ware that showed a given good about once in 30 weeks. Claude's reading of D-0305, D-0308.
- **Production picks:** stock and output are decimals (shown to one decimal). A tile whose good's inputs are short is skipped; among alternative recipes, the first one with all its inputs in stock is used, one recipe a tile (D-0551).
- **Toggle input:** a running toggle consumes inputs worth half the extra output it adds, which keeps its 2× payback in a crowded building (Claude's reading of D-0302). It is charged on the work it adds to: a production building's work its tiles take (work no tile takes adds nothing and costs nothing), any other building's workers' work (D-0800).
- **Durable goods:** woodenware, pottery, glassware and the tools; a durable good draws its tier's budget like any item since D-0806 (`P.base.durableRate` 1; was 1/4, Claude's reading of D-0301, at which a durable lowered its basket when switched on); it is still not eaten (D-0450).
- **Target controls** (build): the Building card's crop cards (the production summary under the tiles) take any whole number per good when tapped, a "make until" step that raises it by about 40 WP of the good (40 wood, 10 iron) and a clear; the text UI has the same through `mk<n>`, `mk<n>x` and `target <building> <good> <n|off>` (Claude's reading of D-0324). Tiles: `tile <building> <n|a-b|all> <good|none>`, `tile buy <building>` (the card's `tb`), `tile auto <building> on|off` (`ta`).
- **Unmet penalties:** Food −2 (at zero Food Morale, the ration alone included), Drink −2, Hygiene −1, Clothing −1 (none of their goods drawn), `P.morale.unmetPenalty` (sketch; D-0307, D-0456 item 2, D-0546).
- **Material rung:** a tier-N build or upgrade is paid in the ladder's tier N−1 materials (T1 and T2 in wood, T3 in planks or stone, T4 in iron or clay), so no material needs itself to unlock; amounts in [balance.md](balance.md) (Claude's reading of D-0300, D-0302; E-0038).
- **Unit work** (build): a unit's own work (what a tile pays a unit, whatever recipe it runs) is its tier frame minus its first recipe's inputs at the frame, at least 0.5 WP (sketch) (Claude's reading of D-0302).
- **A good's value** is the WP to make it the cheapest way: its own work + the cheapest recipe's inputs over every source, gathered or made (D-0302: "the WP to make it"; D-0800: meat 1 WP from the Hunter's Lodge, not 2 from the Pasture's feed). Every price in WP or gold reads it: the Market's goods (2 ×), the Supply, the ladder's goods rung, item and toggle draws, build materials; the tier frame is never a price (D-0800).
- **Node cost tier** (build): a slot, room or cell copy is priced at the higher of the tier it opens at and the building's Build tier; a tier step is bought from the tier below (Claude's reading of D-0303, D-0307).
- **Need-item toggles** (build): a need or dread good bought as a toggle adds no output mod; switching it off stops serving it (Claude's reading of D-0300).
- **Service needs an item** (build): a unit scores a need's service points only if it gets one of that need's items, or the need has none yet (Discipline at tier 1: service only) (Claude's reading of D-0300).
- **Traits and Terror** (build): personality and mood Morale applies to mercs only; a thrall's Terror is its dreads plus its cell relic (D-0428) (Claude's reading of D-0299).
- **Work order** (build): gatherers, then workshops, then every other building, in ledger order, so this week's raw goods feed this week's workshops; never by grid position (Claude's reading of D-0300, D-0317).
- **Patients and Trainees** (build): a healed Patient leaves the Patient Job; each Trainee's work line (the Training Pit's thralls, D-0428) carries its training building's full output for the roster's XP (Claude's reading of D-0300, D-0305). The Training Ground has no Trainee Job: its students are programs (D-0414).
- **Renovation** (build): re-theming is free in the prototype until the balancer prices it (Claude's reading of D-0299).

## Core gaps

None.

## Build checklist

1. All 38 buildings in the table exist with the Job, skill and slot maximum shown (D-0300).
2. Building costs goods and gold and no Prestige; every upgrade costs Prestige plus goods and gold (D-0307).
3. Building and upgrading complete instantly (D-0291).
4. A building can be built only after research has unlocked it (D-0301, D-0307).
5. Building a production building gives its first Job slot and its one starting good (the Smithy: no good until its metal upgrade); every other yield, recipe, toggle and special is a separate upgrade with a tier (D-0303).
6. Every further Job slot is bought; unlimited Jobs accept slot purchases without cap, each costlier; capped Jobs stop at their maximum (D-0300, D-0303).
7. A building with a Job and no worker in it produces nothing (D-0300).
8. The War Room, Dormitory, Captive Quarters and Captives' Yard work with no worker; the Library opens research once built, unstaffed (D-0300, D-0307).
9. A merc on the quest produces nothing that week and is back in its slot next week (D-0320).
10. Output equals Σ[W × (1 + worker mods)] × (1 + building mods), with W = 1 + 0.35 × (skill − 1) from the data file, the skill at its effective level × (1 + 0.05 × (attribute − 10)) (D-0302, D-0346, D-0325).
11. A production building's work fills its painted tiles in grid order, a WP a tile, the last part-worked; a tile at its target, short of inputs or resting in winter is skipped and its WP moves on (D-0549, D-0324).
12. Making a unit consumes its recipe's inputs; a good whose inputs are missing is not made (D-0300, D-0302).
13. A raw gatherable's yield upgrade costs some of that good; workshop recipes and starting goods do not (D-0305, D-0308).
14. A toggle consumes only goods of its tier or lower, exists only from tier 2, and does not run in a week the stock can't cover it (D-0300, D-0308).
15. Every building outside housing has exactly one relic slot, opened for all buildings by one upgrade; every room has a room relic slot, every cell has one, opened by its housing upgrade, and every merc has one equipped relic slot (D-0300, D-0427).
16. A relic fits a relic slot only if its Type is one the slot asks for (D-0427).
17. A building theme changes only the Job's title, flavor, wanted traits and the relic Style wanted; skill, slot count and output are unchanged (D-0303, D-0308).
18. The Market sells a small stock without a Trader and its full stall with one, and selling works without one (D-0300, D-0329); its Trader place opens at tier 2 (D-0780).
19. Goods never sell for gold; the Market sells them at a markup (D-0301, D-0305).
20. Stock has no cap and goods never spoil (D-0301).
21. A new game has no need building unlocked; a need's Morale opens only through research of its core building (D-0300, D-0307). Food, Drink, Hygiene, Clothing and Medicine rations are drawn from stock from week 1, with or without their building, out of a starting stock of Food, Water, Herbs, Clothing (linen) and Wood (D-0449, D-0450, D-0451, D-0452, built).
22. A merc gets Morale from a need's goods while that need's core building stands, staffed or not (D-0490, D-0495; D-0300's staffed gate stays for the Terror dreads only).
23. Each item a merc gets draws its own tier's X a week, whatever else is on (D-0927; was D-0302's fixed basket split over the goods). A short good is shared out by the part the stock covers and never moves its draw onto other goods (Claude's reading, E-0043 round 8b).
24. Unticking a good in a merc's access stops that merc consuming it and scoring it (D-0300); a merc's last good of Food, Drink, Hygiene, Clothing or Medicine cannot be unticked, while Entertainment may be fully off (D-0449, D-0450, built).
25. Each basic need a merc's week leaves unmet gives negative Morale (P.morale.unmetPenalty): Food at zero Food Morale (no Mess Hall serving, even with the ration eaten); Drink, Hygiene and Clothing when the merc drew none of their goods; Medicine and Entertainment none (D-0307, D-0456 item 2, D-0546).
25a. Every need but Entertainment draws its weekly ration with no building, from its tier-1 good before the building stands; Entertainment is consumed only through the staffed Common Room (D-0451, built).
26. Thralls have no needs; their Terror comes from Keep and Discipline, and their baskets total 2/3 of a merc's (D-0299, D-0302, D-0308, D-0428). A captive in the pens has no Terror and draws nothing (D-0428).
27. Each Dormitory room raises max mercs by 1 and each cell raises max thralls by 1; housing has no Job, consumption or effectiveness upgrade (D-0300, D-0428). The pens cap the captives held (D-0428).
28. A building's grid position never changes any number in play (D-0317).
29. Each building tile shows the image of its current tier (1–4) and its workers' faces (D-0317).
30. A goods screen shows every good's stock, weekly production and weekly use (D-0308).
31. Every number above lives in the data file, none in code (D-0321).
32. The base grid, building cards, Dormitory, Captive Quarters, the Pens, Needs and Stock all play in the text UI (D-0317, D-0318, D-0320, D-0428).
33. A Job on a specific or battle skill accepts only a worker who holds that skill; a common-skill Job accepts anyone (D-0298, D-0299).
34. Every Job slot the shipped game kept for captives (Gladiator, Trainee) takes thralls only, and no captive holds a Job (D-0428).

**Upgrade-price visibility (D-0356):** every upgrade card shows a readable price, including locked and owned/maxed nodes. Repeatable nodes show the next copy; fully owned nodes show their final-copy price under current rules. Lock/shortfall reasons stay separate. CLI uses the same cost helpers.
