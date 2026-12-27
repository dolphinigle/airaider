"""Any room of the 404 straight from its row (layouts.txt, layouts-below.txt), for one_room.py: where the people stand and what stays free come from the main thing's place and size and from the sprites' real widths.
  python3 from_row.py "Shrine 3" "Garden 4 below" ...  -> prompts/solo-<room>-t<n>[-below].txt, raw/plan/<same>.png"""
import sys, re, rows as W, one_room as O, cast as C; from PIL import ImageDraw, Image
WIDE = {'s': 26, 'm': 34, 'h': 48, 'w': 66, '': 34}; O.SIZE['back'] = (78, 86)
def slug(b, t, below=False): return f"{re.sub('[^a-z]+', '-', b.lower())}-t{t}{'-below' if below else ''}"
def people(b): return [C.unit(u) for u in O.PLAIN][:C.HOUSED.get(b, 5)]   # the baseline five of the picture fed; the places are dealt for them
def own(b): return C.five(b, C.cast())   # the room's own workers, for the demo
BUST = 20   # the decoration's width, % of the room: as tall as a person (pt 2968)
def width(u, h): q, px = C.sprite(*u); return q.width*.9*h*7.2/(185*px)/14.4   # % of the room
def places(b, p, z, front, men, far=False, mid=False):   # [(x %, depth, facing)] for the five, and the decoration's x; greedy: each new one as far as it can from those already standing
    U = people(b)
    if front.startswith('bars'): return [(28, 'back', 'r'), (72, 'back', 'l'), (43, 'back', 'r'), (57, 'back', 'l')][:len(U)], 11, (0, 0)
    if front: return [(x, 'back', 'r' if x < 50 else 'l') for x in ([int(m.strip('b'))/2 for m in men]+[50, 17, 83])], 11, (0, 0)
    if far and p[0] == 'B': p, z = ('M', 's') if mid else ('A', z)   # the far wall is no hindrance; what stands in the middle is
    side = z == 'w' and p in ('L', 'BL', 'R', 'BR')   # a side thing that fills nearly the whole room: the usual two stand at the free side, the others in front of it
    w = WIDE[z]; c = (0, 0) if side else {'M': (50-w/2, 50+w/2), 'B': (50-w/2, 50+w/2), 'L': (0, w), 'BL': (0, w), 'R': (100-w, 100), 'BR': (100-w, 100)}.get(p, (0, 0)); free = [(1, 50) if p[-1] == 'R' else (50, 99)] if side else [(18, 82)] if p == 'S' else [(1, 99)] if p == 'A' else [q for q in ((1, c[0]), (c[1], 99)) if q[1]-q[0] > 8]
    D = ['near', 'near', 'far', 'far', 'mid']; P = []
    for i, u in enumerate(U):
        if i == 2 and (side or p[0] == 'B'): free = [(1, 99)]
        if i == 2 and p == 'M' and w > 26: free = [(1, 50-w/4), (50+w/4, 99)]   # the seldom third to fifth may stand before its edges
        v = width(u, O.SIZE[D[i]][0]); G = [x for a, e in (free if len(free) < 2 else [free[i % 2]]) for x in ([(a+e)/2] if e-a <= v else [a+v/2+k*(e-a-v)/16 for k in range(17)])]
        if i == 0: x = min(G, key=lambda x: abs(x-(free[0][0]+(free[0][1]-free[0][0])*(.5 if len(free) == 2 else .27))))
        else: x = max(G, key=lambda x: min(1.05, min(abs(x-y)/((v+vv)/2) for y, vv in P))*100-abs(x-(100-P[0][0] if len(P) == 1 else 50))*.02)
        P.append((x, v))
    face = lambda x: 'l' if p in ('L', 'BL') else 'r' if p in ('R', 'BR') else 'r' if x < 50 else 'l'
    gap = lambda x, Q: min(1, min(abs(x-y)/((v+BUST)/2) for y, v in Q)); over = lambda x: max(0, min(x+BUST/2, c[1])-max(x-BUST/2, c[0]))/BUST; d = max([x for x in range(10, 91) if over(x) <= .6 or not (p == 'M' or w <= 34)], key=lambda x: 3*gap(x, P[:2])+gap(x, P)-over(x))   # clear of the usual two first, then of the rest and of the big thing
    return [(round(x), D[i], face(x)) for i, (x, v) in enumerate(P)], d, (round(c[0]), round(c[1]))
def row(b, t, below=False):
    r = W.rows(below)[b, t]; (big, p), z = r['big'][0], r['size']; L, d, c = places(b, p, z, r['fk'], r['men'], r['open'] == 'far', any(q == 'M' for _, q in r['big'][1:])); far = r['open'] == 'far'
    r.update(space=r['space'], big=' ; '.join(x for x, _ in r['big']), say='. '.join(x for x, _ in r['big'])+'.', n=len(r['big']), things=', '.join(r['things']) or 'none', clear=f'{c[0]}-{c[1]}', people=[[x, *O.SIZE[q], int(f == 'l')] for x, q, f in L], deco=[d, 78, 96 if r['fk'] else 90, 0], pos=p, z=z, where=[q for _, q in r['big']])
    r['wide'] = z == 'w' and p in ('L', 'BL', 'R', 'BR'); r['oval'] = (66, 72) if r['wide'] and p[-1] == 'R' else (34, 72) if r['wide'] else None; r['oval'] or r.pop('oval')
    r['mark'] = 'none' if far or p in 'AS' or r['open'] == 'sea' or r['fk'] else ''; r['round'] = 'back' if p[0] == 'B' else ''; return r
