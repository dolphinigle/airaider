---
id: D-0414
title: Training Ground rework implementation (D-0405): trainer slots, student places, programs as skill plus target BASE level
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-07
decided-by: claude        # implementation of D-0405, which is the designer's ruling
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

Job 3 of the overnight run builds D-0405 section 4 (design/training.md "Trainer rows and student places"). The spec fixes the shape: trainer slots with attached student places (1, upgrade 2), a program is a skill the student holds plus a target BASE level, the trainer teaches only up to its own BASE level, pace from trainer work points (placeholder 30 XP per WP a week), the trainer's week is teaching, the student's home Job idles, soft star caps, D-0390's one bar of overflow, paused programs charge nothing and show a reason. Captive/Docile/thrall lessons are shelved (D-0404). These are the implementation choices where the spec is silent; none is a design ruling.

## Decision

1. **Card.** The Training Ground has one Job, Trainer (Leadership, "coaching skill as shipped"), with up to 3 slots (slot 2 at T2, slot 3 at T3, both placeholders), and the upgrade "Student place 2" (T2, a special node) that makes each staffed trainer's places two. The Trainee Job and its "Trainee slot 2" are gone from the Training Ground card (docs/production-chains.html, then `npm run port-data`). The Training Pit is untouched: its captive Trainee Job keeps its XP rule (`P.roster.traineeXp`), shelved with the captive parts. The merc Trainee's battle-skill drill (`traineeSkillXp`) went with the merc Trainee Job.
2. **Program record.** `base.lessons: { student, trainer, skill, target }[]`, one per student, the only new state. Progress is the student's own skill XP, so the star cap, the unit's cap and the one bar of overflow need no second ledger. A trainer's places are `P.training.places` (1) or `placesUpgraded` (2) minus the programs naming it; only a unit in a usable Trainer slot has places (away on the quest still counts: the program pauses).
3. **Who.** Students are mercs (captives are shelved). A student cannot be in a Trainer slot (the assign choice is not listed, the command is refused) and a trainer cannot be a student; nobody teaches themselves. A unit's programs end when it leaves (`evictUnit`: death, dismissal, sale).
4. **Pace and goal.** Each taught student gets the trainer's whole output (a second student is a throughput upgrade, not a split): `P.training.xpPerWp` (30, placeholder) XP a week per WP, where a trainer's WP is its share of the building's output (so Manuals and the Drills toggles raise it). XP goes through `gainSkillXp` (star cut to 20% / 2% / 0.2% past the cap, the unit's level and Morale cap, one bar held) but is clipped so the skill never passes the goal, which is the target held to the trainer's BASE level (never gear or attribute decimals). The student also earns the merc XP a week of work gives (D-0389's permitted character XP), which the bar clamps as usual.
5. **Pause.** A program runs this week unless: no Training Ground or it is dark; the trainer is not in a Trainer slot; the trainer or the student is on the quest (a full plan departs); the target is reached; the trainer is no higher than the student; the skill is at its cap (unit level or Morale support). A paused program creates no student line and does not idle the student's Job, so it charges nothing; its reason shows on the Training Ground screen, the End week choice and the week report. A reached program stays (paused, "target reached") until it is stopped or its target raised; the auto-player stops those. A lesson that Morale or level will stop short shows "then capped at Lv N".
6. **Screens and ids.** New screen `training` (opened from the base like the Job board). Choices: `tn<student>` choose a lesson, `tp<student>t<trainer>k<skill>` the picker's options (trainer, skill, target = the trainer's level, with preview xpWeek and weeks), `tt<student>t<level>` set the target, `tc<student>` change, `tx<student>` stop, `tov` back to the overview; trainers are assigned and removed on the same screen (`as…`, `un…`). New commands `lesson` and `endLesson`.
7. **Preview.** Weeks to the goal are simulated with the week's own rules (`lessonWeeks`), counted to `P.training.previewWeeks` (99); the XP a week excludes toggles (a floor).
8. **Week.** Lessons are resolved inside `runHomeWork` (students idle, student lines carry the trainer's WP, `note: 'lesson'`) and paid in `weeklyXp`; `report.lines` gets a line per taught or paused program.
9. **Auto-player.** It stops programs that can never run again and gives each free place the lesson worth most (the skill the trainer knows best above the student, up to what the student's level and Morale let it reach, weighted 3 for the student's own Job skill, 2 for a battle skill, 1 otherwise, cut to 20% past the star cap), for students not on the quest and not in a need server, Prestige, Inn or Market Job, and not wanted as trainers. Trainers are staffed by its usual Job ranking (priority 20); only Leadership holders can take the Trainer Job.
10. **Migration** (cheap): an old save loses the Trainee Job and its slot node and Prestige entry (no refund) and gets `lessons: []` (`upgradeSave`).

## Consequences

Params: `P.training`. Code: base/training.ts, week.ts (`runHomeWork`), actions.ts, roster (`baseLevel`, `skillCap`, `skillXpToReach`, `lessonWeeks`, the lesson branch in `weeklyXp`), week/index.ts (report lines, End week note), CLI screens/base.ts, GUI Training.tsx, policy `lessonAct`. Tests: test/training.test.ts. design/training.md and base.md say it is built; ARCHITECTURE.md lists the ids. Open for the balancer: at 30 XP per WP a Leadership 6 trainer gives about 100 XP a week (a skill from Lv 1 to 6 in 3 weeks against 26 weeks of work), and only Leadership holders can teach (the bench's roster has one of sixteen).
