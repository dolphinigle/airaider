"""From E-0658, for the whole cast: the one functional read of the drawn v6 sheets: one Haiku call for each row of the sheet (the first one also reads the height), answers kept in
FX/raw, turned into data by code (build), so a better rule never needs a new read.
  python3 -B read.py pilot|bulk                resumable; FX/STOP ends it; no call starts after END_AT
  python3 -B read.py build [names]             FX/raw -> FX/data/<sheet>.json, FX/points.json (all), FX/failed.json
  python3 -B read.py overlay names             FX/overlay/<sheet>.jpg"""
import glob, queue, random, threading; from fxlib import *; from cuts import load
F.END.update(vessel='emit', flat='tip'); F.SWINGERS.update(('flat', 'vessel'))
G = [NM[:5], NM[5:10], NM[10:]]; RAW, DATA, OVER = FX + '/raw', FX + '/data', FX + '/overlay'; [os.makedirs(d, exist_ok=True) for d in (RAW, DATA, OVER)]
ART = {'work': 'a', 'work-b': 'b'}; EXTRA = ['crown', 'shoulderF', 'shoulderB', 'footR', 'footL']; CORE = {'crown': .06, 'head': .24, 'neck': .42, 'chest': .5, 'belt': .68}   # E-0634 endtoend.py: where they are on a standing chibi
UP = {'idle', 'talk', 'walk', 'walk-b', 'windup'}; _T = {}; SLOTS = threading.Semaphore(int(os.environ.get('SLOTS', 6)))     # never more than 3 calls at once; two more threads make the next pictures ready
def person(u): p = PEOPLE[u.replace('--', '/', 1)]; return p, p['art']
def hint(u, g):
    r, a = person(u); h = f"{r['name']}. Gear: {r['kit']}. What each cell shows: " + ' '.join(f"{n}: {a[ART.get(n, n)]}" for n in g if a.get(ART.get(n, n)))
    if g is G[2]: h += f" walk, walk-b: carries {a['carry']}." if a.get('carry') else ''
    if g is G[1] and a.get('other'): h += ' The flat dark silhouette in the work cells is another person: it belongs in "others", never give points of it.'
    return h
HEIGHT = """You get 2 images of ONE character sprite from a 2D side-view fantasy game.

Task 1, the height (image 1). Image 1 shows the idle pose, enlarged, with a ruler on both sides that counts pixels from the top of the image: a tick every 10, a line and a number every 50. Give two ruler readings, each to 5 pixels:
- "skull_top": the top of the character's head: the skull with the hair lying on it counted; not ears, horns, a hood's point, a hat's or helmet's crest, a plume, spikes, hair sticking straight up, or anything held up. Under a hat, helmet or hood give the place where the top of the skull must be.
- "feet_bottom": the bottom of the feet (the soles), where the character stands.

Task 2, the points (image 2). """
import question as QU
struck = lambda u, g: []      # final.py and E-0744 units.py say which work pictures have something struck, from the table's columns
def moved(j, k, g, size, h, sway=True):
    """prompt 2 on the same picture -> (answer, meta), None after three bad answers"""
    q = QU.moves(k, g, size, h, sway); bad = wait = 0
    while bad < 3:
        if os.path.exists(FX + '/STOP'): raise Stop
        m = {}
        try:
            with SLOTS: d = js(call([(j, '')], q, m))
        except Limit as e: wait += 1; print('LIMIT', e, flush=True); time.sleep(max(0, min(600, 30 * wait, END_AT - time.time()))); continue
        except Stop: raise
        except Exception: d = None
        if isinstance(d, dict) and len({c.get('cell') for c in d.get('cells') or [] if isinstance(c, dict)} & set(g)) == len(g): return d, m
        bad += 1; time.sleep(2)
