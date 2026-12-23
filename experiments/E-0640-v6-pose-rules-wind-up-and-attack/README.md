---
id: E-0640
title: v6 poses from researched pools, all fourteen on one sheet
date: 2026-12-23
status: running
type: lab
question: With a researched idea pool for every pose, do all fourteen v6 pictures of a person come alive, and do they fit on one real sheet?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1103]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The four feelings came alive once the writer had a researched pool and no fixed recipe (E-0638, E-0639). The designer: "for the research, can you research for ALL poses together" / "so for rest, talk, idle, work, everything together". So every pose gets a pool, idle, work, rest, leisure and talk are written anew, the walk, the wind-up and the attack for the first time; and all fourteen are drawn on one real sheet, whose cell widths come from the pose tests. (The folder's name is from the first plan, the attack alone.)

## Setup

`rules.md` (the writer's brief for all poses, from E-0635, E-0637 and E-0638), `poses.py`: Opus low writes the same twelve people side by side, dealt from E-0639 `pool/`; the four feelings stay as approved; Codex draws one sheet a person, 1280 × 1008, with unequal cells (rest 330, talk 264, work 298 each, wind-up 290, attack 472).

## Result

- **Writing:** twelve people, nine new pictures each, one Opus call, 109 seconds. Three lines changed by hand (two walks carried a potted orchid and a tray of roast meat, one idle needed a rock): **the walk and the idle hold only what they really carry.**
- **Drawing:** twelve sheets, 66 to 85 seconds each, all at the first try; 1413 × 1113. The unequal cells were followed on all twelve, and code cut every sheet along its lines.
- **Haiku, one read a sheet:** no missing or extra limbs. The wind-up and the attack read as one blow with one weapon on eleven of twelve (the elementalist's flame is gone in the attack). Shocked is still the weakest (seven sheets had a remark). **Walk B often keeps the same leg in front** or cannot be told, as E-0634 found; Godot's darkened far leg (point 2125) covers it.
- **Sides:** a few figures touch a cell's side, most in surprised, celebrate and the work of the very heavy (`page/cut.py` lists them); none loses more than its outline by the numbers. A little more room there, or a figure a few percent smaller for the heaviest.
- Artifact: [Sprite poses](https://claude.ai/artifact/AtwfpcjwkNTqdPjmhq4p8A).

### Round 2: the walk and the weapon's hand (the designer: "all of them doesnt switch legs"; "some windup to attack switch weapon from right hand to left hand")

Three ways to get the other leg in front, on the same twelve. Measured by three Haiku reads of the legs (the mannequins, mixed in, read right every time) and by the brightness of the two shins:

| Way | Legs change places |
|---|---|
| Round 1: words only, a standing dummy in both walk cells | 0 of 12 by brightness |
| `walkfix.py` pair: the finished first step beside a coloured mannequin, only the second step drawn | 2 of 12 by brightness, at most 1 by the reader |
| `walkflip.py`: code mirrors the character's own legs, the painter repairs the feet | 0 of 12 (it paints the usual leg back in front) |
| **`walkfix.py` full: the whole sheet, coloured walking mannequins in the two walk cells, the near leg lit and the far leg in deep shadow** | **10 of 12 by brightness; the other two (dragonkin, wolfkin) 3 of 3 by the reader.** Dragonkin and cook needed a second drawing. Weakest: the cook (1 read of 3), the elf's long robe |

- E-0634 got 2 of 6 with the same mannequins; what differs here is not tested apart (the first step's words, the far leg's shadow named in both steps, "the lit leg is on the right in the first step and on the left in the second").
- **The hand:** the prompt now names the hand once for wind-up and attack together. Haiku reads hands badly (its answers for one picture differ), but the new sheets read steadier: whip near hand in both by most reads. The cook is the least sure.
- For the bulk: `shade.py` and one leg read on every sheet, redraw those that fail both.

### Round 3: no shade, and the fighters at their workplaces (points 2183, 2184)

**Round 2's "10 of 12" was the wrong measure.** It counted which leg was shaded or drawn in front; the designer still saw the same step ("as i feared"), only the catkin, the elementalist and the paladin worked, and the dark leg was ugly. `page/same.py` measures what the eye sees: how much of the two leg outlines is the same shape (1 = identical).

| Way (`walkknee.py`) | Same outline | The other leg really in front |
|---|---|---|
| Round 2, forced shade | 0.60 to 0.86 | 3 by the designer's eye |
| `leg-*`: the opposite stride, dummies' legs red and blue, no word on shade | 0.60 to 0.88 | about 3 of 12 by the reader (swordsmith reversed, dragonkin, pit champion) |
| `knee-*`: stride, then one leg straight under the body and the other knee high; grey dummies, no shade | **0.46 to 0.64 on all twelve** | the lifted knee is mostly the same, near leg (9 of 12 by one Haiku read) |

- **Workplaces:** six fighters rewritten (Pillory Hall twice, Mage Tower, Watchtower, Shrine, Colosseum); Haiku named each scene right, both pillories hold together, no faults but a possible red smear under the bone club.

### Round 4: simpler words, four characters

The designer: "the lifted knees is bad"; "can you try simpler words. just say which leg is forward? and allow them to make the character hip ... to move naturally"; "try with just a few mercs first". `walksimple.py`: "Walking, right leg forward, hips, shoulders and arms swinging naturally with the step", then "left leg forward". (`walkshort.py`, "a long step, the red leg in front", was stopped before anything was drawn.)

| Words | The other leg in front (three Haiku reads) |
|---|---|
| right / left leg, grey dummies (`leg3`) | 0 of 4 |
| red / blue leg, coloured dummies (`leg4`) | 1 of 3 (the dragonkin, 2 reads of 3); the fourth sheet, the pit champion, was refused by the image filter and is held |

So wording alone does not do it, as E-0206 and E-0634 found.

### Round 5: the walk in full side view, three characters

The designer: "many are "slanted" to the viewer side, making their movements awkward"; "yeah dont draw walk in three quarters". The prompt had asked for a three-quarter view in every picture. `walkside.py`: "Walking to the right, seen exactly from the side, right leg forward, ..."; the general line now makes the two walking pictures "a full side view, with face, chest, hips, knees and both feet all pointing straight to the right".

- **The side view is followed:** 11 of 12 pictures by one Haiku read (before: 5 of 6 slanted).
- **The change of legs:** 1 of 6 pairs (the overseer with "right / left leg", 2 reads of 3); red / blue 0 of 3. In side view the two steps look alike whichever leg leads.

### Round 6: each person's own way of walking, the forward leg in capitals

The designer (point 2187): "prompt maker should decide HOW theyre walking. eg hands behind back? arms swinigng? etc. also i think you want to EMPHASIZE which leg is forward". `walkhow.py`, side view: "Walking, first step: RIGHT LEG FORWARD, left leg behind. ... his left arm swings far forward and his right arm far back."

| | RIGHT / LEFT (`sid5`) | RED / BLUE (`sid6`) |
|---|---|---|
| Dragonkin (parade march) | legs change over (2 of 2 clear reads) | not surely |
| Overseer (hands behind the back) | legs change over (2 to 3 reads) | not surely |
| Orc medic (both arms swinging) | same leg | same leg |

- Best so far without shade: 2 of 3, small sample. The hands behind the back came out on both sheets.
- **Arms:** the medic's near arm is forward in both steps; the dragonkin's halberd changes hands between the steps. The prompt says "right shoulder" and "left arm"; which hand it is on the picture has to be said more plainly.

### Rounds 7 to 9: short lines, and the body twisting with the step (point 2190)

Three characters; legs by three Haiku reads (dummies read right every time).

| Line | Legs change over |
|---|---|
| `walkbare.py`: side view, forward leg, two words ("Halberd on his shoulder") | 1 clearly of 6 drawings |
| `walkhold.py`: side view, forward leg, what they hold | about 3 of 6 |
| `walkarm.py`: side view, forward leg, the arm of the step, "hips sway a little" | 0 of 2 (the medic's sheet was not in yet) |
| **`walktwist.py`: step 1 three-quarter FRONT view, step 2 three-quarter BACK view, "hips and chest twist a little toward / away from us", opposite arm forward** | **3 of 3, every read; the arms change too** |

- The outlines differ more (0.64, 0.67 against 0.78 to 0.89 in side view), and no shade is needed.
- **To settle:** the turn may be too big. Haiku called two of the three "not one walk" because the body flips from chest to back; on the medic the second picture hides the face, and the belt pouch and arm band change sides.

### Rounds 10 and 11: a small twist, or only the hips

The designer on round 9: "the angle is too extreme though" / "but the idea seems to be ok" / "alternatively just say only the hip got rotated".

| Line | Legs change over (majority of the clear reads) | Reads as one walk (one Haiku read) |
|---|---|---|
| Big turn (`twi1`) | 3 of 3 | 1 of 3 |
| Whole body turned slightly (`twi2`, `walkslight.py`) | none sure of 3, the reads disagree | 2 of 3 |
| Only the shoulders turn (`twi3`) | 2 of 3 (overseer, medic) | 0 of 3 |
| **Only the hips, the hip of the forward leg forward (`hip1`, `hip2`, `walkhip.py`)** | 2 of 6 (dragonkin and overseer, first drawing) | **5 of 6** |

The more the body turns, the surer the legs change and the less it looks like one walk.

### Round 12: only the hips, the other nine people

The designer on round 11: "only the hips turn  work on all 6 from what i see? can you demo more just htat one" (Haiku had counted 2 of 6: its leg reading is stricter than the designer's eye). `walkhips.py`, nine sheets, all drawn at the first try; a carrying hand stays still, the free arm swings ("Left arm forward" / "Left arm back").

- Haiku: seven of nine read as one walk. The cook's skimmer changes hands; the butcher's second step seems to hold another thing.
- Legs by the reader: sure on two (cook, pit champion), hidden or the same on the rest. Not judged by the designer yet.

### Round 13: the whole body turned slightly, the same nine

The designer on round 12: "only the hips turn doesnt work on most. lets try the other one". `walkturn.py`: "Almost side view, body turned slightly toward us / away from us, face in profile", nine sheets at the first try.

- Legs by the reader: sure on two (swordsmith, pit champion), the same leg on the cook, the rest hidden by clothes or unclear.
- Haiku: five of nine read as one walk (hips only: seven of nine). The turn is not steady: on the butcher, the archer and the champion the second step shows the back, on the cook, the paladin and the swordsmith it does not turn at all. Not judged by the designer yet.

### Round 14: the turn said by what we see, all twelve

The designer on round 13: "what is the prompt? the body arent turning on some", then on the new words: "just try that on everyone". `walksee.py`: "Body turned a little toward us, we see some of her chest" / "Body turned a little away from us, we see some of her back"; "side view" is gone. Twelve sheets at the first try.

- Turn (one Haiku read): the chest shows on the first step on 12 of 12; the back shows on the second on 9 of 12 (elementalist, cook and paladin are a plain side view there).
- Legs (three reads): change over on 7 of 12 (archer, butcher, swordsmith, halberdier, cook, medic, overseer); unclear on the pit champion; hidden or unclear on the notary, elementalist, paladin and wig seller.
- Reads as one walk (one Haiku read): 4 of 12; the usual complaint is the flip from chest to back. Not judged by the designer yet.

### Round 15: the walk in Godot itself

The designer on round 14: "all reliably turn now. can you godot them to see if they still look ok". `godot/` is E-0634's walk motion ported to Godot 4.5.1 (`main.gd`; a bent mesh, legs close, pictures swap, legs open; no leg shade), with one Haiku scan of the two walk pictures for the points (`marks.py`, 3 cents for twelve, no hand corrections); `run.sh` renders with Movie Maker. Clips: the motion beside the bare swap, and all twelve at game size, on the page's first tab.

- All twelve ran through; the clips loop without a seam.
- Haiku on six moments of each: four clean (swordsmith, archer, cook, pit champion); small smears near the passing legs, a cape or a tail on the others; the wig seller's far arm looks stretched and the overseer's tail bends sharply on the second step.
- **The designer: "i think they look fine, thank goodness."**

## Verdict

The poses: "overall the poses are great" (D-1103 point 2178), the dragonkin halberdier's blow "excellent". The forced shade is refused; the walk is still open. Next: the poses in two phases, concepts in the table first (point 2179).
