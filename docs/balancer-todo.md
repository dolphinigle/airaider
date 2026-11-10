# Balancer TODO

Open designer feedback from the current v5 playtest. Keep this list curated as more feedback arrives; recording an item does not authorize a balance change. D-0363 now stages a fast balance pass **after the new-feature proposal/implementation**, followed by designer playtesting. Do not begin it during the compaction checkpoint or before the feature stage.

## Open

### BT-001 — Too much Prestige in the early game

**Priority:** high · **Status:** DONE in the night pass (D-0422, E-0101; fix round D-0424, E-0102): blanket removed, ladder built (first rung 32, paid in weeks 2 to 4, never from the starting baseline, rungs spread), Prestige yields offset · **Reported:** 2026-11-04

Designer, verbatim:

> pls note that early game prestige balance is terrible, way too many prestige. i think the decision to make all buildings generate 3 prestige by default is not good. but just put in the "balancer todo" (pls keep track of one) (its going to be filled as i playtest)

Review the blanket **3 held Prestige per standing building**, especially non-Prestige buildings. The opening’s three buildings already give 9; constructing Library makes the passive total 12 before its staffed contribution. Revisit early research pacing and dedicated Prestige-building output together. D-0363 approves removing blanket standing-building Prestige; Library/research tuning belongs to the staged pass. Current code is still unchanged.

Latest designer connection, verbatim (2026-11-05):

> (4) earlier stuff about all buildings having prestige is conflicting with the carrot stuff. i think you want the player to feel they have immediate goal to achieve and they should achieve it soon ish, the prestige one.

Tie source retuning to the revised D-0364 proposal and accepted D-0366 constraints: first 3★ recruit ticket around week 2–3; frequent smaller gold/wood rewards; captive tickets instead of materials. Week5–6 for the next major ticket is the current proposed interpretation. These are timing targets, not measured results. A starting baseline must not auto-complete the first goal, and one oversized staffed output jump must not sweep the granular opening ladder. Prestige is held, not accumulated.

### BT-002 — Morale progression should matter earlier

**Priority:** high · **Status:** B3 on the new baseline (D-0478, E-0143, E-0144): the opening's Morale was a wood wall (Mess Hall weeks 8-12 on poor seeds, Morale -2 at week 12 on 4 of 8); with 16 start wood and 100 gold Morale at week 12 is 1.6-3.3 on 7 of 8, Morale-walled 12%. Earlier: DONE in the night pass (D-0423, E-0101; fix round D-0424, E-0102): Lv 3 to 8 now 1.5 / 2.5 / 3 / 3.5 / 4 / 4.5, Lv 10 to 13 12 / 21 / 30 / 41, Lv 15 to 17 60 / 73 / 87; anchors kept; the opening's Food chain (Farm, Cook at home) fixed in the auto-player; Morale-walled share 9% (line 10) still short; B3 (E-0115, E-0118): Morale now runs ahead of levels (week 12 mean level 2.5-4.0 against Morale level 2-8.2; walled 6-7% weeks 9-120), so the cap barely bites; workXp 20 moved weeks 9-60 only 7% to 9% and cut late quest pay, rejected; biting sooner needs the gate table or anchors moved (a designer question) (at 58d23e64, before D-0449..D-0453; recheck on the new baseline) · **Reported:** 2026-11-05

Designer, verbatim:

> (3) the morale -> level cap needs to happen sooner instead of level 5 i think. what is the current one?

Current minimum Morale by level: Lv2 0; Lv3 1; Lv4 1; Lv5 1.5; Lv6 2; Lv7 3; Lv8 4; Lv9 5; Lv10 8. The gate already begins at Lv3, but a small positive score or trait modifier can permit several early levels. Make early food/housing improvements meaningful to growth, with Lv2 an early success and a deliberate improvement for Lv3/4. Check actual need scores and trait offsets before choosing new thresholds. Preserve later progression anchors unless explicitly revisited. D-0363 confirms that numerical Morale gating is for the balancer after features. Keep guidance needs-driven; no curve changed yet.

### BT-003 — Quest board is too safe / little difficulty spread

