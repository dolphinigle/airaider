"""Tier 2 by the rules settled on tier 1 (D-1103 pts 2740, 2748; "go fix T2, same rules, the railing must be short"): outer walls one piece, built as the walls are; cellar edges one prop and rock; every wall its own stones; one low railing.
python3 tier2b.py [foot] -> raw/plan/t2-{out,foot,rock,wd-a,wd-b,wd-c,wu-a,rope}.png + prompts.  Sizes are tier 1's (edges2.py, rails.py); the material is the first tier 2 wall sheet's own (t2-wall)."""
import sys, random, numpy as np, plan as P, walls2 as V, edges2 as E, tier2 as T; from PIL import Image, ImageDraw
H, M, L = P.H, P.M, Image.LANCZOS; UPW, DNW = V.strip('t2-wall', 0), V.strip('t2-wall', 3)
def tones(s, box): a = np.asarray(s.crop(box)).astype(float).reshape(-1, 3); l = a.mean(1); return [tuple(int(v) for v in np.median(a[abs(l-q) < 6], 0)) for q in np.quantile(l, [.1, .4, .55, .7, .85])]
CU, CD, TI = tones(UPW, (10, 60, 230, 880)), tones(DNW, (66, 60, 174, 880)), tones(DNW, (8, 60, 50, 880))[2]
HEAD = 'The first attached picture is a plan: it gives the place, the size and the outline of every part. The second shows the finished wall of the same small castle: match its material, its colours, its light and its finish. '
def save(i, im, w, head=HEAD): im.save(f'{H}/raw/plan/{i}.png'); open(f'{H}/prompts/{i}.txt', 'w').write(head+w+P.TAIL2)
num = E.num; new = lambda: (lambda im: (im, ImageDraw.Draw(im)))(Image.new('RGB', (1672, 941), M))
def looks():
    for n, s in (('u', (0, 1)), ('d', (3, 4))): im = Image.new('RGB', (480, 941)); [im.paste(V.strip('t2-wall', k), (240*q, 0)) for q, k in enumerate(s)]; im.save(f'{H}/raw/plan/look-t2-{n}.png')
def corner(d, x, w, y0, y1, seed):   # big squared corner stones, a long and a short one by turns, keyed into the wall
    y, k = y0, 0
    while y < y1: h = 92+(seed*7+k*13) % 17; d.rectangle((x+2, y+2, x+w+(44 if k % 2 else 6), y+h-3), fill=CU[3 if k % 3 else 4], outline=CU[0], width=4); y += h; k += 1
def out():
    im, d = new()
    for n in range(5): x = E.OX+n*E.OS; im.paste(UPW.crop((46, 0, 240, 941)), (x+E.OP, 0)); d.rectangle((x, 0, x+E.OP, 941), fill=CU[0]); corner(d, x, E.OP, -30, 960, n)
    save('t2-out', im, 'It shows five times the outer wall of the castle at its far left end. Each is one single wall of rough brown stone blocks. Its right part is finished already: keep it. Its left part is flat colour: finish it in the very same stone, colour, light and line, as the strong corner of that same wall: big, squared, roughly hewn corner stones, one on the other, a long one and a short one by turns, the long ones reaching into the wall so that corner and wall are one piece of masonry with no line running down between them. The outer edge is straight and upright, with softly chipped corners. All five are the same wall; only this differs, from left to right: '+num(['plain and sound', 'a few small dark cracks and a chipped corner', 'other small cracks, a little moss in the joints', 'ivy with small white blossoms climbs up the corner stones', 'a round green shield with a white leaping stag hangs on the corner stones'])+' The walls run off the top and the bottom of the picture; both sides are straight and upright.')
def foot():
    p = Image.open(f'{H}/raw/pics/t2-out.png').convert('RGB'); a = np.asarray(p).astype(int); m = ~((a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 110)); e = np.flatnonzero(np.diff(np.r_[0, m[200:650].mean(0) > .5, 0].astype(int))); R = [(int(u), int(v)) for u, v in zip(e[::2], e[1::2]) if v-u > 150]; assert len(R) == 5, R; im = p.copy(); d = ImageDraw.Draw(im)
    for u, z in R: d.polygon([(u, 610), (u-18, 720), (u-20, 941), (z, 941), (z, 720), (u+90, 720)], fill=CU[3]); [d.line((u-20, y, z, y), fill=CU[0], width=5) for y in (720, 800, 880)]
    save('t2-foot', im, 'It shows five times the outer wall of the castle where it meets the ground. The wall is finished: keep it just as it is. Its foot is flat colour: finish it in the very same brown stone as a sturdy buttress that grows out of the wall: big rough blocks in level courses, the corner sloping a little outward to a wider base with one sloped, worn top stone, a little green moss low down. The blocks lie a little differently in each of the five. The stone runs off the bottom of the picture.')
def rock():
    R = random.Random(5); im, d0 = new(); W, S = E.DW, E.DS
    for n, gx in enumerate((2100, 5200, 8600, 12300)):
        x = E.DX+n*S; g = E.rock(gx, W); a = g.copy(); d = ImageDraw.Draw(a); d.rectangle((W-78, 0, W-1, 941), fill=TI); m = Image.new('L', g.size, 0); e = ImageDraw.Draw(m); y = -40+n*31
        while y < 941: h = R.randint(80, 210); e.ellipse((W-190, y, W-78+R.randint(6, 44), y+h), fill=255); y += h+R.choice((-20, 20, 70))
        a.paste(g, (0, 0), m); im.paste(a, (x, 0))
    save('t2-rock', im, 'It shows four times the far left end of the castle\'s cellar, dug into rock, each alone: rough natural rock, held back on its right side by one single stout squared prop of dark timber with iron bands. Redraw them with rock and prop kept where they are: the rock is a rough, uneven face of big boulders and packed earth that bulges against the prop; boulders lie in front of the outer edge of the prop in many places, so that edge is a wavy, broken line, with soft deep shade where stone touches wood. There is no other post, plank or wall. The left side of each stays plain rough rock right to its edge, evenly lit. In each of the four the boulders are different in shape, size and place; besides that only this differs, from left to right: '+num(['nothing more', 'a few thin roots hang out between the stones', 'a few small pale glowing mushrooms in a crack', 'a small iron lantern glowing on a hook on the prop'])+' They run off the top and the bottom of the picture; the right side of each is the straight upright edge of the prop.')
