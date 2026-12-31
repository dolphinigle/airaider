---
id: E-0771
title: Captives become mercs and thralls in one week, with a time of settling in: the proposal
date: 2026-12-31
status: running
type: research
question: How does the new way of turning a captive into a merc or a thrall work in full, and what does it change?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer's rule is D-1103 point 4088, verbatim there. The page fills in what it leaves open.

## Setup

By hand, on paper. The page: https://claude.ai/artifact/CRV1MJhBTWGo7SKmHt3WbJ, source `page/index.html` (its two pictures are the accepted tier 1 rooms).

- **Work by level:** the core table's merc work, 1 to 38.5 (`P.captives.defiance`). A level 21 merc works 11; × 350% Effectiveness = 38.5, so four weeks is reachable, late.
- **Weeks, curve A (recommended):** 32 × 8^(−(level − 1) ÷ 20), up to the next whole week: 32 29 26 24 22 20 18 16 14 13 12 11 10 9 8 7 7 6 5 5 4.
- **Curve B:** 32 − 1.4 × (level − 1): 32 31 30 28 27 25 24 23 21 20 18 17 16 14 13 11 10 9 7 6 4.
- The game takes the highest row the teacher's work reaches; under 1 it is 32.

- **Stars and traits (point 4089):** weeks = the row's whole weeks × (1 + 25% × (stars − 3)) × (1 + the traits' sum), up to the next whole week, at least 1. Work lost = 50% × (1 + sum), mood = −20% × (1 + sum). Each sum is held between −75% and +75%. The two trait tables: `WAY` in `page/index.html`. By the roll of 1 to 3 personality traits, about half of all people have no trait on a given one of the three (40,000 rolled).

## Result

*Claude's, asked on the page:* the curve; a mood of −20 points (a divorce's); the half counts for work only, not for fights, skill checks or XP.
*Claude's, stated on the page:* needs a bed or a cell as today; toggles count in a conversion week too (against 1428); names "Newly converted", "Taken prisoner", "Lost their freedom"; the goals by the designer's sketch (point 4088): three for each way, five of them new (56 in all, 208 points); the "Build" step kept as first step (3044), "Give a thrall a job" taken out; all 15 captive and thrall goals stand on the page.

## Next

**Once accepted, remind the designer of the events that make the recovery longer or shorter (v6-todo C59).**

On the designer's yes: goals (E-0696 `paths.py`, then `doc.py`), five goal pictures and decorations (not proposed yet); Captives.md, Training.md, Needs.md, Work.md, Week.md, all-words.md, v6-rules.md, v6-screens.md, captives.md, mercs.md, events.md (conversion effect), epithets.md (Count to Ten), concept-art.md's note, balance.md; v6-todo C58 out.
