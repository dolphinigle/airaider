# Balancer TODO

Open designer feedback from the current v5 playtest. Keep this list curated as more feedback arrives; recording an item does not authorize a balance change. D-0363 now stages a fast balance pass **after the new-feature proposal/implementation**, followed by designer playtesting. Do not begin it during the compaction checkpoint or before the feature stage.

## Open

### BT-001 — Too much Prestige in the early game

**Priority:** high · **Status:** removal agreed; execute in staged opening pass · **Reported:** 2026-11-04

Designer, verbatim:

> pls note that early game prestige balance is terrible, way too many prestige. i think the decision to make all buildings generate 3 prestige by default is not good. but just put in the "balancer todo" (pls keep track of one) (its going to be filled as i playtest)

Review the blanket **3 held Prestige per standing building**, especially non-Prestige buildings. The opening’s three buildings already give 9; constructing Library makes the passive total 12 before its staffed contribution. Revisit early research pacing and dedicated Prestige-building output together. D-0363 approves removing blanket standing-building Prestige; Library/research tuning belongs to the staged pass. Current code is still unchanged.

Latest designer connection, verbatim (2026-11-05):

> (4) earlier stuff about all buildings having prestige is conflicting with the carrot stuff. i think you want the player to feel they have immediate goal to achieve and they should achieve it soon ish, the prestige one.

Tie source retuning to the revised D-0364 proposal and accepted D-0366 constraints: first 3★ recruit ticket around week 2–3; frequent smaller gold/wood rewards; captive tickets instead of materials. Week5–6 for the next major ticket is the current proposed interpretation. These are timing targets, not measured results. A starting baseline must not auto-complete the first goal, and one oversized staffed output jump must not sweep the granular opening ladder. Prestige is held, not accumulated.

### BT-002 — Morale progression should matter earlier

**Priority:** high · **Status:** assigned to fast balance phase after features · **Reported:** 2026-11-05

Designer, verbatim:

> (3) the morale -> level cap needs to happen sooner instead of level 5 i think. what is the current one?

Current minimum Morale by level: Lv2 0; Lv3 1; Lv4 1; Lv5 1.5; Lv6 2; Lv7 3; Lv8 4; Lv9 5; Lv10 8. The gate already begins at Lv3, but a small positive score or trait modifier can permit several early levels. Make early food/housing improvements meaningful to growth, with Lv2 an early success and a deliberate improvement for Lv3/4. Check actual need scores and trait offsets before choosing new thresholds. Preserve later progression anchors unless explicitly revisited. D-0363 confirms that numerical Morale gating is for the balancer after features. Keep guidance needs-driven; no curve changed yet.

### BT-003 — Quest board is too safe / little difficulty spread

**Priority:** high · **Status:** queued · **Reported:** 2026-11-05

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

### BT-006 — Desirable gold uses and opportunity costs across home, requests and quests

**Priority:** core · **Status:** assigned to later fast balance; selected types saved D-0379; acquisition/preparation/budget plan proposed D-0388; weekly rules accepted D-0372/0374/0376/0378 · **Reported:** 2026-11-05

Designer, verbatim:

> most importantly though need a "sink" for the reward -- probably gold? -- this is balancer job.

The player must want the reward because it buys something useful and attractive. Jointly tune income, prices, availability and desired purchases across buildings/upgrades/capacity, goods, recruits and forging; use existing systems first. D-0371 explicitly includes gold, goods and tickets as request rewards; tune their value and availability together. Avoid surplus with nothing wanted to buy, arbitrary fees as a substitute for desire, and making gold the only progression resource. Cross-check findings E-0013 C/C2, E-0014, E-0026–0028 and E-0044: higher prices/unwanted merchant stock alone did not make a sink, useful bulk buying helped, all-purpose gold created other problems.

