# Captives: the third pillar (the rework)

> **Designed with the designer on 2026-11-20 (D-1094, D-1095); not built.** This page is the spec the build follows. The rulings, verbatim, are in [D-1094](../decisions/D-1094-captive-and-relic-values-skill-xp-has-a-wp-value-a-captive-s.md) (points 1 to 36) and [D-1095](../decisions/D-1095-the-inn-and-the-captive-market-cost-no-gold-each-gives-a-tic.md). Where today's rules differ ([mercs.md](mercs.md) "Captives and thralls", [training.md](training.md), [requests.md](requests.md) "Captive buyer"), this page wins once it is built. It is step 1 of [loot-and-values-plan.md](loot-and-values-plan.md); the loot tables come after it (the designer: "loot table is AFTER we finish captives completely"). Concept pages: [requests](https://claude.ai/artifact/94n5MndonVCKdoHvj5gVuj), [difficulties](https://claude.ai/artifact/LqCkHzB5wzvA6q7zmGk7NQ), [buildings](https://claude.ai/artifact/2Gct2VYCJ6nA3t2negopfJ). Each rule cites its D-1094 point (§n); "Claude's" marks a reading or a number the designer has not changed.

## The idea

The economy gets a third way to earn beside quests and the Contracts Office: catch captives, train their skills, and fill buyers' requests at the Broker's Hall (section 4). A player can quest, train captives, or both; either one is enough (§36a). Captives are cheap but rare; training is what makes them valuable (§9, §10).

## 1. Values

- **Skill XP has a WP value** (§1). The skill XP table is derived so that a lesson takes a skill from Lv 1 to level L in about 4 weeks of a Trainer at row L (§30, the designer: "we want about 4 weeks on easy"):
  - XP to reach skill level L = 4 x r x (WP(L) - WP(1)).
  - WP(L) is the key table's Merc WP at row L (base x (1 + the row's Effectiveness)).
  - r = 10 skill XP per WP, the training rate. It is a unit choice: with 10 gold a WP, **1 skill XP = 1 gold**.
  - Some values: Lv 4 65 XP, Lv 6 114, Lv 11 320, Lv 16 708, Lv 21 1,456.
- **A captive's price** = its star's worth + the XP its skills hold, at 1 gold an XP (§11, §32 (4)).
  - Star worth = 10 + 22.5 x (star - 1) gold: 1★ 10, 5★ 100, linear (the designer: "id put 10 for a one star, and 100 for a five star captive. probably just linear").
  - Judged by its skill levels, never a unit level (§11).
  - A higher star sells for more through its skills: it trains further at full speed (§10).
- **The Captive Market buys a captive at 1/2 its price** (§13), so the main profit is requests.
- **A recruit's worth** is the captive's star line, a token (§36d).
- **Tickets are cheap and rare** (§9): a ticket's star is its rarity on the one ladder (a 1★ captive ticket Common, a 4★ Epic, D-1089). The star-to-rarity mapping comes with the rarity formula (plan step 3).
- **XP items** (tomes, Skill XP items) are priced at 1 gold an XP (§4).

## 2. Levels

- **A unit's level is its highest skill level** (§33, the designer: "unit level is basically max of its skills. it levels up when a skill it has reaches a level no other skill has"). Its XP bar shows that top skill's XP.
- **Morale caps it** (Terror for a thrall): a skill can't pass the level Morale supports, so neither can the level (§33).
- **Character XP goes** (§33): the level XP table, work XP, quest XP, the Pit's Trainee XP. A tome gives skill XP.
- **The Level lesson goes** (§32 (1), §33; D-1093 superseded). Training a skill above the rest is how a unit levels fast.
- **Organic skill XP depends on the level** (§30): a week of a Job fills the bar of the merc's level / the key table's weeks at that level. A working merc reaches each level when it does today; the weeks at each level stay their own tunable.
- **A quest's XP goes to the skills it used** (§36c): a fighter's battle skill, a check's skill. Today's per-difficulty amounts, read as a share of the bar.
- **HP stays from the level** (§35), so a high-level Cook has a high-level merc's HP.
- **Captives get a level too** (their top skill). Their price stays by their skills.

## 3. Training

One formula for mercs, captives and thralls (§32 (1)). Every lesson is one teacher to one student (§32 (5)), and each training building holds **one lesson** at a time, at any tier (§36a).

| | Training Ground | Training Pit |
|---|---|---|
| Student | a merc | a captive or a thrall (§32 (8 to 10)) |
| Jobs | **Trainer**, its output read at the skill it teaches (§32, the designer: "just use whatever skill needs to be trained") | **Overseer** on Intimidation (the guard) and **Tutor** on the taught skill (§32 (10); names Claude's, §35) |
| Cap | the Trainer's level in that skill (§32 (2)) | the lower of the Overseer's Intimidation and the Tutor's skill (§32 (10)) |
| Speed | 10 XP a WP of the Trainer's output | 10 XP a WP of the lower of the two outputs (Claude's) |
| Toggles | Manuals (parchment), Armed Drills (practice weapons), Steel Drills: kept | Ring Ropes (rope), Cage Fights (cages), Beast Bouts (beasts): kept |

