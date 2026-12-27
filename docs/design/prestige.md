# Prestige and research
Prestige is a level the base holds, earned from Prestige buildings and many small sources; research and upgrades hold part of it, and a shortfall dims the newest first.

Every number on this page is a starting sketch that testing may change (D-0321). Week order: [loop.md](loop.md). Building cards, Jobs, toggles, goods and the relic-slot upgrade: [base.md](base.md). Relics and their score: [mercs.md](mercs.md). The Research screen and its text view: [ui-ai.md](ui-ai.md).

## Prestige is a held level

- **Prestige is a level the base holds, not points spent,** as Song of Syx's knowledge (D-0292).
- **Research and upgrades hold Prestige while they stay on.** Costs add up: options of 10, 20 and 30 need 60 held to keep all three (D-0292, D-0307).
- **The bar shows three numbers:** held, in use, and free (held minus in use) (D-0307).
- **Prestige is the key driver of the game; early on, merc levels are.** The two feed each other: Prestige unlocks more things, more things raise Morale and levels, levels take harder quests, and those bring more Prestige (D-0292). Spine: [loop.md](loop.md).
- **Every quantity is weekly:** Prestige held is recomputed each week from what the base has and did that week (D-0300).
- **Prestige opens with the Library.** Until the Library is built, the Prestige bar and the Research screen stay closed (D-0300, D-0307); the text UI's Research still lists the builds then, with the rest marked closed (D-0453 build).
- **Prestige is ultimately limited, so unlimited upgrades never cost it** (the designer, D-0453): a production good's gold levels cost none up to +55% (6 levels), then 49 and 25 more a level, the late game's Prestige sink (D-1103 point 3033, built). **No Job slot costs Prestige on any building** (the designer, 2026-12-25: "job slots dont cost prestige anymore"; D-1103 point 2533). No other building's gold level costs any (point 1635). **v6: only production upgrades cost Prestige, and their gold levels too, a small amount, as the late game's sink** (point 3023; [FT-153](../future-todo.md)).

## Approved next iteration — pending the staged feature/balance work (D-0363)

Prestige itself is the visible opening aspiration, with a reachable next milestone. Opening story/sequence presentation is after v5 (D-0365). Library helps satisfy that aspiration; a construction checklist does not replace it. Blanket standing-building Prestige is removed (D-0363; `P.prestige.perBuilding` 0, E-0101). The opening's one source is the staffed Library, so the starters always include a Scribe (Lore). D-0367 authorizes the ladder implementation with thresholds and small reward quantities left to balancing; the prior irregular numerical draft is withdrawn. Achievement placement remains open in D-0364. D-0366 fixes the reward direction: first 3★ recruit ticket around week 2–3, frequent granular rewards including gold and wood, and captive tickets replacing the proposed material tickets (a captive ticket needs the pens built first, D-0428). Discuss weekly situations and supporting UI before coding (D-0367/D-0368); the ladder shipped in the night balance pass (D-0367, engine/base/ladder.ts, `P.prestige.ladder`; top bar and text header show the next rung). Rung 0 sits at 32, above a lone staffed Library (26 to 28), so the starting baseline never pays it; with the second Prestige source it pays in weeks 2 to 4, and rung 1 sits 16 beyond the normal step so a source's lump does not sweep the early rungs (D-0424, E-0102). V5 focuses on that core reward progression, with contextual guidance also deferred.

## The ladder: small rungs and big prizes (D-0426 item 4)

