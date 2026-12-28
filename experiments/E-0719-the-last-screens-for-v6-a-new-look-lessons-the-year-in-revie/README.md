---
id: E-0719
title: "The last screens for v6: a new look, lessons, the year in review, the calendar, AI credit (concept art)"
date: 2026-12-28
status: done
type: lab
question: "What do the last screens of the designer's list look like: changing a merc's look, lessons, the year in review, the calendar, AI credit?"
verdict: "First tries only: every screen went to another session before it was judged (points 3384, 3403)."
decisions: [D-1103]
commit:
---

## Question

What is left of the designer's list (D-1103 point 3308), after the fights (E-0716) and leaving on a quest (E-0717). The designer, 2026-12-28: "go ahead and concept art the rest."

## Setup

Whole screens, 1672 x 941, on the Codex subscription (`draw.sh`, $0), each an edit of an accepted screen so that the frame, the lettering and the people stay; prompts in `prompts/`. Haiku reads. `page.py <out>` builds the page.

**What v5 does:** six redraw buttons (a new look, its words only, the picture only; the same for the figures) and old beside new with every frame (`MercArt.tsx`); lessons: skill, trainer, target, both idle meanwhile, 10 XP a point of the trainer's work, up to the trainer's level (`Training.tsx`, training.md); the year in review: the year's five rarest memories on the new year's front page (`reviewLines`); the calendar: the year in season bands, past weeks with their headline, coming ones with what is announced. AI credit does not exist: D-0247, D-1217 ($10 buys about $4 of provider spend), D-1227 (the balance always on screen, no expiry, no refunds, a failed call is free), FT-086 (a switch for each kind).

## The screens (*Claude's* design, to be judged)

| Screen | From | What is on it |
|---|---|---|
| `look-1` Change the look | `merc/unit-page-1` | v5's six buttons made two columns, Portrait and Figures: lines to edit, "New idea" (the AI writes the lines), "Paint" / "Draw"; "Surprise me" does all; each says its price |
| `look-2` Old or new | the same | both portraits large, the same six figures under each, keep one |
| `lesson-1` Set it up | the same | 1 skill, 2 teacher, 3 goal on one bar that ends at the teacher's level; the weeks; who stops working |
| `lesson-2` It runs | `screens/building-16` | teacher and pupil on the hall's floor, the progress over the pupil |
| `lesson-3` It ends | `screens/build-1` | a printed sheet: the new level, both free again, teach on |
| `year-1` Year in review | `screens/paper-2` | a special edition: the greatest moment, four more along the year, numbers, Merc of the Year |
| `calendar-1` Calendar | `screens/paper-1` | four season bands of four weeks; past weeks with a keepsake, now in gold, what is known to come |
| `credit-1` to `-3` AI credit | `screens/dialog-4`, `dialog-2` | what is left and what the week used, a switch a kind; three sizes at one rate; run out |

- **Raising a skill's star needs no picture:** it is an item's work since D-0632, and the Inventory's mock plays it (`inventory-guide/03-star-used.jpg`, pt 3272).
- **Credits as numbers (*Claude's*):** 1 credit = 1 cent at the shop, so $10 = 1,000; a whole new look about $0.055 of spend (D-1227) = 14, the portrait 6, the figures 8; a copy's $2 allowance = 500. The word stays "AI credits"; its sign is a bottle of violet ink.
- **The year:** base.md says 12 weeks (3 a season); the accepted papers (pt 2053) show four weeks a season, and the calendar follows them. **Open for the designer.**
- *In the pictures only:* the numbers, names and events.

## Result

Page: https://claude.ai/artifact/CwrTd3mJZh6bN8vhW5fDmH (slug `60bd2b45-5095-4642-90f4-9d85c6679088`), a tab a picture. Point 3367.

**Round 1: ten pictures,** 68 to 146 s each, waiting for the designer. Haiku: every word and number right in all ten, everybody a grown adult, nothing garbled or cut off, 7 or 8 of 10 as finished screens. Two were mended by a second edit: `credit-1v2` names its column ("Used this week"), `lesson-3v2` names the skill ("Nature"). Weak points it named: the calendar's numbers have no word "week"; the six small figures under each portrait of `look-2` are small (the magnifying glass is there for them).

**`look-1` and `look-2` are handed over (point 3384):** another session makes the screens for changing a merc's look; this experiment goes on without them.

## Verdict

Handed over whole (point 3403): "other screens are done by a separate sesson". The ten pictures are free to use as a start; none has been accepted.
