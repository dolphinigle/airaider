"""One room at a time, filling the whole picture: no facade, no corridor.  python3 one_room.py [Smithy] -> prompts/solo-<room>-t<tier>.txt and raw/plan/solo-<room>-t<tier>.png (plain grey with the room's own five workers and a decoration, pale with a dark outline, at their real size and places: the ONE picture the artist gets)
The game lays its own frame and walkway over the room's edges. The first way, the room inside its frame, is in git (round 4)."""
import sys, os, re, glob; H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0648-*')[0]; sys.path[:0] = [H, X]
import words as T; from PIL import Image
Z = 1774/1536; RX, RY = 48*Z, 27*Z; SIZE = {'near': (78, 95), 'mid': (78, 92), 'far': (78, 89)}   # height and feet, % of the room; one scale for everybody, front or back, so that heights compare (pt 2965); x .9, for a figure of 190 cm, the baseline (pt 2968): 70% (54% until round 16; the concept fort's people are about 80%)
NODUMMY = " No mirror and no dressmaker's dummy."   # the artist adds them to every sewing room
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
    return '' if str(r.get('fk', '')).startswith('bars') or r.get('open') == 'gate' else f"The only doors are {r['doors']}." if r.get('doors') else 'No doors.'
def floor(r):   # an open gate: the way through stays free; both halves: whose floor stays empty, and where things may stand out in the room (the row's clear span)
    if r.get('open') == 'gate': return 'The floor is completely empty, and the way through the gate is wide open: nothing stands on it.'
    a, b = map(int, r['clear'].split('-')); part, side = ('right side', 'on the left') if b == 100 else ('left side', 'on the right') if a == 0 else ('middle', 'on the left and on the right')
    big = 'the big thing stands far behind them, at the far end of the room, where the empty round is drawn,' if r.get('round') == 'far' else 'the big thing stands against the back wall where the empty round is drawn,' if r.get('round') == 'back' else 'the big thing stands out on the floor where the empty round is drawn, with floor behind it,'
    if r.get('mark') == 'none': return f'The floor where those six stand, {side}, stays completely empty: no anvil, crate or bucket there. Other things stand further back and out on the floor in the {part} of the room, never hiding the view to its far end.'
    size = 'The round only marks the spot: the big thing may be wider than it, and as tall as it likes, up and out of the top of the picture.'
    return f'The floor where those six stand, {side}, stays completely empty: no anvil, crate or bucket there. The {part} of the room is for things: {big} and other things stand close around it, out on the floor too, not only along the walls. {size}'
