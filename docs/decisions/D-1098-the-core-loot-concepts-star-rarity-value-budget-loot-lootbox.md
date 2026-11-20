---
id: D-1098
title: "The core loot concepts: Star, Rarity, Value, Budget, Loot and Lootbox"
status: accepted
date: 2026-11-21
decided-by: designer
supersedes: []
amends: [D-1089, D-1092]
superseded-by:
evidence: []
sources: []
---

## Context

Before the rarity table and the loot tables (step 4 of [loot-and-values-plan.md](../design/loot-and-values-plan.md)), the designer opened the core loot concepts to define them first.

## Decision

The designer, verbatim (2026-11-21):

> "ok next: we need to DEFINE core loot concepts first. Lets define them. First, there are STARS. then, there are RARITY, third, there are LOOT, and four, LOOTBOX. anything i miss?"

Claude suggested Value (the gold a thing is worth, what loot is counted in) and Budget (what a source hands the loot engine, the source deciding the gold split and any lean). Level could fold into Star or Value. The designer, verbatim:

> "ok VALUE is fine. and BUDGET too."

1. **The core loot concepts are six: Star, Rarity, Value, Budget, Loot and Lootbox.** Each one's definition is set with the designer next, one at a time.

The designer asked how loot is made from a budget. Claude described the settled pull (D-1092) and proposed the budget alone as the input: every value is pegged to a level, so a row's minimum and maximum budget do the level's gating. The designer, verbatim: "ok good."

2. **Loot takes a budget, no tier or level**: a row's minimum and maximum budget gate it; the rarity draw reads its source's difficulty (point 3).

Claude proposed base odds from D-0973's weights and an "increased rarity" per source. The designer, verbatim:

> "or rather, easy quest caps its rarity at rare. medium at epic. hard at legendary, nightmare at mythic. same for requests too. --"

3. **The difficulty caps the rarity**: easy up to Rare, medium up to Epic, hard up to Legendary, nightmare up to Mythic; requests the same. Claude's reading: a word takes its "+" tiers (Rare includes Rare+; Mythic includes Mythic+ and Mythic++), and the odds below the cap are the base weights (D-0973), rescaled.

The designer proposed how increased rarity works, verbatim:

> "ok i think rarity increase should work like this: multiply all the probability by the increased rarity (eg for 50%, mulitply everything by 1.5). then reduce thecomon to make it 100% again (so in the above xample, common becomes around 20%). then flatten the first, so since uncommon is 23% > 20%, then both common and uncommon becomes 21.5%. so at infinity rarity, the cahnce becomes equal for all common, uncommon, rare, peic, legendary, mythic. is this a good way to do it?"

> "alternatively, we can multiply all probability by the increased rarity, then just remove the probability from the first ones until 100%. so meaning you can make mythic 100% at infiniet probaiblity. which one do you think is better?"

