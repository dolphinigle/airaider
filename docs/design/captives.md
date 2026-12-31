# Captives: the third pillar (the rework)

> **v6 (D-1103 points 4088 to 4099): a captive becomes a merc or a thrall in ONE week, to a merc in the Training Hall by Leadership, to a thrall in the Exercise Yard by Intimidation, and then needs time to recover.** No Resistance, no weeks of winning over. The rule: [v6-modules/Captives.md](v6-modules/Captives.md) part 10. What this page says of conversions is v5's.

> **Designed with the designer on 2026-11-20 (D-1094, D-1095, D-1096); built 2026-11-22 (build agent 2, E-0382 step 2; the readings the build made are in "Built" below).** This page is the spec the build follows. The rulings, verbatim, are in [D-1094](../decisions/D-1094-captive-and-relic-values-skill-xp-has-a-wp-value-a-captive-s.md) (points 1 to 36, cited §n), [D-1095](../decisions/D-1095-the-inn-and-the-captive-market-cost-no-gold-each-gives-a-tic.md) and [D-1096](../decisions/D-1096-relics-a-material-has-an-intrinsic-value-shown-as-a-value-quality.md) (cited D-1096 §n; it replaced the Overseer and Tutor with Obedience and reshaped the XP table). Where today's rules differ ([mercs.md](mercs.md) "Captives and thralls", [training.md](training.md), [requests.md](requests.md) "Captive buyer"), this page wins once it is built. It is step 1 of [loot-and-values-plan.md](loot-and-values-plan.md); its relic half is [relics.md](relics.md); the loot tables come after (the designer: "loot table is AFTER we finish captives completely"). Concept pages: [requests](https://claude.ai/artifact/94n5MndonVCKdoHvj5gVuj), [difficulties](https://claude.ai/artifact/LqCkHzB5wzvA6q7zmGk7NQ), [buildings](https://claude.ai/artifact/2Gct2VYCJ6nA3t2negopfJ) (its Overseer and Tutor are superseded). "Claude's" marks a reading or a number the designer has not changed.

## The Broker's Hall rework (FT-109; designed and built 2026-12-17)

The designer's, D-1103 points 1661 to 1684; "Claude's" marks a number or reading not changed by the designer. It replaced section 4, the captive half of section 3, and section 1's price (the old rules: `git show 71f1a7511:docs/design/captives.md`). Mock of the concept (its look is not final): https://claude.ai/artifact/EiX4EA3fQ8RgRNqa6jpqua.

**In one line:** the Captive Market brings captives in, the Broker's Hall's work makes them obedient, and a trained captive sells for gold.

