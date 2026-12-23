---
id: E-0634
title: Walk, work and attack made smooth from two drawings each
date: 2026-12-23
status: running
type: lab
question: Can two drawings each for walk, work and wind-up/attack move smoothly when Godot times, moves and bends them, and which two walk drawings are best?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-12-23: "walk poses has never been really good. i want you to propose how to make the two poses walk better, with samples. for work a and b, also want to propose how to make the animation smoother, probably using godot effects or something. for walk and windup attack too. in v5 we use simple tricks like blade lines and stuff, but idk what is the industry standard for this." The designer judges by eye, versions side by side. What would keep today's way: the bent versions looking rubbery or broken.

## Setup

- **Page:** [Smoother sprite motion](https://claude.ai/artifact/2ymNSqnuLSgExL8jz3QCSd), live in the browser (WebGL mesh; not Godot yet). Three units of E-0628: wolf (wolfkin-man/two-handed-heavy-2), orc (orc-man/thrall-cooking-1), sabre woman (easterner-woman/dual-wield-2). Work, wind-up, attack, idle, hurt and "today's walk" are E-0628's cuts.
- **New walk drawings:** `walk.py`, Codex subscription. Input 1 is a guide of four mannequins with the near leg red and the far leg blue (`raw/pics/guide.png`), input 2 the splash; four cells: near-leg step, passing, far-leg step, passing. Prompts `walk-*.txt`.
- **Which leg is in front:** three Haiku readers on tight crops of the thighs, the grey mannequins mixed in as pictures with a known answer (`page/LEGS.md`). Reading whole pictures ("which foot is forward") is useless: the reader answers with the foot at the right of the picture.
- **The motion** (`page/engine.js`, `page/acts.js`): each body part is a stiff segment, the mesh follows the nearest parts. A drawing bends up to a third of the way toward the next one, the pictures swap at the middle, the new one starts bent the same way and settles. Walk: legs close to a quarter of the stride, swap, open. Blow: 0.08 s, freeze 0.1 s, small overshoot, late hair and cloth; crescent, sparks, dust, shake. Body points by Haiku (`page/MARKS.md`), corrected by a second Haiku on dotted pictures; feet of the steps from the pixels.

## Result

- **The same leg led both walk drawings until now** (E-0206 round 4 and 5 already found the model cannot follow "left / right leg" in words). With the coloured guide the legs swap on **5 of 5** wolf and orc sheets. The woman in wide trousers: 0 of 2, then **2 of 3 by both readers (the third by one)** after the prompt also said which leg is painted in front at the hips. The readers got the mannequins right 12 of 12 and 4 of 4.
- One reader with another wording got 1 of 4 mannequins right: always mix in pictures with a known answer.
- 1 of 11 draw calls failed: the tool takes no `size` field; it chose 1254 x 1254 itself.
- Industry practice: skeletal cut-outs (Spine: Cult of the Lamb, Return to Monkey Island, Darkest Dungeon) or few drawings with strong timing (Skullgirls: snap to the attack pose, hair and cloth follow; hit stop). Links on the page.

## Verdict

**The orange-framed versions are the v6 animation target** (D-1103 point 2123): picture bends "in general are all good"; two opposite steps for the walk if the picture model draws them well; Haiku reads the points in the effect scan. Open: a wider test of the walk drawings.

## Next

If agreed: the engine in Godot (a mesh with bones, as E-0623's shader), body points asked for in the one Haiku read each sheet gets and tested on about twenty sheets, the walk guide put in the sheet template, robes and wings tried.
