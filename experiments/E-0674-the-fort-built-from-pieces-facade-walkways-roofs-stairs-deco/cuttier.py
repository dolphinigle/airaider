"""A tier's sheets (tiers.py) cut to tier 1's sizes and foot points: python3 cuttier.py <tier> [walls edges floors rails stairs parts yard more roofs winter] -> raw/page/k/t<tier>-*.webp, raw/kit/kit3.json"""
import sys, os, json, shutil, numpy as np; from PIL import Image; from scipy import ndimage as N
import pieces3 as Q, cut2 as C, tiers as T, frame6 as F6, edges2 as E, bulk as B; H, O, L = Q.H, Q.O, Image.LANCZOS; DARK = np.array([44, 26, 24])
LIFT = {1: (1., 1.), 2: (1., 1.), 3: (1., np.array([.82, .83, .86])), 4: (1., np.array([.91, .96, 1.])), 5: (1., 1.), 6: (1., 1.)}   # how much brighter the walls above and below the ground are made than drawn, to stand out from the rooms
def solidmid(c, ax, half=108):   # no sky between the stones inside the wall
    g = np.asarray(c).copy(); u = g[:, ax-half:ax+half].astype(float); al = u[..., 3:]/255; u[..., :3] = u[..., :3]*al+DARK*(1-al); u[..., 3] = 255; g[:, ax-half:ax+half] = u.astype('uint8'); return Image.fromarray(g, 'RGBA')
def walls(t, K):
    p = f't{t}-'; want = {}; k = dict(u=0, d=0)
    for s in ('wu-a', 'wu-b', 'wd-a', 'wd-b', 'wd-c'):
        im = Q.load(p+s); v = s[1]; whole = Q.med(im); at = F6.found(np.asarray(im))
        want.setdefault(v, whole)
        for n in range(6):
            u, w = at[n]; pl = F6.P[t]['kind'] == 'pillar'; g = round((38/230 if pl else 18/240)*(w-u)); ax = 153 if pl else 138; c = Image.new('RGBA', (w-u+2*g, 941)); c.paste(im.crop((max(0, u-g), 0, w+g, 941)), (max(0, g-u), 0)); c = c.resize((2*ax, 941), L)   # a pillar's capital stands out over its shaft on both sides
            if pl: z_ = np.asarray(c).copy(); lab, k_ = N.label(z_[..., 3] > 40); z_[(lab != np.bincount(lab[lab > 0]).argmax()) & (lab > 0)] = 0; c = Image.fromarray(z_, 'RGBA')
            m = np.asarray(c)[..., 3] > 128; cov = m.mean(0); c = solidmid(c if pl else Q.like(c, whole, want[v]), ax, 110 if pl else 108); a = np.asarray(c); s0 = np.flatnonzero(cov > .5); print(p+f'wall-{v}{k[v]}', 'sides', s0[0]-ax, s0[-1]-ax, 'sky inside %.1f%%' % (100*(1-m[:, 30:246].mean())))
            Q.save(C.lift(c, LIFT[t][v == 'd']), p+f'wall-{v}{k[v]}', ax, 852, K); k[v] += 1
