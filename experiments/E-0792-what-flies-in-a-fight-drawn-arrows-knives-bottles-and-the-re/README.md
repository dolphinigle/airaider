---
id: E-0792
title: "What flies in a fight, drawn: arrows, knives, bottles and the rest in place of code's strokes"
date: 2027-01-01
status: done
type: lab
question: Do small pictures drawn by Codex look right as what flies in a fight, in place of the strokes the code draws?
verdict: yes by Haiku on all 24; the designer sees them in folder 3's next film
decisions: [D-1103]
commit:
---

## Question

The designer on the film of a fight: "i notice they still use line art for the projectiles?" (D-1103 point 4345). `Battle/Missiles.cs` and `Flyer.cs` of v6 draw them with strokes. The list is particles.md "What flies at the enemy"; magic that flies becomes particles (folder 3), the hard things are drawn here.

## Setup

`flying.py`: 24 things, one sentence each, two sheets of twelve on flat magenta, in the sprites' own words of style, a fight of the concept pictures attached. `draw.sh` (Codex subscription), `name.py`, Haiku looks with `look.py`. *The choice of things is Claude's:* "thing" on the list is any other object, so seven stand for it (egg, pan, apple, boot, lantern, coins, plate); hand, wolf and bird are pale grey, for the game to tint with the element.

## Result

24 pictures, all whole, pointing right, clean at the edge, one style (Haiku, on all at once at 250 points). `name.py` cuts them. In the assets: `v6/quest-ui/flying/<word>.webp`, 170 to 390 points long, shown at most about 150.

## Verdict

They take the place of the strokes in `Battle/Missiles.cs` and `Flyer.cs`. The list's word gives the picture; `axe` is axe or hammer, `thing` is egg, pan, apple, boot, lantern or coins by what the sheet's text says, `disc` is disc or plate, `creature` is wolf or bird, tinted like `hand` with the element.

## Next

Folder 3 builds them in; the designer's look comes with its film.

## The hit pictures (2 January 2027, D-1103 point 4455)

"two variations: travel and on hit". `hits.py` writes the sheet of twelve (`prompts/c.txt`, both flying sheets attached), `name.py hit` cuts them to `raw/cut/<name>-hit.webp` (the axe is the flying one, turned until its edge faces right). In the assets: `v6/quest-ui/flying/<name>-hit.webp` for arrow, bolt, spear, knife, axe, star, disc, net, egg, hand, wolf, bird. Same scale as the flying picture (so the flying picture's width gives the scale). What sticks in: its right edge is where it goes into the body; the net (1.7 times as large, round the whole body) and the egg (2 times) lie over it. `page.py` + `page.html` show them on an orc: https://claude.ai/artifact/RXxxWSGiD8TARvZg7hMrAp. **Accepted (4462).** The other ten the same way (`hits.py rest`, `prompts/d.txt`, `name.py rest`; card and pan are made from their flying pictures): hammer, stone, card, bullet, pan, apple, boot, plate, lantern, coins; what breaks or splashes lies over the body, enlarged as in `page.html` draw(). Bottle and bomb burst by particles.
