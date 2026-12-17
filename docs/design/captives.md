# Captives: the third pillar (the rework)

> **Designed with the designer on 2026-11-20 (D-1094, D-1095, D-1096); built 2026-11-22 (build agent 2, E-0382 step 2; the readings the build made are in "Built" below).** This page is the spec the build follows. The rulings, verbatim, are in [D-1094](../decisions/D-1094-captive-and-relic-values-skill-xp-has-a-wp-value-a-captive-s.md) (points 1 to 36, cited §n), [D-1095](../decisions/D-1095-the-inn-and-the-captive-market-cost-no-gold-each-gives-a-tic.md) and [D-1096](../decisions/D-1096-relics-a-material-has-an-intrinsic-value-shown-as-a-value-quality.md) (cited D-1096 §n; it replaced the Overseer and Tutor with Obedience and reshaped the XP table). Where today's rules differ ([mercs.md](mercs.md) "Captives and thralls", [training.md](training.md), [requests.md](requests.md) "Captive buyer"), this page wins once it is built. It is step 1 of [loot-and-values-plan.md](loot-and-values-plan.md); its relic half is [relics.md](relics.md); the loot tables come after (the designer: "loot table is AFTER we finish captives completely"). Concept pages: [requests](https://claude.ai/artifact/94n5MndonVCKdoHvj5gVuj), [difficulties](https://claude.ai/artifact/LqCkHzB5wzvA6q7zmGk7NQ), [buildings](https://claude.ai/artifact/2Gct2VYCJ6nA3t2negopfJ) (its Overseer and Tutor are superseded). "Claude's" marks a reading or a number the designer has not changed.

## The rework (FT-109; designed 2026-12-17, NOT BUILT: until it is, the sections below are the game)

The designer's, D-1103 points 1661 to 1684; "Claude's" marks a number or reading not changed by the designer. It replaces section 4, the captive half of section 3, and section 1's price. Mock of the concept (its look is not final): https://claude.ai/artifact/EiX4EA3fQ8RgRNqa6jpqua.

**In one line:** the Captive Market brings captives in, the Broker's Hall's work makes them obedient, and a trained captive sells for gold.

1. **Price by star only** (the captive's best skill star; skill levels no longer count): 1★ to 5★ by half stars 5 / 10 / 20 / 50 / 100 / 400 / 1,000 / 4,000 / 10,000 gold.
2. **Training.** A captive worth X gold needs X / 10 WP of the Broker's Hall's work, its one Obedience bar. The price is worth nothing until the work is done, so loot and events give captives at their small token value, as now; a captive in the pens is no wealth. A skill star raised by an item raises the price and the work; the work done stays (Claude's).
3. **The Broker's Hall** opens at T2 and needs only the Prison (not the Training Pit), so a company without thralls uses its Intimidation here. One Job on Intimidation, mercs, unlimited places, their work summed, as the Captive Market's (the name Claude's: Handler). Its Effectiveness is its tier steps and raises the work; no toggles (Claude's, as the Captive Market).
4. **The queue runs itself:** one captive at a time, the cheapest first; work left over goes to the next in the same week. Each captive has a mark: **train only** (every new captive), **train then sell**, or **do not train**; and a captive can be put first.
5. **Selling:** only a fully trained captive sells, at its whole price, at the Captive Market: click the ones to sell. The half price goes. A trained captive keeps its pen until it leaves. Thralls, Unknowns and Strangers never sell. A faction's one-week captive sale (D-1137) asks a fully trained captive (Claude's).
6. **Side quests** (captive requests), under the Contracts Office's rules: one place, a second by an upgrade; 5 weeks; a reroll 10 gold. Each asks a fully trained captive holding **a skill at a least star** ("Nature 2★"), and a **harder** one a trait too. The ask's star and the pay follow the Prestige tier, as the Office's do. Claude's numbers: up to 2★ at T2, 2.5★ at T3, 3★ at T4; about 60% built from a captive in the pens.
7. **Their pay:** the captive's price x **1.1, or x 1.2 for a harder one, + the Contracts Office's surplus S** (`P.contracts.surplusWp` at the Prestige tier: 26 / 59 / 150 / 514 gold at Lv 6 / 11 / 16 / 21).
8. **Train and fulfill:** on a side quest, pick a captive that fits, with the weeks until it is ready shown; it goes to the front of the queue and is handed over when trained. A request's deadline does not wait for it.
9. **The Captive Market's screen shows the open side quests,** so the player can set its Wanted notice to match.
10. **The Training Pit** converts a captive (a thrall or a merc) or trains a thrall's skills; it no longer trains captives. Converting drops the Obedience done.
11. **Events** (D-1103 points 1685, 1686) may move a captive's training on or back, or bring an extra side quest beside the board's places.
12. **Goes:** asked levels, Obedience as a level, Medium / Hard / Nightmare Requests, reward targeting, the captive's skill XP in its price.

**The math (paper, from Lv 6; one merc at the key table's Merc WP in each building; the Captive Market's star odds are the best of as many rolls as its WP, point 1499).** The average week's captive takes 2.07 / 1.73 / 1.43 / 1.12 weeks of one Handler at Lv 6 / 11 / 16 / 21 and sells for 80 / 155 / 261 / 432 gold. A merc-week of the whole team (the Captive Market's merc and the Handlers his captives keep busy), as a share of an ordinary job's:

