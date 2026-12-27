"""A drawn room as in the game: the magenta cut out over the game's own land, its people in their places, a front piece back over them.  python3 demo_row.py "Shrine 3" [out folder] [how many people, 2]"""
import sys, re, glob, pathlib, importlib.util as U; import one_room as O, from_row as F, cast as C, numpy as np; from PIL import Image, ImageFilter
q = U.spec_from_file_location('opn', glob.glob(O.H + '/../E-0651-*/open.py')[0]); P = U.module_from_spec(q); q.loader.exec_module(P)
LAND = '/tmp/claude-1000/s/986768924743/scratchpad/f/k/land.webp'
def magenta(im): a = np.asarray(im.convert('RGB')).astype(int); return (a[..., 0] > 150) & (a[..., 2] > 150) & (a[..., 1] < 110) & (abs(a[..., 0]-a[..., 2]) < 90)
def opening(r, b, room):   # is there anything to cut out? A purple gem underground or a curtain is no window; but some rooms were drawn with a window their row never says (Garden 3, Kitchen 2), so flat key colour counts too
    if r['below'] or b in ('Port', 'Mine'): return False
    return (r['open'] in ('gate', 'rail', 'out', 'posts', 'field', 'land', 'glass') or r['win']) and magenta(room).mean() > .001 or (np.sqrt(((np.asarray(room.convert('RGB')).astype(float)-[255, 0, 255])**2).sum(-1)) < 60).mean() > .001
def front(s, room):   # the lifted picture (<s>-front, all but the front piece magenta) laid on the room: its shape found, moved to fit, the ROOM's own pixels taken
    f = Image.open(f'{O.H}/raw/pics/{s}-front.png').convert('RGB').resize(room.size, Image.LANCZOS); m = ~magenta(f); g = lambda i: np.asarray(i.convert('L').resize((887, 444))).astype(float); A, B, M = g(room), g(f), m[::2, ::2][:444, :887]; best = min((np.abs(np.roll(np.roll(B, dy, 0), dx, 1)-A)[np.roll(np.roll(M, dy, 0), dx, 1)].mean(), dx, dy) for dx in range(-6, 7) for dy in range(-6, 7)); print(s, 'front moved', best[1]*2, best[2]*2, 'difference', round(best[0], 1), 'covers', round(m.mean(), 3))
    m = np.roll(np.roll(m, best[2]*2, 0), best[1]*2, 1); a = Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8)); o = room.convert('RGBA'); o.putalpha(a); return o
def bust(): d = Image.open(O.H+'/raw/pics/deco.png').convert('RGBA').crop((768, 0, 1152, 512)); d = d.crop(d.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()); return d, d.height/190   # the decoration, as tall as a person of 190 cm
def demo(name, out='raw/shots', n=2):
    b, t, u = re.match(r'(.+) (\d)( below)?$', name).groups(); r = F.row(b, int(t), bool(u)); s = F.slug(b, t, bool(u)); room = Image.open(f'{O.H}/raw/pics/solo-{s}.png').convert('RGB').resize((1774, 887), Image.LANCZOS); im = room.copy()
    if opening(r, b, room):
        D = pathlib.Path(O.H)/'raw/open'; (D/'pics/rooms').mkdir(parents=True, exist_ok=True); room.save(D/f'pics/rooms/{s}.png'); P.RAW = D; P.GLASSLESS = (s,); cut, a, l = P.cut(s); print(s, f'see-through {a:.1%}, magenta left {l:.2%}')
        L = Image.open(LAND).convert('RGB'); k = max(1774/L.width, 887/L.height); L = L.resize((round(L.width*k), round(L.height*k)), Image.LANCZOS); im = L.crop(((L.width-1774)//3, (L.height-887)//2, (L.width-1774)//3+1774, (L.height-887)//2+887)); im.paste(cut, (0, 0), cut); room = im.copy()
    if r['pos'][-1] in 'LR' and not r['fk']:   # side by side at one edge: the second stands clear of the first, but never far in: a wide pose may overlap a little
        w = [q.width*.9*78*7.2/(190*px)/14.4 for q, px in (C.sprite(*u) for u in F.own(b)[:2])]; x = min(w[0]+w[1]/2, 38); r['people'][1][0] = x if r['people'][0][0] < 50 else 100-x
    def stand(L):
     for (kk, ff), (x, hh, y, l) in sorted(L, key=lambda q: q[1][2]):
        q, px = bust() if kk == 'deco' else C.sprite(kk, ff); z = .9*hh*7.2/(190*px)*O.Z; q = q.resize((round(q.width*z), round(q.height*z)), Image.LANCZOS); v = q.width/O.Z/14.4; x = x if kk == 'deco' or b == 'Prison' else v/2+.5 if x <= 11 else 99.5-v/2 if x >= 88 else x   # at the edge: as close to it as their own width lets them
        q = q.transpose(Image.FLIP_LEFT_RIGHT) if l else q; im.paste(q, (round(O.RX+x*14.4*O.Z-q.width/2), round(O.RY+y*7.2*O.Z-q.height)), q)
    ppl = list(zip(F.own(b), r['people']))[:4 if b == 'Prison' else n]; bst = [(('deco', ''), r['deco'])]
    stand(ppl if r['fk'] else ppl+bst)
    if r['fk']: f = front('solo-'+s, room); im.paste(f, (0, 0), f); stand(bst)   # the decoration stands before the front piece
    im = im.crop((round(O.RX), round(O.RY), round(O.RX+1440*O.Z), round(O.RY+720*O.Z)))   # what the fort's frame shows; its posts and floors hide the rest
    im.save(f'{out}/{s}-demo.webp', quality=92); return s
if __name__ == '__main__': demo(sys.argv[1], *(sys.argv[2:3] or ['raw/shots']), n=int((sys.argv+['2', '2'])[3]) if len(sys.argv) > 3 else 2)
