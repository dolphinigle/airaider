# E-0607 round 8 (the designer on round 7, D-1103 pt 1932): a fight shows THREE mercs, drawn bigger to fill the squad's half;
# a spell or status never changes a figure's drawing (no frost crust, no gash): the sprite stays as drawn in its own pose and every
# effect is laid over or around it, as v5/src/web/stage/actor.ts does (a whole-figure colour wash, a white hit flash, an aura behind,
# particles over it, sparks circling the head, the ward's hex dome, a ring on the ground); effects stronger.
#   Q30 crypt frost (priestess, frost mage, orc), Q31 crypt holy light, Q32 woods blink, Q33 woods fireball (both with statuses).
import os
here = os.path.dirname(os.path.abspath(__file__))
exec(open(f'{here}/make-r7.py').read())   # the round 6-7 blocks (rewrites Q19-Q29 unchanged)

BIG_C = "the orc stands about 55% of the frame's height and the priestess and the mage about half, no figure smaller than 45% of the frame's height; the three mercs fill the left half of the stage."
BIG_W = "the wolfkin stands about 55% of the frame's height and the elf and the carpenter about half, no figure smaller than 45% of the frame's height; the three mercs fill the left half of the stage."
OVER = ("Every figure is drawn exactly as its game sprite, in its own pose, its drawing whole and unchanged: a spell or a status shows only as "
        "an effect the game lays over or around the figure: a see-through wash of colour over the whole figure with every line of its drawing still "
        "showing through, a glow behind it, particles flying over and around it, a ring of light on the ground at its feet. Every effect is strong, "
        "bright and easy to see at a glance, while every face still reads.")
C_H3 = ("Every merc is a grown adult in their thirties or forties: the orc is the tallest and broadest, the mage and the priestess about nine tenths "
        "of his height; the skeletons differ in size as listed.")

def crypt3(act):  # three mercs left to right: priestess, mage, orc; `act` says who acts and how
    return ("One horizontal battle line, the two sides facing each other on the same path line, a narrow strip of open paving between them, the two lines close.\n\n"
            "The squad on the left, three adult mercs facing RIGHT, big, listed from left to right: the priestess at about 10% of the width, the mage at about 25%, "
            "the orc at about 40%; open paving from 46% to 51%:\n"
            f"- the priestess, {PRI}, {act.get('pri', 'standing in her idle pose, waiting her turn, her hands at rest, ' + CHARM.replace('a round silver disc edged all round with many small short rays, like a sunflower', SUNC))};\n"
            f"- the mage, {FROST}, {act.get('mage', 'standing in his idle pose, waiting his turn, his hands folded in his sleeves')};\n"
            f"- the orc, {ORC}, standing in his idle pose, waiting his turn ahead of the others, to their right, his heavy single-bladed axe held low at his side, its head down by his boot.\n\n" + SKEL)

compose('Q30', 'battle screen', ". Fighters act one at a time: this instant is the mage's attack, and every other merc stands still in their idle pose, waiting their turn",
  'worn paving', BIG_C, C_PLACE.format(room=C_ROW),
  crypt3({'mage': "casting in his attack pose: feet planted, one hand raised and angled up toward the target, fingers spread, the other hand raised beside "
               "his face, his sleeves blown back, his eyes on the target"})
  + "The brute, the second skeleton, is hit by the spell and shows its hurt pose, rocked back on its heels, shield arm thrown wide; the other two stand "
    "in their idle pose: the front skeleton with its blade hanging down at its side; the archer with its bow held down at its side, tip to the ground.",
  None,
  "The moment, the one attack, a blast of frost: from the mage's raised hand a thick stream of icy blue light and swirling snow arcs high over the orc's "
  "head and pours down onto the brute, at about 72% of the width. Where it lands, a big round burst of pale blue frost mist and bright white light "
  "explodes round the brute's chest, wider than the brute, thrown out with round flecks of snow and small glittering ice chips; the brute's whole figure "
  "is washed a see-through icy blue, glowing, its bones, shield and club still drawn as they are under the wash; a wide ring of pale blue frost light "
  "spreads over the paving round its feet. " + OVER,
  "The particle effects, painted in as the game plays them: the thick arcing stream of icy blue light and snow; the big round burst of frost mist, snow "
  "and ice chips at the brute; the icy blue wash over the brute and the glowing frost ring at its feet; a glow of icy blue round the mage's raised hand and "
  "a ring of blue light on the paving round his feet; orange embers rising from the braziers; pale mist drifting low.",
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each skeleton, the brute's bar about "
  "half empty. The only interface is the slim health bars; no panels, frames or buttons.",
  "Cool violet dusk over the street, warm orange from the braziers, a strong icy blue light from the spell, green from the grave-fire.", C_H3, C_SAFE4)

