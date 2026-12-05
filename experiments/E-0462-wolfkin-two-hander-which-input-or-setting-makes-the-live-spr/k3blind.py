"""E-0462 follow-up (enclosed magenta pockets): Haiku blind reads (Haiku through cut.py's CLI call, no image API).
(a) pocket tiles: every key_magenta3 pocket location (regions with 4+ cleared px; regions whose centres lie within 20 px merged) on
    every sheet, cropped from key_magenta2's sheet-keyed.png and key_magenta3's sheet-keyed-k3.png (a 40 px window, wider for a
    bigger region) on grey at 4x; plus positive controls for "punched out": key_magenta3 tiles with a 6x6 px square of the solid
    figure next to the pocket made transparent. All tiles shuffled together, four to an image (numbered 1-4), one read.
(b) flagged regions (over 150 px, or ringDark < 0.5): the raw sheet crop at 4x and the same crop with the region painted green;
    "is the marked spot background showing through a gap, or part of the character?"
  python3 k3blind.py   -> raw/pockets/blind/ (images), blind-key.json, blind-verdicts.json, flag-verdicts.json, blind-tally.json"""
import json, os, random, shutil, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, '/home/irvan/airaider/4/v5/server/unitart')
import cut  # noqa: E402
import key_magenta3 as K3  # noqa: E402
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
B = 'raw/pockets/blind'; shutil.rmtree(B, ignore_errors=True); os.makedirs(B)
rng = random.Random(46230)
M = json.load(open('raw/pockets/measures.json'))
GREY = (128, 128, 128, 255); Z = 4; W0 = 40
SYS = 'You inspect cut-out game sprite crops and answer with JSON only.'
ASK = """This image holds 4 numbered tiles. Each tile is a 4x zoomed crop of a cut-out game sprite placed on a plain mid-grey background, around one spot (usually near the tile's centre) where there may be a small gap between parts of the figure (between an arm and the body, inside a hand or grip, between the legs, between hair strands or fur).
For each tile answer:
- smudge: is any magenta, pink or purple smudge, tint or ring visible on or around the figure in this tile (yes or no)? Ignore colours that clearly belong to the character's own design (red cloth, skin, a mouth).
- look: does the area look like a natural gap or shape (natural), or does something look missing, cut away or punched out of the figure (punched)?
Reply with JSON only: {"tiles": [{"n": 1, "smudge": "yes|no", "look": "natural|punched", "note": "<a few words>"}, ... for 1-4]}"""
ASK_FLAG = """Left: a 4x zoomed crop of a game sprite drawn on a flat magenta background. Right: the same crop with one spot painted bright green.
Is the green spot (a) background showing through a gap in the figure (between parts of the body, inside a grip, between hair strands, etc.), or (b) part of the character itself (its clothing, skin, hair, a mouth or tongue, a weapon, a highlight or a drawn effect)?
Reply with JSON only: {"spot": "background|character", "what": "<a few words: what the spot is>", "confidence": "high|low"}"""


def load(p):
    return np.asarray(Image.open(p).convert('RGBA'))


def tile(arr, cx, cy, side):
    x0, y0 = cx - side // 2, cy - side // 2
    can = Image.new('RGBA', (side, side), (0, 0, 0, 0)); can.alpha_composite(Image.fromarray(arr, 'RGBA'), (-x0, -y0))
    bg = Image.new('RGBA', (side, side), GREY); bg.alpha_composite(can)
    return bg.convert('RGB').resize((side * Z, side * Z), Image.NEAREST)


TILES = []  # (blind id, image, meta)
LOCS = {}
for id_, r in M.items():
    d = f"raw/{r['set']}/{id_}"
    k2 = load(f'{d}/sheet-keyed.png'); k3 = load(f'{d}/sheet-keyed-k3.png')
    regs = [g for g in r['regionList'] if g['core'] >= 4]
    locs = []
    for g in sorted(regs, key=lambda g: -g['size']):
        cx = (g['bbox'][0] + g['bbox'][2]) // 2; cy = (g['bbox'][1] + g['bbox'][3]) // 2
        if any(abs(cx - l['cx']) < 20 and abs(cy - l['cy']) < 20 for l in locs): continue
        side = max(W0, max(g['bbox'][2] - g['bbox'][0], g['bbox'][3] - g['bbox'][1]) + 16)
        locs.append({'cx': cx, 'cy': cy, 'side': side, 'size': g['size'], 'core': g['core']})
    LOCS[id_] = locs
    for i, l in enumerate(locs):
        for kname, arr in (('k2', k2), ('k3', k3)):
            TILES.append((tile(arr, l['cx'], l['cy'], l['side']), {'sheet': id_, 'loc': i, 'key': kname, **l}))
    # punched controls: up to 2 per sheet, a 6x6 square of solid figure (alpha 255 all) within 12 px of the pocket made clear
    for i, l in enumerate(rng.sample(locs, min(2, len(locs)))):
        a = k3.copy(); done = False
        for _ in range(200):
            x = l['cx'] + rng.randint(-12, 6); y = l['cy'] + rng.randint(-12, 6)
            if (a[y:y + 6, x:x + 6, 3] == 255).all(): a[y:y + 6, x:x + 6, 3] = 0; done = True; break
        if done: TILES.append((tile(a, l['cx'], l['cy'], l['side']), {'sheet': id_, 'loc': locs.index(l), 'key': 'control-punched', **l}))
