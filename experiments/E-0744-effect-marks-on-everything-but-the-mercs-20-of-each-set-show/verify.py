"""Every mark cut out close up and asked about again: python3 -B verify.py quest fort ..  -> raw/v-<set>.json, prints the share that is right"""
import sys; from mark import *
def tile(o, side, e, n):
    im = scene(o, side); w, h = im.size; r = max(e['w'] * w, e['h'] * h, .13 * max(w, h)) * .85; cx, cy = e['x'] * w, e['y'] * h; b = Image.new('RGB', (round(2 * r),) * 2, '#8c8c8c'); b.paste(im, (round(r - cx), round(r - cy)), im); k = 330 / b.width; b = b.resize((330, 330), Image.LANCZOS); d = ImageDraw.Draw(b); q = (e['w'] * w * k / 2, e['h'] * h * k / 2); d.rectangle((165 - q[0] - 2, 165 - q[1] - 2, 165 + q[0] + 2, 165 + q[1] + 2), outline='#ff00d4', width=3); d.rectangle((0, 0, 40, 26), fill='#000'); d.text((6, 4), str(n), fill='#fff', font=F); return b
def sheet(z):
    n, G = z; S = Image.new('RGB', (1340, 1010), '#222'); [S.paste(tile(o, side, e, i + 1), (5 + i % 4 * 334, 5 + i // 4 * 334)) for i, (o, side, e) in enumerate(G)]; p = f'{H}/raw/a/v-{os.getpid()}-{n}.jpg'; S.save(p, quality=90)
    T = '\n'.join(f"{i + 1}: " + (f"{e.get('what')}: hangs and could swing" if e['kind'] == 'sway' else f"{e['kind']} ({K[e['kind']]['hint']})" + (f", here: {e['on']}" if e.get('on') else '')) for i, (_, _, e) in enumerate(G))
    P = f'Numbered close-ups from painted game pictures. In each, a pink box marks a place that is claimed to be the source of a moving effect. For each number say whether the box really lies on such a thing: "yes" (it does), "near" (the thing is there, but the box is clearly beside it or far too big or small) or "no" (nothing like it is in the box).\n{T}\nAnswer with only JSON: {{"1": "yes", ...}}'
    for _ in range(3):
        try: r = json.loads(re.search(r'\{.*\}', read_haiku([p], P, 'You check places in pictures strictly and honestly.'), re.S)[0]); os.remove(p); return [str(r.get(str(i + 1), '?')).lower()[:4] for i in range(len(G))]
        except Exception as x: err = x
    print('ERR', repr(err)[:150]); return ['?'] * len(G)
if __name__ == '__main__':
    A = []
    for s in sys.argv[1:]:
        for o in json.load(open(f'{H}/raw/{s}.json')):
            m = o['marks']; A += [(s, o, 'pic', e) for e in m['effects'] + m.get('motion', [])] if s != 'curio' else [(s, o, k, e) for side, k in (('before', 'pic'), ('after', 'pic2')) for e in m[side]['effects']]
    G = [[a[1:] for a in A[i:i + 12]] for i in range(0, len(A), 12)]
    with X(8) as ex: R = sum(ex.map(sheet, enumerate(G)), [])
    import collections; N = collections.defaultdict(collections.Counter); O = []
    for (s, o, k, e), v in zip(A, R): N[s + (' sway' if e['kind'] == 'sway' else '')][v] += 1; O.append([s, o['id'], k, e['kind'], e.get('on') or e.get('what'), v])
    json.dump(O, open(f"{H}/raw/v-{'-'.join(sys.argv[1:])}.json", 'w')); [print(a, dict(b)) for a, b in N.items()]; print([x[1:] for x in O if x[5] in ('no', 'near')])
