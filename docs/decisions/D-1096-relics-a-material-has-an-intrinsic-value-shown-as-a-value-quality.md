---
id: D-1096
title: "Relics: a Material has an intrinsic value, shown as a Value quality, kept apart from its rarity (relic levels rejected)"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-0427, D-1089, D-1094, D-0405, D-0845]
superseded-by:
evidence: []
sources: []
---

## Context

Step 1's second half of [design/loot-and-values-plan.md](../design/loot-and-values-plan.md): relics need a value before loot can be priced (D-1092, D-1094 point 14). Claude proposed relic levels on the captive rules: a relic tempered 1 to 21 at the Forge on the skill XP table, capped by the Forger's skill and the relic's star, priced on the captive's line, sold through Broker's Hall requests ([concept](https://claude.ai/artifact/E6fuq7RZj6QLc2HHJPph2e)).

## Decision

The designer, verbatim (2026-11-20): "ok i feel those are bad. Its just captives with extra steps. Here's what i propose isntead: MATERIALS have an instrinsic value instead, and theres a new VALUE quality on it that is roughly proportional to this intrinsic value. When made into a relic, the value is translated with some randomness. material tickts have rarity in it that is translated to the material it spawn. what do u think? this way we can SEGREGATE material value with material rarity."

1. Rejected: relic levels and the captive-style relic pillar (tempering, the level caps, a relic's value grown by work). Where relic requests live: point 8.
2. A Material has an intrinsic value, and a new **Value** quality on it shows it, roughly proportional.
3. Forging carries the Material's value into the relic, with some randomness.
4. A Material ticket carries a rarity, which passes to the Material it spawns. Value and rarity are kept apart.

The designer, verbatim (2026-11-20), asked whether the Forger's work should add to the value: "conceptually: captives gain value by training. relics dont, relic gains "profit" by forging them into apporpriate requests."

5. A relic does not gain value by work (unlike a captive's training). Its profit comes from forging it to fit a request: the right Material, aimed at the Forge, filling what a buyer asks.

The designer, verbatim (2026-11-20), asked whether a Material's value is drawn inside its rarity's band or on its own: "no rarity for material is the same with rarity for recruits"

6. A Material's rarity works as a recruit's (D-1094 point 9, D-1089): its star is its rarity on the one ladder (a 1★ Common, a 4★ Epic), not a value band. Its value is its own roll, apart from the rarity (Claude's reading).

The designer, verbatim (2026-11-20), asked whether Value feeds the relic's power or only its worth: "no value is only affect two things: its price and the value quality. power is ORTHOGONAL to it unless a relic slots asks for the value quality."

7. A relic's value sets only its price and its Value quality. Its power is apart from it, except that a relic slot may ask for the Value quality, which then counts as any wanted quality does (its stars in the slot score).

The designer, verbatim (2026-11-20), asked where relic requests live: "relic requsets live together with the requests building"

8. Relic requests live on the requests building's board, the Broker's Hall (D-1094 point 34), beside the captive requests. The Contracts Office's Relic buyer goes (Claude's reading, as its Captive buyer went, D-1094 point 32 (7)).

Claude then laid out the built relic (a star for its price and placed Prestige, Craftsmanship for its power, a static level capping quality stars) and proposed Craftsmanship as the only power star, the relic's own star and level folded away. The designer, verbatim (2026-11-20): "forging: each pick lowers both craftsmanship and value. ok star should NO LONGER affect its sell price too much, and just use captive base rarity base price numbers (which are small). most of the value comes from the innate value. remove Level i think with this new system. ok i think VALUE should have a small overall effect for the relic, e.g., a 5* VALUE relic (which is extremely rare) should add a +10% bonus effect (for example, say relic effect is +15% doctor. then at 5* value it becomes +16.5% doctor. ok maybe 10% too low, try 20%. so player can ignore it, but high lvalue can get really good)."

9. Forging: each pick (the Type, a named Skill quality and its stars) lowers both the expected Craftsmanship and the value.
10. A relic's price = its star's base price on the captive line (10 + 22.5 x (star - 1) gold, D-1094; small) + its innate value, which is most of it.
11. The relic's level goes (today the Material's level, which only caps quality stars).
12. Value has a small effect on the relic's power (amends point 7): a 5★ Value relic, extremely rare, gives its effect x 1.2 (+20%: a +15% Doctoring relic gives +18%). Below 5★, Claude's reading: linear, +4% a Value star. A player can ignore it; a high Value is a real gain. A slot that asks for the Value quality still counts its stars as a wanted quality (point 7).

The designer, verbatim (2026-11-20): "with this change, it should be possible for someone to get lucky and get an endgame 5* craftsmanship relic early, but the value is likely low."

13. A lucky player can get an endgame 5★ Craftsmanship relic early: a Material's star (its rarity, and so the Craftsmanship it forges into) is not capped by the level or the tier. Its value is likely low early. Claude's reading: a Material's value follows where it drops (the loot budget of its source, D-1092), so value rises with the game's progress while the star stays a rarity roll.

The designer, verbatim (2026-11-20): "for value try capping at 15% for now instead of 20%" "for the bonus effect."

14. Point 12's bonus is capped at +15% for now (was 20%): a 5★ Value gives the relic's effect x 1.15 (a +15% Doctoring relic gives +17.25%). Below 5★, Claude's reading: linear, +3% a Value star.

Claude proposed a relic request pay as a captive request does (the full price plus (multiplier - 1) x the value, at 1.75 / 2 / 3 / 4). The designer, verbatim (2026-11-20): "no, it should be a MULTIPLIER on its overall value, with a much lower multiplier. btw is relic forging take a week or no? (i think it should take a week). lets use the following multipliers for now: 1.25x for easy, 1.5x for normal, 2x for hard, 2.5x for nightmare. For relic, should only be ONE request, otherwise too annoying i think of having needing to check the board every week (probably will have to do the same with captives, but we'll see first), instead, in teh "looking for relic type" menu, there is an option to ask for what difficulty of relic request (easy/medium/hard/nightmare) thats unlocked by upgrades."

15. A relic request pays a multiplier on the relic's overall value (its whole price): easy 1.25x, medium 1.5x, hard 2x, nightmare 2.5x, for now.
16. Forging takes a week (as built: the relic is made as the week resolves, one a week, forge.md rule 15).
17. The board holds ONE relic request at a time (the designer: checking the board every week is too annoying; captive requests may follow later, not yet).
18. A "looking for" menu sets what the relic request asks: the relic Type (Claude's reading: as the Inn's Wanted notice sets a skill) and its difficulty, easy / medium / hard / nightmare, the higher ones unlocked by upgrades.

The designer, verbatim (2026-11-20): "the UI for all the requests (captive requests, relic requests, goods request) should be in the same ui"

19. Captive requests, relic requests and goods requests (the Contracts Office's Supply) show in one requests screen; the designer: "otherwise player will be annoyed having to cycle between 3 menu wevery week". Asked of the designer: whether that also makes them one building (point 8 read "the requests building" as the Broker's Hall; the Contracts Office's board is the one requests.md names).

The designer, verbatim (2026-11-20): "previously, forger had this requirement right where it has to exceed the material quality of rosmething? similar to how captives are turned to thralls? i think that should be reworked this way"

20. The Forger's requirement (today forge.md rule 5: the Forge's work against the Material's need by its base star, one week, a shortfall raising the picks' cost and widening the spread) is to be reworked. Asked of the designer which way: Claude's lean is the Warden's rule (work / need sets the weeks: one week at or over the need, more weeks when short, refused under 20%), the shortfall penalty gone.

The designer then explained a system for both (verbatim, 2026-11-20): "first for captives. captives should have a new captive-only skill: Obedience. It starts at level one. it acts as another level cap. (2) remove the "trainer" and "guard" slots from the captive training building, it just have the "trainer" and "captive" now. obedience can be trained here, by a merc with INTIMIDATION skill, and intimidation acts as the "cap" for the obedience. captives and thralls CANNOT be trained in intimidation, and no captive / thrall requests/job should ask for intimidation. -- rebalance captive request appropriately with this change (3) with this change, you can restore two slots back to the captive trainer building (so that at certain upgrade, it has two trainer slots and two trainee slots). you can restore two slots on the merc training building too to keep them consistent. (4) like every other skills, you can train it at a later date too. For example, say you have a level 3 obedience thrall. once your intimidation merc levels to 4, you can retrain it to 4 therefore inreasing its level cap (5) Relics act in a very similar manner: relic's CRAFTSMANSHIP now acts as the "obedience" for relics. Forging now works this way: when a material is first forged, it is rolled into a relic, where it has VALUE quality. The base qualities is rolled once there, for example, it can have a 4* Doctoring but with only 2 craftsmasnhip, while its BASE doctoring is 4*, its EFFECTIVE doctoring is 2*. THe craftsmanship quality is special: it is not INNATE to the material, but rather, it is EQUAL to the crafter's crresponding skill (eg tailoring for clothing type relics). Adding leans / types etc decrease its VALUE instead by an amount depending on how much leans you have. in the same building, you can re-FORGE a relic to increase its craftsmanship to the forger's skill, without any penalty except a week spent by the forger. what do you think of this system so far?"

The designer's system (accepted with Claude's leans below, points 28 to 34; amends D-1094 points 10, 32 (10), 36a and captives.md sections 3 and 4):
21. Captives get a captive-only skill, **Obedience**, starting at Lv 1; it is one more level cap.
22. The Training Pit's Overseer and Tutor pair goes: a lesson is a **Trainer** and a **Captive**. A merc Trainer on Intimidation trains Obedience, capped by its Intimidation. Captives and thralls never train Intimidation, and no captive or thrall request or Job asks for it. Captive requests are rebalanced to this.
23. Two lesson places come back at an upgrade, in the Training Pit (two Trainers, two students) and in the Training Ground, the same in both.
24. Obedience is retrained later like any skill: a thrall at Obedience 3 goes to 4 once its Intimidation Trainer reaches 4, raising its cap.
25. A relic's **Craftsmanship** is its Obedience. Forging rolls the Material into a relic once: its Value quality and its base qualities (a 4★ Doctoring). Craftsmanship is not the Material's: it equals the Forger's skill the Type reads (Tailoring for clothing). A quality works at its effective stars, the lower of its base and the Craftsmanship (4★ Doctoring at Craftsmanship 2 works as 2★).
26. The picks (Type, leans) lower the Value, by how many are made, not the Craftsmanship.
27. Re-forging at the Forge raises a relic's Craftsmanship to the Forger's skill, at no cost but the Forger's week.

