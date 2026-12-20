---
id: E-0603
title: One room in four layers: the Smithy as concept art
date: 2026-12-20
status: running
type: lab
question: Does one room painted in four depth layers read clearly, with the worker behind the room foreground and the walker behind the corridor foreground?
verdict: The concept is good (pt 1833). Round 3 draws generic work sprites with their own stations, low and hanging room foreground, a rail over the walkway only, the room as a battle stage, and four room separators on one 2×2. Waiting for the designer's pick.
decisions: [D-1103]
commit:
---

## Question

The designer, verbatim (pt 1832): "as concept art i think its fine. Next: concept art for just one room. in particular the 4 layers thing." The four layers are pt 1822's, verbatim: "the room image, the room foreground (eg the cabbages), the "corridor", then the corridor foreground". Workers stand between the first two and walkers between the last two. It fails if the depth order does not read: a worker not half hidden by the room's foreground piece, or a walker not in front of it and behind the rail.

## Setup

The brief comes from the designer's points and v5's geometry, not from the Codex records (pt 1831). From `v5/src/web/hold/geom.ts`:
- a room is 480 × 270 (16:9);
- the corridor band covers the room's bottom 48 (18%);
- workers' feet are 50 above the floor line and walkers' 32;
- a merc is 140 high, about half the room.

The room is the **Smithy**, because the War Room, pt 1818's example, has no worker Job in `ledger.json`. The Smithy has its Smith.

`node prepare.mjs` writes three [prompts](prompts/) from the shared style files (Clean Cel B scenery, Shaded Mini F mercs):

| Id | Picture |
|---|---|
| A | The room as it looks in play: forge room, dragonkin smith behind the anvil, a woman walking the walkway, shins behind a flower-box rail |
| B | A layer breakdown sheet: the six pieces (room, worker, room foreground, corridor, walker, corridor foreground) pulled apart like stage flats, labelled, with a small stacked inset |
| C | Four frames of the same room: empty, worker, worker and walker, a new worker and walker. Room art stays, mercs change (pt 1812) |

A zero-context Opus reader checks the rendered prompts before drawing. `bash draw.sh <id>` makes one text-only `codex exec` image call on the ChatGPT subscription for each prompt, verbatim and opaque. Then come code checks (size, alpha, hashes) and one Haiku read on the result.

## Result

