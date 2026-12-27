"""Round 4: one room at a time, at the size the game needs.  python3 one_room.py [Smithy] -> prompts/one-<room>-t<tier>.txt and raw/plan/one-<room>-t<tier>.png (the blank room in its frame, with the places marked: the ONE picture the artist gets)"""
import sys, os, re, glob; H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0648-*')[0]; sys.path[:0] = [H, X]
import words as T; from PIL import Image
Z = 1774/1696; RX, RY = (1696-1440)/2*Z, (848-720)/2*Z; SIZE = {'near': (60, 94), 'mid': (56, 89), 'far': (52, 84)}   # height and feet, % of the room
FORT = {1: "a mercenary company's first home, humble, handmade and cosy", 2: "a mercenary company's small, sturdy castle", 3: "a mercenary company's proud stone castle", 4: "a mercenary company's rich and luxurious castle"}
STANDS = {'left': ('It fills the left side of the room, about two fifths of its width', 'The rest of the floor, all the way to the right wall, is {o}, open and empty: that is where the workers stand.'),
          'right': ('It fills the right side of the room, about two fifths of its width', 'The rest of the floor, all the way to the left wall, is {o}, open and empty: that is where the workers stand.'),
          'middle': ("It stands in the middle, about two fifths of the room's width", 'To its left and to its right the floor is {o}, open and empty: that is where the workers stand.'),
          'back': ('It is in the middle of the back wall and nearly as tall as the room', 'The whole floor before it is {o}, open and empty: that is where the workers stand.')}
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
    a, c = STANDS[r['stands']]
    return f"""One room of a fantasy game's fort, seen from the front, cut open like a doll's house: {FORT[t]}. Landscape, 1774 × 887 pixels (2:1).

The attached picture is the room's finished frame, with the room itself still blank, flat grey. Paint the room's inside in the same drawing style as the frame, filling the grey right up to the walls, the floor and the top. Keep the frame exactly as it is, every edge in its place.

{r['name']}: {r['space']}. Its one big thing: {r['big']}. {a}. Behind: {r['behind']}. {c.format(o=r['floor'])} The back wall is {r['wall']}. The room feels {r['mood']}.

The big thing is the largest and brightest thing in the room, and what the eye goes to first. The smaller things keep to the back wall and the corners, richly detailed. The pale figures in the grey only show how big people are and where they and a decoration will stand later: keep the floor under and around them clear, and leave the figures out.

The room is a space with depth, seen straight on, its floor running level to the very front. Its walls run up out of sight, with no ceiling. It is clearly lit, known at a glance even when the picture is tiny, and has more to find close up. Wherever the outdoors would show through a window or an opening, paint flat, even magenta, #FF00FF, instead.

Style: {T.STYLES['sprite'][2]}

No people. No text, letters or numbers anywhere.
"""
def mark(b, r, t, out):
    import cast as C; im = Image.open(f'{H}/raw/plan/one-t{t}.png').convert('RGB'); L = C.five(b, C.cast())
    for (kk, ff), (x, hh, y, l) in sorted(zip(L, r['people']), key=lambda q: q[1][2]):
        q, px = C.sprite(kk, ff); z = .9*hh*7.2/(185*px)*Z; q = q.resize((round(q.width*z), round(q.height*z)), Image.LANCZOS); q = q.transpose(Image.FLIP_LEFT_RIGHT) if l else q; im.paste(Image.new('RGB', q.size, (240, 240, 240)), (round(RX+x*14.4*Z-q.width/2), round(RY+y*7.2*Z-q.height)), q.getchannel('A'))
    x, hh, y, l = r['deco']; w, g = round(75*Z), round(.9*hh*7.2*Z); x = round(RX+x*14.4*Z); y = round(RY+y*7.2*Z); im.paste((240, 240, 240), (x-w//2, y-g, x+w//2, y)); im.save(out)
if __name__ == '__main__':
    b = (sys.argv+['Smithy'])[1]; s = re.sub('[^a-z]+', '-', b.lower())
    for (n, t), r in table().items():
        if n == b: open(f'{H}/prompts/one-{s}-t{t}.txt', 'w').write(text(r, t)); mark(b, r, t, f'{H}/raw/plan/one-{s}-t{t}.png'); print(t, len(text(r, t).split()), 'words')
