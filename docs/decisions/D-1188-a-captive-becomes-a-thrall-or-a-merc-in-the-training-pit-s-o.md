---
id: D-1188
title: A captive becomes a thrall or a merc in the Training Pit's Obedience lesson; the Captive Yard's Warden and Interrogation Room go
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-30
decided-by: designer      # D-1103 points 775 and 776; the readings marked "Claude's" below are the build's (the Resistance's role, the Warden retired, the lock, the auto-player)
supersedes: []
amends: [D-0857, D-0859, D-0902, D-1096]
superseded-by:
evidence: []
sources: []
---

## Context

A captive became a thrall or a merc only through the Captive Yard's Warden (D-0857, D-0859, D-0902). The Yard's Interrogation Room upgrade opened a Warden place and a Captive place. The Warden worked at Intimidation to break a captive or at Negotiation to win it over, and the pair locked until it converted. That took weeks = 1 + `P.captives.slope` x (1 - share), with share = the Warden's work / the captive's Resistance (at most 1). The Resistance was `P.captives.resistance` by the captive's star, x 1.5 to win over. Since D-1096, Obedience is a captive-only skill taught at the Training Pit by a Trainer on Intimidation, and it caps the captive's other skills.

The designer, verbatim (D-1103 point 775): "its very unclear to new players how to upgrade captive into thrall" Then: "captive -> thrall conversion should work like this now with the new obedience change -- it is done in Training Pit -- when training obedience, there should be an option to ALSO convert it to thrall in thes ame training." Then: "captive -> merc is done similarly, but instead of taking only 1 week, it takes variable week according to the old formula."

Then, verbatim (D-1103 point 776): "for captive conversion remove the upgrade required for it"

## Decision

