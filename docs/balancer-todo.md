# Balancer TODO

Open designer feedback from the current v5 playtest. Keep this list curated as more feedback arrives; recording an item does not authorize a balance change. Current numbers remain until the designer asks for the balance pass.

## Open

### BT-001 — Too much Prestige in the early game

**Priority:** high · **Status:** queued · **Reported:** 2026-11-04

Designer, verbatim:

> pls note that early game prestige balance is terrible, way too many prestige. i think the decision to make all buildings generate 3 prestige by default is not good. but just put in the "balancer todo" (pls keep track of one) (its going to be filled as i playtest)

Review the blanket **3 held Prestige per standing building**, especially non-Prestige buildings. The opening’s three buildings already give 9; constructing Library makes the passive total 12 before its staffed contribution. Revisit early research pacing and dedicated Prestige-building output together. No replacement number/rule approved; **do not change balance yet**.

Latest designer connection, verbatim (2026-11-05):

> (4) earlier stuff about all buildings having prestige is conflicting with the carrot stuff. i think you want the player to feel they have immediate goal to achieve and they should achieve it soon ish, the prestige one.

Tie the proposed source retune to the visible earned-Prestige milestone in [D-0362](decisions/D-0362-give-the-opening-an-earned-prestige-milestone-and-earlier-me.md); a starting baseline must not auto-complete the first goal.

### BT-002 — Morale progression should matter earlier

**Priority:** high · **Status:** queued / proposal awaiting review · **Reported:** 2026-11-05

Designer, verbatim:

> (3) the morale -> level cap needs to happen sooner instead of level 5 i think. what is the current one?

Current minimum Morale by level: Lv2 0; Lv3 1; Lv4 1; Lv5 1.5; Lv6 2; Lv7 3; Lv8 4; Lv9 5; Lv10 8. The gate already begins at Lv3, but a small positive score or trait modifier can permit several early levels. Make early food/housing improvements meaningful to growth, with Lv2 an early success and a deliberate improvement for Lv3/4. Check actual need scores and trait offsets before choosing new thresholds. Preserve later progression anchors unless explicitly revisited. No curve changed.

### BT-003 — Quest board is too safe / little difficulty spread

**Priority:** high · **Status:** queued · **Reported:** 2026-11-05

Designer, verbatim:

> also on todo: balancing is still not very good right now. e.g., from my testing all the quests are like 98% success.

Record the playtest report; seed/week and actual outcomes were not supplied in this message. Verify displayed odds against real fights and restore meaningful easy/medium/hard differentiation. The current estimator can show 98% when all 24 initial local simulations win: (24 + 0.5) / (24 + 1). That explains the repeated display, not whether a tuning fix is sufficient. Do not change probability labels to manufacture difficulty. Review threat/board scaling with the milestone recruit and earlier needs pacing in the proposed opening pass. No combat or estimate parameters changed.

## Balance-pass context

The broader round-11 bench and auto-player follow-up remain in [NOW.md](NOW.md). Use the accepted progress criteria in [design/balance.md](design/balance.md); collect further playtest feedback here before that pass.