For the proposed requests, compare net reward per assigned merc-week and consumed goods, alongside forgone home output and quest contribution. D-0372 fixes optional star-tiered current-week requests behind a new building, instant or one-week fulfillment, and independent good/bad events introduced at the start of a week around week3–5, never game start. Hosting, sponsored expeditions and paid burdens are rejected. D-0376 adds relic buyers and commissions forging from gear materials: compare relic loss/home benefits and consumed material plus forging cost against the reward and keeping/ordinary sale. D-0378 adds performance-priced competition variants within personnel hire and quality/match-priced relic buyer variants; tune payment range/curve and show preview terms, comparing returns to fixed-pay offers. Relic loans rejected. Factions are after v5. Difficulty stars must reflect actual requirements/commitment; D-0374 specifies rising minimum skill-star qualifications for person requests and two skill/trait requirements at highest difficulty. Traits remain binary. Reward-ticket quality and overall unit stars are separate numbers. Exact onset and tier budgets are for balancing. Tune building affordability/unlock timing, offer quantities/deadlines/refresh and demand premiums together with reward sinks; do not turn every order into an automatic buy-and-resell arbitrage or require every request to be immediately fulfillable. A relevant limited request should sometimes justify moving a specialist; it should not always dominate home work or quests. Check quest-specific roster growth/tickets as well as headline gold. This is a design target, not authorization for a new sink, reward multiplier or economy sweep now. The designer's “probably stolen” comparison is a reference to the desired feeling, not verified research about that game.

D-0388 proposes a focused request pass after implementation: compare net rewards using the shared WP/gold peg, consumed goods/material/forge cost and foregone worker/asset use; fixed pay versus competition tier expectations; relic price premium versus keeping/ordinary sale; ticket value/pacing independent of request stars. Review concrete usable/ignored offers, assignment changes, effects on next Prestige goal, wanted purchases/gap and stock/gold piles. Offer mix, minimum talent thresholds, benchmark/variance, payout curves and Office costs stay tunable. No numerical request values or target acceptance/win rates accepted by this proposal; no full 240-week sweep requested.

Latest D-0387/D-0388: prisoners sale/preparation only, Docile required for lessons, no prisoner Terror skill ceiling or character EXP. Docile origin proposed rolled; tune candidate availability/leaning odds and preparation time without restoring general trait courses. Training uses teacher WP with associated one/two students; working students get character EXP plus relevant skill XP, prisoners skill XP only. Normal commission outcome/retained gear and costly War Room leanings remain. No numeric changes or balance evidence.

### BT-007 — Real/effective HP levels and independent skills

**Priority:** core dependency of training/refined requests · **Status:** selected D-0387, exact plan D-0388 proposed · **Reported:** 2026-11-06

Designer, verbatim:

> level remains apped by morale, if the morale drop to below, the "effective level" decrease meaning hp decrease. wage is based on REAL level not effecitev level.

Mercs/Thralls keep real unit level/character EXP. Morale/Terror supports effective level and HP, earned real level determines wages. Earlier level removal/body-only HP/skill-priced wage proposal is withdrawn. Check skill progress independent of unit-level ceilings, talent steep soft caps and support pressure, not a hidden highest-skill global level. Exact real-level-up support gating/EXP banking and gear/cap semantics are D-0388 recommendations for review.

Measure support loss lowering both usable skills and HP while wages remain real; preview and quest estimates must use actual supported HP. Weekly base recovery must settle against final support, avoiding stale HP above cap or unintended extra healing. Merc quest/work/training and thrall work/training EXP pace must remain useful alongside independent skill growth. Prisoner training receives no unit EXP; proposed induction starts new worker real1/EXP0 but keeps learned skills, while old saved workers keep their actual earned levels/EXP. Tutor throughput and talent/search value still matter.

Recheck BT-002 early needs and BT-003/004 quest challenge/readable hit counts with new HP effects; old bench results are starting evidence, not validation. Docile candidate rarity, talent, WP and deadlines must leave an actionable route to prisoner orders. No combat/wage/EXP numbers changed yet.

## Balance-pass context

The broader round-11 bench and auto-player follow-up remain in [NOW.md](NOW.md). Use the accepted progress criteria in [design/balance.md](design/balance.md); collect further playtest feedback here. Latest work order is D-0363: new-feature proposal/review, agreed feature implementation, fast balance pass, designer playtest. The old full round-11 sweep does not override that sequence.
