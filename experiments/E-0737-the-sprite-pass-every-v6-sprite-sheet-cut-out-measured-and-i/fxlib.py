"""From E-0658 fxlib.py, for the whole cast: sheets and people from raw/people.json, and the question about the picture pairs ("stay"). What every script here shares. Cuts a drawn 14-picture sheet into frames that remember where they came from (E-0646 page/cut.py's
line finding and v5's magenta key), lays frames out as one montage on a pixel ruler, and asks Haiku once for tools/fx-read.py's points and
E-0634 scan.py's bending points together. tools/fx-read.py itself is only imported."""
import base64, importlib.util, io, json, math, os, re, shutil, subprocess, sys, time
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as N
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.normpath(HERE + '/../..'); FX = os.path.realpath(HERE + '/raw'); PEOPLE = json.load(open(FX + '/people.json'))
os.environ['TMPDIR'] = FX + '/tmp'; os.makedirs(FX + '/tmp', exist_ok=True); import tempfile; tempfile.tempdir = FX + '/tmp'
os.environ.pop('AIRAIDER_VISION', None); sys.path[:0] = [REPO + '/tools', REPO + '/v5/server/unitart']
import magenta_key as K
import cut as CUT          # v5's cutter: only its ruler(), wide_top(), ASK and evaluate_height_read()
s = importlib.util.spec_from_file_location('fxread', REPO + '/tools/fx-read.py'); F = importlib.util.module_from_spec(s); s.loader.exec_module(F)
END_AT = float('inf')
ROWS = [[216, 212, 230, 310, 288], [216, 212, 244, 292, 292], [240, 240, 300, 482]]
NM = ['idle', 'sad', 'leisure', 'rest', 'surprised', 'angry', 'talk', 'celebrate', 'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack']   # fx-read's names where it has one

# ---------- the cut (E-0646 page/cut.py go(), layout 2, with each frame's place in the sheet kept)
def grp(v):
    g = []
    for x in v:
        if g and x - g[-1][1] <= 3: g[-1][1] = x
        else: g.append([x, x])
    return g
def cut(path):
    """name -> {'im' RGBA cropped to its figure, 'at' [x, y] of its top left in the sheet, 'cell' [x0, y0, x1, y1]}, plus notes"""
    im = Image.open(path).convert('RGB'); im = (lambda o: (o.paste(im.crop((6, 6, im.width - 6, im.height - 6)), (6, 6)), o)[1])(Image.new('RGB', im.size, '#ff00ff')); a = np.asarray(im).astype(int); H, X = a.shape[:2]; notes = []
    cy = (a[..., 0] < 130) & (a[..., 1] > 160) & (a[..., 2] > 160); rows = [z for z in grp([y for y in range(H) if cy[y].mean() > .55]) if 20 < z[0] and z[1] < H - 20]
    if len(rows) != 2: notes.append(f'row lines {rows}, nominal used'); rows = [[round(H * k / 3) - 3, round(H * k / 3) + 3] for k in (1, 2)]
    ys = [0, rows[0][0] - 3, rows[0][1] + 4, rows[1][0] - 3, rows[1][1] + 4, H]; n = 0; out = {}
    for r in range(3):
        y0, y1 = ys[2 * r], ys[2 * r + 1]; want = np.cumsum([w + 6 for w in ROWS[r]])[:-1] - 3; g = [z for z in grp([x for x in range(X) if cy[y0:y1, x].mean() > .5]) if 20 < z[0] and z[1] < X - 20]
        if len(g) != len(ROWS[r]) - 1: notes.append(f'row {r + 1} lines {g}, nominal used'); g = [[round(w * X / 1280) - 3, round(w * X / 1280) + 3] for w in want]
        xs = [0] + [v for z in g for v in (z[0] - 3, z[1] + 4)] + [X]
        for c in range(len(ROWS[r])):
            x0, x1 = xs[2 * c], xs[2 * c + 1]; b = np.asarray(im.crop((x0, y0, x1, y1))).copy(); e = b.astype(int); q = (e[..., 0] < 130) & (e[..., 1] > 150) & (e[..., 2] > 150); b[:, q.mean(0) > .4] = (255, 0, 255); b[q.mean(1) > .4] = (255, 0, 255); b[:3] = b[-3:] = (255, 0, 255); b[:, :3] = b[:, -3:] = (255, 0, 255)
            k = K.key(b); k = k[0] if isinstance(k, tuple) else k; k = np.asarray(k).astype('uint8').copy(); l, z = N.label(k[..., 3] > 20, np.ones((3, 3))); sz = np.bincount(l.ravel()); sz[0] = 9999; k[np.isin(l, np.where(sz < 14)[0])] = 0
            t = Image.fromarray(k, 'RGBA'); bb = t.getchannel('A').point(lambda v: 255 * (v > 40)).getbbox() or (0, 0, t.width, t.height); p = 8; bb = (max(0, bb[0] - p), max(0, bb[1] - p), min(t.width, bb[2] + p), min(t.height, bb[3] + p))
            out[NM[n]] = {'im': t.crop(bb), 'at': [x0 + bb[0], y0 + bb[1]], 'cell': [int(x0), int(y0), int(x1), int(y1)]}; n += 1
    return out, [H, X][::-1], notes

