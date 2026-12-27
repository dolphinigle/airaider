"""One room at a time, filling the whole picture: no facade, no corridor.  python3 one_room.py [Smithy] -> prompts/solo-<room>-t<tier>.txt and raw/plan/solo-<room>-t<tier>.png (plain grey with the room's own five workers and a decoration, pale with a dark outline, at their real size and places: the ONE picture the artist gets)
The game lays its own frame and walkway over the room's edges. The first way, the room inside its frame, is in git (round 4)."""
import sys, os, re, glob; H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0648-*')[0]; sys.path[:0] = [H, X]
import words as T; from PIL import Image
Z = 1774/1536; RX, RY = 48*Z, 27*Z; SIZE = {'near': (60, 94), 'mid': (56, 89), 'far': (52, 84)}   # height and feet, % of the room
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
    side = 'the side walls are plain wall, with shelves or hangings at most.'
    return f"The only doors are {r['doors']}; {side}" if r.get('doors') else f'The way in is from our side, so the room has no doors: {side}'
def floor(r):   # both halves: whose floor stays empty, and where things may stand out in the room (the row's clear span)
    a, b = map(int, r['clear'].split('-')); part, side = ('right side', 'on the left') if b == 100 else ('left side', 'on the right') if a == 0 else ('middle', 'on the left and on the right')
    big = 'the big thing stands against the back wall where the empty round is drawn,' if r.get('round') == 'back' else 'the big thing stands out on the floor where the empty round is drawn, with floor behind it,'
    size = 'The round only marks the spot: the big thing may be wider than it, and as tall as it likes, up and out of the top of the picture.'
    return f'The floor where those six stand, {side}, stays completely empty: no anvil, crate or bucket there. The {part} of the room is for things: {big} and other things stand close around it, out on the floor too, not only along the walls. {size}'
def text(r, t):
    big = r['big'].split('; '); *th, z = r['things'].split(', ') if r['things'] != 'none' else ['']
    full = f"Make the room richly detailed and full of things that belong there; {', '.join(th)} and {z} are only a few of them." if z else 'Nothing else is in the room: no furniture, nothing on the floor. The walls, the floor and the gate itself are richly detailed.'
    return f"""A room in a medieval fantasy game, seen straight on from the side as if its front wall were taken away: {r['name']}, in {FORT[t]}. Landscape, 1774 × 887 pixels (2:1). The room fills the whole picture, edge to edge.

{r['space'][0].upper()+r['space'][1:]}. {'What stands out is' if len(big) == 1 else 'What stands out are'} {' and '.join(big)}: big, bold and seen first. {full} The walls, back and sides alike, are {r['walls']}. The room feels {r['mood']}.

The attached picture only shows how big our people are, and where five of them and one decoration, a bust, will stand later: a grown person is more than half as tall as the picture. Build everything to their size, so that a table reaches their hip. It is one storey, close to us, with no gallery. {floor(r)} Leave out all six, the bust and its pedestal too, with everything they hold or work at: nobody is in the picture.

{doors(r)} The floor runs level to the bottom edge. The back wall is far taller than the picture: the top edge cuts straight across its middle, well below any roof or beams. Clearly lit. Wherever the outdoors would show through a window or an opening, paint flat, even magenta, #FF00FF, instead.

Style: {T.STYLES['sprite'][2]}

No text, letters or numbers anywhere.
"""
PLAIN = ['westerner-man faith idle', 'westerner-woman leadership idle', 'easterner-man roguery idle', 'easterner-woman leadership idle', 'southerner-woman tailoring idle']
def ghost(q):   # a pale figure with its own lines faintly in it and a dark outline, so that five may overlap and still be five
    from PIL import ImageFilter, ImageOps; p = 5; A = Image.new('L', (q.width+2*p, q.height+2*p)); A.paste(q.getchannel('A').point(lambda v: 255 if v > 110 else 0), (p, p)); g = Image.new('L', A.size, 240); g.paste(ImageOps.grayscale(q.convert('RGB')).point(lambda v: round(196+v*.22)), (p, p), q.getchannel('A'))
    o = Image.merge('RGBA', [Image.new('L', A.size, 45)]*3+[A.filter(ImageFilter.MaxFilter(2*p-1))]); o.paste(g.convert('RGB'), (0, 0), A); return o, p
def mark(b, r, t, out, who='own', deco=2):   # the five and the decoration (raw/pics/deco.png: 2 the hero's bust) where they will stand
    import cast as C; im = Image.new('RGB', (1774, 887), (185, 185, 185)); L = [C.unit(u) for u in PLAIN] if who == 'plain' else C.five(b, C.cast()); J = []
    d = Image.open(H + '/raw/pics/deco.png').convert('RGBA').crop((deco % 4*384, deco//4*512, deco % 4*384+384, deco//4*512+512)); d = d.crop(d.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()); x, hh, y, l = r['deco']; J.append((y, x, d, .9*48*7.2*Z/d.height, l))
    for (kk, ff), (x, hh, y, l) in zip(L, r['people']): q, px = C.sprite(kk, ff); J.append((y, x, q, .9*hh*7.2/(185*px)*Z, l))
    c0, c1 = map(int, r['clear'].split('-')); S = [(x-q.width*z/Z/28.8, x+q.width*z/Z/28.8) for _, x, q, z, _ in J]; print('tier', t, 'clear', r['clear'], 'figures', [(round(a), round(b)) for a, b in S], 'TOO FAR IN' if any(b > c0+1.5 and a < c1-1.5 for a, b in S) else 'ok')
    from PIL import ImageDraw; m = (max(c0, 4)+min(c1, 96))/2; w = min(c1-c0, 34)-2; ImageDraw.Draw(im).ellipse([RX+(m-w/2)*14.4*Z, RY+(64 if r.get('round') == 'back' else 74)*7.2*Z, RX+(m+w/2)*14.4*Z, RY+(79 if r.get('round') == 'back' else 93)*7.2*Z], fill=(214, 214, 214), outline=(45, 45, 45), width=4)   # the big thing's place on the floor
    for y, x, q, z, l in sorted(J, key=lambda j: j[0]):
        q = q.resize((round(q.width*z), round(q.height*z)), Image.LANCZOS); q = q.transpose(Image.FLIP_LEFT_RIGHT) if l else q; g, p = ghost(q); im.paste(g, (round(RX+x*14.4*Z-g.width/2), round(RY+y*7.2*Z-g.height+p)), g)
    im.save(out)
if __name__ == '__main__':
    b = (sys.argv+['Smithy'])[1]; s = re.sub('[^a-z]+', '-', b.lower())
    for (n, t), r in table().items():
        if n == b: open(f'{H}/prompts/solo-{s}-t{t}.txt', 'w').write(text(r, t)); mark(b, r, t, f'{H}/raw/plan/solo-{s}-t{t}.png'); print(t, len(text(r, t).split()), 'words')
