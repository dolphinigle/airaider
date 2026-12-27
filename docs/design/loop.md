# The loop and the week
One turn is one week: pick a quest and its squad, run the base, watch the quest, read the report, and grow the base and its mercs as high as they can go.

## What the game is

- **A turn-based RimWorld:** a colony of mercs lives at a base, works its jobs, and sends one squad on one quest a week (D-0289, D-0290).
- **Squads are built for the quest, not for everything.** A quest shows what it holds, and the player sends the mercs who answer it; the rest stay home and work (D-0289). Detail: [quests.md](quests.md), [combat.md](combat.md).
- **The pressure is growth, not outside threats** (Song of Syx): growing gets harder as the base grows. No new threats are added as the game goes on (D-0291).
- **The core is fun without AI.** Every rule runs with the AI off; the AI only adds text and picks from the engine's deals (D-0289, D-0321). Detail: [ui-ai.md](ui-ai.md).

## The goal

- **Open-ended:** level the mercs and the base as high as you can. There is no win screen and no designed loss (D-0309).
- **Early on, the goal is merc levels;** Prestige then becomes the key driver, and the two feed each other (D-0289, D-0292).
- **Losses come from injuries, dismissing and a long Food or Drink shortfall.** A merc's 4th injury kills; nobody leaves over unpaid wages or any other unmet need. Food and Drink are always-on requirements (D-0426, D-0449, built): a merc short of either for several weeks in a row leaves (Hungry or Thirsty, then warned, then gone on the 3rd short week in a row; [mercs.md](mercs.md) "Food and Drink leave"; D-0291, D-0298, D-0305).

## The weekly path

The screens run in a fixed loop: **Quest board → Base grid (End week) → Quest run → Reward → Base report → Quest board** (D-0320). Every screen also plays as text (D-0320, D-0322).

0. **The calendar (D-0426).** A 12-week year in four seasons; in winter no food is gathered, and the top bar forecasts it about four weeks ahead ([base.md](base.md) "Calendar").
0. **Start of week (D-0406).** From week 3, an event banner shows above the board and the base: one-week good and bad conditions with their numbers and an answer line ([events.md](events.md)). Nothing in weeks 1 and 2.
1. **Quest board.** Three quests: easy, medium and hard, set against the roster's Power (D-0305). The player picks one and its squad, or skips. Skipping is a legitimate choice: the whole roster stays on home jobs (D-0305). Squad size grows over the game, 1 → 2 → 3 mercs (D-0293). A merc with no battle skill may go: it does the checks and fights with its two weak abilities (D-0308, D-0331).
2. **Base grid.** The player does everything at home, in any order, then presses **End week** (D-0320). The base screens open from here: Job board, Building card, Dormitory, Prison, Pens (D-0428), Roster, Merc card, Unknowns, Needs, Stock, Market, Research (D-0320). Detail: [base.md](base.md), [ui-ai.md](ui-ai.md).
3. **Quest run.** The squad walks the quest's line of fights and checks; it resolves on its own, one event after another, with nothing waiting for a click (D-0305). A quest sent plays to its end: no Retreat (D-0730); a wipe keeps what was found plus the gold of the fights cleared (D-0289, D-0305, D-0308).
4. **Reward.** The squad's splash art and each merc's result (D-0320).
5. **Base report.** Two or three mercs' speech bubbles (skipped with the AI off), then what each worker made, then consumption and its effect (D-0320).

### What the player decides in a week

- **Which quest, and who goes** (or no quest) (D-0289, D-0305).
- **Jobs.** Jobs are standing: a merc keeps its Job week to week; on a quest it is away and its slot idles that week (D-0320). Mercs who don't quest work (D-0291).
- **Build or upgrade.** Building and upgrading are instant; there is no construction job (D-0291). Build costs goods and gold; upgrades cost goods, gold and Prestige (D-0301, D-0307).
- **Research** with Prestige (D-0292, D-0307). Detail: [prestige.md](prestige.md).
- **Needs and access:** which goods each merc gets (D-0300). Detail: [base.md](base.md).
- **Captives** (once the pens are built): keep into a pen; the Broker's Hall trains it by itself (FT-109); fully trained, sell it at its whole price at the Captive Market or fill a Broker's Hall side quest (captives.md "The rework"); or make it a thrall or win it over into a merc in its Training Pit conversion lesson (D-0428, D-1188, D-1244). Detail: [mercs.md](mercs.md).
- **Reveal Unknowns** (meet, identify), several at once, instant in game time; put an identified Material on the Forge with its order and give it a Forger; the relic is made as the week resolves ([forge.md](forge.md), D-0304, D-0320, D-0427, D-0802).
- **Market:** buy goods (D-1138): each tier the Market stands at, the goods the company has made, from the week after it first made them, and the basics from the start (D-1103 point 1294). It sells nothing back (D-1103 points 1165, 1234, 1282): relics sell in the Relic menu, captives on the pens, Unknowns on the Unknowns screen (at their floor value). Goods, mercs and recruit Strangers never sell (D-0291, D-0300). Detail: [quests.md](quests.md).
- **Rooms and relics:** place relics in rooms, cells and buildings (D-0291, D-0299). Detail: [mercs.md](mercs.md).

