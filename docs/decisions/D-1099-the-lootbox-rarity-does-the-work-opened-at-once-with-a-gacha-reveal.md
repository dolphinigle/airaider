---
id: D-1099
title: "The lootbox: no value swing, rarity does the work, opened at once with a gacha reveal; boxes from loot and the Prestige ladder; Effectiveness is increased rarity; the War Room lean adds row weight"
status: accepted
date: 2026-11-21
decided-by: designer
supersedes: []
amends: [D-1092, D-1095, D-1096, D-1097, D-1098]
superseded-by:
evidence: []
sources: []
---

## Context

With loot designed ([design/loot.md](../design/loot.md), D-1097, D-1098), Claude listed what was left in the pass: the lootbox (step 5: its value swing, where boxes come from, its contents, its increased rarity a star), the Inn's and Captive Market's Effectiveness-to-rarity curve (step 6), the War Room's lean (not carried into loot.md), and its defaults for the unlocks, the Material Value bands, the third non-gold draw and the half-star levels.

## Decision

The designer, verbatim (2026-11-21):

> "(1) lootbox: value swing is not needed after thinking about it. instead, should let RARITY do most of the work: eg say it rolls a legendary 4.5* recruit ticket. then it should play a five star animation or something. basically like opening a lootbox. there are hgh rarity but llow value items (eg most of the tickets) after all. (2) boxes come from loot only and prestige tiers, you can add a few new prestige tiers to smooth out the tiers rewarding loot boxes of various rarties and values, just make sure theyre sufficiently balanced as bonus (so not too big to break the game at that point). (3) for inn and captive market, reuse loot rule. effectivenss counts as increased rarity yes. (4) yes war room should instead add weight to the chosen row. e.g. lean "captive" means add weight tot he captive row. (5) unlock ones are good except that items and lootboxes should not need warehouse. in particular, lootboxes should be IMMEDIATLEY OPENED whenever you get them with a cute gacha animation (like level up). the rest are good. (6) ok rest is ok. go ahead and implement everything overnighta dn balance. REMEMBER TO BALANCE WITH MATH, DERIVE NOT GUESS. DO NTO FORGET THIS OTHERWISE THE NIGHT WORK IS WASTED."

1. **A lootbox has no value swing** (D-1092's swing and jackpots withdrawn). Its contents are worth its worth; **rarity does the work**: what makes a box exciting is the rarity it rolls, and there are high-rarity, low-value things (most tickets).
2. **A box's contents are a loot pull on its worth** (Claude's reading, the designer's "rest is ok"): the box's star raises the contents' rarity by D-1098 point 21's curve, (1 + IR) x 1.635 a half star, x1 at 1★ to x51 at 5★; the contents are capped at Mythic; gold and boxes are not drawn inside a box, and a remainder no row can take is paid as gold (Claude's).
3. **The reveal plays by rarity**: the box's best thing sets the animation, its rarity word read as a star count (Common 1, Uncommon 2, Rare 3, Epic 4, Legendary 5, Mythic a sixth, the top; Claude's mapping of "a legendary 4.5* recruit ticket ... a five star animation").
4. **Boxes come only from loot and the Prestige ladder.** Claude adds a few Prestige rungs that give boxes of rising star and worth, to smooth the ladder's prizes, each **sized as a bonus that does not break the game at that point** (derived, not guessed: the worth is pegged to the economy at the level the paper reaches that rung).
5. **The Inn and the Captive Market reuse the loot rule: their Effectiveness counts as increased rarity** on their ticket's rarity draw (closes D-1095 point 4's open curve).
6. **The War Room's lean adds weight to the chosen row**: a lean "captive" adds weight to the captive ticket row (the old "multiplies a row's weight; the wanted good is the first draw" replaced; how much weight is derived in the build).
7. **The unlocks are Claude's proposal (D-1098 point 34), except that items and lootboxes need no Warehouse**: gold and recruit tickets always; goods of tier T once the base's top building tier is T - 1; captive tickets once the Prison stands; Material tickets once the Forge stands; the item rows and the lootbox always. (Claude's reading: an item won before the Warehouse is still kept until it is built, as today.)
8. **A lootbox is opened the moment it is won, with a cute gacha animation** (like the level-up one). It is never held.
9. **The rest of Claude's defaults stand**: the Material Value bands from the easy quest's whole reward at Lv 1, 6, 11, 16 and 21; the third non-gold draw ends a pull, the rest in gold; a half star's level is the rounded mean of its neighbours'; the captive ticket keeps weight 0.3 with no count target, the balancer fitting the recruit and Material weights to the key table's needs.
10. **Build everything and balance it overnight, on paper, by derivation** (balance.md section 0): every number traces to a formula or a key-table row; a number with no formula is flagged as the designer's target, never guessed.

The designer, verbatim (2026-11-22), on the captive ticket's count (point 9's open target):

