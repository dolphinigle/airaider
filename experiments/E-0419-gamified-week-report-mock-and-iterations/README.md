---
id: E-0419
title: Gamified week report mock and iterations
date: 2026-11-30
status: done              # planned | running | done | abandoned
type: playtest            # sim | playtest | lab | judge | research
question: Can the End-of-week screen show every fact it shows today with far less text and a shorter page, by drawing facts as faces, chips and trays and splitting it into pages?
verdict: Yes. Every fact stays visible (open, or one click away on a labelled page); the week's page drops from about 2200 to 1400 characters and from 4.1 to 1.8 desktop views on a busy week; nine gamification principles recorded.
decisions: [D-1184]
commit:                   # the D-1184 build commit on the side branch
---

## Question

The designer, D-1103 point 743 (verbatim): "can you gamify the END OF WEEK screen so it doesnt looks like a spreadsheet? in particular, too muhc text. should find a way to display the infos without as much text but the infos are still there and clearly visible. i would recommend you start with a mock but dont ask me, just iterate yourself. in particular rmb this is still a PROTOTYPE, so we want to record the principles (gamification), etc". Then point 744: "in general, scrolling bad. most games dont have scrollable screens, keep this as principle for core game. its fine for ptotype".

A rebuild fails if any fact visible today goes missing or ends up only in a tooltip, or if the page still reads as sentences.

## Setup

- Saves: `v5/test/gui/week-report-save.ts <path> <seed> <firstWeek> <lastWeek>`. The auto-player keeps the busiest report in the week range. This run used seed 3 weeks 10-22 (week 18: two level-ups, two skill-ups, a won quest with an MVP, goods out, Clothing unmet for 5, four Morale swings, a merc joined and one dismissed, two relationship notices, an event) and seed 6 weeks 22-40 (week 34: six Prestige rungs in one week, a hurt merc, a building raised).
- Shots and measures: `v5/test/gui/week-report.mjs --save <path> --out <dir> --tag <name>`, at 1366x768 and 420x860, reduced motion, AI off, every `/ai/` request aborted. Vite ran on 5199. It shoots every page in turn and reports each page's height in views, the screen's character count, sideways scroll and overlapping cards.
- The engine was unchanged except for the facts' data fields (`TopicFact.kind/units/good/building/short/parts/more`, week/topics.ts). The bubble picker was as on the branch at de2bc6d9c. The coordinator is restoring the pre-D-1180 picker (D-1103 point 745) in parallel, so a typical week now has about 3-4 bubbles, fewer than in these shots.

## Result

**Before** (`shots/before-desk-week18.png`, `shots/before-phone-week18-top.png`): one page, 3118 px tall at 1366 (4.06 views of 768) and 5321 px on a phone (6.19 views); 2216 characters. Where it read as a spreadsheet or a wall of text:
- Every topic fact was a written sentence ("Ines Fallow: Lv 1 → 2 (Nature 1 → 2) · ❤ HP 51 → 77 · ⚔ Power 6 → 7"; "Clothing unmet for 5 mercs: Edda Ember, Ines Blackwell, Ying Choi, Zed Ironside, Ines Fallow"; "Water runs out in a week or two: 0.6 left, 1.9 fewer a week").
- Repeated rows: four "Name: Morale a → b" lines, two "Out of X." lines, the skill-ups again as a list.
- The Skill XP block was a table: name, "on the quest: Raid the watchtower", then pill text.
- Each bubble took a full row with a 104 px face (eight of them), so the cards were mostly talk.
- The week's outcome was a small chip at the top right. The animated scenes and the work tiles, the fun part, sat at the bottom of a four-view scroll.
- The decay was a sentence line ("decayed: 0.3 vegetables, 0.1 stone · inflation −2 gold").

**Round 1** (`shots/round1-desk-week18.png`): the banner and tiles row, the ledger of chips, three pages with Next week beside them, facts drawn from their data, trays, and bubbles under their own fact. The week's page came to 1.80 views. Rough spots: the banner's pay chip overlapped the "Victory" word; tray tiles were too narrow for "Ines Blackwell 7.5 → 10.9"; the out-of-stock tray was labelled "out"; the XP page was still the Skill XP table; on the phone, the Morale tile sat alone on a row and the page tabs wrapped onto two lines.

**Round 2**: the pay moved beside the outcome word; trays got wider tiles with wrapping chips; "Ran out"; the XP page became a card per unit; phone tiles went to 3 columns and the tabs to one row. Seed 6 week 34 (six rungs) then showed that a rung row repeated its ◆ ("◆ ◆ 34"), that the Morale tray tiles were tall (face, name, icon, number stacked), and that the 6-merc Clothing row took two rows of 72 px faces.

