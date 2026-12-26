"""The wide room, 3:6 (1440 x 720), with people at about 60% of its height (the designer: "we can aim for 60%", "making them wider ... 3:5 or 3:6").
  python3 wide.py -> how five fit, raw/plan/wide/<room>.png (five people on plain grey: the picture attached to a room's prompt), raw/kit/wide.json (who stands where)"""
import os, sys, glob, json; H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0648-*')[0]; sys.path[:0] = [X, H]
import demo as D, cast as C, styles as T; from PIL import Image, ImageDraw
W, HH = 1680, 840; DEPTH = {'near': (60, 93), 'back': (55, 87), 'far': (50, 81)}
def size(k, f, h, frame=(W, HH)): s, c = C.sprite(k, f); z = h/100*frame[1]/(185*c); return s.width*z, s.height*z   # h: the height of a 185 cm person, % of the room
def places(r):   # E-0648's five in their own order and depth, spread so that the gaps between them are equal
    P = sorted(D.people(r), key=lambda p: p[2]); hs = sorted({p[3] for p in P}); d = lambda p: DEPTH['near' if p[3] >= 46 else 'back' if p[3] >= 41 else 'far']; w = [size(k, f, d(p)[0])[0]*.86 for p in P for k, f in [p[:2]]]; gap = (W*.935-sum(w))/(len(P)-1); x = W*.0325; out = []
    for p, v in zip(P, w): out.append((p[0], p[1], round((x+v/2)/W*100, 1), *d(p), bool(p[5]))); x += v+gap
    return out, gap/W*100
if __name__ == '__main__':
    os.makedirs(H + '/raw/plan/wide', exist_ok=True); J = {}
    for r in T.ROOMS:
        P, g = places(r); J[r] = P; n = sum(size(k, f, 60, (1672, 941))[0]*.86 for k, f, *_ in P)/1672*100; print(f'{r:18} five side by side fill {100-g*(len(P)-1):.0f}% of a 3:6 room, gap {g:.1f}%; the same at 60% in a 16:9 room: {n:.0f}%')
        im = Image.new('RGB', (W, HH), (214, 212, 208)); ImageDraw.Draw(im).rectangle([0, HH*.68, W, HH], fill=(176, 172, 166))
        for k, f, x, h, y, l in sorted(P, key=lambda p: p[4]):
            s, c = C.sprite(k, f); z = h/100*HH/(185*c); s = s.resize((round(s.width*z), round(s.height*z)), Image.LANCZOS); s = s.transpose(Image.FLIP_LEFT_RIGHT) if l else s; im.paste(s, (round(x/100*W-s.width/2), round(y/100*HH-s.height)), s)
        im.save(f'{H}/raw/plan/wide/{r}.png')
    json.dump(J, open(H + '/raw/kit/wide.json', 'w'))