### How the week resolves

Claude's reading of the order (the decisions fix the screens, not the steps). After End week:
1. **The quest runs** live (no player input, D-0730) and its rewards are banked: gold, goods, Unknowns (D-0305).
2. **The squad comes home:** HP heals fully at no cost; injuries stay until treated (D-0305, D-0450). **Medicine shortage** (D-0451, built): from week 1, Infirmary or not, if every Medicine good is out of stock at this step, the wounded do not heal this week and their HP carries into next week; the Week plan and the home report say "no medicine: the wounded stay wounded". Any Medicine good in stock heals everyone fully. *D-1047 (designer: "the "herbs heal wounded mercs" mechanic should be removed."): the Medicine-shortage exception is gone; the squad always comes home whole.*
3. **Home work:** every Job's workers make their output in work points; the away squad's slots idle (D-0302, D-0320). A Morale building also stands for 1 work with nobody in it; its worker place opens at tier 2 (D-0760, D-0771). A toggle or use that the stock (or Prestige) can't cover does not run (D-0308).
3c. **The Forge** (D-0802, built): with a Material and its order on it and a Forger who worked it this week, it makes one relic from that week's work against the Material's need, pays the forge's gold, uses up the Material and lays the relic loose in the stock; the report reveals it. A Material and no Forger, a Forger and no Material, or too little gold: nothing is made and the report says why. Its dice are its own stream (the seed and the week). Prestige held is then recounted from what ran ([prestige.md](prestige.md)).
4. **Consumption:** each merc's Food, Drink, Hygiene, Clothing and Medicine rations (always on, with or without their building, at least one good kept on per need; D-0449, D-0450, D-0451, built), its Entertainment basket (only through the staffed Common Room), and each thrall's Terror basket, draw from stock; captives in the pens draw nothing (D-0300, D-0302, D-0299, D-0428).
4b. **Food and Drink leave (D-0426, D-0449):** each merc's hunger and thirst counts from what it ate and drank, from game week 1; a merc short of either 3 weeks in a row leaves ([mercs.md](mercs.md) "Food and Drink leave"). Built (D-0449).
5. **Morale and Terror** are set from what was consumed: they are weekly upkeep, not built once (D-0291, D-0300).
6. **Wages** are paid, even into debt (D-0291, D-0298).
7. **XP:** merc XP from the quest and from work; skill XP from use (D-0291, D-0298, D-0308).
7b. **Merc loans:** each Merc loan accepted at the Contracts Office pays its fee and skill XP (the loaned merc's home Job idled in step 3); Supply and Relic buyer deals were paid when accepted (D-0405, D-0418).
7c. **Level-ups:** every merc and thrall whose XP bar is full and whose Morale (Terror) meets the next level's need levels up, after this week's wages, so the new wage starts next week (D-0544).
7e. **Decay** (D-0790): after the week's making, use, wages and pay, every good in stock and the gold held lose a small share (base.md "Decay"); the report counts it.
8. **Next week:** a new board (War Room targeting applies to it; the world level: no easing for a week with no quest sent, D-1102 point 8 retired D-0750), the Inn's recruit tickets, the Market's restock, the Contracts Office's offers (dealt unstaffed, a Broker raises the pay, D-0508) (D-0303, D-0305, D-0320, D-0418).

**Prepared ahead (D-0720, D-0721, [preload.md](preload.md)):** steps 1–8 are already decided at the End week click (the run draws no input, D-0730), so the engine plays them then, on a copy, and keeps step 8's result hidden as the prepared week; the AI writes it while the player watches the run, the Reward and the report, and leaving the report adopts it. The real week still plays steps 1–7 as the player watches; only if it does not resolve to the copy's key (a safety net: nothing in play should break it since D-0730), the prepared week is thrown away and step 8 runs on leaving the report, as before. Step 8 draws from the week's own random stream, so the main stream never draws for it.

### Early weeks and later weeks

- **Early, resource weeks alternate with quest weeks;** later the player wants a quest every week (D-0291). Both come from the skip choice, not a rule.
- **Home and quests each supply what the other can't** (D-0289). The base's weekly economy stands on its own production chains; **a quest is each week's extra oomph** on top: gold, Unknowns and goods (D-0301, D-0305).

## The opening

Claude designs the opening for the prototype (D-0309). Starting numbers are sketches (D-0321).
- **v6's start of a new company: [new-company.md](new-company.md);** below is what v5 does.
- **Difficulty (FT-036, D-1103 points 906, 971 and 975):** a new company picks Hard (the default), Normal or Easy. The setting changes only the goods the needs draw (Morale's and Terror's consumption: `P.difficulty.needs` 95% / 75% / 50%; the balance paper counts 100%, so Hard keeps a 5% cushion); the points a need gives, manpower, quests and rewards stay. It can be lowered mid-game from the hold (the settings' Difficulty, or the text UI's choice), never raised. The paper counts the needs at 100%.
- **Company name (D-1103 point 1617):** a new company picks its name (an idea is filled in, 🎲 deals another) and can change it any time, on the Prestige screen or in the settings (text UI: `company [name]`). The week report's, the quest run's and the talk's AI calls get it.
- **Roster:** 3 starter mercs, Lv 1 and rolled like recruits (Claude, D-0309). The first is the player's character, rolled with a Guaranteed 4★ battle skill lean (D-0464 item 6, D-0472; was a 4★ unit) and carrying the AVATAR trait (D-1103 point 911: +2 Morale, no wage, never dismissed, never leaves over Food or Drink; the opening's paper still counts its wage), and the one sure to have battle skills (two real ones, designer: "the 4* rolls TWO battle skills"); the other two are plain recruits (no leans) and roll their battle count like any recruit (D-0331, replacing D-0298's 2 who can fight). Every starter has two abilities, weak ones filling what its battle skills leave (D-0331).
- **Buildings, at tier 1:** only Dormitory, Work Yard and War Room (D-0349). Farm and Inn require research after building the Library (D-0352). Building the Inn includes its first Recruiter slot at T1. The Library starts unlocked; automatically encourage building it next, to open Prestige and the research tree (D-0349, D-0307).
- **Needs:** Food, Drink and Hygiene draw rations from week one. Clothing draws from the Laundry, Medicine from the Infirmary, and thrall Wellbeing from the Captive Yard, starting when each room is built (D-1103 point 1006). Only Food and Drink shortages make a merc leave.
- **Gold and goods (sketch):** enough gold and wood to build the Library in week 1 and to pay about 4 weeks of wages (Claude), plus a **starting stock of vegetables, water and wood**, for the opening weeks before the Farm, a water source, the Hunter's Lodge and a linen source run (D-0452, built; sizes the balancer's, [balance.md](balance.md)).
- **The first weeks (Claude's sketch):** the starting stock covers the opening rations while the player builds the Library → researches the Mess Hall → builds it and serves the Farm's vegetables → first level-ups. One fighter takes the one-merc quests. Ticket reveals and hiring work without an Inn. Build and staff the Inn to gain its weekly tickets (D-0349). Research and build the Farm for vegetables; it is no longer supplied free.

## Levels and the Morale gate

Brief; detail in [mercs.md](mercs.md) and [base.md](base.md).
- **Mercs and work skills level 1 to 20;** reaching 20 should be monumental (D-0291).
- **Merc XP and skill XP are separate** (D-0298). A skill's level is capped by the merc's level (hard) and its star (soft) (D-0291, D-0298), so the merc's level is the cap on everything.
- **A skill's attribute scales the level it works at, everywhere it is used:** at home and in checks, × (1 + 5% a point above 10) (D-0346, D-0325). Detail: [mercs.md](mercs.md).
- **Levelling up is automatic, gated by Morale:** when a merc's XP is full and its Morale meets the next level's need, it levels up at End week (D-0544). XP keeps filling while Morale is short; nothing is lost (D-0298, D-0308).
- **A higher level needs more Morale** (D-0291). Every need filled through tier 1 / 2 / 3 / 4 is enough for about Lv 9 / 14 / 18 / 20 (sketch) (D-0300, D-0321).
- **Thralls** have Terror in place of Morale, gating their own level-ups (D-0299, D-0428, D-0544). Captives in the pens have no level; they grow only in skills, through Training Pit lessons (D-0428).

Before End week, **Stock** shows this week’s forecast in its existing Made / wk and Used / wk columns, with Net and After columns (D-0351). Alongside it: Prestige held and change, wages and gold afterward, and each good’s production, use, net change and stock afterward. It follows current staffing, quest absences, targets, recipes, toggles and needs using the same home-resolution rules. Quest rewards and casualties can change the final outcome. GUI and CLI share the engine preview; reading it changes no save or RNG.

**End week asks first** (D-0628). Pressing End week opens a confirmation: the Week plan's lanes (each activity's icon, name, count and faces; the Idle lane outlined when anyone is in it), the plan's warnings as one row of its alert cards, then the expected gold (before → after, home income and wages; quest pay comes on top) and every good that changes this week (made, used, net, stock after), short goods first in red, then the biggest change. Confirm (Enter) ends the week as before, including the wait for the squad's AI lines; Back (Esc, a click outside) keeps planning. The text UI prints the same summary on `do end` and ends the week on `do end yes`. It is one read, `endWeekSummary` (weekPlan, previewWeek, stockView); the engine's endWeek command and the auto-player are unchanged.

