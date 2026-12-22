# E-0612 round 2 (D-1103 pt 1974): "for the fight: (1) the corridor, railing, facade etc should not be visible. Only the smithy foreground
# and background should be visible." The third picture is now the Smithy's room image with its room foreground (E-0606 detail 9,
# detail-9-smithy-foreground-in-room-mixed-T3.jpg); the fighters stand on the room's own floor, just behind the quench trough.
# Layout of that picture (Haiku on a 5% grid): open floor 75-100%, the trough x 29-73% y 86-100% (feet on the bottom edge),
# lantern x 20-27% and hook x 70-75% hanging to about 36%, beams 0-17%.
import os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(f'{here}/make-f1.py').read())   # round 1's blocks (rewrites F1-F3 unchanged)

REF2 = REF.format(where='{where}').replace(
    "The third picture is this game's fort: one room of it, the Smithy, finished, with every layer of the fort in place. It is the place of this "
    "painting: draw the same Smithy with the same stone, wood, colours and light, {where}, as listed below. Take only the place from it: every person "
    "in the third picture is left out; the room holds no one, and the walkway holds only the six fighters.",
    "The third picture is one room of this game's fort, the Smithy, as the game shows it for a fight: the room itself and its own foreground "
    "pieces, nothing else. It is the place of this painting: draw the same Smithy, filling the frame as it does in the third picture, with the "
    "same stone, wood, colours and light and every object where the third picture has it. The six fighters are the only people in it.")
assert REF2 != REF.format(where='{where}')

STAGE3 = ("Side-on 2D view, level with the figures, like a side-scrolling RPG, the camera exactly as in the third picture: the room cut open "
          "and seen straight from the side, very slightly from above so its flagstone floor shows. The fight is staged on the room's own floor: "
          "the fighters stand in one line on the open flagstones in front of the back wall's furniture, just behind the quench trough. The figures "
          "are big: every foot on the floor at about 83% of the frame's height from the top, just above the trough's rim; standing upright the "
          "dragonkin's head top would be at about 33%, in his lunge at about 35%; the tops of the other two mercs' heads at about 38%, the first "
          "bandit's and the archer's at about 38%, the brute's at about 27%, a head taller than the dragonkin and no more. Neighbours stand "
          "shoulder to shoulder without overlapping. The three mercs fill the left half of the floor.")

ROOM3 = ("The place, from the third picture, back to front:\n"
         "- the room: the fort's Smithy, filling the whole frame: the ceiling beams running level and parallel across the top with no diagonal "
         "braces; the big brick forge with its stone hood glowing orange at the left, a little smoke rising, two long tongs leaning closed side by "
         "side beside it, parallel; the wooden tool wall, hammers, chisels and horseshoes, every tool hanging straight down on its own peg, none "
         "crossing another; the round-topped window, one undivided pane with no glazing bars, the autumn view through it; the workbench with its "
         "vise, the coal crate, the stone water basin at the right, the shelves of pots and boxes, the apron on its hook; grey-violet stone walls; "
         "the flagstone floor running from the foot of the back wall at about 75% down to the bottom edge, the open band of it clear for the "
         "fighters;\n"
         "- the room's foreground, its own pieces in front of the fighters: the long, low iron-bound oak quench trough of water at the front of the "
         "floor, from about 29% to 73% of the width, its rim at about 86% and its four short feet on the bottom edge, whole, a single closed pair "
         "of tongs lying flat along its rim and a little steam rising from it, covering only the floor below the fighters' feet; a caged lantern "
         "and a hoist hook hanging on chains from the beams, short, high above the health bars.\n"
         "Nothing else: the room is seen alone, with no wall, arch, pier, walkway, rail or railing in front of it, and no frame round it.")

def write2(name):
    parts = [HEAD, REF2, STAGE3, ROOM3, LINE.replace("on the same walkway line", "on the same floor line"),
             SQUAD.replace("the left half of the walkway", "the left half of the floor").replace("fighting on the walkway with the others", "fighting on the floor with the others").replace(", never in the room", ""),
             FOES.replace("resting on the flagstones between his feet, its top showing above the rail", "resting on the flagstones between his feet"),
             MOMENT.replace("a big round soft ball of bright white light,", "one big round soft ball of bright white light with a soft glowing edge, with no rays, streaks, spikes or star points,"),
             FX.replace("small round sparks drifting up from the forge and its thin smoke, as the room always shows them",
                        "small round sparks drifting up from the forge and its thin smoke, and a little steam off the trough, as the room always shows them"),
             UI, STYLE, TAIL]
    t = '\n\n'.join(parts) + '\n'
    # round 1: a sword kept its crossguard through an edit; she carries a hand axe from the start (the accepted F1c/F2c swap)
    a = "her sword held low on the side toward the left edge, its blade pointing down, a plain round disc guard with no crossbar;"
    assert a in t; t = t.replace(a, "a short hand axe, one broad iron blade on one side of its wooden handle, held low on the side toward the left edge; no sword anywhere on her;")
    t = t.replace('swordswoman', 'axewoman')
    for bad in ('walkway', 'balustrade'):
        assert bad not in t.replace('no wall, arch, pier, walkway, rail or railing', ''), (name, bad)
    open(f'{here}/prompts/{name}.txt', 'w').write(t)

