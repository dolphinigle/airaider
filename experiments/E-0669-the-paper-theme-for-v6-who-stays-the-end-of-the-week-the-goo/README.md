---
id: E-0669
title: The paper theme for v6: who stays, the end of the week, the goods list and the small Prestige steps on paper
date: 2026-12-25
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Do the screens the designer wants on paper (D-1103 points 2496, 2497) work there with their settled content?
verdict: Yes. Paper carries every one of them; a brown woodcut lies behind the facts where nothing is greyed out, a small wood carving marks each row of a list. # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

"i think our game "theme" is paper for ui" / "in paritcular, the "choosing who to recruit" page should be redone to be paper, and made similar to the unit page" / "but 119-121 should be paper" (points 2496, 2497). What each screen shows stays as settled; only the look changes. The designer's word on each settles it.

## Setup

Working screens in `mock/play/`, one page: https://claude.ai/artifact/L4we8vZU3cTgYLPssDck28 (slug `9a6a8a03-f258-4d9e-996e-59353b941345`). Build, in this order: `mock/people.py`, `mock/week.py`, `mock/goods.py`, `page.py`. Needs E-0663's `mock/art.py`, E-0636's `mock/build-img.py` and E-0662's `raw/play-art` once. The look: [art-on-paper.md](../../docs/design/art-on-paper.md).

## Result

**Who stays** (`stays.html`, `#captive`, `#marked`, `#full`): the unit page's own left side and facts (its CSS and code are taken out of E-0663 by `people.py`), the list of everybody waiting where Morale stands there. E-0650's forty people with v6 pictures.
- **A row** starts with a slice of the woodblock strip, so its pattern tells recruit or captive and its colour the rarity; the kind's painted shield stands at the right.
- The list is a sheet of its own with its own filters (point 2505).
- *Claude's:* height and body type are on it as on the unit page; "Dismiss all" and the like are the list's first line, only while a filter is on; the attack stays; the drawing is at half strength under the list.
- Only the wolfkin and the dragonkin women have their drawing yet (FT-127), the others plain tinted paper.

**The end of the week** (`week.html`, data and pictures from `week.py`): the first redraw, in the Terror page's look with a layout of its own, was refused for not matching the accepted concept art (point 2513); now panel by panel the layout of `screens/week-1`, `week-2` with E-0636's data and comments, on paper, with the Terror page's ink, icons and drawing. Three versions of one code (point 2505): `#merc` one sheet, `#merc,papers` three sheets and a strip, `#merc,many` a sheet for each panel; `#thrall`, `#calm` likewise. A full week first closes up (`.tight`), then drops comments, then graphs, then later shortages.

**The end of the week as concept art** (points 2517-2523; `draw.py` `SCREEN`, `EDGE`, `a2`): the split layout with the accepted unit card. Three kinds of paper were drawn (`dr-scr3-*`: a handmade sheets, b printed borders, c real things); **A is picked**, b and c are too busy. `dr-a2.png`, A with the woodcuts moved, kept them in room of their own and lost the quest's painting. So the screen was drawn afresh from the mockup (point 2527, `BEHIND`): `dr-a3.png` one brown ink, `dr-a4.png` three pale inks; `dr-b3.png`, `dr-b4.png` the same with Morale and the level-ups mended. **Accepted: `dr-b3.png`, brown (point 2529),** saved as `screens/week-1-merc-company.jpg`; the real game prints the woodcuts fainter. `dr-sheets.png`: A's sheets, empty, for the working screen. Not used: `dr-scr-*`, `dr-scr2-*` (the rounds before), `dr-left-c`, `dr-right-c` (the same change on c, drawn before the pick). For the working screen, not in it yet: the accepted card empty in nine colours (`dr-card-whole`, `dr-card-half`) and thirteen woodcuts (`dr-w-*`).

**The merc selectors on paper** (point 2530; `draw.py` `SEL`, `merge_sel.py`): the panel that lists people in `screens/quest-2-assignment.jpg` and `relics/relic-page-1`, `-2` is a handmade sheet with a faint brown woodcut (a company marching out, a treasure room). Drawn as edits of the accepted pictures, only that panel set in: `raw/pics/sel-{quest,relic1,relic2}.png`. **Accepted (points 2534, 2538) and saved** over the old pictures. The first relic lists lost their colours, which carry meaning, so they were drawn again with every row spelled out (`sel2-*`): a thrall's row on a pale slate-blue wash, the portrait's frame in the person's rarity, the main skill in a gold frame, the skill the list is sorted by with a dark outline. Then one woodcut behind each whole list and one behind the big card (`sel3-*`, brown, not used), its ink by rarity (`sel4-*`; its middle card stays). **Then, points 2540, 2541: both lists plain, a wood carving a row** (`sel5-*` with magenta place holders, `strip_sel.py` sets the real strips in); the relics' carving: `wb-relic`, cut by E-0663 `mock/strips.py`, `halves.py`. The goods list has `dr-w-store2` behind its top row (point 2543).