| | Lv 6 | Lv 11 | Lv 16 | Lv 21 |
|---|---|---|---|---|
| No side quests | 0.67 | 0.63 | 0.59 | 0.53 |
| One side quest every 4 weeks | 0.73 | 0.70 | 0.68 | 0.69 |
| One every 2 weeks | 0.79 | 0.76 | 0.76 | 0.85 |
| One every week | 0.93 | 0.89 | 0.95 | 1.18 |
| A quest, after its losses (multiplier x (1 - risk)) | 2.04 | 1.96 | 1.92 | 2.13 |

Earning less is intended (the designer: "trainer earning less is intentional ... trainingi has NO RISK so the multiplier must be less than quests"). Captives from quests, events and the Prestige ladder come on top, with no Captive Market merc to pay for.

## The idea

The economy gets a third way to earn beside quests and the Contracts Office: catch captives, train their skills, and fill buyers' requests at the Broker's Hall (section 4). A player can quest, train captives, or both; either one is enough (§36a). Captives are cheap but rare; training is what makes them valuable (§9, §10).

## 1. Values

- **Skill XP has a WP value** (§1). The skill XP table is derived from the weeks a lesson takes (D-1096 §42, §43):
  - XP to reach skill level L = w(L) x r x (WP(L) - WP(1)).
  - WP(L) is the key table's Merc WP at row L (base x (1 + the row's Effectiveness)). r = 10 skill XP per WP, a unit choice: with 10 gold a WP, **1 skill XP = 1 gold**.
  - w(L), a lesson's weeks: 1 + (L - 1) / 20 below Lv 11 (1 to 1.5 weeks; one Trainer runs a request's two lessons back to back), then 3 + (L - 11) / 10 from Lv 11 (3 to 4 weeks; two Trainers run them side by side). So an easy request takes 2 weeks at Lv 1, 3 at Lv 11 and 4 at Lv 21, on one straight line ("from 1 to 11 should be smoother", D-1096 §43); a lesson's weeks double at Lv 11, exactly what the second Trainer gives back. Without the second Trainer an easy request at Lv 11 takes 6 weeks.
  - Some values: Lv 6 36 XP, Lv 11 240, Lv 16 620, Lv 21 1,456.
  - Merc lessons use the same table (D-1096 §44).
- **A captive's price** = its star's worth + the XP its skills hold, Obedience's included (Claude's: it is training WP the budget pays), at 1 gold an XP (§11, §32 (4)). **A skill above its Obedience counts at the Obedience level** (no bar past it; D-1103 point 1061, the designer: "any skill above theoir obedience is lowered to the obedience. the ui should put it there as 3 -2"): both UIs show the counted level and the cut, "3 -2" (Lv 5 at Obedience 3). A thrall holds no Obedience (D-1244), so its price counts every skill as it is.
  - Star worth = 10 + 22.5 x (star - 1) gold: 1★ 10, 5★ 100, linear (the designer: "id put 10 for a one star, and 100 for a five star captive. probably just linear").
  - Judged by its skill levels, never a unit level (§11).
  - A higher star sells for more through its skills: it trains further at full speed (§10).
