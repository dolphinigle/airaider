---
id: D-1094
title: "Captive and relic values: skill XP has a WP value, a captive sells by its stars and skill levels, relics may get levels"
status: proposed
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-1092]
superseded-by:
evidence: []
sources: []
---

## Context

Step 1 of [design/loot-and-values-plan.md](../design/loot-and-values-plan.md): captives and relics need values before loot can be priced (D-1092). Claude had proposed worth = the weekly work a lasting thing adds x a payback horizon. The designer answered with another idea.

## Decision

The designer, verbatim (2026-11-20): "Next, lets start the captive/relic rework. First, here's my idea. We now have the core WP system. for merc XP, training is cheap and fast, i.e., just put them with a trainer, then the trainer bring their skill/level to the average fo theirs and their trainer level [the floor ruling: D-1093] -- for captives, im proposing we make XP has WP / gold value, and tie it and properly design system for selling captives. The general rule is, captive price should depend on its stars and skill levels. for example, this open up a merc to instead get profits from training captives and selling them. Captive requests can be designed based on this, for example, you can have an order for a captive with good Nature skill, and pays more the higher it is. This way, the core value we have to assign is how much WP -> XP conversion is. This way, we can also DERIVE the value of the XP-giving items. For relics it doesnt have XP and i dont think it should, but unclear how to make relic forging scales with tiers. what do u think? we can ALSO make relics have levels instead, so that they behave similarly?"

1. Skill XP has a gold value through the WP it takes: the WP-to-XP rate x the WP-to-gold rate.
2. A captive's price depends on its stars and its skill levels, so training captives and selling them is a way to earn.
3. Captive requests (the Contracts Office's Captive buyers) ask for a skill and pay more the higher it stands.
4. The XP-giving items' values derive from the same rate.
5. Relics: no XP; the designer asks whether relics should have levels so they behave like captives.

Claude's reading and proposal (to the designer, 2026-11-20; not settled):
- The rates already exist on paper, derived: `P.training.xpPerWp` and `P.captives.xpPerWp` 7 skill XP per Trainer WP, `P.roster.traineeXp` 14.6 merc XP per WP (a Trainer's week buys what a purchase buys, D-1055). So 1 skill XP = 10/7 gold and 1 merc XP = 10/14.6 gold, with no new number. This replaces the payback horizon.
- A captive's price = the XP its skills hold (the XP table to each skill's level) x 10/7 gold, plus what its stars are worth. Open: a star's own worth. Claude's lean is the work it saves, since training past a skill's star cap is slowed.
- Training a captive for sale then pays the WP spine's rate, like any Job; a buyer's premium (today's S, under `maxMult`) is the profit.
- Tomes and Skill XP items: their XP x the rate.
- Relics get levels the way skills do: the Forge's work raises a relic's level, at the skill XP table and the star cap, and its effect grows by level, fitted to the key table's relic shares (RELICS, RELIC_ANCHORS). Its value is the same formula as a captive's.

## Consequences

- If accepted: E-0380's captive floor from the Inn's work (`floorOf`, `innWorkFor`) goes, and so does the payback horizon. The relic's effect by star (`relicModByStar`) becomes an effect by level. The forge cost and the combine cost re-derive from the new values.
