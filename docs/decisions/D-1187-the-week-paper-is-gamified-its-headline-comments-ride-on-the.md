---
id: D-1187
title: The week paper is gamified; its headline comments ride on the week report's AI call
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-30
decided-by: designer      # D-1103 points 764 (the ask) and 765 (piggyback); the host call, the words handed and the look are Claude's, as in D-1184 ("just iterate yourself")
supersedes: []
amends: [D-1126, D-1127, D-1147]
superseded-by:
evidence: [E-0420]
sources: []
---

## Context

The designer, verbatim (D-1103 point 764): "the end of week rework for ui is good. now do the same for the week paper. in particular week paper has merc dialogue but it seems to be fixed and not ai generated?"

They were right. A headline's merc comment was a fixed stock line chosen by the event's effect (`events/post.ts` `commentLine`), and the speaker was picked by hash. No AI call ever wrote it. D-1126 point 10 and D-1127's "left rough" had parked it for a tone pass. Only the moment of the week was an AI line (D-1127).

Then point 765, verbatim: "just rmb they should all piggyback into other prompts". So the paper gets no AI call of its own.

The paper itself (E-0420, before) was one page 2.4-2.5 desktop views tall and 3.1-3.3 phone views. It was written as sentences: each headline's line, each condition with its answer, Coming up, and In the company.

## Decision

**1. The comments ride on the week report's call** (`report:<week>`, `ai/prompts/report.ts`):

- **Why this host.** It is the one weekly call that already writes one short line per merc with a face, and it hands the speaker's voice the same way (`Name (tone)`). It is also asked at the week's end, ahead of the paper the next week opens with. The moment call was the other candidate. It writes one narrated sentence about a pair, and it is asked before the prepared week's headlines exist when nobody is away, so it lost.
- **What the call gets.** Each headline of the next paper that carries a comment becomes one more speaker (`n<k>`). The speaker is the merc `post.ts` picked. The entry says who "hears the good/bad news "Title": its line", in words.
  - `newsWords` builds those words. It drops brackets and counts, so "took 123 gold" reads "took gold". It drops any sentence that still holds a number or an engine sign (a date, a ticket's ★). It keeps the line's sentences up to about 120 characters and the first sentence of what the event gave.
  - Names are handed, never invented.
- **When it is asked.** The report call is put again once the prepared week stands: right after the End week click with nobody away (`endWeek`, after `checkPrep`), and at the run's end with a squad away (`settle`). The same step does it, so the request goes out once, complete.
- **How long it lives.** The request then lives through the paper's week (`week` = the next week; `alive` while its headline is in the log or in `s.prep.posted`). A late reply still lands while the paper is read.
- **Leaving the report waits for it.** `prepPending` counts it, so the paper opens complete (preload.md).
- **Where the reply lands.** Each paper speaker's reply lands on its headline's comment: the line and the face (`PostedEvent.comment.face`). The report's own bubbles skip the paper speakers.
- **Fallbacks.** With the AI off, or a field that fails its check, the template stands as before. The bubble then takes the item's way: happy for good news, serious for bad.
- **The prompt changes by two words.** "about their own entry below" becomes "about the entry after their name". This was the zero-context reader's note, since a piece of news is not "their own". It is 589 user characters on a plain week and 741 with one headline (`test/prompts/report-paper.txt`). A headline adds about 25 words.

**2. The paper is gamified** by D-1184's rules (`docs/design/ui-language.md` section 11). It is web only; the text UI keeps its lines.

- **The strip comes first.** The designer's own ruling (D-1103 point 618: "should start with a calendar for the upcoming 12 weeks") keeps the strip of the coming 12 weeks at the top, above the pages. On a phone it shows four weeks to a row.
- **Three pages, each with its count:** 📰 Front page (the default), 🌍 World and 🏰 Company. A page tab is red when its news is bad. The prototype may still scroll (point 744).
- **Front page.**
  - A year's review comes first when there is one.
  - Each headline is a card: an icon (⚠️ bad, ✨ good), the title in the good/bad colour, the stars and its facts as chips. The lead is bigger.
  - Under the chips come the line (small), Go ▸ (D-1150) and the merc's comment as their face and bubble.
  - The news is a card of tiles: a solo moment keeps its scene (D-1147), with chips and its line.
- **World.**
  - This week: each condition shows ▲/▼ and its name, its effect and the weeks left as chips, and its answer as data. That means who works the building (a hand of faces and the names), the goods in stock as chips, and the building serving a need. Answers with no data keep their sentence.
  - Coming up: each row shows its week (W34, "next week" or "in 3 wk"), an icon, the title and stars, and the effect as chips.
  - Abroad.
- **Company.** The moment of the week sits beside In the company. A notice is a tile with the faces it names (or the kind's icon when the unit is gone), a bold label by kind ("➕ Joined", "⛓️ Captive taken", "🚪 Left"), its stars, and its line.
- **Facts as data from the engine.**
  - `PaperItem.chips`: the banner's chips (`postChips`). A moodlet event or solo moment gets "🙂 +5 Morale", "📅 2 wk". A threat gets "⚔️ camp on the board", "📅 by W27", "🪙 −270 if lost", "🙂 −10 Morale if lost".
  - `PaperCondition.chips`, `staff`, `stock`, `by`, and `PaperComing.chips`.
  - `PaperView.notices`: the company's notices as items. The text strings in `company` are kept for the text UI.
  - The banner's chips now name what was only an icon: the need ("Entertainment ×2 use", "Food free"), the region ("📍 quests in the north (tundra, taiga)") and winter's gatherers and price ("Farm, Pasture, Hunter's Lodge food −100%", "🛒 Market food ×2"). A threat headline's Go ▸ opens the board.
- **Motion.** The cards come in one after another. Under reduced motion they show at once.

No new rule for section 11: the paper only applied the nine.

## Consequences

- **Built in:**
  - Engine: `v5/src/engine/text/ai.ts` (`reportRequest`, `paperHeads`, `newsWords`, `applyReport`, `alive`), `week/index.ts` (asked again after the prep check), `week/prep.ts` (`prepPending`), `types/text.ts` (`PaperRef`), `types/events.ts` (the comment's face), `events/paper.ts` (the view data) and `events/banner.ts` (`postChips`, `effectChips`, the named chips, the threat's target).
  - Web: `v5/src/web/screens/Paper.tsx` and `paper.css`.
  - CLI: `v5/src/cli/ai.ts` (the `report-paper` prompt sample).
- **Tests:**
  - New: `test/paper-comments.test.ts`. It covers the request asked ahead with the headline, its speaker and the words; the reply landing on the comment and the paper; the template standing with the AI off; the request's life; `newsWords`; and the paper's view data.
  - Updated: `events.test.ts` (the winter chips).
  - GUI: `test/gui/moment.mjs` opens the pages; it passes. New: `test/gui/paper-save.ts` and `paper.mjs` (each page at 1366 and 420, measured).
- **Design pages:** `docs/design/ui-ai.md`'s report-call row and `events.artifact.html`'s Front page row.
- **Left rough:**
  - A new year's first paper is the tallest front page (1.57 desktop views with a five-line review and a threat).
  - A threat card shows its long sentence under its chips.
  - A headline's line is still the event's fixed words (the "AI flavour line" of the Events page is not written by any call).
  - When the prepared week is thrown away (the D-0730 safety net), the start's headlines are dealt again at the week's start, and their comments keep the template.