- **The Captive Market buys a captive at 1/2 its price** (§13), so the main profit is requests.
- **A recruit's worth** is the captive's star line, a token (§36d).
- **Tickets are cheap and rare** (§9): a ticket's star is its rarity on the one ladder (a 1★ captive ticket Common, a 4★ Epic, D-1089). The star-to-rarity mapping comes with the rarity formula (plan step 3).
- **Skill XP items** hold 1 XP a gold of their value (§4); the Tome goes (D-1097). An item's value comes from its level (D-1097 point 8).

## 2. Levels

- **Every merc and captive starts at Lv 1, every skill at Lv 1** (D-1087 point 4; D-1096 §48, the designer: "to make training rooms valuable"). A fresh captive never arrives with a skill above Lv 1.
- **A unit's level is its highest skill level** (§33, the designer: "unit level is basically max of its skills. it levels up when a skill it has reaches a level no other skill has"). Its XP bar shows that top skill's XP. Obedience is a cap, not counted (Claude's).
- **Morale caps it** (Terror for a thrall): a skill can't pass the level Morale supports, so neither can the level (§33).
- **Obedience** (D-1096 §21; [D-1244](../decisions/D-1244-thralls-lose-obedience-a-captive-s-conversion-is-its-own-training-pit-lesson.md)): a captive-only skill, starting at Lv 1, trained at the Pit on Intimidation. It caps no skill (the designer: "instead of obedience capping skills, just make every captive request require a certain level of obedience"): every captive request asks it at the request's level (section 4). A captive made a thrall or won over into a merc drops it; a thrall has none (the designer: "when captive is turned into a thrall, obedience stop mattering, terror and control now is the way for them to level").
- **Character XP goes** (§33): the level XP table, work XP, quest XP, the Pit's Trainee XP. The Tome goes (D-1097).
- **The Level lesson goes** (§32 (1), §33; D-1093 superseded). Training a skill above the rest is how a unit levels fast.
- **Organic skill XP depends on the level** (§30): a week of a Job fills the bar of the skill's own level / the key table's weeks at that level (D-1158: was the merc's level), x1 with the skill's level cap one level up and faster further under it (balance.md R120). A working merc whose cap is one level up reaches each level when the table says; the weeks at each level stay their own tunable.
- **A quest's XP goes to the skills it used** (§36c): a fighter's battle skill, a check's skill. Today's per-difficulty amounts, read as a share of the bar.
- **HP stays from the level** (§35), so a high-level Cook has a high-level merc's HP.
- **Captives get a level too** (their top skill). Their price stays by their skills.

## 3. Training

One formula for mercs, captives and thralls (§32 (1)). Both buildings work the same (D-1096 §40):

- **A lesson is one Trainer and one trainee to start.** An upgrade opens a **second Trainer place on the same trainee** (Claude's: with tier 3, where w(L) doubles). The two Trainers teach the same skill or different ones and their results add: an Intimidation Trainer and a Nature Trainer raise Obedience and Nature together.
- **Each Trainer works at the skill it teaches, at 10 XP a WP of its output** (§32), and its XP stops at **its own level in that skill** (§32 (2); D-1096 §22). The trainee's caps hold as well: Morale or Terror, and its star (full speed to 4 levels a star plus 1, slowed past). Obedience caps nothing (D-1244).
- **A captive's Obedience is trained at the Training Pit by a merc Trainer on Intimidation,** held to its Intimidation (D-1096 §22), and retrained later like any skill (D-1096 §24). A thrall has none (D-1244).
- **Training goes like a quest** (D-1103 point 1472, the designer: "mercs/captives/thralls going on training ground / training pit should follow how they go on quests, ie greyed out in their original workplaces"): nobody sits in a Trainer place. A lesson names its Trainer, and the Trainer and the trainee keep their own Job seats; while the lesson runs, both seats idle for the week and show greyed with a 🎯, as a squad merc's do. The building's work is its teaching Trainers' work. A finished lesson just ends, and both are back at work. A unit is in one lesson at most, as the trainee or a Trainer.
- **Any free merc or thrall teaches** (D-1103 points 1054, 1095; the Pit's D-1244): it teaches the trainee's held skills it is better at. A thrall Trainer teaches every skill but Obedience, and converts nobody: making a thrall and winning over stay a merc Trainer's (Claude's reading of point 1095).
- **Captives and thralls never train Intimidation at the Pit;** no captive or thrall request or Job asks for it (D-1096 §22; D-1244, the designer: "aptive intimidation cannot be trained, same as thralls"). A skill XP item still raises it ("skil xp items*").

| | Training Ground | Training Pit |
|---|---|---|
| Trainee | a merc | a captive or a thrall (§32 (8 to 10)) |
| Trainers | one **Trainer** place, a second at an upgrade (any free merc, teaching from its own seat) | the same (a merc or a thrall) |
| Typical lesson | any skill | a captive: Obedience (Intimidation) and the asked skill; a thrall: its held skills; a captive's conversion |
| Toggles | Manuals (parchment), Armed Drills (practice weapons), Steel Drills: kept | Ring Ropes (rope), Cage Fights (cages), Beast Bouts (beasts): kept |

- Trained skills carry when a captive is made a thrall or won over into a merc (§32 (8)); Obedience goes with either (D-1244).
- **A captive's conversion is a Pit lesson of its own** (D-1244; D-1188 had it as a tick on the Obedience lesson): **make a thrall** (a Trainer holding Intimidation at any level works it; 1 week) or **win over as a merc** (1 + 6.25 × (1 − the Trainer's Leadership work ÷ the captive's Resistance) weeks, the old Warden formula; D-1103 point 1060). While it runs it is the captive's one Pit lesson. No upgrade opens it. Detail: [mercs.md](mercs.md) "Captives and thralls".
- The pillar's size is the Pit's Trainers a week. On the key table it folds into the squad column: up to 3 units on gold-gaining work, on a quest, a lesson or more, each paying about the same per WP (§36a).

## 4. The Broker's Hall (captive requests)

**A copy of the War Room's quest board** (§25, the designer: "this should mimic it exactly"), with three differences: a request stands several weeks, a reroll costs gold, and each request rolls its asked level (D-1264). D-1178 (D-1103 point 699): no relic request; the Hall deals captive requests only. Its requests show in one requests screen with the Contracts Office's (D-1096 §19).

- **Name and staff:** the Broker's Hall (§34), with no Job, as the War Room (§35).
- **Unlock** (Claude's): researched once the Prison (the pens) and the Training Pit stand (D-1178: the Forge path is gone), then built like any building; it deals captive requests while the pens stand.
- **The board:** two captive requests at the start (§25). It grows by the War Room's ladder: Medium Requests (tier 1), a request more (tier 2), Hard Requests (tier 3), Nightmare Requests (tier 4). The exact mix at each stage is Claude's when built.
- **The asked level** (D-1263, D-1264; the slider went): each request rolls its L, evenly from half the Prestige tier's top level to the top (Lv 6 / 11 / 16 / 21), and now and then (`P.broker.lowShare`, 15%) below half, from Lv 2. The designer: "the asked levels should be random, mostly from half to max. below half is possible but rare". The request asks and pays at that key-table row (D-1096 §53).
- **The pay is the work, paid as a quest** (D-1264; the designer: "pls rmb that we price them according to the "work" done to train the captives"): the ask's XP (1 gold an XP, a Trainer's work at the row's Merc WP) x the quest multiplier of its difficulty x (1 - the quest's risk at L's tier: 5 / 20 / 30 / 30%) x the Hall's Effectiveness over its tier steps. Harder pays more: more work and a higher multiplier. A Trainer-week earns about a quester's week at the same difficulty after its losses (0.6 to 1.2 of it).
- **Difficulties stack** (§28): each keeps the one below and adds one thing.
  - Easy: one skill at L.
  - Medium: + a second skill at about 2/3 L (Claude's).
  - Hard: + one trait, drawn from a captive in the pens.
  - Nightmare: + a third skill (L, L, 2/3 L), its trait drawn freely.
  - One trait at most per request (§28). Never Intimidation (D-1096 §22).
  - **Every request asks Obedience at its level L** (D-1244, the designer: "just make every captive request require a certain level of obedience"). A captive below it does not fill the request: it is listed as near, with what it lacks ("Obedience 1 → 3"), and both UIs show the ⛓ Obedience ask first. A faction's captive sale (D-1137) asks it at its level too (Claude's: dealt at a level the picked captive's Obedience reaches, as its skill). The Captive Market asks none.
  - Easy and medium ask skills a captive in the pens holds (Nature and Athletics always count); hard and nightmare any of the 18 others.
- **Multipliers** (§31, replaced by D-1264): the quest's (easy 2.15, medium 2.45, hard 2.75, nightmare 3.05) x (1 - the risk at the asked level's tier: 5 / 20 / 30 / 30%).
- **The budget** (§25; D-1096 §30; D-1264): the ask's training WP x the quest multiplier of its difficulty x (1 - the risk at L's tier) x the Hall's Effectiveness over its tier steps. The ask's training WP counts its Obedience lesson to L and its skill lessons (XP / r each), so a two-lesson ask is about twice one lesson's work (the old x 2 for the Overseer and the Tutor now comes from the work). The asked part of the captive is paid at the budget and the rest at its full price, so the bonus over the full price is (multiplier - 1) x the ask's value (§19, §25).
- **It pays half in gold and gives the other half to the loot engine** (§27; D-1097 point 14, the designer: "for quests and all requests, should just make half of it to be gold, then the other half is given to the LOOT engine").
- **How long a request stands** (§32 (6)): its training weeks at its row x 1.75, rounded up (Claude's reading of the designer's "4.5 weeks, maybe give 8").
- **Reroll:** a flat gold amount at every tier; a new request comes next week (§36b; 10 gold, Claude's placeholder).
- **Effectiveness:** the usual sources (tier steps, the Fittings, its toggles, a relic, gold levels); it raises every request's budget (§25).
- **Toggles** (§35): Washed and Oiled (oil, T2), Buyers' Spirits (spirits, T3), Perfumed Lots (fragrance, T4). Names Claude's.
- **Reward targeting at tier 2,** as the War Room's (§25). It needs the loot tables.

Worked pay, easy, gold of loot, the Hall at no Effectiveness (two lessons x XP(L) x 1.75): 126 / 840 / 2,170 / 5,096 at Lv 6 / 11 / 16 / 21, for 2.5 / 3 / 3.5 / 4 weeks of two Trainers' work (one Trainer below Lv 11). The other difficulties are derived on paper with the build.

## 5. The Inn and the Captive Market (D-1095)

- No gold cost and no spending slider (D-1091 goes whole).
- Each gives a ticket each staffed week: the Inn a recruit, the Captive Market a captive. The Captive Market's buy-it-in-the-Market step goes.
- Their Effectiveness raises only the rarity (the star) the ticket rolls (the designer: "the bulding effectiveness simply increase the RARITY of tickets").

## 6. What goes

- The Level lesson (D-1087 point 4, D-1093).
- Character XP: `P.roster.xpToNext`, `workXp`, `questXp`, `traineeXp`; the Pit's Trainee Job.
- The Training Pit's two seats on one output (`P.captives.pitSeats`), the Training Ground's student places, and D-1094's Overseer and Tutor pair (D-1096 §22).
- A captive's skills dealt above Lv 1 from its Unknown's level (D-1096 §48).
- The Contracts Office's Captive buyer and Relic buyer kinds and its Broker Job (§32 (7); D-1096 §8, §38).
- The captive price from the Inn's work (E-0380's `floorOf`, `innWorkFor`) and `P.captives.sell`.
- `pitCap` by the Trainer's unit level (§16, built 2026-11-20): replaced by the caps above.
- D-1091's spending slider (never built).

## 7. The numbers and where they come from

| Number | Source |
|---|---|
| The skill XP table | derived: w(L) x 10 x (WP(L) - WP(1)) |
| A lesson's weeks w(L): 2 weeks an easy request at Lv 1, 3 at Lv 11, 4 at Lv 21, straight between | the designer's (D-1096 §42, §43) |
| Organic and loan skill XP | derived: the level's bar / the key table's weeks at the level (organic: the skill's level, x its headroom, R120) |
| Quest skill XP | derived: today's per-difficulty amounts as a share of the bar |
| A captive's price, a thrall's sale | derived: star line + XP x 1 gold |
| A request's budget and its weeks | derived from the table above, at its row |
| The Broker's Hall's Effectiveness and its toggles' draw | derived: the key table's Effectiveness row, the toggle rule |
| The XP items | derived: 1 gold an XP |
| The multipliers: the quest's, less the risk 5 / 20 / 30 / 30% (D-1263, D-1264) | the designer's |
| The star line 10 to 100 | the designer's |
| The Market's 1/2 | the designer's |
| The second Trainer place | the designer's (D-1096 §40); its tier 3 Claude's |
| The leeway x 1.75, the second skill at 2/3 L, the reroll's 10 gold, Obedience's XP in the price | Claude's, to the designer's examples |

## Built (2026-11-22)

Where: `v5/src/engine/roster/index.ts` (the skill XP table `skillXpTo` / `skillXpNeed`, `organicXp`, the level as the top skill `syncLevel`, Obedience `OBEDIENCE` / `m.obedience`, the caps, the Inn's and the Captive Market's tickets `buildingTicketOdds`), `roster/captives.ts` (the price), `base/training.ts` (the one lesson rule, both buildings), `contracts/broker.ts` (the Broker's Hall), `P.training`, `P.broker`, `P.roster.mercWp` / `levelWeeks`, `P.captives.marketCut`; both UIs (the requests screen `contracts`, the Pens with the Pit's bench, the Training Ground) and the auto-player (`cli/policy.ts`: `lessonAct`, `pitAct`, `brokerAct`).

Claude's readings in the build (the spec was silent; each the simplest):
- **Obedience** is stored apart from the skills (`m.obedience`), so no quest check, Job or relic reads it; its star is the unit's star when made (it trains as far as its best skill), Lv 1. It is held only by its Trainer's Intimidation (not by itself, Terror or Morale).
- **The level** follows the top skill at every gain (`syncLevel`), also when an item adds or annuls a skill; a rise is a `levelUp` event (the GUI's popup), never a click.
- **Quest skill XP** splits evenly over the skills a merc used (its fights' class, its checks); one that used none puts it on its attack's skill. A Trainer's week gives organic XP to the skill it worked.
- **One trainee a building**: a lesson for a new trainee replaces the building's lessons; one lesson a Trainer. With both places taken, a new Trainer for the same trainee takes the first one's place, and the lesson says so. The Trainer Job rows stay as the places' count and the work's rules (a nominal skill: the Ground's Leadership, the Pit's Intimidation); with a lesson the Trainer works at the taught skill (point 1472).
- **Where lessons start** (point 1472, the designer: "i just want to train a captive in a certain skill very hard, and lags even." / "rmb this is a GAME"): the 🎯 Train button on a captive's, a merc's or a thrall's card, and the building's trainee rail, open the unit's Train rows. Each skill is one row: its level → a target, the best Trainer (the fewest weeks; tap for the others), the weeks, and one Train button. A skill nobody can teach shows locked, with the reason. Picking is the screen's own state; only Train, Stop and a target change are game steps (the `lesson` command is checked by its handler, outside the listed choices). The text UI lists each skill's three best Trainers at their top targets.
- **The Hall's unlock**: researched under the Training Pit (a research node needs its parents researched; D-1178: the "or the Forge" path went with the relic request). It deals captive requests only while the pens stand and it is lit.
- **The board's mix** (the War Room's ladder one place smaller): two easy at the start; Medium Requests: easy, medium; tier 2: three places (easy, medium, medium); Hard Requests: easy, medium, hard; Nightmare Requests: easy, hard, nightmare. A standing request keeps its place; a place with none of its difficulty gets a new one at the week's start.
- **The asked level's range** runs from Lv 2 (`P.broker.minLevel`, Claude's: Lv 1 asks nothing) to the Prestige tier's top; a request keeps the level it was dealt at. The auto-player rerolls a request asked above its best merc's level.
- **Which skills**: easy and medium a pens captive's skills plus Nature and Athletics; hard and nightmare any skill but Intimidation (combat skills included). Hard's trait from a pens captive (not its background or style; with none, free); nightmare's free trait a race or a gender. 2/3 L rounds, at least Lv 1.
- **The ask's training XP** = Obedience to L + each asked skill from Lv 1; its weeks = the lessons' w(l) (those above Lv 1), back to back below Lv 11, two side by side from Lv 11.
- **The pay**: the budget is stamped when dealt, half gold, half a loot pull at the difficulty's rarity cap and increased rarity (as a quest card's), leaning the ticked rows (reward targeting at tier 2); the rest of the captive (its price − the ask's XP) is paid in gold at the sale.
- **A reroll** needs the gold; its place gets a new request of the same difficulty next week.
- **The Market's half** applies to a captive in the pens; a thrall, an Unknown and a Stranger never sell (D-1103 points 1234, 1684).
- **The Inn's and the Captive Market's ticket**: the rarity drawn with no difficulty cap at the building's Effectiveness as the increased rarity (`buildingEff`, the Prestige dimming in), read on the loot table's recruit or captive row (a tier below its first cell gives 1★, above its top 5★); the ticket carries a Guaranteed lean at that star (as a loot ticket) and the notices' leans; D-1103 point 1325: the Wanted notice turns that Guaranteed skill into the Wanted skill at the same star, at the notice's strength (a 1★ ticket: the Wanted skill from its lowest star). An event's free recruit is an Inn ticket.

From the paper (E-0382 step 4, balance-numbers.md "loot"): `P.base.brokerW` = easy's (mult - 1) x the Pit's Trainers' base WP at each tier's middle level (one Trainer, two from tier 3: the office's rule, the building's own pay at 0 Effectiveness): 1.5 / 3.8 / 11.3 / 15; `P.roster.mercWp` and `P.roster.levelWeeks` written from the key table; `P.broker.reroll` 10 gold, the formality price (D-1066's tile base, a Lv 1 merc's week). The Hall's Effectiveness is the key table's row, as every building's.
- **The Inn's and the Captive Market's ticket IR** (D-1099 points 13 to 15, built 2026-11-22, `roster ticketIr`): `P.roster.ticketIrPerWp` x the staff's work before Effectiveness x the Effectiveness bonus, k = 0.26 (the designer's +300% at Lv 21, loot.md "Other sources"); was the Effectiveness one for one. The event's free Unknown reads the same.
- **The route** (D-1173, amended by D-1264): the route factor `P.broker.scale` went; a request pays its work as a quest (above). The paper's walk (the Captive Market's captives trained to their star cap, the Pit's Trainers best first) now earns about 0 / 18 / 17% of the squad's weekly quest surplus at T2 / T3 / T4: one or two Trainers against a squad of three (D-1094 §36a: captives are part of the three units' gold-gaining work).
- **The pillar on the key table** (E-0382 step 4): an easy captive request's surplus a Trainer-week against a quester-week's: 2.6 / 13 / 50 / 180 against 7.6 / 18 / 52 / 120 WP at Lv 6 / 11 / 16 / 21. Close in mid-game. Under early: one Trainer and short asks. Over late: both Effectivenesses count by design (D-1099 point 18, the designer: the Pit folds its Effectiveness into the training WP and the Hall's then raises the pay, as goods made at a building's Effectiveness feed battle items raised by the Arsenal's).

## 8. Next

- **The loot tables** (plan step 4): next. Requests pay through them, and the Value bands of [relics.md](relics.md) are set with them.
- **The build:** the rules above and [relics.md](relics.md), then the paper re-derived (`balance-table.mjs --check`), tests, the golden, and a fresh audit.
