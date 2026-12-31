---
id: E-0777
title: One screen for every list of people in v6: cards or rows, a card of its own kind for mercs, thralls, captives and the retired
date: 2026-12-31
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one screen serve mercs, thralls, captives and the retired, with cards by default and rows as today, and what does each kind of card look like?
verdict: "Yes: one card in the code with a paper for each kind, in three menus, cards first and the accepted rows beside them; both paintings accepted (D-1103 point 4186)"
decisions: [D-1103]       # points 4173, 4176, 4180, 4182, 4186
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 4173, the designer: "make them all have cards and rows ui, with cards on by default ... on card, its customized card per type of character ... so that way v6 just need to implement once and usable in all of these." Their word settles it.

## Setup

No drawing. The Roster and the captive list are the accepted mocks (E-0773 `raw/play`), patched by `mock/build.py`; `mock/cards.js` and `cards.css` add the cards; the Mail Room is E-0776's. Figures: v6's own sprites; rooms E-0691; signs E-0685. `nice python3 mock/build.py [code]` builds `raw/play/`; `node mock/look.cjs roster 'roster+[data-tab=thrall]' captives roster#rows` shoots and measures, `node mock/page.cjs` clicks through (both through `../E-0674-*/heavy.sh`). Page: https://claude.ai/artifact/3ArFW5iBnJ5utR417sEp2i (slug `11925299-915c-48a3-a4a0-c9da9d21b267`). The first round, one screen with five tabs and headings on the cards: `raw/old/`.

## Result

Round 2, after point 4180. *Claude's, to be judged, where the designer did not say it:*

- **Three menus, one card in the code (`pcard`):** the Roster (Everybody, Mercs, Thralls; never captives or retired), the captive list, the Mail Room. "Cards | Rows" in the bar, cards first; the rows are the accepted tables, untouched.
- **A card has everything its row has:** strip, level, name, people, XP, weeks to recover, workplace or where they are, traits, attributes, skills with stars, Morale or Terror, relic (at the picture's lower left), hurt, AWAY / BUSY / SOLD. A captive's: how it stands, training with its weeks, price or the request that pays more, whether it is marked for sale.
- **The picture needs no drawing:** the unit's own sprite at work in their room; no job, resting in the Common Room; a captive in the Prison.
- **A press on a card opens it at the right,** the accepted card there, unchanged (mercs and thralls: Open; captives: Sell, Let go, Make a thrall, Win over), on the kind's paper.
- **Told by the look alone, and only at the edges (point 4182: light plain paper under every text, no boxes round the fields):** merc, a white form with a blue printed frame and a paper clip, the workplace stamped on; thrall, a brown rim with a corner cut off and holes along the foot; captive, a darker torn parchment edge, ribbon, the price on the wax seal; retired, the letter.
- **Six whole cards in the Roster,** four and a half in the captive list (its foot stays), nine to ten rows.

**Checks:** nothing leaves its card and no text lies on another; every button in `page.cjs` works. Haiku gave the likeness 4 to 6 of 10 before the paper became plain; the painting is to give the edges their real look.

**Painted (point 4184; accepted, point 4186):** `raw/pics/roster-1.png` (149 s) and `captives-1.png` (137 s), 1672 × 941 on Codex; prompts in `prompts/`, layouts by `mock/ref.cjs`, drawn by `draw.sh`; the brief says the layout is only a layout and to make it pretty. The style picture was E-0776's `letters-2.png` for the Roster, `roster-1.png` for the captives. Haiku read every attribute and skill number of the six Roster cards as in the mock; the captives' names, prices, attributes and words too. Prettiness 7 and 8 of 10. Left out by the painter: the AWAY stamp on Urgosh. Small: trait icons, stars.

## Next

Nothing here. For v6, in concept-art.md "Cards or rows": the figure stands out from its room (a glow, or the room darker), and a few small variations of each card.
