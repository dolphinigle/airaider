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

Open.

## Verdict

Open.
