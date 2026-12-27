---
id: E-0703
title: "The general dialog for v6: one look for a question, a menu, saves, options and a name, as a clickable mock"
date: 2026-12-27
status: done
type: lab
question: Which one look serves every small box that opens over a screen in v6?
verdict: works: one plain sheet between two carved strips; six carvings by purpose, red, gold or blue by mood; five paintings accepted (pt 3104)
decisions: [D-1103]
commit:
---

## Question

Load, save, options and all small questions share one general dialog (D-1103 points 2567, 3093). Which look, and does it hold for each kind of box?

## Setup

Page: https://claude.ai/artifact/5W8c26qaB9Se7jRSjo2oDm (slug `2475cf59-bd75-47c4-b402-6643d251d8e4`). Mock: `mock/play/` (boxes in `game.js` `BOX`, looks in `LOOK` and `style.css` .A to .D); `mock/assets.py` takes accepted pieces only, `mock/pack.py` makes `raw/out/index.html`, `look.mjs` screenshots every box in every look, checks overlaps and plays it through.

The small boxes v5 opens, and what they become:

| Box | v5 | In the mock |
|---|---|---|
| A question with two answers | dismiss, let go, demolish, hire over manpower, lower the difficulty, use up an item, save over, load over, delete a save | the title asks, one line says what follows, two buttons that name the deed; red when it cannot be undone |
| One answer only | a file that is no save | the same with one button |
| A list | save, load, autosaves | rows with a picture of the fort, name, week, gold, mercs |
| Settings | the settings drawer | Options (the title screen's word): one line each |
| A name to write | company, save, epithet | one field, a die for another name |
| The menu | v5 has none, all in one drawer | Continue, Save, Load, Options, Title screen (*Claude's*) |

Looks, round 1 (all *Claude's*): **A** two carved strips; **B** a sepia woodcut on top; **C** the name on a red carved board; **D** a letter with a wax seal.

## Result

**Round 1: A, two carved strips** (point 3097: "two carved strips is best for sure."), and no woodcut on it, those are for custom boxes (point 3098). The question was painted with the End week strips (83 s).

**Round 2 (point 3100): a carving of their own, coloured by the mood.** Six on one sheet (`strips.py`, 86 s; `cut.py`, `looks.py` from E-0678): magpies, pointing hands (the old mark for "note this"), town criers, trumpets, a dragon, leaves; red, gold, blue. **All six stay (point 3102):** which one depends on what the dialog is for (`CARVE` in `game.js`), and the three colours are settled.

**Round 3: five paintings** (`prompts.py`, `paint.sh`): a red question, a gold one, Load over the title screen, Options, the menu; 71 to 107 s each. **Accepted (point 3104: "yes").** Behind Load and Options the accepted screens stand again (`behind.py`: the artist had written "END WEEK" and added a moon). Saved: `docs/img/concept-art/screens/dialog-1..5`, `dialog-strips/`.

`plan.mjs` makes the plans, `draw.sh` paints them (1672 x 941, Codex): the question first, then Load, Options and the menu.
