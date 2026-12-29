---
id: E-0730
title: All concept art on one page, and the game to click through
date: 2026-12-29
status: running           # planned | running | done | abandoned
type: playtest            # sim | playtest | lab | judge | research
question: Seen all at once and clicked through like a game, which screens are missing or need fixing?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]       # point 3644
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 3644: one page with every accepted concept picture, and a "playable game" that only moves from picture to picture, to feel what is missing or needs fixing. Page: https://claude.ai/artifact/JWW6FVG2rYAKdxsoATWwLZ (Every screen `#all`, Play `#play`). It replaces "All concept art" (E-0667) and "Concept art directory" (E-0671); both old pages stay online with a red line that leads here.

## Setup

481 accepted pictures from `docs/img/concept-art/` in 22 sections; 251 of them are screens in Play, joined by 1,833 buttons.

To add a picture or change a button (in this folder):

1. `wall.txt`: the sections and pictures; `python3 wall.py` makes `wall.json` and the small and full copies in the page folder `/mnt/work/airaider/airaider-splash/pages/all-screens/`.
2. `screens.txt`: the pictures that are screens; `python3 read.py` (then `read2.py`) lets Haiku read where their buttons are, into `raw/read/`.
3. `play.txt`: what each button opens (its first lines explain how it is written). `python3 pack.py` (pictures into sheets, `p/`; only when pictures changed), then `python3 play.py` (makes `page/data.js`, and names any screen nothing leads to).
4. `python3 over.py`: Haiku looks at every screen with its buttons drawn on it and names those that lie wrong (`raw/over/`; delete a file there to check that screen again). `shot.mjs` through E-0674's `heavy.sh` clicks through the page at three widths.
5. Copy `page/*` to the page folder and send the changed files with `publish_files` (slug `8dc9daad-e15d-427e-a18a-52c3180dc24e`).

## Result

Every one of the 251 screens can be reached; the browser test has no errors at 1440, 760 and 390 wide. All 251 were looked at by Haiku; the misplaced buttons are put right. What it still names is meant (one button over a whole row of cards, icons it takes for something else).

**Faults and gaps (Claude's list, for the designer; nothing here is decided):**

- **No way out:** the quest board has no close, no back, no top bar and no menu. "Who to send" leads only to the board. The New company steps have no Back.
- **No accepted picture says which button opens:** the calendar, the Prestige menu, the captives' list, the old papers, "Who stays". Play uses guesses there, each with a remark.
- **Old bits on accepted pictures:** the menu still says "Unknowns" (now Fortune, with the wheel) and has "Week plan" (now inside "End the week?"). AI credit's gem is not on the fort's painted top bar. In the switch at the top right, Toggles is a paint pot and Decorate a trophy.
- **Not drawn:** a paused quest; the quest's log; saving; the question before letting a captive go and before Quit; Upgrades pages of 11 building sheets (Farm, Smithy, Tavern, Dormitory and Embassy have theirs); own sheets for the Kitchen, Library, Mess Hall, Scriptorium, Work Yard, Salon, Mage Tower and Shrine (Play shows the one drawn for their kind).

## Verdict

The designer clicked through on 2026-12-29: their notes, word for word, are in [notes.md](notes.md) (point 3666), with what is done of them. The page keeps notes only in the reader's own browser: they have to be copied out (My notes, Copy all).
