---
id: D-0307
title: v5 research: a Prestige tree of buildings, each building with its own upgrade tree; repeatable nodes; Prestige purchases can be undone
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

NOW item 4: the research tree's options, costs, order and branches. Ruled before: Prestige is a held level research spends, a shortfall lowers the newest research's efficiency, research can be unlearned (D-0292); the Library opens research; Morale and Production are separate, unrelated sections; about 10 Prestige buildings, each unlock costing more; room upgrades cost Prestige; a building comes around its first use (D-0300); the building card (D-0303). Claude proposed tiers opened by Prestige held; the designer asked for a mock first ("u need to create artifact to mock how this looks like first."), then a second one.

## Decision

Rulings on the mock (claude.ai/artifact/Hfuo9RdbQRkyz3jCXAkiep, source docs/research-mock.html):

- **A tree, not tiers** (designer, 2026-11-01: "i think best to make it a tree not these \"tier\" stuffs no?", then "ok the overall design is ok. i think tree works best yea."). Research nodes are buildings; each needs its parent. Sections: Morale (with the captive buildings off the Dormitory), Production, Prestige (a fan off the Library, each costing more than the last), Quest. The edges in the mock are Claude's draft.
- **Each building has its own mini tree** ("also each building has its own mini trees inside right, how to model them?", then "each building its own tree is good just need to ensure UI is good."). An owned building opens its tree: Build at the root; each building tier is a node that opens the next set (yields, toggles, slots, relic slot, effectiveness), as D-0303's card. Paid in goods and gold; room upgrades in Prestige (D-0300).
- **Repeatable nodes** ("for the eg the unlock farmer slot probably best to make a node that can be cicked multiple times yea?"): a slot node is bought again and again up to its max, showing its count.
- **A node shows the net cost of the next level** ("the cost should just be the net cost to upgrade to the NEXT level.").
- **Prestige purchases can be undone**, freeing the Prestige, as in Song of Syx ("i think the design is to allow to \"undo\" purchase right since prestige is limited, similar with song of syx, so dont forget."). This covers research (D-0292's unlearning) and room upgrades. Claude's reading: goods and gold are not refunded.
- **The UI must be good** for both trees (the build's job; text view kept for parity).

**Research unlocks; building costs both** (designer, 2026-11-01: "hmm actually, prestige research and upgrade are two different things right? the \"research one\" costs nothing but prestige, its only thing is UNLOCK stuffs. so building upgrades cost BOTH prestige and materials since they are BUILDING stuffs. so meaning after you unlock say farm in the prestige menu, you have to BUILD the farm. correct?"; Claude confirmed). A research node costs only Prestige and only unlocks. The building is then built (goods and gold, D-0301), and **every node in a building's tree costs Prestige and materials**, not only room upgrades. All of that Prestige sits in the in-use list, so a shortfall and undo cover upgrades too.

Claude's draft, not yet ruled: the starting base (Library, Dormitory, Mess Hall, Farm, Work Yard, Inn, War Room free); the tree's edges; costs (the balancer's).

## Consequences

- D-0300's research "sequence" around first use becomes the tree's edges.
- Open: the starting base, the edges per section, costs (balancer).