def ask(u, k, fr, tag=''):
    f = f'{RAW}/{u}-{k}{tag}.json'
    if os.path.exists(f): return
    g = G[k]; j = f'{FX}/tmp/{u}-{k}{tag}.jpg'; at = montage([(n, fr[n]['im']) for n in g], j); size = Image.open(j).size; h_ = hint(u, g); q = QU.main(k, g, size, h_, struck(u, g)); im = [(j, '')]
    if k == 0:
        jr = f'{FX}/tmp/{u}-ruler{tag}.jpg'; z = ruler(fr['idle']['im'], jr); im = [(jr, 'Image 1, for task 1: the idle frame on its ruler.'), (j, 'Image 2, for task 2: the cells ' + ', '.join(g) + '.')]
        a, b = q.split('Answer with only JSON: '); q = HEIGHT + rep(a, 'This image shows', 'Image 2 shows').replace('The whole image is', 'Image 2 is').replace('PIXELS OF THE WHOLE IMAGE', 'PIXELS OF THE WHOLE IMAGE 2') + 'Answer with only JSON, one object: ' + b.replace('{"cells"', '{"height": {"skull_top": 0, "feet_bottom": 0}, "cells"', 1)
    two = threading.Thread(target=lambda: E_.update(d=moved(j, k, g, size, h_))); E_ = {}; two.daemon = True; two.start()      # both prompts at the same time
    bad = wait = 0; best = None
    while bad < 3:
        if os.path.exists(FX + '/STOP'): raise Stop
        m = {}
        try:
            with SLOTS: t = call(im, q, m)
            d = js(t)
        except Limit as e:
            wait += 1; print('LIMIT', e, flush=True); time.sleep(max(0, min(600, 30 * wait, END_AT - time.time()))); continue
        except Stop: raise
        except Exception as e: d = None; t = 'EXC ' + repr(e)[:200]
        c = {x.get('cell'): x for x in (d or {}).get('cells') or [] if isinstance(x, dict)} if isinstance(d, dict) else {}; hit = tot = 0
        for n in g:       # the answer must speak of this picture: its points inside their own cells
            if n not in c: continue
            x0, y0, s = at[n]; w, h = fr[n]['im'].width * s, fr[n]['im'].height * s
            for v in (c[n].get('points') or {}).values():
                if isinstance(v, list) and len(v) == 2 and all(isinstance(z, (int, float)) for z in v): tot += 1; hit += x0 - 12 <= v[0] <= x0 + w + 12 and y0 - 12 <= v[1] <= y0 + h + 12
        ok = len([n for n in g if n in c]); r = {'answer': d, 'at': at, 'size': size, 'meta': m, 'tries': bad + 1, 'inside': [hit, tot], 'ruler': z if k == 0 else None}
        if c and (best is None or (ok, hit) > (best[0], best[1])): best = (ok, hit, r)
        if ok == len(g) and tot and hit >= .85 * tot: break
        bad += 1; print('again', u, k, 'cells', ok, 'inside', hit, tot, '' if d else t[:120].replace('\n', ' '), flush=True); time.sleep(2)
    if best:       # the second prompt: what moves
        r = best[2]; r['parts'] = 1; two.join(); e = E_.get('d')
        if e: r['answer'] = QU.merge(r['answer'], e[0]); r['parts'] = 2; r['meta'] = {**r['meta'], 'usd': (r['meta'].get('usd') or 0) + (e[1].get('usd') or 0)}
    if best and best[2]['parts'] == 2: json.dump(best[2], open(f + '.part', 'w')); os.replace(f + '.part', f)
    else: open(FX + '/noanswer.txt', 'a').write(f'{u} {k}\n')
    two.join()
    if not tag and not os.path.exists(FX + '/KEEP'): [os.remove(p) for p, _ in im if os.path.exists(p)]

# ---------- code: from the answer to data
def soles(a):
    """E-0634 endtoend.py feet(): the soles that touch the ground, left to right, from the outline"""
    y1 = int(np.where(a.any(1))[0].max()); b = max(8, round(.075 * a.shape[0])); l, k = N.label(a[max(0, y1 - b):y1 + 1].any(0)); return [[float(np.where(l == i)[0].mean()), y1 - 4.0] for i in range(1, k + 1) if (l == i).sum() > .06 * a.shape[0]]
def torso_x(a):
    """v5 cut.py scale_for(): the figure's anchor across, the median of its body between 55 and 85% of its height"""
    ys = np.where(a.any(1))[0]; g, h = ys.max(), ys.max() - ys.min(); x = np.where(a[int(max(0, g - .85 * h)):max(1, int(g - .55 * h))])[1]; return float(np.median(x)) if len(x) else a.shape[1] / 2