def edges(t, K):
    p = f't{t}-'; wu, wd = (Image.open(f'{H}/raw/plan/look-t{t}-{x}.png').convert('RGBA') for x in 'ud'); w0 = Q.med(wu, (30, 60, 220, 600)); up, dn = LIFT[t]
    for sh, nm in (('out', 'u'), ('foot', 'f')):
        im = Q.load(p+sh); R = C.runs(C.A(im)[200:640].mean(0) > .5, 150); assert len(R) == 5, (sh, R)
        for n, (a, v) in enumerate(R): x0 = max(0, a-24); o = 14*(F6.P[t]['kind'] == 'pillar'); c = im.crop((x0, 0, v-1+o, 941)); kf = np.clip(w0/Q.med(c, (c.width-180, 60, c.width-6, 600)), .85, 1.2) if F6.P[t]['kind'] != 'pillar' else 1; Q.save(C.lift(c, up*kf), p+f'edge-{nm}{n}', c.width-120-o, 852, K)
    im = Q.solid(Q.load(p+'rock')); wp = Q.med(wd, (12, 60, 56, 880))*dn; R = C.strips_(p+'rock')[1]; assert len(R) == 4, R; zz = Image.open(f'{H}/raw/pics/{p}rock.png').width/1672
    for n, (a0, v) in enumerate(R):
        a0, v = round(a0/zz), round(v/zz); c = im.crop((a0, 0, v-1, 941)); a = np.asarray(c).astype(float).copy(); m = np.asarray(Q.melt(Image.new('RGBA', c.size, (0, 0, 0, 255)), l=c.width-190, t=130, b=130)).astype(float)[..., 3]/255; w = np.clip((np.arange(c.width)-(c.width-100))/40, 0, 1)[None]; pr = Q.med(c, (c.width-52, 100, c.width-12, 840)); rk = Q.med(c, (40, 100, c.width-120, 840)); wp = pr if F6.P[t]['kind'] == 'pillar' else wp; rw = Q.med(E.rock((1500, 4700, 9400, 11600)[n], E.DW).convert('RGBA')); print('rock', n, 'pier', pr, wp.round(), 'rock', rk, rw)
        a[..., 3] *= m*(1-w)+w; a[..., :3] = 255*(1-(1-np.clip(a[..., :3]/255, 0, .995))**(np.clip(wp/pr, .7, 1.7)*w[..., None]+np.clip(rw/rk, .7, 1.7)*(1-w[..., None]))); Q.save(Image.fromarray(a.astype('uint8'), 'RGBA'), p+f'edge-d{n}', c.width-120, 852, K)
def floors(t, K):
    p = f't{t}-'
    for k, w, e in (('deck', 1280, 185), ('curb', 1440, 208)):
        im = Q.load(p+k); R = C.runs(C.A(im).mean(1) > .6, 50); assert len(R) == 4, (k, R)
        for (y0, y1), s in zip(R, 'acde'): c = im.crop((116, y0, 116+w, y1)).resize((w, 111 if k == 'deck' else 112), L); Q.save(c, p+f'{k}-{s}', 0, 37, K)
        g = np.asarray(Image.open(f'{O}/{p}{k}-a.webp').convert('L')).astype(float).mean(1); d = np.diff(np.convolve(np.pad(g, 2, 'edge'), np.ones(5)/5, 'valid')); y = int(np.argmin(d[25:85]))+25; print(k, 'floor ends at row', y, '-> RO', y-37, 'rows', R, g[::8].round().tolist())
        Q.save(Q.ends(p+f'edge-{k}', p+f'{k}-a', e, K), p+f'edge-{k}', e, 37, K)
def rails(t, K):
    p = f't{t}-'; im = Q.load(p+'short'); a = C.A(im)
    for k in range(5):
        y = 46+k*184; r = np.flatnonzero(a[max(0, y-40):y+130].mean(1) > .05)+max(0, y-40); print('rail', k, 'planned', y-6, y+93, 'drawn', r[0], r[-1]); y1 = min(int(r[-1])+1, y+100); c = im.crop((196, y1-98, 1476, y1))
        Q.save(c, p+f'rail-r{k}', 0, 96, K); Q.save(c.crop((960, 0, 1280, 98)).resize((185, 98), L), p+f'edge-rail-r{k}', 185, 96, K)
def keep(t, K):   # tier 1's walkways, rope railing and stairs stay the accepted ones (points 2748, 2775), under the new name
    J = json.load(open(H+'/raw/kit/kit3.json')); N0 = {**json.load(open(H+'/raw/kit/kit.json')), **J}; M_ = {f'{k}-{s}{w}': f'{k}-{s}{w}' for k in ('deck', 'curb') for s in 'acde' for w in ('', 'w')} | {f'{e}rail-r{n}{w}': f'{e}rail-r{n}{w}' for e in ('', 'edge-') for n in range(5) for w in ('', 'w')} | {f'edge-{k}{w}': f'edge-{k}{w}' for k in ('deck', 'curb') for w in ('', 'w')} | {'stair-0': 'stair-1', 'stair-1': 'stair-3', 'stair-2': 'stair-5'}
    for a, b in M_.items():
        if b in N0 and os.path.exists(f'{O}/{b}.webp'): shutil.copy(f'{O}/{b}.webp', f'{O}/t{t}-{a}.webp'); K[f't{t}-{a}'] = N0[b]