def text(r, t):   # about 200 words: every requirement once, no reasons, nothing about where the small things go (pt 2984)
    big = r['big'].split('; '); *th, z = r['things'].split(', ') if r['things'] != 'none' else ['']; say = r.get('say') or 'What stands out: '+' and '.join(big)+'.'
    full = f"{'It' if r.get('open') == 'field' else 'The room'} is full of things that belong there; {', '.join(th)+' and '+z if th else z} are only a few of them." if z else 'Nothing else is in the room.'
    if 'cell' in say+r['space'] and str(r.get('fk', '')).startswith('bars'): full = f'The cell is bare: only {", ".join(th)+" and "+z if th else z}.'   # a prison is nearly empty (round 40: the old words gave it a kitchen)
    return f"""Background art for a medieval fantasy game: {r['name']}, {'open land that belongs to' if r.get('out') else 'an open piece of land inside' if r.get('open') == 'field' else 'a room in'} {FORT[t].replace(', handmade and cosy', ' and handmade') if str(r.get('fk', '')).startswith('bars') else FORT[t]}, {'its front half empty of people' if r.get('folk') else 'with nobody in it'}. Landscape, 1774 × 887 pixels (2:1), filled edge to edge. Seen straight on{'' if r.get('open') == 'field' else ', as if the front wall were taken away'}.

{r['space'][0].upper()+r['space'][1:]}.

The focal point: {r.get('focal') or say} The eye goes to it first: its colors are strong and it is clear even in a tiny picture. Everything else is quieter.

{r.get('second', '')}{full} {r['folk']+' ' if r.get('folk') else ''}{'' if r['walls'] == 'none' else f'{dict(field="The fence", posts="Its colors", rail="Its colors").get(r.get("open"), "The walls")}: {r["walls"]}. '}The mood: {r['mood']}.

{' '.join(x for x in (behind(r), '' if r.get('open') == 'field' else doors(r), SIDES if r.get('open') not in ('gate', 'sea', 'cove', 'field', 'posts') and not str(r.get('fk', '')).startswith('bars') else '') if x)}{' It is clearly lit' if r.get('open') == 'field' else ' It is only one floor, with no way up or down to another, clearly lit'}{'' if o_wall(r) and not r.get('below') else ', no ceiling, roof or beams in view'}.

The attached picture is only a measure. Its pale figures show how big people are: a table reaches their hip. {floor(r).strip()} Leave out the figures and the pale bust.

Style: {T.STYLES['sprite'][2]}

No text, letters or numbers{', no coats of arms: banners are plain cloth' if re.search('banner|pennant', say+r['walls']+r['things']) else '' if re.search('foreign', say+r['walls']+r['things']) else ', no banners, flags or coats of arms'}.{NODUMMY if r['name'] and re.search('sewing|tailor|laundry|wardrobe', (r['name']+r['space']).lower()) else ''}
"""
# what lies behind the people: closed (a back wall), gate (one huge opening, only magenta past the threshold: the panorama draws the path), rail (a balcony, open past a railing), land (the Farm, the Pasture), sea (the Port, painted).  open rooms have NO wall behind them, in the words and in the picture fed
SIDES = 'No walls at the left and right: it runs on past both edges.'
def o_wall(r): return r.get('open') in (None, '', 'glass', 'more', 'far')   # these say it with their back wall
def behind(r):
    o = r.get('open'); m = 'flat magenta, #FF00FF'
    if o == 'gate': return f'No back wall: the gateway is three quarters of the picture wide and open past the top edge, like the magenta in the attached picture. The floor ends at its threshold. Everything beyond the threshold is {m}: no road, no ground, no land.'
    if o == 'rail': return f'It is out in the open: no back wall and no loose piece of wall anywhere, only a railing or low wall along the back from one edge of the picture to the other, behind the figures. Everything beyond it is {m}, up to the top edge.'
    if o == 'out': return f'It is indoors. The back wall runs straight across the whole picture, facing us; '+('the openings named above are cut into it, their tops in view, and lead' if re.search('arches|doors', r['space']) else 'one wide opening is cut into it, its top edge in view, and leads')+f' out onto a balcony with a railing. Everything beyond the railing is {m}.'   # three kinds of open room since round 35: out = indoors with a terrace, posts = half outdoors, field = outdoors
    if o == 'posts': return f'It is half outdoors: there is no back wall and no piece of wall anywhere. Along the back, from one edge of the picture to the other, stands only a row of slender posts or columns, each running up past the top edge, with a railing between them. Everything between and beyond them is {m}.'
    if o == 'field' and r.get('out'): return f'It is outdoors under the open sky, on the ground: no walls, no roof, no fence. The land runs on past both edges and far, far out to the back, everything on it getting smaller, up to a low, far line where it ends, as high as in the attached picture. Everything above that line is {m}, up to the top edge; only what stands near rises into it.'   # tiers 3 and 4: the land extends out (round 47)
    if o == 'field': return f'It is outdoors under the open sky, on the ground: no walls, no roof. The ground runs on past both edges and back to the fence. Everything beyond the fence is {m}, up to the top edge.'
    if o == 'rooms': return 'Through an opening at the back a little more of the same building is seen, lamplit and a little paler. It is only a few steps deep, and its own back wall runs straight across, facing us, near and large. All of it is indoors.'+(f' Whatever shows through a window is {m}.' if r.get('win') else '')
    if o == 'land': return f'Only what lies behind is outdoors. The front, where the figures stand, is indoors: a room with its own floor, its back wide open. Behind it paint its own ground and what grows or stands there, about as far up as in the attached picture; the sky and all the land beyond are {m}.'
    if o == 'deep': return 'It lies deep underground, lit by lamps and fires. No back wall: behind the figures, past the back edge of the floor, the depth is wide open, and its far rock side is small, pale and far away.'
    if o == 'cove': return 'All of it lies inside the cave: the rock runs up past the top edge and past both sides. No back wall: behind the figures, past the edge of the quay, the water spreads out to the cave mouth at the back. The sea and the sky show only through that mouth, painted, bright and beautiful, rock all round them.'
    if o == 'sea': return 'No back wall: the sea and the sky beyond are painted, bright and beautiful.'
    deep = 'The room is very deep: its floor runs a long way back.' if o == 'far' else 'The room is only a little deeper than usual: a few steps more of open floor, then its back wall, still big and close.' if o == 'more' else ''   # two depths (pt 3068): far, the long view, for the great hall, one library and the mines; more, a normal room stretched a bit
    if r.get('below'): return (deep+' It lies deep underground, lit by lamps and fires: no windows, no daylight. The '+('rock' if re.search('rock|earth|clay|crystal|cave|cavern|grotto', r['walls']+r['space']) else 'wall')+' runs up past the top edge.').strip()
    return (deep+' The top edge cuts across the back wall, below any ceiling or beams.'+(f' Whatever shows through a window is {m}.' if o == 'glass' or r.get('win') else '' if o == 'far' else ' No windows.')).strip()