num = lambda v, n=2: isinstance(v, list) and len(v) == n and all(isinstance(z, (int, float)) and not isinstance(z, bool) for z in v)
def frame(n, c, fr, at, flags, tmp):
    c = old(c); hid = set(c['hid']); im = fr['im']; W, H = im.size; x0, y0, s = at; a = np.asarray(im.getchannel('A')) > 40; ys, xs = np.nonzero(a); bx = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]; big = max(bx[2] - bx[0], bx[3] - bx[1]); dist, ix = N.distance_transform_edt(~a, return_indices=True); how = {}
    def put(v, name, reach=.06):     # montage px -> frame px, moved onto the figure when a little off; None when far off
        if not num(v): return None
        x, y = (v[0] - x0) / s, (v[1] - y0) / s; X, Y = min(max(x, 0), W - 1), min(max(y, 0), H - 1); d = float(np.hypot(x - X, y - Y)) + float(dist[int(Y), int(X)]); how[name] = 'read'
        if d > .02 * big:
            if d > reach * big: flags.append(f'{n}: {name} off the figure'); how[name] = 'failed'; return None
            Y, X = (float(q) for q in ix[:, int(Y), int(X)]); how[name] = 'moved'
        return [X, Y]
    P = {}
    for k in F.BODY + EXTRA:
        v = (c.get('points') or {}).get(k)
        if v is None: continue
        if k == 'ground':
            if not num(v): continue
            x, y = (v[0] - x0) / s, (v[1] - y0) / s; how[k] = 'read' if abs(y - bx[3]) <= .04 * (bx[3] - bx[1]) else 'moved' if abs(y - bx[3]) <= .15 * (bx[3] - bx[1]) else 'fallback'; P[k] = [min(max(x, bx[0]), bx[2]), float(bx[3])]
        else:
            p = put(v, k)
            if p: P[k] = p
    fx = {'points': {k: [P[k][0] / W, P[k][1] / H] for k in F.BODY if k in P}, 'items': [], 'sources': []}; ih = []
    for it in [i for i in c.get('items') or [] if isinstance(i, dict)][:2]:
        q = {'slot': 'off' if fx['items'] and fx['items'][0]['slot'] == 'main' else 'main', 'shape': it.get('shape')} if it.get('slot') not in ('main', 'off') or any(i['slot'] == it['slot'] for i in fx['items']) else {'slot': it['slot'], 'shape': it.get('shape')}; mine = {'hand': it.get('hand') if it.get('hand') in ('L', 'R', 'both', 'body', 'none') else None, }
        for k in ('grip', 'base', 'tip', 'head', 'emit', 'face', 'rim', 'strike', 'swing'):
            v = it.get(k)
            if not num(v): continue
            if k == 'swing': p = [(v[0] - x0) / s, (v[1] - y0) / s]; mine[k] = 'read'
            else:
                nm = f'{q["shape"]} {k}'; p = put(v, nm); mine[k] = how.pop(nm, 'failed')
                if p is None and k == F.END.get(q['shape']): p = [(v[0] - x0) / s, (v[1] - y0) / s]; flags.pop()     # the end far off: fx-read's own check pulls it back along the handle, or fails the item
            if p: q[k] = [p[0] / W, p[1] / H]
        if isinstance(it.get('glow'), list): q['glow'] = [[(v[0] - x0) / s / W, (v[1] - y0) / s / H, v[2] / s / H] for v in it['glow'] if num(v, 3)]
        fx['items'].append(q)
        if q['shape'] in F.END: ih.append(mine)
    for z in [i for i in c.get('sources') or [] if isinstance(i, dict)]:
        try: fx['sources'].append({**z, 'x': (z['x'] - x0) / s / W, 'y': (z['y'] - y0) / s / H, 'w': z['w'] / s / W, 'h': z['h'] / s / H})
        except (KeyError, TypeError): pass
    p = f'{tmp}/{n}.webp'; im.save(p, lossless=True, method=0); f, fl = F.check(n, p, fx); flags += [x for x in fl if not re.search(r': (head|mouth|neck|chest|handF|handB|belt|ground) off', x)]; f['points'].pop('_fallback', None)
    for k in F.BODY + EXTRA:
        if k in P: f['points'][k] = P[k]
        elif k in f['points'] and k in ('head', 'chest'): f['points'].pop(k)
    for q, m in zip(f['items'], ih):
        e = F.END[q['shape']]
        if m.get(e) == 'failed': m[e] = 'moved' if any(x.startswith(f'{n}: {q["shape"]} {e} pulled') for x in fl) else 'failed'
        if q.get('baseFrom') == 'code': m['base'] = 'code'
        q['hand'] = m.pop('hand', None); q['from'] = m
    Q = f['points']
    top, h = bx[1], bx[3] - bx[1]
    # a head read under its own crown's place, a belt above the neck, on a standing figure: the wrong thing was read
    if n in UP:
        for k, u, lo in (('crown', 'neck', 0), ('head', 'belt', .05), ('neck', 'belt', .02)):
            if k in Q and u in Q and Q[k][1] > Q[u][1] - lo * h: flags.append(f'{n}: {k} not above {u}')
    for k, v in CORE.items():     # these five always have a value
        if k not in Q:
            b = Q.get('head') or Q.get('crown') or Q.get('neck') or Q.get('chest'); how[k] = 'fallback'; x, y = (b[0] if b else torso_x(a)), top + v * h
            if b and n not in UP: y = min(bx[3], next(Q[z][1] + (v - CORE[z]) * h for z in ('head', 'crown', 'neck', 'chest') if z in Q))
            Y, X = (float(q) for q in ix[:, int(min(max(y, 0), H - 1)), int(min(max(x, 0), W - 1))]); Q[k] = [X, Y]
    if 'ground' not in how: how['ground'] = 'fallback'
    guess = {k: Q.pop(k) for k in list(Q) if k in hid and how.get(k) == 'fallback'}; [how.pop(k) for k in guess]     # hidden in the drawing: never a point of effects; the guess is for the breathing only
    sl = soles(a); L, R = Q.get('footL'), Q.get('footR'); swap = L and R and L[0] > R[0]
    if swap: L, R = R, L
    still = [z for z in (put(v, 'still') for v in (c.get('still') or [])[:8]) if z]; how.pop('still', None)
    if n in ('walk', 'walk-b') and len(sl) >= 2:
        for k, v, z in (('footL', L, sl[0]), ('footR', R, sl[-1])): how[k] = 'read' if v and np.hypot(v[0] - z[0], v[1] - z[1]) < .03 * h else 'moved'; Q[k] = z
    elif L and R:
        if len(sl) >= 2 and not still:
            z = [min(sl, key=lambda q: abs(q[0] - v[0])) for v in (L, R)]
            if z[0] != z[1] and all(abs(q[0] - v[0]) < .1 * h and abs(q[1] - v[1]) < .1 * h for q, v in zip(z, (L, R))): how['footL'] = how['footR'] = 'moved' if max(np.hypot(q[0] - v[0], q[1] - v[1]) for q, v in zip(z, (L, R))) > .03 * h else 'read'; L, R = z
        Q['footL'], Q['footR'] = L, R
    lo = []
    for l in [i for i in c.get('loose') or [] if isinstance(i, dict)][:4]:
        A, B = put(l.get('root'), 'loose root'), put(l.get('end'), 'loose end'); w = [how.pop('loose root', None), how.pop('loose end', None)]
        if A and B: lo.append({'name': str(l.get('name'))[:40], 'root': A, 'end': B, 'from': 'moved' if 'moved' in w else 'read'})
    many = lambda v, name, reach=.06: [z for z in (put(p, name, reach) for p in (v if isinstance(v, list) else [])[:2]) if z]
    ct = c.get('contact') if isinstance(c.get('contact'), dict) else None; cp = put(ct.get('at'), 'contact', .1) if ct else None; w = how.pop('contact', None); f['contact'] = {'at': cp, 'flies': str(ct.get('flies') or 'nothing')[:40], 'from': w} if cp else None
    E = [e for e in c.get('eyes') or [] if isinstance(e, list) and len(e) in (2, 3)]; f['eyes'] = many([e[:2] for e in E if len(e) == 2], 'eyes', .03); f['shut'] = many([e[:2] for e in E if len(e) == 3], 'eyes', .03); f['leaves'] = [{'at': p, 'what': str(z.get('what'))[:30]} for z in (c.get('leaves') or [])[:4] if isinstance(z, dict) and (p := put(z.get('at'), 'leaves', .1))]; f['attack'] = c.get('attack'); X = Q.get('chest') or Q.get('head') or Q['ground']; [flags.append(f'{n}: {z["what"]} leaves from behind the body') for z in f['leaves'] if z['at'][0] < X[0] - .05 * W]; [how.pop(k, None) for k in ('eyes', 'leaves')]; f['behind'] = [z for z in c.get('behind') or [] if z in ('handL', 'handR', 'main', 'off')]; f['others'] = []; f['guess'] = guess
    f['effects'] = []     # "at" the middle of its place, "start" the spot it comes from
    for z in c.get('effects') or []:
        if not (isinstance(z, dict) and num(z.get('box'), 4)): continue
        l, t, r_, b_ = z['box']; l, r_, t, b_ = min(l, r_), max(l, r_), min(t, b_), max(t, b_); q = z['at'] if num(z.get('at')) else [(l + r_) / 2, (t + b_) / 2]
        f['effects'].append({'kind': str(z.get('kind'))[:30], 'at': [((l + r_) / 2 - x0) / s, ((t + b_) / 2 - y0) / s], 'w': max(4, r_ - l) / s, 'h': max(4, b_ - t) / s, 'start': [(q[0] - x0) / s, (q[1] - y0) / s], 'color': str(z.get('color') or '#ffffff')[:7], 'strength': z.get('strength') or 2})
    f['air'] = []; st = c.get('stream') if isinstance(c.get('stream'), dict) else {}; f['stream'] = {'what': str(st.get('what'))[:30], 'path': [[(p[0] - x0) / s, (p[1] - y0) / s] for p in st['path']]} if isinstance(st.get('path'), list) and len(st['path']) == 3 and all(map(num, st['path'])) else None
    for key, o in [(z, i) for z in ('others', 'air') for i in [i for i in c.get(z) or [] if isinstance(i, dict) and num(i.get('box'), 4)][:4]]:
        B = [(o['box'][i] - (x0, y0)[i % 2]) / s for i in range(4)]; B = [min(max(B[i], 0), (W, H)[i % 2]) for i in range(4)]
        if B[2] - B[0] > 6 and B[3] - B[1] > 6: f[key].append({'what': str(o.get('what'))[:30], 'box': B})
    f.update(at=fr['at'], cell=fr['cell'], loose=lo, still=still, how={k: v for k, v in how.items() if k in Q or v == 'failed'}, hidden=[k for k in F.BODY + EXTRA if k not in Q and how.get(k) != 'failed'], anchor=[torso_x(a), float(bx[3])]); return f