**Priority:** high · **Status:** DONE in the night pass (D-0423, E-0101; fix round D-0424, E-0102): threat by squad size and difficulty (medium 0.94, hard 0.92), pay for risk, odds shown as sims; board easy 90-95 / medium 64-76 / hard 45-61%, but the taken win rates stay 94-99% (bimodal cards, E-0102); B3 (E-0115, E-0119): hard 41-54% of quests, won easy 98-100 / medium 86-98 / hard 92-97%; deaths 2.6 per 100 weeks, all on hard quests; a death-aware player (deathCost 3 or 10) drops to 0.4-0.5 deaths but takes hard 16-18% late and loses 40% of late quest pay over wages, rejected (at 58d23e64, before D-0449..D-0453; recheck on the new baseline) · **Reported:** 2026-11-05

Designer, verbatim:

> also on todo: balancing is still not very good right now. e.g., from my testing all the quests are like 98% success.

Record the playtest report; seed/week and actual outcomes were not supplied in this message. Verify displayed odds against real fights and restore meaningful easy/medium/hard differentiation. The current estimator can show 98% when all 24 initial local simulations win: (24 + 0.5) / (24 + 1). That explains the repeated display, not whether a tuning fix is sufficient. Do not change probability labels to manufacture difficulty. Review threat/board scaling with the milestone recruit and earlier needs pacing in the proposed opening pass. No combat or estimate parameters changed.

### BT-004 — Normal fights drag and combat is unreadable

**Priority:** high · **Status:** assigned to fast balance phase after features · **Reported:** 2026-11-05

Designer, verbatim:

> (4) yes. also should blaancer fix the fight balance: the fights last for like 60 seconds now? pls check loop hero, the long fights are for bosses, earliers should be faster. so less hits instead of super fast battles, player like watching as long as its understandable. right now its completely not undesrtandable.

Normal encounters should be shorter than bosses through fewer meaningful hits/actions, while retaining understandable visual pacing. Player enjoys watching readable battles. Measure simulated seconds, hit/action counts and GUI playback time separately; the reported roughly 60 seconds is not yet verified. Study actual Loop Hero combat as requested before selecting timing targets. Do not use faster playback as the fix. Keep the pass fast and include challenge/odds calibration (BT-003), rather than changing duration in isolation. No combat parameters, timing targets or animation changes approved/implemented at this checkpoint.

### BT-005 — Clear goals the player wants to pursue

**Priority:** core · **Status:** assigned to later fast balance; D-0369 · **Reported:** 2026-11-05

Designer, verbatim:

> pls record the key balancer job i.e: making sure player has clear goal, and making sure player WANTS gold / something (same in say "probably stolen" game where gold is very valuable?).

Keep Prestige/next reward visible and reachable, tied to an improvement the player wants. First 3★ recruit target around week2–3; subsequent meaningful rewards frequent. Threshold spacing and small rewards are balancer-owned under D-0367. Check an actual opening player's next wanted purchase/recruit/room or level improvement and why it matters, not just automated progress counters. No new prescribed building chain or story/hint scope implied.

Latest designer note, verbatim (2026-11-08): "and for balncer: players should really want gold, i.e., theres always something they want to spend gold in eg another ugprade etc." Acceptance: at every stage of a bench run there is a next wanted gold sink within reach (an upgrade, building, recruit, room), and gold on hand never sits idle for long (see BT-006, BT-008).

### BT-006 — Desirable gold uses and opportunity costs across home, requests and quests

**Priority:** core · **Status:** assigned to later fast balance; selected types saved D-0379; acquisition/preparation/budget plan consolidated D-0389; weekly rules accepted D-0372/0374/0376/0378 · **Reported:** 2026-11-05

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

**Priority:** core · **Status:** the endless gold-only track is BUILT as D-0453's per-good output boosts (engine, text UI, auto-player, bench; placeholders: +20% a copy, 80 / 160 / 320 / 640 g by tier, ×1.25 a copy, no cap; the unlimited Jobs' slots lost their Prestige, D-0455); the curve (percent, growth, diminishing or not) is the next balance pass's. Before: B2 tried, numbers not changed: Tier 3/4 gold x1.5 with slot copies +75% cost 5 rungs by week 120 and walled gold 76% on a seed, and with more late quest pay the idle gold came back (E-0112); two premium tickets a tier cost rungs on every seed (E-0114) · **Reported:** 2026-11-06

