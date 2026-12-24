"""Haiku POINTS at the feet on a numbered grid, the way the sprites' effect scan does (tools/fx-read.py: lines every tenth, numbered 0-10, the picture near 1.15 MP); a close-up of the empty room checks every point, and a wrong one goes back to it with what it landed on.
  python3 point.py [room ...]   -> the same files as spots.py, whose rooms, pasting and sizes it uses"""
import sys, json, itertools, statistics as St, spots as S, feet; from PIL import Image, ImageDraw, ImageFont; from concurrent.futures import ThreadPoolExecutor
FT = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20)
ASK = """This is a {what} in a side-view game, seen from the front, empty, with a thin grid over it: lines every tenth of the picture's width and height, numbered 0-10 from the left edge and from the top edge. Give every point as [x, y] fractions of the picture (0 to 1; 5 on the grid is 0.5).

Point at the floor where each of these FIVE people puts their feet:
{who}
- The point is on open floor you can see{hidden}, with floor around it for both feet: never on a shelf, a cupboard, a tub, a stool, a basket or any other thing, not even its lowest edge. A rug is floor.
- Each one beside the thing they use for that.{front}
- As near the viewer as the floor allows, so nobody looks like a giant beside the things at the back: y close to 0.92 ({lo} to 0.93; the strip below is covered in the game).
- At least 0.17 between two people's x, all x from 0.08 to 0.92.
{redo}
Answer with only JSON: {{"people":[{{"who":"the role as listed","at":"what they stand beside","feet":[x, y]}}]}}"""
BATH = """
- The second picture is the same room with its round bath, which the game draws over the people. The bathers stand just behind the bath's far rim (y about 0.72 to 0.75, never near 0.92), seen from the waist up over it; everyone else stands clear of it, to its left or right."""
def free(good, W):   # the stretches of x still open, in the picture's fractions
    X = sorted(q['x'] for q in good.values()); e = [-9]+X+[109]; return ', '.join(f"{max(8, a+17)/100:.2f} to {min(92, b-17)/100:.2f}" for a, b in zip(e, e[1:]) if min(92, b-17) >= max(8, a+17))
def grid(im):
    im = im.convert('RGBA').resize((1400, 788), Image.LANCZOS); o = Image.new('RGBA', im.size); d = ImageDraw.Draw(o)
    for i in range(1, 10): d.line([i*140, 0, i*140, 788], fill=(255, 255, 255, 150), width=2); d.line([0, i*78.8, 1400, i*78.8], fill=(255, 255, 255, 150), width=2)
    for i in range(11):
        for X, Y in ((min(max(i*140, 14), 1386), 14), (min(max(i*140, 14), 1386), 774), (14, min(max(i*78.8, 14), 774)), (1386, min(max(i*78.8, 14), 774))): d.rectangle([X-14, Y-12, X+14, Y+12], fill=(0, 0, 0, 210)); d.text((X, Y), str(i), font=FT, fill='white', anchor='mm')
    im.alpha_composite(o); return im
def raw(ims, q):   # at its own size, no second resize
    r = S.Image.Image.resize; S.Image.Image.resize = lambda self, size, *a, **k: self if self.size == (1400, 788) else r(self, size, *a, **k)
    return S.ask(ims, q)
def under(k, p):   # two close-up readings, both must say floor
    a = [feet.f((k, p))[4] for _ in range(2)]; bad = [x for x in a if x.upper().startswith('THING') and 'floor' not in x.lower() and 'tile' not in x.lower() and 'rug' not in x.lower()]; return bad[0].split(':', 1)[-1].strip()[:60] if bad else None
def floor(k):   # a hard room: numbered dots on it, and which of them Haiku calls open floor in two of three readings
    im, fr = S.room(k); D = S.grid(k, fr, S.full(k)); m = S.dots(im, D)
    with ThreadPoolExecutor(3) as ex: V = list(ex.map(lambda _: S.tries(lambda: S.js(S.ask([m], S.FLOOR))['dots']), range(3)))
    return [q for n, q in D.items() if sum(str(v.get(str(n), '')).lower().startswith(('floor', 'open floor', 'rug')) for v in V) >= 2]
