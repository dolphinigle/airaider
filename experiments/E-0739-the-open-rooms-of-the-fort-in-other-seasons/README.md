---
id: E-0739
title: The open rooms of the fort in other seasons
date: 2026-12-29
status: done              # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can the accepted open rooms be painted again in other seasons without anything else changing?
verdict: yes, 85 pictures of 61 rooms; nothing moves (0 or 1 pixel) when the usual picture is attached and the row names every plant, stored fruit and open water that would stay summer
decisions: [D-1103]       # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

v6-todo B26, D-1103 points 3755, 3756, 3760: rooms open to the sky need a picture for winter, some for spring and autumn too. The accepted picture must stay itself.

## Setup

1. `python3 describe.py [room ..]`: Haiku lists what grows, what is stored and what lies under the open sky in each usual picture (`raw/say`).
2. `rows.txt`: room, season, what is different, in plain words, from that list. A fresh reader (`reader.txt`, Opus) reads all rows beside the lists. `python3 make.py` makes the prompts and `table.json` for the art gate.
3. `bash draw.sh <room>-<season> ...`: Codex, no money, three at once, about 80 s each. Attached: the usual picture, outdoors still magenta (E-0691 `raw/final`).
4. `bash follow.sh` beside it: cuts each new picture (`cut.py`: how far it moved, the outdoors cut away, a look over the Plains of that season) and has Haiku compare it with the usual one (`check.py`).
5. `python3 export.py`: into the assets, `v6/fort/rooms/<room>-<season>.webp`, and `seasons` in `rooms.json`. `python3 page.py OUT`, `node look.mjs OUT SHOTS`: the page.

To draw one again: change its row, delete `raw/pics/<id>.png`, then 2 (`make.py`), 3, 4, 5.

## Result

**All 85 drawn and in the game's files** (accepted, point 3788; the pilot of eight, point 3767): 12 rooms in spring, autumn and winter, 49 in winter. Page, every room beside its usual picture: https://claude.ai/artifact/Y5MT2Qh72QcqbSZLsvVYJm.

- **Everything stays in place:** 0 or 1 pixel moved in all 85, at 1774 x 887. No picture of the 77 had to be drawn again; four of the pilot were.
- **What the row does not name stays summer:** full fruit crates in spring, white flowers in the pots under the snow. So a viewer lists plants, stored food and water in the usual picture first, and a fresh reader holds each row against that list. The reader found about 45 rows to mend: flowers in pots, baskets of apples in the snow, tables without snow, snow under a roof.
- **The cut:** blossom and twigs leave shaded pink specks in the small gaps, so spring and winter have their own (`cut.py`): the share of magenta in a pixel is how see-through it is. That also bleached violet walls, cloth and flowers near an opening (Laundry 2, Pillory Hall 3, Tournament Grounds 4), so what is violet or unchanged in the usual room keeps its colour. `pink.py` counts key colour left at the edges, `violet.py` violet that was lost. Autumn keeps the usual cut.
- **People painted into a room** (Tournament Grounds 1 and 4, Colosseum 4, Salon 4, Tavern 3) keep their places; outdoors they wear cloaks.
- **Left as it is:** a few green tufts and two potted seedlings in autumn and winter; pinkish smoke over the kiln of Work Yard 2, as in its usual picture; in the usual (summer) Tournament Grounds 1 the woman with the mug looks 15 to 19 to Haiku, in the winter one in her twenties.

**2 January 2027 (points 4428 to 4434):** Farm 3 and 4 and the Pasture were drawn anew, so their seasons too: 78 pictures of 62 rooms now. The Pasture is a barn and has only a winter. Say nothing of a roof in a row: the artist then paints one over the opening. Before a check of a room drawn anew, delete `raw/look/<room>-summer.webp`, the stored usual picture. `unpink.py` cleans key colour out of hay beside the opening.

**3 January 2027, the Market closed for winter (points 4798, 4800: accepted):** eight more, tiers 1 to 4 above and below the ground, each as the usual picture with the traders gone, the stalls shuttered and only a lamp or two lit. Their own prompt in `make.py` (`SHUT`): it says "closed for the season", since "in winter" alone brought snow into the hall. `market_in.py write` puts them into the assets with `seasons` and their lit lamps in `effects.json` (run it again after `export.py` here or in E-0744). Page: `market_page.py`, https://claude.ai/artifact/3N1TrusbQuBkd45F7qnk4F.

## Verdict

Yes. The method holds for any room with an opening.

## Next

Nothing. A new open room: add its rows and follow the steps.
