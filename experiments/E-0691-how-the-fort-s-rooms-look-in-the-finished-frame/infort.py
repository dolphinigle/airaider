#!/usr/bin/env python3
"""The drawn rooms in the finished fort, tiers 1 to 4: room pictures with the sky cut out, their own workers, front pieces and the decoration, for E-0674's page (page4.html, newFort()).
  python3 infort.py            -> ../E-0674-*/raw/page/n/*.webp, ../E-0674-*/newrooms.json   (then build4.py, pack4.py <out>)"""
import sys, os, json, glob, re, pathlib; import one_room as O, from_row as F, cast as C, demo_row as M; from PIL import Image
E = os.path.realpath(glob.glob(O.H + '/../E-0674-*')[0]); N = E + '/raw/page/n'
# column (0 to 4), floor: the room
def plan(txt):   # one line a floor, top first: "floor: room, room, .." for the columns 0 to 4, "-" where nothing is built
    d = {}
    for t, L in txt.items():
        d[t] = {}
        for l in L.strip().split('\n'):
            y, q = l.split(':'); y = int(y)
            for x, n in enumerate(q.split(',')):
                if n.strip() != '-': d[t][f'{x},{y}'] = f'{n.strip()} {t}' + (' below' if y < 0 else '')
    return d
FORTS = plan({1: """
2: -, Watchtower, Mage Tower, -, -
1: Library, Dormitory, Common Room, Tailor, Hunter's Lodge
0: Farm, Kitchen, Gate, Tavern, Pasture
-1: Port, Prison, Brewery, Smithy, Warehouse
-2: -, Mine, Captive Yard, Training Pit, -""", 2: """
3: -, -, Watchtower, -, -
2: -, Salon, Shrine, Tournament Grounds, -
1: Captive Yard, Atelier, Contracts Office, Infirmary, Inn
0: Work Yard, Market, Gate, Mess Hall, Farm
-1: Thrall Mess, Prison, Bathhouse, Laundry, Port
-2: -, Mine, Common Room, Reliquary, -""", 3: """
3: -, Mage Tower, -, -, -
2: Garden, Museum, War Room, Zoo, -
1: Scriptorium, Embassy, Armory, Broker's Hall, Pillory Hall
0: Pasture, Guild Hall, Gate, Market, Training Ground
-1: Port, Colosseum, Arsenal, Alchemy Lab, Tavern
-2: Mine, Prison, Torture Chamber, Discipline Yard, -""", 4: """
3: -, -, Tournament Grounds, -, -
2: Captive Yard, Salon, Embassy, Library, Pillory Hall
1: Workshop, Apothecary, Dormitory, War Room, Inn
0: Farm, Kitchen, Gate, Guild Hall, Tavern
-1: Port, Prison, Captive Yard, Colosseum, Garden
-2: Mine, Kitchen, Captive Market, Tournament Grounds, Reliquary"""})
SP, FR = {}, []
def sprite(k, f):
    n = f'{k}|{f}'
    if n not in SP:
        q, px = M.bust() if k == 'deco' else C.sprite(k, f); i = len(FR); q.convert('RGBA').save(f'{N}/s{i}.webp', quality=92); SP[n] = i; FR.append({'c': round(px, 4), 'f': [[q.width, q.height, q.width/2, q.height]], 'u': f'n/s{i}.webp'})
    return SP[n], q_w(n, k, f)
W_ = {}
def q_w(n, k, f):
    if n not in W_: q, px = M.bust() if k == 'deco' else C.sprite(k, f); W_[n] = q.width/px
    return W_[n]
def cutout(name, s, r):
    im = Image.open(f'{O.H}/raw/pics/solo-{s}.png').convert('RGB').resize((1774, 887), Image.LANCZOS)
    if r['below'] or name.split(' ')[0] in ('Mine', 'Port') or M.magenta(im).mean() <= .001: return im, im   # below ground a purple gem is no window
    D = pathlib.Path(O.H)/'raw/open'; (D/'pics/rooms').mkdir(parents=True, exist_ok=True); im.save(D/f'pics/rooms/{s}.png'); M.P.RAW = D; M.P.GLASSLESS = (s,); c, a, l = M.P.cut(s); print(s, f'open {a:.1%}, magenta left {l:.2%}'); return im, c
def room(name):
    b, t, u = re.match(r'(.+) (\d)( below)?$', name).groups(); u = bool(u) and b not in ('Port', 'Mine'); r = F.row(b, int(t), u); s = F.slug(b, t, u)
    if not os.path.exists(f'{O.H}/raw/pics/solo-{s}.png'): print('NOT DRAWN YET', s); return None
    P_, Q_ = f'{O.H}/raw/pics/solo-{s}.png', f'{N}/{s}.webp'; im = Image.open(P_).convert('RGB').resize((1774, 887), Image.LANCZOS)
    if not os.path.exists(Q_) or os.path.getmtime(Q_) < os.path.getmtime(P_): cutout(name, s, r)[1].resize((1536, 768), Image.LANCZOS).save(Q_, quality=88, method=4)
    o = {'u': f'n/{s}.webp', 'p': []}; own = F.own(b)[:4 if b == 'Prison' else 5]; L = [list(q) for q in r['people']]
    if r['pos'][-1] in 'LR' and not r['fk']: w = [.9*78*7.2/190*sprite(*q)[1]/14.4 for q in own[:2]]; x = min(w[0]+w[1]/2, 38); L[1][0] = x if L[0][0] < 50 else 100-x
    for q, (x, hh, y, l) in zip(own, L):
        i, w = sprite(*q); v = .9*hh*7.2/190*w/14.4; x = x if b == 'Prison' else v/2+.5 if x <= 11 else 99.5-v/2 if x >= 88 else x; o['p'].append([i, round(x, 1), round(hh*185/190, 1), y, int(l)])
    x, hh, y, l = r['deco']; o['d'] = [sprite('deco', '')[0], x, round(hh*185/190, 1), y, int(l)]
    if b == 'Prison': o['n'] = [4, 4, 4]
    if r['fk']: f = M.front('solo-'+s, im); f.resize((1536, 768), Image.LANCZOS).save(f'{N}/{s}-front.webp', quality=90, method=4); o['f'] = f'n/{s}-front.webp'
    return o
if __name__ == '__main__':
    os.makedirs(N, exist_ok=True)   # four at once would starve the PC; the slow part is the cutting, kept by picture date
    R = {t: {k: q for k, n in d.items() if (q := room(n))} for t, d in FORTS.items()}
    json.dump({'forts': R, 'sprites': FR}, open(E + '/newrooms.json', 'w'), separators=(',', ':')); print({t: len(d) for t, d in R.items()}, 'rooms,', len(FR), 'people', os.path.getsize(E + '/newrooms.json')//1024, 'KB')
