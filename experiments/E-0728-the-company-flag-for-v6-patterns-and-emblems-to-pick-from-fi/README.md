---
id: E-0728
title: The company flag for v6: patterns and emblems to pick from, first a demo
date: 2026-12-29
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: How do about 100 patterns and 100 emblems become a flag the player puts together, and does it look good on the pole, as a banner and on the fort?
verdict: "Yes. 100 patterns by code, 100 emblems drawn six a sheet in white and coloured by code, 16 colours, a size slider 50 to 125%; accepted (D-1103 points 3623, 3624)."   # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

FT-143, v6-todo B4. The rules are settled (D-1103 points 2902, 2908): five picks, namely the pattern, the emblem, two cloth colours and the emblem's colour, from about 16 colours. The designer: "yup do B4. pls create an artifact then demo first" (point 3606). So first a demo with a few of each; the two lists only after it.

Page: https://claude.ai/artifact/UiN9uFqBUfdp8UQs9McABf (files `/mnt/work/airaider-splash/pages/company-flag`).

## How it is made (Claude's, waiting for the designer)

- **Patterns are code** (`flag.js`, `PATTERN`): each paints its second colour on a cloth of any shape, so one pattern fits the long flag and the tall banner, in every colour, sharp at any size, with nothing to draw. 18 in the demo.
- **Emblems are drawn, six on a sheet** (`prompts/emblems-1.txt`, `-2`; Codex, 1536 x 1024, 47 s a sheet, free): white with pale grey shade and black lines. `cut.py` cuts them out; code gives them their colour. An emblem is at most 220 units high on the flag, so 420 pixels are plenty; 100 emblems are 17 sheets. 12 in the demo; both sheets came right the first time.
- **The cloth** is E-0686's, live: it waves on a pole, sways from a rod, with three steps of light. 16 colours; the die only deals colours that differ enough in brightness for the emblem to stand out.
- The demo opens on the accepted screen's flag, a white lark on blue and gold rays (`screens/start-6-flag.jpg`).
- The page's plan of kinds: emblems 20 beasts, 14 birds and sea creatures, 12 monsters, 12 arms, 12 fort and trades, 10 plants, 8 sky and fire, 6 death and luck, 6 misfits; patterns 20 / 18 / 16 / 14 / 12 / 10 / 10 (`page.py`).

## To run it

`draw.sh emblems-1 1536x1024`, `cut.py emblems-1 wolf dragon lark swords skull tankard`; E-0674 `pack4.py <folder>`, `node fortbare.mjs <folder> raw/fort` (the fort without its flags, and where they go); `scene.py <page folder>`, `page.py <page folder>`; checks `node shot.mjs <page folder> raw/shots`, `look.py`.

## Result so far

Round 1: 61 frames a second, no errors, nothing sideways at 1440, 720 and 390 wide. Haiku names every emblem and pattern right on the flag; on the fort, where a flag is about 60 pixels wide, it finds the flags but not always the emblem. Its one complaint is the folds' hard edges, which are the accepted test flag's.

## Round 2: four woodcut styles (point 3611)

The designer on the demo: it is workable, but the style should be woodcut, like the rest of the game. The same page now shows the same flag in four styles side by side, pressed to change everything below; six emblems (wolf, dragon, lark, crossed swords, crowned skull, tankard), 18 patterns, the first demo last for comparison.

| | Style | Prompt | Attached |
|---|---|---|---|
| A | Old book: the Vivid Woodcut's hand, carved lines, short cuts for shade; one ink of the player's choice | `wood-a2` | `style-vivid-colour.jpg` |
| B | Faction marks: the hand of the nine factions' flag emblems (E-0670 `marks_full.py`, accepted), two tones; one ink of the player's choice | `wood-b2` | `raw/ref-marks.png` (E-0670 `mc-1`) |
| C | Block print: one solid shape in the player's colour, details carved out, no outline | `wood-c2` | none |
| D | The factions' own way: each emblem in its fixed colours, so the player picks no emblem colour (four picks, not the five of point 2908) | `wood-d` | as B |

