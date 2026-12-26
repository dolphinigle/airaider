# Drawing the enemies that are left: how to

**Only when the designer says so: it waits for the final phase (D-1103 point 2402).** All texts are finished; what is left is drawing, and nothing has to be written or decided first. The rules for how enemies look: [unit-art.md](../../docs/design/unit-art.md) section 13.

**State 2026-12-26:** 3,456 enemies (36 factions, the Fae since then, 16 archetypes, normal / elite / boss, two versions a and b), all four tables written. 812 splashes and 101 sprite sheets are drawn and accepted, in `/mnt/work/airaider-enemies-v6/{splash,sheet}/<faction>-<id>.png`; `drawn.json` lists them.

| Left | Pictures | On the API |
|---|---|---|
| Sheets, one for each faction and archetype | 471 | about $31 |
| Sheets of every enemy that has a splash | 711 | about $47 |
| Splashes of everybody else | 2,644 | about $144 |
| Their sheets, after those splashes | 2,644 | about $177 |

The Codex subscription draws the same pictures for no API money, within its limit (reset 2026-12-30 16:20). Measured on the API: 5.45 cents a splash, 6.7 a sheet; about $28 of the designer's $80 is left (a rough count). Tell them the price first.

**Drawn early (D-1103 point 2737):** 12 more Fae splashes, so that the Fae too have one for each archetype: `pick8.py`, drawn into `enemy2-rest/out`. After the designer's OK run `keep.py` and put the counts here right (824 splashes).

## Steps (run in this folder; `PILOT=pilot-rest` every time)

1. `python3 -B keep.py`: brings `drawn.json` up to date.
2. Make it ready; this draws nothing and prints the number and the price: `PILOT=pilot-rest python3 -B rest.py sheet one` (or `sheet all`, `splash all`, `splash one`; add faction names for a few only). The splash always comes before the sheet, because the sheet is drawn from it.
3. Draw. On Codex: `PILOT=pilot-rest python3 -B twenty.py draw sheet 4` (or `draw splash 4`; the number is how many at once). On the API: `PILOT=pilot-rest python3 -B sheet_api.py 8` for sheets, `PILOT=pilot-rest python3 -B api.py all 8` for splashes; GPT Image 2.6 Sunburst, high, direct. What is drawn is skipped, so the same line goes on after a stop.
4. A refusal: the same prompt once more, never other words; what is refused again goes on a list for the designer.
5. Show the designer a sample. Then `python3 -B keep.py` copies the new pictures to `/mnt/work/airaider-enemies-v6`, and the next `rest.py` skips them. Leave `/mnt/work/airaider-splash/pages/enemy2-rest/out` where it is: `keep.py` reads it every time.

Pilot first: a few of the real run, then the bulk. The designer wants no mistake check of the splashes. For the sheets Haiku was asked: four pictures over three, nothing cut off, two arms, the same hand in wind-up and attack, the blow to the right.

## The sheet

1280 × 1008, magenta ground, cyan lines: idle, hurt, debuffed, battle cry; wind-up, attack (wide cell), defeated. The prompt is built by E-0653 `enemy.py` from the row and table 4; the layout and the splash go in as the two pictures. The game adds effects and breathing.

## Changing an enemy

A row lives in four tables with the same id: `table/`, `splash/`, `sprite/`, `art/` (one file a faction). Change all four, or let `redo.py` write rows again (it did so for the insects, beasts, skeletons and the slavers' captives; ids in `rewritten.json`). An id in `drawn.json` is locked to its picture.
