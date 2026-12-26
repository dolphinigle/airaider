"""Round 16 (the designer: the far left/right "shouldnt have a wall before that ... should have built-in wall"; "the basement wall needs way more variety, i keep noticing the same rock pattern").
python3 edges2.py -> raw/plan/{o-up,o-down,w-down-a,w-down-b,w-down-c}.png + prompts.  An outer wall is ONE piece, drawn as the LEFT edge, the seam at SEAM; a cellar wall has its own stones in every strip, laid out in the plan. 1 px = 1 page unit, the floor at y 852."""
import random, plan as P, walls2 as V; from PIL import Image, ImageDraw
H, M, L = P.H, P.M, Image.LANCZOS; UW, US, UX, USEAM = 250, 276, 20, 130; DW, DS, DX, DSEAM = 410, 415, 6, 290
LOG, LOG2, POST, PROP, EARTH = (186, 122, 66), (160, 100, 54), (124, 80, 46), (187, 96, 54), (164, 102, 74)
HEAD = 'The first attached picture is a plan in flat colours: it gives the place, the size and the outline of every part. The second shows finished pieces of the same fort: match their material, their colours, their light and their finish. '
def save(i, im, w): im.save(f'{H}/raw/plan/{i}.png'); open(f'{H}/prompts/{i}.txt', 'w').write(HEAD+w+P.TAIL2)
num = lambda T: ' '.join(f'{k}) {t}.' for k, t in enumerate(T, 1))
OW, OP, OS, OX, OSEAM = 294, 100, 330, 14, 174   # the outer wall: a stout outer post, then the accepted wall's own log ends and inner post
def up():   # round 17: built as the walls between the rooms are, one frame with the log ends stacked in it (sideways logs were "really ugly, it doesnt fit with how the walls are done")
    im = Image.new('RGB', (1672, 941), M); d = ImageDraw.Draw(im); s = V.strip('v-up2', 2)
    for n in range(5):
        x = OX+n*OS; im.paste(s.crop((46, 0, 240, 941)), (x+OP, 0)); d.rectangle((x, 0, x+OP, 941), fill=(150, 94, 52)); d.rectangle((x+OP-7, 0, x+OP, 941), fill=(70, 40, 28)); [d.rectangle((x-3, y, x+OP-4, y+44), fill=(214, 176, 112)) for y in (150, 520)]
    T = ['plain and sound', 'a few small dark star-shaped cracks in the log ends and one down the outer post', 'other small cracks, a little moss where the logs meet', 'ivy with small white blossoms climbs up the outer post', 'a round blue shield with a white leaping stag hangs on the outer post']
    save('o-up3', im, 'It shows five times the outer wall of the log fort at its far left end. Each is one single wall, built just as the walls between the rooms are: a frame of squared dark-golden timber posts with round logs stacked inside it, their cut ends towards us. The log ends and the slim right post are finished already: keep them as they are. The left post is still flat colour: finish it in the very same timber, light and line as the right one, but more than twice as thick, one mighty squared corner post with chamfered edges, clear wood grain and a bright lit left edge, bound with thick rope at the two pale bands. It is the strong corner that carries the whole fort.'+' All five are the same wall; only this differs, from left to right: '+num(T)+' The walls run off the top and the bottom of the picture; both sides are straight and upright.')
def foot():   # the same five walls on the ground floor: only the stone under them is new
    im = Image.open(f'{H}/raw/pics/o-up3.png').convert('RGB'); d = ImageDraw.Draw(im)
    for a, z in ((21, 309), (353, 639), (683, 967), (1009, 1300), (1345, 1631)): d.rectangle((a-12, 690, z+4, 772), fill=(150, 148, 156)); d.rectangle((a-16, 776, z+6, 941), fill=(132, 130, 140))
    save('o-foot', im, 'It shows five times the outer wall of the log fort where it meets the ground. The wall is finished: keep it just as it is. Under it, where the plan is flat grey, finish the stone footing it stands on: two courses of big, squared, light grey fieldstone blocks with softly rounded edges and bright tops, the upper course of two blocks, the lower course a little wider, of three blocks, the timber standing firmly on it with a soft shadow below. The blocks lie a little differently in each of the five. The stone runs off the bottom of the picture.')
