"""Step 1. Haiku finds the cloth that would sway in a fort room: one look at the whole room, then a close-up of each piece for its outline and the edge it hangs from.
  python3 -B find.py ROOM..  -> raw/find/<room>.json (kept; delete to ask again)"""
import sys, os, re, json; from PIL import Image, ImageDraw; from concurrent.futures import ThreadPoolExecutor as X
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H + '/../../tools'); from art_vision import read_haiku
sys.path.insert(0, H); from rooms import path as ROOM, W, HH, SET
ALL = """A painted room of a game, seen from the side, with a grid over it: the numbers along the top and the left side (0 to 100) are percent of the picture.
Which pieces of CLOTH in it hang free? Look for each "kind": "flag" (a flag or pennant on a pole), "banner" (a long cloth with a sign or pattern that hangs from a rod or a wall), "washing" (sheets, shirts, cloths or yarn hung up to dry), "ribbon" (ribbons, streamers, bunting, loose strips), "sail"; and also "curtain" (curtains, drapes, bed curtains, a cloth gathered or tied back), "tapestry" (a woven picture flat on a wall), "awning", "tablecloth", "clothes" (robes on a rack or a stand). Not carpets, bedding, cushions, clothes on people, folded cloth.
For each piece, every banner by itself, at most 16, the biggest first: "name", 2 to 5 words with its colour; "kind", one of the words above; "box": [left, top, right, bottom] in percent; "held": the side it hangs from, "top", "left" or "right"; "behind": what one would see in its place if it were gone, 3 to 10 words; "before": what stands in front of a part of it, or "".
Answer with only JSON: {"cloth": [{"name": "", "kind": "", "box": [1, 2, 3, 4], "held": "top", "behind": "", "before": ""}]}, [] when there is none."""
ONE = """A close-up from a painted game room. Look only at the %s in the middle. The grid counts percent of this picture, from the left and from the top.
Give "outline": 8 to 18 points round the outer edge of all of it that can be seen, in order, close to its edge, with its folds and tails; "held": the two ends of the edge it hangs from, [[x, y], [x, y]].
Answer with only JSON: {"outline": [[x, y], ...], "held": [[x, y], [x, y]]}, or {"outline": []} when that thing is not there."""
def gridded(im, f, w):
    z = w / max(im.size); im = im.resize((round(im.width * z), round(im.height * z)), Image.LANCZOS); d = ImageDraw.Draw(im, 'RGBA')
    for i in range(0, 100, 5 if w > 1200 else 10):
        x, y = i * im.width / 100, i * im.height / 100; a = 130 if i % 10 == 0 else 55; d.line((x, 0, x, im.height), fill=(255, 255, 255, a)); d.line((0, y, im.width, y), fill=(255, 255, 255, a))
        if i % 10 == 0:
            for q in ((x + 3, 2), (x + 3, im.height / 2 + 2), (2, y + 2), (im.width / 2 + 3, y + 2)): d.text(q, str(i), fill='#fff', stroke_width=2, stroke_fill='#c0009a')
    im.save(f, quality=92); return f
def js(f, q):
    for _ in range(3):
        try: return json.loads(re.search(r'\{.*\}', read_haiku([f], q, 'You read places on a grid exactly.'), re.S)[0])
        except Exception as e: err = e
    raise err
SWAYS = {'flag', 'banner', 'washing', 'ribbon', 'sail'}      # the designer, point 3901: a curtain does not sway
def big(L):
    """a quest room: its eight biggest cloths; strings of little pennants, bunting and what is far away stay as painted (too small to take down cleanly)"""
    area = lambda c: (c['box'][2] - c['box'][0]) * (c['box'][3] - c['box'][1]); L = [c for c in L if c.get('kind') in SWAYS and area(c) > 40 and not re.search(r'strand|string|bunting|garland|distan|far away|background|prayer flags|strips? from|ribbon tie|on birch|on post|wrapped', c['name'].lower())]; return sorted(L, key=lambda c: -area(c))[:14 if any(c['kind'] == 'washing' for c in L) else 8]
def listed(r):
    """one look: all the cloth of a room, kept in raw/list"""
    p = f'{H}/raw/list/{r}.json'
    if os.path.exists(p): return json.load(open(p))
    im = Image.new('RGB', (W, HH), '#9fb7c9'); a = Image.open(ROOM(r)).convert('RGBA'); im.paste(a, (0, 0), a); L = js(gridded(im, f'{H}/raw/tmp/{r}.jpg', 1560), ALL)['cloth']; json.dump(L, open(p, 'w'), indent=1); return L