**Round 3**: a fact whose label carries its icon draws no separate icon; the swing tray drops its 🙂 (the tray's head says Morale); units named by a fact show as a hand of overlapping faces with the names in one line. The phone tabs drop their icons so the three labels fit one row. The out stamp moved to the tile's corner, clear of the good's name.

**Round 4** (D-1103 point 751, received mid-run: "for the end of week, in addition to things like "+4.4" leadership exp, also tell us the percentage"): each skill gain now also shows its share of the level's need ("+0.7 +8%"), and each bar its fill ("8 / 9 · 94%"). The merc XP strip shows the same ("+1 +11%" and "94%" under the bar), and so does the text UI. The gold tile counts up from last week's gold.

**After** (rounds 4-5): `shots/after-desk-week18-the-week.png`, `shots/after-desk-week18-at-the-base.png`, `shots/after-desk-week34-xp.png`, `shots/after-desk-week34-six-rungs.png`, `shots/after-phone-week18-top.png`.

| week 18 (seed 3) | before | after |
|---|---|---|
| desktop, views of 768 | 4.06 (one page) | The week 1.77 · At the base 1.19 · XP 1.31 |
| phone, views of 860 | 6.19 | The week 3.67 · At the base 1.91 · XP 2.15 |
| characters on screen | 2216 | The week 1390 (header included) |

Week 34 (six rungs, the heaviest seen) is 2.43 desktop views on The week. No sideways scroll, no overlapping cards and no console errors at either width.

**Fact checklist** (every fact on today's screen, and where it is now; ✓ = visible in the open or on a labelled page or drawer one click away, never only in a tip):
- ✓ Week N: the head.
- ✓ The quest's result and where it was: the banner (outcome word, title, place and where; the title was tip-only before, now open), plus the quest's pay.
- ✓ The week's events: chips in the head.
- ✓ Gold now, its change, what it was: the gold tile. ✓ Inflation: the decay chips (🪙 −2 inflation).
- ✓ Prestige held, its change, the gauge, free: the Prestige tile.
- ✓ Mean Morale before → after, ▲N can level, the Morale drawer: the Morale tile. ✓ Terror: its tile.
- ✓ Each good's net change: ledger chips (▲/▼, the parts in the tip as before). ✓ Decay by good: ledger chips.
- ✓ XP this week (faces, +N, bars): the XP page. ✓ Skill XP per unit and skill (gain, sources, bar, level-up, the stop's note): the XP page, a card per unit.
- ✓ Each topic section's title and key number.
- ✓ Each topic fact, as data (the full sentence also in its tip): level-up (name, Lv a → b, skills a → b, ❤ HP, ⚔ Power); held (Lv N held, has / needs); demoted (Lv a → b, the Morale; "until it rises" in the tip); skill-up (name, skill, a → b); rung (◆ at, standing and whether new, 👥 limit, reward, detail); box rung (its line); next rung (◆ at, reward, to go); quest (outcome, title, pay); find (its kind and star, the whole line small); MVP (name, part); hurt (name, injury); no Job; made nothing (building, why); patient (resting in the building, injuries left); healed (injury); out of a good; need unmet (the need, faces, names); hunger or thirst (need, streak / leave-at, leaving); runs low (left, ▼ a week); Morale swing (before → after); joined (stars); left (name, cause); on loan; request done (client, result); Market buy; relationship notice (its line); built or raised (building art, which); the event (title open; the story behind "📖 the story", the one fold, being long flavor); season.
- ✓ Every comment bubble (name, line, colour, the held red): under its own fact or under the card's facts.
- ✓ The week's scenes and the work tiles: the At the base page.
- ✓ The Inn's result, the news lines (leave, death, contract, no medicine, treatment): open above the pages.
- ✓ The routine notes (📜 N): a button in the head opening a Drawer (was a details fold).
- ✓ The week's popups, Next week (and its wait state), Rest: unchanged; Next week sits beside the page tabs.

The text UI is unchanged: it prints each fact's `text` sentence as before (`sectionLines`).

## Verdict

The report reads as a results screen. The outcome banner comes first, then tiles, chips and faces, and the sentences sit in tips and the text UI. No fact was lost, and one (the quest's title) moved from the tip into the open. Pages cut the scroll from four views to under two on a busy week. The nine principles in ui-language.md section 11 generalise to every screen. Built as D-1184.

## Next

- Most of the remaining height on The week is the bubbles and the Needs card. The restored picker (D-1103 point 745, about 3-4 bubbles a week) should bring a typical week near 1.3 views. Check it after the merge.
- A week with many rungs (six here) still makes a tall Prestige card. If such weeks turn out common, the rungs could become a tray of medal tiles.
- The relationship notices stay sentences: they come from `r.company` as text. Giving them data (the two faces and the bond's stars) would finish that card.