# ---------- the montage: frames at one scale on one pixel ruler for the whole picture
def font(z, b=True):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if b else ""}.ttf', z)
def montage(ims, out, W=1500, mp=1_150_000, grid=50, big=1.7):
    """ims: [(name, RGBA)] -> name: (x, y, scale), the frame's top left in the montage; saved as a jpeg of at most 1.15 MP, the model's own size, so nothing is resized"""
    for s in np.arange(big, .3, -.02):
        rows, row, x = [], [], 40
        for r, im in ims:
            w = int(im.width * s) + 16
            if row and x + w > W: rows.append(row); row, x = [], 40
            row.append((r, im, x)); x += w
        rows.append(row); hs = [max(int(im.height * s) for _, im, _ in rw) + 30 for rw in rows]; Ht = sum(hs) + 22; Wt = max(rw[-1][2] + int(rw[-1][1].width * s) + 16 for rw in rows)
        if Wt * Ht <= mp and Wt <= W and Ht <= W: break
    can = Image.new('RGB', (Wt, Ht), (128, 128, 128)); d = ImageDraw.Draw(can); at = {}; y = 22
    for rw, h in zip(rows, hs):
        for r, im, x in rw:
            j = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS); top = y + h - 6 - j.height; can.paste(j, (x, top), j); at[r] = (x, top, float(s))
        y += h
    if grid:
        o = Image.new('RGBA', can.size); g = ImageDraw.Draw(o)
        for v in range(0, max(can.size), grid): c = (0, 240, 240, 150 if v % 100 == 0 else 70); g.line([(v, 0), (v, Ht)], fill=c); g.line([(0, v), (Wt, v)], fill=c)
        can = Image.alpha_composite(can.convert('RGBA'), o).convert('RGB'); d = ImageDraw.Draw(can)
        for v in range(100, max(can.size), 100): d.text((v + 2, 2), str(v), fill=(0, 255, 255), font=font(13), stroke_width=2, stroke_fill=(0, 0, 0)); d.text((2, v + 1), str(v), fill=(0, 255, 255), font=font(13), stroke_width=2, stroke_fill=(0, 0, 0))
    y = 22
    for rw, h in zip(rows, hs):
        for r, im, x in rw: d.text((x + 2, y + 2), r, fill=(255, 255, 0), font=font(17), stroke_width=3, stroke_fill=(0, 0, 0)); d.rectangle([x - 7, y, x + int(im.width * s) + 7, y + h - 2], outline=(60, 60, 60))
        y += h
    can.save(out, quality=90); return at

# ---------- the question
def rep(t, a, b): assert t.count(a) == 1, a[:60]; return t.replace(a, b)
P = F.PROMPT
P = rep(P, 'Each frame has its own thin grid: lines every tenth of that frame\'s width and height, numbered 0-10 from the frame\'s left edge and top edge. Give every point as [x, y] fractions of THAT frame (0 to 1; 5 on its grid is 0.5).',
        'The whole image is {W} x {H} pixels, with one ruler grid over all of it: a line every 50 pixels, numbered every 100 along the top (x) and the left edge (y). Give every point as [x, y] in whole PIXELS OF THE WHOLE IMAGE.')
P = rep(P, 'Leave out a point you cannot see, except ground.', '''Leave out a point you cannot see, except ground. Also in "points", for bending the drawing: crown (the top of the skull with the hair on it, not of a hat, horns or ears), shoulderF (the shoulder of the arm whose hand is handF), shoulderB (the shoulder of the arm whose hand is handB), footR and footL (the middle of the sole of the foot further to the RIGHT and further to the LEFT in the picture; leave out a foot hidden by a hem or by the seated body).
- "loose": up to four hanging things that would swing (hair, a braid, a tail, a cape, a sash end, long ears), each {{"name", "root": where it is attached, "end": its free end}}.
- "still": 3 to 8 points spread over whatever stands on the ground or leans and is NOT held (a boulder, a pot, a stool, a leaning weapon): its corners and centre; [] if there is none.''')
P = rep(P, 'as circles [[x, y, r], ...] with r the radius as a fraction of the frame\'s HEIGHT; together', 'as circles [[x, y, r], ...], r the radius in pixels; together')
P = rep(P, 'with x/y its centre and w/h its size as fractions of the frame,', 'with x/y its centre and w/h its size in pixels,')
P = rep(P, '{{"cells": [{{"cell": "attack", "points": {{"head": [0.5, 0.2], "ground": [0.45, 0.98]}}, "items": [{{"slot": "main", "shape": "haft", "grip": [0.55, 0.45], "head": [0.8, 0.6], "glow": [[0.8, 0.6, 0.07]], "swing": [0.75, 0.2]}}], "sources": []}}]}}',
        '{{"cells": [{{"cell": "attack", "points": {{"head": [812, 460], "ground": [790, 702]}}, "items": [{{"slot": "main", "shape": "haft", "grip": [850, 560], "head": [960, 590], "glow": [[960, 590, 24]], "swing": [930, 440]}}], "loose": [], "still": [], "sources": []}}]}}, written compactly: no line breaks, no spaces, whole numbers')