def down(i, seed, text, how):
    R = random.Random(seed); im, d = new()
    for n in range(6):
        N_, lo, hi = how[n]; c = Image.new('RGB', (240, 941), CD[0]); e = ImageDraw.Draw(c); B = []
        for _ in range(9000):
            if len(B) >= N_: break
            w = R.randint(lo, hi); h = round(w*R.uniform(.6, .95)); a, b = R.randint(44, 196-w//2), R.randint(-30, 920)
            if all(abs(a+w/2-p-r/2) > (w+r)/2+3 or abs(b+h/2-q-s/2) > (h+s)/2+3 for p, q, r, s in B): B.append((a, b, w, h))
        for a, b, w, h in B: e.rounded_rectangle((a, b, a+w, b+h), min(w, h)*R.uniform(.3, .5), fill=R.choice(CD[1:]))
        e.rectangle((0, 0, 57, 941), fill=TI); e.rectangle((182, 0, 239, 941), fill=TI); im.paste(c, (26+n*276, 0))
    save(i, im, 'Draw six narrow upright strips of the wall of this castle\'s cellar, each alone, side by side: rough rounded brown fieldstone, packed close, between two squared props of dark timber. All six are the same stone, the same timber and the same light, but no two show the same stones: in each strip the stones lie just where the plan has them, each with its own natural, uneven shape, smaller stones filling the gaps. From left to right: '+num(text)+' The strips run off the top and the bottom of the picture; every strip is exactly as wide as in the plan, 240 pixels, its two edges straight and upright.')
def upw(i, seed, text):
    R = random.Random(seed); im, d = new()
    for n in range(6):
        c = Image.new('RGB', (240, 941), CU[0]); e = ImageDraw.Draw(c); y = -R.randint(0, 60)
        while y < 941:
            h = R.choice((52, 66, 78, 96)); x = -R.randint(0, 90)
            while x < 240: w = R.randint(62, 168); e.rounded_rectangle((x+2, y+2, x+w-3, y+h-3), 7, fill=R.choice(CU[1:])); x += w
            y += h
        im.paste(c, (26+n*276, 0))
    save(i, im, 'Draw six narrow upright strips of the wall of this castle, each alone, side by side: rough brown stone blocks laid in courses, bright in the daylight. All six are the same stone, the same mortar and the same light, but no two show the same blocks: in each strip the blocks lie just where the plan has them. From left to right: '+num(text)+' The strips run off the top and the bottom of the picture; every strip is exactly as wide as in the plan, 240 pixels, its two edges straight and upright.')
def rail():
    im, d = new(); DK = tuple(int(v*.8) for v in TI)
    for k in range(5):
        y = 46+k*184; d.rectangle((0, y+16, 1672, y+38), fill=TI)
        for x in range(196-320, 1992, 320): d.rectangle((x-20, y, x+20, y+93), fill=DK)
    save('t2-short', im, 'Draw five low railings of this castle\'s walkway, one above the other, exactly as low as in the plan: short, stout squared posts of dark timber with a flat chamfered cap and a small iron band, joined near their top by one single squared handrail of the same dark timber, straight and level, pegged into the posts. There is only this one rail; all below it is open magenta. Clear bright edges on top, so that it reads well at a small size. All five are the same railing, same posts, same rail, same height; only this differs, from top to bottom: '+num(['plain', 'the posts a little worn, with small cracks', 'one rail is mended with a small iron strap in its middle', 'a thin green vine with a few small leaves winds round one rail', 'small nicks and a paler, newer post'])+' Each runs off both sides of the picture.', 'The first attached picture is a plan in flat colours: it gives the place and the size of every part. The second shows finished timber and stone of the same small castle: match its dark timber, its light and its finish. ')
BIG, MID, SMALL, PACK, MIX = (20, 80, 118), (34, 50, 90), (70, 30, 56), (40, 60, 100), (48, 34, 100)
if __name__ == '__main__':
    looks()
    if 'foot' in sys.argv: foot(); sys.exit()
    out(); rock(); rail(); upw('t2-wu-a', 9, ['plain and sound', 'plain and sound', 'plain, two blocks a little paler', 'a few small dark cracks', 'one long crack and a chipped block', 'small cracks and a little moss in the joints'])
    down('t2-wd-a', 13, ['a few big boulders', 'middling stones of all sizes', 'many small stones', 'big stones packed close together', 'big and small stones mixed', 'middling stones'], [BIG, MID, SMALL, PACK, MIX, MID])
    down('t2-wd-b', 37, ['big and small stones, a few small dark cracks', 'middling stones, two of them split', 'many small stones and a few thin roots', 'a few big boulders with a little moss', 'close packed stones with one long crack', 'middling stones, a little water trickling down between them'], [MIX, MID, SMALL, BIG, PACK, MID])
    down('t2-wd-c', 71, ['pale glowing mushrooms grow in a crack', 'a cluster of small green crystals sticks out between the stones', 'a small iron lantern hangs on a hook', 'a coil of rope and a pickaxe hang on a peg', 'thick roots push through between the stones', 'a small rusty shield hangs on a nail'], [MID, BIG, SMALL, PACK, MIX, MID])
