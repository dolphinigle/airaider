"""One room at a time, filling the whole picture: no facade, no corridor.  python3 one_room.py [Smithy] -> prompts/solo-<room>-t<tier>.txt and raw/plan/solo-<room>-t<tier>.png (plain grey with our people and the decoration as pale shapes, their real size and places: the ONE picture the artist gets)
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
        P = [p.split() for p in r['places'].split('; ')]; r['people'] = [[int(x), *SIZE[d], int(f == 'l')] for x, d, f in P[:5]]; r['deco'] = [int(P[5][1]), 42, 96, int(P[5][2] == 'l')]
    return R
def text(r, t):
    big = r['big'].split('; '); *th, z = r['things'].split(', ')
    return f"""A room in a medieval fantasy game, seen straight on from the side as if its front wall were taken away: {r['name']}, in {FORT[t]}. Landscape, 1774 × 887 pixels (2:1). The room fills the whole picture, edge to edge.

{r['space'][0].upper()+r['space'][1:]}. {'What stands out is' if len(big) == 1 else 'What stands out are'} {' and '.join(big)}: big, bold and seen first. Make the room richly detailed and full of things that belong there; {', '.join(th)} and {z} are only a few of them. The back wall is {r['wall']}. The room feels {r['mood']}.

The attached picture only shows how big our people are, and where they and a decoration will stand later: a grown person is more than half as tall as the picture. Build everything to their size, so that a suit of armor or a door is as tall as they are and an anvil reaches their hip. It is one storey, close to us, with no gallery. The floor where they stand stays open. Leave them out: nobody is in the picture.

The floor runs level to the bottom edge. The back wall is far taller than the picture: the top edge cuts straight across its middle, well below any roof or beams. Clearly lit. Wherever the outdoors would show through a window or an opening, paint flat, even magenta, #FF00FF, instead.

Style: {T.STYLES['sprite'][2]}

No text, letters or numbers anywhere.
"""
def mark(b, r, t, out):
    import cast as C; im = Image.new('RGB', (1774, 887), (185, 185, 185)); L = C.five(b, C.cast())
    for (kk, ff), (x, hh, y, l) in sorted(zip(L, r['people']), key=lambda q: q[1][2]):
        q, px = C.sprite(kk, ff); z = .9*hh*7.2/(185*px)*Z; q = q.resize((round(q.width*z), round(q.height*z)), Image.LANCZOS); q = q.transpose(Image.FLIP_LEFT_RIGHT) if l else q; im.paste(Image.new('RGB', q.size, (240, 240, 240)), (round(RX+x*14.4*Z-q.width/2), round(RY+y*7.2*Z-q.height)), q.getchannel('A'))
    x, hh, y, l = r['deco']; w, g = round(75*Z), round(.9*hh*7.2*Z); x = round(RX+x*14.4*Z); y = round(RY+y*7.2*Z); im.paste((240, 240, 240), (x-w//2, y-g, x+w//2, y)); im.save(out)
if __name__ == '__main__':
    b = (sys.argv+['Smithy'])[1]; s = re.sub('[^a-z]+', '-', b.lower())
    for (n, t), r in table().items():
        if n == b: open(f'{H}/prompts/solo-{s}-t{t}.txt', 'w').write(text(r, t)); mark(b, r, t, f'{H}/raw/plan/solo-{s}-t{t}.png'); print(t, len(text(r, t).split()), 'words')
