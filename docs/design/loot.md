# Loot: the budget becomes things

> **Designed with the designer on 2026-11-20 and 21 (D-1097, D-1098, D-1099); built 2026-11-22** (`v5/src/engine/loot/`: the table and odds in `table.ts`, the pull in `index.ts`; all numbers in `P.loot`; the box rungs in `P.prestige.ladder.boxes`). The Inn's and the Captive Market's Effectiveness as increased rarity is built with the captives (2026-11-22, `roster.buildingTicketOdds`, captives.md "Built"). The relic ticket's (was the Material ticket's, D-1178) Value quality is built with the relics (2026-11-22, relics.md "Built"). This page is the spec the build follows; the rulings, verbatim, are in [D-1097](../decisions/D-1097-items-ticket-items-and-the-tome-go-items-priced-by-a-level.md) (the items, points 1 to 33) and [D-1098](../decisions/D-1098-the-core-loot-concepts-star-rarity-value-budget-loot-lootbox.md) (the loot engine, points 1 to 38) and [D-1099](../decisions/D-1099-the-lootbox-rarity-does-the-work-opened-at-once-with-a-gacha-reveal.md) (the lootbox, the other sources, the unlocks); each rule cites its point. The live table of every loot thing, the odds and the rows: the Loot Catalogue, https://claude.ai/artifact/VdGhCdUWc6PUMQniHyZ3b4. It is step 4 of [loot-and-values-plan.md](loot-and-values-plan.md); the values it reads are in [captives.md](captives.md), [relics.md](relics.md) and [currency.md](currency.md) "Values". "Claude's" marks a reading or a number the designer has not changed.

## The six concepts (D-1098 point 1)

- **Star**: a thing's grade, its power. On an item it sets the level, so the value. Separate from rarity (D-1097 point 21).
- **Rarity**: how often a thing drops, one ladder of 13 tiers, Common, Common+, Uncommon, ... Mythic, Mythic+, Mythic++, and **Gold, a tier of its own below Common** (D-1100 point 28; was gold at Common, D-1098 point 26).
- **Value**: the gold a thing is worth; loot is counted in it.
- **Budget**: what a source hands the loot engine. **Every reward pays its difficulty's share of its budget in gold, flat: easy 70%, medium 60%, hard 50%, nightmare 40%; the loot engine spends all the rest** (D-1100 point 1, `P.loot.questGold`; a Supply easy's, a Broker request its difficulty's).
- **Loot**: fills a budget. It takes only a budget, no tier or level (D-1098 point 2).
- **Lootbox**: opened at once, its contents a pull on its worth at its source's odds (below, D-1099, D-1100 points 14, 28).

## The pull

