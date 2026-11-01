---
id: D-0301
title: v5 goods: the inventory kinds; only relics and captives sell for gold
status: proposed          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []
---

## Context

Before the production chain document (NOW item 7), the designer asked whether goods are items or something else (2026-11-01). D-0291 had ruled that only quest goods sell for gold, relics are the emergency gold, and farmed goods never sell but trade for each other once a building unlocks it. The finding that quest-only gold piles up with nothing to buy (E-0027) bears on any gold source.

## Decision

**Three kinds of things, plus the roster** (designer, 2026-11-01, on Claude's split of goods, currency and items: "ok yea there are three of those", then "ok so list of \"inventory\" is liek: mercs, captives, relics, goods, currency?"):
- **Goods:** bulk counts with no quality or rolls, flowing weekly. Workshops make them (D-0300); quests may give rare ones.
- **Currency:** stackable, quest-only, spent by the player's click (Star-up, the rerolls).
- **Items:** one-of-a-kind rolled objects: relics and gear.
- The inventory lists are mercs, captives, relics, goods and currency. Claude's notes, for the designer's ruling: gear (v4 kits, NOW item 9) is a list too, and gold is a counter of its own.

**Only relics and captives sell for gold** (designer, 2026-11-01: "i think for simplicity we just dont let u sell non (relic, captive) for gold"). Goods, currency, gear and mercs never sell. This narrows D-0291's "only stuffs from quests can be sold for gold": quest goods no longer sell.

**Four of Claude's notes are ruled** (designer, 2026-11-01: "yup agree with those"):
- **Durable goods** (towels, tableware, drinkware) use the same weekly consumption at a lower rate, standing in for wear.
- **Each good has a tier:** the lowest need tier that unlocks its recipe. The toggle rule (a tier N toggle consumes goods of tier N or lower, D-0300) reads it.
- **No storage cap and no spoilage in v5.**
- **Workshops make goods only;** gear and relics come from drops and forging.

**No quest jumpstart for production** (designer, 2026-11-01: "i think earlier we had this design where we want quests to be the \"first top drop stone\" and then you can start farming stones. this might no longer be needed, now that we have production chains in the game i think. production chain si enoguh complexity for i think?"). Claude agreed. Every good is made at home from the start of its chain; quests no longer give the first unit of a bulk good. This drops D-0291's "quests may give the rare or bulk goods needed to jumpstart a bulk good's production". Quests feed the base through relics, captives, gold and currency. Claude's notes, for the designer's ruling: the tier 5 (postgame) quest-only ingredients (D-0300) are a separate idea and stay open. **Reversed by D-0305** (designer, 2026-11-01): a raw gatherable's yield upgrade costs some of that good, from a quest drop or the Market.

**Quests are each week's extra oomph** (designer, 2026-11-01: "quest should just serve as an extra \"oomph\" for each week."). The base's weekly economy stands on its own production chains; a quest adds a boost on top. Claude's notes, for the designer's ruling: this sits against the spine in D-0291 ("you need to do harder quests for hader buildings since they need either more gold or quest-only drops") and gold coming only from quests. Whether buildings cost gold (which ties their pace to quests) or goods and Prestige (which makes quests pure oomph) is open.

**Buildings cost goods and gold; Prestige unlocks them** (designer, 2026-11-01, on Claude's options of goods-only buildings and gold for recruits: "yes d-0291 bad, im changing it", then "building should cost goods and gold to build. prestige is required to unlock them"). This replaces D-0291's progression spiral ("harder quests for hader buildings"); D-0291's "buildings cost gold and materials" stands. Gold also goes to recruiting, the main gacha (D-0291). The new spine: level ← Morale (weekly upkeep) ← buildings and goods ← production chains ← level, with quests adding gold, relics and captives on top each week. Claude's notes, for the designer's ruling: wages still draw gold (D-0291), and day labor (gold buys bulk, D-0291) stays.

**Gear sells too** (designer, 2026-11-01, in D-0300: "the \"gear\" from the forge you choose either equip on the merc or sell."). Gold-selling covers relics, captives and forged gear.

## Consequences

- Gold comes from quests: their gold rewards, and the relics and captives they bring home to sell.
- Farmed goods still trade for each other once a building unlocks it (D-0291); that building is open.
- Open (Claude's notes, for the designer's ruling): whether currency is a tab of goods or its own list (with selling settled, this is only presentation).
- **Goods behavior details wait** (designer, 2026-11-01: "all are details. later."): who goes without in a shortage, partial supply giving a partial score, a "make until N" target per good, and the trade building and rate.
