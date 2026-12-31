---
id: E-0777
title: One screen for every list of people in v6: cards or rows, a card of its own kind for mercs, thralls, captives and the retired
date: 2026-12-31
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one screen serve mercs, thralls, captives and the retired, with cards by default and rows as today, and what does each kind of card look like?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]       # points 4173, 4176
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 4173, the designer: "make them all have cards and rows ui, with cards on by default ... on card, its customized card per type of character ... so that way v6 just need to implement once and usable in all of these." Their word settles it.

## Setup

No drawing. People, icons, top bar from E-0776 (the Roster's), captives E-0723's, figures v6's own sprites, rooms E-0691, signs E-0685. `nice python3 mock/build.py [code]` builds `raw/play/`; `node mock/look.cjs merc thrall,pass captive retired merc,rows` shoots and measures, `node mock/page.cjs` clicks through (both through `../E-0674-*/heavy.sh`). Page: https://claude.ai/artifact/3ArFW5iBnJ5utR417sEp2i (slug `11925299-915c-48a3-a4a0-c9da9d21b267`).

## Result

*All Claude's, to be judged:*

- **One card, one row, one open page in the code (`card`, `row`, `open` in `mock/people.js`); a kind (`KIND`) is only its paper, its heading, its corner, its three facts and its buttons.** The same places everywhere: rarity strip, picture, level, name, people, stars, traits, attributes, skills; the corner at the upper right.
- **The picture needs no drawing:** the unit's own sprite, at work in their room; without a job, resting in the Common Room; a captive in the Prison; the retired in their new home (epilogue.md).
- **Merc, registration form:** printed blue lines, the workplace as a round stamp, all alike. **Captive, writ of sale:** old paper, the price on a red wax seal. **Thrall, two ideas:** a page of a rulebook in a leather cover, or a punched work card. **Retired:** the letter.
- **No buttons on a card:** a press opens it at the right, where the buttons are (as 4173 has it for the letters). In the rows a captive's two icons stay.
- **Tabs:** Everybody (mercs and thralls, today's Roster), Mercs, Thralls, Captives, Retired; a press on a skill shows who has it, best first. Six whole cards or nine rows fit.
- The away stamp stands on the picture.

**Checks:** nothing leaves its card, row or page and no text lies on another in any of the eight views; every button of `page.cjs` works. Haiku: registration form and work card read at once, the writ too; the rulebook looked like the form in another colour, so it got its cover and rings.

## Next

1. The designer's choice for the thrall, and their changes. 2. ONE painting with the new kinds side by side, in the letters' hand (Codex is nearly used up). 3. Notes in concept-art.md; the Roster's and captive list's notes then point here.
