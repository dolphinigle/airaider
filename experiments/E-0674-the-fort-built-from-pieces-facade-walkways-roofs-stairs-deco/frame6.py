"""Round 32: every piece of a tier's frame from the concept table (concept.py) and that tier's concept picture.  python3 frame6.py <tier> first|frame|foot|roofs|small|winter [ids] -> raw/plan, prompts, raw/queue-t<tier>-<stage>.txt
first = one wall sheet above and one below; frame needs them; foot needs t<n>-out. All prompts at once: python3 frame6.py all (writes prompts6/<tier>.txt to read, draws nothing)."""
import sys, os, json, random, numpy as np, concept, tiers as S, crowns as R, edges2 as E, bulk as B; from PIL import Image, ImageDraw
H, M, L, new, num, STEP, X0 = S.H, S.M, S.L, S.new, S.num, S.STEP, S.X0; QUEUE = []; DRY = False; TXT = {}
P = {   # plan colours and the crops of the concept picture (2016 x 1533) to look at
 1: dict(crop={'wall': (640, 440, 1360, 740), 'down': (560, 740, 1240, 1240), 'side': (40, 440, 830, 760)}, kind='posts', up=[(110, 68, 40), (182, 128, 78), (194, 138, 84), (204, 148, 92), (212, 156, 98)], post=(204, 150, 94), dn=[(76, 48, 48), (112, 74, 70), (122, 82, 76), (134, 92, 84), (150, 106, 96)], pier=(170, 112, 68), pale=(222, 178, 124), front=(150, 96, 58), iron=(214, 184, 134), roof=(140, 96, 72), coping=(196, 146, 92), tim=(150, 98, 60), chim=(140, 132, 128)),
 2: dict(crop={'wall': (780, 620, 1230, 880), 'down': (560, 850, 1240, 1240), 'side': (50, 620, 830, 880)}, kind='blocks', up=[(92, 62, 52), (158, 116, 96), (172, 128, 106), (184, 140, 116), (196, 152, 126)], post=None, dn=[(58, 38, 34), (112, 78, 62), (124, 88, 70), (136, 98, 78), (148, 108, 86)], pier=(104, 66, 46), pale=(200, 160, 132), front=(104, 66, 46), iron=(104, 66, 46), roof=(186, 92, 76), coping=(110, 72, 50), tim=(120, 78, 52), chim=(150, 112, 96)),
 3: dict(crop={'wall': (790, 560, 1230, 835), 'down': (60, 830, 960, 1290), 'side': (60, 400, 820, 835)}, kind='blocks', post=None, chim=(182, 170, 181), **{k: S.C[3][k] for k in ('up', 'pale', 'front', 'iron', 'roof', 'coping', 'tim')}, pier=(118, 112, 130), dn=[(44, 42, 52), (96, 91, 106), (103, 98, 114), (110, 105, 121), (118, 112, 130)]),
 4: dict(up_h=(112, 146), dn_h=(92, 118), crop={'wall': (770, 630, 1250, 850), 'down': (440, 840, 1240, 1290), 'side': (60, 640, 800, 860)}, kind='blocks', up=[(150, 132, 140), (214, 198, 200), (224, 210, 210), (232, 220, 218), (240, 230, 226)], post=None, dn=[(150, 118, 114), (208, 174, 166), (216, 182, 174), (224, 190, 182), (230, 198, 190)], pier=(226, 192, 184), pale=(238, 228, 224), front=(214, 198, 200), iron=(96, 54, 46), roof=(62, 90, 166), coping=(236, 226, 224), tim=(96, 54, 46), chim=(224, 210, 210)),
 5: dict(crop={'wall': (790, 680, 1240, 920), 'down': (840, 890, 1270, 1270), 'side': (190, 690, 700, 910)}, kind='pillar', up=[(150, 140, 146), (226, 214, 208), (240, 230, 224), (246, 238, 232), (250, 246, 242)], post=(222, 170, 70), dn=[(30, 28, 34), (58, 54, 62), (66, 62, 70), (74, 70, 78), (82, 78, 86)], pier=(66, 62, 70), col=(214, 202, 200), cap=(214, 164, 70), low=((206, 198, 200), (196, 146, 60)), pale=(246, 240, 236), front=(228, 218, 214), line=(222, 170, 70), iron=(222, 170, 70), roof=(66, 62, 74), coping=(222, 170, 70), tim=(236, 230, 226), chim=(240, 234, 230)),
 6: dict(crop={'wall': (780, 440, 1250, 860), 'down': (60, 860, 760, 1290), 'side': (440, 440, 860, 680)}, kind='pillar', up=[(20, 80, 66), (34, 128, 104), (44, 150, 122), (60, 168, 138), (210, 206, 214)], post=(206, 202, 212), rib=(214, 210, 218), dn=[(70, 68, 80), (132, 128, 140), (142, 138, 150), (152, 148, 160), (162, 158, 170)], pier=(146, 142, 154), col=(104, 158, 168), cap=(186, 182, 194), low=((196, 192, 200), (150, 146, 158)), pale=(218, 214, 222), front=(190, 186, 196), line=(44, 150, 122), iron=(158, 184, 212), roof=(140, 184, 220), coping=(206, 202, 212), tim=(206, 202, 212), chim=(206, 202, 212))}
TAIL = S.P.TAIL2
def head(c): return f'The first attached picture is a rough plan in flat colours: it gives the place and the size of every part. The second is the picture of the fort these pieces belong to, {c["name"]}: match its materials, its colours, its light and its finish. '
def again(c): return 'The first attached picture is a plan: it gives the place, the size and the outline of every part. The second shows finished wall of the same fort: match its material, its colours, its light and its finish. '
FINE = [('mended in one place', 'plain and polished'), ('a little worn', 'its veins a little stronger'), ('slightly bent in one place', 'plain and gleaming'), ('a chipped edge and a little moss', 'one fine short crack'), ('a chipped edge', 'one fine short crack'), ('the middle one old and worn', 'the middle one just as plain')]   # a palace is looked after
def save(t, i, im, text, look, style=TAIL):
    if t > 4: text = __import__('functools').reduce(lambda x, q: x.replace(*q), FINE, text)
    TXT[i] = text+style
    if DRY: return
    im.save(f'{H}/raw/plan/{i}.png'); open(f'{H}/prompts/{i}.txt', 'w').write(text+style); QUEUE.append(f'{i} {i} {look}')
