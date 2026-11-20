---
id: D-1097
title: "The ticket items and the Tome go; loot drops Material tickets, never relics; a consumable is priced by a level, at the easy quest's reward there"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-0962, D-0967, D-0972, D-0976, D-1027, D-1092, D-0968]
superseded-by:
evidence: []
sources: []
---

## Context

Before the loot tables (step 4 of [loot-and-values-plan.md](../design/loot-and-values-plan.md)), Claude listed the rewards with no price yet: the consumables, a relic as a drop, the Prestige ladder's prizes, the events' gifts, a quest's XP, and the Warehouse's relic combine (two relics into one) under D-1096's value.

## Decision

The designer, verbatim (2026-11-20):

> "(also pls remove all the items that rerolls / work on tickets, and all items that give unit level xp instead of skill xp)"

> "(1) loot only ever drop material tickets. RELICS only from prestige, and thats only for the first one. after that it should give tickets for materials. (2) prestige ladder just ignore, its bonus. (3) events will be rebalanced later, ignore. (4) no, merc gaining xp isnt a budgetable thing because theyre not sellable. thralls getting passive xp is fine. (5) it should be RANDOm too, based on the value of the two combined relics. -- ok so just item left then? lets fix these prices. for most, instead of fixing a gold value, we want to fix their "levels" -- their value is then pegged to the easy quest gold reward on that level."