compose('Q31', 'battle screen', ". Fighters act one at a time: this instant is the priestess's attack, and every other merc stands still in their idle pose, waiting their turn",
  'worn paving', BIG_C, C_PLACE.format(room=C_ROW),
  crypt3({'pri': "calling on her faith in her attack pose: feet planted, the sun charm, " + SUNC + ", resting flat on her open upturned palm at chest "
               "height, its chain wrapped round her wrist, blazing with gold light, her other hand pressed flat over her heart, her eyes on the dead"})
  + "All three skeletons are hit by her power and each shows its hurt pose, rocked back on its heels: the front skeleton with its shield arm thrown up; "
    "the brute with its club arm thrown wide; the archer with its bow arm thrown back.",
  None,
  "The moment, the one attack: from the charm a great wave of bright golden light rolls out to the right, starting past the orc at about 46% of the "
  "width, over the paving and all three skeletons, a soft-edged curved front of light like a slow golden tide, bright and strong. Each skeleton's "
  "whole figure is washed a see-through glowing gold, its bones, helmet and weapons still drawn as they are under the wash; round gold sparks burst off "
  "each one and thick curls of green smoke stream up from each, as the light burns the grave-magic out of them; a ring of gold light on the paving at "
  "each skeleton's feet. The other mercs stand in the light, gold on their backs and shoulders, their faces lit by the dusk. " + OVER,
  "The particle effects, painted in as the game plays them: the blazing gold glow of the charm and a ring of gold light on the paving round her feet; "
  "the rolling wave of golden light full of round gold motes; the gold wash over each skeleton, the round gold sparks bursting off them and the thick "
  "green smoke rising from them; orange embers from the braziers; pale mist drifting low, lit gold where the light crosses it.",
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each skeleton, each skeleton's bar "
  "about a third empty. The only interface is the slim health bars; no panels, frames or buttons.",
  "Cool violet dusk over the street, a strong warm golden wash of holy light from the left, green from the grave-fire.", C_H3, C_SAFE4)

# ---- the woods: statuses as strong overlays on unchanged sprites
STATUS8 = ("Status effects, shown as the game shows them, each as a strong effect laid over or around the unchanged figure and a round marker the size "
           "of a fist just right of its health bar, with no lettering: {list}")
def stlist(*xs): return " ".join(xs)[:-1] + "."
S_UP = ("the wolfkin is fired up, his attack raised: a tall blazing orange-red aura of flickering light rising behind his whole body to above his "
        "head, a stream of bright round orange embers rising off him, his marker an orange disc with a solid upward triangle;")
S_GUARD = ("the carpenter is guarded: a clearly visible dome of glowing blue light round his whole body, its surface a faint honeycomb lattice of "
           "hexagons with a bright blue rim, his marker a blue disc with a small round shield shape;")
S_BLEED = ("the {who} is bleeding: a spray of big round red droplets flying off his body and falling, splashing into small red spots on the ground "
           "round his feet, and a pulsing see-through red wash over his whole figure, his marker a red disc with a single drop shape;")
S_WEAK = ("the archer is weakened: a see-through dull grey wash over his whole figure, the colours of his drawing dimmed under it, and thick grey-purple "
          "wisps of smoke sinking off him to the ground, his marker a purple disc with a solid downward triangle;")
S_BURN = ("the front bandit is burning: tall bright orange flames licking up over his whole figure from his boots to his shoulders, his face clear "
          "above them, with bright embers and a trail of grey smoke rising off him, and a see-through orange wash over him, his marker an orange disc with a round flame shape;")
S_STUN = ("the archer is stunned: a ring of five round bright yellow sparks spinning in a circle above his head, his marker a yellow disc with a small "
          "round spiral shape;")