1. **The budget left is first multiplied by the ±10% variance** (D-1098 point 32; uniform, Claude's).
2. **The Gold tier** (D-1100 point 28, the designer: "i think GOLD should be a TIER of its own under common, its GOLD. then factor in the GOLD PROBABILITY so everything should feel the same" / "make it: 50%, 40%, 25%, 10% i think."): a draw is Gold with its source difficulty's chance, `P.loot.goldChance` (easy 50%, medium 40%, hard 25%, nightmare 10%; a Supply easy's, a Broker request its difficulty's, a box's contents its source's). A Gold draw pays the budget left in gold and ends the pull.
3. **Otherwise a rarity** from the difficulty's odds table (below), then **a row** among those that give something that fits at that rarity and are unlocked, by weight; a row's options in that cell are equally likely (D-1098 point 29).
4. **A thing must fit**: its value x its row's price multiplier is at most the budget left. **A rarity with nothing that fits, or whose only fitting thing is a lootbox, rolls down one tier; below Common it lands on Gold** (the rest in gold, the pull ends), so a box is never forced (Claude's, shown in the Quest Reward Simulator, D-1100 point 28).
5. **Loot assigns all its budget** (D-1098 point 32): goods, a relic ticket and a lootbox take all the budget left and end the pull; a unit ticket or an item takes its value and the pull goes on with the rest. **At most two non-gold draws** (D-1100 point 2); the second ends it, the rest in gold.
6. Readings in the build (Claude's): a row competes at a tier when at least one of its options there fits and is unlocked; goods' part unit left over is paid as gold; a good is any good of the cell's tier, equally likely.

## The rarity draw

- **Each difficulty's odds are a table by word** (D-1100 point 3, D-1103 point 1114, `P.loot.odds`): easy 90 / 10 (no Rare); medium Common 39.5, Uncommon 39.5, Rare 10, Epic 1%; hard 30 / 30 / 30, Epic 9, Legendary 1%; nightmare 25 / 25 / 25, Epic 20, Legendary 4.9, Mythic 0.1%. A word's "+" tiers split it as the base odds do (Claude's). The Gold chance comes first (above).
- **The base odds** (D-1100 point 4): Rare + Rare+ 10%, Epic + Epic+ 2%, Common the rest. They serve the Prestige ladder's boxes (the base odds at the box's star's increased rarity, no Gold tier: a ladder box has no source difficulty) and the Inn and the Captive Market (Effectiveness as increased rarity).

## The loot table (points 27, 28, 33 to 37)

Each row is one self-contained loot type (no gold row: gold is its own tier, D-1100 point 28; the ticket rows' and the box row's weights are fitted on paper, `P.loot.ticketWeights`, R61, R63): what it gives at each rarity, its amount, its price multiplier, its weight and its unlock.

| Row | Rarities (what the cell gives) | Amount | Price x | Weight | Drops from (D-1099 point 7) |
|---|---|---|---|---|---|
| Goods | cells at Common, Common+, Uncommon, Uncommon+ (point 16); the good is of the source level's tier (Lv 1-6 T1, 7-11 T2, 12-16 T3, 17+ T4), a tier lower when none fits the budget left (D-1103 point 1000) | all the budget left, whole units of one good; ends | 0.8 | 1 | the Uncommon and Uncommon+ cells once the source's level is in tier 2 and 3 (D-1100 point 21) |
| Recruit ticket | its star + half a tier: 1★ Common+ to 5★ Legendary+ (point 22) | one ticket, value by star | 1.0 | 0.5 (point 38) | always |
| Captive ticket | its star + half a tier, as a recruit's (D-1103 point 1115; was a whole tier): 1★ Common+ to 5★ Legendary+ | one ticket, value by star | 1.0 | 0.3 | the Prison stands |
| Relic ticket (D-1178; was the Material ticket) | its star + a tier (point 24) | all the budget left is its value; ends | 1.0 | 0.2 | always (D-1178: from week 1) |
| Skill XP | random Uncommon, Uncommon+; specific Uncommon+, Rare; generic Rare, Rare+ (D-1097 point 33, point 28) | the highest star that fits | 1.0 | 1 | always |
| Raise a skill | by star, 2½★ to 5★ (D-0972's rarities) | one item at that star | 1.0 | 1 | always |
| Add a skill | by star (D-0972's) | one item | 1.0 | 1 | always |
| Healing potion | 1★ Common+, 1½★ Uncommon … 5★ Legendary+ (a recruit ticket's rarity; D-1112) | one potion | 1.0 | 1 | always |
| Attribute trade, Reroll an attack, Annul a skill (a row each) | Epic, Epic+ | one item | 1.0 | 1 | always |
| Lootbox | its star + half a tier: 1★ Common+ to 5★ Legendary+ (point 23) | all the budget left is its worth; ends | 0.9 | 1 | always |

- **Claude's readings in the build:** a recruit or captive ticket of star X carries one Guaranteed X★ one-skill lean and no dealt leans (so its computed star is X; a 1★ is plain). D-1103 point 1325: the unit rolls as it would without it, then one of its starred skills, picked evenly, is raised to X★ (never lowered); a relic ticket's (D-1178: was the Material ticket's) leans are dealt by its star as before, its value the budget it took. A Skill XP item drawn outside the loot (the ladder's item rungs, the Warehouse gift, which have no budget) takes its lowest star.
- **The ticket rows' weights are fitted on paper** (D-1098 point 37, D-1099 points 9 and 11; E-0382 step 4, `P.loot.ticketWeights`, written by `tools/balance-apply.mjs`; were 0.5 / 0.3 / 0.2, point 38): each so loot deals the tickets a game the key table needs. Recruits: the Lv 21 manpower less the three starters less the ladder's recruits (34 - 3 - 22 = 9). Captives: half the recruits loot deals (D-1099 point 11, the designer, verbatim: "lets put captive tickets per game to be half of mercs for now"). relic tickets (D-1178; were Materials): the relics the Effectiveness split's anchors put in the slots from T1 (was the Forge's tier), refilled at each anchor's star, less the ladder's (140 a game). Round 2: recruit 0.0024, captive 0.0041, Material 0.099 (balance-numbers.md "loot"). With gold drawn inside a lootbox (D-1099 point 20) the boxes no longer force tickets.
- **Not in loot**: finished relics (only the Prestige ladder's first relic prize; later ones give relic tickets, D-1097 point 3, D-1178), battle items (D-1092), the Prestige ladder and events (outside the loot, D-1097 points 4, 5). A merc's XP is never budgeted (D-1097 point 6).

## The values loot reads

- **Items**: a level each, the value the easy quest's whole reward at that level (D-1097 points 8, 15): [currency.md](currency.md) "Values". Every item with several stars has half stars (point 25), a half star's level the rounded mean of its neighbours' (Claude's). Raises 2½★ to 5★ on the star cap's levels (D-1097 point 25); Skill XP's XP and value x5 (point 32); the starless items one fixed star (D-1097 point 20).
- **Recruit and captive tickets**: 10 + 22.5 x (star - 1) gold, rounded ([captives.md](captives.md)).
- **Relic tickets** (D-1178: were Material tickets): the budget sets the value, shown as Value stars ([relics.md](relics.md) "Built": `P.relic.valueRows`, from the paper's quest rewards).
- **Goods**: their home value.

## The lootbox (D-1099)

- **Its star comes from the rarity draw** (the Lootbox row's cell), **its worth is all the budget left / 0.9**, and it is **opened the moment it is won** with a gacha reveal; it is never held (D-1099 points 1, 8).
- **No value swing**: its contents are a loot pull on its worth (D-1099 point 2), no box inside. **A box a reward deals draws its contents at its source's odds and Gold chance** (D-1100 points 14, 28: an easy box stays Common or Uncommon); a box with no source (the Prestige ladder's) draws at the base odds with the star raising their rarity, (1 + IR) x 1.635 a half star (1★ +0% to 5★ +5,000%, capped at Mythic), and no Gold tier (Claude's: nothing fits is still gold). **A box holding only gold shows as a Gold box** (its lowest flair, D-1100 point 28).
- **The reveal opens like the ticket reveal** (D-1099 point 28): the box and its star first, then the findings as face-down cards turned over in a rising rhythm, the best last after a build-up; each card's flair follows its own rarity word (Common 1 star, Uncommon 2, Rare 3, Epic 4, Legendary 5, Mythic the top one; Claude's mapping, point 3), the build-up longer for an Epic or better.
- **Boxes come only from loot and the Prestige ladder**; a few added rungs give boxes, each worth a bonus pegged to the economy where the paper reaches that rung (D-1099 point 4). Built as box rungs between two ladder rungs (`P.prestige.ladder.boxes`: after which rung, its star, its worth; its Prestige midway, Claude's), so the main ladder's places, cycle and manpower are unmoved; their places and worths are placeholders for the paper.
- **Where the reveal plays (Claude's):** a box opens the moment it is won (its contents given at once); the reveal shows each box of the week once, on any screen but the run's playback (a quest's boxes on the Reward screen), before the report's popups. The text UI prints the opening with its stars and contents.
- **A box's gold** (what no row took inside it) comes home with the quest's gold (Claude's), or is paid at once from a request or a rung.

## Other sources on the same rules (D-1099)

- **The Inn and the Captive Market**: their ticket's increased rarity = `P.roster.ticketIrPerWp` x the staff's work before Effectiveness (the workers' W summed) x the building's Effectiveness bonus (D-1099 points 13 to 15; the designer, verbatim: "just smooth it out so the formula is just simple like WP * effectiveness * [fixed number] for the rarity", then "we want most of the good recruits to be from lootboxes / quests. so lets aim for 300% at 21"). k = 3 / (11 x 1.05) = 0.26 from the Lv 21 row (one worker's base WP, the no-toggle buildings' Effectiveness), so +0 / 9 / 39 / 111 / 300% at Lv 1 / 6 / 11 / 16 / 21 (E-0382 step 4). No cap, read on the recruit or captive row (captives.md "Built").
- **A lean: the leaned row weighs 4 plain rows** (D-1099 points 6, 17, 22; D-1103 point 1070, the designer: "make it 4x", was 3): each ticked kind's row weighs `P.loot.leanMult` x max(1, its own weight) (4, a plain row's weight 1 x 4; a row fitted heavier than 1, the relic row, x 4 its own, so a lean never lowers a row, D-1103 point 1075; whatever the row's own fitted weight); the War Room's tier-4 Super lean upgrade ("Spymaster") makes it `P.loot.superLeanMult` (8, D-1103 point 1078; was 5). The Broker's Hall's lean is the same leanMult (4). The paper's counts are at no lean: a lean is the player's choice that moves value between rows, not WP.
- **A skip: one kind out of the board's rewards** (D-1103 point 1116, the designer: "at T2 war room, also unlock for quests the abilityt o disable rewards. can only disable one. the "probability" is spread over the rest."): from the War Room's tier 2, beside the leans, the player may skip one kind (Gold, recruits, captives, relics or goods; `s.quest.target.off`). Its loot row is out of every draw of the board's quests, so a draw at a tier where it sat goes to the other rows there in their weights; a skipped Gold means no Gold draw (the card's gold half stays). A skipped kind is no longer leaned; ticking it again un-skips it.
- **The Contracts Office's requests** (Supply; the Relic buyer is gone, D-1096 point 8, D-1178; the Captive buyer went to the Broker's Hall, whose requests pay the same way at their difficulty's rarity) pay half their price in gold and the other half as a loot pull, stamped when the offer is dealt; an offer has no difficulty, so its loot reads easy's cap and increased rarity (Claude's). A Merc loan's fee stays gold.
- **The unlocks** (point 7): the table's column, with items and lootboxes always.

## Open

- **Built from the paper (E-0382 step 4):** the box rungs (`P.prestige.ladder.boxes`): a box of each star at the key table's star rows (Lv 1 / 6 / 11 / 16 / 21), after the last rung the paper pays by that level, each worth a week of progress there (D-1099 point 23): 19 / 218 / 496 / 2,319 / 5,666 gold. The ladder keeps its first two recruit prizes (D-1028); every later recruit prize is a box (D-1099 point 25, `P.prestige.ladder.prizeBoxes`: worth a week of progress where its rung lands, its star by that level's tier row), 20 a game.