**The goods list, accepted (point 2504; since point 2536 on plain paper, its drawing clashed with the greyed-out goods)** (`goods.html`, `#hidden`): the accepted list's place and size over the fort, which stays dark. v5's 122 goods by maker, the icons the real ones; what runs out or is out also stands in one line at the top; the eye button hides the locked ones (as on Morale); a press opens the good: who makes it, who uses it, the weeks left. The numbers are an example.

**A small Prestige step, accepted (point 2509)** (`step.html#1` to `#20`, `-two`, `#all`): the first, a note between two violet strips, was refused (point 2506); now a printed sheet for each of the twenty Prestige tiers. The list of what is on each is `TIER` in `draw.py` (`raw/pics/dr-step-*`, $2.16 for the twenty); the middle two thirds stay plain, measured: under 1% ink where the content stands.

**Checks:** `mock/look.cjs` (`people`: all forty, nothing cut or overlapping), `look2.cjs [weeks] [from,to]` (23 more weeks of each company, one sheet with mercs and a sheet for each subject with thralls: nothing cut or overlapping), `look3.cjs`, `look3b.cjs`, `contrast.cjs` (every kind of text at least 5 to 1 on its ground).

## Verdict

All of it is accepted: the end of the week as concept art in brown (point 2529), who to send and the relic page (points 2534, 2544, 2549), Who stays with its list on a separate sheet (point 2549), the goods list on plain paper with a woodcut behind its top row (points 2504, 2536, 2543), the Prestige step with all twenty papers (points 2509, 2550). Saved in `docs/img/concept-art/` (`screens/week-1`, `quest-2`, `fort-2`, `fort-6`; `relics/`; `opening/stays-1..4`; `prestige/step-*`, `prestige/papers/`), notes for the v6 implementor in [concept-art.md](../../docs/design/concept-art.md), the build is FT-131.

A carving on the small square of a carried relic was tried and is out: carvings are for horizontal cards (point 2551).

**Lesson:** a drawing goes behind the facts over the whole paper, never beside or below them in room of its own; it goes only where nothing is greyed out; in a list one small carving at each row's end does more than any picture behind it.

## Next

**The end of the week on clean paper (2026-12-27), waiting for the designer:** "once this done we gonna go back to end of week report (the one after the week) and fix the concept art, its too dirty with woodchip iirc". By the woodcut guide (`docs/design/woodcuts.md`) paper behind facts is clean. `screens/week-1` painted anew with only the ten drawings gone: `prompts/week-clean-1.txt`, `draw.sh`, `raw/pics/week-clean-1.png` (Codex, 114 s). Page: https://claude.ai/artifact/UnTQ26kA8gYvJ3n5CXHjei (slug `e0ff7b2a-f1d3-4bb5-85ab-3aa32d4db233`, folder `airaider-splash/pages/weekreport`). Once accepted: the same for `week-2`, then both saved over the old ones and concept-art.md's notes changed.

**Round 2 (point 2906):** three sepia murals of this screen's own (`prompts/mural-tavern`, `mural-workshop`, `mural-dorm`; about a minute each) stand in the free places: under Morale's graph (made lower), beside Sigrid and Halla, beside the merc held back (their things moved to the left). `mock/clean_plan.py` puts the plan together, `prompts/week-clean-2.txt` paints the page with the paper and straight edges of "End the week?" (127 s). The murals came out about 15 levels darker than the approved sepia: tone them when it is accepted (E-0690 `tone.py`). Page updated; waiting for the designer.

**Round 3 (point 2911), two versions, waiting for the designer.** *Separate papers* (`raw/pics/week-clean-3.png`, `mock/gold_version.py`, made in pixels from round 2): only the drinkers stay, toned to the approved sepia; a Background Woodcut (`prompts/bg-gold`: chest and scales) behind the gold, on the bare paper only, at 34%. *One big paper* (`raw/pics/week-one-1.png`, `mock/onepaper_plan.py`, `prompts/week-one-1.txt`, 132 s): sepia woodcuts part the groups as on the research screen; the merc held back stands beside Sigrid and Halla, which frees a band for a landscape.