STAY = ' Also give at the top level "stay", for the game: it shows {a} and then {b} in the same place, and the person must not jump. Name the one part of the body that does not move in this act (a planted foot, else the seat, knees or hips) and mark the middle of exactly that same part in both pictures: {{"part": "right foot", "{a}": [x, y], "{b}": [x, y], "travels": false}}; "travels" is true only when the whole person steps, lunges or leaps to another place.'
WHO = 'What this character is: {}\n\n'
def question(roles, size, hint=''):
    p = next((x for x in (('work', 'work-b'), ('windup', 'attack')) if x[0] in roles), None); q = P if not p else rep(P, 'Answer with only JSON: ', STAY.replace('{a}', p[0]).replace('{b}', p[1]).strip() + '\nAnswer with only JSON: ') + '. Beside "cells", the top level holds "stay".'
    return q.format(n=len(roles), names=', '.join(roles), W=size[0], H=size[1], types=', '.join(f'{k} ({v})' for k, v in F.TYPES.items()), hint=WHO.format(hint) if hint else '')

# ---------- one Haiku call (check1/lib.py's way: the local claude CLI on the subscription)
class Stop(Exception): pass
class Limit(Exception): pass
LIMIT = re.compile(r'(usage|session|weekly|rate|hit your|5-hour|haiku).{0,20}limit|limit reached|overloaded|API Error|429|529|Please run /login', re.I)
def call(images, q, meta=None, effort='low', think=None):
    """images: [(path, label)] -> the answer's text"""
    if time.time() > END_AT: raise Stop
    c = []
    for p, l in images: c += ([dict(type='text', text=l)] if l else []) + [dict(type='image', source=dict(type='base64', media_type='image/jpeg', data=base64.b64encode(open(p, 'rb').read()).decode()))]
    c.append(dict(type='text', text=q)); env = {k: v for k, v in os.environ.items() if k not in ('ANTHROPIC_API_KEY', 'OPENAI_API_KEY') and not k.startswith('CLAUDE')}
    if think is not None: env['MAX_THINKING_TOKENS'] = str(think)
    t = time.time(); p = subprocess.run(['nice', '-n', '19', shutil.which('claude') or '/home/irvan/.local/bin/claude', '-p', '--model', 'haiku', *(['--effort', effort] if effort else []), '--system-prompt', CUT.ASK_SYSTEM, '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '', '--no-session-persistence', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands'],
        input=json.dumps(dict(type='user', message=dict(role='user', content=c))) + '\n', capture_output=True, text=True, timeout=120, env=env, cwd=FX + '/tmp')
    r = [json.loads(l) for l in p.stdout.splitlines() if l.startswith('{')]; r = [o for o in r if o.get('type') == 'result']
    if not r: raise RuntimeError('no result: ' + (p.stderr or p.stdout)[-200:])
    r = r[-1]; u = r.get('usage') or {}; s = str(r.get('result') or '')
    if meta is not None: meta.update(s=round(time.time() - t, 1), out=u.get('output_tokens'), inn=sum(u.get(k) or 0 for k in ('input_tokens', 'cache_read_input_tokens', 'cache_creation_input_tokens')), usd=r.get('total_cost_usd'), model=list(r.get('modelUsage') or {}))
    if (r.get('is_error') or '{' not in s) and LIMIT.search(s[:400]): raise Limit(s[:200])
    return s
def js(t):
    m = re.search(r'\{[\s\S]*\}', t or '')
    try: return json.loads(m.group(0)) if m else None
    except ValueError: return None

def ruler(im, out):
    """the idle, 700 px tall, on a ruler that counts the picture's own pixels (v5's counts the sprite's, twice as coarse: Haiku then gave the feet in picture pixels on 6 of the first 13) -> px of the picture for one of the sprite"""
    z = 700 / im.height; b = im.resize((round(im.width * z), 700), Image.LANCZOS); M = 64; c = Image.new('RGB', (b.width + 2 * M, 700), (110, 110, 110)); c.paste(b, (M, 0), b); d = ImageDraw.Draw(c)
    d.rectangle([0, 0, M - 1, 700], fill=(30, 30, 30)); d.rectangle([M + b.width, 0, c.width, 700], fill=(30, 30, 30))
    for y in range(0, 700, 10):
        k = 22 if y % 50 == 0 else 9
        for x in (M - k, M + b.width): d.line([(x, y), (x + k, y)], fill=(0, 255, 255), width=2 if k > 9 else 1)
        if k > 9 and y: d.line([(M, y), (M + b.width, y)], fill=(0, 200, 200)); [d.text((x, y - 8), str(y), fill=(255, 255, 0), font=font(14)) for x in (4, M + b.width + 26)]
    c.save(out, quality=92); return z