def looks(t):
    F = Image.open(f'{H}/../../docs/img/concept-art/hold/tiers/fort-T{t}.jpg').convert('RGB'); F.crop((0, 0, F.width, round(F.height*.55))).resize((1672, round(1672*F.height*.55/F.width)), L).save(f'{H}/raw/plan/look{t}-castle.png')
    for k, b in P[t]['crop'].items(): c = F.crop(b); c.resize((1672, round(c.height*1672/c.width)), L).save(f'{H}/raw/plan/look{t}-{k}.png')
def side(d, x0, x1, r, fill, a=4):   # an upright post whose two sides waver by a few pixels
    ys = list(range(-20, 981, 80)); p = [(x0+r.randint(-a, a), y) for y in ys]; q = [(x1+r.randint(-a, a), y) for y in ys]; d.polygon(p+q[::-1], fill=fill)
def strips(i, pad=18):   # the six strips of a drawn wall sheet, found where they are and brought to 240 wide: the painter does not keep the plan's spacing
    im = Image.open(f'{H}/raw/pics/{i}.png').convert('RGB').resize((1672, 941), L); return [im.crop((a-pad, 0, b+pad, 941)).resize((240+2*pad, 941), L) for a, b in found(np.asarray(im))]
def found(q, want=6):
    import cut2 as K; q = q.astype(int); m = (q[..., 3] > 128) if q.shape[-1] == 4 else ~((q[..., 0] > 170) & (q[..., 2] > 170) & (q[..., 1] < 110)); Z = K.runs(m[150:800].mean(0) > .5, 100); assert len(Z) == want, Z; return Z
# walls above and below follow the tier's own five wide roof, in its hand (point 2801): so the roofs are drawn first
def roofhead(t): return f'The first attached picture is a rough plan in flat colours: it gives the place and the size of every part. The second is the middle of the roof of the same fort, {concept.T[t]["name"]}. Draw the parts in just the same hand as that roof: the same way of building, the same materials and colours, the same bold dark outlines and the same clean shading. '
WALL = '\n\nEverything else is one flat, even magenta, #FF00FF, right up to the edge of each piece. No shadow or glow falls on the magenta, and nothing is pink or purple.\n\nSeen exactly straight on, no perspective. '+S.SPRITE
def roofpic(t): a = Image.open(f'{H}/raw/pics/t{t}-c-5s.png').convert('RGB'); w, h = a.size; a = a.crop((round(w*.28), round(h*.08), round(w*.72), round(h*.92))); a.resize((1400, round(1400*a.height/a.width)), L).save(f'{H}/raw/plan/look{t}-roof.png')
def cellar(t):   # an accepted cellar drawn again in the roof's hand: the finished sheet is the plan
    c = concept.T[t]; roofpic(t)
    for k in ('wd-a', 'wd-b', 'wd-c', 'rock'):
        im = Image.open(f'{H}/raw/pics/old34/t{t}-{k}.png').convert('RGB').resize((1672, 941), L)
        save(t, f't{t}-{k}', im, f'The first attached picture shows {"four pieces of the far left end of a fort cellar: rock beside a timber prop" if k == "rock" else "six strips of a fort cellar wall: "+c["cellar"]+", between two props"}. The second is the middle of the roof of the same fort. Redraw the first picture in just the same hand as that roof: the props become the same squared beams as in the roof, of the same wood and colours, with the same straight bevelled edges, square carved joint blocks and lashings; the {"rock" if k == "rock" else "earth, its stones"} and every thing on it stay the same and stay in their places, with the same bold dark outlines and the same clean shading as the roof. Every piece keeps its place, its width and its height, and runs off the top and the bottom of the picture.', f'look{t}-roof', WALL)
