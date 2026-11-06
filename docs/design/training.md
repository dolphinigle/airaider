# Training and progression

**Amended by [D-0390](../decisions/D-0390-cap-the-xp-bank-at-one-level-of-overflow-build-a-thin-reques.md) (XP cap, build order); gold paths proposed in D-0391. Consolidated decision: [D-0389](../decisions/D-0389-consolidate-prisoner-thrall-training-progression-acquisition.md).** Read it before implementing; older rolled-Docile/unit-level-removal drafts are superseded. **Trainer rows and student places are built (D-0414, overnight run Job 3); the Docile/prisoner/thrall parts below are shelved and not built.** This page is the short current spec; exact tuning/defaults are separated in the decision.

## Real level, EXP and effective HP

Mercs/Thralls have real unit level and character EXP; Prisoners do not. Let C be Morale-supported merc level or Terror-supported thrall level. Effective unit level = min(real level, C); HP uses effective level, wages for wage-paying roles use REAL level.

**Corrected by [D-0390](../decisions/D-0390-cap-the-xp-bank-at-one-level-of-overflow-build-a-thin-reques.md):** real level never exceeds what support (Morale for mercs, Terror for thralls) allows when levelling, and the level-up click stays gated. The XP bar holds **at most one level of overflow**: it may fill for the next level and then stops; nothing banks beyond it. The same applies to every skill's level and XP. If support later falls, the earned real level and its XP stay, effective level (HP, usable skill) follows support, wages use real level, and no more XP accrues until support catches up. (D-0389's "cap 5 → real 6" example is void.) Existing saves with more banked XP need an explicit, backed-up migration.

Normal base recovery uses final supported maxHP; support changes do not create repeated free healing or stale HP above max.

## BASE skill progression

BASE skill level is permanent XP-earned level **before modifiers**. Skill training targets, talent caps and skill requirements read BASE level; gear/attributes cannot qualify an undertrained person. Skills have own XP/talent and no overall-unit-level ceiling. Stars steeply soft-cap further learning; support constrains merc/thrall usable base skills, while learned progress is retained if support falls. Prisoner skills have no Terror ceiling.

Character EXP stopping does not block otherwise legal skill learning. Working students can earn character EXP up to their unit ceiling and relevant skill EXP; prisoners earn skill EXP only. Apply normal output modifiers afterward; do not confuse modified working skill with base qualifications.

## Trainer rows and student places (D-0405, D-0385, D-0386)

The Training Ground has **trainer slots**. A staffed trainer slot opens **one student place**; an upgrade makes it two. No student place exists without a staffed trainer, and each student is assigned to one trainer. The student picks a skill they already hold and a target BASE level; progress builds over weeks and shows goal, progress, weeks left and blockers.

**A trainer teaches a skill only up to the trainer's own BASE level in it.** Training therefore spreads a skill but cannot raise the top of it; the top rises by working the skill or hiring a better person. Pace and amount come from the trainer's work points (coaching skill as shipped). The trainer's week is teaching (no quest, loan or other job); the student's home job is saved but idle; no self or cyclic teaching; paused or blocked programs charge nothing. Merc students also earn permitted character XP. Rates are placeholders (balance later).

**Built (D-0414).** The card has one Job, Trainer (Leadership, up to 3 slots), and the "Student place 2" upgrade; the Trainee Job is gone from the Training Ground (the captive Training Pit keeps its own). A program is `{student, trainer, skill, target}`, one per student; progress is the student's own skill XP. A taught student gets `P.training.xpPerWp` (30, placeholder) XP a week per WP of the trainer's output, through the star cap (20% / 2% / 0.2% past it), the unit's level and Morale cap and the one-bar overflow; XP never passes the goal (the target held to the trainer's BASE level). A program is paused, with its reason shown on the Training Ground screen, the End week choice and the week report, when: the Training Ground is dark, the trainer is not in a Trainer slot or is away, the student is away, the target is reached, the trainer is no higher than the student, the skill is at its cap, or the student is a Patient resting in the Infirmary (the injury heals first), or the program is past the trainer's student places (the later programs on that trainer pause when the "Student place 2" upgrade goes dark); a paused program charges nothing and the student keeps working at home. A taught student's worker Job idles that week, and every screen says which ("idles Mess Hall" in the picker, the program line and the End week note); a need building left with no other worker is flagged NOT SERVED on End week and in the Send cost note, the same as a squad away. Students are mercs, never in a Trainer slot. Screens: text `show training` (picker: choose a lesson, then trainer, skill and every target from the next level up to the trainer's level (the trainer's level first) as listed choices with XP a week and weeks to the goal), GUI Training Ground screen.

## Docile and prisoners (shelved)

The Prisoner/Thrall split, Docile and prisoner lessons are shelved (D-0404); the text below is D-0389 history, not current build scope.

### Docile preparation and other lessons

**Docile is earned, not rolled.** A non-Docile prisoner can enter Docile preparation; that preparation requires a trainer holding **Intimidation** and accumulates required WP. Completion grants the Docile eligibility state. It does not itself require Docile. Only then may the prisoner receive ordinary skill lessons.

**Other training does not require Intimidation; having it helps.** Missing Intimidation cannot be a hard eligibility/zero-output gate for general lessons. The exact general coaching basis and optional bonus are tuning/implementation details in D-0389. Apply coherent/bounded bonuses, not a talent-penalty bypass.

No Muscular/general trait-crafting system. Docile is the narrow preparation exception; courses do not grant ordinary innate personality/body traits, reroll stars or manufacture a replacement skill set. Do not regenerate Persona/Bio for this state.

## Role flow and status

Prisoners: sell as-is, Docile→skill preparation→permanent sale, or WP induction into cell-limited Thralls. No prisoner loans/competitions/home production. Thralls work/train/take thrall contracts, with reserved cell while absent; no free demotion into cheap holding/buyer eligibility. Existing workers keep earned data; exact induction defaults/prices/caps are in D-0389's remaining-details section.

Shared engine forecast/report exposes BASE goals, support/EXP stops, real/effective HP, trainer capacity and costs. AI writes purpose/result flavor in existing batches, never mechanics. No implementation/model/test changes in this handover.