**Every rung also raises the overall manpower limit (D-0815, built 2026-11-16):** the limit is `P.prestige.manpower.base` + the manpower of every rung paid (at most +1 a rung, D-1103 point 1052: a bigger step is spaced over the rungs before it), each rung's own number in the rung table (`P.prestige.ladder.rungs`: [the Prestige held it needs, the manpower it adds]; the balancer fills it so the rungs paid by each level give the key table's manpower; starting values base 8 and 0.4 a rung, D-0847) (mercs + 0.5 a thrall, D-0843; a soft cap: over it only the limit's worth of units works, the rest idle, D-0839, D-1242; [base.md](base.md) "Housing"). Fame is what lets a company grow: there is no other upgrade for it, and the ladder (each rung dearer, no last one) is its soft cap. Each rung's line says "+0.4 manpower limit (to N)" beside its prize in both UIs (the top bar's next rung, the Prestige screen's next rung and rung marks, the text UI's Prestige list); reaching a rung reports the new limit ("The manpower limit rises to 8.4.", and a line on the rung's popup).

D-0426 item 4: "The Prestige ladder (D-0366/D-0367, D-0422) is where the big prizes (a 3★+ ticket, a relic) land at known milestones; quests give the small frequent rewards." The build (Claude's reading; every number `P.prestige.ladder`, the balancer's):

**The ladder's principles** (D-1103 points 1358, 1359; the designer: "prestige rungs should be DERIVED from the core balancing table, not the other way around", "do record the principles behind designing the tiers so i dont have to keep repeating this"):
1. **The core table is the source, and a Prestige tier IS one of its rows** (D-1103 points 1603, 1606). Tier N is row N: its quest level is N, its Prestige is what the table holds at Lv N (half a level early), its manpower climbs to the row's, its rewards are worth a share of the row's week. All of it is derived (derive.mjs `standingRungs`, `rungs`); change the table and the ladder follows, never the other way round.
2. **A main rung at every +1 of the manpower limit,** at the Prestige the table holds when its manpower reaches that step ("PUT each level increase by the core balancing table as a prestige tier"). Manpower changes are level changes, so the main rungs mark the table's growth. The start is the table's (5); there is no early plateau.
3. **The big rewards are on main rungs only:** the prizes (relic, captive, recruit in turn, from the first main rung after the recruit's), the skill raises at the star caps' cusps, the rare copies. Where each lands inside its tier is item 6's: the best on the tier's first rung.
4. **Sub rungs between main rungs carry the small rewards** (potions, Skill XP, boxes, orbs). How many is Claude's ("a reward about every 3 weeks is w/e and up to u"): `SUB_RUNGS`, the same count in every span.
5. **The gaps never shrink.** Reading down the ladder, each rung's Prestige step is at least the one before ("the delta never decreases"). The main prices are made convex (never later than the table), and the subs are spaced evenly.
6. **Thirty tiers, one a quest level** (D-1103 point 1603): tier N starts on the first rung whose landing level rounds to N (tier 2 on the first rung, tier 3 on the first recruit's), has its own name (the scenario's) and makes the quests Lv N; 22-30 are locked until the late game is designed. Each new tier has its event, queued one a week, which brings the tier's big prize (point 1604); the gift is the tier's best prize (a person or a relic before a lootbox) with every rare item of the tier, and the tier's first +1 manpower; its second +1 sits nearest the tier's middle (points 1606, 1607; ladder.ts `plan`). Its two events a region are `data/tier-events.json` (E-0539). The page: https://claude.ai/artifact/HUA39j3zZ42P8MnWPbVQB5.
7. **Manpower past the table (T5's 40)** sits on a main rung at the designer's Prestige (`MANPOWER_BEYOND`, points 1360, 2874: the table itself reaches 39, and the ladder still ends at 40), beyond Lv 21's reach; prize only.
8. **The first recruit has its own rung** (point 1362, the designer: "the one that gives you a 4* recruit at start should be its own prestige tier too, something you get at week 3-4"): the 4★ recruit Unknown (`firstStar`) on `P.prestige.ladder.recruitRung`, paid in weeks 3-4 (`RECRUIT_WEEKS`); its span takes one more sub rung (no gap shrinks: it is the first span), the recruit on the one nearest the Prestige held at week 3.5. It also carries the first +1 of the manpower limit (point 1365, the designer: "move the +1 manpower limit to 18 from 12. the first one is wonky its fine"): the one main rung off the table's place, and its prize is the recruit (it deals none of the relic / captive / recruit cycle); the rung it left (◆12) is a sub rung.
9. **Paper first:** derive.mjs writes the rungs and standings, E-0406 rescale.mts places the rewards; no benching.

- **A small rung's reward** (D-1103 point 333, E-0406; was a draw by rarity, D-0994): a fixed table, `P.prestige.ladder.rewards` (balance.md R87). The raises sit at the star caps' cusps (Raise attack skill 2½★ to 5★ at the cusp, Raise any skill 2★ to 5★ a level after), with 12 rare copies (attribute trades, rerolls, annuls, Add a skill). There are 18 healing potions, two of each star, from the level quests start dealing that injury. The rest is Skill XP of all three forms and gold, two to one, sized by the company's week. A specific Skill XP item's skill comes from the rung's own stream, so the next rung names it ("Crafting XP 1★ (Uncommon+, 38 gold)") in both UIs. An item is kept before the Warehouse stands ("kept until you build a Warehouse"; [currency.md](currency.md)); a gold rung pays its gold at once.
- **The first relic prize** pays a relic dealt a Type some room or cell asks for, so it has a place to go; it opens no slot (D-1022 removed the equipped slot D-0799 opened here). **Every later relic prize pays a Material** at its star, for the Forge (D-1027, the designer: "while the first one award relic, subsequent ones should award material instead. first one is relic because by time of recieivn git, i think player have not unlocked the Forge."); one reached before the Forge stands pays a relic.
- **The prizes cycle relic, captive, recruit,** at 3★, rising ½★ each full round of the three, up to 4★. No prize but the later relic prizes is a Material (D-1027; before it D-0366 swapped the material tickets for captive tickets, "materials remain a later chase"); Materials otherwise come from rare quest drops once the forge is open (the Smithy's Relic forge upgrade, D-0799; D-0443, amending D-0442 item 8). A recruit or captive prize is an Unknown at the roster's median level (from `prestige`); a relic prize is a finished relic (a Material struck as an unaimed forge with no picks: expected Craftsmanship its star, no gold, no Smithy), in a Type an empty slot asks, so it can be placed at once.
- **Gated prizes:** a captive prize pays a recruit Unknown at its star while no pens stand (D-0428). **The first two unit tickets are recruits** (D-1028, the designer: "first two tickets should be both recruits i think, recruits are in high demand early on"): the recruit rung's and the first prize ticket (the first captive) pay recruit Unknowns, pens or not. The top bar shows the fallback and why.
- **What shows:** the top bar (GUI) and the text header name the next rung and what it pays; while the next rung is a small one they also name the next prize and its Prestige. A prize gets its reveal moment in both UIs (quests.md "Rare finds").

## Where Prestige comes from

- **One system with Morale:** a Prestige building earns from the same four kinds of source as a need building: built things (tiers and upgrades), services (Jobs), relics (its one relic slot), and goods consumed (toggles) (D-0300).
- **Prestige leans on people and relics; consumption is light** (Morale is the consumption-heavy one) (D-0300).
- **No Prestige for owning an upgrade** (D-0606, the designer: "the blanket prestige rule should be removed"; was 1 for every upgrade owned, rooms included, D-0292, D-0308, as D-0363 removed the one for every building). Every relic placed adds a little, anywhere in the base (D-0292, D-0308); an upgrade adds Prestige only through what it does to a Prestige building's output.
- **A price change reaches a running game** (D-1103 point 2891): as a save loads, each upgrade already bought holds today's Prestige price.
- **The Gate gives Prestige by itself** (D-1103 point 1826, built 2026-12-20): the fort's gate stands from the start in the ground floor's middle, with no Job, toggles, Effectiveness, gold levels or T5 upgrade, and never moves. Its tier gives 10 / 20 / 30 / 40 Prestige in all (`P.prestige.gate`; 10 / 20 / 70 / 230 until D-1103 point 2738), and its step to a tier is the last buy of that tier, in that tier's materials (bricks and iron, steel and glassware, machinery and hardwood), so a company starts with 10, five T1 purchases' worth, and pulling its one Prestige worker out early leaves it no longer short. The ladder, the box rungs, the raids' start and the purchases' holds count it in (balance.md R130). It is not the "first Prestige building": the other buildings still wait for a staffed one.
- **The bulk comes from the eight Prestige buildings.** Each runs on the building card: output = Σ workers [W(skill) × (1 + worker mods)] × (1 + building mods), W read at the skill's effective level, its attribute counted; tiers, active toggles and the relic are building mods (D-0302, D-0303, D-0325). Its output counts as Prestige.
- **A Prestige building holds Prestige only through its workers' work** (D-0666, the designer: "i thought we agree that prestige buildings should NOT have wp without workers?"; replaces D-0500's standing sliver and D-0300's part per tier): with nobody working it has no work and holds no Prestige (the Library still opens research and Prestige once built). A tier step pays no ◆ by itself: it gives its small Effectiveness and what it opens. A merc away on a quest leaves its slot idle that week (D-0320).
- **Each worker counts the same wherever they work** (D-0665, the designer: "each worker should roughly give the same amount of prestige?"): no division by the Job's places. A building with more places holds more because more hands work there; a one-place building grows through its Effectiveness (tier steps, toggles, a relic, gold levels) and its unique bonus.
- ~~Every Prestige building gives the same total when maxed~~ (D-0300; overturned by D-0665: a building with more places holds more).
- **Spreading is the best path, but not by much:** maxing each tier in every building before moving up earns the most Prestige for the cost; rushing one building lands a little below, never above (D-0300).
- **A toggle the week's stock can't cover does not run,** and its Prestige is missing that week (D-0308).

## The eight Prestige buildings

All take the building shape: tiers 1–4, one Job, one relic slot, toggles at tiers 2–4 (one good each, none at tier 1), and a unique bonus (D-0300, D-0303). The ledger's cards are the source; the build ports them (D-0323).

Their Jobs, toggles and bonuses: the Production Chains page's Buildings tab (https://claude.ai/artifact/Lvj5kjWmbtN85Yg2YMHoZq#buildings), the only source (D-1135).

- **The Tournament Grounds replaces the Armory** (D-1103 point 1191): a Marksman (Ranged, the one skill no Job used) shoots for the gentry; it keeps the Armory's goods (oil, buckles, armour) under its own toggles (Waxed Bowstrings, Quivers and Bracers, Champions' Mail) and wears the Armory's art until its own is made.
- **The unique bonus is a background Effectiveness bonus** (D-0300; D-1103 point 1189, the designer: "just as a 'feels good' mechanic", "it should be a background effect and the game notifies that exactly"): Effectiveness + 30% x a share of the company, 0 to 1, against its most at the end of the game (read from the params): Library, Prestige spent / the ladder's last row; Garden, kinds of goods made this week / every good a base can make; Guild Hall, mercs / the end's manpower limit, and Colosseum, thralls' manpower / the same, each at +60% so the two sum to at most +60%; Museum, the Value stars of the relics held / (the end's manpower limit x the top Value star); Salon, every faction's favour (each to its top step) / the factions x the top; Zoo, average Morale / the Morale Lv 21 asks, or thralls' Terror / Terror's, whichever is higher; Tournament Grounds, average level / 25 (20 the soft cap, 22 reasonable). The balance table counts half (+15%) at T4, out of the Prestige buildings' gold levels.
- **v6 changes eight of these** (all but the Library and the Zoo) and adds the Bestiary: [FT-149](../future-todo.md).
- **The Museum displays the company's history** (D-0300).
- **The player picks which Prestige building to research first,** by playstyle (D-0300).

## Seeing the sources (D-0353)

Click Prestige in the top bar during planning, or open Prestige from Base. The menu shows held, in use and free, plus a source table for standing buildings, enabled upgrades, placed relics and contributing Prestige buildings. Current sources are the last recount’s snapshot; the Expected column uses this week’s staffing, upkeep and quest absences from the shared home forecast. Source display rounds to one decimal; held rounds down after the sum. Source groups expand to named buildings, enabled upgrades and placed relics; Prestige-building rows expand to tier/effectiveness, Job work and unique bonus portions (D-0354). Buildings standing starts expanded. Details are saved at the same recount as held totals. Older snapshots without sufficient detail show a dash in the current column until recount; expected details are immediately available. The text UI has the same fully itemized `prestige` menu.

## The Library

- **The Library is unlocked at the start and is the first thing built** (D-0300, D-0307).
- **Once built, it opens Prestige and the research tree,** with no tier and no worker needed. Staffing and upgrading it only add its own Prestige, like any Prestige building (D-0300).
- **Its Scribes need a worker to earn;** the unlock does not (D-0300, D-0303).

## The research tree

- **Research costs only Prestige and only unlocks.** A researched building is then built with goods and gold, no Prestige (D-0307).
- **A tree, not tiers:** each research node is a building and needs its parent (D-0307).
- **Five sections:** Morale, Captives, Production, Prestige, Quest. The sections are unrelated: a need's goods may come from a building not yet researched (D-0300, D-0307).
- **Section edges** (D-0307; ✓ = owned at the start):

| Section | Tree |
|---|---|
| Morale | Dormitory ✓ → Mess Hall, Tavern, Bathhouse (the three mandatory needs, any order) → Laundry, Infirmary, Common Room (each needs all three; D-1103 point 1029) |
| Captives | Prison (thrall cells, the pens) → Training Pit → Torture Chamber, Pillory Hall or Watchtower (Control, any one; D-1103 point 1788) → Captive Yard (Wellbeing), Thrall Mess, Discipline Yard (D-0428, D-1063; D-1103 point 1225) |
| Production | Farm ✓ → Tailor, Kitchen, Pasture, Alchemy Lab (D-0574: the Icehouse, Pyre and Ritual Site merged into the Laboratory) |
| Production | Work Yard ✓ → Hunter's Lodge, Smithy (→ Laboratory), Workshop, Mine, Shrine (D-1103 point 1208: its charms are carved wood) |
| Prestige | Library (unlocked, built first) → Garden, Guild Hall, Museum, Tournament Grounds, Salon, Zoo, Colosseum |
| Quest | War Room ✓ → Market; Inn ✓ → Training Ground |

- **Morale: the three mandatory needs come first.** Mess Hall, Tavern and Bathhouse are roots under the Dormitory; the Laundry, Infirmary and Common Room stand behind them, each needing all three (D-1103 point 1029, the designer: "for morale the other buildings are \"behind\" the core three buildings: mess hall, tavern, and bath house (they are the mandatory needs)"; was six equal roots). Researching a need unlocks its core building; a need gives no Morale until then, though the rations of the five needs but Entertainment are drawn from stock from week 1 (D-0300, D-0307, D-0449, D-0451, built). Food alone gives negative Morale at zero, so the Mess Hall is the natural first research: [base.md](base.md) (D-0307).
- **Morale and Prestige sections ramp:** their nodes are peers, and each one costs more than the last one bought, whichever it is (D-0307).
- **Production follows first use:** a building follows the one that makes its first input, and costs more the later the tier its goods are first used (D-0300, D-0307).
- **Costs grow no faster than the base's Prestige can** (a linear ramp, never exponential) (D-0292, findings E-0013).
- **Research costs** keep the mock's shape: Morale and Prestige a base plus a step per node bought in that section; Captives, Production and Quest a base plus a step per depth plus 1 per node already bought there (D-0307). The numbers: [balance.md](balance.md) "Prestige cost".

## Each building's own tree

- **An owned building opens its own mini tree** (D-0307, D-0320). **Research is the one screen that buys every node** (D-0453); the building card shows its status, tier and Jobs and links to its place on Research, with no upgrade list of its own (D-0453, D-0462).
- **The Research layout (D-0462, from the E-0122 mock, approved by Claude on the designer's delegation, D-0454; built in stage U2):** one screen, no tabs, no zoom. A sticky toolbar (Prestige held · in use · free, gold, next week's projection, Open all / Close all / Hide bought); a collapsible outline: the relic-slot node, then the ledger's six groups (the "Prestige" group labelled "Prestige buildings"), each with "built · can buy" chips; in a group every building in research order, a same-group child indented under its parent; locked, short and disabled reasons inline; last a "Prestige in use" row with Disable/Enable. An open building shows, in order: its tree by tier (tier columns "Opened by Build" to "Opened by Tier 4" when the outline is wide, nested tiers when narrow; tiers a step away fold into "Opened by Tier N: k more node(s)"), then "Unlocks" with its child buildings. Text UI: `show research`, `show research <building>`, with the same buy ids. (Research-screen.md's layout, D-0491, replaced this outline; the gold levels sit in each building's gold row there, D-1018.)
- **Build is the root** (goods and gold, no Prestige). **On a production building** the tier steps, yields (goods), toggles and special upgrades (battle item supplies, the T5 upgrade) cost Prestige plus goods and gold; Job slots cost no Prestige, gold levels only past a good's first +55% (point 3033). **Every other building's nodes cost goods and gold alone** (point 1635). Card contents and material costs: [base.md](base.md).
- **Tier nodes chain** tier 2 → tier 3 → tier 4; each opens that tier's nodes (D-0303, D-0307).
- **Repeatable nodes:** a Job-slot node is bought again and again up to its max, and shows its count (D-0307); a Dormitory room or a Prison cell has no max: past the top tier's cap each costs `P.base.extraRoomGrowth` (2) times more, compounding (D-0809 point 3).
- **A node shows the cost of the next copy only,** never a running total (D-0307).
- **Prestige per node** keeps the mock's shape: tier steps and other nodes by tier (D-0307). A Job slot costs only goods and gold and holds no entry (D-0455, point 2533). The numbers: [balance.md](balance.md) "Prestige cost".

## Spending and shortfall

- **The in-use list:** every Prestige-paid thing (research and every building upgrade) sits in one list, oldest first, each line with its cost (D-0307).
- **Buying needs free Prestige:** research or an upgrade whose Prestige the free amount can't cover is refused (D-0308); a cost of 0 is always covered (D-1101 point 7).
- **Shortfall scales Morale and Terror (D-1103 point 1291):** the designer, "the negative prestige penalty doesnt really work well. i think instead of making the upgrades inactive (probably way too complicated), we have to think of anohter better way" / "probably just the usual: morale/terror penalty" / "i think just do it like how terror is scaled off control vs defiance". While the Prestige held is below the Prestige in use, every merc's Morale and every thrall's Terror (when above 0) is multiplied by held / in use, as Control / Defiance scales Terror (D-1063); the Morale breakdown shows the cut as a "Prestige short" row. A week on grace (point 612) is not short. Nothing dims any more: every upgrade bought runs at full (this replaces D-0292's and D-0308's dimming and point 1037's shield).
- **No Disable (point 1291):** the designer, "Remove Disable": every upgrade bought stays on, and nothing refunds goods or gold (D-0307, D-0308).
- **v6 will let the player undo a purchase that costs Prestige (D-1103 point 2533, FT-130; not in v5):** everything but a tier increase and a goods unlock; an undone toggle can no longer be used, the Prestige it held comes back ("its a way to prevent death spiral"), the gold and goods do not, and buying it again is free. It takes the place of "Remove Disable" there.
- **Only production costs Prestige (D-1103 point 1635):** the designer, "only production should cost prestige." A gatherer's or a workshop's upgrades hold ◆, 3 / 10 / 26 / 49 by tier (3 / 9 / 22 / 45 before point 2874); **no build does (point 2793, the designer: "remove PRESTIGE COST from building any buildings. move it to the upgrade costs"; built in v5, point 2839)**; every other building (Prestige, Morale, thrall, quest and trade, the Embassy, the Inn, the training grounds) is built, upgraded and gold-levelled for gold and goods alone (`costsPrestige`, base/tree.ts). An entry bought while it still cost some counts nothing in use. Gold levels cost ◆ only at production, past a good's first +55% (point 3033). Every building still waits for the first Prestige building, whatever it costs (D-0352, D-1103 point 557). It replaces the lists of points 1267, 1289 ("otherwise they can lock you in a death spiral"), 1447, 1482 and 1634.
- **The Warehouse holds none either (D-1103 point 1482):** the designer, "warehouse shouldnt cost prestige". It joins `PRESTIGE_FREE`.

## No reward for micromanagement

- **Relics move freely between slots,** and nothing pays the player for rotating them (D-0292).
- **Before a move, the game shows which entries would lose efficiency** (D-0292).
- **The game shows ahead whether Prestige or stock will run out** (D-0308).

## The starting base

- **Built at the start, tier 1:** only Dormitory, Work Yard and War Room (D-0349).
- **Unlocked, not built:** Library only; encourage it next. Farm and Inn require research (D-0352).
- **Not free:** the Mess Hall and every need building are researched (D-0307).
- First weeks: [loop.md](loop.md).

## The mock

The section below describes the first Research mock (D-0307), whose tree data the build ported. Its screen shape (section tabs, a node canvas, a side column) is replaced by the D-0462 layout above.

- **docs/research-mock.html is the tree's data, and was the first screen shape;** the build ports its data (research.json) and builds the screen from it (D-0307, D-0323).
- **Shape:** a Prestige bar (held, in use, free, gold); section tabs; a left-to-right node tree on a scrolling canvas; a side column with the selected node (cost, "in use after", a shortfall warning per entry it would dim, Buy, Disable/Enable) and the in-use list. An owned node opens its building's tree in the same canvas, with a breadcrumb back (D-0307). The mock lets Buy run into a shortfall; the build refuses it (D-0308) and keeps the dim warning for relic moves and next week's projection.
- **Its data:** each section's nodes (building, parent, subtitle, owned at start) and a ramp flag; hand-drawn trees for the Farm, Mess Hall and Dormitory; a generic tree (Build, repeatable Worker slot, tiers 2–4 each with Effectiveness) that other buildings replace with their ledger card (D-0307). Stale in the mock, not ported: the Dormitory's Bathroom and Hearth (housing has only room and room-relic upgrades, D-0300), the Mess Hall's own relic node (one global relic-slot upgrade, D-0303), and the demo state (80 held, a sample in-use list).
- **Text view:** the same screen as text, with the commands research, open, buy and tab (disable and enable gone, point 1291) (CLAUDE.md, D-0320).
- **The mock's numbers are placeholders;** the balancer sets them (D-0307).

## Not in v5

- Tier 5 (the postgame) for every building and need (D-0303).
- Custom Prestige mechanics, such as a Zoo that collects animals (D-0300).
- More Prestige upgrades beyond the toggles (D-0303).
- Faith and temples (D-0300).
- Relic auto-placement (D-0300).

## Open details

- **When Prestige is counted:** at End week, after home work, held is recomputed from what ran that week (Jobs staffed, toggles run, relics placed); efficiencies are set from it for the next week. Buys during the week check free Prestige against the last held value. The Research screen and End week show next week's projected held and the entries it would dim (Claude's reading of D-0292, D-0300, D-0308). A shortfall dims the week it is counted: if the week's staffing (that projection) holds more, its dims lift before home work, so a worker back from one quest does not dim a second week; held itself is still the recount's (Claude's reading, E-0039 round 5).
- **Small sources:** none from relics (D-1103 point 1260, the designer: "yes remove it wtf."; a relic placed gave its star before) or upgrades owned (D-0606); numbers in [balance.md](balance.md) "Prestige". The starting base alone covers the Mess Hall research and the first Prestige research (Claude's reading of D-0292, D-0308).
- **A Prestige building's size** (D-0665, D-0666): ◆ = Prestige a point of work × the building's work (the workers' work × its Effectiveness) + its unique bonus ([balance.md](balance.md) "Prestige"). The bonus needs the Job staffed, scales with the building's efficiency and is never more than the rest (Claude's reading of D-0300, D-0302). Unstaffed it holds nothing. The building screen prints the sum in the open (D-0664).
- (Gone with dimming and Disable, D-1103 point 1291.) **Efficiency on a building:** an entry's efficiency scales what that entry unlocked (D-0292). A building runs at its research entry's efficiency, which multiplies all its output (goods, Prestige, service, quality). An upgrade's efficiency scales its own node and the nodes after it: its mod (effectiveness, tier step, toggle), its need item's points and its tier's Prestige part; at 0% the upgrade and everything after it go dark, as Disable does (D-0307), and the building's older unlocks run on. So a shortfall dims the newest unlocks, never a whole building through one cheap upgrade (Claude's reading of D-0292, D-0307; 42 short once switched off the Mess Hall, Infirmary and Laundry through their last tier steps and took every merc's Morale to about 0).
- **Enable order:** a re-enabled entry moves to the end of the in-use list as the newest, so enabling never dims older entries (Claude's reading of D-0307).
- (Gone with dimming and Disable, D-1103 point 1291.) **Disabled parent research:** child research already bought stays on; a dark parent only darkens its own building (Claude's reading of D-0307).
- **Library bonus stat:** "Prestige spent" is Prestige in use (Claude's reading of D-0300).
- **Tier and relic nodes:** a tier node is that tier's effectiveness upgrade (the mock's separate Effectiveness node merges into it), and the relic-slot upgrade is one Research node, a root in the Production tab, open once any building reaches tier 2 ([base.md](base.md); Claude's reading of D-0300, D-0303).
- **Dormitory and Prison trees:** rooms and cells are repeatable nodes, plus the room-relic or cell-relic node; costs as any upgrade ([base.md](base.md); Claude's reading of D-0300, D-0307, D-0318).
- **Section gates:** every section is open from the start once the Library stands (Claude's reading of D-0307). Captive tickets appear only once the Prison and its pens are built (D-0428, D-1063).
- **Bonus size** (D-1103 points 1188, 1189): the principle (the designer): "this is NOT the main way to gain prestige, it is an added bonus"; at most +30% Effectiveness (additive, so about +10% net late), the Guild Hall and Colosseum +60% between them, never more: both read the end's manpower, or the roster's whole manpower when that is more (D-1103 point 1262, the designer: "guild hall AND colosseum combined will never exceed 60% right? thats the principle"), so a merc-heavy company gets it from the Guild Hall and a thrall-heavy one from the Colosseum.
- **Held is whole and lit** (build): held rounds down to a whole number; a disabled upgrade adds no small-source Prestige, and a relic counts only in an open slot (Claude's reading of D-0292, D-0307).
- (Gone with dimming and Disable, D-1103 point 1291.) **Dark tiers and slot copies** (build): a repeatable node's copies that opened at a tier go dark while that tier step is disabled (Claude's reading of D-0307).
- **Relic-slot node price** (build): ◆3 plus a tier-2 node's goods and gold (Claude's reading of D-0300; balance.md).
- **Relic efficiency** (build): a relic works at its slot node's efficiency: the Relic slots node for a building's slot, the housing's relic node for a room or cell; its Prestige, building mod and room Morale scale with it (Claude's reading of D-0292).
- **Relic-move warning** (build): the warning projects the move whole: what the relic adds to a Prestige building's output and the Museum's bonus (Claude's reading of D-0292).

## Core gaps

None.

## Build checklist

1. Prestige held is a level recomputed each week, never a currency that accumulates (D-0292, D-0300).
2. The Prestige bar and Research are closed until the Library is built; once built they open with no worker and no tier (D-0300, D-0307).
3. Research costs only Prestige and builds nothing; a researched building still needs Build (goods and gold, no Prestige) (D-0307).
4. A research node can be bought only when its parent is owned (D-0307).
5. A production building's nodes past Build cost Prestige plus goods and gold, but never its Job slots, and its gold levels only past a good's first +55% (D-1103 point 3033); other buildings' nodes cost no Prestige (D-0307, D-1103 points 1635, 2533).
6. Research and upgrades can be bought only when free Prestige (held minus in use) covers the cost (D-0308).
7. The in-use list holds every Prestige-paid entry, oldest first, each with its cost, efficiency and a Disable switch (D-0307).
8. With held below in use, the newest entry's efficiency drops in proportion to the shortfall; 6 short on a 30 entry gives 80% (D-0292).
9. A shortfall larger than the newest entry's cost sets it to 0% and carries the rest to the entry before it (D-0292, D-0308).
10. Disable keeps the entry built, sets it dark and frees its Prestige; Enable needs free Prestige for its cost and takes no goods or gold (D-0307, D-0308).
11. Disabling research darkens its building; disabling an upgrade darkens it and everything after it in that building's tree (D-0307).
12. No action refunds goods or gold (D-0307, D-0308).
13. Repeatable nodes can be bought up to their max, show their count, and show only the next copy's cost (D-0307).
14. Morale and Prestige research ramp: each node bought in the section raises the price of the next, whatever the order (D-0307).
15. The six need buildings are equal children of the Dormitory, and none is owned at the start (D-0307).
16. The starting base owns only Dormitory, Work Yard and War Room; Library is unlocked but unbuilt; Farm and Inn require research (D-0352). Encourage the Library next (D-0349).
17. The research edges match the section table on this page (D-0307).
18. Each of the eight Prestige buildings has the Job, slot count and tier 2–4 toggles in its table row; tier 1 has no toggle (D-0300, D-0303).
19. A Prestige building with no worker in its Job gives no Prestige from it (D-0300, D-0303).
20. A toggle the week's stock can't cover does not run and adds no Prestige that week (D-0308).
21. Each Prestige building's unique bonus is Effectiveness, at most +30% (the Guild Hall and Colosseum +60% between them), a share of the company against the end of the game (D-0300, D-1103 point 1189).
22. The Salon's unique bonus reads favour, the Zoo's Morale or Terror (D-1103 point 1189).
23. Buying an upgrade changes Prestige held by nothing unless it changes a Prestige building's output (D-0606); every relic placed adds a little Prestige (D-0292, D-0308).
24. Before a relic move, the game lists which entries would lose efficiency (D-0292).
25. Moving a relic gives no Prestige by itself (D-0292).
26. The Research screen plays fully as text: list sections, research, build, buy any built building's node, buy gold levels, open a building card, disable, enable (D-0320, D-0453).