Claude recommended the first (bounded: at infinity every word up to the cap is even; Common stays as the cheap filler a small budget needs; the top words' odds are the same under both up to about +200%). The designer, verbatim:

> "ok. lets try this: easy 0% rarity, medium 50%, hard 200%, nightmare 800%."

4. **Increased rarity (IR)**: every word above Common is multiplied by (1 + IR), Common takes what is left of 100%, and any word that falls below the next one is averaged with it (and on up), so the odds never rise with rarity. At infinite IR every word up to the cap is equally likely. Claude's: the cap applies first; it runs on the six words, a word's "+" tiers keeping their base split.
5. ~~The difficulty's IR, to try: easy +0%, medium +50%, hard +200%, nightmare +800%.~~ Replaced by point 9's rule. Requests the same (point 3).

The designer, verbatim, on Claude's table of the odds:

> "ok looks good. lootbox should have rarity too, and lootbox rarity is proporitonalt o increased rarity."

6. **The odds table stands** (point 5's numbers, cap first).
7. **A lootbox has a rarity too, proportional to increased rarity** (its meaning is being read with the designer).

The designer, verbatim:

> "for example, a 5 STAR lootbox has +5000% rarity" / "while a 1 star lootbox has +0% rarity" / "pls jus tnote this, we come back to this when designing lootbox"

8. **Noted for the lootbox design (not settled):** a box's star sets the increased rarity of what is inside, 1★ +0% to 5★ +5000% (Claude's reading: linear, +1,250% a star). Claude's check, cap Mythic: a 2★ box already evens Common to Epic at about 23% each; Legendary rises 0.7% / 9.5% / 18% / 20% / 20% and Mythic 0.02% / 0.27% / 0.52% / 0.76% / 1.0% from 1★ to 5★.

The designer, verbatim:

> "for the thresholds for easy/medium/hard/nightmare, pick the increased rarity minimum so that: for medium common = uncomomn, fior hard com = unc = rare, for gnithamre com = unc = rare = epic."

9. ~~A difficulty's IR is the least that evens its lower words~~ (withdrawn by point 10: not big enough): easy +0%; medium the least that makes Common = Uncommon; hard Common = Uncommon = Rare; nightmare Common = Uncommon = Rare = Epic. Derived on the base weights and each cap (IR = 100 / (n x the n-th word's share + the shares above it) - 1, shares in % after the cap): **medium +59.6%, hard +139.6%, nightmare +438.9%**. Odds a draw: easy 63 / 24 / 13%; medium 36.6 / 36.6 / 19.6 / 7.2%; hard 29.2 / 29.2 / 29.2 / 10.7 / 1.7%; nightmare 24.0 x 4, Legendary 3.8%, Mythic 0.11%. They re-derive if the base weights change.

The designer, verbatim:

> "ok thats not big enough. use the earlier number but do change medium to 60%"

10. **The difficulty's IR: easy +0%, medium +60%, hard +200%, nightmare +800%.** Odds a draw (cap first): easy 63 / 24 / 13%; medium 36.6 / 36.6 / 19.6 / 7.2%; hard 28.2 / 28.2 / 28.2 / 13.4 / 2.1%; nightmare 23.4% Common to Epic, Legendary 6.3%, Mythic 0.18%.

The designer, verbatim:

> "so 60, 200, 800" / "legendary at hard is too high though at 2.1%. it should be around 1%. pls fix the BASE probaiblity for this."

11. **The base odds' Legendary is lowered so hard's Legendary is about 1%**: D-0973's weights with Legendary 1 -> 0.47 and Legendary+ 0.1 -> 0.047 (x 0.47, Mythic unchanged). The base words: Common 60.0%, Uncommon 22.7%, Rare 12.3%, Epic 4.54%, Legendary 0.336%, Mythic 0.0205%. Odds a draw: easy 63.1 / 23.9 / 13.0%; medium 36.4 / 36.4 / 19.8 / 7.3%; hard 28.5% Common to Rare, Epic 13.6%, Legendary 1.0%; nightmare 24.2% Common to Epic, Legendary 3.0%, Mythic 0.18%. Claude's: one set of base weights for every draw, the Inventory's included.

The designer, verbatim:

> "epic also a bit too high on medium, should be around 5%"

12. **The base odds' Epic is lowered so medium's Epic is about 5%**: Epic 5 -> 3.38 and Epic+ 2 -> 1.35 (x 0.675). **The base weights now**: Common 58, Common+ 34.5, Uncommon 20, Uncommon+ 15, Rare 11.5, Rare+ 7.5, Epic 3.38, Epic+ 1.35, Legendary 0.47, Legendary+ 0.047, Mythic 0.0148, Mythic+ 0.01, Mythic++ 0.0068; by word 60.9 / 23.1 / 12.5 / 3.11 / 0.341 / 0.0208%. Odds a draw: easy 63.1 / 23.9 / 13.0%; medium 37.9 / 37.0 / 20.1 / 5.0%; hard 29.9% Common to Rare, Epic 9.3%, Legendary 1.0%; nightmare 24.2% Common to Epic, Legendary 3.1%, Mythic 0.19%.

The designer, verbatim:

> "ok actually i want u to adjust the nubmers so that 50, 200, and 800 are exactly the thresholds for when common = uncommon, unc = rare, and rare = epic."