Claude agreed, derived the request pay (an easy captive ask is two lessons, Obedience to L and the skill to L, so the old x 2 for two workers falls out of the work) and asked four things. The designer, verbatim (2026-11-20): "value is not luck from opening ticket. ticket has a value for relics and it just gets translated into the relic. - selling relic similar to selling captives have a price cut, so players are encouraged to sell via relic requests - request pay is correct. - skill to star is derived from the star cap. e.g., a 5* skill has no cap (effective soft cap 21), so a 21 forger creates a 5* craftsmanship.  so yea your system is good. (2) relic power is the AVERAGE of all the qualities the slot wants plus traits. (3) yes thrall keeps obedience as a cap besides terror. captives converted drop obedience correct. (4) no value is unrelated to craftsmanship. yes forging only increase it"

28. A relic's value is not luck at the opening: the Material ticket carries a value, and it passes into the relic as it is (amends point 3's randomness).
29. A relic sold outside a request takes a price cut, as a captive sold at the Captive Market does (D-1094 point 13: 1/2), so requests are where relics sell.
30. The request pay is as Claude derived: a captive ask's training WP counts its Obedience lesson and its skill lesson.
31. A Forger's skill level gives Craftsmanship stars by the star cap (4 levels a star plus 1; a 5★ skill has no cap, its soft cap 21): a Lv 21 Forger forges 5★. Claude's reading: Craftsmanship = (the Forger's level - 1) / 4 in half stars, so Lv 5 1★, Lv 9 2★, Lv 13 3★, Lv 17 4★, Lv 21 5★.
32. A relic's power in a slot = the AVERAGE of the effective stars of every quality the slot wants, plus its traits (Claude's reading: a wanted quality it lacks counts 0). Craftsmanship no longer adds itself.
33. A thrall keeps Obedience as a cap beside Terror; a captive won over into a merc drops it.
34. Value is unrelated to Craftsmanship. Forging only raises Craftsmanship, never lowers it.