> "lets put captive tickets per game to be half of mercs for now."

11. **Captive tickets a game = half the mercs a game, for now** (Claude's reading: half the recruit tickets the key table needs a game, the count the recruit row is fitted to). The balancer fits the captive ticket row's weight to it, as the recruit and Material rows (D-1098 point 37); point 9's "keeps weight 0.3 with no count target" is replaced.

The designer, verbatim (2026-11-22), on the Forge's upgrades (relics.md was silent once a relic's power came from its Material and its Forger):

> "forge upgrades should give relics extra percentage value but very small (like 10% when fuly upgraded)"

12. **The Forge's upgrades add a small percentage to a forged relic's value: +10% at the Forge fully upgraded** (Claude's reading: spread evenly over the Forge's upgrade levels; the value is the relic's gold value, so it feeds its Value star and Value's small effect bonus, relics.md sections 1 and 4).

Claude reported that the build reads the Inn's and Captive Market's Effectiveness as the increased rarity one for one, with the staff's WP not counted (a mean ticket of 1.45★ at Lv 1 to 1.80★ at Lv 21). The designer, verbatim (2026-11-22):

> "that increased rarity should be derived, e..g, follows quest increased rarity "progression"" / "for example say at 16 you switch to hard, 21 switch to nightmare" / "then you smooth it out." / "(1) of course staff WP count" / "thats why the increase rarity growth ISNT LINEAR" / "propose the rough numbers."

13. **The Inn's and the Captive Market's increased rarity is derived from the quests' increased rarity progression, smoothed, and the staff's WP counts** (amends point 5's one-for-one reading). Claude's proposal (pending the designer): anchors the paper's quest at each tier's peak, Lv 1 easy +0%, Lv 16 hard +200%, Lv 21 nightmare +800%; the smooth curve ln(1 + IR) = a (x^((L - 1) / 5) - 1), x = 1.8393 (from the two anchors), a = ln 3 / (x^3 - 1) = 0.2104: Lv 1 +0%, 6 +19%, 11 +65% (near medium's +50%), 16 +200%, 21 +800%. The building's own work picks L: its staff's WP at its Effectiveness is matched to the key table's row output (a merc of row L at the no-toggle buildings' Effectiveness: 1, 3.85, 7.5, 12.75, 22.55 WP at Lv 1, 6, 11, 16, 21), and the ticket rolls that L's increased rarity.

The designer, verbatim (2026-11-22): "ok looks good. but just smooth it out so the formula is just simple like WP * effectiveness * [fixed number] for the rarity."

14. **The Inn's and the Captive Market's increased rarity = 0.5 x the staff's WP x the building's Effectiveness** (the staff's WP before Effectiveness, summed over its staff; Effectiveness as its bonus, 0.5 for +50%; so the increased rarity is half the WP the Effectiveness adds). The fixed number is fitted to point 13's curve: on the key table's rows (a merc of the row at the no-toggle buildings' Effectiveness, 1 + 0.5 (L - 1) WP at 0 / 10 / 25 / 50 / 105%) it gives Lv 1 +0%, 6 +18%, 11 +75%, 16 +213%, 21 +578% against the curve's 0 / 19 / 65 / 200 / 800% (0.52 is the geometric-mean fit, rounded to 0.5; Claude's). Point 13's curve stays as its derivation; the formula is what the game runs.

The designer, verbatim (2026-11-22): "and 800% is too large i think, we want most of the good recruits to be from lootboxes / quests. so lets aim for 300% at 21."

15. **The fixed number aims at +300% at Lv 21** (most good recruits come from lootboxes and quests, not the Inn): k = 3 / (11 x 1.05) = 0.26, so on the key table's rows Lv 1 +0%, 6 +9%, 11 +39%, 16 +110%, 21 +300% (amends point 14's 0.5; point 13's curve no longer sets it).

Claude reported the paper's result: a quest pays about 60% of its reward in coin (its gold half plus the gold inside its loot half). The designer, verbatim (2026-11-22): "Ok the 60% coin instead i think it should differ per diff. 70% for easy, 60% for med, 50% for hard, 40% for nightmare"

16. **A quest's coin share differs by difficulty: easy 70%, medium 60%, hard 50%, nightmare 40%** of its reward (amends D-1097 point 14's half for quests). Claude's reading: the share is all the coin the quest pays, the gold part plus the gold its loot pull deals, as the 60% reported; the source's gold split per difficulty is derived on paper so the total lands there. Requests keep D-1097 point 14's half.

Claude flagged the paper's open points (E-0382 step 4): the lean's size, the Broker's Hall reading Effectiveness twice (a Trainer-week 0.34x a quester-week at Lv 6, 1.5x at Lv 21), the tier-2 relic slots with no Forge before tier 3. The designer, verbatim (2026-11-22): "Lean should truple. A t4 upgrade give an option for super lean at 5x. Broker hall is incorrect, it doesnt count twice because training hall folds its eff to wp. Its same with goods production boosted by eff which is used for battle itrms boosted by eff. Agrre with forge tiet 2"

17. **A War Room lean triples its row's weight; a tier-4 War Room upgrade opens a super lean at 5x** (replaces `P.loot.leanWeight`'s placeholder).
18. **The Broker's Hall does not count Effectiveness twice**: the Training Pit folds its Effectiveness into the training WP, and the Hall's Effectiveness then raises the pay, as goods made at a building's Effectiveness feed battle items raised by the Arsenal's. The paper keeps both.
19. **The Forge moves to tier 2** (it was a tier-3 building), so relics are forged in tier 2, where the relic slots open.