def far_mid(r): return r['open'] == 'far' and r['pos'][0] == 'B' and 'M' in r['where']
def floor(r):   # which part of the floor stays empty, and where things may stand
    p = r['pos']; e = 'stays completely empty: nothing stands on it. '
    if r['fk'].startswith('bars'): return f"In front is a narrow strip of empty floor. Then comes a wall across the whole picture with the cell's bars set in it, as in the attached picture: {r['front']}. The bars are slim, nine or ten across, and run up out of the top of the picture. Behind them is the cell, where the four stand; its floor {e}Its beds and things stand along its back and sides. "
    if r['fk']: return f"Near the front stands {r['front']}, as wide and as tall as the plain block in the attached picture; it hides the legs of the people behind it. The floor behind it, and the strip of floor before it, {e}Other things stand further back. "
    if r['wide']: return f"The front of the floor, right across, {e}The big thing stands right behind it, very close to us. The plain pale block in the attached picture shows its bulk, not its shape: it fills that whole space, about three quarters of the picture's width, is cut off by the {'right' if p[-1] == 'R' else 'left'} edge and goes on up out of the top, so big that we see only part of it. Only a narrow strip of the room is left to see beside it. "
    if far_mid(r): return f'The floor where those six stand, on the left and on the right, {e}What stands in the middle keeps to the middle third. The far end of the room stays in full view. '
    if p == 'A' or p[0] == 'B': return f"The front of the floor, right across, {e}Everything stands further back, behind those six, with the big thing rising above their heads{', on the '+('left' if p[-1] == 'L' else 'right') if len(p) > 1 else ''}. {'The empty round marks its spot; it may be wider, and as tall as it likes. ' if p[0] == 'B' and not r['mark'] else ''}"
    if p == 'S': return f'The middle of the floor, where those six stand, {e}The big things stand at the left and right edges and run back from there. '
    a, b = map(int, r['clear'].split('-')); side = f'the whole right part of the room, {100-b}% of its width,' if a == 0 else f'the whole left part of the room, {a}% of its width,' if b == 100 else 'on the left and on the right'; part = 'left side' if a == 0 else 'right side' if b == 100 else 'middle'
    how = 'the big thing stands there with floor behind it' if r['mark'] else 'the big thing stands at the back, where the empty round is drawn' if r['round'] else 'the big thing stands out on the floor where the empty round is drawn, with floor behind it'
    return f"The floor where those six stand, {side.rstrip(',')}, {e}No stool, table, barrel or crate there. The {part} of the room is for things: {how}, and other things stand close around it. {'' if r['mark'] else 'The round only marks the spot: the big thing may be wider than it, and as tall as it likes, up and out of the top of the picture. '}"
O_floor = O.floor; O.floor = lambda r: floor(r) if 'pos' in r else O_floor(r)
def fore(im, r):   # the front piece in the picture fed, over the people: plain bars in their wall, or a plain waist-high block
    if not r['fk']: return
    d = ImageDraw.Draw(im); w, h = im.size; ink = (45, 45, 45); y = lambda v: round(O.RY+v*7.2*O.Z)
    if r['fk'].startswith('bars'):
        a, b = [int(v)*w//200 for v in r['fk'].split()[1:]]; f = y(87); d.rectangle([-9, f, w+9, h+9], fill=(205, 205, 205), outline=ink, width=4); [d.rectangle([q, -9, e, f], fill=(165, 165, 165), outline=ink, width=4) for q, e in ((-9, a), (b, w+9))]; [d.rectangle([a+(b-a)*k//10-5, -9, a+(b-a)*k//10+5, f], fill=(120, 120, 120), outline=ink, width=2) for k in range(1, 10)]; d.rectangle([a, f-14, b, f], fill=(120, 120, 120), outline=ink, width=2)
    else: z = {'s': 26, 'm': 36, 'h': 50, 'w': 84}[r['fz']]; d.rounded_rectangle([w*(50-z/2)/100, y(56), w*(50+z/2)/100, y(91)], 14, fill=(205, 205, 205), outline=ink, width=5)
if __name__ == '__main__':
    for a in sys.argv[1:]:
        b, t, *u = re.match(r'(.+) (\d)( below)?$', a).groups(); u = bool(u[0]); r = row(b, int(t), u); s = slug(b, t, u); open(f'{O.H}/prompts/solo-{s}.txt', 'w').write(O.text(r, int(t))); o = f'{O.H}/raw/plan/solo-{s}.png'; O.mark(b, r, int(t), o)
        im = Image.open(o); fore(im, r)
        if r['fk'].startswith('bars'): O.deco(im, r)
        im.save(o); print(s, r['pos'], r['z'], r['open'], 'people', [q[0] for q in r['people']], 'bust', r['deco'][0], len(O.text(r, int(t)).split()), 'words')
