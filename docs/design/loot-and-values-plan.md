# Loot and values: the rework plan

> The road for the loot rework the designer opened on 2026-11-20 (D-1088 to D-1092, research E-0381). **Done and built (D-1088 to D-1102; playtest fixes D-1100 to D-1102; the paper redo E-0383); kept as the record.** Concepts were settled with the designer step by step. Each step is settled with the designer (concepts first, then numbers on paper), then derived on paper, then built. Pen and paper only: no auto-player or seed runs to tune or diagnose (balance.md section 0).

The main loot page: the Loot Catalogue, https://claude.ai/artifact/VdGhCdUWc6PUMQniHyZ3b4 (D-1097, D-1098: every loot thing's star, rarity, value and effect; the rarity odds). Older concept pages: the drop table https://claude.ai/artifact/ACTBHRP4AhxsgKNZc2cZAQ, the loot system https://claude.ai/artifact/VwrCiT7wv5emkjL8F9FFcV.

## Settled (designer, verbatim in the records)

- **Discount (D-1088, built):** a drop in kind takes only part of its worth from the card: goods, Materials and items 2/3, recruits and captives 1/2.
- **One rarity system (D-1089):**
  - Rarity = how often a thing drops, on one ladder (Common ... Mythic++). Tier (★) = how strong it is. An item's effect is separate again ("Add a craft skill" drops at Rare and rolls the skill's star).
  - Rarity sets a value band, and each thing is priced inside its band (option 3).
  - One rarity formula everywhere, from a power, with a per-kind weighting: a family's base rarity plus a step per tier.
- **The Inn is an outlier (D-1090):** it is balanced on its own, and nothing is pegged to it.
- **The Inn and the Captive Market (D-1095, superseding D-1091):** no gold cost and no slider; each gives a ticket each staffed week, its Effectiveness raising only the ticket's rarity. The Captive Market's buy step goes.
- **Loot (D-1092):**
  - One loot system for every reward: quests, contracts, captive requests, maybe events. "everything pay in loot" (D-1094 point 27).
  - **Loot:** priced by its budget, with about ±10% variance. It deals only what fits its budget: a 600 thing never drops from a 500 budget.
  - **The split is the source's, not the loot engine's** (D-1097 points 13 and 14): quests and every request pay half in gold and give the other half to the loot engine, which fills the budget it is given.
  - **The quest pull:** half gold. Each draw rolls a rarity, then a row in that rarity's pool. Each row has a weight, a requirement and a minimum and maximum budget. Gold ends the pull, and so does the third non-gold reward. A rarity with nothing that fits rolls down. Items appear from T2. There are 16 rows of rarity odds (4 tiers x 4 difficulties).
  - **The loot box:** quests can drop one. It takes 0.8 x its worth from the budget, so a 300 budget can drop a box worth up to 375. It is pre-rolled.
    - Its value swings widely around its worth, with jackpots possible.
    - It can hold anything, each thing's odds scaled so the box averages its worth.
  - Battle items are goods, never a drop.

## The order (the designer: values first, captives and relics before that)

1. **Value captives and relics. Done in concept: captives in [captives.md](captives.md) (D-1094, D-1095, D-1096), relics in [relics.md](relics.md) (D-1096: a Material carries its ticket's value and rarity, Craftsmanship is the Forger's skill, relic levels rejected).** The history below is kept for the record. The designer: XP has a WP value, a captive sells by its stars and skill levels, and Captive buyers pay more the higher the asked skill stands.
   - The rates exist on paper: 7 skill XP and 14.6 merc XP per Trainer WP. So 1 skill XP = 10/7 gold.
   - A captive's price = the XP its skills hold x 10/7, plus its stars' worth. Open: a star's own worth (Claude's lean: the work it saves under the star cap).
   - Relics: Claude proposes levels like skills, raised by the Forge's work, the effect by level fitted to RELICS / RELIC_ANCHORS. Open: the designer's yes.
   - The designer's answer (D-1094 points 6-14): the Level lesson is merc-only; captive training and selling is the third economy pillar; recruit and captive tickets are cheap in gold and rare by star (1★ Common, 4★ Epic); price by skill levels, with stars mattering through the caps; Terror raises a captive's maximum level; the Captive Market buys at about 1/2; the profit is captive orders; the XP rates are re-tuned after; relics wait.
   - Next: captive requests, concept page https://claude.ai/artifact/94n5MndonVCKdoHvj5gVuj. Settled: a request pays the captive's full price plus a bonus set by the ask (points 15, 19); a merc Trainer teaches a captive only up to its own level (point 16, built); requests live in a new building that copies the War Room's quest board exactly (point 25): two requests at the start, the Medium / Hard / Nightmare ladder, the asked levels on the player's slider, up to the highest merc level (point 26), easy one skill, medium two, hard a trait, nightmare a very specific unit (point 23), budget = the ask's WP x the quest multipliers (point 24) x (1 + its Effectiveness), so the bonus is (multiplier - 1) x the ask's value; a request stands several weeks and a reroll costs gold; the cycle is one captive sold every several weeks (point 20). It pays in loot, as every reward does (point 27). Open: the building's name and unlock; the numbers, derived later (point 18).
   - When it is settled, the thrall sale, the forge's cost, the combine cost, the XP items and the Material Unknowns follow.