13. **The difficulty's IR is easy +0%, medium +50%, hard +200%, nightmare +800%, and the base odds are set so these are exactly the thresholds**: at medium's +50% Common = Uncommon (cap Epic), at hard's +200% Common = Uncommon = Rare (cap Legendary), at nightmare's +800% Common = Uncommon = Rare = Epic (cap Mythic). Three conditions on the base words' ratios (raw weights: C = 2U + R/2 + E/2; C + U = 8R + 2E + 2L; C + U + R = 35E + 8L + 8M); the one free ratio, Legendary, is fitted to hard's 1% (point 11), Mythic kept at its old share of Legendary (x 0.061). **The base words: Common 60.04%, Uncommon 26.82%, Rare 10.10%, Epic 2.689%, Legendary 0.3333%, Mythic 0.0203%** (Claude's: a word's "+" tiers keep D-0973's split inside it). Odds a draw: easy 61.9 / 27.7 / 10.4%; medium 40.4 / 40.4 / 15.2 / 4.0%; hard 30.3% Common to Rare, Epic 8.1%, Legendary 1.0%; nightmare 24.2% Common to Epic, Legendary 3.0%, Mythic 0.18%. The thresholds fix medium's Epic at 4.0% (point 12's 5% cannot also hold). Points 10 and 12's numbers are replaced.

Claude showed the base odds by word and by tier. The designer, verbatim: "yup that sounds good."

14. **The base odds stand** (point 13), with each word's "+" tiers split as D-0973's counts: Common 37.6%, Common+ 22.4%, Uncommon 15.3%, Uncommon+ 11.5%, Rare 6.11%, Rare+ 3.99%, Epic 1.92%, Epic+ 0.77%, Legendary 0.303%, Legendary+ 0.030%, Mythic 0.0095%, Mythic+ 0.0064%, Mythic++ 0.0044%.

The designer asked for the main loot page ("create an artifact OR update the item artifact - it should be the main LOOT artifact, and it should list all the possible loots, each with its star, rarity,a nd effects, if any / and value too"), and, verbatim:

> "(also in the above, mythic++ should be 0.0005% chance."

15. **Mythic++'s base odds are 0.0005%** (Mythic 0.0095% and Mythic+ 0.0064% unchanged, so the Mythic word is 0.0164%). The fit re-solved (the thresholds exact, hard's Legendary 1.000%): the base words 60.04 / 26.82 / 10.10 / 2.690 / 0.3333 / 0.0164%; the other tiers as point 14. Nightmare's Mythic is now 0.148% a draw; easy, medium and hard unchanged.

On the catalogue's goods (Claude had proposed T1 Common, T2 Uncommon, T3 Rare, T4 Epic), the designer, verbatim:

> "change coal fish etc to common+, clay etc to uncommon, t4 to uncommon+"

16. **A good's rarity is by its tier**: T1 Common, T2 Common+, T3 Uncommon, T4 Uncommon+.

The designer, verbatim:

> "lootbox should have 1, 1.5, 2, 2.5, 3, ... -- its rarity is the same with it, (eg 1 is common)"

17. **A lootbox has half stars, 1★ to 5★, and its rarity is its star**: 1★ Common, 1½★ Common+, 2★ Uncommon, up to 5★ Legendary (as the tickets' star to rarity). Point 8's contents' IR by star then takes the half steps (Claude's: +625% a half star).

The designer, verbatim:

> "remove the "taken from the budget" from lootbox, its misplaced. we should instead have a core loot table that distributes the budget to LOOT TYPES"

18. **What a thing takes from the budget is not the lootbox's (or any one kind's) rule**: D-1092's "a box takes 0.8 x its worth" leaves the box.
19. **A core loot table distributes the budget to the loot types** (goods, Material tickets, recruit and captive tickets, items, lootboxes; its shape is set with the designer next).

The designer, verbatim: "and there is where the values should be."

20. **The takes live in the core loot table**: what each loot type takes from the budget (today D-1088's 2/3 and 1/2, D-1092's 0.8 for a box) is a column of the core loot table, beside each type's share, not a rule on the thing.

The designer, verbatim: "increased rariies for the lootbox shouldn't be linear."

21. **A box's increased rarity by star is not linear** (point 8 and 17's +625% a half star withdrawn). Claude's proposal (pending): (1 + IR) grows by the same factor each half star, 51^(1/8) = 1.635, from x1 at 1★ to x51 at 5★: 1★ +0%, 1½★ +63%, 2★ +167%, 2½★ +337%, 3★ +614%, 3½★ +1,067%, 4★ +1,808%, 4½★ +3,020%, 5★ +5,000%.