def rock(gx, w): G = Image.open(f'{H}/raw/page/k/ground3.webp').convert('RGB'); z = G.width/14400; return G.crop((round(gx*z), round(1300*z), round((gx+w)*z), round(2241*z))).resize((w, 941), L)
def down():
    R = random.Random(11); im = Image.new('RGB', (1672, 941), M)
    for n, gx in enumerate((900, 3700, 7300, 11000)):
        x = DX+n*DS; g = rock(gx, DW); a = g.copy(); d = ImageDraw.Draw(a); d.rectangle((DW-78, 0, DW-1, 941), fill=PROP); m = Image.new('L', g.size, 0); e = ImageDraw.Draw(m); y = -40+n*23
        while y < 941: h = R.randint(80, 210); e.ellipse((DW-190, y, DW-78+R.randint(6, 44), y+h), fill=255); y += h+R.choice((-20, 20, 70))
        a.paste(g, (0, 0), m); im.paste(a, (x, 0))
    save('o-down', im, 'It shows four times the far left end of a cellar dug into rock, each alone: rough natural rock, held back on its right side by one single stout squared prop of dark timber. Redraw them with rock and prop kept where they are: the rock is a rough, uneven face of big boulders and packed earth that bulges against the prop and laps over its outer edge here and there, with soft deep shade where stone touches wood. Boulders lie in front of the outer edge of the prop in many places, so that edge is a wavy, broken line, never one straight cut. There is no other post, plank or wall. Each is as wide as in the plan, 410 pixels, two thirds of it rock. The left side of each stays plain rough rock right to its edge, evenly lit. In each of the four the boulders are different in shape, size and place; besides that only this differs, from left to right: '+num(['nothing more', 'a few thin roots hang out between the stones', 'a few small pale glowing mushrooms in a crack', 'a small iron lantern glowing on a hook on the prop'])+' They run off the top and the bottom of the picture; the right side of each is the straight upright edge of the prop.')
def walls(i, seed, T, how):
    R = random.Random(seed); im = Image.new('RGB', (1672, 941), M); d = ImageDraw.Draw(im); C = [(203, 131, 85), (217, 144, 90), (232, 176, 133), (217, 144, 90)]   # measured on the accepted cellar wall
    for n in range(6):
        x = 26+n*276; c = Image.new('RGB', (240, 941), EARTH); e = ImageDraw.Draw(c); kind = how[n]; B = []   # kind: (how many stones, smallest, biggest)
        for _ in range(4000):
            if len(B) >= kind[0]: break
            w = R.randint(kind[1], kind[2]); h = round(w*R.uniform(.6, 1.05)); a, b = R.randint(40, 200-w//2), R.randint(-30, 920)
            if all(abs(a+w/2-p-r/2) > (w+r)/2+5 or abs(b+h/2-q-s/2) > (h+s)/2+5 for p, q, r, s in B): B.append((a, b, w, h))
        for a, b, w, h in B: k = min(w, h)*R.uniform(.25, .5); e.rounded_rectangle((a, b, a+w, b+h), k, fill=R.choice(C))
        e.rectangle((0, 0, 57, 941), fill=PROP); e.rectangle((182, 0, 239, 941), fill=PROP); im.paste(c, (x, 0))
    save(i, im, 'Draw six narrow upright strips of the wall of this fort\'s cellar, each alone, side by side: packed dug earth with stones in it, between two squared props of timber. All six are the same earth, the same kind of stone, the same timber and the same light, but no two show the same stones: in each strip the stones lie just where the plan has them, each with its own natural, uneven shape. From left to right: '+num(T)+' The strips run off the top and the bottom of the picture; every strip is exactly as wide as in the plan, its two edges straight and upright.')
BIG, MID, SMALL, FEW, PACK = (13, 84, 128), (24, 46, 96), (46, 26, 58), (8, 40, 84), (30, 60, 110)
if __name__ == '__main__':
    im = Image.new('RGB', (1672, 941), M); u = Image.new('RGB', (480, 941)); [u.paste(V.strip('v-up2', n), (240*k, 0)) for k, n in enumerate((2, 0))]; u.save(f'{H}/raw/plan/look-wall-u.png'); im = Image.new('RGB', (480, 941)); [im.paste(V.strip('v-down2', n), (240*n, 0)) for n in (0, 1)]; im.save(f'{H}/raw/plan/look-wall-d.png')   # two strips close together: a look with six strips in it was copied, layout and all
    up(); foot(); down()
    walls('w-down-a', 21, ['a few big boulders', 'middling stones of all sizes', 'many small stones and pebbles', 'mostly bare packed earth with a few stones', 'big stones packed close together', 'middling stones in loose layers'], [BIG, MID, SMALL, FEW, PACK, MID])
    walls('w-down-b', 47, ['big and small stones, a few small dark cracks', 'mostly bare earth with one long crack', 'close packed stones, two of them split', 'many small stones and a few thin roots', 'a few big boulders with a little moss', 'middling stones, a little water trickling down between them'], [MID, FEW, PACK, SMALL, BIG, MID])
    walls('w-down-c', 83, ['pale glowing mushrooms grow in a crack', 'a cluster of small blue crystals sticks out between the stones', 'a small iron lantern hangs on a hook', 'a coil of rope and a pickaxe hang on a peg', 'thick roots push through between the stones', 'the skull and two bones of an old beast lie half buried in the earth'], [MID, BIG, SMALL, FEW, PACK, MID])