def woods3(elf_act, foes):
    return ("One horizontal battle line, the two sides facing each other on the same path line, a narrow strip of open ground between them, the two lines close.\n\n"
            "The squad on the left, three adult mercs facing RIGHT, big, listed from left to right: the elf at about 10% of the width, the carpenter at about 25%, "
            "the wolfkin at about 40%; open ground from 46% to 51%:\n"
            f"- the elf, {ELF}, {elf_act};\n"
            f"- the carpenter, {CARP.replace(', a round wooden shield slung on his back', '')}, standing in his idle pose, waiting his turn, his round wooden shield on his arm, held low, his war-hammer's head tucked behind his shield;\n"
            f"- the wolfkin, {WOLF}, standing in his idle pose, waiting his turn ahead of the others, to their right, {GLAIVE}, held upright at his side, blade at the top, below his health bar, against open fog.\n\n"
            + BAND.replace("his health bar inside the frame", "his health bar and marker inside the frame") + foes)
W_FOG8 = W_FOG.replace("across the path and between the trunks,", "behind the path and between the trunks,")

compose('Q32', 'battle screen', ", in the quest's weather: fog. Fighters act one at a time: this instant is the elf's attack, and every other merc stands still in their idle pose, waiting their turn",
  'a muddy forest track', BIG_W, W_GLADE.replace("The figures and the curio stand clear", "The figures stand clear"),
  woods3("casting in her attack pose: feet planted, one arm raised high, her open palm empty, a round swirl of orange sparks just closing in it "
         "where her flame has vanished, her other hand held open forward at chest height, her eyes on the target",
         "The front bandit is hit by her spell and shows his hurt pose, rocked back, his shield arm flung up beside his head, his face showing; the brute "
         "and the archer stand in their idle pose: the brute with his club resting on his shoulder; the archer with his bow held down at his side.\n"),
  None,
  "The moment, the one attack, a spell that blinks: her flame vanishes from her palm and appears on its target at the same instant, with no beam or "
  "trail through the air: just in front of the front bandit's chest, at about 58% of the width, hangs a ring of orange sparks, the twin of the one "
  "closing in her palm, and behind it bursts a big round ball of orange fire from his knees to above his shoulders, bright yellow-white at its heart and "
  "deep orange at its rim, a little wider than him, his face showing at its top edge; his whole figure washed a see-through bright orange. Clear foggy "
  "air between her and him: the two matching rings of sparks, one closing at her hand and one hanging at his chest, show the fire moved from one to the other. " + OVER,
  "The particle effects, painted in as the game plays them: the big round fire burst on the front bandit and round orange embers flying from it; the "
  "closing ring of sparks at her palm and its twin at the target; a swirl of fog pushed back round the burst. " + W_FOG8 + " " +
  STATUS8.format(list=stlist(S_UP, S_GUARD, S_BLEED.format(who='brute'), S_WEAK)),
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each bandit, the front bandit's bar "
  "about half empty, each with its status marker beside it as listed. The only interface is the slim health bars and their round markers; no panels, frames or buttons.",
  "Soft, cool, diffuse grey morning light through the fog, bright orange from the fire.", W_H + " The bandits differ in size as listed.", W_SAFE)

compose('Q33', 'battle screen', ", in the quest's weather: fog. Fighters act one at a time: this instant is the elf's attack, and every other merc stands still in their idle pose, waiting their turn",
  'a muddy forest track', BIG_W, W_GLADE.replace("The figures and the curio stand clear", "The figures stand clear"),
  woods3("throwing in her attack pose: feet planted wide, her throwing arm still stretched up toward the right in the follow-through of the throw, "
         "her other hand drawn back for balance, her eyes on the target",
         "The fireball flies at the brute; all three bandits stand in their idle pose: the front bandit with his hatchet hanging at his side; the brute "
         "with his club resting on his shoulder; the archer with his bow held down at his side.\n"),
  None,
  "The moment, the one attack, a thrown spell: a fireball as big as a merc's head is in flight, just past the wolfkin, at about 48% of the width, "
  "above the gap between the lines: a round ball of bright yellow-white fire with a thick orange rim, a long tapering tail of flame behind it, then a "
  "thinner line of embers along the rest of one smooth arc from her hand, the arc passing well above every health bar and the glaive's blade, now "
  "dropping toward the brute's chest; its strong orange light falls on the brute's face and on the ground below it. " + OVER,
  "The particle effects, painted in as the game plays them: the fireball and its long tapering tail of flame along one smooth arc, a trail of round "
  "orange embers and grey smoke behind it; a strong orange glow on the faces and the ground it passes over; embers falling from the arc. " + W_FOG8 + " " +
  STATUS8.format(list=stlist(S_UP, S_BURN, S_STUN)),
  "On-screen feedback, with no lettering: a slim green health bar above each merc and a slim red health bar above each bandit, the brute's bar about "
  "two thirds full, each with its status marker beside it as listed. The only interface is the slim health bars and their round markers; no panels, frames or buttons.",
  "Soft, cool, diffuse grey morning light through the fog, bright orange from the fireball.", W_H + " The bandits differ in size as listed.", W_SAFE)
