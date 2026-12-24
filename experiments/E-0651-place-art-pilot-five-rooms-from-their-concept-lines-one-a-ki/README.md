---
id: E-0651
title: Place art pilot: five rooms from their concept lines, one a kind, tiers I to IV
date: 2026-12-24
status: running
type: lab
question: Do short prompts built from the concept lines give five rooms that are different, natural, and have places for the people in the slots table?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-24: "ok go ahead and pilot about 4-5 rooms". Step 4 of [place-art.md](../../docs/design/place-art.md): do the concept lines (E-0648) draw as rooms that differ from each other, look natural, and hold the people of the slots table without a kept-clear strip?

## Setup

- Five rooms, one from each of five kinds, tiers I to IV: Mine I (a tunnel, 5 people), Port II (open back, 1 + 1), War Room III (a table in the middle, 3 around and behind it), Pillory Hall III (a stepped floor, 5 in the wide attack poses), Bathhouse IV (a pool in the middle, 1 + 2). The Workshops are the kind left out.
- `prompts.py` writes `prompts/*.txt`: one shared frame, each room's space, things and floor, the shared Clean Cel B lines without the character line; about 280 words (E-0606's rooms ran to about 700). No colours assigned, no list of bans.
- The picture is the empty room with its middle piece in it. One attached picture, the accepted fort of the same tier (`docs/img/concept-art/hold/final/mixed-T<n>.jpg`), never another room (pt 1877).
- `draw.sh`: E-0606's call, the Codex subscription's image tool, one picture a room, no redraws before the designer has seen them.
- Then a Haiku read finds five standing places in each picture, in front of or behind the middle piece (pts 2215, 2219).

## Result

Five rooms drawn once each, no redraws (`samples/<room>.jpg`; with their people `samples/<room>-people.jpg`), on the first tab of https://claude.ai/artifact/1ojtRVYEQ2LSqnvftK9zN4. A zero-context Opus read of the prompts came first; taken: "a room", not "an empty room"; the ship on its slipway with the water behind; the pool's spouts on its own rim; the cart on its rails; plain-dyed banners; carved markers, not armies.

- **Places** (`place.py`, Haiku, one call a room): the first ask gave places too low (under the walkway) and none behind the table. Asked again with a lowest line (89% of the height) and "behind a waist-high piece is a good place", it gave five usable places in every room; the War Room got one line of its own saying where its first two stand.
- **People behind a piece:** the piece is drawn again alone on magenta from the finished room (`prompts/*-front.txt`, about 50 seconds each) and laid over the people: the War Room's table, the Mine's cart, the Pillory Hall's desk.
- **People:** real v6 sprites cut from E-0646's sheets, each scaled so its idle figure is 45% of the room's height.
- **Haiku on the staged pictures** (`check.py`): no feet in the air or in water, no people painted into a room, no text or crosses; the rooms' own naturalness 7 to 8 of 10. Flagged: the Punisher behind the judge's desk may look cut off at its top; the Port's wolfman large beside his stool; a basin on the Bathhouse's back wall without a support.

**Round 2** (the designer, point 2236: "they look great", some rooms could be brighter, the Port's woman belongs behind the furniture).

- **The Port:** its near furniture drawn as a front layer (`prompts/port-T2-front.txt`); `place.py show` now draws every front piece and person in the order of where they meet the floor. Haiku: she stands behind the workbench, legs hidden, looks right. `pieces.py` (Haiku lists each room's loose floor pieces) found no other room of the five with a person wrongly in front.
- **Brightness** (`bright.py`; mean lightness, 0 to 1; the accepted forts are 0.45 to 0.51): only the closing style lines change.

  | Room | A, round 1 | B, same style, bright light | C, light and airy finish |
  |---|---|---|---|
  | Mine I | 0.32 | 0.37 | 0.45 |
  | War Room III | 0.38 | 0.39 | 0.44 |
  | Pillory Hall III | 0.40 | 0.43 | 0.48 |

  The Port (0.47) and the Bathhouse (0.49) were already there. C reaches the forts' level, B hardly moves the War Room. C also changes the finish line of Clean Cel B, so it needs the designer's pick.

Waiting for the designer's pick of A, B or C.

## Verdict

Open.
