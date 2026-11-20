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

The designer's answer, verbatim (2026-11-20): "for th elevel lesson: thats MERC Only. this si because you cant sell merc, so its fine for training tob e "powerfull". -- the wp -> xp conversion numbers hould be re-tuned after we finishe redesigning the captive selling system. We want this to be the third pillar of economy, so that for economy players are offered several choices, they can go with the "quest-heavy" approach, a "contract office approach", and now a "captive trainig/selling". -- ok i agree with your idea: in general captives and merc tickets gold values are cheap, because (1) merc can't be sold, and (2) untrained captives are cheap. To balance this, they should instead go with the RARITY system, i.e., a 1* captive ticket is COMMON, but a 4* captive ticket is EPIC. so captive/mercs are not EXPENSIVE per se, but RARE. (3) training is the main way to increase captive prices. having high star captives ntaturally means they have higher level caps for skills which translate to higher price. (4) to make stars more valuable, i think captive prices should be mainly judged based on their SKILL LEVEL not UNIT LEVEL. (5) terror is still good to aim because it increases MAX CAPTIVE LEVEL. (6) need to give selling captives in captive market a price penalty (eg sold at 1/2 their market price), so that the MAIN way to profit with captives is by fulfilling captive requests, which you should design next. (7) RELIC is a todo after we fully design captives. still unclear if we want to make them has levels or not for example. what do you think?"

