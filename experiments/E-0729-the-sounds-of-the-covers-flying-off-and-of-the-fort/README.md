---
id: E-0729
title: The sounds of the covers flying off, and of the fort
date: 2026-12-29
status: done
type: lab
question: Which free recordings fit each cover flying off, and the fort's weather and work, to the designer's ear?
verdict: "The designer listened to the covers and left every pick to Claude (point 3632): 57 sounds in 127 files, 2 weathers, a word for the work of all 6,187 people, all in v6's sound files; not heard in play yet."
decisions: [D-1103]
commit:
---

## Question

[v6-todo.md](../../docs/v6-todo.md) B20 and B21 (FT-117, FT-085, FT-106, FT-066): the covers fly off in silence, 4½ stars have no tune of their own, and the fort is silent. The designer: "then go ahead and the sounds". If most choices are refused, the free libraries miss the family and it needs another source.

## Setup

- **One page, the covers first; the fort's weather and work come after the picks.** Every choice plays with the cover's own animation (E-0656's demo, the real covers of `v6/covers`), because a cloth's whip can only be judged against the cloth.
- **Seven covers by what they are made of,** not by the 31 kinds: cloak, iron cage, wooden cage, ropes, chains, a relic tied in cloth, a relic under a cloth. Three choices for the shake, three or four for the burst. The relic under a cloth shakes with the cloak's.
- **Five stars:** something laid under the burst, or nothing. **4½ stars:** a tune between the accepted 4 and 5 (E-0610's harp set), three versions.
- **Not asked:** feet landing and the carried thing falling use the game's `step-stone` and `drop`.
- *Claude's:* the shake plays 7 dB under the burst; five at once play at 0.62.
- `want.txt` and `fetch.py` (the Sonniss packs from the archive on Google Drive, BigSoundBank CC0 from its site) -> `look.py` (what each file holds) -> `mix.py` (the choices) -> `art.py`, `build.py` (the page) -> `check.cjs <out> [pics]`.
- All choices were picked by name and measurement; Claude cannot hear them. All sources: Kenney (CC0), Sonniss GDC (royalty-free, commercial use, no credit), BigSoundBank (CC0), VSCO 2 CE (CC0).

## Result

Page: https://claude.ai/artifact/Kr4dejgGdLX1hPEQ9buMjK (slug `989e2dc9-40df-4f12-a7e3-3e413ac227e6`; keep it private, the Sonniss licence forbids handing its recordings on as sound files).

Checked: 51 clips decode, all 66 buttons play what they say, no overflow at 1300, 760 and 390 px.

**The designer, to the page:** "eh i think ill leave this to you. everything seems fine" (point 3632). So Claude chose the covers' sounds from the page and made the fort's without one.

**The covers** (`final.py` `COVER`): shake cloak A, iron A, wood A, ropes A, chains C, tied relic A; burst cloak A, iron B, wood A, ropes A, chains A, tied relic B, covered relic C; five stars A; 4½ stars C. Which cage and bond is iron, wood, rope or chain was read row by row from E-0656's table (`KIND`).

**The fort** (`mix_work.py`, files in `raw/fort`, sources in `want-work.txt`): 37 kinds of work with two to four takes, five moments of building, a downpour and a blizzard (loops of 40 s at -24 LUFS; their loudness moves 1.0 and 4.3 dB, the limit is 6). The backgrounds of the 14 lands are the quests' own (`LAND`).

**The words for people's work** (`label_work.py`): 6,187 people from E-0646's and E-0707's tables, one Opus call for 200, none missing, $5.69 with the trial of 40. Read: the 40 and 60 by chance; all fit but one or two loose ones (a whistle is `horn`). 745 are `quiet`. Asked again only for a work picture that changes.

**In the game:** `node v6/tools/sound/export.mjs` carries `final.json` and `weather.json`; it stops if a word lacks its sound; `--check` says up to date. v5 has none of these moments and stays as it was.

## Verdict

Done: every cover, weather and worker has its sound, and the rules are in [sound.md](../../docs/design/sound.md). **Nobody has heard the fort's sounds**, and Claude cannot hear: they were chosen by name and measured (length, loudest moment, loudness). A wrong one is changed in `final.py` or `mix_work.py`, then exported.