def arcs_of(fs, flags):
    """fx-read's derive() for the main thing and the off one apart: with two alike swords both trails started at the same one"""
    A = {}
    for sl in ('main', 'off'):
        for k, v in F.derive({n: {**f, 'points': {**f.get('guess', {}), **f['points']}, 'items': [i for i in f['items'] if i['ok'] and i['slot'] == sl]} for n, f in fs.items()}, flags).items(): A[k.split(':')[0] + ':' + sl] = v
    return A
def planted(f):
    """held things whose lower end stands on the ground (the designer, point 3776: that is just the ground point): the lowest of the end and of the silhouette straight on past the grip"""
    h = f['box'][3] - f['box'][1]
    for i in f['items']:
        e = i.get(F.END[i['shape']]); g = i.get('grip')
        if i['ok'] and e and i['shape'] in ('blade', 'point', 'haft', 'focus') and e[1] > f['box'][3] - .05 * h: i['rests'] = e
        elif i['ok'] and e and g and i['shape'] in ('haft', 'point', 'focus') and e[1] < g[1] - .15 * h and abs(e[0] - g[0]) < .35 * (g[1] - e[1]): i['rests'] = [g[0] + (g[0] - e[0]) * (f['box'][3] - g[1]) / (g[1] - e[1]), float(f['box'][3])]
