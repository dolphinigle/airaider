---
id: D-1147
title: "A merc moment plays as a small sprite scene, and the paper opens with a strip of the coming 12 weeks"
status: accepted
date: 2026-11-28
decided-by: claude        # UI only (the paper's look, a text UI line, view reads): no game rule, tunable, number or AI prompt moves
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

Two designer notes on the week's paper (D-1126, D-1127), verbatim:

- D-1103 point 616: "for things like "moment of the week" thats like chat between two mercs, maybe add a little animation with sprites?"
- D-1103 point 618: "the week paper part should start with a calendar for the upcoming 12 weeks so the events are visualzied instead of written."

Both are presentation. The UI rules apply: no rotated text, contrast per surface, no hover-only facts, readability over atmosphere, text-UI parity.

## Decision

**1. The moment's scene (point 616).** Where the paper shows the moment of the week, a small scene sits over its line (`web/screens/MomentScene.tsx`, `moment.css`). The two mercs stand facing each other on the old quest stage's ground strip (`img/ground.jpg`), in their idle loop from their own sheets (`ui.tsx` `Sprite`; the right-hand one mirrored, its bubble and name tag not), with their first names on the stage's dark tags. A bubble rises over each in turn, with a short pause each, and then the pair reacts: on a good moment both cheer for one beat (the sheets' celebrate), on a bad one both stand serious. The scene then holds on the last frame.
   - **The bubbles hold a mark, not words.** On a good moment the marks are "!" and "♪"; on a bad one, "!?" and "💢". The moment's line is narration, one sentence about both ("Ines and Sela argued around the fort."; D-1127's prompt asks for that), so it cannot be split into speech without an AI prompt change, and putting it in one merc's bubble would read as that merc saying it. The line stays as plain text under the scene, as the text UI prints it.
   - **A solo moment** (Letter from Home, Homesick and the rest, a news item) shows its one merc in a small scene beside its news line, with a thought bubble: ✉ for a letter or word from home, … for homesick, ? for worried.
   - **Controls:** a click skips to the end, and a click on the ended scene plays it again. The pauses follow the quest player's speed setting (prefs.speed, 2× by default: a beat is 2.2 s ÷ speed). Under prefers-reduced-motion the end shows at once. The scene is one button in the page flow and never blocks the screen. It uses no new art.
   - **No other pair chat on screen:** the merc card's Memories list keeps its moment lines as text (a list row, not a scene).

**2. The strip of the coming 12 weeks (point 618).** The web paper opens with "The next 12 weeks": 12 cells, this week first, in one row on a wide screen (wrapping to 6, 4 or 3 a row on narrower ones).
   - **Each cell** has its week, its season's icon, the season's name where it turns, and a light season tint behind dark ink. This week uses D-1143's gold border and "THIS WEEK" word.
   - **On each cell**, as an icon, the name and the star: this week's headlines, every rumoured event (⚠️ bad, ✨ good), a threat's deadline on its due week (⚔️), winter coming (❄️) and spring returning (🌱), the New Year (🎉), a wedding (💍), and a faction relation starting or ending (🏳️). Bad items are in the bad colour and bold.
   - **Coming up:** the written lines move under the strip, shorter ("W14 Deadline: Secure the sea fort: if left or lost: …"). They cover the same 6 weeks as before (`P.events.paperWeeks`), so every fact on the strip's first weeks is written out, and none sits in a tip.
   - **The text UI:** the paper's second line gives the same 12 weeks, e.g. "NEXT 12 WEEKS: W10 (Winter) now · W11 Rotted Timber ★ · W12 (Spring) Spring Returns ★, The New Year ★ · W13 · W14 Deadline: Secure the sea fort ★★★ · W15 (Summer) · … · W21 (Winter) Winter Comes ★★".
   - **Engine reads only.** `events/paper.ts` `comingAt` now tags each item with its `kind` and `star` (one source for Coming up, the calendar and the strip). The new `aheadView` and `aheadLine` produce the strip and its text line. `paperView`'s moment gains the pair's `ids` and `good`, and a paper item gains the `people` it names.

## Consequences

- Tests updated, because the text paper gains its strip line: `events.test.ts` (the full paper and the New Year's first lines) and `events-part2.test.ts` (the threat card's paper; it now also checks the strip line: this week's Raiders Sighted, the deadline on its due week W15).
- New GUI check: `test/gui/moment.mjs`, with its save from `moment-save.ts` (seed 7 week 10, a bad moment, a solo moment, a raid card due in 4 weeks). It checks that the strip has 12 weeks from this week, that the deadline is on its due week, and that every Coming up line has an item on its week. It checks that the pair's scene shows one bubble, then two, then holds, that a click skips and replays, that the solo scene shows a thought bubble, that reduced motion jumps to the end, and that there are no console errors.
- Design page `events.artifact.html`: the paper's sections table gains the strip and the moment's scene.
- Open for the designer: true two-voice chat would need the moment call to return one short line per merc. That is an AI prompt change, not made here.
