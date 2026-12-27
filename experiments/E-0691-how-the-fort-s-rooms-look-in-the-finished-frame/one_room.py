"""One room at a time, filling the whole picture: no facade, no corridor.  python3 one_room.py [Smithy] -> prompts/solo-<room>-t<tier>.txt and raw/plan/solo-<room>-t<tier>.png (plain grey with the room's own five workers and a decoration, pale with a dark outline, at their real size and places: the ONE picture the artist gets)
The game lays its own frame and walkway over the room's edges. The first way, the room inside its frame, is in git (round 4)."""
import sys, os, re, glob; H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0648-*')[0]; sys.path[:0] = [H, X]
import words as T; from PIL import Image
Z = 1774/1536; RX, RY = 48*Z, 27*Z; SIZE = {'near': (78, 95), 'mid': (78, 92), 'far': (78, 89)}   # height and feet, % of the room; one scale for everybody, front or back, so that heights compare (pt 2965); x .9, for a figure of 190 cm, the baseline (pt 2968): 70% (54% until round 16; the concept fort's people are about 80%)
FORT = {1: "a mercenary company's first home, humble, handmade and cosy", 2: "a mercenary company's small, sturdy castle", 3: "a mercenary company's proud stone castle", 4: "a mercenary company's rich and luxurious castle"}
def table():
    R = {}; b = r = None
    for l in open(H + '/table.txt'):
        l = l.rstrip('\n')
        if l.startswith('= '): b = l[2:].split(' | ')[0]
        elif l.startswith('- '): t, n = l[2:].split(' | '); r = R[b, int(t)] = {'name': n}
        elif ': ' in l and l[0] != '#': k, v = l.split(': ', 1); r[k] = v
    for r in R.values():
        r['people_at'] = r['people']
        P = [p.split() for p in r['places'].split('; ')]; r['people'] = [[int(x), *SIZE[d], int(f == 'l')] for x, d, f in P[:5]]; r['deco'] = [int(P[5][1]), 42, 96, int(P[5][2] == 'l')]
    return R
def doors(r):   # none by default; a row says so where they make sense: a gate, a vault, a corridor behind with doors along it
    return 'The gate in the bars is the only door.' if str(r.get('fk', '')).startswith('bars') else 'The open gate is the only door.' if r.get('open') == 'gate' else f"The only doors are {r['doors']}." if r.get('doors') else f'The way in is from our side, so the room has no doors.'
def floor(r):   # an open gate: the way through stays free; both halves: whose floor stays empty, and where things may stand out in the room (the row's clear span)
    if r.get('open') == 'gate': return 'The floor is completely empty, and the way through the gate is wide open: nothing stands on it.'
    a, b = map(int, r['clear'].split('-')); part, side = ('right side', 'on the left') if b == 100 else ('left side', 'on the right') if a == 0 else ('middle', 'on the left and on the right')
    big = 'the big thing stands far behind them, at the far end of the room, where the empty round is drawn,' if r.get('round') == 'far' else 'the big thing stands against the back wall where the empty round is drawn,' if r.get('round') == 'back' else 'the big thing stands out on the floor where the empty round is drawn, with floor behind it,'
    if r.get('mark') == 'none': return f'The floor where those six stand, {side}, stays completely empty: no anvil, crate or bucket there. Other things stand further back and out on the floor in the {part} of the room, never hiding the view to its far end.'
    size = 'The round only marks the spot: the big thing may be wider than it, and as tall as it likes, up and out of the top of the picture.'
    return f'The floor where those six stand, {side}, stays completely empty: no anvil, crate or bucket there. The {part} of the room is for things: {big} and other things stand close around it, out on the floor too, not only along the walls. {size}'
