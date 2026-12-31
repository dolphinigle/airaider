# Balancer TODO

Open designer feedback from the current v5 playtest. Keep this list curated as more feedback arrives; recording an item does not authorize a balance change. D-0363 staged a fast balance pass after the feature stage, then designer playtesting: the pass ran 2026-11-08 to 11-10 (E-0132 to E-0160, D-0475 to D-0497; summary in [NOW.md](NOW.md)); the designer playtest is next.

## Open

- **A Nightmare quest is never under Lv 20 now (D-1103 point 3339, 2026-12-28); the engine is changed, the paper is not.** `P.quest.nightmareMinLevel` 20. R44's walkthrough sends Nightmares from T4 (Lv 16, about week 215); between Lv 16 and 20 the company now meets a Lv 20 one, richer and much harder, so on paper those weeks go back to hard quests. The Nightmare Quests upgrade still opens at War Room tier 4.
- **The improvised attack loses a third, no longer half; the weird mod's multiplier comes down to match (D-1103 point 3334, 2026-12-28).** The designer, verbatim: "add todo: IMPROVISED penalty going to be reduced from 50% to 1/3 (33%), and the weird mod has to be adjusted accordingly to compensate (pecificaly the bonus damage multiplier)". `P.fight.improvised` 0.5 → 2/3. *Claude's reading and sum:* the weird mod that asks for a skill is always answered by an improviser, so its `P.factionDeals.weirdAnswerSkill` goes 5 → 3.75 and that merc deals what it does today (0.6 x 5 x 0.5 = 0.6 x 3.75 x 2/3 = 1.5 of a fighter); a race's (`weirdAnswer` 4) is answered by fighters too and stays. Also to change then: the shown −50% (combat.md, mercs.md) and Power, which both read the number; easy quests get safer for workers, against the todo below that they stay risky.
- **The star caps are 2 levels a star + 10, and XP past them is cut harder (D-1103 points 1596, 1597, 2026-12-16).** 1★ now trains at the full rate to Lv 12 (was 5), 2★ to 14 (9), 3★ to 16 (13), 4★ to 18 (17), 4½★ still 19; past the cap ×0.1, 0.03, 0.01, 0.003, 0.001 (was ×0.3 and two thirds a level, floor 0.01). Re-read what leans on the old caps: the Prestige ladder's raises sit at the old cusps (`levelStarCap` 7, 9, ..., 19; the new ones are 13, 14, ..., 19), a star-up's worth below Lv 12 is now only its star and price, every star reaches the T4 tile gates, and R118's opening simulation trains low-star starters faster.
- **Weird mods on 30% of faction quests, paying +20% (D-1103 point 1588, 2026-12-16).** `P.factionDeals.weirdChance` 0.3 (was 0.5) and `weirdPay` 1.2 (the quest's gold and loot, rewardBudget). R107's quest favour averages 0.7 x 10% + 0.3 x 30% = 16% of the budget (the paper's 20% assumed half), and R113/R114's debtor card carries the mod 30% of the time; re-derive what reads those shares.
- **Prestige is the one driver of the quests' level (D-1103 points 1603-1605, 2026-12-16).** Tier N = row N, no clamp to the squad. To read on paper: a company whose Prestige runs ahead of its squad (or behind it) now meets harder (or poorer) quests; the Broker's Hall asks up to the tier, not its stage's top, so early requests in a stage ask and pay less; free Unknowns' stars step up at tiers 7, 12 and 17, not with the War Room; each tier's first big prize comes a few rungs earlier, with its event (the paper still reads it on its main rung).
- **`--check` runs again** (the opening's room price, point 1603), and lists R25, R26, R40, R47, R63 and 20 unapplied keys, from before this change.
- **The Inn and the Captive Market (D-1103 point 1499):** one ticket a week, the best of N rolls (P.roster.ticketOne), unlimited workers. The paper's ticketIrPerWp (INN_IR_TOP) and R63's recruit and captive counts are stale: re-derive the recruit and captive inflow per week from one ticket at its best-of-N star.

- **The Market's new markup and its winter shut (D-1103 point 1497):** GOODS_MARKUP is 2 / 3 / 4 / 5 (the designer's), so `--check`'s R47 now says the T1 walkthrough ends at −385 gold and T2 waits on gold at Lv 11. Re-derive the walkthrough's stall buys at the new markup, and read them by season: nothing sells in the halt weeks without the T4 Winter Stall (×2), so the autumn stocks the winter.

### BT-028 — The star cap's XP cut is gentler: skills climb further past their star (designer, 2026-12-12)

**Priority:** medium · **Status:** open: the engine is changed, the paper is not · **Reported:** 2026-12-12 (D-1103 point 1442)

Designer, verbatim:

> pls change leveling xp penalty when overcap. so we have already the crazy multipliers past 21 right thats irrelveant of level cap? so i think for level cap lets do this: one level over is 0.3, two levels is 0.2, three levels is 0.1333 (basially cut it by 1/3 each time, to a minimum of 0.01)

`P.roster.pastCapXp` is now { first 0.3, step 2/3, min 0.01 } (was 0.2 then x 0.1: 0.2, 0.02, 0.002). Levels 1-6 past the cap take x0.3 / 0.2 / 0.133 / 0.089 / 0.059 / 0.040, and x0.01 from the 10th on, where a skill used to get one, rarely two. The paper still reads the star cap as a near stop: balance.md's note that "the star cap (D-0298: a skill stops at 4 levels a star + 1) holds a Job skill under the merc's level for low-star workers" (D-1100 point 7), and a rule's Reads "Lv 16-17 (the star cap)". Re-derive on paper how many levels past the cap a worker reaches by tier (its Job's XP a week against the cut need), and what that does to the low-star workers' WP and to Skill Star-up's worth. `tools/balance/opening.mjs` already reads the new rate. No bench.

### BT-027 — The first Prestige building is the player's choice, not always the Library (2026-12-10)

**Priority:** tomorrow, with BT-026 · **Status:** engine done 2026-12-11 (D-1103 point 1378); the paper's opening waits on the T1 walkthrough rebuild

The designer, verbatim: "the initial building should not always be library, any prestige building can be bought without prestige now so all are fine, players are encouraged to choose whichever fits their merc. tutorial will be library but yea thats for v6". Since D-1103 point 1289 a Prestige building's research and build hold no Prestige, so any of them can open the game. To do:
- Drop the Library-first assumptions: `firstPrestigeText` ("build a Prestige building first (the Library)", base/actions.ts) names no building; `P.base.starterSkills` keeps Lore only for the Library's Scribe (D-0363/BT-001): the starters should cover whichever Prestige building fits them, or the roster's skills say which fits.
- The paper's opening (tools/balance/opening.mjs plan, `WALK_OFFICE` and the walkthrough text in tables.mjs: "the Mess Hall with the Library at Lv 1") assumes the Library; re-derive with "a Prestige building that fits the starters" (the T1 walkthrough rebuild, R25/R26/R47/R118).
- The auto-player (cli/policy.ts) builds the Library first; let it pick the Prestige building its starters' skills staff best.
- Anything else the Library alone opens early (e.g. `P.starUp.building`, off) should not force it.
- The v6 tutorial will use the Library (the designer's); nothing for v5.
- The designer, verbatim: "that "starting merc include lore skill" and "first building library" should only be for tutorial. the general sneario dont have that". So in the general scenario drop the forced Lore starter (`P.base.starterSkills`' Lore) and the Library-first opening altogether; both belong to the v6 tutorial only. The starters' skills are dealt freely, and the player opens with whichever Prestige building fits them.


### BT-026 — Test and tune the new Prestige ladder (2026-12-10, D-1103 points 1358-1359)

Built on paper only (the designer: "just paper balance it, no need for tests etc to save tokens. you can add a todo (among others) after token reset tmr to test it adjust etc, i just wanna play now"). After the token reset:
- ~~Run the suite and fix what the ladder broke: ladder-rewards and decor read the old `cycle`~~ done 2026-12-11 (point 1380): they read `isMainRung`, `cycle` is gone.
- ~~R41/R87 re-worded to the principles~~ done 2026-12-11 (point 1380); the five new tunables are listed in balance.md.
- The ladder's total rewards fell from 115 (65,115 g) to 91 (50,021 g), and boxes from 32 to 22 (99 rungs, was 155). Check that the outside bonus still feels right.
- Late pacing: a rung every 13 weeks at Lv 20 (Lv 3: every 1-2 weeks). ~~`quest.worldPerRung` re-derived~~ done 2026-12-11 (point 1380): `quest.worldByRung`, the rungs' landing levels (rung 24: world 7.9 at Lv 8).
- The 4★ sub-rung boxes are worth 37-49 gold: points 1149/1152 set them "worth the item" (the 1★ Skill XP they replaced), so resizing them is a ruling: ask the designer (e.g. worth a week of progress where they land, as R78's prize boxes).
- Ask the designer: are the three added standing names fine, and is "the middle +1 manpower on a minor rung" read right (a +1 with a prize, no title change)?
- The Mess Hall's Fruit is a T1 purchase now (point 1361): ~~the tests~~ fixed 2026-12-11 (point 1380); still to re-derive on paper with the T1 walkthrough rebuild (the walkthrough buys it; Lv 2's Morale 3 was the two Food goods).
- ~~`test/report-xp.test.ts` fails 5~~ fixed 2026-12-11 (point 1380).
- ~~`test/event-screens.test.ts` fails 1~~ passes in the full suite 2026-12-11.
- ~~Fresh audit~~ done 2026-12-11 (points 1358-1380; 28 traced); the designer's answers in point 1381: all stand as built (the decorations wait for achievements, future work).

### BT-025 — The starting goods, after every Food item draws a full portion (2026-12-10, D-1103 points 1356-1357)

**Priority:** with the T1 walkthrough rebuild · **Status:** open

The designer, verbatim: "with the 0.3 wp thing the early game pressure is much eased and the starting goods should be adjusted". Context: a merc with vegetables and fruit draws a full T1 portion of each (D-0927), and the stall now sells hides and stone from the start (point 1357). Re-derive `P.base.stock` (the designer's 35 / 25 / 30 / 0 / 0 / 10, point 1277) on paper in the opening walkthrough rebuild (R25, R26), never by bench.

### BT-024 — The Dormitory's three Own comforts buys (D-1103 point 959)

The designer: "i think should ask player to buy since otherwise its a surprise", "yes do that". The mercs' own Quarters picks (tiers 2-4) now open with a Dormitory buy a tier, Own / Fine own / Lavish own comforts, priced as the servings node of the tier (gold and goods, no Prestige; 125 / 487 / 3641 g today). Three more buys in the Dormitory's tree: put them on the paper's upgrade count, and check the extras' draw against the tier's Quarters budget once a merc's picks are bought (the designer: "its VERY hard to satisfy that need ... because its random").

### BT-001 — Too much Prestige in the early game

**Priority:** high · **Status:** DONE in the night pass (D-0422, E-0101; fix round D-0424, E-0102): blanket removed, ladder built (first rung 32, paid in weeks 2 to 4, never from the starting baseline, rungs spread), Prestige yields offset · **Reported:** 2026-11-04

Designer, verbatim:

> pls note that early game prestige balance is terrible, way too many prestige. i think the decision to make all buildings generate 3 prestige by default is not good. but just put in the "balancer todo" (pls keep track of one) (its going to be filled as i playtest)

Review the blanket **3 held Prestige per standing building**, especially non-Prestige buildings. The opening’s three buildings already give 9; constructing Library makes the passive total 12 before its staffed contribution. Revisit early research pacing and dedicated Prestige-building output together. D-0363 approves removing blanket standing-building Prestige; Library/research tuning belongs to the staged pass. Current code is still unchanged.

Latest designer connection, verbatim (2026-11-05):

> (4) earlier stuff about all buildings having prestige is conflicting with the carrot stuff. i think you want the player to feel they have immediate goal to achieve and they should achieve it soon ish, the prestige one.

Tie source retuning to the revised D-0364 proposal and accepted D-0366 constraints: first 3★ recruit ticket around week 2–3; frequent smaller gold/wood rewards; captive tickets instead of materials. Week5–6 for the next major ticket is the current proposed interpretation. These are timing targets, not measured results. A starting baseline must not auto-complete the first goal, and one oversized staffed output jump must not sweep the granular opening ladder. Prestige is held, not accumulated.

### BT-002 — Morale progression should matter earlier

**Priority:** high · **Status:** E-0353 (D-0806): a Morale point's weekly cost now rises from tier 2 to tier 4 inside the split basket (itemWp 1 / 1.5 / 3.5 / 7, durables at full budget); every tier's basket is cheaper, so the Morale-walled share sits at 8-10% (under its 10-40% line) against 11% before. Earlier: B3 on the new baseline (D-0478, E-0143, E-0144): the opening's Morale was a wood wall (Mess Hall weeks 8-12 on poor seeds, Morale -2 at week 12 on 4 of 8); with 16 start wood and 100 gold Morale at week 12 is 1.6-3.3 on 7 of 8, Morale-walled 12%. Earlier: DONE in the night pass (D-0423, E-0101; fix round D-0424, E-0102): Lv 3 to 8 now 1.5 / 2.5 / 3 / 3.5 / 4 / 4.5, Lv 10 to 13 12 / 21 / 30 / 41, Lv 15 to 17 60 / 73 / 87; anchors kept; the opening's Food chain (Farm, Cook at home) fixed in the auto-player; Morale-walled share 9% (line 10) still short; B3 (E-0115, E-0118): Morale now runs ahead of levels (week 12 mean level 2.5-4.0 against Morale level 2-8.2; walled 6-7% weeks 9-120), so the cap barely bites; workXp 20 moved weeks 9-60 only 7% to 9% and cut late quest pay, rejected; biting sooner needs the gate table or anchors moved (a designer question) (at 58d23e64, before D-0449..D-0453; recheck on the new baseline) · **Reported:** 2026-11-05

Designer, verbatim:

> (3) the morale -> level cap needs to happen sooner instead of level 5 i think. what is the current one?

Current minimum Morale by level: Lv2 0; Lv3 1; Lv4 1; Lv5 1.5; Lv6 2; Lv7 3; Lv8 4; Lv9 5; Lv10 8. The gate already begins at Lv3, but a small positive score or trait modifier can permit several early levels. Make early food/housing improvements meaningful to growth, with Lv2 an early success and a deliberate improvement for Lv3/4. Check actual need scores and trait offsets before choosing new thresholds. Preserve later progression anchors unless explicitly revisited. D-0363 confirms that numerical Morale gating is for the balancer after features. Keep guidance needs-driven; no curve changed yet.

### BT-003 — Quest board is too safe / little difficulty spread

**Priority:** high · **Status:** DONE in the night pass (D-0423, D-0424, E-0101, E-0102: threat by squad size and difficulty, pay for risk, odds shown as sims; board easy 90-95 / medium 64-76 / hard 45-61%). Rechecked in the balance pass (2026-11-10): a War Room star is a harder, richer card (D-0477: budget +40%, foes x1.05 a star); hard is 63% of the quests taken (E-0143), won 94-99% by difficulty, deaths 1.4-2.1 per 100 weeks on held-out 101-108, all on hard quests (E-0160). The taken win rates stay high because a sensible player takes the cards it can win; a death-aware chooser was rejected (E-0146). Open: a medium quest shown at 82% wiped in week 3 (seed 105, E-0155 and E-0160; check the estimate), deaths for the requests profile (a designer question in NOW.md) · **Reported:** 2026-11-05

Designer, verbatim:

> also on todo: balancing is still not very good right now. e.g., from my testing all the quests are like 98% success.

Record the playtest report; seed/week and actual outcomes were not supplied in this message. Verify displayed odds against real fights and restore meaningful easy/medium/hard differentiation. The current estimator can show 98% when all 24 initial local simulations win: (24 + 0.5) / (24 + 1). That explains the repeated display, not whether a tuning fix is sufficient. Do not change probability labels to manufacture difficulty. Review threat/board scaling with the milestone recruit and earlier needs pacing in the proposed opening pass. No combat or estimate parameters changed.

### BT-004 — Normal fights drag and combat is unreadable

**Priority:** high · **Status:** assigned to fast balance phase after features · **Reported:** 2026-11-05

Designer, verbatim:

> (4) yes. also should blaancer fix the fight balance: the fights last for like 60 seconds now? pls check loop hero, the long fights are for bosses, earliers should be faster. so less hits instead of super fast battles, player like watching as long as its understandable. right now its completely not undesrtandable.

Normal encounters should be shorter than bosses through fewer meaningful hits/actions, while retaining understandable visual pacing. Player enjoys watching readable battles. Measure simulated seconds, hit/action counts and GUI playback time separately; the reported roughly 60 seconds is not yet verified. Study actual Loop Hero combat as requested before selecting timing targets. Do not use faster playback as the fix. Keep the pass fast and include challenge/odds calibration (BT-003), rather than changing duration in isolation. No combat parameters, timing targets or animation changes approved/implemented at this checkpoint.

### BT-005 — Clear goals the player wants to pursue

**Priority:** core · **Status:** balance pass done 2026-11-10 (E-0132 to E-0160). Holds through week 120: every week's header names the next rung and its reward (by hand, seed 105, E-0147, E-0155, E-0160); the first rung (a 3★ recruit prize) lands in weeks 2-4 on 6-7 of 8 seeds (D-0478, D-0496); the top goal is short of gold in 78% of weeks and idle gold is 4% of seed-weeks (E-0160). Open: the late surplus after about week 120 (a designer question in NOW.md) · **Reported:** 2026-11-05

Designer, verbatim:

> pls record the key balancer job i.e: making sure player has clear goal, and making sure player WANTS gold / something (same in say "probably stolen" game where gold is very valuable?).

Keep Prestige/next reward visible and reachable, tied to an improvement the player wants. First 3★ recruit target around week2–3; subsequent meaningful rewards frequent. Threshold spacing and small rewards are balancer-owned under D-0367. Check an actual opening player's next wanted purchase/recruit/room or level improvement and why it matters, not just automated progress counters. No new prescribed building chain or story/hint scope implied.

Latest designer note, verbatim (2026-11-08): "and for balncer: players should really want gold, i.e., theres always something they want to spend gold in eg another ugprade etc." Acceptance: at every stage of a bench run there is a next wanted gold sink within reach (an upgrade, building, recruit, room), and gold on hand never sits idle for long (see BT-006, BT-008).

### BT-006 — Desirable gold uses and opportunity costs across home, requests and quests

**Priority:** core · **Status:** E-0353 (2026-11-16, the first 240-week bench, D-0805, D-0806): late gold goes to upgrades (760-990 gold a week at weeks 181-240), the Market's goods (870-1,160), wages (about 500), tiles and healing; held gold levels at 1.5-2.2 weeks of income but idle gold after week 120 is 52% of seed-weeks; in 240 weeks no output boost, gold level, Skill Star-up or Guild Vaults level is bought (a Vaults level saves about 14 gold-equivalent a week late), and the auto-player buys a rare Market Unknown only when a room or pen is free (7 of 66 plain shown over 3 x 240): the late sink is still open (the Vaults' price and decay wait on the designer, D-0800 point 7). Earlier: balance pass done 2026-11-10 (E-0132 to E-0160). Gold's wanted uses on the bench: building steps (the main wall, gold 45-59% of blocked weeks), Skill Star-up (205 for 25,519 gold over 8 x 120, 2-5% of home spend), boosts (0-1%), the Market's emergency rations (100-400 gold in weeks 8-12; expensive by intent, no merc leaves over Food or Drink), pens and the forge. Income besides quests: Captive buyers (52 filled, 8,864 gold over 8 x 120); the Contracts Office pays the requests player 39-49 gold a week (5% of its gold). Open: the late gold sink, the office as an avenue, the currency line (designer questions in NOW.md). Earlier: selected types saved D-0379; plan D-0389; weekly rules D-0372/0374/0376/0378 · **Reported:** 2026-11-05

Designer, verbatim:

> most importantly though need a "sink" for the reward -- probably gold? -- this is balancer job.

The player must want the reward because it buys something useful and attractive. Jointly tune income, prices, availability and desired purchases across buildings/upgrades/capacity, goods, recruits and forging; use existing systems first. D-0371 explicitly includes gold, goods and tickets as request rewards; tune their value and availability together. Avoid surplus with nothing wanted to buy, arbitrary fees as a substitute for desire, and making gold the only progression resource. Cross-check findings E-0013 C/C2, E-0014, E-0026–0028 and E-0044: higher prices/unwanted merchant stock alone did not make a sink, useful bulk buying helped, all-purpose gold created other problems.

For the proposed requests, compare net reward per assigned merc-week and consumed goods, alongside forgone home output and quest contribution. D-0372 fixes optional star-tiered current-week requests behind a new building, instant or one-week fulfillment, and independent good/bad events introduced at the start of a week around week3–5, never game start. Hosting, sponsored expeditions and paid burdens are rejected. D-0376 adds relic buyers and commissions forging from gear materials: compare relic loss/home benefits and consumed material plus forging cost against the reward and keeping/ordinary sale. D-0378 adds performance-priced competition variants within personnel hire and quality/match-priced relic buyer variants; tune payment range/curve and show preview terms, comparing returns to fixed-pay offers. Relic loans rejected. Factions are after v5. Difficulty stars must reflect actual requirements/commitment; D-0374 specifies rising minimum skill-star qualifications for person requests and two skill/trait requirements at highest difficulty. Traits remain binary. Reward-ticket quality and overall unit stars are separate numbers. Exact onset and tier budgets are for balancing. Tune building affordability/unlock timing, offer quantities/deadlines/refresh and demand premiums together with reward sinks; do not turn every order into an automatic buy-and-resell arbitrage or require every request to be immediately fulfillable. A relevant limited request should sometimes justify moving a specialist; it should not always dominate home work or quests. Check quest-specific roster growth/tickets as well as headline gold. This is a design target, not authorization for a new sink, reward multiplier or economy sweep now. The designer's “probably stolen” comparison is a reference to the desired feeling, not verified research about that game.

D-0389 records a focused request pass after implementation: compare net rewards using the shared WP/gold peg, consumed goods/material/forge cost and foregone worker/asset use; fixed pay versus competition tier expectations; relic price premium versus keeping/ordinary sale; ticket value/pacing independent of request stars. Review concrete usable/ignored offers, assignment changes, effects on next Prestige goal, wanted purchases/gap and stock/gold piles. Offer mix, minimum talent thresholds, benchmark/variance, payout curves and Office costs stay tunable. No numerical request values or target acceptance/win rates accepted by this proposal; no full 240-week sweep requested.

Latest consolidated **D-0389** is the authoritative handover. Prisoners permanent sale/preparation only, no loan income, Terror skill ceiling or unit EXP. Docile is EARNED by Intimidation-led WP preparation, then gates prisoner skill lessons; other lessons do not require Intimidation but benefit. No rolled Docile or broad trait-crafting system. Teacher WP with1/2 students; working students get character EXP subject to their unit ceiling, prisoners skill EXP only. Skill goals/requirements use BASE XP-earned level, not modified output. Normal forge outcomes/retained gear, costly War Room leanings and wanted purchases remain.

### BT-007 — Bounded real EXP, effective HP and independent BASE skills

**Priority:** core dependency of training/refined requests · **Status:** accepted consolidated direction D-0389; B3 (E-0118): workXp 15 to 20 rejected (late wages outrun quest pay, the opening's Morale gate still not reached); XP as shipped (at 58d23e64, before D-0449..D-0453; recheck on the new baseline) · **Reported:** 2026-11-06

Designer, verbatim:

> real level should be capped by morale i think. otherwise wage can get out of control. also you can only "overgain xp" until the next level i think, e.g., say your morale/terror cap is 5. you can level up to 6 then stop getting more xp. this is to encourage getting more morale/terror instead of "grinding" down.

**Corrected by D-0390** (designer: "xp bar can hold one overflow ... for both real level and skill level"): real level never exceeds support when levelling; the XP bar fills for the next level and stops. Support drop retains earned real level/XP; effective level/HP follow support, wage uses real level, no more XP until support catches up. Exact spending/gain implementation must honor the example; old excessive stored XP needs explicit backed-up migration, never live-save deletion during handover.

Skill EXP/BASE level is independent of actor ceiling and post-modifier output. A character-EXP-paused worker can still legally improve a skill below its own support/talent limits. Preserve steep talent penalties even with strong coaches and2 students, so training does not replace RNG. Docile preparation cannot require Docile already. Tune main general coaching basis/optional Intimidation bonus without silently making all lessons require Intimidation.

Measure real/effective HP/support loss alongside unchanged real-level wage, early needs urgency, actual quest difficulty and fewer readable hits (BT-002/003/004). Weekly recovery/forecast must use final support consistently, no stale HP or free toggle heals. Preserve real/skill data and cap distinctions in migrated workers. Balance preparation route/time/cost/reward and acquisition leaning budget tradeoff against actual wanted purchases. No new numerical values or simulations yet.

### BT-008 — Make upgrades much more expensive, especially repeatable ones

**Priority:** core · **Status:** E-0371 (D-0999, the designer's 2026-11-18 note): gold levels 60 g x1.15 -> 150 g x1.5 (150, 225, 338, 506, 759, 1,139 ...), output boosts 100 -> 150 g x1.5; they are sinks for idle gold now, not investments. Earlier, E-0353 (3 x 240): still no boost bought in 240 weeks; production work no tile takes rises to 33% by weeks 211-240 (tiles 85-120 gold a week bought). Earlier: the endless gold-only track is BUILT as D-0453's per-good output boosts (unlimited Jobs' slots Prestige-free, D-0455). Balance pass (2026-11-10): the curve kept (D-0476, E-0137: +20% a copy additive, x1.25 a copy from the tier base 80 / 160 / 320 / 640 gold, no cap; buying boosts from the goal's gold cost rungs); players buy few (1-6 copies a seed, 0-1% of home spend, E-0160). Cheaper boosts (growth 1.15) and twice the Market's Tier 3/4 stock did not cut late idle gold (16% to 13% and 12% after week 120, E-0140 to E-0142); dearer Tier 3/4 steps made gold a deep wall (E-0112). The late sink is a designer question in NOW.md · **Reported:** 2026-11-06

Designer, verbatim:

> i think we just need to make a lot of upgrades much more epxnsieve, especiallyt he infinitely repeatable ones, as gold sinks.

**Playtest note for the next balance session (designer, 2026-11-18, verbatim):** "i see they make some of the "repeatable" research options really cheap and affordable early game. they should ramp up much higher, theri intent is GOLD SINK. for example, i just upgraded war room, costing 60g. next tier only costs 69??? isnt that too op for a "free" passive effect?" What the designer bought is a building's gold level (+5% of its output a level): `P.base` level `baseGold` 60, `growth` 1.15 (E-0368 cut 120 → 60, E-0355 cut 1.25 → 1.15), so the second level costs 69. Ramp the repeatable gold levels far more steeply, so they stay a gold sink rather than a cheap early passive.

Raise one-time upgrade and building costs and make the repeatable ones (worker slots, effectiveness, the output boosts that replace the Refinement track, D-0453) steeply but gently rising so gold always has a next use. Keep the next purchase about 4–8 weeks of that tier's surplus away (D-0302), index price to ambition (tier, shared counter), not to the bank, and avoid steep exponentials (E-0013 C2). Check gold piles late (E-0027, E-0044). No numbers changed.

### BT-009 — Gold avenues: spec into quests or requests

**Priority:** core · **Status:** balance pass done 2026-11-10. The all-in quest player out-earns spread on quest gold on tuning seeds 1-8 (+26%) and fresh 201-208 (+24%) after D-0477 (a War Room star is the richer quest), but earns 10% less on held-out 101-104 (748 against 835 a week, 158 against 168 rungs; round 2 -14%), where its starred cards fall under its take line and it takes easy cards 53% of weeks 91-120 (E-0160). starFoeFactor 1.02 rejected (E-0157). The requests player passes every progress line; the office pays it 39-49 gold a week (5%). Open: check the take-line habit; the War Room star and the office as an avenue are designer questions (NOW.md). Earlier: loan habit D-0445 (E-0111) · **Reported:** 2026-11-06

Designer, verbatim: "the game should open up avenues for making gold and balancer should take this into account: either 'spec' into quest, requests, or craft. both speccing to one and ignoring the rest and speccing a little into evertyhing should work. speccing costs both prestige but mostly gold -- we want to make gold feels valuable by having clear sinks." Crafting was then dropped (D-0425: "lets drop crafting altogether for now"), so two avenues remain.

Run the bench with profiles: all-in quest, all-in requests, and spread (`--profile quest|requests|spread`). All three should pass the balance.md lines. The two avenues are the War Room (quests only; the Inn and the squad are general) and the Contracts Office. Spec nodes cost Prestige (held while on) plus mostly gold, with a small goods share; the Contracts Office is unlocked by Library research. Watch whether spec is too cheap in Prestige because Builds cost none. Check gold never piles up (E-0027, E-0044) and always has a next sink (BT-008). BT-004 (unreadable fights) is left alone for now. First numbers (E-0100, with a craft profile that is gone): quests carry 70 to 97% of the gold and the Contracts Office about 6 gold a week, so the avenues are far from balanced.

### BT-010 — No hoarding: waiting for a stronger worker must not be the best play (forge and captive training)

**Priority:** core constraint on the forge design · **Status:** DONE, holds on the new baseline (E-0145, E-0160): 27 forges over held-out 8 x 120 (first median week 43), Materials held a median 1 week, at most 1; the forger at the threshold 100%. By the threshold rule skill past the threshold changes nothing in the preview, so a hoarding habit cannot gain (B3, E-0115); the E-0068-style hoard bench was not run · **Reported:** 2026-11-07

Designer, verbatim: "(for balancer: there must be a mechanic to prevent player hoarding, e.g., say if quality increase proportionally to smithing smith skill, then the optimal play is to hoard until smith is leveld 20 right? need to prevent thsi)"

The class: any process whose result scales with a worker's skill rewards holding the input until the skill is high (RimWorld masterwork hoarding). Fix the class for the forge and for captive training, not the one example. Claude's starting proposal, for the balancer to tune: (1) the **Material's own stars set the ceiling** (trait tier and pin count); worker skill is only a **threshold** to attempt it (about 2 x star - 1, so a 4-star Material needs skill 7, not 20) plus a small, saturating odds bonus, so skill past the threshold buys almost nothing; (2) **time value**: a placed relic earns its slot effect, Prestige and Morale every week, so forging now beats forging later; (3) a **small holding cap** (a few Materials, raised by an upgrade); (4) captives already cost food, a cell and Terror to hold, which is their holding cost. **Acceptance test (E-0068 style):** bench a "hoard until best worker >= X" auto-player policy against "forge on arrival"; forge-on-arrival must score at least as high on Prestige and gold at weeks 30, 60 and 120.

### BT-011 — Captives and the forge are semi-optional; captive numbers (D-0428, proposed)

**Priority:** core constraint · **Status:** balance pass done 2026-11-10: passes by the medians on held-out 101-108 (E-0160: ignore/normal week ratio 1.0 / 1.0 / 1.03 / 1.12 on rungs 1-20, 1.17-1.43 after; behind at week 120 on 8 of 8; every rung through 20 reached on 8 of 8; ignore idle gold 9%; ignore currency line 8 of 8). Per seed it does not: held-out 107's ignoring player leads to rung 30 (0.62-0.91), and on fresh 201-208 the ratio is 0.90-0.98 on rungs 6-20 (E-0159). Pens used: 52 Captive buyers, 116 upgrades; Pit lessons 899 skill XP on 6 of 8 seeds (the Pit unstaffed 95%: its Trainer is Intimidation). Rejected: pens at build tier 1 (E-0144), a Captive Quarters habit (E-0152). Open: the bound and the Pit's skill are designer questions (NOW.md) · **Reported:** 2026-11-07

Designer, verbatim: "pens free with cap yes but definitely needs to be built first before you can start getting captive tickets. and same with crafting it should be "semi-optional" content, i.e., you can ignore it if youre ok with progressing slower."

Acceptance test: an auto-player that never builds pens and never forges must still reach every Prestige rung, later than one that uses both. Tune: the pen cap per tier, the upgrade fee, the captive buyer's premium and rate, the skill price slope (R x (1 + 0.15 x (best BASE skill - 1)) is the start), the Pit work-point rate and seat count, and the cell count (the few). Check whether training captives beats just selling them (D-0428 "hollow" worry), and keep BT-010's no-hoarding test for the pens.

Tooling (built, stage S5, D-0438): `bench --ignore` plays the player who ignores both (`HABITS.ignoreOptional`); the bench prints the rungs paid and the week each was first paid per seed, and the pens' signals (captives held, Pit lesson XP, sold, sold to a buyer, upgraded, captive tickets bought at the Market, gold net of those tickets). Smoke E-0104 (untuned, seeds 1 to 3, 60 weeks): rungs by week 60 are 31 / 28 / 29 ignoring against 38 / 36 / 37 normal. Pit lessons barely run (30 skill XP over three seeds), because upgrades empty the pens and few rosters hold Intimidation. S7 (D-0442) adds the drop side: quest drop slots pay gold 30% / goods 25% / an Unknown 45% (`P.quest.goldDropShare`), Unknown kinds recruit 30 / captive 20 / Material 2, the ladder's prize cycle and stars (`P.prestige.ladder`), the rare-find thresholds (`P.finds`); the bench prints a Finds section (Unknowns gained by kind and source, Materials found against the Smithy's week, captives before and after the pens, the find moments).

### BT-014 — Quest odds: the empty column against the targets (open for the designer, E-0371)

**Priority:** high · **Status:** open, waits on the designer · **Reported:** 2026-11-18 (the balancer)

The artifact's targets (empty ~10% on medium and hard, D-0987; right items ~85 / 70%) cannot both be met with D-0983's item sizes: for one
squad the cards' spread (squad composition against the card's mods and family; sd 0.25-0.3 in log enemy budget after E-0371's even-threat
refit) is wider than the whole pack's lift (+0.25 medium, +0.35 hard; a wrong pack +0.12). At the budget where an empty squad wins 10%, the
right pack wins about 35-45%. E-0371 keeps the packed odds playable (the numbers there) and leaves empty at about 30-50%. Doubling every item's
effect measured +0.32 / +0.42: not enough alone. The levers are design calls: bigger item effects, or less card variety against a squad
(fewer mods a card, mods every class can answer), or accepting empty near a third.

### BT-015 — Need draws are tiny in units: rations barely touch stock (playtest, 2026-11-18)

**Priority:** core · **Status:** open, next balance pass.

Designer, verbatim: "balance feedback: ratio usage seems to be really low? is that intentional? eg for 6 mercs only using 0.2 vegetables?"

Then (verbatim): "yea this should be fixed. early game pressure still needs to be there, probably the numbers are bad." Then, 2026-11-18 (verbatim): "go ahead and do the quest changes, then balance, with the focus of returning the early game pressure we had before. we want pressure throughout game if possible." Then (verbatim): "no, the main change was that previously the mercs draw a lot higher needs, instead of this measly 0.2 food per week. previously it was like 1.0 food per week for 5 mercs or something" and "balancer needs to adjust things to compensate, e.g., right now each additional skill give 0.3 extra wp. they can adjust this if needed". Then (verbatim): "the numbers arent the target, the target is scarcity." Target: scarcity, felt from week 1 and never fully easing (D-1007); the old ~1.0 food a week for 5 mercs is a reference point only; scarcity is read as stock cover with production stopped ("stock short WHEN nobody is producing", designer verbatim), so the needs keep workers on them; progress is not only Prestige but upgrades bought too, each read against its stage (mid-game: a building's next tier for a slight efficiency boost; late-game: repeatable gold purchases); the balancer re-tunes the WP sources (e.g. the 0.3 WP per additional skill) to compensate. See D-1007.

Cause (Claude): not a design goal. D-0936 (E-0368) fixed a Morale point's price at itemWp = c x tier with c = 0.025 WP, so a tier-1 item (the ration included) draws 0.025 WP a merc-week, about 0.03 vegetables; the rations started at 0.15 a merc-week (D-0452, basketQ). Food stopped being the early clock D-0452 meant it to be, and the needs stopped being a real goods sink. Fix in the next pass: raise the draws in units (c, or a separate ration size) so a merc eats a felt amount and a gatherer feeds a handful of mercs, then re-check Morale's price and the Morale-walled window.

Pass 1 method, the designer 2026-11-18 (verbatim): "u need to fix balancer so it can run tests "quicker". wtf you mean it only tries 4 differnt things across 40m? dont they pen and paper it first?" · "for example, i'd try value of 0.5 per wp" · "then i adjust the T1 to T4 WP per goods for those" · "like 0.1, 0.2, 0.5, 1.0". So: `base.wpPerLevel` 0.35 -> 0.5 and `itemWp` T1..T4 [0.025, 0.05, 0.075, 0.1] -> [0.1, 0.2, 0.5, 1.0] as the starting point, papered first, confirmed with short runs (E-0374).

### BT-016 — The Market's markup scales by tier, so home-made tier-3/4 goods pay (designer proposal, 2026-11-18)

**Priority:** pass 1 · **Status:** open, in balance pass 1 (E-0374). Designer, verbatim: "quick pass can do this too with apper math" (paper math, folded into a normal bench round).

The Shrine is never built: E-0373 found the auto-player buys its charms at the Market (0 made at home in 120 weeks). Designer, verbatim: "building shrine is low priority" · "its underpowered as of now, its fine" · "the full balancer should probably do something about it though. my proposal: make the market markup scale by tier. eg 2x for T1 items, 4x for T2, etc".

Today one flat `P.quest.marketMarkup: 2` (a good's value x 2, D-0800). The proposal: the markup by the good's tier, 2x at T1, 4x at T2, rising on (Claude's start: 6x T3, 8x T4; the balancer may read "etc" as doubling if the bench wants it). Read with it: the Supply and Relic caps sit under the markup (`P.contracts.maxMult` 1.9, "buying at the Market to sell here never pays"), the auto-player's buy-or-make choice, Market-stocked item goods (E-0371), and the Shrine/charms, Talismans and tier-3/4 toggles going unused.

### BT-017 — The Market very rarely sells a consumable, only while staffed (designer, 2026-11-18)

**Priority:** pass 2 (the full balance pass after the playtest) · **Status:** open.

Designer, verbatim: "for the full balance pass later, make it so market can very rarerly sell consumables too when staffed only."

Claude's reading: the consumables are the valued drops of D-0996 (hard quests drop one about 1 in 4, nightmare 1 in 2, mostly Uncommon). The Market's stock may very rarely include one, and only in a week the Market has a worker; its price follows the Market's markup (BT-016) on the consumable's value. The odds, rarity and price are the balancer's; it is a small rule (the stock roll gains one rare slot), so it comes with its own focused test.

### BT-018 — The auto-player keeps unskilled mercs out of its squad pool (from NOW.md, 2026-11-18 cleanup)

**Priority:** pass 2 · **Status:** open.

`fitFighters` (`v5/src/engine/policy.ts`, about line 575) skips a merc with no combat skill; a sensible player compares the candidates by Power instead (the auto-player stands for a competent human: fix the habit, never bend numbers around it). Leftover proposals from the same old board: "XP full" shown on the squad picker (or banked XP), and the Market's tier-1 build in gold only.

### BT-021 — The auto-player never packs battle items, so the grown foes hit it bare

**Priority:** high · **Status:** open (found 2026-11-25 with D-1103 point 321)

D-1103 point 321 raised the items to +15 / 25 / 35% and, the designer's choice, the foes with them (the balanced pack × 1.15 / 1.375 / 1.772). The quick bench shows "packed nothing" on every quest of every seed, and seed 1 paid 8 Prestige rungs by week 120 against 18 the commit before. The bench now measures an unpacked squad against foes sized for a packed one. Teach the auto-player to pack (the Arsenal's unlocks, a sensible item a merc, the counters against the card's mods) with the engine's own rule, then bench again; until then the bench reads too hard on medium and up.

### BT-020 — The auto-player never builds the Warehouse, so quest items are never used

**Priority:** medium · **Status:** open (found 2026-11-25 with D-1103 point 311)

The designer made the Warehouse a tier-1 building "so you can use the items you get" (D-1103 point 311). The quick bench (seeds 1-2 × 60, seed 1 × 120) shows "Warehouse not built" on every seed both before and after: seed 1 wins 19 items by week 120 and uses 0. So the bench never prices the Inventory or the battle items, and the tier change moved nothing in it. Give the auto-player the engine's own reason to build it (an item held and a medium-or-harder quest sent) and bench again.

### BT-019 — Questions to re-ask from fresh numbers in the facts-first balance session (from NOW.md, 2026-11-18 cleanup)

**Priority:** the balance walkthrough with the designer · **Status:** CLOSED 2026-11-18 by the designer, verbatim: "close all of them, its not relevant to our lesson in teaching you balancing."

The old board (2026-11-08 to 11-10) held these as designer questions, on numbers since re-run many times. Re-read each from today's tree and ask only what the derivation leaves open: the Training Pit (Intimidation), the Training Ground (Leadership), the Broker (Negotiation), Medicine counting Splints and Surgery, the Clothing and Hygiene ration clock, the list of idle buildings, and a late Material prize.

### BT-022 — Prestige piles up unspent at the lower levels (playtest, 2026-11-29)

**Priority:** high · **Status:** parked by the designer (D-1103 point 728: "leave it for now but do remind this is future todo"); remind them when listing remaining work · **Reported:** 2026-11-29 (D-1103 point 687)

Designer, verbatim:

> pls write balancing todo with prestige being way too not spended at lower levels. probably just need to increase prestige costs for most or something

The designer's lead: raise the Prestige prices of most purchases (`P.prestige.purchase`, written by the paper from the Prestige spent model; `tools/balance/derive.mjs` "prestige"). Start on paper (balance.md section 0): what Prestige the rows make a week at Lv 1-11 against what the half-tiers' purchases ask (D-1165 moved most upgrades into TX / TX.5 halves, which may have thinned the Prestige-priced purchases early), find the formula line that leaves it unspent, then fix the class. No bench.

**Update 2026-12-12 (D-1103 point 1447):** the War Room, the Contracts Office and the Arsenal no longer cost Prestige (research, upgrades, gold levels), so less Prestige is spent early; the paper's Prestige spend model (`tools/balance/derive.mjs` "prestige") still counts their purchases.

### BT-023 — Housing becomes slots of beds: price bands every 12 beds (designer, 2026-12-01)

**Priority:** medium · **Status:** open: the engine is built, the paper is not (D-1200; paper only) · **Reported:** 2026-12-01 (D-1103 point 830)

Designer, verbatim:

> housing: yes good idea. for both prison and dormitory. just make it not annoying: upgrading dormitory UPGRADES ALL dormitories. build cost for extra dorms etc should be roughly the same as the current "build new room" multiplied by 4. currently the price jumps every 10, its fine that it jumps every 12 instead, just "ceiling" it. the main bottleneck is manpower anyways, its fine.

A Dormitory or Prison slot holds 4 beds or cells (Claude's), and an extra slot costs about 4 times the room price of its band. `ROOM_BANDS` [10, 20, 30, 40] become bands of 12 beds (3 slots), rounded up. The tier caps (`base.dormRooms`, `base.cells` [3, 10, 20, 30, 40]) become slot caps by ceiling to 4 beds. Re-derive the manpower table's housing rows (D-1161) on paper. The tier is one per building type.

Built in the engine (the hold build, WP2, 2026-12-02): `P.base.housing` = { beds: 4, band: 3, price: 4 } replaces `base.dormRooms` and `base.cells` (`extraRoomGrowth` 2 kept). A Dormitory or Prison comes with one slot (4 beds or cells: the opening's 3 rooms become 4, an opening change for the paper); slot n costs 4 x `cost.half` of tier ceil(n / 3) (slots 2-3 T1, 4-6 T2, 7-9 T3, 10-12 T4), opens at that tier, and past slot 12 costs x2 per slot more; the cap at a tier is 12 x the tier. Claude's sketch numbers; no bench was run. Left for the paper: `tools/balance` still models one-bed rooms in bands of ten (writes.mjs writes `base.dormRooms` / `base.cells`, which no longer exist; rules.mjs R121, derive.mjs `roomCaps`, tables.mjs, opening.mjs's rooms), so R121 and the manpower table's housing rows need re-deriving for slots of 4 beds and the opening for 4 starting beds. Seen in auto-player runs (not a bench): a second Dormitory slot comes at week 27-38 on seeds 1, 3 and 4 (64 g + 3.2 WP of wood, plus 20-40 g to open its slot), where the one-bed rooms came by week 15.

## Balance-pass context

Use the accepted progress criteria in [design/balance.md](design/balance.md); collect further playtest feedback here. Latest work order is D-0363: new-feature proposal/review, agreed feature implementation, fast balance pass, designer playtest. The old full round-11 sweep does not override that sequence.

### BT-013 — Mercs should hold a few more skills now that each skill rolls its own star (designer, 2026-11-09)
Designer: "with the new 'each skill is rolled for star separtely' i think you want each merc to have a bit more skills. maybe +1 to everything." Today a merc has on average 3.38 starred slots (`P.roster.starredCount` [2,5] [3,55] [4,37] [5,2.7] [6,0.29] [7,0.01], D-0345; 1-2 battle skills share one slot, `battleCount` 50/10/40) plus every common skill at 1★. Claude's reading of "+1 to everything": shift the starred count up one (3 to 7 slots, average about 4.4), leave the battle count and the star curve (D-0464) alone. It is the balancer's call whether that or a smaller step (+0.5 average) plays right: more skills make every unit stronger and cheaper to Star-up toward, so check quest difficulty (foes follow the squad), the first rung, Skill Star-up's price, the roster's idle skills (a skill nobody uses is dead weight) and BT-012 (units stay worth keeping). Run it as its own bench step after the current B5 round, not mixed into it.

### Player model: the auto-player stands for a competent human (designer, 2026-11-09)
Designer: "just maek sure balancer take into account that playesr are NOT dumb and does not make random decisions, yea?" The bench's auto-player (HABITS) is a stand-in for a player who reads the screens, plans and reacts, never one who picks at random. So: (1) when a bench shows a failure, first ask whether a sensible human would also hit it; if the cause is a dumb habit (a squad pick, a missed purchase, a stall a person would see at once), fix the habit in `policy.ts`, never bend the game's numbers around it; (2) never loosen a rule, price or reward only because the auto-player cannot use something well; (3) a pass that comes from the auto-player doing something no person would do (a stall loop, hoarding unused goods) does not count; (4) the variant profiles (`--ignore`, quest, requests, spread) are different sensible styles, not stupid ones; (5) list in the experiment any line that rests on a habit a human might play better or worse. Related: BT-005, BT-012.

### BT-012 — Units are grown, not replaced (D-0468)
Measure, per auto-player run: the share of the starting roster alive and in the squad at the end, dismissals and deaths per run, and the weeks for a Lv 1 high-star recruit to match a veteran of the same skill (should be long, never shorter than the training cost warrants). Acceptance: most starting characters last the run; a better recruit never makes a veteran worth dismissing; an ignoring player is not forced to swap units to progress. Related: D-0464 (potential rises over the game), Skill Star-up (D-0308, built in X3: D-0474).

B3 (E-0145, E-0146; who-left log in `experiments/E-0144-…/diag-bench2.ts`): dismissals are rookie churn (82 over 8 x 120, all but one Lv 1-5 within 15 weeks of hire); the starters are lost to deaths of Lv 10-14 veterans on hard quests (6 of 10 lost); starters alive 14 of 24; a death-aware chooser (deathCost 3) did not keep more (rejected). Tooling (built, X3, D-0474): the bench's "Units are grown, not replaced" section prints per seed the Skill Star-ups bought, their gold and share of the gold spent at home, the first one's week and the target stars bought, the starting roster alive at the end (and how many of them quested in the last 10 weeks), dismissals and deaths; the median table adds `stUp stUpG` (cumulative). Not built yet: the weeks for a Lv 1 high-star recruit to match a veteran. Skill Star-up's price (`P.starUp`: gold 80 ×1.6 a half star, 4 WP of the target tier's cost-rung goods ×1.6, the Library) and the auto-player's habit (`HABITS.starUpCapGap` 2, `starUpKeepWeeks` 2: a used skill within 2 levels of its star cap; the top goal's gold kept unless the skill is at its cap and the goal is not short of gold) are placeholders. First read (seeds 1-4, 60 weeks, untuned): 5 / 10 / 6 / 8 star-ups (448 / 1319 / 576 / 938 g, 2-5% of the gold spent at home; mostly 1★ common skills to 1½★, a few to 2★ and 2½★); starting roster alive at the end 8 of 12 (the same with no star-ups); dismissals 5-10 a run (the auto-player swaps weak recruits for better ones: the D-0468 principle says this should fall); Prestige rungs by week 60 28 / 26 / 31 / 33 against 28 / 28 / 31 / 33 without star-ups (E-0131).

## Easy quests: risky for non-combat mercs; good mercs more rewarding (designer, 2026-11-20)

The designer, verbatim: "add todo: balancing easy quests so it should still be risky if you are sending non combat mercs, and to figure out way to make sending good mercs a bit more rewarding." For the combat balance step (balance.md section 0 item 6): an easy quest's odds should still punish a squad of non-fighters, and a stronger squad should earn more than the same quest's pay (a reward that grows with the squad's quality, inside the quest budget).

- **From NOW (2026-11-23, the loot rework playtest 1, D-1100 / E-0383):** War Room tier 2 bought in T1 gives medium cards whose boxes run 12-16%; late nightmare Skill XP 4.5-5★ at Lv 20-21 (the designer to judge in play); the week preview does not foresee the ladder's goods.
- **The auto-player's company still empties on 2-3 of 6 seeds by week 25** (after loot playtests 1 and 2, D-1100 to D-1102; moved from NOW.md 2026-12-01).
- **The ladder's first relic prize is a relic Unknown now (D-1103 point 1168, 2026-12-07).** `derive.mjs` counts it with the other relic Unknowns (`mat`), so the paper's relic need from loot (`lo.target.mat`) is one relic lower at its tier and its suggested `P.loot` relic weight a little lower; not applied (no balance-apply on the repo). Re-derive at the next balance pass.
- **Goods decay rounds down to whole units (D-1103 point 1171, 2026-12-07).** The designer, verbatim: "if not already done, decay should be rounded down (so at low amount no decay)". A stock under 1 / rate loses nothing (about 29 of a perishable good, 174 of a durable one, before the Warehouse); the paper's decay share of the goods made is now an upper bound. Re-measure at the next balance pass.
- **The Prestige buildings' unique bonus (2026-12-07): settled by D-1103 point 1188.** The designer: "this is NOT the main way to gain prestige, it is an added bonus". It is now at most 20% of the building's own work Prestige, outside the budget by design; no table row is owed.
- **Prestige buildings are ◆-free (D-1103 point 1289, 2026-12-09); the paper and the auto-player assumed their ◆.** The designer, verbatim: "prestige buildings should not cost prestige to build/upgrade, otherwise they can lock you in a death spiral." Their research, upgrades and gold levels now cost and hold 0 ◆, so (1) the paper's ◆ budget counted Prestige spent on them that is now free for everything else (re-derive the ◆ prices' share), and (2) the auto-player builds the Library and the Garden in week 1, buys widely with the freed ◆ and staffs the new Prestige buildings with its stay-home mercs: on the training test's setup no lesson starts in 24 weeks on seeds 2-7 (test/training.test.ts "staffs the Trainer slot", skipped until this is fixed). Pace its Prestige builds by the Prestige it needs, as a sensible player would.
- **The Market sells only what the company has made (D-1103 point 1294, 2026-12-09); re-derive the Prestige.** The designer: "this also reshuffles some prestige, so do rebalance it." The Market's fourteen stall upgrades (◆ at their tier's price each), its T5 and its gold levels are gone, Prestige buildings hold no ◆ (point 1289), seeds are gone (point 1293): re-derive the ◆ prices from the key table with these purchases out. The auto-player's stall habits (rations it draws and makes none of, the wall's goods) now find only goods it has made: re-read `stallWants` and the opening's ration buys.
- **Loot's recruit and captive tickets cost a 10-gold token and roll their star by difficulty (D-1103 point 1504, 2026-12-13).** The paper prices a pulled unit ticket at 10 + 22.5 x (star - 1) (R61, R63, R67, R86 and the loot block's ticket share); a pull now pays the token and the rest of the budget goes on drawing, and the tickets' stars are higher (floor 2★; means at Lv 21: easy 2.95, medium 3.5, hard 3.9, nightmare 4.3). Re-derive the ticket rows' value share and the recruits' star mix in the key table; the row weights (how many tickets a game) can stay.
- **R63 after D-1103 points 2454, 2459 (2026-12-25):** quest items got their own weights, fitted to the designer's list at Lv 20 with the relic weight held at 52.6, and relics fell to 22 / 28 / 37% of medium / hard / nightmare quests ("i think 25% 30% 35% is fine"). So the paper's relic fit (one relic a merc a tier) asks for more relics than the designer now wants from quests: do not apply it; settle the relic count with the designer first, and refit the items with any new relic weight.
- **Converted captives recover (D-1103 point 4099, 2026-12-31; v6).** A captive becomes a merc or a thrall in one week, then loses 50% of the work and of the needed Morale or Terror at first, wearing off over the weeks of [v6-modules/Captives.md](design/v6-modules/Captives.md) part 10. The Resistance row and `P.captives.resistance`, `winOverMult`, `slope`, `minShare` are void in v6. Not on paper yet: what a recovering merc or thrall costs the table's rows, and the toggles that now run in a conversion week.
- **v6 must take the derived numbers, not v5's (31 December 2026; the designer: "the core balancing table were shifted a little so youll have to also rederive").** Derived anew: balance.md stands as `balance-table.mjs --doc` writes it, and the shift of point 4105 broke no rule (`--check` lists the same faults as before it, plus keys not applied). But v5's `params.ts` differs from the paper in 31 keys (costs, gold levels, Morale and Terror a level, ladder, wages, XP weeks, loot weights ...) and `data/balance.json` as well, and v5 stays as it is (point 4109), while v6-content.md reads both for the import. So the import reads a copy with the paper written in: copy v5, then `BAL_V5=<copy> node tools/balance-apply.mjs --except=start.`, again until it says "0 changed" (the second time, about 40 seconds each) *(Claude's; tried)*. Then only the older faults are left, and `P.factions.free` (R106: 0.39 / 0.92 / 1.86), which no tool writes. It gets its place in the plan with 2.0.
- **The Holiday Room is not in the table yet (D-1103 point 4234, 1 January 2027; v6).** Free people use everything a worker uses; with the room 1 to 4 of them use a tenth, which leaves the company 7% (level 6) to 3.5% (level 21) more ([holiday-room.md](design/holiday-room.md), "What it is worth"). It and the Mail Room also add 9 purchases: 4 in T1 (both builds, both steps to tier 2), 3 in T2 (*Thralls Welcome*, two steps), 2 in T3; at two purchases a week 2, 1.5 and 1 weeks. For C25.
