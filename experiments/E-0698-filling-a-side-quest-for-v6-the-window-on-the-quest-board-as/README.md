---
id: E-0698
title: Filling a side quest for v6: the window on the quest board, as a mock and a painted page
date: 2026-12-27
status: done
type: lab
question: How does the player fill a side quest from the quest board?
verdict: "With the game's usual unit selector, sliding in from the left edge of the board, everything irrelevant dark. Accepted (point 3024)."
decisions: [D-1103]
commit:
---

## Question

Item 7 of the key list (D-1103 point 2879). The designer: "then yes do the side quest window". Settled before: the notes stand above the map (point 2169), the squad screen has nothing of side quests and a small window over the board fills them (point 2173; E-0641's mock 1). E-0697 added: a panel over the screen in use, never a new screen, and nothing said twice (points 2971, 2975).

## Setup

What it holds is v5's (`FillPanel` in `Fetch.tsx`): each merc a loan could take with their level, pay and the job they leave, each captive that fits, trained or not, the delivery, the reroll for 10 gold. From v6's rules: all of it is paid at End week and can be taken back until then (FT-114).

`python3 mock/assets.py` gathers accepted pieces; `mock/index.html` is the working mock over the accepted board (`#loan`, `#cook`, `#orc`, `#beer`); `node mock/plan.mjs` makes `raw/plan/*.png` and tries the presses; `draw.sh` has the artist paint the whole page (`prompts/loan`; Codex, 1672 x 941, no money).

- **A sheet over the map, under the notes.** The map is the part of the board not needed for this (point 2169: "just cover the (usesles) map"). The notes stay live: a press on another changes the sheet, a press on the same one closes it. It is as tall as it needs, two rows of four at most; more scroll.
- **It repeats nothing of the note** (who asks, what for, the weeks): only who or what can fill it, best pay first.
- **One button, its verb by kind:** Send, Hand over, Train first, Deliver. The best is picked already. Afterwards the note has a tick and the face; opened again, the button is Take back.
- *Claude's, to be judged:* all of the layout; the round medal with the building a merc is taken from; a delivery shows the stock and the weeks it lasts before and after. *In the pictures only:* names, levels, pays.

## Result

**Round 1** (https://claude.ai/artifact/GJqYudYsd9JCgVcAEsZsYt, slug `7bf6a4e1-b85f-4427-9504-6c391aeaf141`; `python3 mock/build.py <out> loan-2`): "Painted" and "Try it". `prompts/loan` -> `raw/pics/loan.png`; `mock/lay.py` keeps the accepted board and takes only the window and the picked note's glow; the painter gave all five medals the same house, so the game's own building icons were laid in by code (`medals.py`, gone with round 2; see git) -> `raw/pics/loan-2.png`. Haiku: words, numbers, seven grown people as in the plan, no seams, nothing cut off. In the mock itself the names were first covered by the faces (a button centres what is in it) and the faces' see-through ground turned black; both mended, checked again. Only the loan is painted; captives and goods are in the mock. Shown; waiting for the designer.

**Round 2** (point 3012): "the "who goes" for that unclear what happens if there are more no? probably best just make the pepople selector popup opens which is the usual seelctor thing with filters etc". The small sheet is out. A press on a note opens the squad screen's selector over the posters, left of the notes, so the picked note, the other three and the map stay in view (`mock/index.html`; its people in `mock/people.txt`, 26 mercs, filters and sort work, it scrolls). *Claude's:* it opens sorted by the asked skill; the pay is the one thing added to its cards, on those who can go; the rest are faded (too low, hurt, or on the squad with the seat's number); a press on a card sends them and closes it, a second press later takes them back, so no Send button; the reroll and the XP at its foot. Captives: the same with the captives in it, as tall as it needs. Goods: nobody to choose, a small sheet with Deliver. `prompts/pick` -> `raw/pics/pick.png`, laid into the accepted board by `mock/lay.py pick pick-1 490,48,1053,941` -> `raw/pics/pick-1.png`. Haiku: twelve cards as planned, all adults, no seams, the note whole. Same page updated. Waiting for the designer.

**Round 3** (point 3019): "dont put it at the cente.r make it scroll from left-to-right." / "or right-to-left" / "and darken the irrelevant ones". The selector is a drawer at the left edge that slides in and out (0.28 s and 0.2 s, *Claude's*); the board is dark but for the picked note, the other three can still be pressed; who cannot go is dark instead of faded. No new painting: `mock/drawer.py` moves the painted selector of `raw/pics/pick.png` to the edge and darkens -> `raw/pics/drawer.png`. Haiku: the right five cards dark and readable, edges and glow clean. Same page updated. Waiting for the designer.

## Verdict

Accepted (point 3024: "yes looks good. save and record them"). Saved to `docs/img/concept-art/screens/quest-6-side-quest.jpg`; notes in [concept-art.md](../../docs/design/concept-art.md), section 5.