1. **The conversion is two ticks on a captive's Obedience lesson at the Training Pit.** The player ticks one of them on the lesson:
   - **make a thrall:** the captive becomes a thrall when the lesson week runs, so 1 week (the designer's);
   - **win over as a merc:** the old formula's weeks, 1 + `P.captives.slope` x (1 - share), share = the Trainer's work / the captive's Resistance, at most 1. Under `P.captives.minShare` (20%) it is refused, as before. The slope (6.25, D-0902), the floor and `winOverMult` (1.5) are unchanged.
2. **No upgrade opens it (point 776).** The Pit's build is enough. The Captive Yard's Interrogation Room did nothing else, so it goes, with its paper purchase.
3. **The Trainer's work is the Warden's** (Claude's reading of "the old formula"). It is the Trainer's work teaching Obedience: its Intimidation at the Pit, the Pit's Effectiveness, the same `workerWp` the Warden's work was at the Yard.
4. **The Resistance stays the old table by the captive's star, x 1.5** (Claude's). Why: the Trainer's work is the same quantity the Warden's was, so the same need keeps the old weeks for the same hand, and no new formula is invented. The captive's Defiance (D-1063, by its level) was the other candidate. It would have been a new mapping. Making a thrall has no Resistance: the designer's 1 week.
5. **How the conversion runs** (Claude's, each the simplest):
   - Each week the lesson teaches (its Trainer and the captive home), the progress grows by 1 / weeks; a thrall's is 1 at once.
   - At 1 the captive converts into a free cell (a thrall) or a free Dormitory room (a merc). With none free it waits in its lesson and End week warns (D-0857 point 8).
   - A converting lesson keeps running for the conversion when its Obedience can rise no further (its target reached, its Trainer's Intimidation not above it, or capped). That week gives no XP. So a captive whose Obedience is already at the Trainer's level can still be converted: the lesson then holds Obedience where it is.
   - A thrall keeps Obedience as a cap and its lessons, with the tick cleared (D-1096 point 33). A merc drops Obedience and its Pit lessons.
   - One conversion a trainee, on the lesson it is ticked on. That lesson's Trainer is the one whose work counts.
   - Stopping or replacing the lesson loses the progress (D-0859 point 2's unlock). The same lesson set again with the same tick, or retargeted, keeps it.
   - A Trainer away (on the quest or a loan) pauses the progress but keeps it, as any lesson pauses.
6. **The Captive Yard's Warden goes** (Claude's; the designer: "it is done in Training Pit"). The Yard stays the thralls' Wellbeing building, served with nobody in it (D-1063).
   - The Warden Job, the Captive place, `roster.ward`, the `ward` and `unward` commands and the `bk` `wo` `ulk` choices are removed.
   - D-0859's lock goes too. The lesson holds both units, and a captive in a conversion still sells (its lesson goes with it).
   - The thrall's way back to the pens (`pb`, D-0857 point 1) stays.
7. **Plain for a new player (point 775).** The ticks are shown where the player looks:
   - The Pens' captive card says "To make it a thrall or a merc: train Obedience at the Training Pit (Trainer, Intimidation N) and tick "make a thrall" (1 week) or "win over as a merc" (about N weeks)". Without a Pit or a Trainer with Intimidation, it says to build or staff it.
   - Each card has **⛓ Make a thrall · 1 wk** and **🤝 Win over · N wk** buttons. They start the Obedience lesson with the tick on the Pit's best Intimidation Trainer, at its level.
   - The lesson picker shows the two ticks under Obedience, with their weeks. The running lesson's card shows them as toggles with the conversion's progress.
   - The text UI lists the same ids: `pp<captive>t<trainer>k0l<target>th / wo`, and `pc<trainer>th / wo / no` on a running lesson. The Pit's block says how in one line, and each captive line in `show pens` gives the how-to or its progress.
8. **The auto-player** (Claude's habits, the Warden's moved):
   - It makes a thrall only once the Torture Chamber stands (Control before the first thrall, D-1063) and its masters can take one more.
   - It wins over a captive whose star beats the last three recruits', or a particularly good one at the limit (D-0919).
   - It starts the conversion within 6 weeks (`HABITS.convertWeeks`) on the Pit's best Intimidation Trainer.
   - That Trainer's place ranks 96 (`HABITS.convertSlot`) while the conversion is wanted or runs. The Trainer is kept in its place and off the squad until the captive converts, and the Pit's other lessons wait.

## Consequences

- Amends D-0857 (points 2 to 4, 6, 7 and 9: the Job pair, the Warden's skills, the order, the Interrogation Room), D-0859 (the lock), D-0902 (the slope now reads the Trainer's work) and D-1096 (the Pit's Obedience lesson converts). D-0857 point 1 (back to the pens), point 5 (no fee) and point 8 (the housing, the manpower warnings) stand.
- Built: `v5/src/engine/roster/convert.ts` (was `ward.ts`); `base/training.ts` (the lesson's `convert`, the ticks, the converting lesson's run); `docs/production-chains.html` (the Yard's row has no Job or Interrogation Room; ported); both UIs (`Pens.tsx`, `Training.tsx`; the CLI's `show pens` and the Pit's block); `cli/policy.ts`; tests `test/convert.test.ts` (replaces `ward.test.ts`).
- Paper (no bench): the Interrogation Room's purchase (a T1 node on the Captive Yard's tree) leaves the purchase count, and three derived keys moved; they were applied, and no other key:
  - `roster.levelWeeks` at T1: 13.92 → 13.78;
  - `prestige.ladder.rungs`: 241 of 251 rungs are 1-2 Prestige dearer from rung 9 (the last 4728 → 4730);
  - `quest.unknownKinds`: recruit 51.24 → 51.23.
  The Resistance row is relabelled for the Pit's win-over. No formula is new. `balance-table.mjs --check --fresh` flags the same R35, R38, R87 and start.gold / start.stock as before, and nothing new.
- design/: captives.md section 3, mercs.md "Captives and thralls", base.md (the Captive Yard) follow this record.