- A student's star still slows it past the star cap (4 levels a star plus 1).
- Trained skills carry when a captive is broken into a thrall or won over into a merc (§32 (8)).
- The pillar's size is at most the Pit's two workers a week. On the key table it folds into the squad column: up to 3 units on gold-gaining work, on a quest, a captive lesson or both, each paying about the same per WP (§36a).

## 4. The Broker's Hall (captive requests)

**A copy of the War Room's quest board** (§25, the designer: "this should mimic it exactly"), with three differences: a request stands several weeks, a reroll costs gold, and the asked level follows the player's slider.

- **Name and staff:** the Broker's Hall (§34), with no Job, as the War Room (§35).
- **Unlock** (Claude's): researched once the Prison (the pens) and the Training Pit stand, then built like any building.
- **The board:** two requests at the start (§25). It grows by the War Room's ladder: Medium Requests (tier 1), a request more (tier 2), Hard Requests (tier 3), Nightmare Requests (tier 4). The exact mix at each stage is Claude's when built.
- **The level slider:** the player sets the asked level L, up to the highest level among the mercs (§26).
- **Difficulties stack** (§28): each keeps the one below and adds one thing.
  - Easy: one skill at L.
  - Medium: + a second skill at about 2/3 L (Claude's).
  - Hard: + one trait, drawn from a captive in the pens.
  - Nightmare: + a third skill (L, L, 2/3 L), its trait drawn freely.
  - One trait at most per request (§28).
  - Easy and medium ask skills a captive in the pens holds (Nature and Athletics always count); hard and nightmare any of the 19.
- **Multipliers** (§31): easy 1.75, medium 2, hard 3, nightmare 4x.
- **The budget** (§25, §32 (10)): the ask's training WP (its XP / r) x 2 (the Overseer and the Tutor) x the multiplier x (1 + the Hall's Effectiveness). The asked part of the captive is paid at the budget and the rest of the captive at its full price, so the bonus over the full price is (multiplier - 1) x the ask's value (§19, §25), whatever else the captive holds.
- **It pays in loot** (§27, the designer: "everything pay in loot"), through the loot system (D-1092).
- **How long a request stands** (§32 (6)): its training weeks at its row x 1.75, rounded up (Claude's reading of the designer's "4.5 weeks, maybe give 8").
- **Reroll:** a flat gold amount at every tier; a new request comes next week (§36b; 10 gold, Claude's placeholder).
- **Effectiveness:** the usual sources (tier steps, the Fittings, its toggles, a relic, gold levels); it raises every request's budget (§25).
- **Toggles** (§35): Washed and Oiled (oil, T2), Buyers' Spirits (spirits, T3), Perfumed Lots (fragrance, T4). Names Claude's.
- **Reward targeting at tier 2,** as the War Room's (§25). It needs the loot tables.

Worked pay at r = 10, gold of loot, the Hall at no Effectiveness, before x 2 for the pair (§30, §31): easy 200 / 560 / 1,239 / 2,548 at Lv 6 / 11 / 16 / 21; hard 537 / 1,407 / 3,084 / 5,976; nightmare 1,173 / 3,155 / 6,944 / 13,792. An easy request takes about 3 to 4 weeks, medium about 5, nightmare about 9.

## 5. The Inn and the Captive Market (D-1095)

- No gold cost and no spending slider (D-1091 goes whole).
- Each gives a ticket each staffed week: the Inn a recruit, the Captive Market a captive. The Captive Market's buy-it-in-the-Market step goes.
- Their Effectiveness raises only the rarity (the star) the ticket rolls (the designer: "the bulding effectiveness simply increase the RARITY of tickets").

## 6. What goes

- The Level lesson (D-1087 point 4, D-1093).
- Character XP: `P.roster.xpToNext`, `workXp`, `questXp`, `traineeXp`; the Pit's Trainee Job.
- The Training Pit's two seats on one output (`P.captives.pitSeats`) and the Training Ground's student places.
- The Contracts Office's Captive buyer kind (§32 (7)).
- The captive price from the Inn's work (E-0380's `floorOf`, `innWorkFor`) and `P.captives.sell`.
- `pitCap` by the Trainer's unit level (§16, built 2026-11-20): replaced by the cap above.
- D-1091's spending slider (never built).

## 7. The numbers and where they come from

| Number | Source |
|---|---|
| The skill XP table | derived: 4 x 10 x (WP(L) - WP(1)) |
| Organic and loan skill XP | derived: the level's bar / the key table's weeks at the level |
| Quest skill XP | derived: today's per-difficulty amounts as a share of the bar |
| A captive's price, a thrall's sale | derived: star line + XP x 1 gold |
| A request's budget and its weeks | derived from the table above |
| The Broker's Hall's Effectiveness and its toggles' draw | derived: the key table's Effectiveness row, the toggle rule |
| The XP items | derived: 1 gold an XP |
| The multipliers 1.75 / 2 / 3 / 4 | the designer's |
| The star line 10 to 100 | the designer's |
| The Market's 1/2 | the designer's |
| The 4 weeks of an easy request | the designer's |
| One lesson a training building | the designer's |
| The leeway x 1.75, the second skill at 2/3 L, the reroll's 10 gold | Claude's, to the designer's examples |

## 8. Next

- **Relics** (§14): after captives. Open: whether relics get levels.
- **The loot tables** (plan step 4): after captives. Requests pay through them.
- **The build:** the rules above, then the paper re-derived (`balance-table.mjs --check`), tests, the golden, and a fresh audit.
