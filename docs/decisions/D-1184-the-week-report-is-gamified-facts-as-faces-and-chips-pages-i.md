---
id: D-1184
title: The week report is gamified; facts as faces and chips, a headline banner, pages instead of one long scroll
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-30
decided-by: designer      # D-1103 points 743, 744, 751 (the ask, the scrolling principle, the XP percentages); the look is Claude's iteration, as the designer asked ("dont ask me, just iterate yourself")
supersedes: []
amends: [D-1180]
superseded-by:
evidence: [E-0419]
sources: []
---

## Context

The designer, verbatim (D-1103 point 743): "can you gamify the END OF WEEK screen so it doesnt looks like a spreadsheet? in particular, too muhc text. should find a way to display the infos without as much text but the infos are still there and clearly visible. i would recommend you start with a mock but dont ask me, just iterate yourself. in particular rmb this is still a PROTOTYPE, so we want to record the principles (gamification), etc". Then point 744: "in general, scrolling bad. most games dont have scrollable screens, keep this as principle for core game. its fine for ptotype".

The screen before this change (E-0419) was one page four desktop views tall. D-1180's topic cards wrote every fact out as a sentence, each bubble took a full row, the Skill XP block was a table, and the fun parts (the scenes, the work tiles) sat at the bottom.

## Decision

The week report (web only; the text UI keeps its sentences):

- **A headline banner:** the quest's outcome word (Victory, Retreat, Wiped out, Failed), its pay, its title and where it was. It stands beside the result tiles (gold counting up, Prestige, Morale, Terror).
- **One ledger row of chips:** each good's net change ▲/▼, and what decayed (each good and the inflation).
- **Three pages,** each with its count, with Next week ▸ in the same row: **The week** (the topic cards), **At the base** (the scenes and the work tiles) and **XP** ('XP this week' and the Skill XP as a card per unit). Each page aims at one view; the prototype may scroll (point 744).
- **Facts drawn from data.** Each topic fact carries its parts as data (engine `TopicFact`: `kind`, `units`, `good`, `building`, `short`, `parts` as `FactPart` chips, `more`). The card shows the unit's face (or the good's picture, the building's art), the name, a bold label and chips. The whole sentence stays in the tip and in the text UI.
- **Trays:** many facts of one kind (skill ups, Morale swings, no Job, goods run out) stand as one tray of small tiles. A basic need left unmet is a hand of faces with the names in a line.
- **Comments ride on their fact,** carrying D-1180's rulings: the card leads with its facts, the mercs comment inside the card, and the banter stays in Around the base. A merc's line is a bubble under its own fact (the face its mood's); any other line sits under the card's facts. A card with facts and no bubble stands complete (point 745: a typical week has about 3-4 bubbles).
- **XP as a percentage too** (D-1103 point 751, verbatim: "for the end of week, in addition to things like "+4.4" leadership exp, also tell us the percentage"):
  - Each skill's gain also shows as a share of the XP its level needs ("Leadership +4.4 +11%"), and its bar's fill shows as a percent ("12 / 40 · 30%").
  - The merc XP strip does the same ("+1 +11%", the bar's "94%").
  - The text UI says the same ("Leadership +4.4 (+11%) (work), 12/40 (30%)"; "+9 skill XP (+113%) (top skill 0/8 0%)").
  - The need is the engine's own (`ReportSkillXp.need`, `ReportXp.need`), and `xpPct` in week/views.ts turns it into a whole percent.
  - A gain that takes the skill up a level is measured against the new level's need, so it can read over 100%.
  - The Reward screen's Skill XP block is the same component, so it shows the percentages too.
- **Motion:** the banner, tiles and cards come in one after another, and the key numbers pop. Under reduced motion, everything shows at once.
- **The gamification principles** for every screen are recorded in `docs/design/ui-language.md` section 11. In short: lead with the outcome; facts are data, not sentences; many of one kind become a tray; faces and pictures say who and what; colour says good or bad; things move in order; comments ride on their fact; fit one view with pages, not a scroll; nothing hides behind hover.

Claude's readings in the build:
- **The pages:** The week (the default page; red when a section warns), At the base (the count of scenes), and XP (the units that gained XP). The Inn's result and the news lines stay open above the pages, since they change the roster or pay out.
- **What sits behind a click:** the routine notes (📜 N) open in a Drawer, where they were a details fold. The event's story folds behind "📖 the story" as the one piece of long flavor. A find's whole line shows small under its chip.
- **The XP page** reuses the shared Skill XP block. Only its layout changes there, to a card per unit (CSS scoped to the report's pages), so the Reward screen's block is unchanged.
- **An old save's report** (facts without `kind`) shows its sentences as before.

## Consequences

- Built in:
  - `v5/src/engine/types/core.ts` (`TopicFact` fields, `FactKind`, `FactPart`) and `v5/src/engine/week/topics.ts` (each fact's data, beside its unchanged `text`).
  - `v5/src/web/screens/Report.tsx`: `Sections` with `FactRow`, `FactTray` and `Say`; the banner, ledger and pages in `Report`.
  - `v5/src/web/screens/results.css`.
- The text UI is unchanged.
- Tests:
  - `test/report-xp.test.ts` checks the facts' data.
  - The GUI scripts `test/gui/week.mjs` and `autolv.mjs` open the XP page, and `aitiming.mjs` accepts ▲/▼ goods chips.
  - New: `test/gui/week-report-save.ts` and `week-report.mjs` (each page shot at 1366 and 420, measured in views).
- `docs/design/ui-ai.md`'s Base report row is rewritten to match, and `ui-language.md` gains section 11 and a "Done means" line for it.
- Left rough:
  - A week with many Prestige rungs makes a tall card.
  - The relationship notices are still sentences (they come as text).
  - The Needs card is the tallest on a hungry week.