print('round 8 prompts written: Q30-Q33')

# reader fixes (two zero-context Opus readers)
ALL, C8, W8 = ['Q30', 'Q31', 'Q32', 'Q33'], ['Q30', 'Q31'], ['Q32', 'Q33']
fx(ALL, "A wide stage:", "A close stage, the camera near the fighters:")
fx(ALL, "Every figure is drawn exactly as its game sprite, in its own pose, its drawing whole and unchanged:", "Every figure is drawn as one clean, whole sprite figure in its stated pose, its drawing unchanged by any effect:")
fx(ALL, "a quiver on", "a closed quiver on")
fx(ALL, "a quiver on its back" if False else "closed quiver on", "closed quiver, a flap covering the arrows, on")
fx(ALL, "waiting his turn ahead of the others, to their right,", "waiting his turn, the rightmost merc, on the same path line,")
fx(C8, "the front skeleton", "the first skeleton"); fx(W8, "the front bandit", "the first bandit")
fx(C8, "as tall as the women", "as tall as the priestess")
fx(C8, "half again as broad as the orc", "a little broader than the orc")
fx(C8, "the tallest figure in the picture,", "about 62% of the frame's height, the tallest figure,")
fx(C8, "no two weapons or bones overlap.", "no two weapons cross each other, each skeleton's weapon held clear of its shield; no loose bones lie on the ground.")
fx(C8, "two iron braziers behind the path at about 30% and 80% of the width,", "two iron braziers standing back against the mausoleum walls, behind the figures, at about 48% and 97% of the width,")
# Q30 frost
fx(['Q30'], "the other hand raised beside his face, his sleeves blown back,", "the other hand raised beside his face,")
fx(['Q30'], "a thick stream of icy blue light and swirling snow arcs high over the orc's head", "a thick stream of icy blue light and swirling round flecks of snow arcs high over the orc's head, passing well above every health bar,")
fx(['Q30'], "a big round burst of pale blue frost mist and bright white light explodes round the brute's chest, wider than the brute, thrown out with round flecks of snow and small glittering ice chips;",
   "a big round soft burst of bright cyan-blue frost mist and white light swells round the brute's body from hips to collarbones, a little wider than the brute, its skull and green eye-fire clear above it, thrown out with round flecks of snow and small round beads of ice;")
fx(['Q30'], "its bones, shield and club still drawn as they are under the wash;", "its bones, shield and club still drawn as they are under the wash, its eye-fire still green; no ice forms on its bones, shield or club, the frost is only light and mist around it;")
fx(['Q30'], "the thick arcing stream of icy blue light and snow;", "the thick arcing stream of icy blue light and round snow flecks;")
fx(['Q30'], "the big round burst of frost mist, snow and ice chips at the brute;", "the big round burst of frost mist, snow flecks and round ice beads at the brute;")
fx(['Q30'], "a ring of blue light on the paving round his feet;", "a bright ring of icy blue light on the paving round his feet;")
# Q31 holy
fx(['Q31'], "resting flat on her open upturned palm at chest height, its chain wrapped round her wrist, blazing with gold light,", "resting flat on her open upturned palm, her arm stretched out toward the foes at shoulder height, its chain wrapped round her wrist, glowing with a big round soft-edged gold halo,")
fx(['Q31'], "from the charm a great wave of bright golden light rolls out to the right, starting past the orc at about 46% of the width, over the paving and all three skeletons, a soft-edged curved front of light like a slow golden tide, bright and strong.",
   "from the charm a soft gold glow fills the air round the squad, lighting their backs; past the orc, at about 46% of the width, it gathers into a great wave of golden light rolling right along the paving and round all three skeletons, each skeleton drawn in front of it: a tall, bright curved band of golden light with a soft edge, like a rushing tide.")
