# Training and progression

> **Built 2026-11-22 (D-1094, D-1096; build agent 2): [captives.md](captives.md) sections 1 to 3 are the rule.** In short:
> - **Levels:** a unit's level is its highest skill level (Obedience not counted); its XP bar is that skill's. Character XP, the level-up click, the Level lesson (D-1093) and the Pit's Trainee Job are gone. Morale (Terror) caps every skill at the level it supports; a captive's Obedience caps nothing (every captive request asks it at its level) and a thrall has none (D-1244).
> - **The skill XP table:** XP to reach Lv L = w(L) × 10 × (WP(L) − WP(1)), WP the key table's Merc WP (`P.roster.mercWp`), w(L) a lesson's weeks (`P.training.lessonWeeks`: 1 + (L − 1)/20 below Lv 11, 3 + (L − 11)/10 from it). 1 skill XP = 1 gold.
> - **Organic skill XP:** a week of a Job gives the skill it works the bar at the skill's own level ÷ the key table's weeks there (`P.roster.levelWeeks`), x1 with its level cap (Morale's or its star's, the lower) one level up and faster further under it, up to x2.5 (D-1158, balance.md R120); a quest its skills used `P.quest.mult[d] / P.quest.mult.easy` weeks of it at each skill's level (by the share of the line passed, split over the skills; the same boost); a loan one week. A lesson keeps its own rate, above a boosted week of work at every level.
> - **Lessons (one rule, both buildings):** the Training Ground (a merc) and the Training Pit (a captive or a thrall) each take ONE trainee; a Trainer place, a second at the tier-3 "Trainer slot" upgrade. Each Trainer has its own lesson (a skill, a target), works at the skill it teaches (a captive's Obedience on Intimidation at the Pit; any merc may take either building's Trainer seat, D-1103 points 1054, 1056), gives 10 skill XP a point of its work and stops at its own level in it; two Trainers' XP adds. Captives and thralls never learn Intimidation at the Pit (a skill XP item still raises it). A captive's conversion (make a thrall, win over) is a Pit lesson of its own (D-1244). Pit lessons are set on the Pens. Choice ids: `tn tp tx tt tov` (Training Ground), `pn pp px pt pov` (the Pit).
>
> The sections below are the older rules, kept as history.

## Real level, EXP and effective HP

Mercs and thralls have real unit level and character EXP; captives (the pen stock) do not (D-0428). Let C be Morale-supported merc level or Terror-supported thrall level. Effective unit level = min(real level, C); HP uses effective level, wages for wage-paying roles use REAL level.

**Corrected by [D-0390](../decisions/D-0390-cap-the-xp-bank-at-one-level-of-overflow-build-a-thin-reques.md):** real level never exceeds what support (Morale for mercs, Terror for thralls) allows when levelling, and the level-up click stays gated. The XP bar holds **at most one level of overflow**: it may fill for the next level and then stops; nothing banks beyond it. The same applies to every skill's level and XP. If support later falls, the earned real level and its XP stay, effective level (HP, usable skill) follows support, wages use real level, and no more XP accrues until support catches up. (D-0389's "cap 5 → real 6" example is void.) Existing saves with more banked XP need an explicit, backed-up migration.

Normal base recovery uses final supported maxHP; support changes do not create repeated free healing or stale HP above max.

## BASE skill progression

BASE skill level is permanent XP-earned level **before modifiers**. Skill training targets, talent caps and skill requirements read BASE level; attributes cannot qualify an undertrained person. Skills have own XP/talent and no overall-unit-level ceiling. Stars steeply soft-cap further learning; support constrains merc/thrall usable base skills, while learned progress is retained if support falls. Captive skills have no Terror ceiling (D-0428).

Character EXP stopping does not block otherwise legal skill learning. Working students can earn character EXP up to their unit ceiling and relevant skill EXP; captives earn skill EXP only (D-0428). Apply normal output modifiers afterward; do not confuse modified working skill with base qualifications.

## Trainer rows and student places (D-0405, D-0385, D-0386)