The one paper came out wholly brown: the prompt's "one ink, no colour at all" for the woodcuts spread to the page ("the one paper is fine but why does EVERYTHING becomes speia lol"). Repainted (`prompts/week-one-2.txt`, `raw/pics/week-one-2.png`): the prompt first says the page is in full colour, lists what is coloured, then what alone is brown; the colours measured equal to the plan's. The designer: "its very good but idk how viable this is to implement since in the real game the places have varaible length"; "no just wait for concept art first. i wanna see if its good or bad first". *Claude's answer:* columns keep their width, each divider is a drawing of its own under a group, murals of a few heights fill what is left, none in a full week; about 15 to 20 drawings (a guess). A working mock of an empty, a normal and a packed week would test it, only if the look is liked.

**Round 4, modular (point 2915): "yes this is good, but i think this is impossible to do. need to be made modular".** A working mock from loose pieces, `mock/onepaper/` (`pieces.sh` draws nine woodcuts, `mock/onepaper.py` gathers the pictures, `node mock/onepaper.mjs` checks three weeks, `node mock/onepaper_page.mjs` makes the page). *Left:* fixed places; with thralls Morale is split with Terror, Obedience and Defiance under them instead of the drinkers. *Middle:* fixed; at most 4 (3 without thralls) new levels, 2 lone skills, 2 held back, 9 buildings, the rest behind "…and N more" (point at it or click). *Right:* a stack; each separator belongs to the group under it and goes with it; what is left at the bottom takes the largest woodcut that fits (forest from 120 px, gate when the column is empty). **When the right column is too full** (*Claude's* order): the shortages' speech goes, then shortages down to two, then the quest's speech. Checked: nothing sticks out or overlaps in a quiet, a normal and a full week.

**Round 5 (point 2921): only the right side is modular.** The designer on the mock: "yea we want it pretty. this one is less pretty than before." The mock stays as the test of the stack; the look is a painting again: `mock/right_plan.py`, `prompts/week-one-3.txt`, `raw/pics/week-one-3.png` (112 s): left and middle as in the liked `week-one-2`, a straight vine without branches, and on the right a cart band, a log band and a forest that stand alone. Waiting for the designer; then the thrall week the same way.

**Round 6 (point 2924):** new pieces as wide as the column (`prompts/thin-*`: 24 to 33 px high at 490 wide; `low-forest`, `low-land`), `mock/thin_plan.py a|b`, `prompts/week-one-4a.txt` (middle grown) and `-4b.txt` (middle loose, like the right).

**Round 7 (point 2926): the middle in pieces, every woodcut in one hand.** The mismatch was real: the left's lines were about twice as thick, its leaves broad. One drawing of all ornaments at once (`prompts/hand-woodcuts.txt`) had one line but lost the places and the thinness. What worked: the left column alone (`prompts/hand-left.txt`), with the thin pieces shown AT THE SAME SCALE as the style (`mock/left_hand.py guide`), then `mock/left_hand.py plan` and the page (`prompts/week-one-5.txt`, `raw/pics/week-one-5.png`). Measured on the painting: lines 2.5 to 3.2 px and ink 175 to 189 (red) in every woodcut, left, middle and right.

**Round 8 (point 2929): the left border bare.** "dont have the decoration on the LEFT border it makes it too busy": the vine down the left edge and the one along the top are gone; the left has its two separators and the drinkers, now three and large (`prompts/tavern-three.txt`; five in that low strip were tiny and dense). `prompts/week-one-6.txt`, `raw/pics/week-one-6.png`.

**Accepted (point 2932):** "yes it looks good. save it as the concept art for that." Saved as `screens/week-1-merc-company.jpg`; how to build it: concept-art.md, "The end-of-week screen". Asked for with it: the title "like a medieval report" and a Next Week button that is not out of place. Three of each (`prompts/title-*`, `button-*`, `titles.sh`), set into the page by `mock/titles.py`; title 1 and button 1 are saved (point 2934).

**The thrall week (2026-12-27), waiting for the designer:** "then yes draw the thrall week as concept art too". Week 57 of the old picture in week 1's places. New pieces: `thin-chain-2` (the first, `thin-chain`, was too thin) and the scribe's `title-57`. `mock/thrall_plan.py` + `mock/thrall/index.html` + `mock/thrall_plan.mjs` make the plan (`raw/plan/week-57.png`) out of the accepted page's own woodcuts, icons and tiles; `prompts/week-57-1.txt` paints it with `week-t-aa` as the example; `prompts/week-57-2.txt` mends the grounds behind Corr, Varn and Kass (purple would mean a rank they have not), Orsa's tusks and Ember's horns; `mock/titles_57.py` sets in title and button: `raw/pics/week-57-final.png`. Haiku against the plan: every number, word and person right. *Claude's:* captives' price and weeks stand beside the face, not under it. On the explicit yes: save as `screens/week-2-thrall-company.jpg`, then concept-art.md's row, the directory (line 129), now/4.md.

Not done: the working end-of-week screen (`week.html`) still has its older look, not the accepted picture's sheets and woodcuts; papers for tiers past 20.
