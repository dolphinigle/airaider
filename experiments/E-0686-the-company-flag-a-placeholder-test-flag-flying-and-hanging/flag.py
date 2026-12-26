"""One company flag from an emblem and two colours: python3 flag.py <name> <emblem.png> <cloth hex> <trim hex> <out folder>
The emblem is drawn alone on magenta (prompts/emblem.txt). Writes: <name>-flying.webp and <name>-hanging.webp (12 frames, 4 across, 3 down, a loop at 8 a second), a still of each, <name>-on-pole.webp, a bare pole.webp (60 x 1500), the flat cloths, the emblem cut out, and <name>.json (frame size and the point that is tied to the pole or the rod)."""
import sys, os, json, numpy as np; from PIL import Image, ImageDraw, ImageFilter
Q, N, INK = 3, 12, (43, 23, 18); L = Image.LANCZOS; hexa = lambda s: tuple(int(s[i:i+2], 16) for i in (0, 2, 4))
FLY = dict(cloth=(480, 320), frame=(540, 440), at=(16, 56)); HANG = dict(cloth=(240, 360), frame=(300, 400), at=(30, 12))   # at: the cloth's upper left corner in its frame
def cut(f):
    a = np.asarray(Image.open(f).convert('RGB')).astype(float); key = np.clip((np.minimum(a[..., 0], a[..., 2])-a[..., 1]-30)/110, 0, 1); al = 1-key; rgb = np.where(al[..., None] > .02, (a-key[..., None]*np.array([255, 0, 255]))/np.maximum(al[..., None], .02), 0)
    im = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), al*255]).astype('uint8'), 'RGBA'); return im.crop(im.getchannel('A').point(lambda v: 255*(v > 40)).getbbox())
def cloth(size, em, c, t, tails=0):
    w, h = size[0]*Q, size[1]*Q; im = Image.new('RGBA', (w, h), (*c, 255)); d = ImageDraw.Draw(im); b = 16*Q; k = 9*Q; cut_ = tails*Q
    out = [(0, 0), (w, 0), (w, h), (w//2, h-cut_), (0, h)]; ins = lambda m: [(m, m), (w-m, m), (w-m, h-round(m*1.9) if tails else h-m), (w//2, h-cut_-round(m*1.1) if tails else h-m), (m, h-round(m*1.9) if tails else h-m)]
    d.polygon(ins(b), fill=(*t, 255)); d.polygon(ins(b+k), fill=(*c, 255)); box = (w*.66, (h-cut_)*.68); s = min(box[0]/em.width, box[1]/em.height); e = em.resize((round(em.width*s), round(em.height*s)), L); im.alpha_composite(e, ((w-e.width)//2, (h-cut_-e.height)//2+round(6*Q)*(tails > 0)))
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).polygon(out, fill=255); im.putalpha(m); return im
def frame(im, S, t, hang):
    W, H = [v*Q for v in S['frame']]; x0, y0 = [v*Q for v in S['at']]; w, h = im.size; Y, X = np.mgrid[0:H, 0:W].astype(float); P = 2*np.pi
    if hang: v = np.clip((Y-y0)/h, 0, 1); ph = P*(.75*v-t); sx = X-x0-9*Q*v**1.3*np.sin(ph); sy = Y-y0; fold = np.cos(P*(2*(sx/w)+.12*np.sin(ph)*v)); sh = fold*(.35+.65*v)
    else: u = np.clip((X-x0)/(w*.96), 0, 1); ph = P*(1.25*u-t); sx = (X-x0)/.96; sy = Y-y0-26*Q*u**.8*np.sin(ph)-16*Q*u**1.6; sh = -np.cos(ph)*np.minimum(1, u*2.4+.15)
    a = np.asarray(im).astype(float); ix, iy = np.round(sx).astype(int), np.round(sy).astype(int); ok = (ix >= 0) & (iy >= 0) & (ix < w) & (iy < h); o = np.zeros((H, W, 4)); o[ok] = a[iy[ok], ix[ok]]
    k = np.where(sh > .45, 1.13, np.where(sh < -.45, .74, 1.)); o[..., :3] = np.clip(o[..., :3]*k[..., None], 0, 255); r = Image.fromarray(o.astype('uint8'), 'RGBA'); al = r.getchannel('A'); fat = al.filter(ImageFilter.MaxFilter(4*Q+1)); base = Image.new('RGBA', (W, H), (*INK, 0)); base.putalpha(fat); base.alpha_composite(r); return base.resize(S['frame'], L)
def sheet(F, S): w, h = S['frame']; im = Image.new('RGBA', (4*w, 3*h)); [im.paste(f, (n % 4*w, n//4*h)) for n, f in enumerate(F)]; return im
def pole(H=900):   # a bare timber pole, 60 wide; its top is a round knob, a flag is tied from 42 below the top
    k = Q; im = Image.new('RGBA', (60*k, H*k)); d = ImageDraw.Draw(im); R = lambda a, f: d.rectangle([v*k for v in a], fill=(*f, 255)); E = lambda a, f: d.ellipse([v*k for v in a], fill=(*f, 255))
    R((18, 30, 42, H), INK); R((22, 30, 38, H), (206, 140, 82)); R((32, 30, 38, H), (150, 94, 56)); R((22, 30, 25, H), (236, 180, 116))
    for y in (60, H-190): R((14, y, 46, y+34), INK); [R((17, y+3+n*10, 43, y+10+n*10), (226, 198, 150)) for n in range(3)]
    E((11, 0, 49, 38), INK); E((15, 4, 45, 34), (222, 160, 96)); E((20, 7, 33, 19), (248, 206, 146)); return im.resize((60, H), L)
def on_pole(f, S): w, h = S['frame']; im = Image.new('RGBA', (w+60, 900)); im.alpha_composite(pole(), (0, 0)); im.alpha_composite(f.crop((S['at'][0]-4, 0, w, h)), (33, max(0, 60-S['at'][1]))); return im
if __name__ == '__main__':
    n, e, c, t, D = sys.argv[1:6]; os.makedirs(D, exist_ok=True); em, c, t = cut(e), hexa(c), hexa(t); sv = lambda im, k: im.save(f'{D}/{n}-{k}.webp', quality=92, method=6)
    q = em.copy(); q.thumbnail((800, 800), L); sv(q, 'emblem'); A = {}
    for k, S, tl in (('flying', FLY, 0), ('hanging', HANG, 70)):
        f = cloth(S['cloth'], em, c, t, tl); sv(f.resize(S['cloth'], L), k+'-flat'); F = [frame(f, S, i/N, tl > 0) for i in range(N)]; sv(sheet(F, S), k); sv(F[3], k+'-still'); A[k] = dict(sheet=f'{n}-{k}.webp', frame=S['frame'], cloth=S['cloth'], at=S['at'], frames=N, across=4, fps=8)
        if not tl: sv(on_pole(F[3], S), 'on-pole'); pole(1500).save(f'{D}/pole.webp', quality=92, method=6)
    json.dump(A, open(f'{D}/{n}.json', 'w'), indent=1); print({f: os.path.getsize(f'{D}/{f}')//1024 for f in sorted(os.listdir(D))})
