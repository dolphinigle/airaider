---
id: E-0753
title: The envoys talk on the Embassy's faction page: 100 lines for each faction and step of favour
date: 2026-12-30
status: done
type: lab
question: What does each faction's envoy say when its page is opened, at each of the eleven steps of favour?
verdict: "9,900 greetings, 100 a faction and step, each read once; the Embassy screen with bubble and woodcuts accepted (point 3878)"
decisions: [D-1103]
commit:
---

## Question

Point 3865: about 100 lines for each faction and step, one picked at random when the page is opened. The envoy speaks, never the ruler.

## Setup

- `embassy.py`: one Opus writer a faction (medium effort, the subscription), a step at a time, that sees all its own lines. The envoys' personalities, stories and accepted lines come from E-0725 (`openings.py`, points 3709, 3712).
- Eleven steps: Hostile (−10), Cold, Neutral (0), 10, 20, 40, 80, 160, 320, 640, 1,000. What each means for the envoy: `STEPS`.
- A line must be true whenever it is shown: no certain quest, gift, season, or room that not every fort has.
- Code turns down wrong lengths, signs, figures, a man's or a woman's words, other factions' names, near-copies.

## Result

- **Trial** (`raw/pilot`, 270 lines: Hostile, 20, 1,000; 10 each): the nine voices are plainly different, and the step is heard. **Fault: the writers did not see each other,** and at 1,000 most envoys had the same ideas ("my mother asks if you eat well", "a chair at the ruler's table", "you tell my family if I die"). Mended: each writer also sees what the others have at that step, and the factions start at different steps, so no two write the same one at the same time.
- **Point 3869: only greetings.** The first full run (8,900 lines of small talk, `raw/talk`) was stopped; the brief asks for greetings now. Trial `raw/pilot2`: right.
- **The full set: done, 2026-12-30:** `lines.json`, 9,900 lines, 100 a faction and step, the file the game takes (`raw/lines` holds a few spares). Every line was read once by a fresh reader; the failed ones were written again, three rounds; the last few hundred replacements were read too, but the very last ones only by code. `check.py`: no step short, no line twice in a faction, 22 short ones at two or three factions. *The writing is left to Claude (point 3869); the designer has seen samples only.*

- **The page:** https://claude.ai/artifact/4xwUhSMf944jHETDXucHo7 (slug `201ae574-46f8-49bf-9373-49002e46792a`; `page.html`, `page.py` build `raw/page`): the names of the steps, and every line in front of the faction's home. To bring it up to date: run `page.py`, send `lines.json` and `index.html`.

- **The screen:** `prompts/embassy-box.txt`, `embassy-bubble.txt`, `draw.sh`: Codex, 1672 x 941, given the accepted screen and the envoy's bubble on the quest screen. The bubble is picked (point 3871), without the ribbon: `embassy-bubble-2.txt`; `merge.py` sets the room and the ribbon "Shipmate" into the accepted screen, so that all else stays as it was.
- **The step's name, big** (point 3873): `prompts/rank-sheet.txt` (a banner across the sheet), `rank-flag.txt` (the open flag), painted on `embassy-final.png`. The sheet is picked, the banner is not (point 3874): six other designs, `prompts/head-*.txt`, painted on `rank-sheet.png`.
- **A coloured woodcut behind the name, one a faction** (points 3875, 3876): scenes `friezes.txt` from the factions' core page, prompts `friezes.py`, drawing `friezes.sh <key ...>` (through the art gate; the Jarldom's is an edit of the picked heading), the name set on it as live text `frieze_on.py`; the empty middle is measured by code (`cut`), about 40% of the width, 243 px of 658: "Shipmate" 52 px high letters, a long name on two lines 43 px.
- **All nine drawn on Codex, $0, one try each but three** (the Isles: a dragon's prow, because the Jarldom's picture was attached as the style; attach a neighbour without the special thing. The Woods and the Horde: one small edit each, `mend-*.txt`). Accepted (point 3878), filed by `file_woods.py`. Painting a whole screen again changes small numbers now and then: the Empire's ▲9 became ▲0 and was put back; compare every number before saving.
- **The page plays the opening** (point 3872): home, envoy, bubble; measured in the browser in that order, 1.4 s in all.
- **Every line is read once** by a fresh reader (`embassy.py read`, `raw/read.log`); a failed one is written again.

## Next

A clip for each line, once the envoys have voices: [E-0754](../E-0754-where-every-voice-clip-of-v6-plays-and-whether-haiku-must-ch/README.md).

**In the game (2 January 2027):** `v6/apps/game/Fort/Page/Envoys`. Where each of the 72 envoys' mouths is, for the bubble's tail: `python3 mouths.py` asks Haiku for those not yet in `assets/v6/envoys/mouths.json`; `python3 mouths.py sheet OUT.png` shows them all with their marks (two dragons were set by hand).