## Unmet needs and negative gold

- **Nobody leaves over Morale or gold** (only a Food or Drink shortfall makes a merc leave, D-0426, D-0449). A merc whose Morale supports only a lower level works and fights with every skill capped at that level; HP and the merc's level stay. It lifts as soon as Morale recovers (D-0298).
- **A need's Morale is a score:** an unfilled need is just low; only Food gives a penalty at zero (D-0300, D-0307). Food and Drink are also rations that mercs leave over (above).
- **Shared shortfalls may hit everyone** (D-0291), and a use the week's stock can't cover does not run (D-0308), so a missing good costs every merc who used it that Morale.
- **Gold can go negative.** Wages are paid into debt. Below 0 gold, nothing gold-priced can be bought (buildings, upgrades, forging, the Market); only the weekly wages draw gold (D-0298, Claude's reading).
- **Selling always works,** so selling relics, captives and thralls is the way out of debt: the emergency gold (D-0291, D-0301, D-0320, D-0428).

## The progression spine

- **The spine:** level ← Morale (weekly upkeep) ← buildings and goods ← production chains ← level (D-0301). Workers' skills, capped by level, set production; production feeds the need baskets; the baskets set Morale; Morale gates the next level (D-0291, D-0302).
- **Quests are the oomph on top:** they pay more than home work, and harder quests pay more (D-0305, D-0321). Gold is paid at full value; goods come discounted, so a quest gives more goods than the same work at home (D-0305).
- **Gold comes from quests, side quests (the Contracts Office, the Broker's Hall) and from selling relics (the Relic menu) and captives in the pens** (D-0301, D-0405, D-1103 points 1165, 1234, 1282, 1684). Goods, currency, mercs, thralls, Unknowns and Strangers never sell.
- **Gold goes to** building and upgrading, wages, forging, the thrall upgrade fee, and the Market (recruits and other Unknowns, goods) (D-0301, D-0304, D-0305, D-0428).
- **Captives and the forge are semi-optional** (D-0428, BT-011): each needs its unlock first (the pens, the forge), and a player who ignores both still reaches every Prestige rung, only slower.
- **Prestige** is a level the base holds, from Prestige buildings, their upgrades, workers and relics (D-0292, D-0300). Research and every building upgrade hold it as a spent amount; Disable frees it; falling below what is spent dims the newest purchase first (D-0292, D-0307). Detail: [prestige.md](prestige.md).
- **The loop of loops:** Prestige unlocks more things → more things raise Morale → higher levels take harder quests → harder quests bring richer rewards and relics that raise Prestige further (D-0292).
- **The roster grows by finding better recruits, not by losing people:** recruits are the main gacha; some are junk and the player dismisses them (D-0291, D-0321). Higher-star recruits grow more common as the game goes on (D-0291), through the Inn's effectiveness and higher quest levels and stars, never by an artificial boost (D-0300, D-0321; Claude's reading). Detail: [mercs.md](mercs.md).
- **Balance is measured by progress:** every week brings some progress, the next goal is always within reach, and XP, Morale and Prestige grow at roughly the same pace (D-0321). Detail: [balance.md](balance.md).

## Not in v5

- Tier 5 (postgame) for every building and need (D-0300, D-0303).
- The AI game master (D-0289).
- Branches and "???" nodes in quests (D-0305).
- Player skills used during a quest, from buildings (D-0289).
- Merc-related quests, evolving stories and relationships (D-0289, D-0291).
- A win screen, a designed loss, and replayability features (D-0309).
- Trait choice at level-ups (D-0298). (The Skill Star-up is built: D-0468, D-0474, [mercs.md](mercs.md).)
- Day labor and a goods-for-goods trading building (D-0308).
- Race preferences and Faith (D-0300).
- Scouting by region; a memorial for dead mercs (D-0300).

## Open details

- **Week order:** as in "How the week resolves" (Claude's reading). Morale set at a week's end applies to the next week's work and fights.
- **Excess XP:** the bar holds one level of overflow (D-0390); the automatic level-up spends one bar (D-0544).
- **Squad size per quest:** set first on the quest card by the game's progress, 1 early, then 2, then 3; the quest's level then follows the world level, the base's Prestige rungs held near that squad's fighting level ([quests.md](quests.md), D-0521) (Claude's reading of D-0293); the counts are the balancer's.
- **Unassigned mercs:** allowed; a merc with no Job and no quest makes nothing that week. The Base grid flags idle mercs before End week (Claude's reading of D-0291).
- **Spending below 0 gold:** only wages draw gold; Prestige-only actions (research, Disable/Enable) and selling stay allowed (Claude's reading of D-0298, D-0307).
- **Starting Prestige:** the starting base and the Library's own Prestige cover the Mess Hall research (Claude's reading of D-0292, D-0307).
- **Starting skills:** the starters between them hold the skills of the opening's Jobs: Cooking (the Mess Hall's Server) and Leadership (the Inn's Recruiter). A skill no starter rolled is given at its lowest star, each to a different starter: those without a battle skill first, then the fighters from the last (Claude's reading of D-0309; without it some seeds can never serve Food or recruit). No Lore is forced and no building comes first: any Prestige building opens Prestige, the player picks the one the starters fit (D-1103 point 1378; the Lore starter and the Library first are the v6 tutorial's).
- **Starting gold and stock:** sized to the "Library in week 1 plus about 4 weeks of wages" sketch, plus the Food, Water, Herbs, Clothing (linen) and Wood stock of D-0452 (built); the numbers are in [balance.md](balance.md) (Claude).
- **Caps and the attribute:** the Morale cap and the cap of 20 bound a skill's trained level; its attribute then scales the level it works at (D-0325), so a skill may work above its cap (Claude's reading of D-0298, D-0325).
- **Production and use:** the Stock screen shows each good's stock beside this week’s forecast made and used (D-0351), line by line: who makes it and who uses it, how much each, the net a week and how long the stock lasts (D-0740, both UIs); End week flags any need good whose stock is below this week's need baskets (Claude's reading of D-0308).
- **Shortage:** a need good the week's stock can't cover for every merc with access is not served that week; a per-merc shortage order is a later detail (Claude's reading of D-0291, D-0300, D-0301, D-0308).
- **Roster cap:** one merc per Dormitory room; a recruit needs a free room (Claude's reading of D-0291, D-0318).

## Core gaps

None.

## Build checklist

1. A turn is one week, and the screens run Quest board → Base grid → Quest run → Reward → Base report → Quest board (D-0291, D-0320).
2. Each week's board offers exactly three quests, one easy, one medium and one hard (D-0305).
3. The player may skip the quest; then no merc is away and every merc stays on its Job (D-0305).
4. At most one quest runs a week (D-0289).
5. A merc on the quest keeps its Job; its slot produces nothing that week, and the merc is back in it next week with no reassignment (D-0320).
6. Nothing in a quest run waits for a click and nothing interrupts it: a quest sent plays to its end (D-0305, D-0730).
7. After the quest, every merc's HP is full and injuries stay (D-0305, D-0450), unless every Medicine good is out of stock: then the wounded keep their HP into next week and the Week plan and home report say "no medicine: the wounded stay wounded" (D-0451, built). *D-1047 (designer: "the "herbs heal wounded mercs" mechanic should be removed."): the Medicine-shortage exception is gone; the squad always comes home whole.*
8. Building and upgrading complete instantly, in the same week (D-0291).
9. A toggle or use the stock or Prestige can't cover does not run that week (D-0308).
10. Morale and Terror are recomputed every week from what was consumed that week (D-0291, D-0299, D-0300).
11. A merc with no Food Morale in a week (the Mess Hall not serving it, the ration alone included) gets negative Morale from Food; any other need at zero adds nothing (D-0307, D-0456 item 2). No basic need's ration gives Morale until its core building is built and staffed (D-0449, D-0450, D-0451, built).
12. A merc with full XP can level up only by the player's click, and only if its Morale meets the next level's need; otherwise XP keeps filling and none is lost (D-0298, D-0308).
13. A merc whose Morale supports only Lv N has every trained skill capped at N; its level and HP do not drop, and the cap lifts as soon as Morale recovers (D-0298).
14. No merc leaves over unpaid wages or an unmet need other than Food and Drink; mercs are lost to a 4th injury, by dismissal, or by leaving after 3 short Food weeks or 3 short Drink weeks in a row, counted from game week 1 (D-0426, D-0449, built: no forage grace; D-0291, D-0298, D-0305).
14a. Every merc gets a weekly Food, Drink, Hygiene, Clothing and Medicine ration from week 1, drawn from stock with no building needed (D-0449, D-0451, built).
14b. A merc always keeps at least one good on for Food, Drink, Hygiene, Clothing and Medicine; Entertainment may be fully off. No need gives Morale before its core building is built and staffed (D-0450, built).
15. Wages are paid every week even when gold goes below 0 (D-0298).
16. Below 0 gold, the player cannot build, upgrade or buy at the Market, and the Forge makes nothing that week (D-0298, D-0802).
17. Relics, captives, thralls, unforged Materials, and captive and material Unknowns can always be sold, including below 0 gold; goods, currency, mercs and recruit Strangers never sell (D-0291, D-0300, D-0301, D-0304, D-0320, D-0427, D-0428).
18. Merc levels and work-skill levels never exceed 20 (D-0291).
19. A new game starts with 3 Lv 1 mercs (D-0309): the first a 4★ with two battle skills, the other two 1★ with their battle count rolled like any recruit's, each with two abilities (D-0331).
20. A new game starts with only Dormitory, Work Yard and War Room built; Library unlocked but unbuilt, Farm and Inn unresearched (D-0352); no need buildings unlocked; and a starting stock of Food, Water, Herbs, Clothing (linen) and Wood (D-0452, built). Automatically encourage building the Library next. Recruitment from tickets works without an Inn; building the Inn supplies its first Recruiter slot at T1 (D-0349).
21. Research and the Prestige counter open only once the Library is built (D-0303, D-0307).
22. Merc XP comes from quests and from work, so a merc who stays home still levels (D-0291, D-0298).
23. War Room targeting set this week changes only the board rolled for next week (D-0305).
24. The game has no win screen and no game-over; it plays on indefinitely (D-0309).
25. Every screen in the weekly path is playable through the text UI on the same engine (D-0320, D-0322).
26. Before End week, the player can see each good's production and use for the week (D-0308).

## Approved next iteration: needs-driven direction (D-0363)

The opening visibly motivates Prestige. Buildings answer pressures as they arise: Prestige makes Library useful, a skill-support/Morale limit makes food/needs improvements useful, and workforce pressure makes recruitment useful. Needs should motivate those choices without a mandatory construction chain; additional contextual guidance UI and the opening story are after-v5 work (D-0365). Feature details are proposed first; a fast balance pass follows the agreed implementation, then designer playtesting. Numerical Morale gates belong to that balance phase. D-0367 reopens weekly situations and supporting planning UI for discussion before implementing the authorized Prestige ladder. D-0389 consolidates optional star-tiered requests (instant deliveries, one-week services and longer preparation orders) beside the single big weekly quest, unlocked by a new building; hosting is rejected. Independent good/bad events appear at the start of a week after an opening grace period around week3–5, never game start. The Contracts Office board is in [requests.md](requests.md) (D-0405, D-0428); captives are pen stock and thralls the cell-limited workers (D-0428); trainer WP with paired students (D-0405); merc/thrall character EXP is kept, effective support level controls HP, real level controls wages (D-0389); D-0390: the XP bar holds one level of overflow, never a level above support. D-0390 also puts a thin request slice first; the Contracts Office board (D-0405) adds the chosen ways to earn gold beside quests. D-0389 records confirmed operation and progression rules; [training.md](training.md) records the current spec. Exact tuning and primary assignment UI details remain to be designed. Other future systems remain deferred. No implementation has started.