def two(fn, t, K, **kw):   # tier 2's own cutters, on this tier's sheet
    C.T_ = f't{t}-'; g = Q.load; Q.load = lambda i: g(f't{t}-'+i[3:] if i[:3] == 't2-' else i)
    try: K.update(fn())
    finally: Q.load = g
stairs = lambda t, K: two(C.stairs, t, K); parts = lambda t, K: two(C.parts, t, K); yard = lambda t, K: two(C.yard, t, K)
def more(t, K): import cut3 as D; D.things(f't{t}-more', t, K)
def roofs(t, K):
    G = json.load(open(H+'/raw/kit/crowns.json')); K.update(Q.crowns([i for i in G if i.startswith(f't{t}-') and i[-1] not in 'wp']))
BELOW = {3: dict(deck=(94, 89, 106), stair=(122, 104, 108))}   # the stone of the floors and stairs below the ground, read off the concept picture: the accepted pieces of above, in that stone
def below(t, K):
    if os.path.exists(f'{H}/raw/pics/t{t}-deckb.png'):   # its own sheet: the cellar's floor without the carpet
        p = f't{t}-'; im = Q.load(p+'deckb'); R = C.runs(C.A(im).mean(1) > .6, 50); assert len(R) == 4, R
        for (y0, y1), s in zip(R, 'acde'): Q.save(C.lift(im.crop((116, y0, 1396, y1)).resize((1280, 111), L), LIFT[t][1]), p+f'deck-{s}-below', 0, 37, K)
        Q.save(Q.ends(p+'edge-deck', p+'deck-a-below', 185, K), p+'edge-deck-below', 185, 37, K); return
    J = json.load(open(H+'/raw/kit/kit3.json'))
    for n in [k for k in J if k.startswith((f't{t}-deck-', f't{t}-edge-deck', f't{t}-stair-')) and k[-1] != 'w' and not k.endswith('-below')]:
        im = Image.open(f'{O}/{n}.webp').convert('RGBA'); a = np.asarray(im).astype(float).copy(); c = a[..., :3]; m = (a[..., 3] > 200) & (c.mean(-1) > 70); g = np.array(BELOW[t]['stair' if 'stair' in n else 'deck'])/np.median(c[m], 0); print(n, np.median(c[m], 0), g.round(2))
        w = np.clip((c.mean(-1)-25)/60, 0, 1)[..., None]; a[..., :3] = c*(1-w+w*g); Q.save(Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA'), n+'-below', J[n][2], J[n][3], K); K[n+'-below'] = J[n]
def stonepx(a): mx, mn = a.max(-1), a.min(-1); return (mx > 85) & (mx-mn < .26*mx) & (a[..., 0] >= a[..., 2]-22)
def hue(names):   # what red, green and blue stand off from a stone's own lightness, from its shade to its light
    P = []
    for n in names: a = np.asarray(Image.open(f'{O}/{n}.webp').convert('RGBA').reduce(3 if 'wall' not in n else 1)).astype(float).reshape(-1, 4); a = a[a[:, 3] > 250][:, :3]; P.append(a[stonepx(a)])
    a = np.concatenate(P); l = a.mean(1); X = np.arange(95, 252, 13); T = [a[abs(l-x) < 9]-l[abs(l-x) < 9, None] for x in X]; ok = [n for n, q in enumerate(T) if len(q) > 200]; V = np.array([np.median(T[n], 0) for n in ok]); return X, np.stack([np.interp(X, X[ok], V[:, k]) for k in range(3)], -1), np.median(l)
def tone(t, K):   # the stone of the walls, outer walls, feet, floors and stairs in the very tone of the roofs' stone, light for light (the designer: "the colors of the walls does not match the roof walls"); run after them, a second run changes nothing
    J = json.load(open(H+'/raw/kit/kit3.json')); p = f't{t}-'; ok = lambda k: k[-1] != 'w' and not k.endswith('-below'); X, R, M = hue([k for k in J if ok(k) and k.startswith((p+'crown', p+'slope', p+'vale'))])
    for fam in ('wall-u', 'edge-u', 'edge-f', 'deck-', 'curb-', 'edge-deck', 'edge-curb', 'stair-'):
        N_ = [k for k in J if ok(k) and k.startswith(p+fam)]; _, Y, m = hue(N_); d = R-Y; g = np.clip(M/m, .97, 1) if fam[:4] in ('wall', 'edge') and fam[5] in 'uf' else 1; print(fam, len(N_), 'shift light', d[-2].round(), 'middle', d[7].round(), 'shade', d[2].round())
        for n in N_:
            a = np.asarray(Image.open(f'{O}/{n}.webp').convert('RGBA')).astype(float).copy(); c = a[..., :3]; l = c.mean(-1); mx, mn = c.max(-1), c.min(-1); w = np.clip((.30-(mx-mn)/np.maximum(mx, 1))/.08, 0, 1)*np.clip((l-45)/50, 0, 1)*(c[..., 0] >= c[..., 2]-30); a[..., :3] = c*(1-w+w*g)[..., None]+w[..., None]*np.stack([np.interp(l, X, d[:, k]) for k in range(3)], -1); Image.fromarray(a.clip(0, 255).astype('uint8'), 'RGBA').save(f'{O}/{n}.webp', quality=94, method=4)
def green(t, K, w_=''):   # the tier's own bush, clump and tuft (frame6.yards)
    im = Q.load(f't{t}-green{w_}'); J = json.load(open(H+'/raw/kit/kit3.json'))
    for n, x, y, z in F6.GREEN:
        w, h = [v*z for v in J[n][:2]]; c = im.crop((max(0, round(x-60)), max(0, round(y-60)), round(x+w+60), round(y+h+50))); b = c.getbbox(); c = c.crop(b); q = J[n][1]*1.02/c.height; c = c.resize((round(c.width*q), round(c.height*q)), L); Q.save(c, f't{t}-{n}{w_}', c.width/2, c.height, K)
        if n == 'clump': u = c.crop((0, 0, c.width//2, c.height)); a = np.asarray(u).astype(float).copy(); a[..., 3] *= np.clip((u.width-np.arange(u.width))/50, 0, 1)[None]; u = Image.fromarray(a.astype('uint8'), 'RGBA').resize((u.width*2//3, u.height*2//3), L); Q.save(u, f't{t}-tuft{w_}', u.width/2, u.height, K)
def winter(t, K):   # roofs come snowy with `roofs`; here the yard, on the plan frame6.winter made
    import cut3 as D, bulk as B; D.KIT.update(json.load(open(H+'/raw/kit/kit3.json'))); D.cold(f't{t}-yardw', [(n.replace('t2-', f't{t}-'), x, y) for n, x, y in B.YARD[2]], K); D.things(f't{t}-morew', t, K, 'w'); D.cold(f'deck{t}w', B.DECK[t], K, True); D.deckedge(f't{t}-', K); os.path.exists(f'{H}/raw/pics/t{t}-greenw.png') and green(t, K, 'w')
if __name__ == '__main__':
    t = int(sys.argv[1]); K = {}; f = H+'/raw/kit/kit3.json'
    for a in sys.argv[2:] or ('walls', 'edges', 'floors', 'rails', 'stairs', 'parts', 'yard', 'more', 'roofs'): globals()[a](t, K)
    J = json.load(open(f)); J.update(K); json.dump(J, open(f, 'w')); print(len(K), 'pieces')