Designer, verbatim:

> i think we just need to make a lot of upgrades much more epxnsieve, especiallyt he infinitely repeatable ones, as gold sinks.

Raise one-time upgrade and building costs and make the repeatable ones (worker slots, effectiveness, the output boosts that replace the Refinement track, D-0453) steeply but gently rising so gold always has a next use. Keep the next purchase about 4–8 weeks of that tier's surplus away (D-0302), index price to ambition (tier, shared counter), not to the bank, and avoid steep exponentials (E-0013 C2). Check gold piles late (E-0027, E-0044). No numbers changed.

### BT-009 — Gold avenues: spec into quests or requests

**Priority:** core · **Status:** B5 loop 2 (E-0157, E-0159): holds on seeds 1-8 (+26% quest gold over spread) and fresh 201-208 (+24%), fails on held-out 101-104 (-14%, E-0155: starred cards under the take line); starFoeFactor 1.02 rejected (worse on gold, rungs, deaths); the War Room star's harder-and-richer is a designer question. Earlier: B2 on the new baseline (D-0477, E-0139): the War Room star is the richer quest, so the all-in quest player out-earns spread (938 against 837 quest gold a week, seeds 1-4) for level rungs (163 against 167); the requests player 167 rungs on 773 quest + 48 office gold a week; every profile passes the progress lines, the currency line fails on seed 1 for spread and requests. Before: loan habit (D-0445, E-0111) lifts the requests player's office from 28 to 49 gold a week (5%, E-0113); every profile passes the progress lines, the currency line fails on gold for 1-2 of 4 seeds; the office as a rival avenue waits on the designer (NOW.md) · **Reported:** 2026-11-06

Designer, verbatim: "the game should open up avenues for making gold and balancer should take this into account: either 'spec' into quest, requests, or craft. both speccing to one and ignoring the rest and speccing a little into evertyhing should work. speccing costs both prestige but mostly gold -- we want to make gold feels valuable by having clear sinks." Crafting was then dropped (D-0425: "lets drop crafting altogether for now"), so two avenues remain.

Run the bench with profiles: all-in quest, all-in requests, and spread (`--profile quest|requests|spread`). All three should pass the balance.md lines. The two avenues are the War Room (quests only; the Inn and the squad are general) and the Contracts Office. Spec nodes cost Prestige (held while on) plus mostly gold, with a small goods share; the Contracts Office is unlocked by Library research. Watch whether spec is too cheap in Prestige because Builds cost none. Check gold never piles up (E-0027, E-0044) and always has a next sink (BT-008). BT-004 (unreadable fights) is left alone for now. First numbers (E-0100, with a craft profile that is gone): quests carry 70 to 97% of the gold and the Contracts Office about 6 gold a week, so the avenues are far from balanced.

### BT-010 — No hoarding: waiting for a stronger worker must not be the best play (forge and captive training)

**Priority:** core constraint on the forge design · **Status:** B3 (E-0115): holds by the threshold rule, no hoarding habit to fix: in the engine's preview skill past the threshold changes nothing, below it an unaimed forge loses nothing and the heaviest aim 0.15 star a level short (4 levels take about 55 weeks); the auto-player forges within 1 week at or over the threshold on 26 of 30 forges. The E-0068-style hoard-policy bench was not run (the preview shows it cannot gain) · **Reported:** 2026-11-07

Designer, verbatim: "(for balancer: there must be a mechanic to prevent player hoarding, e.g., say if quality increase proportionally to smithing smith skill, then the optimal play is to hoard until smith is leveld 20 right? need to prevent thsi)"