[Base screen concept art](https://claude.ai/artifact/7wM1UY2H9woDuXdiMBt5d7), tab "One room · 4 layers" (the page's source is E-0602's `page/index.html`) · Round 1: [A](samples/round-1/A.jpg) · [B](samples/round-1/B.jpg) · [C](samples/round-1/C.jpg)

Two zero-context readers went through the prompts before drawing. The first found:
- in A, the walker would cover the smith;
- in B, "panels" would draw boxed paintings, and six room-wide layers plus an inset would not fit;
- in C, the anvil had no place, the elf smith could not be at the forge and behind the anvil at once, and the walkway would read as more floor.

The second found:
- in C, the walkers could still cover the smiths;
- an open rail would hide no legs, and "raised" would float the walkway;
- in B, a cut-out has no corners for the guide lines, and the stack's angle clashed with the side view.

All were fixed in `prepare.mjs` before the draw.

3 of 3 calls fine, no re-rolls, 74 to 116 s, 1672 × 941 opaque RGB (`sha256sum -c sources.sha256`). One Haiku read per picture:

| | Depth order | Off the brief |
|---|---|---|
| A | The smith is hidden from the waist by the anvil, face clear. The walker overlaps only the anvil's left tip. The walkway is a separate wooden strip; the stone floor ends at 0.82 of the height. | **Her boots are drawn in front of the rail, not behind it.** The mercs stand 0.67 to 0.7 of the room's height. |
| B | Six layers in order, back to front. The labels read exactly "ROOM", "WORKER", "ROOM FOREGROUND", "CORRIDOR", "WALKER", "CORRIDOR FOREGROUND". Five are cut-outs; only the room has a backing. | The worker and walker are other characters than A's. |
| C | A 2×2 grid. Empty; the smith behind the anvil; the smith plus the walker, shins behind the rail; the elf at the trough plus the wolfman at the far left. The room is the same in all four. | The mercs stand 0.6 to 0.65 of the room's height. |

No lettering in A or C.

### Round 2: a smaller corridor foreground, two workers

The designer, verbatim (pt 1833): "the concept looks good. the corridor foreground is a bit too big i think, obscuring the room thing?", then "also demo with two workers". `prepare.mjs` (round 1's is `prepare-round-1.mjs`) gives v5's geometry as fractions of the frame:
- the room floor ends 0.82 down;
- a merc is about half the room, with workers' heads about a third of the way down;
- the corridor foreground, flowers included, stays inside the bottom seventh, no higher than a walker's ankles.

Two smiths: an elf at the quench trough and the dragonkin at the anvil, each behind their own piece at the floor's front edge.

| Id | Picture |
|---|---|
| A | A low edging plank with tiny geranium pots; two smiths and a walker |
| B | Sparse: a small flower box at the foot of each side pillar, the edge otherwise open; two smiths and a walker |
| C | 2×2 with the low edging: empty, one smith, two smiths, two smiths plus a walker |

A zero-context reader found five problems:
- "rail" would draw a waist-high balustrade, and the pots' flowers had no height limit;
- B's ankle-high barrel contradicted itself;
- "beyond the anvil" could put the walker behind it;
- no floor was left in front of the workers for their pieces;
- C's elf was not hidden from the waist down.

All were fixed before the draw. 3 of 3 calls fine, 180 to 213 s, 1672 × 941 opaque RGB.

[A](samples/round-2/A.jpg) · [B](samples/round-2/B.jpg) · [C](samples/round-2/C.jpg). One Haiku read measured them: a red-pixel scan for the foreground top (±2 px), and silhouettes by eye (about ±0.02).

| | Corridor foreground top | Covers the room or workers | Covers the walker's feet | Walker height | Workers |
|---|---|---|---|---|---|
| A | 0.86 | no | no, about 10 px clear | 0.53 | both hidden from about the hip, faces clear; heads 0.23 to 0.29 |
| B | 0.79 (the pillar boxes, at the sides) | no | no | 0.54 | the same |
| C | 0.82 (of each frame) | no (pot leaves touch the trough corner by about 5 px) | only in the last frame, a heel by 5 to 10 px | 0.54 | the same |

No lettering. The merc scale now matches v5 (0.52). The corridor foreground no longer hides the room, but at this size it barely overlaps the walkers, so the fourth layer's depth hardly shows.

### Round 3: work sprites with their own stations, a battle stage, four separators

Pt 1835 (verbatim there):
- a merc is about half the room, and rooms are drawn for three workers;
- work sprites are generic, each with its station inside the sprite ("the SPRITES can have anvils", "In the merc sprite");
- the room foreground may hang from above;
- the rail is fine if it covers only the corridor;
- rooms are battle stages (D-1224);
- four adjacent rooms in a 2×2 to find the room separator.

Measured first: 1,188 v5 work sprites are 0.78 as wide as tall (median; 0.65 to 0.99 for the middle 80%), so a 480-wide room fits about three 109-wide figures side by side. v5's posts spread over 0.22 to 0.78 of the width (`life.ts` postX).

`prepare.mjs` (rounds 1 and 2: `prepare-round-1.mjs`, `prepare-round-2.mjs`):

| Id | Picture |
|---|---|
| A | The Smithy: three workers, each at their own station inside the sprite (anvil, grindstone, bench vise). Low ingots and a bucket at the floor's front, chains and a lantern hanging above. The rail's top is level with the floor edge. A walker at the far right. |
| B | The same room as a raid stage: the room picture alone, no walkway, rail or foreground. Two mercs against two raiders, effects drawn. |
| C to F | The same 2×2 (Library and Infirmary over Smithy and Mess Hall). Only the separator line differs (checked by diff): C oak frame, D stone piers and shallow arches, E plaster facade with oak-framed openings, F thin iron-bound posts. |

A zero-context reader found six problems:
- in E, the walkway would move outside the wall;
- in D, a full round arch would shrink the room;
- in F, "told apart by colour" would repaint the rooms;
- in C, a beam under the bottom walkway and lanterns only in C;
- walkers would cover workers;
- in B, the raiders' hooded faces.

All were fixed. **A slip, recorded:** the first draw ran after `prepare.mjs` had failed on an unescaped apostrophe, so it drew the unfixed prompts. Those six are set aside, unused, in `raw/pics/round-3-unfixed/`. The six shown were redrawn from the fixed prompts after a check that each fix was in the files. 6 of 6 calls fine, 71 to 196 s, 1672 × 941 opaque RGB.

[A](samples/round-3/A.jpg) · [B](samples/round-3/B.jpg) · [C](samples/round-3/C.jpg) · [D](samples/round-3/D.jpg) · [E](samples/round-3/E.jpg) · [F](samples/round-3/F.jpg). One Haiku read:
- **A:** three workers, each at their own station. The foreground is under knee height or hangs above the heads, and covers no face or station. The rail tops out at the floor edge (y about 780 of 941). The walker's cloak overlaps the vise bench's right end. Workers are 0.44 and the walker 0.49 of the frame, about half the room.
- **B:** no walkway, rail or foreground; four fighters, faces bare; the arc, sparks, flash and dust are drawn; fighters about 0.4 of the frame.
- **C to F:** the right four rooms in each. The separators are drawn as asked (C also has corner braces). The walkways and rails are inside the bays in all four. No face covered. Beyond the separator, characters' hair and outfits and a few props vary between pictures; scale and rooms match. No lettering.

## Verdict

The four-layer concept is good (pt 1833). Round 3 draws it the way the game works (generic work sprites, stations in the sprite, the room alone as a battle stage), and C to F put four room separators side by side for the designer's pick.

## Next

The designer's pick of separator (C to F) and read of A and B.