def text(r, t):
    big = r['big'].split('; '); *th, z = r['things'].split(', ') if r['things'] != 'none' else ['']
    full = f"Make the room richly detailed and full of things that belong there; {', '.join(th)+' and '+z if th else z} are only a few of them." if z else 'Nothing else is in the room: no furniture, nothing on the floor. The gate, the walls and the floor are richly detailed.'
    return f"""A room in a medieval fantasy game, seen straight on from the side as if its front wall were taken away: {r['name']}, in {FORT[t]}. Landscape, 1774 × 887 pixels (2:1). The room fills the whole picture, edge to edge.

{r['space'][0].upper()+r['space'][1:]}. {r['say']+f' {"The first of these" if r.get("n", 1) > 1 else "This" if r.get("n") else big[0][0].upper()+big[0][1:]} is what the eye goes to: by far the biggest, brightest and most striking thing in the room. Everything else is smaller and quieter.' * (not str(r.get('fk', '')).startswith('bars')) if r.get('say') else ('What stands out is ' if len(big) == 1 else 'What stands out are ')+' and '.join(big)+': big, bold and seen first.'} {full} {'What there is of walls is' if r.get('open') not in (None, '', 'glass', 'far') else 'The walls are'} {r['walls']}. The room feels {r['mood']}.

The attached picture only shows how big our people are, and where {'four' if len(r['people']) == 4 else 'five'} of them and one decoration, a bust, will stand later: a grown person is about two thirds as tall as the picture, and so is the decoration. Build everything to their size, so that a table reaches their hip. It is one storey, close to us, with no gallery. {floor(r)} Leave out them all, the bust and its pedestal too, with everything they hold or work at: nobody is in the picture.

{doors(r)} The floor runs level to the bottom edge. {SIDES if r.get('open') not in ('gate', 'sea') and not str(r.get('fk', '')).startswith('bars') else ''} {behind(r)} Clearly lit.

Style: {T.STYLES['sprite'][2]}

No text, letters or numbers anywhere.
"""
# what lies behind the people: closed (a back wall), gate (one huge opening and the road), rail (a balcony, open past a railing), land (the Farm, the Pasture), sea (the Port, painted).  open rooms have NO wall behind them, in the words and in the picture fed
SIDES = 'There are no walls at the left and right: the room simply runs on past both edges of the picture.'
def behind(r):
    o = r.get('open'); m = 'flat, even magenta, #FF00FF'
    if o == 'gate': return f'There is no back wall. The opening is as wide and as tall as in the attached picture: about three quarters of the picture wide, and open right up to the top edge, since its top is far above the picture. Behind it paint only the ground just outside, a short stretch of road leading away, as far up as the attached picture shows it. Everything above that, the land, the sky and all the rest of the opening right up to the top edge, is {m}, as in the attached picture: no hills, trees or clouds.'
    if o == 'rail': return f'There is no back wall. The room is open at the back past its railing, and the sky and all the land beyond it are gone: {m}, fills their whole place, right up to the top edge, as in the attached picture.'
    if o == 'out': return f'The back of the room is wide open. The floor runs straight on out onto a balcony; paint the balcony with its things, up to its railing. Beyond the railing the sky and all the land are gone: {m}, fills their whole place, right up to the top edge.'
    if o == 'rooms': return 'The back of the room is open. What lies behind it is all indoors, more of the same building: walls, lamps and floor running far back, clear and inviting, a little paler than the room itself. No sky, daylight, houses or land are seen anywhere.'
    if o == 'far': deep = 'The room is much deeper than an ordinary one: its floor runs a long way back, as far up as the attached picture shows it, and the back wall stands far away. '; o = ''
    else: deep = ''
    if r.get('below'): return deep+ 'It lies deep under the ground, lit by its own lamps and fires, bright and clear. There are no windows and no daylight; the rock runs up past the top edge of the picture, with no roof to be seen. The whole picture is painted.'
    if o == 'land': return f'There is no back wall. The ground runs on behind the room; paint it as far up as the attached picture shows it. Everything above that is {m}.'
    if o == 'sea': return 'There is no back wall: the cave opens onto the sea, and the water, the sea and the sky beyond are painted, bright and beautiful.'
    return deep+f'The back wall {"still runs up out of the top of the picture, so no roof or beams show" if deep else "is far taller than the picture: the top edge cuts straight across its middle, well below any roof or beams"}. Wherever the outdoors would show through a window or an opening, paint {m}, instead.'
