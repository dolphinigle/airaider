# Loot and values: the rework plan

> The road for the loot rework the designer opened on 2026-11-20 (D-1088 to D-1092, research E-0381). Concepts are being settled with the designer step by step; **nothing past D-1088 is built**. Each step is settled with the designer (concepts first, then numbers on paper), then derived on paper, then built. Pen and paper only: no auto-player or seed runs to tune or diagnose (balance.md section 0).

Concept pages: the drop table https://claude.ai/artifact/ACTBHRP4AhxsgKNZc2cZAQ, the loot system https://claude.ai/artifact/VwrCiT7wv5emkjL8F9FFcV.

## Settled (designer, verbatim in the records)

- **Discount (D-1088, built):** a drop in kind takes only part of its worth from the card: goods, Materials and items 2/3, recruits and captives 1/2.
- **One rarity system (D-1089):**
  - Rarity = how often a thing drops, on one ladder (Common ... Mythic++). Tier (★) = how strong it is. An item's effect is separate again ("Add a craft skill" drops at Rare and rolls the skill's star).
  - Rarity sets a value band, and each thing is priced inside its band (option 3).
  - One rarity formula everywhere, from a power, with a per-kind weighting: a family's base rarity plus a step per tier.
- **The Inn is an outlier (D-1090):** it is balanced on its own, and nothing is pegged to it.
- **Inn and Captive Market spending (D-1091, accepted):**
  - A gold slider, 0 to 100% of a maximum per tier.
  - The maximum = the average ticket value less the gold value of the staff's WP. Example: a 300-gold ticket less 10 WP (100 gold) gives 200.
  - The ticket value is primary, and the Inn derives from it.
  - The Captive Market gives its captive straight to the pens; the old buy-it-in-the-Market step goes.
- **Loot (D-1092):**
  - One loot system for every reward: quests, contracts, maybe events.
  - **Loot:** priced by its budget, with about ±10% variance. It deals only what fits its budget: a 600 thing never drops from a 500 budget.
  - **The quest pull:** half gold. Each draw rolls a rarity, then a row in that rarity's pool. Each row has a weight, a requirement and a minimum and maximum budget. Gold ends the pull, and so does the third non-gold reward. A rarity with nothing that fits rolls down. Items appear from T2. There are 16 rows of rarity odds (4 tiers x 4 difficulties).
  - **The loot box:** quests can drop one. It takes 0.8 x its worth from the budget, so a 300 budget can drop a box worth up to 375. It is pre-rolled.
    - Its value swings widely around its worth, with jackpots possible.
    - It can hold anything, each thing's odds scaled so the box averages its worth.
  - Battle items are goods, never a drop.

## The order (the designer: values first, captives and relics before that)

1. **Value captives and relics (D-1094, proposed; the payback horizon is dropped).** The designer: XP has a WP value, a captive sells by its stars and skill levels, and Captive buyers pay more the higher the asked skill stands.
   - The rates exist on paper: 7 skill XP and 14.6 merc XP per Trainer WP. So 1 skill XP = 10/7 gold.
   - A captive's price = the XP its skills hold x 10/7, plus its stars' worth. Open: a star's own worth (Claude's lean: the work it saves under the star cap).
   - Relics: Claude proposes levels like skills, raised by the Forge's work, the effect by level fitted to RELICS / RELIC_ANCHORS. Open: the designer's yes.
   - The designer's answer (D-1094 points 6-14): the Level lesson is merc-only; captive training and selling is the third economy pillar; recruit and captive tickets are cheap in gold and rare by star (1★ Common, 4★ Epic); price by skill levels, with stars mattering through the caps; Terror raises a captive's maximum level; the Captive Market buys at about 1/2; the profit is captive orders; the XP rates are re-tuned after; relics wait.
   - Next: captive orders, concept page https://claude.ai/artifact/94n5MndonVCKdoHvj5gVuj. An order pays the captive's full price plus a bonus (point 15). A merc Trainer teaches a captive only up to its own level (point 16, built). The bonus is set by the ask: (oomph - 1) x the asked skill's value at the asked level, the oomph from a table like the quest multipliers (point 19). Orders live in a new building (point 17), where the player picks the difficulty (higher asks more, pays a higher oomph) and each week dismisses the request or keeps it; the cycle is one captive sold every several weeks (point 20). The difficulty is a slider over the request level (about the unit-level scale); one request, and from the building's T3 a second (point 21). A T2 upgrade opens difficulty: easy one skill, medium two skills, hard a trait, nightmare a very specific unit (point 23), the multipliers starting at the quests' 1.75 / 2 / 2.25 / 2.5x (point 24). The bonus = the ask's WP x 10 x the multiplier (point 22); open: x the multiplier or x (multiplier - 1). The bonus and the rates are derived from the key table later (point 18). Open: the building's name and unlock.
   - When it is settled, the thrall sale, the forge's cost, the combine cost, the XP items and the Material Unknowns follow.
2. **Values for everything else.**
   - Material Unknowns: today pegged to about one purchase of their tier; re-derive.
   - Recruits: work less wages over the horizon, though recruits grow with training and are limited by manpower.
   - Items with a rate: tomes and Skill XP from the Training Ground's XP per WP; heals from the merc-weeks of WP lost to an injury.
   - Items without a rate (raise, add a skill, exalt, annul, the rerolls, the attribute trade): their own values, tuned, as targets for the designer.
   - Each value sits inside its rarity's band.
3. **The rarity formula.**
   - The power -> rarity curve, shared by every source.
   - The per-kind base rarities: recruit Common, captive higher, Material higher.
   - Each source's power: a quest card (suggested: the merc WP at its threat level), a contract, an event, the Inn and Captive Market (WP + the slider's gold).
   - Open: are gold and materials inside the rarity roll or beside it? On paper, the number of finds a card brings is pinned by the key table's needs (E-0380's Unknowns a week).
4. **Loot (the quest pull and the rest).**
   - The pools by rarity, and the 16 rows of rarity odds.
   - The ±10% variance.
   - The War Room's lean (it multiplies a row's weight; the wanted good is the first draw).
   - The paper: the exact expectation over the budget and the draws (the method in the session's `rarity2.mjs`: a DP over the budget left and the non-gold draws made). Fit the derived weights to the needs; flag the designer's targets.
   - The discount carries over to every row, the consumable included.
   - Then contracts and events.
5. **The loot box.** Its swing table (shape and width: the designer's numbers), where boxes come from beyond quests, its contents scaled to its worth, pre-rolled.
6. **The Inn and the Captive Market.** Derive their slider maxima per tier from the ticket values (D-1091). Build the slider and the straight-to-pens Captive Market, reversing E-0380's Inn peg (`innWorkFor`, the captive floor, the paper's `innWork`).
7. **Build and re-derive.**
   - Replace `P.quest.drops`, `P.quest.slotKinds`, `P.items.consumableDrop` and `P.quest.dropHalfStar` with the loot tables.
   - Re-run the whole paper (`balance-table.mjs --check`), and apply.
   - Tests, the WP golden, and one confirming run at the end at most.
   - A fresh audit of the trace list before calling it done.

## Open calls (ask the designer, in order)

- Step 1: the bonus, x the multiplier or x (multiplier - 1); the orders building's name and unlock; then the paper (the oomph along the slider, the XP rates, the captive pace); relics after captives.
- Step 3: gold and materials inside or beside the rarity roll; each source's power.
- Step 5: the box's swing shape; where boxes come from.
- Elsewhere: showing a card's odds (Monster Hunter style); an item row's maximum budget.
