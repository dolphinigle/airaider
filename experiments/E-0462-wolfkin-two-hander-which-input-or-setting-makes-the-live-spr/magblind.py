"""E-0462 follow-up (magenta): Haiku blind (cut.py's Haiku CLI call), images in raw/magenta/blind/, under shuffled ids.
  sharp:    4x face pairs, each shown in both orders: every wolfkin output (WK, WM, WP) vs the earlier transparent control of the same
            sample number (sharp-K-n) and vs wolf4 (the in-game source, quality high); every southerner output (XM, XP) vs her own
            transparent live redraw (E-0461 A-n)
  pink:     edges-*.png (four edge crops at 4x on grey) of every keyed output and the m17 references, plus three positive controls
            (edges-hard-*: the same crops hard-keyed with no un-mix or despill): "any pink / magenta / purple along the edge?"
  identity: the output's strip (idle | hurt | attack) against three references in shuffled order (the southerner woman's splash,
            the wolfkin's splash, the placeholder's strip), twice with different orders: whose sprite is it, and does it carry
            visible traits of the others (the wolfkin leaking into the southerner via template M; the placeholder via P)
  python3 magblind.py   -> raw/magenta/blind-key.json, blind-verdicts.json, blind-tally.json"""
import io, json, os, random, shutil, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
sys.path.insert(0, '/home/irvan/airaider/4/v5/server/unitart')
import cut  # noqa: E402
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
rng = random.Random(46207)
B = 'raw/magenta/blind'; shutil.rmtree(B, ignore_errors=True); os.makedirs(B)
A = 'art/magenta'
FACE = {'sharp-K-1': 'art/sharp/face-sharp-K-1.png', 'sharp-K-2': 'art/sharp/face-sharp-K-2.png', 'ref-wolf4': 'art/face-ref-wolf4.png'}
face = lambda i: FACE.get(i, f'{A}/face-mag-{i}.png')
W = ['WK-1', 'WK-2', 'WM-1', 'WM-2', 'WP-1', 'WP-2']; X = ['XM-1', 'XM-2', 'XP-1', 'XP-2']
SYS = {'sharp': 'You compare game art crops and answer with JSON only.', 'pink': 'You inspect game sprite edges and answer with JSON only.',
       'identity': 'You compare game characters and answer with JSON only.'}
ASK_SHARP = """Two images, X then Y: each a 4x pixel zoom of a game sprite's face on grey. Judge the drawing itself (ignore small differences in crop position, pose or character).
Answer with only JSON: {"sharper": "X" or "Y", "lines": "X" or "Y" (which has cleaner, harder lineart), "note": "<one short sentence>"}"""
ASK_PINK = """The image holds four tiles, numbered 1 to 4 from left to right: each a 4x pixel zoom of a cut-out game sprite's outer edge, placed on a plain grey background. The sprites were cut out from a magenta background.
Look closely along the edge where the figure meets the grey: is any pink, magenta or purple colour visible there (a rim, halo, fringe or specks), or anywhere on the figure?
Answer with only JSON: {"pink": "yes" or "no", "tiles": [tile numbers where you see it], "where": "edge" or "inside" or "both" or "none", "note": "<one short sentence>"}"""
ASK_ID = """Images 1, 2 and 3 are reference characters A, B and C, in that order (a splash art or a sprite strip each). Image 4 is a strip of three game sprites of one character (idle, hurt, attack) on grey.
Which reference character does image 4 show? Then: does image 4 carry any clearly visible trait that belongs to one of the OTHER two references (for example their fur, animal ears, tail, muzzle, hair, skin colour, clothes, colours, build or weapon)?
Answer with only JSON: {"is": "A" or "B" or "C", "confidence": "high" or "medium" or "low", "traits_from_others": "none" or "<short list>", "leak_from": [letters of the other references it borrows from]}"""


def grey_png(path, w=None):
    im = Image.open(path).convert('RGBA'); bg = Image.new('RGBA', im.size, (128, 128, 128, 255)); bg.alpha_composite(im)
    if w and bg.width > w: bg = bg.resize((w, round(bg.height * w / bg.width)), Image.LANCZOS)
    b = io.BytesIO(); bg.convert('RGB').save(b, 'PNG'); return b.getvalue()