The designer, verbatim:

> "recruit ticket should be nudged half a tier (so 1* is common+), while captive tickets nudged a tier (so 1* is uncommon)"

22. **A unit ticket's rarity is its star nudged up**: a recruit ticket half a tier (1★ Common+, 1½★ Uncommon, up to 5★ Legendary+), a captive ticket a whole tier (1★ Uncommon, up to 5★ Mythic). A Material ticket, point 24; a lootbox, point 23. This amends D-1094's "1★ Common, 4★ Epic" for unit tickets.

The designer, verbatim: "lootbox similarly should be nudged half a tier"

23. **A lootbox's rarity is its star nudged half a tier**, as a recruit ticket's: 1★ Common+, 1½★ Uncommon, up to 5★ Legendary+ (amends point 17).

The designer, verbatim: "material tickets also nudged half a tier."

24. **A Material ticket's rarity is its star nudged a whole tier** (the designer corrected it, verbatim: "no a tier, sry" / "material ticket nudge a tier"): 1★ Uncommon, 1½★ Uncommon+, up to 5★ Mythic, as a captive ticket's. So recruit tickets and lootboxes sit half a tier above their star, captive and Material tickets a whole tier.

The designer, verbatim:

> "all the items that have multiple stars should have increments in half stars too"

> "gold should be in loot, gold is COMMON loot."

25. **Every item with more than one star comes in half stars too.** Claude's: a half star's level is the rounded mean of its neighbours' (the specific raise's 13 / 16 / 19 as D-1097 point 22), its rarity the "+" tier between (D-0973).
26. **Gold is loot, and its rarity is Common.** It is a loot type of the core loot table like the others (amends D-1097 point 16's "except for gold").

The designer on the budget to loot mechanism, verbatim:

> "ok items look good. now lets do the budget -> loot mech. so the mech is first pick rarity, then the part after that we need another table"

> "yes an in particular, that table should make each row sufficiently self contained. for example, it should have separate rows for recurit and captive tickets. a dedicated row for skill xp items, etc. pls pick the rwos judge as best as you can."

27. **After the rarity, a loot table picks the row**: each row is one self-contained loot type, with what it gives at each rarity (its star, tier or form there) and how its amount is set; the rows present at the drawn rarity compete by weight. Recruit and captive tickets are separate rows; Skill XP items have their own row. Claude picks the rows (proposed in the Loot Catalogue).

Claude proposed the rows: Gold, Goods, Recruit ticket, Captive ticket, Material ticket, Skill XP, Raise a skill, Add a skill, Healing potion, Attribute trade, Reroll an attack, Annul a skill, Lootbox. The designer, verbatim:

> "gold should still be in common+ too. for all the items (eg the skill xp random, etc). healing potion should be on both rare and rare+, same with healing potion all injuries on epic and epic+. same with attribute trade, reroll, annul should both in the two tiers. otherwise the table looks good."

28. **The loot table's rows stand**, and **a thing with one fixed rarity sits on two tiers, its word and the "+" after**: gold Common and Common+; Skill XP random Uncommon and Uncommon+, specific Uncommon+ and Rare, generic Rare and Rare+ (Claude's reading of "for all the items"); healing potion (one injury) Rare and Rare+, (all injuries) Epic and Epic+; attribute trade, Reroll an attack and Annul Epic and Epic+.

The designer, verbatim:

> "do weights. within each "row" if it has several options it should pick equally. also what happens if you pick something and you still havea lot of budget remains? i forgot"

29. **Inside a row, the options in its cell are equally likely** (specific or volatile raise, craft or martial Add a skill, random or specific Skill XP at Uncommon+, and so on).

Claude proposed: a gold draw pays the whole budget left and ends the pull; the third non-gold draw ends it too, the rest paid in gold; every row's weight 1 to start (gold half of a Common draw, so about a third of an easy quest's first draws cash out). The designer, verbatim: "yes gold is valuable, that is good."