write2('G1')
print('G1 written')

# the two readers' fixes (round 2), applied to the written text
t = open(f'{here}/prompts/G1.txt').read()
FIX = [
 ("the room cut open and seen straight from the side", "the room seen straight from the side with no front wall"),
 ("every object where the third picture has it.", "every object where the third picture has it, drawn as described below."),
 ("the brute's at about 27%, a head taller than the dragonkin and no more", "the brute's at about 27%, the biggest figure"),
 ("Neighbours stand shoulder to shoulder without overlapping.", "Neighbours on the same side stand close without overlapping; the brute stands a little apart from the first bandit."),
 ("two long tongs leaning closed side by side beside it, parallel", "a straight iron poker and a flat coal shovel leaning upright side by side beside it"),
 ("hammers, chisels and horseshoes, every tool", "hammers with the handle ending in the head, chisels and horseshoes, every tool"),
 ("the autumn view through it", "a soft autumn hillside and sky through it, no bare branches"),
 ("the workbench with its vise, the coal crate,", "the workbench, the coal bin of plain upright boards with no diagonal or crossed bracing,"),
 ("the shelves of pots and boxes", "the shelves of plain unmarked pots and boxes on plain upright posts, with no diagonal brackets"),
 ("its rim at about 86% and its four short feet on the bottom edge, whole, a single closed pair of tongs lying flat along its rim",
  "its back rim at about 87%, a clear band of flagstones between the rim and every foot, every foot showing whole above it, and its four short feet on the bottom edge, whole, a straight iron poker lying flat along its rim"),
 ("covering only the floor below the fighters' feet", "covering only the flagstones in front of the fighters' feet"),
 ("a caged lantern and a hoist hook hanging on chains from the beams, short, high above the health bars",
  "a round lantern with only upright bars and a hoist hook, each hanging on one straight chain from the beams, at about 20% and 64% of the width, their bottoms no lower than 14% from the top"),
 ("as tall as the men, brown hair", "as tall as the spearman, brown hair"),
 ("his spear held upright beside him,", "his spear held upright beside him, its tip at about 40%, below his health bar,"),
 ("a glowing blue shell following his outline a hand's width out, his spear inside it", "a glowing blue shell fitting close round his outline, two fingers out, his spear inside it, touching neither neighbour"),
 ("swung down in both hands, reaching across the open gap onto the first bandit's shield at about 53%",
  "swung down in both hands, reaching across the open gap onto the first bandit's shield at about 53%; only the hammer's head touches the shield's face, its handle clear of the shield's rim"),
 ("very lanky and thin, a gaunt stubbled adult face, half as broad as the first bandit", "tall, lean and sinewy, a long gaunt face with deep lines and a stubbled jaw, clearly in his forties, half as broad as the first bandit"),
 ("holding only a short bow; on his back a closed quiver, its flap over the arrows.", "holding only a short bow; a closed quiver hanging at his hip from his belt, its flap over the arrows, no strap across his chest."),
 ("rocked back on his heels, face and shield still toward the dragonkin, his shield arm knocked back and up by the blow, the shield still under the hammer,",
  "rocked back on his heels, chest and face still turned toward the dragonkin, never his back toward the viewer, the shield at his chest below his face, pushed back by the blow, still under the hammer,"),
 ("the brute with his club hanging in front of his belly, its head resting on the flagstones between his feet", "the brute with his club standing upright in front of him, its head resting on the flagstones between his feet, both hands on the top of its handle"),
 ("Every weapon stays inside its owner's outline width; the gaps between figures show only flagstones.",
  "Every weapon except the dragonkin's hammer stays inside its owner's outline width; the gaps between figures show only flagstones, except the one gap where the hammer strikes the shield."),
 ("one big round soft ball of bright white light with a soft glowing edge,", "one round soft ball of bright white light about the size of a head, at the bandit's chest height, with a soft glowing edge,"),
 ("a round ring of orange light facing the viewer, centred on the white ball,", "a round ring of orange light facing the viewer, centred on the white ball, the arc ending at the ring's edge without crossing it,"),
 ("the dragonkin is the tallest and broadest,", "the dragonkin is the tallest and broadest of the three mercs (the brute is bigger still),"),
 ("Style of the scenery: Richly", "Style of the scenery only: Richly"),
]
for a, b in FIX:
    assert t.count(a) == 1, a[:60]; t = t.replace(a, b)
open(f'{here}/prompts/G1.txt', 'w').write(t)
print('G1 reader fixes applied')