Claude asked what each relic difficulty adds and whether the Broker's Hall and the Contracts Office become one building. The designer, verbatim (2026-11-20): "(1) since we have two trainign for each captive, pls halve the overall training cos, i.e., halve the WP -> XP value. (2) relic difficulty should be similar to captive requests yes. that sounds good. (3) no two buildings, they are DIFFERENT enough" "i think contract office should LOSE its worker slot though"

35. (Withdrawn by point 39.) A captive ask now takes two lessons, so the overall training cost halves: the WP an XP costs halves (amends D-1094 point 30). Claude's reading: the skill XP table halves to 2 x 10 x (WP(L) - WP(1)) (Lv 6 57, Lv 11 160, Lv 16 354, Lv 21 728), 1 XP still 1 gold, so each lesson takes about 2 weeks and an easy request's two lessons about the 4 weeks D-1094 set; the one formula holds for the Training Ground's merc lessons too, and organic XP (the bar / the weeks at the level) keeps a working merc's pace.
36. Relic difficulties stack as captive requests do: easy a relic of the asked Type; medium + one quality; hard + one trait; nightmare + a second quality.
37. The Broker's Hall and the Contracts Office stay two buildings ("DIFFERENT enough"), shown in the one requests screen (point 19).
38. The Contracts Office loses its worker place (the Broker, on Negotiation, D-0845; its work paid as gold, D-1019, D-1035): no Job, as the War Room and the Broker's Hall.

