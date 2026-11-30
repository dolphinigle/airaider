---
id: D-1180
title: The week report's talk in topic sections; each card says what happened first, then the mercs it concerns comment under it
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-30
decided-by: designer      # D-1103 point 714
supersedes: []
amends: [D-0590, D-0600, D-0611, D-0629, D-0782]
superseded-by:
evidence: []
sources: []
---

The designer, verbatim (D-1103 point 714): "end of week dialogue should be changed like this, instead of a location where all mercs are comment on stuffs, it should be: so there are sections to level up, skill xp up, new prestige reached, and idle work etc. Mercs should COMMENT on context. e.g., [prestige up card], then inside a [face]< (...) -- can be many. the random banter can be put in ungrouped section. reading currently hard because have to see "hwy does the merc ay that"". Then, on the build: each topic card first says plainly what happened, then holds the comments; "the dialogue is not the content". The card leads with its facts, written out to read on their own, and shows even when nobody comments on it.

## The rules

- **Topic sections replace the one dialogue section (D-0590).** In screen order: **Level ups**, **Skill ups**, **Prestige**, **The quest**, **Work and rest**, **Needs and stock**, **The company**, **Around the base**. A section shows when it has a fact or a comment.
- **Each card leads with its facts**, written out as whole sentences with the unit's name, each with its icon (the web adds the unit's small face):
  - **Level ups:** "Wei: Lv 4 → 5 (Melee 4 → 5) · ❤ HP 50 → 75"; a level-up held by Morale, "Edda: level-up held by Morale (Lv 5 needs 13, has 9)", for every held merc, the card loud red (D-0607); a level lost to low Morale.
  - **Skill ups:** "Ash: Smithing 3 → 4".
  - **Prestige:** each rung paid, "◆ 120 reached: a new standing, Talk of the Town; the manpower limit rises to 7; reward: a 2★ box", a box rung's own line, then "Next: ◆ 150, ... (30 to go)".
  - **The quest:** the result and pay, the finds, the MVP, who came home hurt.
  - **Work and rest:** "Edda has no Job this week.", a building whose work made nothing, a patient, a healing.
  - **Needs and stock:** "Out of bread.", "Food unmet for 3 mercs: ...", a hunger or thirst streak, a good running low, a big Morale swing.
  - **The company:** who joined, who left, who was on loan, a request done, a Market buy, the relationship notices (D-1123's "In the company").
  - **Around the base:** a building raised, the week's event, the season; the ungrouped banter.
- **Then the comments of the mercs it concerns:** a large face and a bubble with the name and the line, as many as there are up to the caps. There is no "why" text: the card is the reason. AI text stays flavour and the facts stay data (D-0467).
- **More speakers:** every merc speaks of its most notable note first, then a second time of a note above the plain weeks. A merc speaks once per section, a section holds 4 bubbles, the report holds 12.
- **The existing parts fold in:** the level-up and skill-up markers leave 'XP this week'; the alert faces (hunger and thirst) and the "In the company" block go into their sections; a rung's line and a hunger leave's line leave the news lines. The popups stay as they are.
- **The text UI** prints the same: a heading per section with its key number, its facts, then `Name: “line”`.

## Built

Built 2026-11-30 on the side branch. Where:
- `engine/week/topics.ts` (new): `TOPICS`, `weekTopics` (the facts, built as the week resolves and stored as `WeekReport.topics`), `reportSections`, `sectionLines`.
- `engine/week/notes.ts`: `TOPIC_OF`; `pickNotes` rewritten; `ReportNote.topic`.
- `engine/quest/dialogue.ts`: `reportTalk` matches an AI line by unit and reason.
- `P.ai.topicSpeakers` 4 (new) and `P.ai.reportMax` 6 → 12; `P.ai.reportSpeakers` dropped (no reader left). These are dialogue caps, not balance.
- `ai/prompts/report.ts`.
- The web UI: `web/screens/Report.tsx` (`Sections` replaces `Talk` and `Alerts`; `XpStrip` loses its level and skill markers); `results.css` (`.wr-topic*`, `.wr-fact2`); `CompanyNews` removed from `Relations.tsx`.
- The text UI: `cli/screen.ts`.
- Tests: `test/report-xp.test.ts` (the grouping, the caps, the facts, the text sections), `ai.test.ts`, `auto-level.test.ts`.
- GUI scripts: `test/gui/report-topics-save.ts` and `report-topics.mjs` (new); `week.mjs` and `autolv.mjs` (moved to the sections).

Claude's readings in the build (each the simplest):
- **Where each note kind goes (`TOPIC_OF`):**
  - Level ups: levelled, held, demoted.
  - Skill ups: a skill up.
  - Prestige: a rung.
  - The quest: win, loss, hurt, a rich purse, a find made on the quest.
  - Work and rest: idle, patient, healed.
  - Needs and stock: hungry, shortage, running low, cheered, sank.
  - The company: newcomer, left, loan, request, a find heard of at the Inn or bought at the Market, a rare newcomer.
  - Around the base: built, event, season, and the routine work and lessons as the ungrouped banter.
  - "Work and rest" rather than "Idle and work", since it holds the patients and the healed.
- **The speakers:**
  - At most `P.ai.heldSpeakers` 1 held merc speaks; every held merc is a red fact.
  - Then the notes, most notable first: a merc's own week is spoken by that merc, the company's news by one merc who was there, and a big occasion by up to `P.ai.bigSpeakers` within the section's 4.
  - In a first pass, each merc speaks of its most notable note. In a second pass, a merc that already spoke may speak once more, of a note above the plain weeks.
  - Ties go by hash. The notes come out in section order, so the AI's speakers do too.
  - The old rule that a kind is spoken of once is gone; the caps bound the room instead.
- **The facts are written as the week resolves** (the healed injuries and the shortages are only in that week's events) and are stored on the report, so a reload and both UIs read the same.
- **A newcomer** has no Morale swing in the week it joined: its "before" was 0.
- **The prompt**, three context-free Opus verifier rounds:
  - The remarks stand alone ("about their own entry below"), except that speakers on one shared subject talk together.
  - The sample lines are "to show the style only" (the first round read "for the level only" as the level-up).
  - The face fits "the remark".
  - The running-low note reads "saw the water running low" (no "a week or two" count word for the AI).
  - The third round's verdict: parses unambiguously.
- **The key number:** the level-ups (else none), the skill-ups, the rungs paid, the units with no Job, the needs gone bad.
- **The web layout:** two CSS columns of cards on a wide screen (one on a phone), with 104 px faces in the cards.

**Checks:**
- **The full suite:** 1182 passed, 71 skipped (the opt-in WP golden among them), 0 failed. The first run caught one break: the newcomer rule had also dropped a starter's demoted note, `test/note-demoted.test.ts`. The fix limits the rule to the Morale swing.
- **The GUI look:** `test/gui/report-topics.mjs` on seed 6's week 6, AI off. It drew six sections (Level ups, Skill ups, The quest, Needs and stock, The company, Around the base), 13 facts and 8 comments, with no overlapping cards and no console errors.