fx(['Q31'], "washed a see-through glowing gold,", "washed a see-through bright white-gold, clearly lighter than the bones, with a gold glow behind its outline,")
fx(['Q31'], "round gold sparks burst off each one and thick curls of green smoke stream up from each, as the light burns the grave-magic out of them;",
   "bright round gold motes stream off each one and thick curls of green smoke rise from behind their shoulders, clear of their skulls, as the light drives the grave-magic out of them, their bones unmarked, their green eye-fire still burning;")
fx(['Q31'], "the blazing gold glow of the charm", "the big round gold glow of the charm")
fx(['Q31'], "the round gold sparks bursting off them and the thick green smoke rising from them;", "the bright round gold motes streaming off them and the thick green smoke rising behind them;")
# the woods
fx(W8, "bare a muddy forest track all the way", "bare muddy track all the way")
fx(W8, "his war-hammer's head tucked behind his shield;", "his war-hammer hanging at his belt, its head hidden behind his low-held shield;")
fx(W8, "held upright at his side, blade at the top, below his health bar, against open fog.", "held upright at his side, blade at the top, its tip well below his health bar with a clear gap between them, against open fog.")
fx(W8, "twice as broad as the wolfkin", "a third broader than the wolfkin")
fx(W8, "by far the tallest figure in the picture,", "about 62% of the frame's height, the tallest figure,")
fx(W8, "beading on leaves, fur and steel.", "beading on leaves, ferns and the ground.")
fx(W8, "a tall blazing orange-red aura of flickering light rising behind his whole body to above his head, a stream of bright round orange embers rising off him,",
   "a tall soft-edged deep-red aura of glowing light rising behind his whole body to the top of his head, a stream of bright round red embers rising off him,")
fx(['Q32'], "a clearly visible dome of glowing blue light round his whole body, its surface a faint honeycomb lattice of hexagons with a bright blue rim,",
   "a bright dome of glowing blue light hugging his outline, a hand's width beyond it, its surface a soft honeycomb pattern of glowing hexagons with a bright blue rim,")
fx(['Q32'], "the brute is bleeding: a spray of big round red droplets flying off his body and falling, splashing into small red spots on the ground round his feet, and a pulsing see-through red wash over his whole figure,",
   "the brute carries the bleed status, his skin and clothes unmarked: big round red droplets falling round him in the air, none on his body, splashing into small red spots on the ground round his feet, and a see-through red wash over his whole figure,")
fx(['Q32'], "the archer is weakened: a see-through dull grey wash over his whole figure, the colours of his drawing dimmed under it, and thick grey-purple wisps",
   "the archer is weakened, standing tall in his idle pose: a see-through violet-grey wash over his whole figure, and thick dark violet wisps")
fx(['Q32'], "a round swirl of orange sparks just closing in it", "a ring of orange sparks just closing in it")
fx(['Q32'], "his shield arm flung up beside his head, his face showing;", "his shield arm flung up beside his head, his hatchet arm hanging down at his side, his face showing;")
fx(['Q32'], "and behind it bursts a big round ball of orange fire from his knees to above his shoulders, bright yellow-white at its heart and deep orange at its rim, a little wider than him, his face showing at its top edge;",
   "and behind him bursts a big round ball of orange fire, from his knees to his shoulders, bright yellow-white at its heart and deep orange at its rim, a little wider than him, his whole head and face in front of and above it, the brightest thing in the picture;")
# Q33
fx(['Q33'], "her throwing arm still stretched up toward the right in the follow-through of the throw,", "her throwing arm stretched forward and up toward the right, her open hand just released,")
fx(['Q33'], "just past the wolfkin, at about 48% of the width, above the gap between the lines:", "high in the air at about 48% of the width, above the gap and above every health bar, just past the top of its arc, the brightest thing in the picture:")
fx(['Q33'], "the arc passing well above every health bar and the glaive's blade, now dropping toward the brute's chest;", "the arc passing well above every health bar and the glaive's blade, starting to drop toward the brute's chest;")
fx(['Q33'], "tall bright orange flames licking up over his whole figure from his boots to his shoulders, his face clear above them,",
   "tall see-through orange flames rising round his outline from boots to shoulders, every line of his drawing showing through them, his face clear above them,")