Claude reported that with no gold inside a box (its point 2 reading), a ticket fills wherever no item fits, about 19 recruit tickets a game from boxes against 11 needed, and proposed letting boxes draw gold. The designer, verbatim (2026-11-22): "No. Lootbox can be gold."

20. **A lootbox's contents can be gold**: the box's pull draws the gold row like any pull (point 2's "no gold inside a box" withdrawn; still no box inside a box).

The designer, verbatim (2026-11-22), on Claude's reading of point 11 (half the recruits loot deals, not half of all recruits less the ladder's captive prizes): "2) ok" / "Ok to both"

21. **Point 11 reads: captive tickets from loot a game = half the recruit tickets loot deals a game** (accepted).

After the fresh audit (E-0382 step 5), Claude asked four calls: (1) a lean on the tiny fitted ticket weights adds almost nothing, so a leaned ticket row takes 3x a plain row's weight (5x super); (2) the box rungs' worth swings from 3.4 to 0.3 weeks of progress, so a box = one week of progress where it lands; (3) one Material weight leaves T3 27% short and T4 over, so a weight a tier; (4) the ladder gives 22 of 31 recruits, so keep its first two recruit prizes and make the rest boxes. The designer, verbatim (2026-11-22): "Uea lean 3x and 5x good. Isnt that for all leans? Yea dix prestige ladder. 3 is fine, material scarcty is fine. 4 yes agree"

22. **Every lean works the same: a leaned row's weight is 3x a plain row's (1), 5x with the super lean**, ticket rows included (for a plain row of weight 1 that is x3 / x5 of its own weight; the fitted ticket weights do not shrink a lean).
23. **A Prestige ladder box is worth one week of progress at the level where its rung lands**, its star rising 1★ to 5★ (replaces "one purchase of the tier").
24. **One Material ticket weight stays**: T3's shortfall and T4's surplus against the relic slots are accepted ("material scarcty is fine").
25. **The ladder keeps only its first two recruit prizes (D-1028); its later recruit prizes become boxes**, so loot deals the rest of the game's recruits (most good recruits from quests and boxes, point 15).

After the second audit Claude asked two calls: (1) 54% of a Lv 21 nightmare quest's Materials clear the 5★ Value band (2,553), against D-1096's "5★ is extremely, extremely hard to get" (Claude proposed raising the band to that quest's loot budget, about 5,270); (2) a lean at 3 plain rows takes a ticket row from about 0.02 to 0.7-0.9 tickets a quest and moves the coin share (hard 50% to about 57%). The designer, verbatim (2026-11-22): "(1) no ignore this. its fine that not even 21 can get 5* materia value. (2) its fine."

26. **The Value bands stay as derived** (5★ from 2,553); Claude's raise is not taken. Claude's reading of "its fine that not even 21 can get 5* materia value": a band that leaves 5★ out of reach even at Lv 21 would also be acceptable, so the band may rise later if 5★ shows up too often in play.
27. **A lean's ticket flood and its coin shift are accepted**: leaning is the player's choice.

In the NEW GAME playtest the designer, verbatim (2026-11-22): "lootbox opening should be like ticket reveal, i.e., show the start first, then the findings, with appropriate flair depending on the rarity"

28. **The lootbox opens like the ticket reveal**: first the box and its star, then the findings, each turned over in turn (the best last, after a build-up), with flair by its rarity (replaces point 3's one-glow reveal by the best thing). Claude's reading of "the start": the box's star ("start" a slip for "star", as the ticket reveal shows a ticket's star before the unit).

## Consequences

- [design/loot.md](../design/loot.md) gains the lootbox and the unlocks; the plan's steps 5 and 6 are settled; the build (step 7) starts.
