---
id: D-0547
title: The week's events open as a centred card at the start of the week
status: accepted
date: 2026-11-11
decided-by: claude
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer, 2026-11-11 (verbatim): "the weekly event should appear at the start of week screen like in darkest dungeon". Darkest Dungeon announces an event with a full-attention card. Until now a week's events (D-0406) showed only as the banner box (EventBannerBox) at the top of the Base and the Board, easy to miss.

## Decision

Display only; no rule, number, save field or engine file changes (the WP golden is untouched).

1. **One centred card, the kit Modal (narrow, like the unit popup of D-0545).** `EventIntro` (`v5/src/web/screens/common.tsx`), titled 'Week N'. Each event in force is a panel stacked on the same card (several events: stacked, no step-through): its big icon (the banner's event icon, else its first chip's, else a good or bad glyph), a green (GOOD) or red (BAD) edge and tint, the title in the display font, the flavour line, the effect chips from `eventBanner` (the same projected numbers as the banner), and the banner's `answer` lines ('Answer:' / 'Use it:' in bold). One button, **Begin the week ▸**; Esc, × or a click outside also close it. The Modal's fade-in plays; reduced motion turns it off (the kit's CSS).
2. **Once per week, held by the shell.** `App.tsx` keeps the `seed:week` the card was closed for in React state (not the save). The card shows on any plan-phase screen of a week with an event in force until closed: never on the start screen, the quest run, the Reward or the Report. A reload on the same week shows it again (accepted).
3. **The banner box stays** on the Base and the Board as the reminder after the card is closed.
4. **Text UI: nothing to add.** The text UI already prints `bannerLines` (tag, title, flavour, effect and answer lines) at the week header, which is its start-of-week announcement; parity holds.

**Not built (the IDEA part of the same message, recorded in docs/NOW.md):** events that involve certain mercs, and a merc comment on the event written with the end-of-week comments and shown on this start-of-week card.

## Consequences

- A GUI script that loads a plan-phase save with an event in force sees the card first and must close it (Begin the week ▸ or Esc). Most save scripts set `events.active = []`; the auto-played saves that do not (goods, research, the screens.mjs mid-game save, rations-week3) may meet the card and then need an Esc after Continue (not run in this UI-fast change).
- The card is the natural place for the later merc comment on the event (the IDEA above).
- ui-ai.md (The GUI) and NOW.md carry it.