def height(u, d, fr, f, cm, z):
    """v5's height read and its check (unit-redraw.md step 8); a read it throws away is kept when the crown read on the other picture says the same (tall hats), else that crown, else the outline"""
    a = np.asarray(fr['idle']['im'])[..., 3] > 40; ys = np.where(a.any(1))[0]; t, b = int(ys.min()), int(ys.max()); r = {'alpha_top_px': t, 'alpha_bottom_px': b, 'wide_top_px': CUT.wide_top(a, CUT.HEAD_WIDE * (b - t + 1)), 'height_cm': cm}
    r = CUT.evaluate_height_read(r, json.dumps({k: v / z for k, v in d['height'].items() if isinstance(v, (int, float))}) if isinstance((d or {}).get('height'), dict) else None, 'read'); r.pop('answer', None); H = b - t; cr = f['points']['crown'][1] if f and f['how'].get('crown') in ('read', 'moved') else None; sk, ft = r.get('skull_top_read_px'), r.get('feet_bottom_read_px'); r['crown_px'] = cr
    if r['source'] == 'alpha':
        if sk is not None and cr is not None and abs(sk - cr) <= .08 * H and sk < b - .5 * H: r.update(source='read', kept='the crown point agrees', skull_top_px=sk, feet_bottom_px=ft if abs(ft - b) <= CUT.READ_OFF_PX else float(b))
        elif cr is not None and cr < t + .35 * H: r.update(source='crown', skull_top_px=cr, feet_bottom_px=float(b))
        r['px_per_cm'] = round((r['feet_bottom_px'] - r['skull_top_px']) / cm, 4)
    return r