- **The cloth is a woodcut too, by code** (`flag.js`): uneven, inked edges on the patterns (none in C), ink worn off in flecks, folds as short carved strokes in place of flat shade.
- First tries without an accepted picture attached (`wood-a`, `wood-b`) came out as clean cartoons by Haiku's eye; `wood-c` put the dragon in a black disc. Codex, free, about 50 s a sheet, seven sheets.
- Haiku: A and C look hand-cut the most; C has no outline and gets lost where its colour is near the pattern's; D stands out best. The fort's picture is in the sprite style; the woodcut flag flies on it as a test.
- Checks: 61 frames a second, no errors, nothing sideways at three widths.

**The designer's pick (point 3615): "first demo best."** So the flag keeps the first demo's style: clean lines, flat colour, folds as light and shade. The woodcut version of the page's code is in git at round 2's commit; its pictures stay in `raw/`.

## Round 3: the two lists

- **All 100 patterns are made** (`patterns.js`, code, no cost): 20 stripes and bars, 18 crosses and chevrons, 16 halves, quarters and borders, 14 waves, flames and battlements, 12 checks, diamonds and scales, 10 rays and circles, 10 small things strewn. The page shows each in the colours picked. A check by code finds none empty and all names different; Haiku's weakest: Clouds, Clovers, Flames from the pole, Herringbone against Zigzag.
- **The 100 emblems in words** (`emblems.txt`, by Claude): 20 beasts, 14 birds and sea creatures, 12 monsters, 12 arms, 12 fort and trades, 10 plants, 8 sky and fire, 6 death and luck, 6 misfits. 12 are drawn. None is a faction's own mark. A fresh Opus reader found look-alikes, unclear words and missing classics; 15 rows changed (trident, chalice, skull and bones, winged horse, bee, grapes and ghost came in).
- **Next, on the designer's yes to the emblem list:** the other 88 on Codex, six a sheet with `prompts/emblems-1.txt`'s words, 15 sheets, free.

## Round 4: all 100 emblems drawn (point 3617)

"yup looks fine. go ahead". `sheets.py` makes the gate's table and 15 prompts (neighbours in the list on different sheets), `go.sh e-1 ...` draws them (Codex, free, one sheet checked first, then 14 four at once), `cut.py`, `emblemlook.py` (each sheet beside the demo's), `page.py`.

- All 88 right the first time and in the demo's style. Small slips left: one die shows five and not six; the sea serpent has one loop, not two; the bee is seen from the side; small pennants on the ship and the snail's castle. Hardest to know when small, by Haiku: hound, rat, comet, sea serpent.
- Second drawings of Medusa and the goblin (`medusa-2`, `goblin-2`) are in `raw/emblems`; `swap.json` puts one in place of the first.
- The page shows all 100 emblems and all 100 patterns, by kind. **Waiting for the designer's yes;** then: emblems and patterns into the assets repo `v6/flag` in place of the test flag, flag-art.md and concept-art.md, B4 out of the to-do.

## Round 5: accepted, and the emblem's size (points 3623, 3624)

"im happy. save and record", and "just make sure in game you can change its size too, e.g., make the eye larger/smaller but a limit".

- **The size:** a slider, 50% to 125% of the usual size. Looked at (Haiku) at both ends with the bat, the bear and the winged eye, on the long flag and the banner: inside the cloth every time; nearest the edge are the bear's feet at 125%.
- **Saved:** `export.mjs` then `export.py` put the set into the assets repo `v6/flag` (100 emblems, 200 pattern masks, `flags.json`; 3 MB). `overview.py` builds the pictures in `docs/img/flag/` from those files alone.
- Home of the rules: [flag-art.md](../../docs/design/flag-art.md).

**The long banner (2026-12-30, D-1103 point 3909):** `patterns.js` paints a cloth of any length now: `K` says how many short banners long it is, and things repeat instead of stretching; the 200 older masks come out the same to the pixel. `export.mjs` and `export.py` write `-long.webp`; E-0755 `gateflags.py` hangs one, sheared on a slanted rod.