def pillar(d, a, b, p, over):   # tiers 5 and 6: one broad pillar a storey high, its capital just under the floor above and its base just over the floor it stands on (the page shows rows 6 to 808 of a strip)
    d.rectangle((a, 0, b, 941), fill=p['up'][2]); d.rectangle((a, 0, a+22, 941), fill=p['up'][3]); d.rectangle((b-22, 0, b, 941), fill=p['up'][1])
    if 'rib' in p: m = (a+b)//2; d.rectangle((m-13, 0, m+13, 941), fill=p['rib'])
    for y0, y1, o in ((0, 26, over), (26, 108, over-6), (108, 134, over//2), (690, 716, over//2), (716, 941, over)): d.rectangle((a-o, y0, b+o, y1), fill=p['post'] if (y0 // 20) % 2 else tuple(round(v*.9) for v in p['post']))
def upplan(p, r):
    if p['kind'] == 'blocks': return S.strip(r, p['up'], *p.get('up_h', (74, 88)))   # up_h, dn_h: how high the tier's blocks are; tier 4's concept picture has bigger ones than the others
    im = Image.new('RGB', (268, 941), M); d = ImageDraw.Draw(im)
    if p['kind'] == 'boards':
        d.rectangle((40, 0, 228, 941), fill=p['up'][0]); x = 62
        while x < 206: w = r.randint(30, 46); w = 206-x if 206-x-w < 22 else w; d.rectangle((x+2, -5, x+w-2, 946), fill=r.choice(p['up'][1:])); x += w
        for a in (14, 200): side(d, a, a+54, r, p['post']); [d.rounded_rectangle((a-6, y, a+60, y+44), 8, fill=p['iron']) for y in [r.randint(60, 420), r.randint(560, 860)]]
        return im
    if p['kind'] == 'posts':   # tier 1: one squared beam, bevelled, with two square joint blocks, as in the roof's gable
        d.rectangle((20, 0, 248, 941), fill=p['up'][2]); d.rectangle((20, 0, 44, 941), fill=p['up'][4]); d.rectangle((226, 0, 248, 941), fill=p['up'][1])
        for y in (40, 690): d.rectangle((8, y, 260, y+150), fill=p['up'][4]); d.rectangle((34, y+26, 234, y+124), fill=p['up'][1])
        return im
    pillar(d, 24, 244, p, 14); return im
def dnplan(p, r, n):
    if p['kind'] == 'blocks': return S.strip(r, p['dn'], *p['dn_h']) if 'dn_h' in p else S.strip(r, p['dn'], *S.SZ['BMSXMB'[n]], pier=p['pier'])
    im = Image.new('RGB', (268, 941), M); d = ImageDraw.Draw(im)
    if p['kind'] == 'pillar':   # a dark pier fills the wall, one slim column stands before it
        d.rectangle((24, 0, 244, 941), fill=p['dn'][2]); d.rectangle((84, 0, 184, 941), fill=p['col']); [d.rectangle((134-w, y0, 134+w, y1), fill=p['cap']) for y0, y1, w in ((0, 30, 84), (30, 104, 74), (104, 128, 60), (696, 720, 60), (720, 941, 78))]; return im
    d.rectangle((40, 0, 228, 941), fill=p['dn'][1])
    if p['kind'] in ('boards', 'posts'):
        for _ in range((16, 30, 22, 12, 34, 24)[n]): w = r.randint(16, (70, 34, 52, 80, 32, 46)[n]); x, y = r.randint(52, 210), r.randint(-20, 940); d.ellipse((x-w/2, y, x+w/2, y+w*.72), fill=r.choice(p['dn'][2:]))
    for a in (14, 200): side(d, a, a+54, r, p['pier'], 4 if p['kind'] in ('boards', 'posts') else 0)
    return im
def end(p): return ' Every beam is as wide as in the plan and its sides are straight.' if p['kind'] == 'posts' else ' The left and right side of every strip are a tiny bit uneven, just as the plan has them.' if p['kind'] != 'pillar' else ''
RUN = ' The strips run off the top and the bottom of the picture.'
def six(t, i, seed, above, items, look, first=False, on=False, style=TAIL):   # six strips of the wall between two rooms
    c, p = concept.T[t], P[t]; r = random.Random(seed); im, d = new(); [im.paste(upplan(p, r) if above else dnplan(p, r, (n+seed) % 6), (X0+n*STEP-14, 0)) for n in range(6)]
    what = c['wall'] if above else c['cellar']+(f', between {c["prop"]}' if c['prop'] else '')
    save(t, i, im, (roofhead(t) if first else again(c))+f'Draw six narrow upright strips of the wall between two rooms of this fort, {"above the ground" if above else "in its cellar"}, each alone, side by side: {what}. {"Bright daylight" if above else "Warm lamplight"} falls on them, so they are clear and easy to see. All six are the same wall, but no two are quite the same in their pattern. '+('Each carries one thing on its front, in its upper half, f' if on else 'F')+'rom left to right: '+num(items)+end(p)+RUN, look, style)
def first(t): roofpic(t); c = concept.T[t]; six(t, f't{t}-wu-a', 9, True, c['wear'], f'look{t}-roof', True, style=WALL); six(t, f't{t}-wd-a', 13, False, ['plain and sound']*5+['a few small cracks'], f'look{t}-roof', True, style=WALL)
def cellarlook(t, boxes, name='cellar'):   # left the tier's roof, for the hand; right the cellar of its concept picture, for the stone, its colours and how it is built
    roofpic(t); a = Image.open(f'{H}/raw/plan/look{t}-roof.png').convert('RGB'); c = Image.open(f'{H}/../../docs/img/concept-art/hold/tiers/fort-T{t}.jpg').convert('RGB'); im = Image.new('RGB', (1700, a.height*700//a.width), 'white'); im.paste(a.resize((700, im.height), L), (0, 0)); x = 720
    for b in boxes: q = c.crop(b); q = q.resize((round(q.width*im.height/q.height), im.height), L); im.paste(q, (x, 0)); x += q.width+12
    im.crop((0, 0, min(x, 1700), im.height)).save(f'{H}/raw/plan/look{t}-{name}.png')
CELLAR = {3: ((1580, 1257, 1621, 1500), (0, 850, 118, 1040), (1264, 850, 1398, 955)), 4: ((806, 880, 860, 1062), (1478, 925, 1545, 1055), (0, 860, 130, 1062), (995, 1290, 1035, 1490)), 5: ((470, 1060, 508, 1265), (1498, 912, 1546, 1056), (386, 1268, 424, 1500), (968, 908, 992, 943)), 6: ((840, 872, 878, 1042), (1008, 1275, 1038, 1490), (512, 885, 548, 1042), (345, 1262, 372, 1280))}   # places in the concept picture where the cellar's stone shows plainly
UPPER = {4: ((85, 250, 150, 440), (425, 225, 465, 440), (1895, 235, 1950, 440), (400, 665, 480, 840)), 5: ((716, 372, 754, 535), (133, 520, 212, 706), (822, 705, 860, 898), (438, 735, 474, 895)), 6: ((440, 488, 490, 645), (440, 655, 490, 842), (790, 480, 836, 650), (112, 645, 166, 805))}   # the same for the walls above the ground
ONE = lambda t: 'All six strips are of the same materials in the same tones.' if P[t]['kind'] == 'pillar' else 'The whole wall is one stone in one tone.'
def upper(t):   # the walls above the ground: the hand from the roof, the stone and its make from the concept picture's own walls
    c = concept.T[t]; cellarlook(t, UPPER[t], 'upper'); W = ' The second attached picture shows at its left the roof of the same fort: draw in just that hand, with those outlines and that shading. At its right it shows walls of the fort in its concept picture: the materials, their colours and the way it is built come from there. '+ONE(t)
    for k, seed, xs, on in (('wu-a', 9, c['wear'], False), ('wu-b', 27, c['things'], True)):
        i = f't{t}-{k}'; six(t, i, seed, True, xs, f'look{t}-upper', True, on=on, style=WALL); f = f'{H}/prompts/{i}.txt'; x = open(f).read(); p = x.index('Draw six narrow'); open(f, 'w').write('The first attached picture is a rough plan in flat colours: it gives the place and the size of every part.'+W+' '+x[p:])
def dungeon(t):   # a stone cellar: its own stone from the concept picture, the hand from the roof
    c = concept.T[t]; cellarlook(t, CELLAR[t]); W = f' The second attached picture shows at its left the roof of the same fort: draw in just that hand, with those outlines and that shading. At its right it shows the cellar of the fort in its concept picture: the stone, its quiet colours and its way of building come from there, and nothing from the roof. '+ONE(t)
    for k, seed, xs, on in (('wd-a', 13, c.get('bare') or ['plain and sound']*5+['a few small cracks'], True), ('wd-b', 37, c.get('bare', [])[::-1] or ['plain and sound', 'small cracks', 'plain and sound', 'a little moss', 'one long crack', 'plain and sound'], False), ('wd-c', 71, c['below'], True)):
        i = f't{t}-{k}'; six(t, i, seed, False, xs, f'look{t}-cellar', on, style=WALL); f = f'{H}/prompts/{i}.txt'; x = open(f).read(); p = x.index('Draw six narrow'); q = x.index('\n\n', p); open(f, 'w').write('The first attached picture is a rough plan in flat colours: it gives the place and the size of every part.'+W+' '+x[p:q]+x[q:])
def outer(t):
    c, u = concept.T[t], P[t]['up']; im, d = new(); xs = ['plain and sound', 'one short crack', 'one knot in the wood', c['things'][3], 'two knots in the wood']
    if P[t]['kind'] == 'blocks':   # one pier of the tier's stone, big corner stones biting into its courses
        rr = random.Random(t)
        for n in range(5):
            x = E.OX+n*E.OS; y = -rr.randint(0, 60); k = n; d.rectangle((x+8, 0, x+282, 941), fill=u[0])
            while y < 941:
                h = rr.randint(84, 104); a = x+(160 if k % 2 else 96)+rr.randint(-8, 8); q = x+286+rr.randint(-6, 4); cuts = [a, q] if q-a < 150 else [a, a+rr.randint(60, q-a-60), q]; d.rounded_rectangle((x+rr.randint(0, 6), y+2, a-3, y+h-2), 8, fill=u[4]); [d.rounded_rectangle((p_+3, y+2, z_-3, y+h-2), 8, fill=rr.choice(u[1:4])) for p_, z_ in zip(cuts, cuts[1:])]; y += h; k += 1
        save(t, f't{t}-out', im, again(c)+f'Draw the outer wall of this fort, at its far left end, five times, each alone, side by side: {c["outer"]}, that bite into the courses of the wall. Each is one single broad pier of one stone in one tone, built course by course right across, never two walls side by side. All five are the same wall; only this differs, from left to right: '+num(['plain and sound', 'a few small cracks', 'plain, a little worn', c['things'][3], 'a little moss in the joints'])+' Its left and right side are a tiny bit uneven, just as the plan has them. They run off the top and the bottom of the picture.', f'look-t{t}-u', WALL); return
    if P[t]['kind'] == 'pillar':
        for n in range(5): x = E.OX+n*E.OS; pillar(d, x+20, x+282, P[t], 14)
        save(t, f't{t}-out', im, again(c)+f'Draw the outer wall of this fort, at its far left end, five times, each alone, side by side: {c["outer"]}. Each is one single pillar, much stouter than the walls in the second picture, with one broad shaft from its left side to its right, never two pillars side by side. All five are the same pillar; only this differs, from left to right: '+num(['plain and polished', 'its veins a little stronger', 'plain and polished', c['things'][3], 'one fine short crack'])+' They run off the top and the bottom of the picture.', f'look-t{t}-u', WALL); return
    for n in range(5):
        x = E.OX+n*E.OS; d.rectangle((x+10, 0, x+280, 941), fill=u[2]); d.rectangle((x+10, 0, x+38, 941), fill=u[4]); d.rectangle((x+254, 0, x+280, 941), fill=u[1])
        for y in (40, 690): d.rectangle((x, y, x+290, y+150), fill=u[4]); d.rectangle((x+30, y+26, x+260, y+124), fill=u[1])
    save(t, f't{t}-out', im, again(c)+f'Draw the corner post of this fort five times, each alone, side by side: {c["outer"]}. Each is one single beam cut from one great tree: one broad flat face from its left edge to its right edge, with one bevel at each side and one wide carved joint block across it at the top and one near the bottom. All five are the same post; only this differs, from left to right: '+num(xs)+' Every beam is as wide as in the plan and its sides are straight. They run off the top and the bottom of the picture.', f'look-t{t}-u', WALL)
def unflag(t, ids):   # a finished picture again with bare flagpoles for the company's own flag (FT-143): the picture itself is the plan
    import shutil; os.makedirs(f'{H}/raw/pics/old35', exist_ok=True)
    for i in ids:
        q = f'{H}/raw/pics/t{t}-{i}.png'; k = f'{H}/raw/pics/old35/t{t}-{i}.png'
        if os.path.exists(q): shutil.move(q, k)
        im = Image.open(k).convert('RGB'); roof = i[1] == '-'
        what = 'Take away every blue banner together with the frame of poles it hangs on, and put one tall bare upright flagpole in the place of each: a slim straight pole of the same timber with a small round wooden knob on its top, rising clear above the roof, with no flag and no rope on it' if roof and t == 1 else 'Take away every flag, every banner, every crest and every stag. Where a flag flew, its pole stays, or one is put in its place: tall, slim, upright and bare, of dark iron with a small round knob on its top, rising clear above everything beside it, with nothing on it. Stone that had a crest is plain stone' if roof else 'Two things change. The blue shield with the stag becomes a round shield of plain wood with an iron rim and an iron boss. The blue banner with the stag goes away, and in its place is only a bare level wooden rod, nearly as wide as the beam, held by two short pegs, high on the beam, with nothing hanging from it'
        pid = f't{t}-{i}'
        shutil.copy(f'{H}/raw/plan/{pid}.png', f'{H}/raw/plan/{pid}-plan.png'); TXT[pid] = f'The first attached picture is finished: {"a roof" if roof else "six strips of the wall"} of a fort. The second shows the hand it is drawn in. Draw the first picture again exactly as it is, every part in its place, its size, its colours and its outline. {what}. Everything else stays as it is. There is no flag, no banner and no stag anywhere.'+WALL
        im.save(f'{H}/raw/plan/{pid}-flag.png'); open(f'{H}/prompts/{pid}.txt', 'w').write(TXT[pid]); QUEUE.append(f'{pid} {pid}-flag look{t}-roof')
BACK = 'In its place stands the back wall of the battlements: the same stone, one shade darker, with its own row of battlements, close behind the front ones and a little higher, from one side of the tower to the other. So the top of the tower is solid stone all the way across, and no background shows through it below the back battlements'
OPEN = {'c-1s': f'the tiled roof inside the battlements is gone, and so is the iron pole on its top. {BACK}',
        'c-5s': f'the tiled roof inside the battlements of the high middle tower is gone. {BACK}. The bare flagpoles stay, and so do all the other roofs',
        'l-3bs': 'the ring of battlements round the top of the round tower is gone. The tower\'s plain round wall goes straight up under the wide eave of its pointed tiled cap'}
OPEN['t3-c-1s'] = f'the slate cap inside the battlements of the tower is gone. {BACK}. The bare flagpole stands on the middle of the back wall, joined to its stone'
FRONT = 'A low row of battlements of the same brown stone stands along the front edge of the tower\'s floor, half as high as the back battlements, so nobody can step off. It hides only the front part of the floor: behind it, above it and through its gaps the floor of pale stone slabs stays plain to see, up to the foot of the back battlements'
FLOOR = 'The top of the tower gets a floor to stand on. Behind the front battlements lies a broad flat floor of worn stone slabs, paler than the walls, seen a little from above, with its joints running towards the back; a guard could walk about on it. It reaches from one side of the tower to the other and ends at the foot of the back battlements. The front battlements stand low along its front edge and hide only its front part: above them and through their gaps the floor is plain to see. Nothing else stands on it'
LOOKOUT = 'The open lookout under the little roof gets a floor to stand on: a broad flat floor of golden-brown planks, seen a little from above, reaching from the left posts to the right posts and from the ring of stakes in front to the back rail of the lookout. It is plain to see behind and between the stakes, so no background shows there. Above the floor, between the posts, the lookout stays open'
def floor(t, ids):   # a battlement tower with a floor between its two rows of battlements (the designer: "it still doesnt have ground to stand on"); raw/plan/<id>-floor.png is the picture to change
    for i in ids:
        p = f't{t}-{i}'; k = 'front' if os.path.exists(f'{H}/raw/plan/{p}-front.png') else 'floor'; one = LOOKOUT if t == 1 else FRONT if k == 'front' else FLOOR
        open(f'{H}/prompts/{p}.txt', 'w').write(f'The first attached picture is a finished roof of a fort. The second shows the hand it is drawn in. Draw the first picture again exactly as it is, every part in its place, its size, its colours and its outline, with one change. {one}. Everything else stays as it is. There is no flag anywhere.'+WALL); QUEUE.append(f'{p} {p}-{k} look{t}-roof')
def openup(t, ids):   # a battlement has no roof on it: a finished picture again, changed only there
    import shutil; o = f'{H}/raw/pics/old37'; os.makedirs(o, exist_ok=True)
    for i in ids:
        p = f't{t}-{i}'; q = f'{H}/raw/pics/{p}.png'
        if os.path.exists(q): shutil.move(q, f'{o}/{p}.png')
        shutil.copy(f'{o}/{p}.png', f'{H}/raw/plan/{p}-open.png'); open(f'{H}/prompts/{p}.txt', 'w').write(f'The first attached picture is a finished roof of a fort. The second shows the hand it is drawn in. Draw the first picture again exactly as it is, every part in its place, its size, its colours and its outline, with one change: {OPEN.get(p, OPEN.get(i))}. Everything else stays as it is. There is no flag anywhere.'+WALL); QUEUE.append(f'{p} {p}-open look{t}-roof')
def frame(t):
    c, p, n_ = concept.T[t], P[t], f't{t}-'; lu, ld = f'look-t{t}-u', f'look-t{t}-d'
    if not DRY:
        for k in 'ud':
            im = Image.new('RGB', (2*STEP-14, 941), M); [im.paste(q.crop((14, 0, 262, 941)), (8+n*STEP, 0)) for n, q in enumerate(strips(f't{t}-w{k}-a')[:2])]; im.save(f'{H}/raw/plan/look-t{t}-{k}.png')
    six(t, n_+'wu-b', 27, True, c['things'], lu, on=True, style=WALL); six(t, n_+'wd-b', 37, False, ['plain and sound', 'small cracks', 'plain and sound', 'a little moss', 'one long crack', 'plain and sound'], ld, style=WALL); six(t, n_+'wd-c', 71, False, c['below'], ld, on=True, style=WALL)
    im, d = new()
    if not DRY:
        s = strips(f'{n_}wu-a', 0)[0].crop((46, 0, 240, 941))
        for n in range(5): x = E.OX+n*E.OS; im.paste(s, (x+E.OP, 0)); d.rectangle((x, 0, x+E.OP, 941), fill=p['post'] or p['up'][3])
    if p['kind'] in ('posts', 'blocks', 'pillar'): outer(t)   # one thick beam: the wall with a second one beside it read as two walls (point 2810)
    else: save(t, n_+'out', im, again(c)+f'It shows five times the outer wall of the fort at its far left end. The right part of each is finished: keep it. Its left part is flat colour: finish it as the strong outer edge of that same wall: {c["outer"]}. The two are one piece of building work. All five are the same wall; only this differs, from left to right: '+num(['plain and sound', 'a few small cracks', 'plain, a little worn', c['things'][3], c['things'][0]])+' The walls run off the top and the bottom of the picture; both sides are upright.', lu, WALL)
    r = random.Random(5); im, _ = new()
    for n, gx in enumerate((1500, 4700, 9400, 11600)):
        x = E.DX+n*E.DS; g = E.rock(gx, E.DW); a = g.copy(); d = ImageDraw.Draw(a); d.rectangle((E.DW-78, 0, E.DW-1, 941), fill=p['pier']); m = Image.new('L', g.size, 0); e = ImageDraw.Draw(m); y = -40+n*31
        while y < 941: h = r.randint(80, 210); e.ellipse((E.DW-190, y, E.DW-78+r.randint(6, 44), y+h), fill=255); y += h+r.choice((-20, 20, 70))
        a.paste(g, (0, 0), m); im.paste(a, (x, 0))
    save(t, n_+'rock', im, again(c)+f'It shows four times the far left end of the fort\'s cellar, dug into the ground: {c["edge"]}, {c["one"]}. Redraw them with rock and prop kept where they are: the rock is rough and uneven and bulges against the prop, so the line between them is wavy and broken. There is no other post or wall. The left side of each stays plain rough rock right to its edge, evenly lit. The rock is different in each of the four; besides that only this differs, from left to right: '+num(['nothing more', 'a few thin roots', c['below'][0], c['below'][2]])+' They run off the top and the bottom of the picture; the right side of each is the straight upright edge of the prop.', ld, WALL)
    for k, w, xs in (('deck', c['walk'], ['plain and sound', 'a little worn', 'mended in one place', 'a chipped edge and a little moss']), ('curb', c['ground'], ['plain and sound', 'a little worn', 'small tufts of grass', 'a few small white flowers at its foot'])):
        im, d = new()
        for n in range(4): y = 60+n*225; z = 54 if k == 'deck' else 62; d.rectangle((0, y, 1672, y+z), fill=p['pale']); d.rectangle((0, y+z, 1672, y+112), fill=p['front']); d.line((0, y+z, 1672, y+z), fill=p['up'][0], width=3); 'line' in p and d.rectangle((0, y+94, 1672, y+106), fill=p['line'])
        if 'carpet' in w: [(d.rectangle((0, 60+n*225+9, 1672, 60+n*225+z-10), fill=(168, 44, 48)), d.line((0, 60+n*225+z+22, 1672, 60+n*225+z+22), fill=p['up'][0], width=3)) for n in range(4)]
        save(t, n_+k, im, head(c)+f'Draw four long level strips of this fort\'s walkway {"on its upper floors" if k == "deck" else "on the ground"}, one above the other, each running off both sides of the picture: {w}. The floor on top is seen a little from above, a broad light band, half the height of the strip; its front under it is plainly darker{" and just as high as the floor above it, as in the plan" if "carpet" in w else ""}. Top and bottom edge are straight and level. All four are the same walkway; only this differs, from top to bottom: '+num(xs), f'look{t}-side')
    I = p['iron']
    if c.get('lower'):   # the floors below the ground, of the cellar's own stone, without the carpet
        im, d = new()
        for n in range(4): y = 60+n*225; z = 54; A_, B_ = p.get('low', (p['dn'][4], p['dn'][1])); d.rectangle((0, y, 1672, y+z), fill=A_); d.rectangle((0, y+z, 1672, y+112), fill=B_); d.line((0, y+z, 1672, y+z), fill=p['dn'][0], width=3)
        save(t, n_+'deckb', im, head(c)+f'Draw four long level strips of the walkway in this fort\'s cellar, one above the other, each running off both sides of the picture: {c["lower"]}. There is no carpet. The floor on top is seen a little from above, a broad light band, half the height of the strip; its front under it is plainly darker. Top and bottom edge are straight and level. All four are the same walkway; only this differs, from top to bottom: '+num(['plain and sound', 'a little worn', 'a few small cracks', 'a chipped edge']), f'look{t}-down')
    im, d = new()
    for k in range(5):
        y = 46+k*184; d.rectangle((0, y+16, 1672, y+30), fill=I); d.rectangle((0, y+76, 1672, y+82), fill=I)
        if 'baluster' in c['rail']:   # a broad handrail on turned balusters, five to a stretch, the seam between two of them
            d.rectangle((0, y-6, 1672, y+99), fill=M); d.rectangle((0, y-4, 1672, y+16), fill=I)
            for x in range(228-320, 1992, 64): d.rectangle((x-6, y+16, x+6, y+93), fill=I); d.ellipse((x-12, y+38, x+12, y+82), fill=I); d.rectangle((x-12, y+86, x+12, y+93), fill=I)
            if 'crystal' in c['rail']: [(d.rectangle((x-12, y-4, x+12, y+93), fill=I), d.polygon([(x, y-16), (x+12, y-2), (x, y+12), (x-12, y-2)], fill=(70, 130, 220))) for x in range(228-320, 1992, 320)]
            continue
        for x in range(196-320, 1992, 320): d.rectangle((x-9, y+4, x+9, y+93), fill=I); d.ellipse((x-13, y-6, x+13, y+18), fill=I)
    save(t, n_+'short', im, head(c)+f'Draw five low railings of this fort\'s walkway, one above the other, exactly as low as in the plan: {c["rail"]}. All between them is open magenta. Clear bright edges on top, so that it reads well at a small size. All five are the same railing; only this differs, from top to bottom: '+num(['plain', 'a little worn', 'mended in one place', 'a thin green vine with a few small white flowers winds along it', 'slightly bent in one place'])+' Each runs off both sides of the picture.', f'look{t}-side')
    im, d = new(); Z, FOOT, RISE, RUN_, n = .93, 884, 784, 400, 13
    for cx in (290, 836, 1382):
        x0, x1, y1 = cx-RUN_*Z/2, cx+RUN_*Z/2, FOOT-RISE*Z; Tt = lambda q, dy=0: (x0+(x1-x0)*q, FOOT+(y1-FOOT)*q+dy); d.line((*Tt(0, -4), *Tt(1, 16)), fill=p['front'], width=46)
        for k in range(1, n+1): x, y = Tt((k-.5)/n); yy = FOOT-(FOOT-y1)*k/n; d.rectangle((x-44, yy, x+34, yy+26), fill=p['pale'])
        for q in ([.04+.94*v/11 for v in range(12)] if 'baluster' in c['stair'] else (.04, .36, .67, .98)): x, y = Tt(q); d.rectangle((x-6, y-92, x+6, y), fill=I)
        d.line((*Tt(.04, -90), *Tt(1, -90)), fill=I, width=12)
    save(t, n_+'stair', im, head(c)+f'Draw three steep stairs of this fort side by side, none touching another, each seen exactly from the side, climbing from the lower left to the upper right in thirteen level steps: {c["stair"]}. All three have the slope, the height and the width of the plan. The stair simply begins with its lowest step on the floor and ends with its highest, without a pillar or a thick post at either end. The left one is plain, the middle one old and worn, and a thin green vine winds up the handrail of the right one. Magenta shows under each stair, between its steps and between the posts of its handrail.', f'look{t}-down')
    im, d = new(); [d.rectangle((70+n*320, 50, 219+n*320, 347), fill=R.GLASS) for n in range(5)]; [d.rectangle((90+n*250, 470, 209+n*250, 555), fill=I) for n in range(3)]; [d.rectangle((900+n*250, 460, 1051+n*250, 791), fill=p['post'] or p['up'][3]) for n in range(3)]
    save(t, n_+'parts', im, roofhead(t)+f'Draw these separate small pieces of this fort, each alone, none touching another, each filling its own area of the plan. Top row: five {c["lamp"]}, each hanging from a short chain and a hook at its top, all of one make, each a little different, without any glow round them. Bottom row, left: {c["wrap"]}, wider than high. Bottom row, right: {c["newel"]}, taller than wide.', f'look{t}-roof', WALL)
    im, d = new(); [d.rectangle(b, fill=q) for b, q in (((50, 60, 816, 429), p['up'][2]), ((900, 60, 1620, 429), p['up'][2]), ((50, 620, 627, 831), I), ((720, 560, 1094, 884), p['tim']), ((1200, 600, 1620, 884), p['tim']))]; y = c['yard']
    G = 'each alone, none touching another, each filling its own area of the plan, seen straight on, with a little fresh green grass at its foot; there is no snow, no flag and no emblem. '
    save(t, n_+'yard', im, roofhead(t)+f'Draw five separate things that stand in the yard beside this fort, made by the builders of that roof, {G}Top row: {y[0]}; {y[1]}. Bottom row: {y[2]}; {y[3]}; {y[4]}.', f'look{t}-roof', WALL)
    im, d = new(); [d.rectangle(b, fill=p['up'][1]) for b in ((40, 90, 400, 440), (470, 180, 900, 440), (970, 210, 1230, 440), (1300, 120, 1630, 440), (40, 600, 420, 900), (500, 640, 960, 900), (1050, 560, 1620, 900))]; y = c['more']
    save(t, n_+'more', im, roofhead(t)+f'Draw seven separate things that stand on the grass beside this fort, made by the builders of that roof, {G}Top row: {"; ".join(y[:4])}. Bottom row: {"; ".join(y[4:])}. Pretty and lively.', f'look{t}-roof', WALL)
def foot(t):
    c, p = concept.T[t], P[t]; im, d = new()
    if not DRY:
        import cut2 as K; im = Image.open(f'{H}/raw/pics/t{t}-out.png').convert('RGB').resize((1672, 941), L); a = np.asarray(im).astype(int); m = ~((a[..., 0] > 170) & (a[..., 2] > 170) & (a[..., 1] < 110)); Z = K.runs(m[200:650].mean(0) > .5, 150); assert len(Z) == 5, Z; d = ImageDraw.Draw(im)
        y_ = 690 if p['kind'] == 'pillar' else 610
        for u, z in Z: d.polygon([(u, y_), (u-18, 720), (u-20, 941), (z, 941), (z, 720), (u+90, 720)] if y_ == 610 else [(u-8, 690), (u-20, 760), (u-20, 941), (z+8, 941), (z+8, 690)], fill=p['chim'])
    save(t, f't{t}-foot', im, again(c)+f'It shows five times the outer wall of the fort where it meets the ground. The wall is finished: keep it just as it is. Its foot is flat colour: finish it as {c["footing"]}, a little wider than the wall, that carries it. It is a little different in each of the five and runs off the bottom of the picture.', f'look-t{t}-u', WALL)
RH = 'The first attached picture is only a rough plan in flat colours: the level foot, the two ends and the slope keep their places from it. What rises above the slope is not drawn there and is yours to design; it may reach up almost to the top of the picture. The second is the fort this roof is for: match its materials, its colours and its way of building; here the roof is free of snow. Its roofs carry other things than this one: take their make, not their parts. '
def last(c, many=False): return (f'They are very pretty and richly decorative, roofs players fall in love with. They end at the bottom with their level foot' if many else 'It is very pretty and richly decorative, a roof players fall in love with. It ends at the bottom with its level foot')+f', and nothing hangs below that. All metal is {c["metal"]}. A flagpole is a bare straight pole with a round knob on top: there is no flag, no banner and no stag anywhere.\n\nEverything around is one flat, even magenta, #FF00FF; no shadow or glow falls on the magenta, and nothing is pink or purple. The level foot and the two ends keep their places from the plan.\n\nSeen exactly straight on, no perspective. '+S.SPRITE
GOTHIC = ' It is as dramatic as a great Gothic cathedral: everything strives upward, steep, slender and pointed, layer behind layer, the high parts far higher than the low ones, and the highest tip almost touches the top of the picture. Every tower and arch is closed with stone or glass.'
def make(c): return f'It is all one roof, of {c["cover"]}'+(' laid row on row' if c['foot'][-8:] != 'mithril' and c['metal'] == 'plain dark iron' else '')
def roofs(t, only=()):
    c, p, n_ = concept.T[t], P[t], f't{t}-'; f = f'{H}/raw/kit/crowns.json'; G = json.load(open(f)); ch = json.load(open(f'{H}/raw/kit/chim.json')); R.SH, R.RAF, R.BEAM, R.POST, R.STONE = p['roof'], p['coping'], p['coping'], p['iron'], p['chim']
    for i, (ridge, what) in c['roofs'].items():
        if i[1:] == '-1b' or only and i not in only: continue
        n, top, _, _, *z = R.D[i]; size, top = concept.TALL[i] if t > 4 and i in concept.TALL else (z[0] if z else R.A3, top); im, d, poly, rect, g = R.plan(n, top, size); l, r = i[0] == 'c', i[0] in 'cl'; R.run(poly, rect, n, ridge, l, r, 300 if n == 1 else 560)
        if 'himney' in what: [rect(R.STONE, x-90, ridge-250, x+90, ridge+90) for x in ch.get(i, [])]
        R.base(poly, rect, n, l, r); G[n_+i] = dict(g, n=n); w = {'c': 'the roof of a wide house' if n > 1 else 'the roof of a slim tower', 'l': 'the low roof of a side wing', 'v': 'the low roof between two towers'}[i[0]]
        if not DRY: im.save(f'{H}/raw/plan/{n_}{i}.png')
        up = ' Every window stands upright in a gable or a wall.' if 'window' in what and 'round window' not in what else ''
        save(t, f'{n_}{i}s', im, RH+f'Draw {w} of {c["name"]}, alone, with {c["foot"]} along its foot. It is {what.rstrip(".")}. {make(c)}.{up}{GOTHIC if t > 4 else ""}'+S.EV[i[0]]+' '+last(c), f'look{t}-castle', '')
    if not DRY: json.dump(G, open(f, 'w'))
def small(t):   # the three one column wide, second design, on one sheet
    c, p, n_ = concept.T[t], P[t], f't{t}-'; q = {i: c['roofs'][i][1].rstrip('.') for i in ('c-1b', 'l-1b', 'v-1b')}; im = None
    if not DRY:
        R.SH, R.RAF, R.BEAM, R.POST, R.STONE = p['roof'], p['coping'], p['coping'], p['iron'], p['chim']; o = (R.one_b, R.l1_b, R.v1_b); a = open(f'{H}/prompts/s-1b.txt').read(); b = Image.open(f'{H}/raw/plan/s-1b.png').copy()
        R.one_b = lambda P_, q_: (P_(R.SH, (-R.OV, 70), (720-260, -560), (720+260, -560), (R.W+R.OV, 70)), R.base(P_, q_, 1, 1, 1)); R.l1_b = lambda P_, q_: (R.run(P_, q_, 1, -280, 0, 1, 300), R.base(P_, q_, 1, 0, 1)); R.v1_b = lambda P_, q_: (R.run(P_, q_, 1, -280, 0, 0), R.base(P_, q_, 1, 0, 0))
        g = R.small(); im = Image.open(f'{H}/raw/plan/s-1b.png').convert('RGB'); im.save(f'{H}/raw/plan/{n_}s-1b.png'); R.one_b, R.l1_b, R.v1_b = o; open(f'{H}/prompts/s-1b.txt', 'w').write(a); b.save(f'{H}/raw/plan/s-1b.png'); f = f'{H}/raw/kit/crowns.json'; G = json.load(open(f)); G.update({n_+i: dict(v, sheet=n_+'s-1b') for i, v in g.items()}); json.dump(G, open(f, 'w'))
    save(t, f'{n_}s-1bs', im, RH.replace('the two ends and', 'the two ends of each and').replace('this roof is', 'these roofs are').replace('the roof is free', 'the roofs are free')+f'Draw three separate roofs of {c["name"]} side by side, with plain magenta between them, each with {c["foot"]} along its foot, each of {c["cover"]}. The left one, on a slim tower, is {q["c-1b"]}; its deep eaves hang out at both ends. The middle one is {q["l-1b"]}; its left end is one clean straight upright cut, its right end has a deep eave. The right one is {q["v-1b"]}; both its ends are clean straight upright cuts.'+(GOTHIC if t > 4 else '')+' '+last(c, True), f'look{t}-castle', '')
GREEN = [('bush', 60, 180, 1.7), ('clump', 800, 330, 1.7)]   # name, left, top, how much bigger than the piece
def yards(t, only=()):   # what stands in the yard, again in the hand of the tier's own roof (point 2824's second principle)
    import shutil; c = concept.T[t]; roofpic(t); os.makedirs(f'{H}/raw/pics/old36', exist_ok=True); B.TURF; K = json.load(open(f'{H}/raw/kit/kit3.json'))
    im, _ = new()
    for n, x, y, z in GREEN: q = Image.open(f'{H}/raw/page/k/{n}.webp').convert('RGBA'); q = q.resize((round(q.width*z), round(q.height*z)), L); im.paste(q, (x, y), q)
    leaves = im; G = {'yard': ('five things that stand in the yard beside a fort', c['yard']), 'more': ('seven things that stand on the grass beside a fort', c['more']), 'green': ('a round bush and a clump of flowers', None)}
    for k, (w, xs) in G.items():
        i = f't{t}-{k}'; f = f'{H}/raw/pics/{i}.png'; o = f'{H}/raw/pics/old36/{i}.png'
        if only and k not in only: continue
        if k != 'green':
            if os.path.exists(f): shutil.move(f, o)
            im = Image.open(o).convert('RGB')
        else: im = leaves
        build = '' if k == 'green' else f' They are: {"; ".join(xs)}. They were made by the builders of that roof: the same timber with the same squared, bevelled beams, the same carved joint blocks, rope and iron, the same covering on every little roof, in the same colours.'
        save(t, i, im, f'The first attached picture shows {w}, each alone. The second is the middle of the roof of the same fort. Redraw every one of them in just the same hand as that roof: the same bold dark outlines of the same thickness, the same clean hard-edged shading, the same strong clear colours and the same amount of detail.{build} Each stays in its place and keeps its size, seen straight on, with a little fresh green grass at its foot; none touches another. A shield is plain wood with an iron rim. There is no flag and no emblem.', f'look{t}-roof', WALL)
def winter(t):   # the finished pictures with snow on them: roofs, yard. The walls and the cellar have none; tier 1 keeps its accepted walkways (cuttier.py keep)
    st = [f't{t}-{i}s' for i in concept.T[t]['roofs'] if i[1:] != '-1b']+[f't{t}-s-1bs']; B.YARD[f'{t}n'] = [(n.replace('t2-', f't{t}-'), x, y) for n, x, y in B.YARD[2]]
    for i in st:
        B.cold(f'{i}w', f'{H}/raw/pics/{i}.png', 'three separate roofs' if 's-1b' in i else 'the roof', ' and warm lit windows', ', about a third of the roof still shows through where the snow has slid off, and a few very short icicles sit along the eaves; nothing hangs lower than the level foot')
        f = f'{H}/prompts/{i}w.txt'; x = open(f).read(); x = x.replace('Its plants are dusted with snow, frosted and still pretty.', 'Any plant already there is dusted with snow. Nothing is added but the snow: no holly, no berries, no ornaments.'); open(f, 'w').write(x[:x.index('Style: ')]+S.SPRITE); QUEUE.append(f'{i}w {i}w')
    B.cold(f'deck{t}w', B.sheet(f'deck{t}w', B.DECK[t]), 'level strips of the walkways and railings', more=': only a thin, light cover of snow on the floors and along the top of the rails, a little of the floor showing through; every strip is the same from end to end'); QUEUE.append(f'deck{t}w deck{t}w')   # tiers 4 to 6 had gone without: tiers 1 to 3 have it
    for i, src in ((f't{t}-yardw', B.sheet(f't{t}-yardw', B.YARD[f'{t}n'])), (f't{t}-morew', f'{H}/raw/pics/t{t}-more.png'), (f't{t}-greenw', f'{H}/raw/pics/t{t}-green.png')):
        if not os.path.exists(src): continue   # the bush and flowers of tier 1 serve every tier
        B.cold(i, src, 'a bush and a clump of flowers' if 'green' in i else 'separate things in the yard', more=', and a low soft drift lies along the foot of each'); QUEUE.append(f'{i} {i}')
if __name__ == '__main__':
    if sys.argv[1] == 'all':
        DRY = True; os.makedirs(H+'/prompts6', exist_ok=True)
        for t in P: TXT.clear(); first.__globals__['looks'] = lambda t: None; [f(t) for f in (first, frame, foot, roofs, small)]; open(f'{H}/prompts6/T{t}.txt', 'w').write('\n\n'.join(f'=== {k}\n{v.strip()}' for k, v in TXT.items())+'\n'); print(t, len(TXT), 'prompts, longest', max(len(v.split()) for v in TXT.values()), 'words')
    else:
        t, s = int(sys.argv[1]), sys.argv[2]; globals()[s](t, sys.argv[3:]) if s in ('roofs', 'unflag', 'yards', 'openup', 'floor') else globals()[s](t); open(f'{H}/raw/queue-t{t}-{s}.txt', 'w').write('\n'.join(QUEUE)+'\n'); print(len(QUEUE), [q.split()[0] for q in QUEUE])