rnd = lambda o: round(float(o), 1) if isinstance(o, (float, np.floating)) else [rnd(x) for x in o] if isinstance(o, (list, tuple)) else {k: (v if k in ('w', 'h', 'x', 'y', 'px_per_cm', 'idle_px_per_cm', 'idle_to_standing', 'travel', 'usd') else rnd(v)) for k, v in o.items()} if isinstance(o, dict) else o
def build(u, tag='', fr=None):
    if fr is None: fr, size, notes = load(u)
    else: size, notes = None, []
    flags, fs, miss, cost = [], {}, [], 0; same, wrong = {}, []
    with tempfile.TemporaryDirectory(dir=FX + '/tmp') as tmp:
        for k, g in enumerate(G):
            p = f'{RAW}/{u}-{k}{tag}.json'
            if not os.path.exists(p): miss += g; continue
            r = json.load(open(p)); mv = f'{FX}/moves/{u}-{k}.json'
            if not tag and os.path.exists(mv): r['answer'] = QU.merge(r['answer'], json.load(open(mv))['answer'])      # E-0738 again.py
            cost += r['meta'].get('usd') or 0; C = {c.get('cell'): c for c in r['answer'].get('cells') or [] if isinstance(c, dict)}
            if k == 0: h, z = r['answer'], r.get('ruler') or 1
            else: same[('', 'work', 'windup')[k]] = r['answer'].get('sameHand')
            if k == 1 and isinstance(t := r['answer'].get('thing'), dict) and num(t.get('work')) and num(t.get('work-b')): same['thing'] = {'name': str(t.get('name'))[:30], **{n: [(t[n][i] - r['at'][n][i]) / r['at'][n][2] for i in (0, 1)] for n in ('work', 'work-b')}}
            if r['answer'].get('wrong'): wrong.append(str(r['answer']['wrong'])[:160])
            for n in g:
                if n not in C: miss.append(n); continue
                fs[n] = frame(n, C[n], fr[n], r['at'][n], flags, tmp)
    row, art = person(u); cm = row['heightCm']; H = height(u, h, fr, fs.get('idle'), cm, z) if os.path.exists(f'{RAW}/{u}-0{tag}.json') else None; arcs = {}
    arcs_of(fs, flags) if fs else None; flags = [x for x in flags if 'swing point' not in x and 'ends behind' not in x]
    for a, b in (('windup', 'attack'), ('work', 'work-b')):      # the arc in the second picture's pixels: the first one laid over it, anchor on anchor
        if a not in fs or b not in fs: continue
        dx, dy = fs[b]['anchor'][0] - fs[a]['anchor'][0], fs[b]['anchor'][1] - fs[a]['anchor'][1]; A = json.loads(json.dumps(fs[a], default=float))
        for i in A['items']:
            for k in ('grip', 'base', 'tip', 'head', 'emit', 'face', 'rim', 'strike'):
                if k in i: i[k] = [i[k][0] + dx, i[k][1] + dy]
        arcs.update(arcs_of({a: A, b: fs[b]}, flags))
    if H:       # an idle that sits or crouches is no height: then the standing pictures (talk, the two steps) say it, from their crown to the ground
        S = [f['points']['ground'][1] - f['points']['crown'][1] for n, f in fs.items() if n in ('talk', 'walk', 'walk-b') and f['how'].get('crown') in ('read', 'moved')]; H['idle_to_standing'] = round((H['feet_bottom_px'] - H['skull_top_px']) / float(np.median(S)), 3) if len(S) > 1 else None
        low = re.search(r'^(He|She)\W+(\w+ly\W+)?(sits|squats|crouches|kneels|perches|lounges|lies)\b', art['idle']); q = H['idle_to_standing']; H['idle_px_per_cm'] = H['px_per_cm']
        if q and (low or not .88 <= q <= 1.12): H.update(source='standing', px_per_cm=round(float(np.median(S)) / cm, 4)); flags.append('height: ' + ('the idle does not stand' if low else 'the idle is drawn at another size') + ', taken from talk and the walk')
    if notes: flags += notes
    for f in fs.values(): planted(f)
    fs = {k: new(f) for k, f in fs.items()}; flags = [re.sub(r'\b(belt|handF|handB|shoulderF|shoulderB)\b', lambda m: NEW[m[0]], x) for x in flags]
    D = rnd({'v': 1, 'sheet': u, 'size': size, 'height': H, 'px_per_cm': H and H['px_per_cm'], 'frames': fs, 'arcs': arcs, 'sameHand': same, 'wrong': wrong, 'missing': miss, 'flags': flags, 'usd': round(cost, 4)})
    if D['height']: D['height']['px_per_cm'] = D['px_per_cm'] = H['px_per_cm']
    if not tag: json.dump(D, open(f'{DATA}/{u}.json', 'w'), default=float, separators=(',', ':'))
    return D