2. **Values for everything else.**
   - Material Unknowns: today pegged to about one purchase of their tier; re-derive.
   - Recruits: work less wages over the horizon, though recruits grow with training and are limited by manpower.
   - Items (D-1097): the ticket items and the Tome are cut (built). Each item gets a level; its value = the easy quest's gold reward at that level. Being set with the designer.
   - Settled (D-1097): loot drops Material tickets, never relics (a relic only from the Prestige ladder's first relic prize); the Prestige ladder is a bonus outside the loot; events wait for their own rebalance; a merc's XP is not in a budget (thralls' passive XP fine); the combine's value is rolled from the two relics' values.
   - Each value sits inside its rarity's band.
3. **The rarity formula.**
   - The power -> rarity curve, shared by every source.
   - The per-kind base rarities: recruit Common, captive higher, Material higher.
   - Each source's power: a quest card (suggested: the merc WP at its threat level), a contract, an event, the Inn and Captive Market (WP + the slider's gold).
   - Open: are gold and materials inside the rarity roll or beside it? On paper, the number of finds a card brings is pinned by the key table's needs (E-0380's Unknowns a week).
4. **Loot (the quest pull and the rest). Done in concept: [loot.md](loot.md) (D-1097 the items, D-1098 the engine: the rarity draw, the loot table's rows, price multipliers, weights, unlocks pending).** The lines below are the older plan, kept for the record.
   - The pools by rarity, and the 16 rows of rarity odds.
   - The ±10% variance.
   - The War Room's lean (it multiplies a row's weight; the wanted good is the first draw).
   - The paper: the exact expectation over the budget and the draws (the method in the session's `rarity2.mjs`: a DP over the budget left and the non-gold draws made). Fit the derived weights to the needs; flag the designer's targets.
   - The discount carries over to every row, the consumable included.
   - Then contracts and events.
5. **The loot box. Settled (D-1099): no swing, rarity does the work, opened at once with a gacha reveal; from loot and added Prestige rungs only.**
6. **The Inn and the Captive Market (D-1095; D-1099: Effectiveness is increased rarity on the loot rule).** Each gives a ticket a week at no gold cost; build the Captive Market's ticket in place of its buy step, and reverse E-0380's Inn peg (`innWorkFor`, the captive floor, the paper's `innWork`) for D-1094's token line.
7. **Build and re-derive.**
   - Replace `P.quest.drops`, `P.quest.slotKinds`, `P.items.consumableDrop` and `P.quest.dropHalfStar` with the loot tables.
   - Re-run the whole paper (`balance-table.mjs --check`), and apply.
   - Tests, the WP golden, and one confirming run at the end at most.
   - A fresh audit of the trace list before calling it done.

## Open calls (ask the designer, in order)

- Step 1, the designer's order (2026-11-20): (1) the difficulties (proposed: https://claude.ai/artifact/LqCkHzB5wzvA6q7zmGk7NQ, stacking easy one skill, medium + a second, hard + a trait, nightmare + a third skill, not race and gender, D-1094 point 28); (2) the XP-to-WP rate, so a hard request takes sensible weeks (settled, D-1094 points 30-31: the skill XP table = 4 x 10 x (WP(L) - WP(1)), an easy request about 4 weeks; organic XP = the level's bar / its weeks; multipliers 1.75 / 2 / 3 / 4x); (3) the key table's mapping. Settled since (D-1094 point 32): one training formula for mercs and captives, the teacher's skill caps, a fresh captive 10 + 22.5 x (star - 1) gold, one-on-one lessons, a Guard (Intimidation) and a Teacher (the skill) a captive or thrall lesson with the cap the lower and the pay doubled, a token reroll, a request standing its training weeks x a leeway, the Captive buyers gone, skills carry. Proposed next: the buildings, https://claude.ai/artifact/2Gct2VYCJ6nA3t2negopfJ (settled: the Broker's Hall; a unit's level = its top skill, character XP and the Level lesson go, D-1094 point 33; proposed: Pit jobs Overseer (Intimidation) and Tutor (the taught skill), the Trainer reading the taught skill, Broker's Hall toggles soap / spirits / fragrance; settled D-1094 point 35: toggles oil / spirits / fragrance, no Job, HP from the level). The audit (Claude, 2026-11-20): derivable from what is settled: the skill XP table, organic and loan skill XP, a fresh captive's and a trained one's price, the Market's half, a request's budget and weeks, the Broker's Hall's Effectiveness and toggles' draw, the tomes and Skill XP items, the Pit's and the Ground's places once the pillar's size is set. Settled since (D-1094 point 36): one lesson a training building, the pillar folded into the squad's gold-gaining units, a flat reroll, quest XP to the skills used, a recruit on the captive's line. The one gap (D-1091's spending maximum below zero with token tickets) closed by D-1095: no gold cost, a ticket a week. The loot tables come after captives (the designer).. Then the pillar on the key table.
- Step 3: gold and materials inside or beside the rarity roll; each source's power.
- Step 5: the box's swing shape; where boxes come from.
- Elsewhere: showing a card's odds (Monster Hunter style); an item row's maximum budget.