The designer, verbatim (2026-11-20), withdrawing point 35: "hmm actually i have a better suggestion rather than halving training cost. Instead, how about we allow TWO trainers training one trainee instead?"

39. Point 35's halving is withdrawn (the XP table stays D-1094's, 4 x 10 x (WP(L) - WP(1))). Instead a lesson place takes TWO Trainers and one trainee. Asked of the designer: whether each Trainer teaches its own skill at once (one on Intimidation teaching Obedience, one teaching the asked skill) or both add their work to one skill.

The designer, verbatim (2026-11-20): "yes okk instead of two trainer two trainee slot on both training buildings, instead make them start with one trainer one trainee, then later it unlocks a SECOND trainer slot training thes ame. both can train the same or different skill and results are "summed" together. for example, ic an have one intimidation one nature and it levels both together. (2) i think because of this you want to change the XP progression, so that until this second slot is unlocked (probably at level 11), training a captive only take 2 weeks, then starting fro this point it ramps up until reaches the 4 weeks for EASY quest at level 21."

40. Both training buildings (the Training Pit and the Training Ground) start with one Trainer and one trainee; an upgrade later opens a SECOND Trainer place on the same trainee (replacing point 23's two pairs). The two Trainers teach the same skill or different ones, and their results add: an Intimidation Trainer and a Nature Trainer raise Obedience and Nature together. (Claude's: each Trainer's XP stops at its own cap.)
41. The XP progression changes with it: until the second place opens (about Lv 11), training a captive takes 2 weeks; from there it ramps up to D-1094's 4 weeks for an easy request at Lv 21 (amends D-1094 point 30). Asked of the designer: whether "2 weeks" is one lesson or the whole easy ask.

Claude laid out both readings (one lesson 2 weeks; the whole easy ask 2 weeks, Claude's lean). The designer, verbatim (2026-11-20): "ok on level 11 should be 3 weeks then (so 3 weeks with 2nd trainer, 6 without) to make the curve smoother."

42. An easy captive request (Obedience and the skill to L) takes: 2 weeks below Lv 11 with one Trainer (a lesson a week, back to back); at Lv 11, 3 weeks with the second Trainer (6 without); then a straight ramp to 4 weeks at Lv 21 (Claude's: Lv 16 3.5). A lesson's weeks w(L) = 1 below Lv 11, 3 at Lv 11, 4 at Lv 21, and the XP table = w(L) x 10 x (WP(L) - WP(1)): Lv 6 29, Lv 11 240, Lv 16 620, Lv 21 1,456 (amends D-1094 point 30's flat 4).

The designer, verbatim (2026-11-20), on point 42's flat 2 weeks then 3: "from 1 to 11 should be smoother."

43. The easy request's weeks rise in a straight line from Lv 1 to Lv 11 instead of staying flat (Claude's reading): one Trainer, 2 weeks at Lv 1 to 3 weeks just under Lv 11 (a lesson 1 to 1.5 weeks, back to back); from Lv 11 two Trainers, 3 weeks to 4 at Lv 21 (a lesson 3 to 4 weeks, side by side). The XP table = w(L) x 10 x (WP(L) - WP(1)): Lv 6 36, Lv 11 240, Lv 16 620, Lv 21 1,456. A lesson's weeks double at Lv 11, exactly what the second Trainer gives back.
44. The designer, verbatim (2026-11-20): "merc lesson indeed follow the same table." The Training Ground's merc lessons use this XP table too (one formula, D-1094 point 32 (1)).

Claude recapped the design and listed six undesigned items. The designer, verbatim (2026-11-20): "(1) value star should be fixed gold band yeah, with 5* being extmreley, extmreley hard to get. most of the games youll stuck with 4* at most. (2) this should lower the INTRINSIC VALUE by a percentage, instead of the value star. the value star follows. (3) material qualities are from tickets right? ticket should roll using same formula as rolling tickets -> mercs and tickts -> captives. material -> relic should just be adding shape and minor changes. (4) Obedience acts as another cap like TERROR for thralls, its just a cap on the max level it can achieve and effective level. also no, fresh captives cannot arrive with skills above lv 1. where did yo get this from? didnt we rule that ALL MERCS AND CAPTIVES START AT LEVEL 1???? to make training rooms valuable. (5) should have rarity slider like in captives. reward is proportionally adjusted to it. (6) its fine. it basically should mirror war room / the captive broker hall, since they are all "gold buildings""

45. A Value star is a fixed gold band. 5★ Value is extremely, extremely hard to get: most games top out at 4★.
46. A pick lowers the intrinsic value by a percentage; the Value star follows from the value.
47. A Material's qualities come from its ticket, rolled by the same formula that rolls a ticket into a merc or a captive. Forging a Material into a relic only adds its shape (the Type) and minor changes.
48. Obedience is a cap like a thrall's Terror: on the highest level a skill can reach and on its effective level. A fresh captive never arrives with a skill above Lv 1: all mercs and captives start at Lv 1 (D-1087 point 4 for recruits; the designer: "to make training rooms valuable"). (Claude had read today's engine, which deals a captive its BASE skill levels from its Unknown's level.)
49. A relic request has a slider, as a captive request's level slider, on the asked rarity; its reward scales with it.
50. The Contracts Office with no Job is fine: it mirrors the War Room and the Broker's Hall ("they are all "gold buildings"").

Claude asked where the Value bands sit, the size of a pick's cut, how the slider scales a reward, and whether forging still adds a Skill quality. The designer, verbatim (2026-11-20): "(1) should be derived yea but "soft derived" and then adjusted appropriately. yours should be roughly correct. in genearl it should be derived from quest reward result, e.g., 5* is like a full nightmare gold reward at 5*. (2) each 10% . multiplicative, is good for staritng out, ill test itduring play. (3) this is for both captive and relic. This is like, say for captives we use level 4. then it should bgive reward by the level 4 row on the core table. same with relics. (4) no forging no longer adds skill quality, i should all be froem the materials."

51. The Value star bands are soft-derived from the quest rewards, then adjusted: Claude's row lean is roughly right (1★ about a ticket's value at Lv 1, 2★ from Lv 6's, 3★ from Lv 11's, 4★ from Lv 16's), and 5★ is about a whole nightmare quest's gold reward at the top (Claude's reading of "at 5*": Lv 21).
52. Each pick cuts the intrinsic value by 10%, multiplicative (two picks: x 0.81); a starting number the designer tests in play.
53. A request's slider picks a row of the key table, and the reward is read at that row, for captives and relics alike: a captive request at Lv 4 pays by the Lv 4 row. (Claude's reading for relics: the rarity slider maps to a row as the level slider does, and the request asks and pays at that row.)
54. Forging adds no Skill quality: every quality comes from the Material (point 47). Forging gives the Type and Craftsmanship (traits: point 55).

The designer, verbatim (2026-11-20): "if you mean small randomness you can still add to forging but only on VERY RARE CHANCE (like 5%)" "the small randomness should ONLY BE adding a new rolled quality"

55. Forging's only randomness: a very rare chance (about 5%) of adding one newly rolled quality. Forging rolls nothing else (Claude's reading: the unaimed trait roll, forge.md rule 6, goes; a relic's traits come from its Material's ticket roll, as a merc's traits come from its ticket).

## Consequences

- Nothing built. The spec: design/relics.md (the relic half) and design/captives.md (Obedience, the Trainer places, the XP table); "being reworked" pointers in forge.md, requests.md, training.md and mercs.md; the plan's step 1 is done in concept, the loot tables next.