The class: any process whose result scales with a worker's skill rewards holding the input until the skill is high (RimWorld masterwork hoarding). Fix the class for the forge and for captive training, not the one example. Claude's starting proposal, for the balancer to tune: (1) the **Material's own stars set the ceiling** (trait tier and pin count); worker skill is only a **threshold** to attempt it (about 2 x star - 1, so a 4-star Material needs skill 7, not 20) plus a small, saturating odds bonus, so skill past the threshold buys almost nothing; (2) **time value**: a placed relic earns its slot effect, Prestige and Morale every week, so forging now beats forging later; (3) a **small holding cap** (a few Materials, raised by an upgrade); (4) captives already cost food, a cell and Terror to hold, which is their holding cost. **Acceptance test (E-0068 style):** bench a "hoard until best worker >= X" auto-player policy against "forge on arrival"; forge-on-arrival must score at least as high on Prestige and gold at weeks 30, 60 and 120.

### BT-011 — Captives and the forge are semi-optional; captive numbers (D-0428, proposed)

**Priority:** core constraint · **Status:** B5 loop 2 (E-0159): fails on fresh 201-208 (ignore earlier on rungs 6-20, 0.95 / 0.90 / 0.98; ahead at week 120 on 2 of 8; idle gold 11%) and held-out 101-108 (E-0155); passes on 1-8; the bound is a designer question (NOW.md). Earlier: B3 on the new baseline (D-0478, E-0144): semi-optional by the bound ignore/normal week ratio at most a tie before rung 20 and 10-40% later after: 0.95-1.0 to rung 20, 1.11-1.23 from rung 21, the normal player ahead at week 120 on 8 of 8; pens at build tier 1 rejected (gold walls 2 seeds); Pit lessons 122 skill XP (the Intimidation Trainer, a designer question). Earlier B3: pens used (D-0448, E-0116: captives kept while a pen is free; pens stocked 26-108 of ~100 weeks, Pit lessons on 8 of 8 seeds, 109 buyers filled); the ignoring player pays rungs 5-20 about 20% sooner and trails from rung 30 (ratio 1.2) (at 58d23e64, before D-0449..D-0453; recheck on the new baseline); the B3 confirm did not run (stopped when D-0449..D-0453 changed the baseline; E-0121 abandoned) · **Reported:** 2026-11-07

Designer, verbatim: "pens free with cap yes but definitely needs to be built first before you can start getting captive tickets. and same with crafting it should be "semi-optional" content, i.e., you can ignore it if youre ok with progressing slower."

Acceptance test: an auto-player that never builds pens and never forges must still reach every Prestige rung, later than one that uses both. Tune: the pen cap per tier, the upgrade fee, the captive buyer's premium and rate, the skill price slope (R x (1 + 0.15 x (best BASE skill - 1)) is the start), the Pit work-point rate and seat count, and the cell count (the few). Check whether training captives beats just selling them (D-0428 "hollow" worry), and keep BT-010's no-hoarding test for the pens.