30. **A gold draw pays the whole budget left and ends the pull; the third draw that is not gold also ends it, the rest paid in gold** (D-1092's end of the pull, with gold now a row).
31. **Every row's weight is 1 to start**: a row's odds at a tier are 1 over the rows there. The weights are fitted to the economy's needs later, on paper (plan step 4).

Claude proposed a slot share (the budget left over the draws left) for the rows whose amount is not fixed. The designer, verbatim:

> "no. so remember that LOOT should assign ALL the budget it has. for quests that have half gold half loot, only half of it is given to the loot engine. so for each draw, it should use ALL budgets it have (first mulpitlied by the +10% variance). need two things: assigning WEIGHTS to each row, and also assigning "value discount" to each row, if any. for example, gold should be 0% discount. goods is like 25% discount? (meaning say you have budget 100 assigned to goods T1, then its as if you have 125 budget)."

32. **Loot assigns all the budget it is given.** A draw uses all the budget it has, first multiplied by the ±10% variance (Claude's reading: a row whose amount is not fixed, gold, goods, a Material ticket, a lootbox, takes all of it; a thing with a fixed value takes its value, and the pull goes on with the rest).
33. **Each row has a weight and a value discount.** The discount is a bonus on the budget the row is given: gold 0%; goods about 25% (a budget of 100 given to T1 goods buys 125 worth). It replaces D-1088's takes (2/3 and 1/2) and point 20's column.

Claude proposed the other rows' discounts (Skill XP 25%, lootbox 25%, Material ticket 50%, the other items 50%, recruit and captive tickets 100%). The designer, verbatim:

> "for each also put the unlock requirement, aka starting when it can drop"

34. **Each row has an unlock requirement, when it starts to drop.** Claude's proposal (pending): gold and recruit tickets always; goods of tier T once the base's highest building tier is T - 1 or more (today's rule); captive tickets once the Prison (the pens) stands; Material tickets once the Forge stands; every item row and the lootbox once the Warehouse (the Inventory) stands. A row not yet unlocked is skipped at its rarity.

The designer, verbatim:

> "for value discount, instead of writing discount should write the "price multiplier" instead, e.g., 1.0 for gold and 0.8 for goods"

35. **A row's discount is written as its price multiplier**: what a thing costs from the budget per gold of its value (1 / (1 + the discount)). Gold 1.0, goods 0.8 (the designer's); Claude's proposals: Skill XP 0.8, lootbox 0.8, Material ticket 0.67, the other items 0.67, recruit and captive tickets 0.5 (D-1088's takes for the tickets and items).

The designer, verbatim:

> "recruit and captiev tickets should be 1.0 multiplier with the new system, theyre very cheap. material ticket should be 1.0. skill xp should be 1.0 all the items should be 1.0. lootbox should be 0.9."

36. **The price multipliers**: gold 1.0, goods 0.8, recruit and captive tickets 1.0 (they are very cheap now), Material tickets 1.0, Skill XP and every item 1.0, lootboxes 0.9 (point 35's proposals replaced; D-1088's discount is gone but for goods and boxes).

The designer, verbatim:

> "captive, recruit and material ticket weighting should be tuned by balancer so that they hit its rarity goal (the how many we want per game thing)."

37. **The recruit, captive and Material ticket rows' weights are fitted by the balancer** so each lands its count a game (on paper, from the key table's needs: E-0380's Unknowns the rows need, recruits and Materials). The other rows stay at weight 1. Flagged by Claude: the captive ticket has no count target of its own yet (the paper weighs captives as recruits, a choice); it needs the designer's number.

The designer, verbatim:

> "i think for now just put: recruit ticket weight 0.5, captive ticket 0.3, relic ticket 0.2"

38. **The ticket rows' weights for now: recruit ticket 0.5, captive ticket 0.3, Material ticket 0.2** ("relic ticket" read as the Material ticket); the balancer's fit (point 37) comes later.

## Consequences

- The definitions are recorded here as the designer gives them, then gathered in a loot design page.
- The spec: [design/loot.md](../design/loot.md).
- The main loot page (every loot thing with its star, rarity, value and effect; the odds): the Loot Catalogue artifact, https://claude.ai/artifact/VdGhCdUWc6PUMQniHyZ3b4.