def backdrop(im, r):   # the picture fed: plain grey for a room with a back wall; for an open room the opening itself, so that nothing stands behind the people
    from PIL import ImageDraw; d = ImageDraw.Draw(im); W, HH = im.size; o = r.get('open'); y = lambda v: round(RY+v*7.2*Z); x = lambda v: round(RX+v*14.4*Z); ink = (45, 45, 45)
    if r.get('wide'): q = (W*24//100, W+9) if r['pos'][-1] == 'R' else (-9, W*76//100); d.rounded_rectangle([q[0], -40, q[1], y(82)], 30, fill=(214, 214, 214), outline=ink, width=6)   # a side thing that fills nearly the whole room: its bulk
    if o == 'far': d.rectangle([-9, y(62), W+9, HH+9], fill=(205, 205, 205), outline=ink, width=4)
    if o not in ('gate', 'rail', 'land', 'sea', 'out'): return   # windows, glass walls and halls behind are only asked for in words
    a, b = (x(13), x(87)) if o == 'gate' else (-9, W+9); back, far = y(77), y(62 if o == 'gate' else 66); d.rectangle([a, -9, b, back], fill=(150, 200, 235) if o == 'sea' else (255, 0, 255))
    if o in ('gate', 'land'): d.polygon([(a, back), (b, back), (b, far), (a, far)], fill=(150, 170, 110)); c = (a+b)//2; k = (b-a)//2; d.polygon([(c-k*7//10, back), (c+k*7//10, back), (c+k//5, far), (c-k//5, far)], fill=(196, 170, 130), outline=ink)
    if o == 'out': d.rectangle([a, y(68), b, back], fill=(205, 205, 205), outline=ink); d.rectangle([a, y(54), b, y(56)], fill=(120, 120, 120), outline=ink); [d.rectangle([q, y(56), q+8, y(68)], fill=(120, 120, 120), outline=ink) for q in range(a, b, (b-a)//12)]
    if o == 'rail': d.rectangle([a, y(60), b, y(62)], fill=(120, 120, 120), outline=ink); [d.rectangle([q, y(62), q+10, back], fill=(120, 120, 120), outline=ink) for q in range(a, b, (b-a)//9)]
    d.line([(a, -9), (a, back), (b, back), (b, -9)], fill=ink, width=5)
PLAIN = ['westerner-man cooking-4 idle', 'orc-woman unarmed-1 idle', 'elf-man lore-1 idle', 'southerner-man artistry-3 idle', 'northerner-man artistry-4 idle']   # the five in the picture fed: each about 190 cm as drawn, standing (pt 2968)
def deco(im, r, deco=2):   # the bust alone, over a front piece
    d = Image.open(H + '/raw/pics/deco.png').convert('RGBA').crop((deco % 4*384, deco//4*512, deco % 4*384+384, deco//4*512+512)); d = d.crop(d.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()); x, hh, y, l = r['deco']; z = .9*78*7.2*Z/d.height; g, p = ghost(d.resize((round(d.width*z), round(d.height*z)), Image.LANCZOS)); im.paste(g, (round(RX+x*14.4*Z-g.width/2), round(RY+y*7.2*Z-g.height+p)), g)
def ghost(q):   # a pale figure with its own lines faintly in it and a dark outline, so that five may overlap and still be five
    from PIL import ImageFilter, ImageOps; p = 5; A = Image.new('L', (q.width+2*p, q.height+2*p)); A.paste(q.getchannel('A').point(lambda v: 255 if v > 110 else 0), (p, p)); g = Image.new('L', A.size, 240); g.paste(ImageOps.grayscale(q.convert('RGB')).point(lambda v: round(196+v*.22)), (p, p), q.getchannel('A'))
    o = Image.merge('RGBA', [Image.new('L', A.size, 45)]*3+[A.filter(ImageFilter.MaxFilter(2*p-1))]); o.paste(g.convert('RGB'), (0, 0), A); return o, p
def mark(b, r, t, out, who='plain', deco=2):   # the five and the decoration (raw/pics/deco.png: 2 the hero's bust) where they will stand
    import cast as C; im = Image.new('RGB', (1774, 887), (185, 185, 185)); backdrop(im, r); L = [C.unit(u) for u in PLAIN] if who == 'plain' else C.five(b, C.cast()); J = []
    d = Image.open(H + '/raw/pics/deco.png').convert('RGBA').crop((deco % 4*384, deco//4*512, deco % 4*384+384, deco//4*512+512)); d = d.crop(d.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()); x, hh, y, l = r['deco']; J.append((y, x, d, .9*78*7.2*Z/d.height, l))
    for (kk, ff), (x, hh, y, l) in zip(L, r['people']): q, px = C.sprite(kk, ff); J.append((y, x, q, .9*hh*7.2/(190*px)*Z, l))
    c0, c1 = map(int, r['clear'].split('-')); S = [(x-q.width*z/Z/28.8, x+q.width*z/Z/28.8) for _, x, q, z, _ in J]; print('tier', t, 'clear', r['clear'], 'figures', [(round(a), round(b)) for a, b in S], 'TOO FAR IN' if any(b > c0+1.5 and a < c1-1.5 for a, b in S) else 'ok')
    from PIL import ImageDraw; m = (max(c0, 4)+min(c1, 96))/2; w = min(c1-c0, 34)-2; m, w = r.get('oval', (m, w)); r.get('open') == 'gate' or r.get('mark') == 'none' or r.get('wide') or ImageDraw.Draw(im).ellipse([RX+(m-w/2)*14.4*Z, RY+{'back': 64, 'far': 61}.get(r.get('round'), 74)*7.2*Z, RX+(m+w/2)*14.4*Z, RY+{'back': 79, 'far': 70}.get(r.get('round'), 93)*7.2*Z], fill=(214, 214, 214), outline=(45, 45, 45), width=4)   # the big thing's place on the floor
    for y, x, q, z, l in sorted(J, key=lambda j: j[0]):
        q = q.resize((round(q.width*z), round(q.height*z)), Image.LANCZOS); q = q.transpose(Image.FLIP_LEFT_RIGHT) if l else q; g, p = ghost(q); im.paste(g, (round(RX+x*14.4*Z-g.width/2), round(RY+y*7.2*Z-g.height+p)), g)
    im.save(out)
if __name__ == '__main__':
    b = (sys.argv+['Smithy'])[1]; s = re.sub('[^a-z]+', '-', b.lower())
    for (n, t), r in table().items():
        if n == b: open(f'{H}/prompts/solo-{s}-t{t}.txt', 'w').write(text(r, t)); mark(b, r, t, f'{H}/raw/plan/solo-{s}-t{t}.png'); print(t, len(text(r, t).split()), 'words')
