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

## Balance-pass context

The broader round-11 bench and auto-player follow-up remain in [NOW.md](NOW.md). Use the accepted progress criteria in [design/balance.md](design/balance.md); collect further playtest feedback here. Latest work order is D-0363: new-feature proposal/review, agreed feature implementation, fast balance pass, designer playtest. The old full round-11 sweep does not override that sequence.
