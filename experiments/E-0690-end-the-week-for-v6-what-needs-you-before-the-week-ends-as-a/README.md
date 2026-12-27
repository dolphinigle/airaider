---
id: E-0690
title: End the week, for v6: what needs you before the week ends, as a clickable mock (concept art)
date: 2026-12-27
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: What does the player need to see when they press End Week, and what is too much?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer (D-1103 point 2879): "start with initial concept art for end of week? screen, pls check v5 for tings to include / and decide which ones are useful which ones are too much information / pls check other concept arts too". v5 has two screens for it, the Week Plan and the End Week popup; they become one.

## Setup

A playable mock from pictures that exist; nothing is drawn for it. `python3 mock/assets.py` gathers them (E-0687's cards, faces and paper, E-0670's icons, E-0669's woodcuts, the accepted fort and quests), `mock/play/index.html` is the mock, `node mock/shots.mjs [tabs]` takes the pictures and lists what overlaps or is cut off, `node mock/shots.mjs 0` plays it through.

**The test for each thing in v5's two screens** (*Claude's*): does it go wrong this week if the player presses now, and is it not already in sight on the fort behind or on the screen right after?

| v5 shows | Here | Why |
|---|---|---|
| No quest picked; squad not full | **Kept, the loudest** (point 945) | A lost week of quest |
| Somebody leaves this week | **Kept**, first, on red | Cannot be undone |
| Idle people, with faces and "Give jobs" | **Kept** (point 999) | They make nothing |
| Work no tile takes, "Buy all tiles" | **Kept** (points 999, 2165) | Fixed on the spot |
| Goods short for the needs, needs unmet with their Morale | **Kept, one line**: the worst three, "+27", "Buy all" with its gold | The list is the Market's |
| Need building empty; lesson paused; offers that vanish; Prestige that dims; thralls not held; over manpower; captive without a cell | **Kept small**, only when it happens, the line itself is the button | Rare, or less is lost |
| The quest: squad, win chance, injury, gold, finds | **Kept as pictures** | What the week is about |
| What comes next week | **Kept, one line** (point 1209) | |
| Everybody's face by what they do (Quest, Working, Teaching ...) | **Cut** | 133 faces late; the Jobs screen and the Jobs layer show it |
| Every good made, used, net and after | **Cut** | The goods column on the fort, the end of the week after |
| Gold before and after, income, wages, treatment | **Cut** | The end of the week shows it; the coming gold is "not countable" (point 2675). Only gold that will not cover the wages would come as a line |
| Prestige before and after | **Cut** | In the top bar |
| Goods that last two or three more weeks; hungry for the first or second week; winter in some weeks | **Cut** | Not this week; the goods column marks them, the paper announces winter |
| The quest's level, number of fights and checks, chance to pass the checks, what going down costs | **Cut** | Decided on the squad screen |

**The form:** one sheet of paper with carved strips over the darkened fort, like "Smithy built!" (`screens/build-1-it-stands.jpg`). Left at most four big lines, the worst first, then small ones two a line. A fixed line goes away; **the layout is always the same (round 3)**: with nothing left the left side says "All is well" over a woodcut. End Week always works, and nothing says what the player should have done: only what will happen. What cannot be fixed on the spot opens its screen, and closing that comes back here.

Tabs: a busy week (the Jobs mock's middle company), late in the game (133 people), a calm week, no quest picked, a squad one short. Every number is an example.

## Result

**Round 1** (https://claude.ai/artifact/7RaaeK46gkiBgN6kbHAYGH, slug `3405607b-8d59-4124-ae23-35ee798182ba`; `mock/pack.py` makes the one-file page, in `airaider-splash/pages/endweek`). Point 2883: "looks good!" but for the side quest that ends.

**Round 2:** the side quest that ends as a fifth big line with its own button. Refused (point 2883): "side quest end should be like before, the "smaller" news", "its not actionable".

**Round 3:** the side quest that ends is a small dashed line without a button: who asks, what for (green = there, red = short), the gold. The calm week has the same sheet as every other ("the "calm week" is bad. the layout should always be the same, just say nothing or somethign there"): "All is well" over a woodcut. Page updated.

**Round 4** (point 2885): the faint woodcut behind the list goes; coloured ones cut from accepted paintings fill the empty places. Refused (point 2886): "colored woodchip bad here. pls think like newspaper on".

**Round 5:** the newspaper's brown engravings in thin frames, cut from `screens/paper-3`. A week without an event has only the engraving, no words: "the quiet one is particlarly bad because it looks like an event named quiet". The busy week goes to the artist (`prompts/page-1-busy.txt`, `draw.sh`).

**The busy week's painting** (`raw/pics/page-1-busy.png`, Codex, 80 s; the page's last tab): waiting for the designer. Haiku against the plan: "Bathhouse" is spelt "Batlhouse", the side quest's scroll became a face, the cloak seems to have three stars for four; all else matches. To mend with a repaint.

**The designer on the painting** (point 2888): "painted one is good." **Round 6:** three engravings of this screen's own (`prompts/eng-gate`, `eng-dog`, `eng-road`; Codex, about 75 s each) replace the newspaper's; shown, waiting for the designer. When the calm and late weeks are painted, the plan sent to the artist has empty frames, or these accepted engravings, and the prompt says which.

Refused (point 2889): "style is wrong", the newspaper's engraving is the newspaper's alone. **Round 7:** the same three scenes as Sepia Woodcuts, the Morale page's style (`prompts/wood-gate`, `wood-dog`, `wood-road`; about 60 s each), free on the paper without a frame; their ink toned to the one measured on the Morale page.

**Round 8:** on the sepia woodcuts the designer: "hmm, im thinking more of medieval style era mural? can you demo several mural styles for this?" One calm scene in six medieval styles, one brown ink (`prompts/mural-a` to `-f`: Bayeux Tapestry, Romanesque wall painting, Gothic manuscript margin, early block print, Nuremberg Chronicle woodcut, thousand-flowers tapestry; Codex, about 90 s each), on the page's tab "Medieval styles", each to be seen on the calm week. Waiting for the designer's pick. The picked style then replaces the style words of Colour and Sepia Woodcut in art-on-paper.md (both stay one style), with one coloured sample.

**Picked: E** (point 2892). The three scenes are redrawn in it (`prompts/goth-*`) and are in the mock (round 9); the style documents are finished (E-0692). At the artist: the busy week repaired (`prompts/page-1-busy-fix.txt`) and the calm week (`prompts/page-3-calm.txt`).

**Painted** (Codex, about 2 minutes each): the busy week repaired (`page-1-busy-fix`) and the calm week (`page-3-calm`, the plan's woodcuts named in the prompt as final drawings to copy). What the painter got wrong is mended in code: `tone.py` brings the woodcuts from a darker brown to the plan's sepia, `mend.py` sets "Batlhouse" right (the repaint kept it) and gives the calm week's cloak its fourth star. Final: `raw/pics/page-1-busy-final.png`, `page-3-calm-final.png`, on the page's last two tabs. Both differ from the plan in the same small things: a broken heart for the injury icon, gold leaves on the End Week board.

## Next

1. The designer's word on the calm week's painting; then late in the game painted if wanted, the accepted ones saved in `docs/img/concept-art/screens/` with their lines in concept-art.md.
2. Then, the designer: "once this done we gonna go back to end of week report (the one after the week) and fix the concept art, its too dirty with woodchip iirc": `screens/week-1-merc-company.jpg`, `week-2-thrall-company.jpg` (E-0669) without the faint woodcuts behind the facts, by the three kinds of woodcut (ui-language.md principle 12); content unchanged.