1. **The ticket items go**: Exalt a ticket, Reroll gender, Reroll race (built), and the planned Heavy reroll (Chaos), Divine and the Material currencies (forge.md rule 8). Every item now works on a unit. Reroll an attack works on a unit and stays (Claude's reading of "rerolls / work on tickets").
2. **The Tome of experience goes** (XP for the unit's own level). Skill XP items stay.
3. **Loot drops only Material tickets, never a relic.** A relic comes only from the Prestige ladder's first relic prize; the later relic prizes give Material tickets (as D-1027 has it).
4. **The Prestige ladder is outside the loot**: a bonus, not priced against a budget.
5. **Events are left for a later rebalance.**
6. **A merc's XP is not in a quest's budget**: a merc is not sold. A thrall's passive XP is fine.
7. **The Warehouse's combine is random too**: the new relic's value is rolled from the two relics' values.
8. **A consumable is priced by a level, not a gold number** (for most items): its value = the easy quest's gold reward at that level.

Claude proposed the levels: an item's level is the level its star opens under the star cap (4 levels a star plus 1), stepped for its form. The designer, verbatim (2026-11-20):

> "the "raise a skill" ones should only star tappearing from level 11. skill XP can appear from level 1 yeah. annul a skill is lv 16. add a skill is also lv 16."

9. **Raise a skill items sit at Lv 11 and up**: the lowest one is Lv 11. Claude's spread: its star across Lv 11 to 21, the random and volatile forms 2 levels lower (never below 11), the generic form 2 higher.
10. **Skill XP items start at Lv 1.** Claude's spread: the star on the key table's tier rows (1★ Lv 1, 2★ 6, 3★ 11, 4★ 16, 5★ 21, as D-1096's Value bands), the random form 2 levels lower and the generic 2 higher.
11. **Annul a skill is Lv 16.**
12. **Add a skill is Lv 16**: Claude reads this as its lowest star, the higher stars climbing to Lv 21.

Claude asked whether an item's level reads the easy quest's whole reward or its gold half. The designer, verbatim (2026-11-20):

> "whether half ogold or whole reward is not LOOT's job, its the ones that ask for loot's job. For example, quests, quests hould decide it. i think for quests and all requests, should just make half of it to be gold, then the other half is given to the LOOT engine."

13. **The split between gold and loot belongs to the source asking for loot, not to the loot engine.** The loot engine fills whatever budget it is given.
14. **Quests and every request (captive, relic, goods) pay half their reward in gold and give the other half to the loot engine.**
15. An item's level therefore reads the easy quest's whole reward (Claude's reading): the item's worth, wherever it drops.

The designer, verbatim (2026-11-20), on the items with no star:

> "key new point: EVERYTHING A LOTO CAN GIVE except for gold SHOULD HAVE RARITY. so yes, you should add rarity to the injury potiosn"

16. **Everything loot can give, except gold, has a rarity.**
17. **The healing potions get rarities**: graded like the starred items, not one fixed potion each (the grade's meaning is proposed to the designer).

The designer, verbatim (2026-11-21):

> "you should add RARITY to the items with no star, in essence giving them star since rarity and star are the same thing."

18. ~~Rarity and star are the same thing.~~ Withdrawn by point 21.
19. ~~Claude's proposal: such an item's star is the highest unit level it works on.~~ Rejected; see point 20.

The designer, verbatim (2026-11-21):

> "no thats not what i meant. what i meant is, for items without rarity, it should just have ONE fixed rarity. for example, healing potion is just a regular 2* or 3* item."

20. **An item whose power does not scale has one fixed star** (point 21), and its level follows that star on the tier rows (1★ Lv 1, 2★ 6, 3★ 11, 4★ 16, 5★ 21). Claude's picks: healing potion (one injury) 2★, Lv 6; healing potion (all injuries) 3★, Lv 11; attribute trade 3★, Lv 11; Reroll an attack 3★, Lv 11; Annul a skill 4★, Lv 16 (the designer's level, point 11).

The designer, verbatim (2026-11-21):

> "sorry STAR and RARITY are different. these items should be given a STAR. their RARITY is different and we will decide the RARITY TABLE after this."

21. **Star and rarity stay different** (D-1089 stands): the star is the item's grade, which sets its level and so its value; the rarity is how often it drops. The items with no star get one fixed star (point 20); every item's rarity comes from the rarity table, designed next. This narrows D-0972's "no star where power doesn't scale".

The designer, verbatim (2026-11-21): "the "raise a specific skill" item should have half stars."

22. **Raise a skill (specific) comes in half stars**: 2★, 2½★, 3★, 3½★, 4★, 4½★, 5★, at Lv 11, 13, 14, 16, 18, 19, 21 (Claude's spread, point 9): 273, 560, 654, 865, 1,153, 1,337, 1,742 gold; a half star's rarity the "+" tier between (Rare+, Epic+, Legendary+).

The designer, verbatim (2026-11-21): "remove "raise a skill random" items." / "those are NOT fun."

23. **The random raise goes** (raise a random held skill, nothing if it is at the item's star): not fun. Built: it leaves the catalogue, its names and targets, `P.inventory.gold`, the auto-player and the tests. The specific, generic and volatile raises stay.

The designer, verbatim (2026-11-21): "the volatile one is same, its capped by the item's star."

24. **The volatile raise sits at the specific raise's levels**: capped by the item's star like it, so 2★ Lv 11, 2½★ 13, 3★ 14, 3½★ 16, 4★ 18, 4½★ 19, 5★ 21 (point 9's "2 levels lower" withdrawn for it).

The designer, verbatim (2026-11-21): "raise skil items tshould start at 2.5* instead" / "generic raise skill should have a 2.5* versino"

25. **Every raise starts at 2½★** (specific, volatile and generic; the 2★ raises go, and the generic one gains a 2½★). Claude's levels: a raise's level is its star's cap level (4 levels a star plus 1), so the lowest, 2½★, sits on the designer's Lv 11 floor: specific and volatile 2½★ 11, 3★ 13, 3½★ 15, 4★ 17, 4½★ 19, 5★ 21 (273 / 560 / 756 / 982 / 1,337 / 1,742 gold); generic 2 levels higher, capped at 21: 13, 15, 17, 19, 21, 21. Points 22 and 24's levels are replaced. Rarities stay D-0972's until the rarity table (the 2½★ the "+" tier below 3★'s).

The designer, verbatim (2026-11-21): "skipp XP should probably grant more XP" / "maybe 5-10 times the listed"

26. **A Skill XP item should hold more XP than its value: about 5 to 10 times** (pending the designer's answer on captives: at 1 skill XP = 1 gold in a captive's price, D-1094 point 4, an item used on a captive would sell for 5 to 10 times its value).

The designer, verbatim (2026-11-21): "so for skipp XP items it should work differently:" / "skill XP item random are all uncommon. skill XP generic are all Rare. which one is given depends on the budget, it picks the highest one."

27. **A Skill XP item's rarity is fixed by its form, not its star**: the random form is Uncommon at every star, the generic form Rare at every star.
28. **Its star is picked by the budget**: once a Skill XP item is drawn, it is the highest star whose value fits the budget left.

The designer, verbatim: "thats why i think you want a much higher xp they give"

29. **Why the XP is high (point 26)**: a Skill XP item is common and its star follows the budget, so it turns much of what is left into XP; it must give far more XP than its gold would buy to be worth the draw.

The designer, verbatim: "yes specific form should stay. theyre all UNCOMMON."

30. **The specific Skill XP item stays, Uncommon at every star** (as the random form); the generic form Rare at every star (point 27).

The designer, verbatim: "its fine that skill XP can get "sld" via captives, since captive price isnt multiplied"

31. **Skill XP items keep working on captives**, and a captive's price keeps counting its XP at 1 gold (D-1094 point 4): selling an item's XP through a captive is allowed, since the price is not multiplied (point 26's open question closed).

The designer, verbatim: "when i say you should multiple xp from skill xpitems, you shoudl also multiple its VLAUE"

32. **A Skill XP item's XP and value are multiplied together**: x5 to start (Claude's pick in the designer's 5 to 10), so it holds 5 x its level's easy reward in XP and is worth the same in gold (1 XP a gold kept): specific 1★ 90, 2★ 565, 3★ 1,365, 4★ 4,325, 5★ 8,710; random 2 levels lower, generic 2 higher. It drops only from a budget that fits that value (point 28).

The designer, verbatim: "skill xp random is uncommon, skil xp specific is uncommon+, skill xp generic is rare"

33. **The Skill XP items' rarities**: random Uncommon, specific Uncommon+, generic Rare, at every star (amends point 30's specific Uncommon).

## Consequences

- Built (Claude, 2026-11-20): the four items leave the engine (`ItemKind`, the catalogue, names, texts, targets, uses), the params (`P.inventory.gold` rows, `exaltStrength`, `maxLeans`), the auto-player and the GUI's icons. The Prestige ladder's and the Warehouse gift's draws now come from the units' items only. Tests moved to the Skill XP item.
- Still to build: point 3 (no relic in loot; the drop pools come with the loot tables), point 7 (the combine's value roll, with the relic build) and point 8 (the item levels, once the designer sets them).
- [currency.md](../design/currency.md) is updated. The item levels are proposed to the designer next.
