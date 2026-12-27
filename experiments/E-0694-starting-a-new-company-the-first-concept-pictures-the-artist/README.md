---
id: E-0694
title: "Starting a new company: the first concept pictures, the artist's own ideas"
date: 2026-12-27
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: What does the artist make of the new-company screens when only the feel of our screens and the player's job are given?
verdict: "All accepted (point 2954): the title screen, seven steps, the opening story."
decisions: [D-1103]
commit:
---

## Question

The designer asked for the artist's own first ideas instead of rough layouts (D-1103 point 2928). They pick what to go on with; nothing here is accepted.

## Setup

`make.py` writes the prompts (`prompts/`) and the attached boards (`raw/ref/`): four accepted screens on one board for the feel, and our own people. What stands on each screen is fixed (docs/design/new-company.md); layout and idea are left open. `draw.sh` draws on the Codex subscription, 1672 x 941 as our other painted screens, about two minutes each, six at once. Seven screens, each made of paper and print (`-paper`) and as a place in the world (`-scene`); creating from scratch also gathered round the person (`-person`). `page.py` puts them on the page's "Concept art" tab, `look.mjs` checks it.

## Result

Page: https://claude.ai/artifact/Ubza5EGwZfcpsx8UPqNzMX. All 15 drew at the first try; four had one figure who could read too young and were mended by an edit (`-2`), checked by a cheap reader. The designer picked 1B (as the last page, without dice), 2A, 3B, 4B (the idea, not its interface), 5A (with more facts), 6A, 7 either (point 2941).

**Round 2.** `start-scene-3` (no dice; the first edit left two), `comp-paper-2` (all facts). 4B as a clickable mock on the real rules: `mock/make.{html,css,js}`, pictures by `mock/assets.py` (72 people, 152 woodcut icons of E-0670, the empty room `make-room`, one coin), put on the page by `page.py`, checked by `look2.mjs`: 1,500 random presses never buy below 0, limits of 3, 3 and 1 hold, eight skills and seven traits fit. Fourteen skills at 160 points run 46 px over the sheet.

**Round 3 (point 2943).** `start-scene-4`: a ribbon "Your avatar" with the crown of the icon set. Three title screens, `title-fort`, `title-folk` (`-2`, `-3`: two figures made older), `title-print`; prompts name the game's name, five choices and the last game on a card.

**Round 4 (point 2946).** The title screen is `title-print` (picked). The last page redrawn as paper and woodcut, `start-print` (`-2`: the flag blue and gold); a cheap reader found it the one page apart from the set. `flag-paper-3`: emblems, pots and die as woodcuts. The opening story: `intro-misfits`, `intro-paid`, `intro-captain`, texts Claude's.

**Round 5 (point 2952).** `intro-misfits` picked for its style; `-2` has the vaguer text but a redrawn woodcut; `-3` (`join_intro.py`) sets those words under the picked woodcut.

**Round 6 (point 2954).** Name and flag back to `flag-paper-2`. Everything accepted.

## Verdict

Accepted: `title-print`, `scen-paper-2`, `roll-scene`, `make-scene` (the idea; `mock/` is the interface), `comp-paper-2`, `home-paper`, `flag-paper-2`, `start-print-2`, `intro-misfits-3`. Saved as `docs/img/concept-art/screens/title.jpg` and `start-1` to `start-8`.

## Next

Nothing here. The next key screens: concept-art.md section 7.