6. The Level lesson is for mercs only: a merc cannot be sold, so its training may be strong.
7. The WP-to-XP rates are re-tuned after the captive selling system is redesigned.
8. Captive training and selling is the economy's third pillar, beside the quest-heavy and the Contracts Office approaches.
9. Recruit and captive tickets are cheap in gold and valued by rarity instead: a 1★ captive ticket is Common, a 4★ Epic.
10. Training is the main way to raise a captive's price; a higher star means higher skill caps, so a higher price once trained.
11. A captive's price is judged mainly by its skill levels, not a unit level.
12. Terror still matters: it raises a captive's maximum level.
13. Selling at the Captive Market takes a penalty (e.g. 1/2 the price), so the main profit is filling captive requests. Claude designs those next.
14. Relics wait until captives are fully designed; whether they get levels is open.
15. What an order pays (the designer, 2026-11-20, on Claude's per-level ladder): ""pays more for each level" is incorrect. instead, a buyer will pay the captive FULL PRICE plus a bonus." An order pays the whole captive's full price (its worth, not the Market's half) plus a bonus. There is no per-level ladder; a higher-trained captive pays more because its price is higher.
16. The cap on captive training (the designer, 2026-11-20, told that captives have no Terror and no level): "captive not having terror: oh right. in that case i think just make merc trainers can only train captives up to the trainer's level." Point 12's Terror ceiling is dropped. Built (Claude's readings): a Pit lesson stops at the highest working level among the merc Trainers at work at the Pit that week (`pitCap`); a Captive buyer's ask is held to it too (`captiveReach`).
17. Where orders live (the designer, 2026-11-20): "orders should probably live in a new building." Not the Contracts Office's board and not the Captive Market; the building's name and unlock are open.
18. The numbers (the designer, 2026-11-20): "how big the obnus is, how big each wp cost etc, will be discussed later. but in genral, it should be DERIVED from the balancing core table." The bonus and the WP-to-XP rates are derived from the key table, later.
19. The bonus is set by the ask, not the captive (the designer, 2026-11-20): "BONUS is the main income yea? like quests, it should be the extra "oomph". we dont want the extra oomph here to be a multiplier, because meaning you can sell a "not very suitable" captive at a premium (eg ask for nature 4, it has nature 4 athletics 10). so instead it hsould be derived from the table and a function of the ened (eg ask for nature 4, say nature 4 value is 100 gold. then if the "oomph" is 2x, then the bonus is 100g). the oomph should be similar to quest multiplier table." Claude's reading: an order pays the captive's full price (every skill) + bonus, where bonus = (oomph - 1) x the ask's own value (the asked skill at the asked level, from the XP table), whatever else the captive holds. The oomph comes from a table like the quest multipliers by difficulty (1.75 / 2 / 2.25 / 2.5x). The bonus is the pillar's income, as a quest's surplus is.
20. The player picks the difficulty (the designer, 2026-11-20, on what sets an order's oomph row): "order should be based on player, player should decide. the higher it is, the higher the reward. so the new captive order building should allow players to choose what difficulty it is looing for, and whether to dismiss the week's request (so that you get a new one next week) or let it be (so you can spend multiple weeks trying to complete it). captive frequency should be adjusted so that the main cycle is selling one captive every several weeks, not one captive per week." Claude's reading:
    - The orders building has a difficulty setting the player chooses. A higher difficulty asks more (a higher level of its skill, perhaps a condition) and pays a higher oomph row.
    - It holds a request. Each week the player either dismisses it (a new one comes next week) or keeps it (it stays, so a captive can be trained toward it over several weeks).
    - Captive supply and the requests are paced so the main cycle is one captive sold every several weeks. The paper sets that pace; how many requests a building holds at once (one, or more by tier) is open.
21. The slider and the second request (the designer, 2026-11-20): "the difficulty picker is a slider that asks for the request levels. the request level roughly maps to unit level. initially the building only show one request. starting from T3, it can show two requests, the second one is a harder request that can ask for two skills, a specific trait, etc." Claude's reading:
    - The difficulty is a slider over the request level, on roughly the unit-level scale: the asked skill level follows it, and a higher level pays a higher oomph.
    - The building shows one request. From its tier 3 it shows two; the second is harder and may ask for two skills, a specific trait and the like.
22. The bonus formula (the designer, 2026-11-20): "bonus formula is something like: amount of XP required to get the requested skill to the requested level multiplierd by the multiplier (say multipieri s 1.5x and the xp requiess 100 wp, then its 1500)." The bonus = the WP the XP table needs to bring the asked skill to the asked level (from Lv 1, as a function of the ask, not of the captive's own level) x 10 gold x the multiplier: 100 WP at 1.5x = 1,500 gold. Point 19's example ("nature 4 value is 100 gold ... oomph is 2x, then the bonus is 100g") read as (oomph - 1) x the value; this one reads as the multiplier x the value. Asked of the designer, 2026-11-20: which one holds.
23. Difficulty, a T2 upgrade (the designer, 2026-11-20): "on T2, there should be a new upgrade that enables a new option for finding captive requests: DIFFICULTY. bay default its the easy difficulty. medium difficulty may ask for two skills. Hard can ask for traits. nightmare asks for very specific units -- mirroring quests." Claude's reading:
    - A named upgrade at the orders building's tier 2 opens a difficulty choice; before it, every request is easy.
    - Easy asks one skill; medium may ask two skills; hard can ask a trait; nightmare asks a very specific unit (several of these at once).
    - It mirrors quests, so each difficulty takes a row of the oomph table (as the quest multipliers 1.75 / 2 / 2.25 / 2.5x), while the slider's request level sets the asked levels and so the ask's value. Both raise the reward.
    - Point 21's harder second request from T3 is read as a second request place; its shape now comes from the difficulty.
24. The multipliers (the designer, 2026-11-20): "multiplier as starting point just mirror quest multiplier". The starting rows are the quest multipliers: easy 1.75, medium 2, hard 2.25, nightmare 2.5x (P.quest.mult).
25. A copy of the quest board (the designer, 2026-11-20): "hmm actually, i think this should COPY exactly quest system for offers. pls look at war room. this should mimic it exactly, with the only difference is that captive requests lasts for several weeks each, and you have to PAY GOLD to "reroll it next week". so for instance, starting it shows two requests at T1." Claude's reading (quests.md "The War Room", "The board"):
    - The orders building is the captive requests' War Room. Its board copies the quest board's: cards at the world level's spread (world - 1, world, world + 1), so a request's level follows the land's threat as a quest's does; difficulties easy to nightmare with point 23's shapes; the upgrade ladder (Medium Requests at tier 1, a card more at tier 2, Hard Requests at tier 3, Nightmare Requests at tier 4); its Effectiveness raises every request's budget; reward targeting at tier 2.
    - It starts with two requests at tier 1 (the quest board starts with three).
    - A request's budget copies a card's: the ask's WP (the XP to the asked levels at the rate) x the difficulty's multiplier x (1 + the building's Effectiveness). The asked part of the captive is paid at that budget and the rest of the captive at its full price, so the bonus over the full price is (multiplier - 1) x the ask's value, as a quest's surplus is (this answers point 22's question; the designer's 1,500 example is then the ask's whole pay).
    - The two differences: a request stands several weeks (as the nightmare quest stands), and the player pays gold to have it replaced on next week's board.
    - Superseded by this: point 20's free dismiss (now paid), point 21's second request at tier 3 (the board and its ladder instead), point 23's single difficulty upgrade at tier 2 (the ladder instead).
26. The level slider stays (the designer, 2026-11-20, on point 25's world-level reading): "asked level should follow a slider player set." A request's asked levels follow the player's slider (point 21), not the world level; the rest of point 25 holds. Its top (the designer, 2026-11-20): "(with sensible maximum, e.g, maximum is max of any merc level)": the slider goes up to the highest level among the player's mercs (Claude's reading: their level, as the Pit's cap reads the Trainer's).
27. Requests pay in loot (the designer, 2026-11-20): "request should pay in loot. everything pay in loot. loot can be gold for example,so it resolves itself." A request's pay is a loot budget dealt by the one loot system (D-1092), as a quest card's is; every reward source pays in loot, and gold is one of loot's rows.
28. The difficulties (proposed by Claude, 2026-11-20, https://claude.ai/artifact/LqCkHzB5wzvA6q7zmGk7NQ): each keeps the one below and adds one thing: easy one skill at the slider's level L; medium + a second skill at about 2/3 L; hard + a trait; nightmare + a third skill (L, L, 2/3 L), a race and a gender. The designer (2026-11-20): "nightmare should have three skills instead." Claude's reading: nightmare adds the third skill instead of a race and a gender, so it asks three skills and hard's trait. Stacking, the trait's source and which skills can be asked are still open.

## Consequences

- If accepted: E-0380's captive floor from the Inn's work (`floorOf`, `innWorkFor`) goes, and so does the payback horizon. The relic's effect by star (`relicModByStar`) becomes an effect by level. The forge cost and the combine cost re-derive from the new values.