def one(k):
    im, front = S.room(k); F = S.full(k); whole = im.copy(); front and whole.alpha_composite(front); G = [grid(im)]+([whole] if front and k in S.FRONT else []) if k in S.FRONT else [grid(whole)]; W = S.roles(k); cast = S.ROOMS[k][3]; n = len(cast)
    who = '\n'.join(f'{i+1}. {r}: {d}.' for i, (r, d) in enumerate([(r, d) for r, d, *_ in cast]+[(r, 'one more person, wherever there is good room left') for r in W[n:]])); redo, first, good, miss, fl = '', None, {}, [], None
    if k in S.BEHIND:
        w = S.BEHIND[k]; x, y = S.behind(k); good[w] = dict(who=w, at='behind the foreground', x=x, y=y, size=100); al = S.np.asarray(front)[..., 3] > 128; X = S.np.where(al.any(0))[0]/16.72; redo = f'\n{w} is already placed at [{x/100}, {y/100}]: repeat that. Everyone else stands clear of what is in front there, x from {X.max()/100+.08:.2f} on.\n'
    for turn in range(5):
        def go(): P = [dict(q, who=q['who'].split(':')[0].strip()) for q in S.js(raw(G, ASK.format(what=S.ROOMS[k][2], who=who, redo=redo, front=BATH if k in S.FRONT else '', lo=.72 if k in S.FRONT else .87, hidden='' )))['people']]; P += [dict(who=w, at=g['at'], feet=[g['x']/100, g['y']/100]) for w, g in good.items() if w not in [q['who'] for q in P]]; P.sort(key=lambda q: W.index(q['who'])); assert [q['who'] for q in P] == W; return [dict(who=q['who'], at=q['at'], x=round(float(q['feet'][0])*100, 1), y=round(float(q['feet'][1])*100, 1), size=100) for q in P]
        P = S.tries(go, 3)
        P = [good.get(q['who'], q) for q in P]   # a point that passed stays
        with ThreadPoolExecutor(3) as ex: U = list(ex.map(lambda q: None if q['who'] in good else under(k, q), P))
        why = {}
        for q, u in zip(P, U):
            if k in S.BEHIND and q['who'] == S.BEHIND[k]: continue
            if u: why[q['who']] = f"[{q['x']/100}, {q['y']/100}] is on {u}"
            elif k in S.BEHIND and al[max(0, round((q['y']-F)*9.41)):round(q['y']*9.41), max(0, round((q['x']-6)*16.72)):round((q['x']+6)*16.72)].mean() > .03: why[q['who']] = f"[{q['x']/100}, {q['y']/100}] is hidden by the thing in front"
            elif q['y'] > 93.5 or q['y'] < (71 if k in S.FRONT else 86): why[q['who']] = f"[{q['x']/100}, {q['y']/100}] is too far {'down' if q['y'] > 93.5 else 'back'}"
        for a, b in itertools.combinations(P, 2):
            if abs(a['x']-b['x']) < (15 if b in P[:n] else 8) and a['who'] not in why and b['who'] not in why: why[b['who']] = f"[{b['x']/100}, {b['y']/100}] is too close to {a['who']}"
        good = {q['who']: q for q in P if q['who'] not in why}; first = first or dict(why); print(k, 'turn', turn+1, 'wrong:', why or 'none', flush=True)
        if not any(w in why for w in W[:n]): break
        if turn == 1 and any(' is on ' in v for v in why.values()): fl = floor(k); print(k, 'floor dots', [(round(x), y) for x, y in fl], flush=True)
        miss += [v for v in why.values() if ' is on ' in v]
        redo = '\nYour last answer, corrected: '+'; '.join([f"{w}: {t}, point somewhere else" for w, t in why.items()]+[f"{w} stays at [{q['x']/100}, {q['y']/100}]" for w, q in good.items()])+'. Free stretches of x for the others: '+(free({w: q for w, q in good.items() if w in W[:n]}, W) or 'only between the people')+('. None of these is floor: '+'; '.join(miss)+'. Move well away from them, to where you see bare floor or rug' if miss else '')+('. The open floor of this room is only at and between these points: '+', '.join(f'[{x/100:.2f}, {y/100:.2f}]' for x, y in fl) if fl else '')+'.\n'
    f = S.RAW/f'places/spots/{k}.json'; f.write_text(json.dumps(dict(full=F, chosen=P, first_wrong=first, left_wrong=why, turns=turn+1), indent=1)); return k, P, first, why, turn+1
def sizes(k):   # who should be smaller, asked with the sprites in view; only someone farther back, never all
    n = len(S.ROOMS[k][3]); f = S.RAW/f'places/spots/{k}.json'; j = json.loads(f.read_text()); P = j['chosen']; order = [P[i]['who'] for i in sorted(range(n), key=lambda i: P[i]['x'])]; im = S.stage(k)
    def sz(_): a = {p['who']: min(100, float(p['size'])) for p in S.js(S.ask([im], S.SIZE.format(what=S.ROOMS[k][2], n=n, who=', '.join(order))))['people']}; return [a[w] for w in S.roles(k)[:n]]
    with ThreadPoolExecutor(3) as ex: Z = list(ex.map(lambda _: S.tries(lambda: sz(_)), range(3)))
    m = [St.median(z[i] for z in Z) for i in range(n)]; near = max(q['y'] for q in P[:n])
    for i in range(n): P[i]['size'] = round(m[i]/max(m)*100) if P[i]['y'] < near-3 and P[i]['who'] != S.BEHIND.get(k) else 100   # half hidden behind a foreground he looks small to Haiku: he keeps full size
    j.update(chosen=P, sizes=Z); f.write_text(json.dumps(j, indent=1)); S.stage(k).convert('RGB').save(S.RAW/f'shown/spots/{k}.jpg', quality=90); print(k, 'sizes', [(q['who'], q['x'], q['y'], q['size']) for q in P[:n]], 'read', Z, flush=True)
if __name__ == '__main__':
    for k in sys.argv[1:] or S.ROOMS: one(k); sizes(k)
