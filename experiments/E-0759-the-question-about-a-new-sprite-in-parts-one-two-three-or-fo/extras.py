"""Are the extra marks right? Each effect and hit spot of the first reads, alone on its picture, asked blind: python3 -B extras.py -> raw/extras.json. Who marked it stays out of the question"""
from truth import ans; from measure import *; from PIL import ImageDraw; import random; J = H + '/raw/judge'; os.makedirs(J, exist_ok=True)
ASKE = """A game character in one pose. The game wants to play the moving effect "%s"%s inside the pink box. Is that effect right here: is it drawn there, or does what the character is doing plainly call for it in that place? Say no when a player would wonder why it is there, or when the box is in the wrong place.
Answer with only JSON: {"why": "a few words", "right": true or false}"""
ASKC = """A game character in one pose. The game wants to show, at the pink ring, that something is being struck or worked on there with a tool or a hand, and "%s" flies up from it. Is something really struck, cut, rubbed, kneaded or worked on at that spot in this picture? Say no when a hand merely holds or touches a thing, or a tool is only carried or raised.
Answer with only JSON: {"why": "a few words", "right": true or false}"""
def jobs():
    L = {}
    for u in whole():
        for k, g in enumerate(read.G):
            for a in ('all', 'life', 'bodyhands', 'hands', 'fx'):
                r = json.load(open(f'{H}/raw/ans/{u}-{k}-{a}-1.json')); C = {c['cell']: c for c in r['answer']['cells']}
                for c in g:
                    x0, y0, s = r['at'][c]; f = lambda p: [(p[0] - x0) / s, (p[1] - y0) / s]
                    if a in ('all', 'life', 'fx'):
                        for e in C[c].get('effects') or []:
                            if isinstance(e.get('box'), list) and len(e['box']) == 4 and e.get('when') != 'blow': L.setdefault((u, k, c, 'fx', str(e['kind'])), {})[a] = f(e['box'][:2]) + f(e['box'][2:])
                            if e.get('when') == 'blow' and isinstance(e.get('at'), list): L.setdefault((u, k, c, 'hit', ''), {})[a] = f(e['at']) + [str(e['kind'])]
                    q = C[c].get('contact')
                    if a not in ('life', 'fx') and isinstance(q, dict) and isinstance(q.get('at'), list): L.setdefault((u, k, c, 'hit', ''), {})[a] = f(q['at']) + [str(q.get('flies'))]
    return L
def one(z):
    (u, k, c, t, kind), a, b = z; p = f'{J}/{u}-{c}-{t}-{kind.replace(" ", "_").replace(":", "")}-{a}'
    if os.path.exists(p + '.json'): return z, json.load(open(p + '.json'))
    im = load(u)[0][c]['im']; s = 700 / max(im.size); m = 30; B = Image.new('RGB', (round(im.width * s) + 2 * m, round(im.height * s) + 2 * m), '#9a9a9a'); i2 = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS); B.paste(i2, (m, m), i2); d = ImageDraw.Draw(B)
    if t == 'fx': l, tt, r, bb = (v * s + m for v in b); d.rectangle((min(l, r), min(tt, bb), max(l, r), max(tt, bb)), outline='#ff2fc0', width=4); q = ASKE % (kind, f' ({P.Q.KINDS[kind]})' if P.Q.KINDS.get(kind) else '')
    else: x, y = b[0] * s + m, b[1] * s + m; d.ellipse((x - 20, y - 20, x + 20, y + 20), outline='#ff2fc0', width=4); q = ASKC % b[2]
    B.save(p + '.jpg', quality=92); r = None
    for _ in range(3):
        try: r = js(call([(p + '.jpg', '')], q))
        except Exception: time.sleep(5)
        if r and 'right' in r: break
    json.dump(r, open(p + '.json', 'w')); return z, r
if __name__ == '__main__':
    L = jobs(); Z = [(k, a, b) for k, v in L.items() for a, b in v.items()]; random.Random(1).shuffle(Z); t0 = time.time()
    with X(12) as ex: O = list(ex.map(one, Z))
    S = collections.defaultdict(list); X2 = []
    for ((u, k, c, t, kind), a, b), r in O:
        if not r: print('no answer', u, c, kind); continue
        o = 'also in the whole question' if 'all' in L[u, k, c, t, kind] else 'only in the parts'; o = o if a != 'all' else ('the whole question, the parts too' if set(L[u, k, c, t, kind]) - {'all'} else 'only the whole question'); S[t, a, o].append(bool(r['right'])); X2.append((u, c, t, kind, a, o, bool(r['right']), r.get('why')))
    for q, v in sorted(S.items()): print(*q, '|', len(v), 'marks,', sum(v), 'right,', f'{np.mean(v):.0%}')
    json.dump(X2, open(H + '/raw/extras.json', 'w')); print(round(time.time() - t0), 's')
