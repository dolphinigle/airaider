---
id: D-0152
title: "Currencies: rare quest drops; tiered star-ups, gold-hungry hones, very rare rerolls with a spill drawback"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0029]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

The designer, 2026-10-24: "end game "balance" is about "currency" chase, eg the forge upgrade currencyk the currency to reroll hero skills, etc (make them rare drops from quests) (follow path of exile "currencies")". Claude drafted seven currencies (Path of Exile orbs mapped onto kits and mercs). The designer:

"star up should come in varieties, e.g., a 3* star up means it upgrades one star to MAX 3 star. the max star up is 4.5 stars and that one is EXTREMELY rare. hone is uncommon yea. mod reroll for skills should be very rare, since this bypass ai and just engine reroll them. mod add is bad, no. skill swap should be very rare as well and make it have a drawback, eg, a chance to also skill swap ANOTHER skill. same as mod reroll, should have a chance to mod reroll another one too. seed reroll should be very rare -- all reroll items should be very rare and mainly endgame chase. the only more common ones are the upgrades and hones, but rmb upgrade is star-limited and HONE should cost a lot of gold."

## Decision

**Currencies are rare quest drops**, Path of Exile style, and **the endgame chase** (with D-0151's rare materials). Names are working.

**The more common ones (the upgrades):**
- **Star-up, tiered:** an N★ star-up raises a merc by 1★, to at most N★ (a 3★ star-up takes a 2★ merc to 3★ and a 2½★ merc to 3★). Tiers run 2★ to **4½★, the top, extremely rare**; none reaches 5★, so 5★ stays a pull. Rarer the higher the tier.
- **Hone** (D-0137: +1 kit level, odds by kit star, a fail destroys the kit): **uncommon**, and **each use also costs a lot of gold** (price from E-0014 B).

**Very rare, the endgame chase (the rerolls):** every reroll has a **spill drawback**: a chance to hit a second target of the same kind too.
- **Kit Mod Reroll:** rerolls a kit's mods, same count, still steered by the material's traits. Spill: another kit in the merc's locker (Claude's reading of "same as mod reroll").
- **Ability Reroll:** the engine rerolls the mods on one battle skill's abilities, bypassing the AI's pick. Spill: another battle skill's abilities.
- **Skill Swap:** replaces one skill with a pick of 1 of 3. Spill: another skill is swapped too.
- **Seed Reroll:** rerolls the merc's level-up seed.

**Rejected:** adding a mod (the designer: "mod add is bad, no").

**Claude's (to tune in sims):** drop odds rise with quest stars and length; higher star-up tiers come from higher-star quests; a spill chance of 25% to start; a currency counts against the quest's reward value like a ticket (D-0131).

## Consequences

- D-0029 is superseded (its star-up and reroll items are restated here).
- Open, to confirm with the designer: whether a star-up and a seed reroll still reset the merc's level (D-0029 said yes), and whether any per-game cap stays (D-0029: "probably also limited per game"), or rarity alone does the job; whether the Merchant sells any currency.
- design/equipment.md and design/mercs.md carry the currencies.
