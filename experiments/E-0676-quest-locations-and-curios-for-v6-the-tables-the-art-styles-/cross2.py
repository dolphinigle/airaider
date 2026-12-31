"""E-0676: the close look at what cross.py named: the spot twice, wide with a red ring and enlarged, and one word for what it is. cross2.py [SEED N] ; goes on; raw/play/check/cross2.json {id: [KIND, x, y, answer]}"""
import json, os, random, re, sys, tempfile
from concurrent.futures import ThreadPoolExecutor as T
from PIL import Image, ImageDraw
from look import ask
from pic import PIC
I = 'raw/play/check/cross.json'; O = 'raw/play/check/cross2.json'
Q = '''Two views of one spot in a fantasy game picture. Left: the spot (in the red ring) with what is around it. Right: the same spot enlarged. Something there may look like a Christian cross. Say in one short sentence what the thing really is. Then the last line, one word:
CHURCH = a player would take it for a Christian cross: a plain upright cross with a crossbar above its middle (also Celtic, in a ring) on or as a gravestone, a spire, a wall, an altar, a robe, a stole, a book, a bell, a pendant, a banner.
ORNAMENT = a decorated emblem, scrollwork, flower, lily, star, compass or coat of arms that only has four arms.
OBJECT = a sword, tool, post and beam, fence, window bars, lashed poles, scarecrow, staff, candle holder.
NOTHING = no cross shape there.'''
def flat(i):
    im = Image.open(PIC(f'raw/pics/{i}.png')).convert('RGBA'); b = Image.new('RGBA', im.size, (214, 220, 218, 255)); b.alpha_composite(im); return b.convert('RGB')
def crop(b, x, y, r): return b.crop((int(x - r), int(y - r), int(x + r), int(y + r)))
def one(i, v):
    m = re.search(r'([01]?\.\d+)\D+([01]?\.\d+)', v)
    if not m: return ['UNSURE', 0, 0, v]
    b = flat(i); w, h = b.size; x, y = float(m[1]) * w, float(m[2]) * h; s = Image.new('RGB', (1620, 800), 'white'); a = crop(b, x, y, .2 * w).resize((800, 800), 3); ImageDraw.Draw(a).ellipse((180, 180, 620, 620), outline=(230, 20, 20), width=4); s.paste(a, (0, 0)); s.paste(crop(b, x, y, .1 * w).resize((800, 800), 3), (820, 0))
    with tempfile.TemporaryDirectory() as d:
        s.save(d + '/a.jpg', quality=92); t = ask(Q, d + '/a.jpg').strip()
    k = re.findall(r'CHURCH|ORNAMENT|OBJECT|NOTHING', t); return [k[-1] if k else 'UNSURE', float(m[1]), float(m[2]), t[:300].replace('\n', ' ')]
if __name__ == '__main__':
    A = {i: v for i, v in json.load(open(I)).items() if v.startswith(('CROSS', 'unsure'))}; D = json.load(open(O)) if os.path.exists(O) else {}; L = [i for i in A if i not in D]
    if len(sys.argv) > 2: random.Random(int(sys.argv[1])).shuffle(L); L = L[:int(sys.argv[2])]
    def go(i):
        try: D[i] = one(i, A[i])
        except Exception as e: print(i, 'ERROR', repr(e)[:100], flush=True); return
        print(i, D[i], flush=True)
    with T(int(os.environ.get('SLOTS', 10))) as x: list(x.map(go, L))
    json.dump(D, open(O, 'w'), indent=0); import collections; print(len(D), 'of', len(A), collections.Counter(v[0] for v in D.values()))