fx(['Q33'], "the archer is stunned: a ring of five round bright yellow sparks spinning in a circle above his head,", "the archer is stunned, standing in his idle pose with a calm face: five small round glowing yellow orbs circling above his head,")
print('round 8 reader fixes applied')

# size test: the model draws figures near 0.36-0.45 of the frame for any ratio asked; pin the feet and head lines instead
PIN = ("The figures are big, filling the frame from top to bottom: every foot stands on a ground line at about 90% of the frame's height from the top; "
       "the top of the {lead}'s head is at about 32% from the top, the tops of the other two mercs' heads at about 38%, the brute's at about 26%; "
       "only a thin band of scenery and sky shows above the heads, the health bars just above them, inside the frame.")
STAGE_OLD = "a level walking path of {g} across the lower third of the frame, running on unbroken to the bottom edge"
for src, dst, lead, g, big in (('Q30', 'Q30b', 'orc', 'worn paving', BIG_C), ('Q32', 'Q32b', 'wolfkin', 'a muddy forest track', BIG_W), ('Q33', 'Q33b', 'wolfkin', 'a muddy forest track', BIG_W)):
    lines_replace(src, dst, [(STAGE_OLD.format(g=g), f"a level walking path of {g} across the bottom tenth of the frame, running on unbroken to the bottom edge"),
                             (f"The figures are big on the stage: {big}", PIN.format(lead=lead) + " The three mercs fill the left half of the stage.")])
print('size test prompts written: Q30b Q32b Q33b')

# size round 2: pinned lines lifted Q30b/Q32b to 0.44-0.51 (asked 0.52-0.64); ask higher on all four fights
PIN2 = ("The figures are big, filling the frame from top to bottom: every foot stands on a ground line at about 91% of the frame's height from the top; "
        "the top of the {lead}'s head is at about 22% from the top, the tops of the other two mercs' heads at about 28%, the brute's at about 18%; "
        "only a thin band of scenery and sky shows above the heads, the health bars just above them, inside the frame.")
for src, dst, lead, g, big in (('Q30', 'Q30c', 'orc', 'worn paving', BIG_C), ('Q31', 'Q31c', 'orc', 'worn paving', BIG_C),
                               ('Q32', 'Q32c', 'wolfkin', 'a muddy forest track', BIG_W), ('Q33', 'Q33c', 'wolfkin', 'a muddy forest track', BIG_W)):
    lines_replace(src, dst, [(STAGE_OLD.format(g=g), f"a level walking path of {g} across the bottom tenth of the frame, running on unbroken to the bottom edge"),
                             (f"The figures are big on the stage: {big}", PIN2.format(lead=lead) + " The three mercs fill the left half of the stage.")])
print('size round 2 prompts written: Q30c-Q33c')

# Q33d: Q33b's size, the elf clear of the left edge, the fireball further along its arc, plainly dropping onto the brute
lines_replace('Q33b', 'Q33d', [
  ("the elf at about 10% of the width", "the elf at about 11% of the width, her whole figure and robe inside the frame with a clear margin at the left edge"),
  ("high in the air at about 48% of the width, above the gap and above every health bar, just past the top of its arc, the brightest thing in the picture:",
   "at about 64% of the width, past the first bandit and above the brute's health bar, well along its arc and dropping steeply onto the brute's chest, "
   "a short gap from him, the brightest thing in the picture:"),
  ("the arc passing well above every health bar and the glaive's blade, starting to drop toward the brute's chest;",
   "the arc rising from her hand, passing well above every health bar and the glaive's blade, and coming down onto the brute;")])
print('Q33d written')
# Q33e, Q33f: two more draws of Q33d's prompt (the drawn size varies draw to draw: Q33b 0.48, Q33d 0.41 for one size line)
for n in ('Q33e', 'Q33f'): open(f'{here}/prompts/{n}.txt', 'w').write(open(f'{here}/prompts/Q33d.txt').read())