COL = {'read': (255, 220, 40), 'moved': (90, 255, 120), 'fallback': (255, 70, 70)}
def overlay(u, out=None, only=None, z=2.0):
    fr, _, _ = load(u); D = json.load(open(f'{DATA}/{u}.json')); T = []
    for n in only or NM:
        im = fr[n]['im']; f = D['frames'].get(n); b = Image.new('RGBA', im.size, (110, 112, 118, 255)); b.alpha_composite(im); b = b.resize((int(im.width * z), int(im.height * z)), Image.LANCZOS).convert('RGB'); d = ImageDraw.Draw(b); xy = lambda p: (p[0] * z, p[1] * z); fo = font(12)
        def dot(p, c, t='', r=5): x, y = xy(p); d.ellipse([x - r, y - r, x + r, y + r], fill=c, outline=(0, 0, 0)); t and d.text((x + r + 1, y - 7), t, fill=(255, 255, 255), font=fo, stroke_width=2, stroke_fill=(0, 0, 0))
        if f:
            if n == 'idle' and D['height']:
                for k in ('skull_top_px', 'feet_bottom_px'): y = D['height'][k] * z; d.line([(0, y), (b.width, y)], fill=(255, 0, 200), width=2)
            for k, v in D['arcs'].items():
                if k.split(':')[0] != n: continue
                p0, p2 = v['from'], v['to']; m = v.get('via'); c = [2 * m[0] - (p0[0] + p2[0]) / 2, 2 * m[1] - (p0[1] + p2[1]) / 2] if m else [(p0[0] + p2[0]) / 2, min(p0[1], p2[1]) - 40]; d.line([xy([(1 - t) ** 2 * p0[i] + 2 * (1 - t) * t * c[i] + t * t * p2[i] for i in (0, 1)]) for t in np.linspace(0, 1, 30)], fill=(255, 130, 30), width=3)
            for i in f['items']:
                e = i.get(F.END[i['shape']]); c = (60, 220, 255) if i['ok'] else (255, 60, 60)
                if 'grip' in i and e: d.line([xy(i['grip']), xy(e)], fill=c, width=3); dot(i['grip'], c)
                if e: dot(e, c, i['shape'])
                for x, y, r in i.get('glow') or []: d.ellipse([(x - r) * z, (y - r) * z, (x + r) * z, (y + r) * z], outline=(255, 160, 60))
            for s in f['sources']: x, y = s['x'] * im.width, s['y'] * im.height; d.rectangle([(x - s['w'] * im.width / 2) * z, (y - s['h'] * im.height / 2) * z, (x + s['w'] * im.width / 2) * z, (y + s['h'] * im.height / 2) * z], outline=(255, 90, 255), width=2); d.text((x * z, y * z), s['type'], fill=(255, 150, 255), font=fo, stroke_width=2, stroke_fill=(0, 0, 0))
            for e in f['effects']: x, y = e['at']; d.rectangle([(x - e['w'] / 2) * z, (y - e['h'] / 2) * z, (x + e['w'] / 2) * z, (y + e['h'] / 2) * z], outline=(255, 90, 255), width=2); d.text(((x - e['w'] / 2) * z + 3, (y - e['h'] / 2) * z + 2), 'FX ' + e['kind'], fill=(255, 150, 255), font=fo, stroke_width=2, stroke_fill=(0, 0, 0))
            for l in f['loose']: d.line([xy(l['root']), xy(l['end'])], fill=(190, 120, 255), width=3); dot(l['end'], (190, 120, 255), l['name'], 4)
            for p in f['still']: dot(p, (160, 160, 160), '', 4)
            for e in f['shut']: dot(e, (90, 160, 255), 'shut', 4)
            for o in f['air']: d.rectangle([v * z for v in o['box']], outline=(90, 200, 255), width=2); d.text((o['box'][0] * z + 3, o['box'][1] * z + 2), 'AIR ' + o['what'], fill=(120, 210, 255), font=fo, stroke_width=2, stroke_fill=(0, 0, 0))
            if f['stream']: d.line([xy(p) for p in f['stream']['path']], fill=(80, 160, 255), width=4); d.text(xy(f['stream']['path'][1]), 'POURS ' + f['stream']['what'], fill=(150, 200, 255), font=fo, stroke_width=2, stroke_fill=(0, 0, 0))
            for e in f['eyes']: dot(e, (255, 255, 255), '', 3)
            for o in f['others']: d.rectangle([v * z for v in o['box']], outline=(255, 60, 60), width=2); d.text((o['box'][0] * z + 3, o['box'][1] * z + 2), o['what'], fill=(255, 90, 90), font=fo, stroke_width=2, stroke_fill=(0, 0, 0))
            if f['contact']: dot(f['contact']['at'], (255, 120, 0), 'WORK: ' + f['contact']['flies'], 8)
            for p in f['leaves']: dot(p['at'], (0, 255, 160), 'LEAVES: ' + p['what'], 8)
            for k, p in f['points'].items(): dot(p, COL.get(f['how'].get(k), COL['fallback']), k)
        T.append((n, b))
    W = 1900; rs, row, x = [], [], 0
    for t in T:
        if row and (x + t[1].width > W or t[0] in ('angry', 'walk')): rs.append(row); row, x = [], 0
        row.append(t); x += t[1].width + 8
    rs.append(row); S = Image.new('RGB', (max(sum(t[1].width + 8 for t in r) for r in rs), sum(max(t[1].height for t in r) + 24 for r in rs)), (30, 32, 38)); d = ImageDraw.Draw(S); y = 0
    for r in rs:
        x = 0; h = max(t[1].height for t in r) + 24
        for n, b in r: S.paste(b, (x, y + h - b.height)); d.text((x + 4, y + 3), n, fill=(255, 230, 120), font=font(14)); x += b.width + 8
        y += h
    out = out or f'{OVER}/{u}.jpg'; S.save(out, quality=86); return out