def halves(r):
    """a second look, half a room at a time, for a room whose text names banners that the first look did not see"""
    im = Image.new('RGB', (W, HH), '#9fb7c9'); g = Image.open(ROOM(r)).convert('RGBA'); im.paste(g, (0, 0), g); O = []
    for i, x0 in enumerate((0, W - 960)):
        for c in js(gridded(im.crop((x0, 0, x0 + 960, HH)), f'{H}/raw/tmp/{r}-h{i}.jpg', 1400), ALL)['cloth']:
            b = c['box']; c['box'] = [round((x0 + b[0] / 100 * 960) / W * 100, 1), b[1], round((x0 + b[2] / 100 * 960) / W * 100, 1), b[3]]
            if not any(p['kind'] == c.get('kind') and abs(p['box'][0] + p['box'][2] - c['box'][0] - c['box'][2]) < 6 and abs(p['box'][1] - c['box'][1]) < 12 for p in O): O.append(c)
    json.dump(O, open(f'{H}/raw/list/{r}.json', 'w'), indent=1); return O
def find(r):
    p = f'{H}/raw/find/{r}.json'
    if os.path.exists(p): return json.load(open(p))
    PL = json.load(open(H + '/plan.json')) if SET == 'fort' else {}; L = [listed(r)[i] for i in PL[r]['n']] if r in PL else big(listed(r)); im = Image.new('RGB', (W, HH), '#9fb7c9'); a = Image.open(ROOM(r)).convert('RGBA'); im.paste(a, (0, 0), a)
    def one(z):
        i, c = z; b = [c['box'][k] / 100 * (W, HH)[k % 2] for k in range(4)]
        if SET == 'quest' and i > 4: x0, y0, x1, y1 = (round(v) for v in b); return dict(c, n=i, box=[x0, y0, x1, y1], outline=[[x0, y0], [x1, y0], [x1, y1], [x0, y1]], edge=[[x0, y0], [x1, y0]], rough=1)      # a quest room: only the five biggest are looked at closely
        m = max(30, .22 * max(b[2] - b[0], b[3] - b[1])); q = [max(0, int(b[0] - m)), max(0, int(b[1] - m)), min(W, int(b[2] + m)), min(HH, int(b[3] + m))]; o = js(gridded(im.crop(q), f'{H}/raw/tmp/{r}-{i}.jpg', 1000), ONE % c['name']); g = lambda v: [round(q[0] + v[0] / 100 * (q[2] - q[0]), 1), round(q[1] + v[1] / 100 * (q[3] - q[1]), 1)]
        return dict(c, n=i, box=[round(v) for v in b], outline=[g(v) for v in o['outline']], edge=[g(v) for v in o.get('held') or []])
    with X(4) as ex: O = [o for o in ex.map(one, enumerate(L)) if len(o['outline']) > 3 and len(o['edge']) == 2]
    json.dump(O, open(p, 'w'), indent=1); return O
if __name__ == '__main__':
    if sys.argv[1] == 'list':      # every room, one look each
        import glob; R = sorted(os.path.basename(f)[:-5] for f in glob.glob(H + '/../../v6/fort/rooms/*.webp')); R = [r for r in R if re.search(r'-t[1-6](-below)?$', r)]
        def go(r):
            try: listed(r)
            except Exception as e: print('FAILED', r, repr(e)[:90], flush=True)
        with X(int(os.environ.get('SLOTS', 5))) as ex: list(ex.map(go, R))
        print('listed', len(R)); sys.exit()
    if sys.argv[1] == 'again':
        with X(8) as ex: [print(r, '|', '; '.join(c.get('kind', '?') + ':' + c['name'] for c in O)[:330], flush=True) for r, O in zip(sys.argv[2:], ex.map(halves, sys.argv[2:]))]
        sys.exit()
    with X(int(os.environ.get('SLOTS', 4))) as ex:
        for r, O in zip(sys.argv[1:], ex.map(find, sys.argv[1:])): print(r, len(O)); [print('  ', o['name'], o['box'], o['held'], '| behind:', o['behind'], '| before:', o['before']) for o in O]
