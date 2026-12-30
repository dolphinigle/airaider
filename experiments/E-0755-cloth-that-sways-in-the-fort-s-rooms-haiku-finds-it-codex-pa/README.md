---
id: E-0755
title: Cloth that sways in the fort's rooms: Haiku finds it, Codex paints the room without it, a shader waves it
date: 2026-12-30
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can the hanging cloth in a painted fort room wave, with no hand work?
verdict: so far yes, in three rooms of three; 8 of 9 views clean; the designer looks           # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-1103 point 3898: cloth in buildings should sway; the background may be painted again without it, "since theres only so many", "just as long as you record how it is done". It must work without hand work.

## Setup: how it is done

1. `python3 -B find.py ROOM..`: Haiku lists the hanging cloth in the accepted room (`v6/fort/rooms/<room>.webp`): name, box, what is behind it; then a close-up of each for a rough outline and the edge it hangs from. About a minute a room. Kept in `raw/find`. What should not move goes into `skip.json` by number (tablecloths in the Guild Hall).
2. `python3 -B make.py ROOM..`: the prompt from that list ("Paint the very same room with some cloth taken down"), and the row for the art gate.
3. `bash draw.sh ROOM..`: Codex, no money, 1774 x 887, about a minute each, three at once. Attached: the accepted room, outdoors magenta (E-0691 `raw/final`).
4. `python3 -B cut.py ROOM..`: the old and the new painting are laid on each other. Where they differ, near what Haiku drew, is the cloth.
   - The threshold comes from the pair's own noise, for the repainted walls differ a little everywhere.
   - Same wall colour, only darker = a shadow: not cloth.
   - In the last 8 pixels the drawn black line decides the edge.
   - Cloths that touch are ONE piece and a wave passes along the row. So no border between two banners is needed and no gap can open.
   - The new painting is used only behind the cloth and 30 pixels round it; the rest stays the accepted room.
5. `python3 -B look.py ROOM..`: Haiku looks at the empty room and at the edges.
6. The wave: E-0744 `swayplay.js` (WebGL, the same shader fits Godot). Red in the weight picture = how far a point may move (0 at the rail), green = when the wave reaches it.
7. The page: E-0744 `page.py`, tab "Swaying buildings"; checked with `swlook2.mjs`. https://claude.ai/artifact/NRSyhY2L1rdV8phrH3MJLn

## Result

Embassy 4 (nine banners and the drapes between them, one row), Laundry 3 (15 of 16 things; one small shirt stays still), Guild Hall 1 (three pieces).

- **Codex keeps the room in place:** moved 0, 0 and 1 pixel; nothing left of the cloth in any of the three.
- **Moving:** 8 of 9 views clean to Haiku; one faint edge on a sheet in the Laundry.
- **Did not work:** cutting each banner by itself (a banner's own gold trim is a stronger line than its edge, and blue cloth on a blue wall leaves holes); asking Haiku about one banner of a touching row (it called right cuts wrong).

## Verdict

The method holds. Waiting for the designer's eye.

## Next

If liked: all fort rooms with hanging cloth (55 of 404 name some in their text; `find.py` on all would say), and their seasonal pictures. Quest rooms the same way (182 of 4,320 name a flag, banner, curtain or tapestry). Lands: the same.