The Training Ground has **trainer slots**. A staffed trainer slot opens **one student place**; an upgrade makes it two. No student place exists without a staffed trainer, and each student is assigned to one trainer. The student picks a skill they already hold and a target BASE level; progress builds over weeks and shows goal, progress, weeks left and blockers.

**A trainer teaches a skill only up to the trainer's own BASE level in it.** Training therefore spreads a skill but cannot raise the top of it; the top rises by working the skill or hiring a better person. Pace and amount come from the trainer's work points (coaching skill as shipped). The trainer's week is teaching (no quest, loan or other job); the student's home job is saved but idle; no self or cyclic teaching; paused or blocked programs charge nothing. Merc students also earn permitted character XP. Rates are placeholders (balance later).

**Built (D-0414).** The card has one Job, Trainer (Leadership, up to 3 slots), and the "Student place 2" upgrade; the Trainee Job is gone from the Training Ground (the Training Pit keeps its own, thralls only, D-0428). A program is `{student, trainer, skill, target}`, one per student; progress is the student's own skill XP. A taught student gets `P.training.xpPerWp` (30, placeholder) XP a week per WP of the trainer's output, through the star cap (20% / 2% / 0.2% past it), the unit's level and Morale cap and the one-bar overflow; XP never passes the goal (the target held to the trainer's BASE level). A program is paused, with its reason shown on the Training Ground screen, the End week choice and the week report, when: the Training Ground is dark, the trainer is not in a Trainer slot or is away, the student is away, the target is reached, the trainer is no higher than the student, the skill is at its cap, or the student is a Patient resting in the Infirmary (the injury heals first), or the program is past the trainer's student places (the later programs on that trainer pause when the "Student place 2" upgrade goes dark); a paused program charges nothing and the student keeps working at home. A taught student's worker Job idles that week, and every screen says which ("idles Mess Hall" in the picker, the program line and the End week note); a need building left with no other worker is flagged NOT SERVED on End week and in the Send cost note, the same as a squad away. Students are mercs, never in a Trainer slot. Screens: text `show training` (picker: choose a lesson, then trainer, skill and every target from the next level up to the trainer's level (the trainer's level first) as listed choices with XP a week and weeks to the goal), GUI Training Ground screen.

## Captive skill lessons at the Training Pit (D-0428)

- **A captive learns one chosen skill at a time.** At the Training Pit a trainer's work points become skill XP in one skill the captive already holds (the player picks it). Any captive in the pens can be trained; there is no Docile or other preparation step (D-0428).
- **Skill XP only:** a captive never earns character level or XP and has no Terror ceiling; the star soft cap still applies (D-0389 sections 3 to 5, D-0428).
- **Training never changes traits, stars or the rolled skill set;** there are no trait courses and no temperament traits (D-0389 section 4, D-0428).
- **The Pit's trainer keeps its Intimidation skill and its seat count** (D-0299); the Trainee Job keeps its character-XP grant, for thralls only. Claude's reading (D-0428). Lessons elsewhere never require Intimidation (D-0389 section 5).
- **Why train:** a captive's sale price follows its best BASE skill, a Contracts Office Captive buyer asks a BASE skill at a level ([requests.md](requests.md)), and an upgraded thrall keeps its trained skill XP (D-0428).
- **Open (BT-011):** how many captives the Pit trains at once, and its work-point rate.

## Role flow and status

Captives (D-0428): keep into a free pen, train at the Pit, sell, fill a Captive buyer (leaves for good), or put it in its conversion lesson at the Pit to make it a thrall (1 week) or win it over into a merc over the weeks (D-1244, D-1188; [mercs.md](mercs.md)). The new unit keeps its identity, stars, BASE skills, traits and trained skill XP, starts at Lv 1 with 0 XP, and a thrall's usable skills follow Terror support (D-0389 section 2). Captives never work, quest, go on loan or compete. Thralls work Jobs, take the Pit's Trainee Job and can go back to the pens for free (D-0857); thrall loans and competitions stay cut (D-0405, D-0428). A captive already in a cell becomes a thrall on load and keeps everything (D-0428).

Shared engine forecast/report exposes BASE goals, support/EXP stops, real/effective HP, trainer capacity and costs. AI writes purpose/result flavor in existing batches, never mechanics. No implementation/model/test changes in this handover.
