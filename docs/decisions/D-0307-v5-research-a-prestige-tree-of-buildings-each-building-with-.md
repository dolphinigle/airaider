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
- **Disable, not refund** (designer, 2026-11-01, on Claude's two options for switching off Prestige-paid upgrades, separate them or a Disable button: "agree with u option 2"). Every Prestige-paid thing (research and every building upgrade) has a Disable switch: it stays built, goes dark, and frees its Prestige; Enable uses the Prestige again, with no new materials. Disabling a research node darkens its building; disabling an upgrade darkens everything after it in that building's tree. The in-use list carries the same switch on every line; a shortfall still dims the newest first. This replaces the undo below.
- **Prestige purchases can be undone**, freeing the Prestige, as in Song of Syx ("i think the design is to allow to \"undo\" purchase right since prestige is limited, similar with song of syx, so dont forget."). This covers research (D-0292's unlearning) and room upgrades. Claude's reading: goods and gold are not refunded.
- **The UI must be good** for both trees (the build's job; text view kept for parity).

**Research unlocks; building costs both** (designer, 2026-11-01: "hmm actually, prestige research and upgrade are two different things right? the \"research one\" costs nothing but prestige, its only thing is UNLOCK stuffs. so building upgrades cost BOTH prestige and materials since they are BUILDING stuffs. so meaning after you unlock say farm in the prestige menu, you have to BUILD the farm. correct?"; Claude confirmed). A research node costs only Prestige and only unlocks. The building is then built (goods and gold, D-0301), and **every node in a building's tree costs Prestige and materials**, not only room upgrades. All of that Prestige sits in the in-use list, so a shortfall and undo cover upgrades too.

**Building costs no Prestige** (designer, 2026-11-01: "the build step does NOT cost prestige. only upgrading and unlocking cost prestige"). Research (unlocking) and every building upgrade cost Prestige; the Build step costs goods and gold only.

**The tree's edges, from the ledger** (designer, 2026-11-01: "for the research tree, pls check [the ledger's Buildings tab] and design it based on this ofc. ill trust u."). Claude's design, trusted by the designer: a building follows the one that makes its first input; its Prestige cost grows with the tier its goods are first used (D-0300), set by the balancer.
- **Starting base** (no research): Dormitory, Farm, Work Yard, War Room, Inn (the Mess Hall is researched, below); the Library is unlocked and is the first thing built (D-0300).
- **Production:** Farm → Tailor (linen from flax, T1), Kitchen (gruel from grain, T2) → Shrine (holy essence from sweets, T4); Farm → Pasture (T2) → Ritual Site (dark essence from beasts, T4); Farm → Alchemy Lab (oil from flowers, T2) → Icehouse (frost essence from potion, T4), Incinerator (fire essence from spirits, T4). Work Yard → Hunter's Lodge (herbs, meat, hides, T1), Smithy (forging early; metal at T3) → Laboratory (lightning essence from iron and glassware, T4), Workshop (T2), Mine (T2).
- **Morale: all six needs are equal** (designer, 2026-11-01: "for morale, shouldnt all the needs be equal? ie all avilable from start?"). Each need is a root, open to research from the start, in any order; researching it unlocks its core building. **Like the Prestige buildings** (designer: "like the prestige one"): they fan out and each costs more than the last, whichever it is. **The Dormitory is the root and opens all six** (designer, 2026-11-01: "morale shouldnt start with mess hall. should start with dormiotyr then open all 6"): the Mess Hall is researched like the others, not free. **Food alone has a penalty at zero** (designer, 2026-11-01: "yes its fine. as explained, without the food thing unlocked, in the game lore mercs will just each scour for food, and start with negative morale for that or smth. making mess hall first upgrade is good point actually. so unlike ALL the other needs, food need has a DEBUFF when its at zero. so players are encouraged to begin with food"). With no Food served, the mercs forage for themselves and Food gives negative Morale; every other need at zero simply gives none. So the Mess Hall is the natural first research. The penalty's size is the balancer's. The captive buildings move to their own Captives section: Dormitory → Captive Quarters → Captives' Yard (Keep), Torture Chamber (Discipline) and Training Pit, **the two dreads in parallel** (designer, 2026-11-01: "captive yard and torture chamber are prallel no?"). This replaces Claude's chain (Mess Hall → Tavern → Common Room; Mess Hall → Bathhouse → Laundry, Infirmary). 
- **Prestige:** the seven buildings fan off the Library, each costing more than the last.
- **Quest:** War Room → Market; Inn → Training Ground.

Costs are the balancer's.

## Consequences

- D-0300's research "sequence" around first use becomes the tree's edges.
- Open: costs (balancer). The mock fills in only the Farm, Mess Hall and Dormitory trees; the rest follow their ledger cards when built.
