# Training and progression

**Authoritative consolidated decision: [D-0389](../decisions/D-0389-consolidate-prisoner-thrall-training-progression-acquisition.md).** Read it before implementing; older rolled-Docile/unit-level-removal drafts are superseded. **Not implemented.** This page is the short current spec; exact tuning/defaults are separated in the decision.

## Real level, EXP and effective HP

Mercs/Thralls have real unit level and character EXP; Prisoners do not. Let C be Morale-supported merc level or Terror-supported thrall level. Effective unit level = min(real level, C); HP uses effective level, wages for wage-paying roles use REAL level.

**At cap5, real level can reach6, then character EXP stops.** No EXP beyond the permitted one-level-above-support ceiling; discard new overflow at that ceiling rather than bank arbitrary future levels. Do not implement a strict real≤5 rule or continued progression to7. If support drops below an already earned real level, retain that level/legitimate EXP, suppress effective HP and stop further character EXP. Raising support can reopen progression. Wages stay at real level. Apply the same ceiling in manual level-up gain/spend checks; legacy excessive EXP migration must be explicit/backed up later.

Normal base recovery uses final supported maxHP; support changes do not create repeated free healing or stale HP above max.

## BASE skill progression

BASE skill level is permanent XP-earned level **before modifiers**. Skill training targets, talent caps and skill requirements read BASE level; gear/attributes cannot qualify an undertrained person. Skills have own XP/talent and no overall-unit-level ceiling. Stars steeply soft-cap further learning; support constrains merc/thrall usable base skills, while learned progress is retained if support falls. Prisoner skills have no Terror ceiling.

Character EXP stopping does not block otherwise legal skill learning. Working students can earn character EXP up to their unit ceiling and relevant skill EXP; prisoners earn skill EXP only. Apply normal output modifiers afterward; do not confuse modified working skill with base qualifications.

## Teacher/student WP

One unified menu, real building/trainer capacity. Each staffed trainer supports1 student, upgraded to2; trainer-slot growth brings associated student places. Teacher WP determines amount taught. No active coach means no usable seats, and no self/cyclic/double work/quest/loan/lesson assignments. Working actors teach, not sale-only prisoners.

Recommended starting rate derives each student's output from teacher WP; exact rates/fees/upgrades are tunable. Lessons progress toward a chosen known skill/BASE target; completed/paused/away/genuinely blocked lessons do not charge for zero work. Teacher talent/support and learner soft caps remain meaningful.

## Docile preparation and other lessons

**Docile is earned, not rolled.** A non-Docile prisoner can enter Docile preparation; that preparation requires a trainer holding **Intimidation** and accumulates required WP. Completion grants the Docile eligibility state. It does not itself require Docile. Only then may the prisoner receive ordinary skill lessons.

**Other training does not require Intimidation; having it helps.** Missing Intimidation cannot be a hard eligibility/zero-output gate for general lessons. The exact general coaching basis and optional bonus are tuning/implementation details in D-0389. Apply coherent/bounded bonuses, not a talent-penalty bypass.

No Muscular/general trait-crafting system. Docile is the narrow preparation exception; courses do not grant ordinary innate personality/body traits, reroll stars or manufacture a replacement skill set. Do not regenerate Persona/Bio for this state.

## Role flow and status

Prisoners: sell as-is, Docile→skill preparation→permanent sale, or WP induction into cell-limited Thralls. No prisoner loans/competitions/home production. Thralls work/train/take thrall contracts, with reserved cell while absent; no free demotion into cheap holding/buyer eligibility. Existing workers keep earned data; exact induction defaults/prices/caps are in D-0389's remaining-details section.

Shared engine forecast/report exposes BASE goals, support/EXP stops, real/effective HP, trainer capacity and costs. AI writes purpose/result flavor in existing batches, never mechanics. No implementation/model/test changes in this handover.
