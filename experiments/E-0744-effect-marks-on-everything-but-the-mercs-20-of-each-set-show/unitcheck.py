"""The second, close-up look at the effects of enemies and envoys. Most effects on people are not painted, the game adds them: so the question is not "is it there" (that threw out 67 of 139 good ones) but "is this the right spot for it". python3 -B unitcheck.py enemy envoy"""
import sys, collections; from mark import *; PG = os.environ.get('UPICS', '/mnt/work/airaider/airaider-splash/pages/effect-marks') + '/i/'; PN = {'debuffed': 'weak under a spell', 'cry': 'giving a battle cry', 'hurt': 'struck by a blow', 'work': 'handing over a job', 'work-b': 'handing over a job', 'windup': 'about to attack', 'attack': 'attacking', 'rest': 'asleep or resting', 'leisure': 'at leisure', 'defeated': 'lying beaten', 'idle': 'standing', 'surprised': 'shocked'}
def tile(u, n, f, e, i):
    im = Image.open(f"{PG}{u['k']}-{n}.webp").convert('RGBA'); k = min(420 / im.width, 420 / im.height); im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); b = Image.new('RGB', (440, 440), '#8c8c8c'); ox, oy = (440 - im.width) // 2, (440 - im.height) // 2; b.paste(im, (ox, oy), im); d = ImageDraw.Draw(b); x, y, w, h = ox + e['at'][0] * k, oy + e['at'][1] * k, e['w'] * k / 2, e['h'] * k / 2; d.rectangle((x - w - 2, y - h - 2, x + w + 2, y + h + 2), outline='#ff00d4', width=3); d.rectangle((0, 0, 40, 26), fill='#000'); d.text((6, 4), str(i), fill='#fff', font=F); return b
def sheet(z):
    j, G = z; S = Image.new('RGB', (1335, 890), '#222'); [S.paste(tile(*g[:4], i + 1), (5 + i % 3 * 443, 5 + i // 3 * 443)) for i, g in enumerate(G)]; p = f'{H}/raw/a/u-{os.getpid()}-{j}.jpg'; S.save(p, quality=90)
    T = '\n'.join(f"{i + 1}: {PN.get(n, n)}; effect: {e['kind']} ({K[e['kind']]['hint']})" for i, (u, n, f, e) in enumerate(G))
    P = f'Numbered painted fantasy characters. The game will lay a moving effect over each; most of these effects are not in the painting yet. The pink box is where the effect would play. Judge only the spot: "yes" (it would look natural there: tears and sweat at the face, sleep and dizziness over the head, dust at the feet, a curse round the body, glow and flame on the thing that is painted glowing or burning), "near" (right thing, but the box is clearly beside it or far too big or small) or "no" (the wrong spot, or the effect makes no sense for this picture).\n{T}\nAnswer with only JSON: {{"1": "yes", ...}}'
    for _ in range(3):
        try: r = json.loads(re.search(r'\{.*\}', read_haiku([p], P, 'You check places in pictures strictly and honestly.'), re.S)[0]); os.remove(p); return [str(r.get(str(i + 1), '?')).lower()[:4] for i in range(len(G))]
        except Exception as x: err = x
    print('ERR', repr(err)[:150]); return ['?'] * len(G)
if __name__ == '__main__':
    for s in sys.argv[1:]:
        U = json.load(open(f'{H}/raw/{s}-units.json')); A = [(u, n, f, e) for u in U for n, f in u['f'].items() for e in f['fx'] if e['kind'] in K]; G = [A[i:i + 6] for i in range(0, len(A), 6)]
        with X(7) as ex: V = sum(ex.map(sheet, enumerate(G)), [])
        for a, v in zip(A, V): a[3]['seen'] = v
        print(s, len(A), dict(collections.Counter(V)), [(a[0]['name'], a[1], a[3]['kind'], v) for a, v in zip(A, V) if v in ('no', 'near')]); [f.update(fx=[e for e in f['fx'] if e.get('seen') != 'no']) for u in U for f in u['f'].values()]; json.dump(U, open(f'{H}/raw/{s}-units-ok.json', 'w'), ensure_ascii=False)
