"""E-0676: Christian crosses in rooms and curios (they are out). Haiku looks at a whole picture and, when it names one, at that spot enlarged. cross.py N [SEED] : N by chance of the pictures whose text speaks of graves, towers, temples, towns; cross.py all SECONDS : all of those, goes on; raw/play/check/cross.json; WORDS=. before it: every picture, whatever its text"""
import json, os, random, re, sys, time, tempfile, set1 as S, final as F
from concurrent.futures import ThreadPoolExecutor as T
from PIL import Image
from look import ask
from pic import PIC
O = 'raw/play/check/cross.json'; W = os.environ.get('WORDS') or r'grave|tomb|crypt|coffin|cemeter|church|chapel|cathedral|temple|monaster|abbey|nun|monk|priest|altar|shrine|holy|saint|angel|crusad|knight|tower|spire|steeple|castle|village|town|city|bell|cross|banner|ruin|gothic|vampire|undead|necro|catacomb'
def rows():
    R = {}
    for q in S.PK:
        d = F.load(f'final/{S.LOC[q]}.yaml'); C = {c['name']: c for c in d['rooms'] + d['curios']}
        for i, n in {**S.first(q), **S.rest(q)}.items(): R[i] = d['location'] + ' ' + ' '.join(m + ' ' + C[m]['concept'] for m in n.split(' + ') if m in C)
    return {i: t for i, t in R.items() if os.path.exists(PIC(f'raw/pics/{i}.png'))}
Q = 'Look for CHRISTIAN crosses in this picture: a plain upright cross with two side arms (also in a ring) on a grave, a spire, a wall, a flag, a shield, a robe or a book. Not meant: sword hilts, window bars, beams and fences, tools, X shapes, stars, compass roses, anchors. For each give its place as fractions of width and height. Last line: NONE, or CROSS x,y (the clearest one).'
def one(i):
    im = Image.open(PIC(f'raw/pics/{i}.png')).convert('RGBA'); b = Image.new('RGBA', im.size, (214, 220, 218, 255)); b.alpha_composite(im); b = b.convert('RGB'); w, h = b.size
    with tempfile.TemporaryDirectory() as d:
        b.save(d + '/a.jpg', quality=90); a = ask(Q, d + '/a.jpg').strip().split('\n')[-1]; m = re.search(r'CROSS\D*([01]?\.\d+)\D+([01]?\.\d+)', a)
        if 'CROSS' not in a: return 'none'
        if not m: return 'unsure ' + a[:80]
        x, y = float(m[1]) * w, float(m[2]) * h; r = .13 * w; c = b.crop((int(max(0, x - r)), int(max(0, y - r)), int(min(w, x + r)), int(min(h, y + r)))).resize((900, 900)); c.save(d + '/c.jpg', quality=92)
        v = ask('An enlarged part of a picture. Is there a CHRISTIAN cross in it (a plain upright cross with two side arms, also in a ring, as on a church or a grave)? Not: a sword, window bars, beams, a tool, an X, a star. One sentence, then the last line: YES or NO.', d + '/c.jpg').strip()
        return ('CROSS ' if 'YES' in v.split('\n')[-1] else 'no ') + f'{m[1]},{m[2]} ' + v[:160].replace('\n', ' ')
if __name__ == '__main__':
    D = json.load(open(O)) if os.path.exists(O) else {}; R = {i: t for i, t in rows().items() if re.search(W, t, re.I)}; print(len(R), 'pictures speak of such places,', len(D), 'done'); L = [i for i in R if i not in D]; end = time.time() + 1e9
    if sys.argv[1] == 'all': end = time.time() + float(sys.argv[2])
    else: random.Random(int((sys.argv[2:] or [7])[0])).shuffle(L); L = L[:int(sys.argv[1])]
    def go(i):
        if time.time() > end: return
        try: D[i] = one(i)
        except Exception as e: print(i, 'ERROR', repr(e)[:100]); return
        if D[i].startswith(('CROSS', 'unsure')): print(i, D[i], flush=True)
        if len(D) % 20 == 0: json.dump(dict(D), open(O + '.part', 'w'), indent=0); os.replace(O + '.part', O)
    with T(int(os.environ.get('SLOTS', 10))) as x: list(x.map(go, L))
    json.dump(D, open(O, 'w'), indent=0); print(len(D), 'done,', sum(v.startswith('CROSS') for v in D.values()), 'with a cross')