jobs, key = [], {'sharp': {}, 'pink': {}, 'identity': {}}
pairs = [(w, f'sharp-K-{w[-1]}') for w in W] + [(w, 'ref-wolf4') for w in W] + [(x, f'm17-A{x[-1]}') for x in X]
items = [(a, b, o) for a, b in pairs for o in (0, 1)]; rng.shuffle(items)
for i, (a, b, o) in enumerate(items):
    x, y = (a, b) if o == 0 else (b, a); q = f's{i:02d}'
    key['sharp'][q] = {'X': x, 'Y': y}
    jobs.append((q, [open(face(x), 'rb').read(), open(face(y), 'rb').read()], ASK_SHARP, 'sharp'))
pk = [f'edges-mag-{i}' for i in W + X + ['PH-1', 'm17-A1', 'm17-A2', 'm17-D1']] + ['edges-hard-WK-1', 'edges-hard-WM-1', 'edges-hard-XP-1']
rng.shuffle(pk)
for i, e in enumerate(pk):
    q = f'p{i:02d}'; key['pink'][q] = e; shutil.copy(f'{A}/{e}.png', f'{B}/{q}.png')
    jobs.append((q, [open(f'{A}/{e}.png', 'rb').read()], ASK_PINK, 'pink'))
REF = {'woman': '/home/irvan/airaider/1/v5/public/img/gen/m17-mx6cg20h/splash.png', 'wolfkin': 'raw/inputs/s-tr.png', 'placeholder': f'{A}/strip-mag-PH-1.png'}
ids = W + X + ['m17-A1']
n = 0
for id_ in ids:
    for r in range(2):
        order = list(REF); rng.shuffle(order); q = f'i{n:02d}'; n += 1
        key['identity'][q] = {'id': id_, 'A': order[0], 'B': order[1], 'C': order[2]}
        imgs = [grey_png(REF[k], 768) for k in order] + [grey_png(f'{A}/strip-mag-{id_}.png', 1200)]
        jobs.append((q, imgs, ASK_ID, 'identity'))
json.dump(key, open('raw/magenta/blind-key.json', 'w'), indent=1)


def run(job):
    q, imgs, ask, kind = job
    try:
        txt, _ = cut.haiku([(b, 'image/png') for b in imgs], ask, SYS[kind])
        return q, cut.first_json(txt) or {'raw': txt}
    except Exception as e:
        return q, {'error': str(e)[:200]}


with ThreadPoolExecutor(4) as ex: V = dict(ex.map(run, jobs))
json.dump(V, open('raw/magenta/blind-verdicts.json', 'w'), indent=1)
T = {'sharp': {}, 'pink': {}, 'identity': {}}
for q, k in key['sharp'].items():
    v = V[q]; a = k['X'] if k['X'] in W + X else k['Y']; b = k['Y'] if a == k['X'] else k['X']
    t = T['sharp'].setdefault(f'{a[:2]} vs {b.rstrip("12").rstrip("-")}', {'sharper': 0, 'lines': 0, 'n': 0, 'X_picked': 0}); t['n'] += 1
    for f in ('sharper', 'lines'): t[f] += k.get(v.get(f)) == a
    t['X_picked'] += v.get('sharper') == 'X'
for q, e in key['pink'].items():
    T['pink'][e] = {k2: V[q].get(k2) for k2 in ('pink', 'tiles', 'where', 'note')}
for q, k in key['identity'].items():
    v = V[q]; t = T['identity'].setdefault(k['id'], [])
    t.append({'is': k.get(v.get('is')), 'conf': v.get('confidence'), 'leak_from': [k.get(L) for L in (v.get('leak_from') or []) if L in 'ABC'], 'traits': v.get('traits_from_others')})
json.dump(T, open('raw/magenta/blind-tally.json', 'w'), indent=1)
print(json.dumps(T['sharp'], indent=0))
for e, v in sorted(T['pink'].items()): print('pink', e, v)
for i, v in T['identity'].items(): print('id', i, v)
