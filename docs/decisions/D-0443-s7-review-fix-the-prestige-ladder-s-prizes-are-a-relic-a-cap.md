---
id: D-0443
title: "S7 review fix: the Prestige ladder's prizes are a relic, a captive and a recruit, no Material (D-0366), amending D-0442 item 8"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0442]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0442 item 8 (stage S7, Claude's reading) made the ladder's prizes cycle relic, captive, Material, recruit, with a Material prize paying a relic before the Smithy. A review found that this contradicts a designer ruling the reading never cited. D-0366 (designer): "material is kinda weird because theyre supposed to be late game chase, maybe swap to captive tickets", decided as "Replace the draft's material-ticket rewards with captive tickets; materials remain a later chase." D-0426 item 4 names the ladder's big prizes as "a 3-star+ ticket, a relic" and asks for Materials as rare quest drops gated by the forge. Nothing the designer has said puts a Material on the ladder. A reading cannot overrule an accepted designer decision, and prestige.md (line 17) and balancer-todo BT-005 still said "captive tickets instead of materials".

## Decision

**The ladder pays no Material.** Its prizes cycle **relic, captive, recruit** (`P.prestige.ladder.prizes`) at `prizeStar` 3★, +½★ each full round of the three, up to 4★. This amends D-0442 item 8 and leaves everything else in D-0442 as it is. A captive prize still pays a recruit Unknown at its star before the pens (D-0428). With no Material prize there is no Material fallback, so `rungFor`'s Material-to-relic branch and the `material` rung kind are removed. Materials come only from rare quest drops, the Market and a free Unknown, once the Smithy stands (D-0426 item 4, D-0442 items 2 and 3).

Saves need no migration. The ladder keeps only the count of rungs paid (`base.prestige.rungs`), so an old save's next prize is just read from the new cycle. A material Unknown already paid by a prize stays where it is.

## Consequences

- prestige.md "The ladder", balance.md (the ladder line), NOW.md and params.ts now say relic, captive, recruit. prestige.md line 17 and BT-005 ("captive tickets instead of materials") hold as written.
- Materials get rarer than in E-0106, where about half of the Materials found were prizes (E-0106 ran with the old cycle). The drop weight `P.quest.unknownKinds.material` 2 stays as it is. The balancer owns it (BT-011).
- Prize stars rise faster, because a round is now 3 prizes (12 rungs) instead of 4 (16). The balancer owns that too.
- The new cycle shifts every seed's stream again. test/contracts.test.ts's office test goes back to seed 1, which now staffs the Broker 17 weeks in 24 and takes 2 offers. Seeds 2, 4 and 6 never staff it, which is the Broker question in NOW.md (BT work).
- **Open for the designer:** whether a Material, once the Smithy stands, should come back as a late ladder prize (the "later chase" D-0366 allows). Until the designer says so, it stays off the ladder.

## Options considered

- Keep the Material prize and argue that a Smithy-gated Material is D-0366's "later chase": rejected. That would be a new design call on a designer ruling, and the designer named the ladder's prizes without a Material (D-0426 item 4).
