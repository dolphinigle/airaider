---
id: D-0442
title: "S7 build readings: rare gated drops with a reveal moment and the Prestige carrot ladder (D-0426 item 4)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0106]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Stage S7 builds D-0426 item 4 (the designer's rulings: "RELICS and MATERIALS should be RARE drops and hence exciting", "merc/captive similar; HIGH STAR TICKETS are rare and exciting", Materials and captive tickets drop only once their feature is unlocked, "Each rare find gets a clear reveal", the big prizes land on the Prestige ladder at known milestones and quests give the small frequent rewards) on top of D-0428 item 10 (captive tickets gated, not rare: common once the pens stand) and the shipped ladder (D-0366, D-0367, D-0422, D-0424). S1 (D-0429) and S4 (D-0434) built the gates; this stage sets the rarity, the reveal and the rest of the ladder. These are the engine's readings of what the decisions leave open. Every number is a placeholder in `P.quest`, `P.finds` and `P.prestige.ladder` (params.ts) for the balance pass.

## Decision

**Drops (quests.md "Drop mix"; quest/board.ts):**
1. **Mostly gold and goods:** a plain drop slot pays gold `P.quest.goldDropShare` 0.3 of the time (the share stays in the budget's gold), goods 0.25 as before, an Unknown the rest (0.45, was 0.75). The War Room's gold tick adds `targetGoldWeight` on top.
2. **Unknown kinds** by weight recruit 30, captive 20 (pens only), Material 2 (Smithy only): balance.md's recruit 30 / captive 20 / material 25 (its text said 50) is superseded. The Market's wares and premium tickets and a free Unknown draw from the same table, so a Material is rare there too. A first smoke at weight 1 found no Material from drops in 2 x 100 weeks, so 2 (about 1 Unknown in 26; 1 in 56 with recruits ticked).
3. **The War Room never targets a Material** (a ticked Material guaranteed one a week, the opposite of rare). Its targetable kinds are gold, recruit, captive (pens only) and goods; an old save's Material tick is cleared on load (`migrateTargets`, with a note), its material Unknowns kept.
4. **A goods drop that finds no fitting good** draws its Unknown by the kinds' weights (it picked a kind uniformly, a 1-in-3 Material once the forge stood).

**The reveal moment (quests.md "Rare finds"; roster/finds.ts):**
5. **What is rare:** every material Unknown, and a recruit or captive Unknown with a floor of `P.finds.ticketStar` 2★ or more, when it comes home from a quest or an event gives it free (`drop`; a Market buy is a purchase, not a find); every Material identified and every recruit or captive met at `P.finds.revealStar` 3★ or more (`reveal`); every Prestige prize (`prize`).
6. **The event** `{ t: 'find', at, kind, star, ref, headline, detail, text }` follows the event that made it. The engine words the headline with numeric stars ("A 4★ Material!", "A rare find: a material Unknown!", "A Prestige prize: a 3★ relic!"). The CLI prints the framed text; the GUI shows a card per find above the screen (in the page flow, so it never covers a button) until "Got it", collected from every step and drawn once a run has played out, and keeps it out of the toasts. The card reads the thing by `ref` as it stands now (`findView`: name, summary, the AI's name and flavor line once they land, where it waits): the AI is optional flavor and adds no call (one call per artifact). The Reward screen highlights a rare Unknown brought home and the Unknowns list marks a rare Unknown, in both UIs.

**The carrot ladder (prestige.md "The ladder"; base/ladder.ts):**
7. **Timing unchanged** (32 + 11k + 0.5k², +16 from rung 1). **Cycle:** rung 0 a 3★ recruit Unknown, then gold, goods, gold, prize repeating (a prize at rungs 4, 8, 12 ...; the old cycle paid a 2★ ticket every third rung). Gold 20 + 6k; goods 6 + 2k WP in the base's next cost-rung material (`P.base.costMaterials` at its top tier: wood, then planks or stone, then iron or clay, whichever it holds less of; was wood always).
8. **Prizes** cycle relic, captive, Material, recruit at `prizeStar` 3★, +½★ a full round, up to 4★. A ticket prize carries the roster's median level (the shipped rung 0 was level 1). A captive prize pays a recruit at its star before the pens (as shipped); a Material prize pays a relic at its star before the Smithy (D-0426: a Material is found only once the forge exists; a relic is usable from the start in a merc's equipped slot).
9. **A relic prize** is finished at once (`prizeRelic`): a Material rolled at the prize star and level, struck by the forge's own draw (`strike`, shared with the forge) as an unaimed draft with no picks: expected Craftsmanship its star, the base spread, no gold, Smithy or skill threshold; its Type one an empty open slot asks among its affinities, else one an empty slot asks, else its first affinity, so it can be placed at once. Its `forge` AI request names it.
10. **Display:** `nextRung` adds `prize` and `next` (the next prize when the next rung is small); the top bar (GUI) shows "Next goal ◆72: 10 wood" and "prize ◆100: a 3★ relic", the CLI header "Next ◆72 (10 to go): 10 wood · prize at ◆100: a 3★ relic"; a gated prize names its fallback ("a 3★ relic (a material Unknown once a Smithy stands)").

**Removed:** the ladder's `wood`, `captiveStar` and `recruitStar` params and its captive-text strip; the War Room's Material target; the auto-player's market check for a relic ticket kind (none exists since D-0427).

## Consequences

- E-0106 (seeds 1 to 4, 120 weeks, AI off): see its README for rungs, Materials found, captives after the pens and gold.
- test/contracts.test.ts's office test moved from seed 1 to 2: the new drop roll changes every seed's stream from week 1 and seed 1 now staffs its Broker only 3 weeks in 24 (the Broker question in NOW.md is BT work).
- The balancer owns the shares, the weights, the thresholds, the cycle and the prize stars. Open for the designer: whether a relic prize should be the forge's (needing the Smithy) rather than finished, and whether the War Room should tilt toward Materials at all.

## Options considered

- A Material prize before the Smithy paying a recruit (as the captive prize does): rejected, the recruit is already rung 0's and the captive fallback's; a relic keeps the prize the forge's kind.
- Leaving the War Room's Material tick as a ×3 tilt only (no guarantee): kept simpler by removing it; a later decision can add it back.
- A modal reveal over the screen: it would cover buttons the GUI checks press; the card sits above the screen in the page flow instead.