1. **Price by star only** (the captive's best skill star; skill levels no longer count): 1★ to 5★ by half stars 5 / 15 / 50 / 120 / 300 / 750 / 2,000 / 5,000 / 15,000 gold (the designer's, D-1103 point 1830; was 5 / 10 / 20 / 50 / 100 / 400 / 1,000 / 4,000 / 10,000 before the Hall's toggles).
2. **Training.** A captive worth X gold needs X / 10 WP of the Broker's Hall's work, its one Obedience bar. The price is worth nothing until the work is done, so loot and events give captives at their small token value, as now; a captive in the pens is no wealth. A skill star raised by an item raises the price and the work; the work done stays (Claude's).
3. **The Broker's Hall** opens at T2 and needs only the Prison (not the Training Pit), so a company without thralls uses its Intimidation here. One Job on Intimidation, mercs, up to three places (D-1103 point 1708), their work summed, as the Captive Market's (the name Claude's: Handler). The Hall has its own screen, apart from the Contracts Office's (point 1708), and it is the captives' main menu (point 1715): its Handlers, the training queue with each captive's weeks until fully trained and its mark, the fully trained and those not training, and the side quests. Its Effectiveness raises the work: its tier steps, its gold levels, its Handlers' relics and three toggles, T2 Shackles (chains), T3 Punishment Cages (cages) and T4 Opium Haze (opium) (D-1103 point 1823; it had none, Claude's).
4. **The queue runs itself:** one captive at a time, greedily: the least work left first, so a captive nearly done is never overtaken by a newcomer (D-1103 point 1896; was the cheapest first); work left over goes to the next in the same week. Each captive has a mark: **train only** (every new captive), **train then sell**, or **do not train**; and a captive can be put first.
5. **Selling** (v6: the sale, a side quest's handover too, happens at End week, the captive standing in the Hall until then; FT-114): only a fully trained captive sells, at its whole price, at the Captive Market: click the ones to sell. The half price goes. A trained captive keeps its pen until it leaves. Thralls, Unknowns and Strangers never sell. A faction's one-week captive sale (D-1137) asks a fully trained captive (Claude's).
6. **Side quests** (captive requests; v6: the Contracts Office gives them out, only once the classroom stands, FT-125), under the Contracts Office's rules: one place, a second by an upgrade; 5 weeks; a reroll 10 gold. Each asks a fully trained captive holding **a skill at a least star** ("Nature 2★"), and a **harder** one a trait too. The ask's star and the pay follow the Prestige tier, as the Office's do. Claude's numbers: up to 2★ at T2, 2.5★ at T3, 3★ at T4; about 60% built from a captive in the pens.
7. **Their pay:** the captive's price x **1.1, or x 1.2 for a harder one, + the Contracts Office's surplus S** (`P.contracts.surplusWp` at the Prestige tier: 26 / 59 / 150 / 514 gold at Lv 6 / 11 / 16 / 21).
8. **Train and fulfill:** on a side quest, pick a captive that fits, with the weeks until it is ready shown; it goes to the front of the queue and is handed over when trained. A request's deadline does not wait for it.
9. **The Captive Market's screen shows the open side quests,** so the player can set its Wanted notice to match.
10. **The Training Pit** converts a captive (a thrall or a merc) or trains a thrall's skills; it no longer trains captives. Converting drops the Obedience done.
11. **Events** (D-1103 points 1685, 1686) may move a captive's training on or back, or bring an extra side quest beside the board's places.
12. **Goes:** asked levels, Obedience as a level, Medium / Hard / Nightmare Requests, reward targeting, the captive's skill XP in its price.

**The math (paper, from Lv 6; one merc at the key table's Merc WP in each building; the Captive Market has no toggles, so its merc rolls at the row's work less their share, and the Handler has its three toggles on; the Market's star odds are the best of as many rolls as its WP, point 1499).** The average week's captive takes 4.5 / 2.7 / 1.7 / 1.2 weeks of one Handler at Lv 6 / 11 / 16 / 21 and sells for 172 / 289 / 413 / 636 gold (D-1103 point 1830). A merc-week of the whole team (the Captive Market's merc and the Handlers its captives keep busy), as a share of an ordinary job's, the Handler's toggle goods paid out of the price (the paper's `lo.hall`, balance.md R54; Lv 6 is T1, so its side quest asks 1.5★):

| | Lv 6 | Lv 11 | Lv 16 | Lv 21 |
|---|---|---|---|---|
| No side quests | 0.82 | 0.73 | 0.63 | 0.54 |
| One side quest every 4 weeks | 0.85 | 0.78 | 0.71 | 0.71 |
| One every 2 weeks | 0.88 | 0.83 | 0.79 | 0.87 |
| One every week (harder) | 0.95 | 0.94 | 0.98 | 1.23 |
| A quest, after its losses (multiplier x (1 - risk)) | 2.04 | 1.96 | 1.92 | 2.13 |

Earning less is intended (the designer: "trainer earning less is intentional ... trainingi has NO RISK so the multiplier must be less than quests"). Captives from quests, events and the Prestige ladder come on top, with no Captive Market merc to pay for.

**Built** (2026-12-17): `v5/src/engine/contracts/broker.ts` (the queue `trainQueue`, the week `hallWeek`, the side quests `dealRequest`, the choices and commands), `roster/captives.ts` (`starPrice`, `trainNeed`, `fullyTrained`, the marks), `P.captives.price`, `P.broker`; the Hall's card in `docs/production-chains.html` (the Handler; the Second Request at tier 2) and its research under the Prison; both UIs (the Pens' cards with the Obedience bar, the marks and Train first; the Hall's own screen (point 1708; the captives' main menu, point 1715: its Handlers, the queue with the weeks, this week's work and the marks, the trained and the not training, the side quests; `v5/src/web/screens/Broker.tsx`, `queueThisWeek`, `notTraining`) and the quest board's side quest tickets, whose pick panel has Train and fulfill with the weeks) and the auto-player (`brokerAct`, `pensAct`). Claude's readings in the build:
- **Obedience** is `m.obedience`, the WP done (0 when caught); a thrall sent back to the pens starts at 0. The Hall's week runs after the Pit's conversions (resolveWeek step 3d'), on its work that week (its Handlers' WP at its Effectiveness); the screens' weeks read the work as planned.
- **The queue** skips a captive marked do not train, one in a conversion lesson (converting drops the Obedience) and one on the run. Train first and train and fulfill clear a do-not-train mark. One side quest a captive.
- **Train, then sell** sells once trained only while the Captive Market stands, and never a captive being trained for a side quest.
- **A side quest** is harder a third of the time (`P.broker.harderShare`); a free ask draws a star from 1.5★ to the tier's cap by half stars; one built from a captive in the pens asks one of its skills at its star (capped), a harder one one of its traits (not a background, a style or a Body type), else a free race or gender. S is the table's at the board's level (not raised by the Hall's Effectiveness: that raises the work). The faction's favour is stamped on the ask's least price.
- **A faction's captive sale** (D-1137) deals from the fully trained captives when there are any.
- **An event's Obedience row** moves the bar by its XP / 10 in WP, within the bar.
- **The auto-player** puts one Handler in the Hall while a captive waits, hands a trained captive to the side quest that pays most, trains first one that fits a side quest when it would be ready in time, rerolls one nobody fits, and marks "train, then sell" every captive no side quest wants and no conversion would take.
- **Not built yet:** the paper's purchase counts for the Hall's new upgrade list (balance.md; point 1678 deferred it to this build) and the look (the designer: UI later).

## The idea

The economy gets a third way to earn beside quests and the Contracts Office: catch captives, have the Broker's Hall train them, and sell them or fill its side quests (FT-109, at the top). A player can quest, train captives, or both; either one is enough (§36a). Captives are cheap but rare; training is what makes them valuable (§9, §10).

## 1. Values

- **Skill XP has a WP value** (§1). The skill XP table is derived from the weeks a lesson takes (D-1096 §42, §43):
  - XP to reach skill level L = w(L) x r x (WP(L) - WP(1)).
  - WP(L) is the key table's Merc WP at row L (base x (1 + the row's Effectiveness)). r = 10 skill XP per WP, a unit choice: with 10 gold a WP, **1 skill XP = 1 gold**.
  - w(L), a lesson's weeks: 1 + (L - 1) / 5 below Lv 11 (1 to 3 weeks), then 3 + (L - 11) / 10 from Lv 11 (3 to 4 weeks): one line with no jump at Lv 11 (D-1103 point 2734; it was 1 + (L - 1) / 20, built on a second Trainer opening at Lv 11).
  - Some values: Lv 6 57 XP, Lv 11 240, Lv 16 604, Lv 20 1,279.
  - Merc lessons use the same table (D-1096 §44).
- **A captive's price** is its star's alone since FT-109 (above, item 1); it sells only fully trained, at its whole price (item 5). Before it: its star's worth (10 + 22.5 x (star - 1)) + the XP its skills hold, capped at its Obedience (D-1103 point 1061), sold at the Market's half.
- **A recruit's worth** is the captive's star line, a token (§36d).
- **Tickets are cheap and rare** (§9): a ticket's star is its rarity on the one ladder (a 1★ captive ticket Common, a 4★ Epic, D-1089). The star-to-rarity mapping comes with the rarity formula (plan step 3).
- **Skill XP items** hold 1 XP a gold of their value (§4); the Tome goes (D-1097). An item's value comes from its level (D-1097 point 8).

## 2. Levels

- **Every merc and captive starts at Lv 1, every skill at Lv 1** (D-1087 point 4; D-1096 §48, the designer: "to make training rooms valuable"). A fresh captive never arrives with a skill above Lv 1.
- **A unit's level is its highest skill level** (§33, the designer: "unit level is basically max of its skills. it levels up when a skill it has reaches a level no other skill has"). Its XP bar shows that top skill's XP. Obedience is a cap, not counted (Claude's).
- **Morale caps it** (Terror for a thrall): a skill can't pass the level Morale supports, so neither can the level (§33).
- **Obedience** is the Broker's Hall's work on a captive since FT-109 (above, item 2): one bar of its price / 10 WP, no skill and no level. A captive made a thrall or won over into a merc drops it; a thrall has none ([D-1244](../decisions/D-1244-thralls-lose-obedience-a-captive-s-conversion-is-its-own-training-pit-lesson.md), the designer: "when captive is turned into a thrall, obedience stop mattering, terror and control now is the way for them to level").
- **Character XP goes** (§33): the level XP table, work XP, quest XP, the Pit's Trainee XP. The Tome goes (D-1097).
- **The Level lesson goes** (§32 (1), §33; D-1093 superseded). Training a skill above the rest is how a unit levels fast.
- **Organic skill XP depends on the level** (§30): a week of a Job fills the bar of the skill's own level / the key table's weeks at that level (D-1158: was the merc's level), x1 with the skill's level cap one level up and faster further under it (balance.md R120). A working merc whose cap is one level up reaches each level when the table says; the weeks at each level stay their own tunable.
- **A quest's XP goes to the skills it used** (§36c): a fighter's battle skill, a check's skill. Today's per-difficulty amounts, read as a share of the bar.
- **HP stays from the level** (§35), so a high-level Cook has a high-level merc's HP.
- **Captives get a level too** (their top skill). Their price stays by their skills.

## 3. Training

One formula for mercs and thralls (§32 (1); FT-109, D-1103 point 1661: the Pit no longer trains a captive, it only converts one). Both buildings work the same (D-1096 §40):

- **A lesson is one Trainer and one trainee to start.** An upgrade opens a **second Trainer place on the same trainee** (Claude's: with tier 3, where w(L) doubles). The two Trainers teach the same skill or different ones and their results add: an Intimidation Trainer and a Nature Trainer raise Obedience and Nature together.
- **Each Trainer works at the skill it teaches, at 10 XP a WP of its output** (§32), and its XP stops at **its own level in that skill** (§32 (2); D-1096 §22). The trainee's caps hold as well: Morale or Terror, and its star (full speed to 4 levels a star plus 1, slowed past). Obedience caps nothing (D-1244).
- **Training goes like a quest** (D-1103 point 1472, the designer: "mercs/captives/thralls going on training ground / training pit should follow how they go on quests, ie greyed out in their original workplaces"): nobody sits in a Trainer place. A lesson names its Trainer, and the Trainer and the trainee keep their own Job seats; while the lesson runs, both seats idle for the week and show greyed with a 🎯, as a squad merc's do. The building's work is its teaching Trainers' work. A finished lesson just ends, and both are back at work. A unit is in one lesson at most, as the trainee or a Trainer.
- **Any free merc or thrall teaches** (D-1103 points 1054, 1095; the Pit's D-1244): it teaches the trainee's held skills it is better at. A thrall Trainer teaches every skill but Obedience, and converts nobody: making a thrall and winning over stay a merc Trainer's (Claude's reading of point 1095).
- **Thralls never train Intimidation at the Pit;** no captive or thrall request or Job asks for it (D-1096 §22; D-1244, the designer: "aptive intimidation cannot be trained, same as thralls"). A skill XP item still raises it ("skil xp items*").

| | Training Ground | Training Pit |
|---|---|---|
| Trainee | a merc | a thrall; a captive for its conversion only (FT-109) |
| Trainers | one **Trainer** place, a second at an upgrade (any free merc, teaching from its own seat) | the same (a merc or a thrall) |
| Typical lesson | any skill | a thrall: its held skills; a captive's conversion |
| Toggles | Manuals (parchment), Armed Drills (practice weapons), Steel Drills: kept | Ring Ropes (rope), Cage Fights (cages), Beast Bouts (beasts): kept |

- Trained skills carry when a captive is made a thrall or won over into a merc (§32 (8)); Obedience goes with either (D-1244).
- **A captive's conversion is a Pit lesson of its own** (D-1244; D-1188 had it as a tick on the Obedience lesson): **make a thrall** (a Trainer holding Intimidation at any level works it; 1 week) or **win over as a merc** (1 + 6.25 × (1 − the Trainer's Leadership work ÷ the captive's Resistance) weeks, the old Warden formula; D-1103 point 1060). While it runs it is the captive's one Pit lesson. No upgrade opens it. Detail: [mercs.md](mercs.md) "Captives and thralls".
- The pillar's size is the Pit's Trainers a week. On the key table it folds into the squad column: up to 3 units on gold-gaining work, on a quest, a lesson or more, each paying about the same per WP (§36a).

## 4. The Broker's Hall (captive requests)

Replaced by FT-109 (the rework at the top of this page, built 2026-12-17). The old Hall (a War Room copy with asked levels, Obedience levels, Medium / Hard / Nightmare Requests, a loot budget and reward targeting): `git show 71f1a7511:docs/design/captives.md`.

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
| A captive's price | the designer's ladder by star (FT-109, D-1103 points 1680, 1830) |
| A side quest's pay | the captive's price x 1.1 (x 1.2 harder) + the Contracts Office's S (FT-109, point 1684) |
| The Broker's Hall's Effectiveness | derived: the key table's Effectiveness row, its three toggles at their net (D-1103 point 1823) |
| The XP items | derived: 1 gold an XP |
| The star line 10 to 100 | the designer's |
| The second Trainer place | the designer's (D-1096 §40); its tier 3 Claude's |
| The side quests' asked stars by tier, the harder share, the share built from the pens | Claude's (FT-109) |

## Built (2026-11-22)

Where (the Broker's Hall and the captive price as built then: `git show 71f1a7511:docs/design/captives.md`; today's: the rework's Built above): `v5/src/engine/roster/index.ts` (the skill XP table `skillXpTo` / `skillXpNeed`, `organicXp`, the level as the top skill `syncLevel`, Obedience `OBEDIENCE` / `m.obedience`, the caps, the Inn's and the Captive Market's tickets `buildingTicketOdds`), `roster/captives.ts` (the price), `base/training.ts` (the one lesson rule, both buildings), `contracts/broker.ts` (the Broker's Hall), `P.training`, `P.broker`, `P.roster.mercWp` / `levelWeeks`, `P.captives.marketCut`; both UIs (the Contracts Office's screen `contracts`, the Broker's Hall's `broker`, the Pens, the Training Pit's `pit`, the Training Ground; point 1708) and the auto-player (`cli/policy.ts`: `lessonAct`, `brokerAct`).

Claude's readings in the build (the spec was silent; each the simplest):
- **The level** follows the top skill at every gain (`syncLevel`), also when an item adds or annuls a skill; a rise is a `levelUp` event (the GUI's popup), never a click.
- **Quest skill XP** splits evenly over the skills a merc used (its fights' class, its checks); one that used none puts it on its attack's skill. A Trainer's week gives organic XP to the skill it worked.
- **One trainee a building**: a lesson for a new trainee replaces the building's lessons; one lesson a Trainer. With both places taken, a new Trainer for the same trainee takes the first one's place, and the lesson says so. The Trainer Job rows stay as the places' count and the work's rules (a nominal skill: the Ground's Leadership, the Pit's Intimidation); with a lesson the Trainer works at the taught skill (point 1472).
- **Where lessons start** (point 1472, the designer: "i just want to train a captive in a certain skill very hard, and lags even." / "rmb this is a GAME"): the 🎯 Train button on a captive's, a merc's or a thrall's card, and the building's trainee rail, open the unit's Train rows. Each skill is one row: its level → a target, the best Trainer (the fewest weeks; tap for the others), the weeks, and one Train button. A skill nobody can teach shows locked, with the reason. Picking is the screen's own state; only Train, Stop and a target change are game steps (the `lesson` command is checked by its handler, outside the listed choices). The text UI lists each skill's three best Trainers at their top targets.
- **A sale** (FT-109): a fully trained captive in the pens sells whole; a thrall, an Unknown and a Stranger never sell (D-1103 points 1234, 1684).
- **The Inn's and the Captive Market's ticket**: the rarity drawn with no difficulty cap at the building's Effectiveness as the increased rarity (`buildingEff`, the Prestige dimming in), read on the loot table's recruit or captive row (a tier below its first cell gives 1★, above its top 5★); the ticket carries a Guaranteed lean at that star (as a loot ticket) and the notices' leans; D-1103 point 1325: the Wanted notice turns that Guaranteed skill into the Wanted skill at the same star, at the notice's strength (a 1★ ticket: the Wanted skill from its lowest star). An event's free recruit is an Inn ticket.

From the paper (E-0382 step 4, balance-numbers.md "loot"): `P.base.brokerW` = easy's (mult - 1) x the Pit's Trainers' base WP at each tier's middle level (one Trainer, two from tier 3: the office's rule, the building's own pay at 0 Effectiveness): 1.5 / 3.8 / 11.3 / 15; `P.roster.mercWp` and `P.roster.levelWeeks` written from the key table; `P.broker.reroll` 10 gold, the formality price (D-1066's tile base, a Lv 1 merc's week). The Hall's Effectiveness is the key table's row, as every building's.
- **The Inn's and the Captive Market's ticket IR** (D-1099 points 13 to 15, built 2026-11-22, `roster ticketIr`): `P.roster.ticketIrPerWp` x the staff's work before Effectiveness x the Effectiveness bonus, k = 0.26 (the designer's +300% at Lv 21, loot.md "Other sources"); was the Effectiveness one for one. The event's free Unknown reads the same.

## 8. Next

- **The loot tables** (plan step 4): next. Requests pay through them, and the Value bands of [relics.md](relics.md) are set with them.
- **The build:** the rules above and [relics.md](relics.md), then the paper re-derived (`balance-table.mjs --check`), tests, the golden, and a fresh audit.