Tooling (built, stage S5, D-0438): `bench --ignore` plays the player who ignores both (`HABITS.ignoreOptional`); the bench prints the rungs paid and the week each was first paid per seed, and the pens' signals (captives held, Pit lesson XP, sold, sold to a buyer, upgraded, captive tickets bought at the Market, gold net of those tickets). Smoke E-0104 (untuned, seeds 1 to 3, 60 weeks): rungs by week 60 are 31 / 28 / 29 ignoring against 38 / 36 / 37 normal. Pit lessons barely run (30 skill XP over three seeds), because upgrades empty the pens and few rosters hold Intimidation. S7 (D-0442) adds the drop side: quest drop slots pay gold 30% / goods 25% / an Unknown 45% (`P.quest.goldDropShare`), Unknown kinds recruit 30 / captive 20 / Material 2, the ladder's prize cycle and stars (`P.prestige.ladder`), the rare-find thresholds (`P.finds`); the bench prints a Finds section (Unknowns gained by kind and source, Materials found against the Smithy's week, captives before and after the pens, the find moments).

## Balance-pass context

The broader round-11 bench and auto-player follow-up remain in [NOW.md](NOW.md). Use the accepted progress criteria in [design/balance.md](design/balance.md); collect further playtest feedback here. Latest work order is D-0363: new-feature proposal/review, agreed feature implementation, fast balance pass, designer playtest. The old full round-11 sweep does not override that sequence.

### BT-013 — Mercs should hold a few more skills now that each skill rolls its own star (designer, 2026-11-09)
Designer: "with the new 'each skill is rolled for star separtely' i think you want each merc to have a bit more skills. maybe +1 to everything." Today a merc has on average 3.38 starred slots (`P.roster.starredCount` [2,5] [3,55] [4,37] [5,2.7] [6,0.29] [7,0.01], D-0345; 1-2 battle skills share one slot, `battleCount` 50/10/40) plus every common skill at 1★. Claude's reading of "+1 to everything": shift the starred count up one (3 to 7 slots, average about 4.4), leave the battle count and the star curve (D-0464) alone. It is the balancer's call whether that or a smaller step (+0.5 average) plays right: more skills make every unit stronger and cheaper to Star-up toward, so check quest difficulty (foes follow the squad), the first rung, Skill Star-up's price, the roster's idle skills (a skill nobody uses is dead weight) and BT-012 (units stay worth keeping). Run it as its own bench step after the current B5 round, not mixed into it.

### Player model: the auto-player stands for a competent human (designer, 2026-11-09)
Designer: "just maek sure balancer take into account that playesr are NOT dumb and does not make random decisions, yea?" The bench's auto-player (HABITS) is a stand-in for a player who reads the screens, plans and reacts, never one who picks at random. So: (1) when a bench shows a failure, first ask whether a sensible human would also hit it; if the cause is a dumb habit (a squad pick, a missed purchase, a stall a person would see at once), fix the habit in `policy.ts`, never bend the game's numbers around it; (2) never loosen a rule, price or reward only because the auto-player cannot use something well; (3) a pass that comes from the auto-player doing something no person would do (a stall loop, hoarding unused goods) does not count; (4) the variant profiles (`--ignore`, quest, requests, spread) are different sensible styles, not stupid ones; (5) list in the experiment any line that rests on a habit a human might play better or worse. Related: BT-005, BT-012.

### BT-012 — Units are grown, not replaced (D-0468)
Measure, per auto-player run: the share of the starting roster alive and in the squad at the end, dismissals and deaths per run, and the weeks for a Lv 1 high-star recruit to match a veteran of the same skill (should be long, never shorter than the training cost warrants). Acceptance: most starting characters last the run; a better recruit never makes a veteran worth dismissing; an ignoring player is not forced to swap units to progress. Related: D-0464 (potential rises over the game), Skill Star-up (D-0308, built in X3: D-0474).

B3 (E-0145, E-0146; who-left log in `experiments/E-0144-…/diag-bench2.ts`): dismissals are rookie churn (82 over 8 x 120, all but one Lv 1-5 within 15 weeks of hire); the starters are lost to deaths of Lv 10-14 veterans on hard quests (6 of 10 lost); starters alive 14 of 24; a death-aware chooser (deathCost 3) did not keep more (rejected). Tooling (built, X3, D-0474): the bench's "Units are grown, not replaced" section prints per seed the Skill Star-ups bought, their gold and share of the gold spent at home, the first one's week and the target stars bought, the starting roster alive at the end (and how many of them quested in the last 10 weeks), dismissals and deaths; the median table adds `stUp stUpG` (cumulative). Not built yet: the weeks for a Lv 1 high-star recruit to match a veteran. Skill Star-up's price (`P.starUp`: gold 80 ×1.6 a half star, 4 WP of the target tier's cost-rung goods ×1.6, the Library) and the auto-player's habit (`HABITS.starUpCapGap` 2, `starUpKeepWeeks` 2: a used skill within 2 levels of its star cap; the top goal's gold kept unless the skill is at its cap and the goal is not short of gold) are placeholders. First read (seeds 1-4, 60 weeks, untuned): 5 / 10 / 6 / 8 star-ups (448 / 1319 / 576 / 938 g, 2-5% of the gold spent at home; mostly 1★ common skills to 1½★, a few to 2★ and 2½★); starting roster alive at the end 8 of 12 (the same with no star-ups); dismissals 5-10 a run (the auto-player swaps weak recruits for better ones: the D-0468 principle says this should fall); Prestige rungs by week 60 28 / 26 / 31 / 33 against 28 / 28 / 31 / 33 without star-ups (E-0131).