def backdrop(im, r):   # the picture fed: plain grey for a room with a back wall; for an open room the opening itself, so that nothing stands behind the people
    from PIL import ImageDraw; d = ImageDraw.Draw(im); W, HH = im.size; o = r.get('open'); y = lambda v: round(RY+v*7.2*Z); x = lambda v: round(RX+v*14.4*Z); ink = (45, 45, 45)
    if r.get('wide'): q = (W*24//100, W+9) if r['pos'][-1] == 'R' else (-9, W*76//100); d.rounded_rectangle([q[0], -40, q[1], y(82)], 30, fill=(214, 214, 214), outline=ink, width=6)   # a side thing that fills nearly the whole room: its bulk
    if o in ('far', 'more'): d.rectangle([-9, y(62 if o == 'far' else 71), W+9, HH+9], fill=(205, 205, 205), outline=ink, width=4)
    if o == 'out': d.rectangle([-9, y(68), W+9, y(77)], fill=(205, 205, 205), outline=ink); q, e = x(24), x(76); d.rectangle([q, y(8), e, y(68)], fill=(255, 0, 255), outline=ink, width=5); d.rectangle([q, y(54), e, y(56)], fill=(120, 120, 120), outline=ink); [d.rectangle([k, y(56), k+8, y(68)], fill=(120, 120, 120), outline=ink) for k in range(q, e, (e-q)//8)]; return   # the back wall with one framed opening
    if o not in ('gate', 'rail', 'land', 'sea', 'cove', 'posts', 'field'): return   # windows, glass walls and halls behind are only asked for in words
    a, b = (x(13), x(87)) if o == 'gate' else (-9, W+9); back, far = y(77), y(62 if o == 'gate' else 46); d.rectangle([a, -9, b, back], fill=(150, 200, 235) if o == 'sea' else (90, 150, 165) if o == 'cove' else (255, 0, 255))
    if o == 'land': d.rectangle([a, far, b, back], fill=(150, 170, 110), outline=ink)
    if o == 'posts': d.rectangle([a, y(68), b, back], fill=(205, 205, 205), outline=ink); d.rectangle([a, y(54), b, y(56)], fill=(120, 120, 120), outline=ink); [d.rectangle([q, y(56), q+8, y(68)], fill=(120, 120, 120), outline=ink) for q in range(a, b, (b-a)//18)]; [d.rectangle([W*k//5-14, -9, W*k//5+14, y(69)], fill=(150, 150, 150), outline=ink, width=3) for k in range(0, 6)]
    if o == 'field' and r.get('out'): d.rectangle([a, y(48), b, back], fill=(150, 170, 110), outline=ink); [d.line([(x(50)+(q-x(50))//4, y(48)), (q, back)], fill=(110, 130, 80), width=3) for q in range(x(-60), x(160), x(20)-x(0))]; return
    if o == 'field': d.rectangle([a, y(60), b, back], fill=(150, 170, 110), outline=ink); d.rectangle([a, y(52), b, y(54)], fill=(120, 120, 120), outline=ink); [d.rectangle([q, y(50), q+12, y(61)], fill=(120, 120, 120), outline=ink) for q in range(a, b, (b-a)//12)]; return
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