rng.shuffle(TILES)
KEY = {}; IMGS = []
for j in range(0, len(TILES), 4):
    grp = TILES[j:j + 4]; S = 200; G = 16
    can = Image.new('RGB', (2 * S + 3 * G, 2 * S + 3 * G + 20), (40, 40, 40)); dr = ImageDraw.Draw(can)
    for k, (im, meta) in enumerate(grp):
        x = G + (k % 2) * (S + G); y = G + 20 + (k // 2) * (S + G)
        can.paste(im.resize((S, S), Image.NEAREST), (x, y)); dr.text((x + 2, y - 16), str(k + 1), fill=(255, 255, 255))
        KEY[f'q{j // 4:03d}-{k + 1}'] = meta
    p = f'{B}/q{j // 4:03d}.png'; can.save(p); IMGS.append(p)
json.dump(KEY, open('raw/pockets/blind-key.json', 'w'), indent=1)
print(len(TILES), 'tiles', len(IMGS), 'images', {k: len(v) for k, v in LOCS.items()}, flush=True)


def ask(p, text):
    for _ in range(3):
        try:
            txt, _ = cut.haiku([(open(p, 'rb').read(), 'image/png')], text, SYS)
            j = cut.first_json(txt)
            if j: return p, j
        except Exception as e:  # noqa: BLE001
            txt = str(e)
    return p, {'raw': txt}


with ThreadPoolExecutor(3) as ex: V = dict(ex.map(lambda p: ask(p, ASK), IMGS))
VER = {}
for p, v in V.items():
    q = os.path.basename(p)[:-4]
    for t in v.get('tiles', []):
        k = f"{q}-{t.get('n')}"
        if k in KEY: VER[k] = {**KEY[k], 'smudge': t.get('smudge'), 'look': t.get('look'), 'note': t.get('note')}
json.dump(VER, open('raw/pockets/blind-verdicts.json', 'w'), indent=1)
# (b) flagged regions
FL = []
for id_, r in M.items():
    raw = np.asarray(Image.open(f"raw/{r['set']}/{id_}/sheet.png").convert('RGBA'))
    if not r['flagged']: continue
    _, _, km = K3.key(raw[..., :3])
    for g in r['flagged']:
        x0, y0, x1, y1 = g['bbox']; cx, cy = (x0 + x1) // 2, (y0 + y1) // 2; side = max(W0, max(x1 - x0, y1 - y0) + 24)
        a = tile(raw, cx, cy, side)
        mk = raw.copy(); sub = mk[y0:y1, x0:x1]; sub[km['pocket'][y0:y1, x0:x1]] = (0, 255, 0, 255)
        b = tile(mk, cx, cy, side)
        can = Image.new('RGB', (a.width * 2 + 24, a.height + 16), (40, 40, 40)); can.paste(a, (8, 8)); can.paste(b, (a.width + 16, 8))
        p = f"{B}/flag-{id_}-{x0}-{y0}.png"; can.save(p); FL.append((p, {'sheet': id_, **g}))
with ThreadPoolExecutor(3) as ex: FV = dict(ex.map(lambda p: ask(p, ASK_FLAG), [p for p, _ in FL]))
json.dump([{**meta, 'img': p, **FV[p]} for p, meta in FL], open('raw/pockets/flag-verdicts.json', 'w'), indent=1)
# tally
T = {}
for k, v in VER.items():
    t = T.setdefault(v['sheet'], {}).setdefault(v['key'], {'n': 0, 'smudge': 0, 'punched': 0})
    t['n'] += 1; t['smudge'] += v['smudge'] == 'yes'; t['punched'] += v['look'] == 'punched'
tot = {}
for s in T.values():
    for k, t in s.items():
        a = tot.setdefault(k, {'n': 0, 'smudge': 0, 'punched': 0})
        for x in a: a[x] += t[x]
T['_all'] = tot
T['_flag'] = {'n': len(FL), 'background': sum(1 for p, _ in FL if FV[p].get('spot') == 'background'),
              'character': [(m['sheet'], m['bbox'], FV[p].get('what')) for p, m in FL if FV[p].get('spot') == 'character']}
json.dump(T, open('raw/pockets/blind-tally.json', 'w'), indent=1)
print(json.dumps(tot), json.dumps(T['_flag']))
