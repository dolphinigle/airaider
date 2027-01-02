---
id: E-0799
title: The start of a company for the game: the painted pages without their words, for v6's live text
date: 2027-01-02
status: done
type: lab
question: Can the accepted paintings of the start (E-0694) be the pages themselves, with live words in their blank places?
verdict: Yes. Seven pictures, one drawing each; the game lays words, buttons and cards into the blank boards.
decisions: [D-1103]
commit:
---

## Question

The pages of a new company are accepted as paintings. Text in the game has to be live (languages, names), so the same paintings are needed with every word, button and card taken off.

## Setup

`draw.sh <id> <size> <reference>`: one picture on the Codex subscription, the accepted painting (`docs/img/concept-art/screens/`) as the only reference, the words in `prompts/<id>.txt`. They say what stays, what goes, and what is behind it. The home page's map is asked for in flat magenta and made clear, so that the real world map lies under it.

## Result

`title`, `story`, `roll`, `home`, `flag`, `begin`, `opening`: as WebP in the assets repo, `v6/start/`; the PNGs in `raw/pics/`. Where the blank places lie, in points of 1920 x 1080, stands in the code of each page (`v6/apps/game/Screens/Start`). `opening` has one traveller with a handcart in place of three, because a company begins with one (D-1103 point 4403; *Claude's*).

## Verdict

One edit of the accepted painting is enough for a page. To draw one again: remove its PNG, run `draw.sh`, convert, and check the blank places against the page's code.

## Since then

- **2 January 2027: the title was mended** (six people had wrong arms): `v6/start/title.webp` in the assets repo is folder 4's. To draw from it again, take `raw/pics/title-mended.png` of E-0798, not `title.png` of this folder.