def order():
    """every table in turn, mercs and thralls mixed, so a stopped run is an even sample"""
    T = {}
    for i in sorted(PEOPLE): T.setdefault(i.split('/')[0], []).append(i.replace('/', '--'))
    for t in T: random.Random(t).shuffle(T[t])
    return [T[t][i] for i in range(max(map(len, T.values()))) for t in sorted(T) if i < len(T[t])]
PILOT = json.load(open(HERE + '/pilot.json')) if os.path.exists(HERE + '/pilot.json') else []
def bulk(U, w):
    q = queue.Queue(); done = [0, 0]; t0 = time.time(); todo = [u for u in U if not all(os.path.exists(f'{RAW}/{u}-{k}.json') for k in range(3))]; [q.put(u) for u in todo]; print(len(U), 'sheets,', len(todo), 'to read', time.strftime('%H:%M'), flush=True)
    def go():
        while time.time() < END_AT and not os.path.exists(FX + '/STOP'):
            try: u = q.get_nowait()
            except queue.Empty: return
            try:
                fr = load(u)[0]; [ask(u, k, fr) for k in range(3)]; done[0] += 1
            except Stop: return
            except Exception as e: done[1] += 1; print('ERR', u, repr(e)[:300], flush=True)
            if done[0] % 20 == 0: print(time.strftime('%H:%M'), done[0], 'of', len(todo), 'errors', done[1], f'{(time.time() - t0) / max(1, done[0]):.1f} s each', flush=True)
    X = [threading.Thread(target=go) for _ in range(w)]; [x.start() for x in X]; [x.join() for x in X]; print('END', time.strftime('%H:%M'), done, 'left', q.qsize(), flush=True)
if __name__ == '__main__':
    m = sys.argv[1]
    if m == 'pilot': bulk(PILOT, 8)
    if m == 'bulk': bulk(order(), int(os.environ.get('SLOTS', 6)) + 2)
    if m == 'overlay': [print(overlay(u)) for u in sys.argv[2:]]
    if m == 'build':
        U = sys.argv[2:] or [u for u in order() if any(os.path.exists(f'{RAW}/{u}-{k}.json') for k in range(3))]; ALL = {}
        from concurrent.futures import ProcessPoolExecutor
        with ProcessPoolExecutor(2) as X:
            for u, d in zip(U, X.map(build, U, chunksize=4)): ALL[u] = d
        if not sys.argv[2:]: json.dump(ALL, open(FX + '/points.json', 'w'), separators=(',', ':')); print(len(ALL), 'sheets merged')
