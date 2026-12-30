"""Blind looks: python3 -B judge2.py fx -> the effects of joined.py's both and fx, first read;  glow -> do the glow circles and the base sit on the blade, or on the handle (prompt 1 and the whole question)"""
import sys; A = sys.argv[1]; sys.argv = sys.argv[:1]
import os, json, collections, time, random
from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor as X
if A == 'fx':
    import joined as J; from fxlib import call, js; import parts as P; D = J.O + '/judge'; os.makedirs(D, exist_ok=True)
    ASK = """A game character in one pose. The game wants to play the moving effect "%s"%s inside the pink box. Is that effect right here: is it drawn there, or does what the character is doing plainly call for it in that place? Say no when a player would wonder why it is there, or when the box is in the wrong place.
Answer with only JSON: {"why": "a few words", "right": true or false}"""
    Z = []; S = {}
    for u in J.ids():
        S[u] = {}
        for w in ('both', 'fx'):
            r = json.load(open(f'{J.O}/{w}-1-{u}.json'))
            for c in r['answer']['cells']:
                for e in c.get('effects') or []:
                    if isinstance(e.get('box'), list) and len(e['box']) == 4 and c['cell'] in r['at']: Z.append((u, c['cell'], str(e['kind']), w, e['box'], r['at'][c['cell']])); S[u].setdefault((c['cell'], str(e['kind'])), set()).add(w)
    FR = {u: J.L.frames(u) for u in S}
    def one(z):
        u, c, k, w, b, (x0, y0, s) = z; p = f'{D}/{u}-{c}-{k.replace(" ", "_").replace(":", "")}-{w}'
        if os.path.exists(p + '.json'): return z, json.load(open(p + '.json'))
        im = FR[u][c]; t = 700 / max(im.size); B = Image.new('RGB', (round(im.width * t) + 60, round(im.height * t) + 60), '#9a9a9a'); i2 = im.resize((round(im.width * t), round(im.height * t)), Image.LANCZOS); B.paste(i2, (30, 30), i2); q = [(b[0] - x0) / s * t + 30, (b[1] - y0) / s * t + 30, (b[2] - x0) / s * t + 30, (b[3] - y0) / s * t + 30]; ImageDraw.Draw(B).rectangle((min(q[0], q[2]), min(q[1], q[3]), max(q[0], q[2]), max(q[1], q[3])), outline='#ff2fc0', width=4); B.save(p + '.jpg', quality=92); r = None
        for _ in range(3):
            try: r = js(call([(p + '.jpg', '')], ASK % (k, f' ({P.Q.KINDS[k]})' if P.Q.KINDS.get(k) else '')))
            except Exception: time.sleep(5)
            if r and 'right' in r: break
        json.dump(r, open(p + '.json', 'w')); return z, r
    random.Random(2).shuffle(Z)
    with X(14) as ex: R = list(ex.map(one, Z))
    C = collections.defaultdict(list); [C[w, 'in both ways' if len(S[u][c, k]) == 2 else 'only this way'].append(bool(r and r['right'])) for (u, c, k, w, *_), r in R]; [print(*q, len(v), 'marks', sum(v), 'right') for q, v in sorted(C.items())]
else:
    from measure import *; read.RAW = M; D = H + '/raw/glow'; os.makedirs(D, exist_ok=True); fo = None
    ASK = """A weapon or tool held in a game picture. The pink circles should lie on its %s only, the part that would shine if it were enchanted, and on nothing else. Where do they lie? "good": all on that part; "handle": one or more sits mostly on the handle, the hilt or the hand; "beside": one or more sits off the thing. The yellow dot should be where the handle ends and that part begins.
Answer with only JSON: {"circles": "good" or "handle" or "beside", "dot": "right" or "too low on the handle" or "too far along the blade" or "off", "why": "a few words"}"""
    Z = []
    for u in U:
        fr = load(u)[0]
        for w in ('one', 'new'):
            F_ = json.loads(json.dumps(read.build(u, f'-{w}1', fr), default=float))['frames']
            for c, f in F_.items():
                for i in f['items']:
                    if i.get('glow') and i.get('shape') in ('blade', 'haft', 'point') and i.get('grip'): Z.append((u, c, i['slot'], w, i, fr[c]['im']))
    def one(z):
        u, c, s, w, i, im = z; p = f'{D}/{u}-{c}-{s}-{w}'
        if os.path.exists(p + '.json'): return z, json.load(open(p + '.json'))
        P_ = [i['grip'], i.get(F.END[i['shape']]) or i['grip']] + [g[:2] for g in i['glow']]; m = 45; b = [max(0, min(q[0] for q in P_) - m), max(0, min(q[1] for q in P_) - m), min(im.width, max(q[0] for q in P_) + m), min(im.height, max(q[1] for q in P_) + m)]; t = min(5, 800 / max(b[2] - b[0], b[3] - b[1])); v = im.crop([round(x) for x in b]); v = v.resize((round(v.width * t), round(v.height * t)), Image.LANCZOS); B = Image.new('RGB', v.size, '#9a9a9a'); B.paste(v, (0, 0), v); d = ImageDraw.Draw(B)
        for x, y, r in i['glow']: x, y = (x - b[0]) * t, (y - b[1]) * t; d.ellipse((x - r * t, y - r * t, x + r * t, y + r * t), outline='#ff2fc0', width=4)
        if i.get('base'): x, y = (i['base'][0] - b[0]) * t, (i['base'][1] - b[1]) * t; d.ellipse((x - 7, y - 7, x + 7, y + 7), fill='#ffe000', outline='black', width=2)
        B.save(p + '.jpg', quality=92); r = None
        for _ in range(3):
            try: r = js(call([(p + '.jpg', '')], ASK % {'blade': 'blade', 'haft': 'head', 'point': 'spearhead or point'}[i['shape']]))
            except Exception: time.sleep(5)
            if r and 'circles' in r: break
        json.dump(r, open(p + '.json', 'w')); return z, r
    with X(8) as ex: R = [x for x in ex.map(one, Z) if x[1]]
    for w in ('one', 'new'):
        for s in ('blade', 'haft', 'point'):
            q = [(r['circles'], r['dot']) for z, r in R if z[3] == w and z[4]['shape'] == s]; q and print(w, s, len(q), dict(collections.Counter(a for a, _ in q)), dict(collections.Counter(b for _, b in q)), 'base from', dict(collections.Counter((z[4].get('from') or {}).get('base') for z, r in R if z[3] == w and z[4]['shape'] == s)))
    [print(z[0][:30], z[1], z[3], z[4]['shape'], r['circles'], '|', r['dot'], '|', r['why'][:100]) for z, r in R if r['circles'] != 'good'][:0]
