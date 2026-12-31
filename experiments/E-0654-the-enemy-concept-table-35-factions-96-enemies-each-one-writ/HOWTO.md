# Drawing the enemies that are left: how to

**Released on 2026-12-27 (D-1103 points 2900, 2903, 2910, 2951):** everything is drawn on Codex, no API money, after the quest rooms and curios (E-0676). All 4,608 splashes are drawn (2026-12-27). Four were refused twice by the image tool; the designer: "try one more time. if they are refused again, do your suggestions." Three came out on the third try, the slavers' elf seer (hexer-elite-a) in a long scarlet robe. The demons' grenadier (alchemist-normal-d) has "fantasy-RPG-style bombs" in his texts (the designer: "should say rpg-style bombs instead of bombs"). These four still need their sheets: after the run, `keep.py`, `rest.py sheet all`, and draw again. The sheets are being drawn: `after_splash.sh` made them ready (versions a and b by chance first, c and d last), then `PILOT=pilot-rest python3 -B twenty.py draw sheet 18 >> enemy2-rest/sheets.txt`; the same line goes on after a stop. Ten were shown before and are fine. The rules for how enemies look: [unit-art.md](../../docs/design/unit-art.md) section 13. Page: https://claude.ai/artifact/S788MuYxvJDQjHMERF2Bve (`page/more.py`).

**The set:** 36 factions, 16 archetypes; normal in four versions (a to d), elite and boss in two: 4,608 enemies. 824 splashes and 101 sheets were drawn before; `drawn/` lists what is accepted, `rest.py` prints what is left.

**Versions c and d of the normals** come from `more.py` (its docstring has the commands; `raw/more-1.sh`, `raw/more-2.sh` are the whole run): plan, reader, rows, reader, across the factions, a mark for sense among old ones, then splash, sprite and art with the same readers as a and b. `more.py check`, `more.py blind FACTION..` compare them with a and b; `hands.py` finds poses that need a third hand; `keep_new.py` holds the ones already painted.

**The gate:** every draw goes through `tools/art-gate.mjs` with `art-table.json`; `python3 -B gate.py` builds its full table once the four tables are complete.

## Steps (run in this folder; `PILOT=pilot-rest` every time)

1. `python3 -B keep.py`: brings `drawn/` up to date.
2. Make it ready; this draws nothing and prints the number and the price: `PILOT=pilot-rest python3 -B rest.py sheet one` (or `sheet all`, `splash all`, `splash one`; add faction names for a few only). The splash always comes before the sheet, because the sheet is drawn from it.
3. Draw. On Codex: `PILOT=pilot-rest python3 -B twenty.py draw sheet 4` (or `draw splash 4`; the number is how many at once). On the API: `PILOT=pilot-rest python3 -B sheet_api.py 8` for sheets, `PILOT=pilot-rest python3 -B api.py all 8` for splashes; GPT Image 2.6 Sunburst, high, direct. What is drawn is skipped, so the same line goes on after a stop.
4. A refusal: the same prompt once more, never other words; what is refused again goes on a list for the designer.
5. Show the designer a sample. Then `python3 -B keep.py` copies the new pictures to `/mnt/work/airaider-enemies-v6`, and the next `rest.py` skips them. Leave `/mnt/work/airaider-splash/pages/enemy2-rest/out` where it is: `keep.py` reads it every time.

Pilot first: a few of the real run, then the bulk. The designer wants no mistake check of the splashes. For the sheets Haiku was asked: four pictures over three, nothing cut off, two arms, the same hand in wind-up and attack, the blow to the right.

## The sheet

1280 × 1008, magenta ground, cyan lines: idle, hurt, debuffed, battle cry; wind-up, attack (wide cell), defeated. The prompt is built by E-0653 `enemy.py` from the row and table 4; the layout and the splash go in as the two pictures. The game adds effects and breathing.

## Changing an enemy

A row lives in four tables with the same id: `table/`, `splash/`, `sprite/`, `art/` (one file a faction). Change all four, or let `redo.py` write rows again (it did so for the insects, beasts, skeletons and the slavers' captives; ids in `rewritten.json`). An id in `drawn/` is locked to its picture.

## The sheets are only in Google Drive (since 31 December 2026)

To mend or redraw one, fetch it first: `python3 tools/art-archive/cold.py restore <set> --to <new folder> --only sheet/<id>.png`, from `v6-enemies-png-mended-2-2026-12`, else `v6-enemies-png-mended-2026-12`, else `v6-enemies-png`, and put it in `airaider-enemies-v6/sheet`. `drawn/` says what is drawn, not the folder; `enemy2-rest/sheet.json`, the list `twenty.py draw` and `sheet_api.py` go by, was emptied (the old one: `sheet-drawn-2026-12-28.json`), else they would draw 2,480 finished sheets again.

## Pausing at a Codex percentage (2026-12-27)

The designer: "once we reach 10%, pause the sprite generation btw. we are at 27% right now". `python3 -B pause_at.py 10` runs beside the sheets: every minute it asks Codex itself what is left (`codexleft.py`, no model call), and at 10% it lets the sheets in hand finish, keeps them and ends the run. **Paused at 00:10 on 2026-12-28, at 13%** (the designer: "13% now. i think you can pause the enemy sprite generation"), with `pause_at.py 100`, which pauses at once: 2,045 sheets in `enemy2-rest/out`, almost all of versions a and b; about 2,460 left, 26 of them failures (`grep FAILED sheets.txt`; the same draw line tries them again). Go on after the limit is new (3 January 2027, 10:34) with the same draw line; it skips what is drawn. Measured: 37% to 27% took about 890 calls, so about 90 calls a percent, not 170.

**All 4,608 sheets are drawn (2026-12-28).** Haiku looked at every one (`esee.py` in the session's scratch: 213 faulted), then looked again at exactly the faulted place, told that the first viewer is often wrong: 48 true faults (a weapon or beam cut by the line, a loose limb, bare breasts or hips in the torn picture). They were drawn again (`keep.py` skipped them, as it only added missing pictures, so they reached `airaider-enemies-v6` on 30 December; mended. Looked at again that day: 45 clean, 3 mended by an edit of the finished sheet, `edit.sh` with `edits/`: a sword cut off by the edge, a bare seat, and the devil archer, who has four arms in every pose now); for the bare ones the prompt's picture 2 now says that chest and hips stay covered. The four that the tool refused: two came out on another try, two after their poses lost the self-harm (the cultist's needle in his own chest, the bandit choked by his noose; Claude's change, `art/`).
