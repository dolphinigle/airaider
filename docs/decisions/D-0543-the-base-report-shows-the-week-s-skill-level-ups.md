---
id: D-0543
title: the Base report shows the week's skill level-ups
status: accepted
date: 2026-11-11
decided-by: claude
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer (2026-11-11, verbatim): "the end of week should also show the skill level ups, if any". The end-of-week screen is the Base report, whose 'XP this week' strip (D-0540) shows merc XP only; skill XP stayed out. The engine already emits a `skillUp` event each time `gainSkillXp` raises a skill (work, lessons, quest skill use, Merc loans), and `gainSkillXp` never raises a skill Morale or Terror holds (D-0390), so the report can read the week's events. Display only: no number moves.

## Decision

- **Engine.** `resolveWeek` collects the `skillUp` events of its own resolution (from where its event list stood when it began) into `s.report.skillUps: {unit, skill, from, to}[]`, one entry per merc or thrall and skill (two levels in one week: `from` the level before the first, `to` the last). Captives' Pit lessons stay on their own report line. A skill held by Morale does not level, so it never appears. Star-ups are a player action outside the week: not included.
- **Comments.** A unit with a skill-up has `about: 'skill'`, ranked just under a newly full bar (`ready`) and above `hurt`; 5 stock lines (flavor only, D-0467).
- **GUI.** The 'XP this week' strip: a chip per skill-up under the unit's face (the skill icon and 'N → M'), a '⤒ N skill level-ups' headline chip by the strip's title when any occurred, nothing when none. A unit with a skill-up shows its face even with no XP gained.
- **Text UI.** The report's 'XP this week:' section prints 'Skill level-ups: N' and one line per skill-up ('Ines Ashford: Athletics 2 → 3').

## Consequences

design/ui-ai.md's Base report row names the chips. The WP golden is unchanged (the report is not in it). Tests: `v5/test/report-xp.test.ts` (a skill one XP short levels and is in the report; a held skill is not; text parity); `v5/test/gui/week.mjs` reads the chips.
