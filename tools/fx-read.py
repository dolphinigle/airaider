"""The Unit Effects System's import read (docs/design/unit-effects-system.artifact.html part 2; D-1103 points 250-255; E-0399).

One sprite set (a merc's or a foe's frames, each a transparent canvas facing right, the wide attack canvases sharing the normal
canvas's left origin) is laid out as labelled cells, a 0-10 grid over each frame; ONE lean Haiku call per montage (the
particles-read call: stream-json, no tools, no settings, no MCP) answers the body points, the held items (shape and its points, the
swing point on attack, cast and work-b frames) and the sprite's own particle sources for every cell. Code checks every point against
the frame's alpha mask and the rules of part 2, falls back where a point fails, derives the swing arcs, and writes <out>/<set>.fx.json
and an overlay contact sheet <out>/<set>-overlay.jpg for the designer's gallery. Never run on many sets without the code checks; Claude
does not inspect the overlays one by one (AGENTS.md: never read many images).

  python3 tools/fx-read.py <out-dir> '<set-name>=<frames-dir>/<prefix>:<layout>[|<hint>]' ...     layout: merc | foe1 | foe3
  hint: what the game knows of the set (its archetype or fight style), e.g. "a dragon: claws and jaws (natural), breath from the mouth"
"""
import json, math, os, re, subprocess, sys, tempfile, threading
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def latin(t):
    """PIL's default font draws Latin-1 only: a curly quote or a dash in a label must not stop the read."""
    return str(t).replace('\u2019', "'").replace('\u2018', "'").replace('\u2014', '-').encode('latin-1', 'replace').decode('latin-1')
from scipy import ndimage
from art_vision import read_luna, use_luna

HERE = os.path.dirname(os.path.abspath(__file__))
TYPES = json.loads(subprocess.check_output(['node', '-e', "const P=require(process.argv[1]);console.log(JSON.stringify(Object.fromEntries(Object.entries(P.TYPES).map(([k,t])=>[k,t.sources.split(/[,(]/).slice(0,3).join(',').trim()]))))", os.path.join(HERE, '../v5/src/web/stage/particles.js')], text=True))

# the frames each layout reads, in montage groups (one Haiku call a group; each montage kept near 1.15 MP, the model's own input size)
LAYOUTS = {
    'merc': [['idle', 'idle-b', 'windup', 'attack', 'hurt', 'celebrate'], ['walk', 'walk-b', 'work', 'work-b', 'rest', 'leisure']],
    'foe1': [['idle', 'idle-b', 'windup', 'attack', 'hurt', 'corpse', 'cast-windup', 'cast']],
    'foe3': [['idle', 'idle-b', 'windup', 'attack', 'hurt', 'cry'], ['kneel', 'corpse', 'cast-windup', 'cast']],
}
PAIRS = [('windup', 'attack'), ('cast-windup', 'cast'), ('work', 'work-b')]  # the swing into the second frame starts at the first
SWINGERS = {'blade', 'haft', 'point', 'flexible', 'unarmed', 'natural', 'companion'}
END = {'blade': 'tip', 'point': 'tip', 'flexible': 'tip', 'haft': 'head', 'launcher': 'emit', 'focus': 'emit', 'shield': 'face', 'thrown': 'emit', 'unarmed': 'strike', 'natural': 'strike', 'companion': 'strike'}
BASE_AT = {'blade': 0.22, 'haft': 0.7, 'point': 0.75}  # where the blade or head begins along grip -> end, when the read gives none
BODY = ['head', 'mouth', 'neck', 'chest', 'handF', 'handB', 'belt', 'ground']

PROMPT = """This image shows {n} frames of ONE character sprite from a 2D side-view fantasy game, each frame in its own cell, labelled with its name above it ({names}). The character faces RIGHT in every frame. Each frame has its own thin grid: lines every tenth of that frame's width and height, numbered 0-10 from the frame's left edge and top edge. Give every point as [x, y] fractions of THAT frame (0 to 1; 5 on its grid is 0.5).

For every cell give:
- "points": head (centre of the head), mouth, neck, chest (centre of the chest), handF (the front hand, nearer the right), handB (the back hand), belt (the waist), ground (where the character stands on the ground, between the feet; for a flying or floating character, the spot on the ground directly under it). Leave out a point you cannot see, except ground.
- "items": up to two things the character holds or strikes with, each {{"slot": "main" or "off", "shape": ..., and that shape's points}}. Shapes and their points:
  blade (sword, dagger, saw, scythe): grip, base (where the blade leaves the hilt), tip | haft (axe, hammer, mace, club, pick, a staff swung): grip, base (where the head starts on the handle), head (the far end of the head) | point (spear, rapier, needle, quill): grip, base (where the spearhead starts), tip | flexible (whip, chain, flail, vine, tentacle): grip, tip | launcher (bow, crossbow, gun, sling): grip, emit (where the shot leaves) | focus (staff, wand, orb, tome, holy symbol used for magic): grip, emit (where the magic leaves) | shield: face (its centre), rim (its front edge) | thrown (bomb, flask, throwing knife): emit (the hand holding it) | unarmed (fist, kick, an open casting hand): strike | natural (claw, jaws, horn, stinger, tail; a breath's mouth; a slime's whole body): strike | companion (an animal fighting beside the character): strike.
  A character with nothing in its hands that fights barehanded gets one unarmed item. A creature with no held weapon (a beast, a dragon, a slime, a plant) gives its natural or flexible striker as an item in EVERY cell, even at rest. A tool used for work (a pick, hammer, saw, ladle, needle) is an item too.
- Every item also gets "glow": the part of it that would glow if it were enchanted, as circles [[x, y, r], ...] with r the radius as a fraction of the frame's HEIGHT; together the circles cover that part and as little else as they can. A sword, dagger or saw blade: 3 to 6 small circles in a line from where the blade leaves the hilt to the tip, each about as wide as the blade. A spear: one or two circles on the spearhead. A trident or fork: one circle on each prong and one where the prongs meet. An axe, hammer, mace or pick: ONE big circle on the head, as big as the head. A staff or wand: one circle on the crystal or top; an orb, tome or holy symbol: one circle on it. A shield: one circle on its face. Claws, fists, jaws: one circle on the striking part. NEVER on the handle, the shaft, the hilt, the grip or the hand: an axe's handle and a spear's shaft do not glow.
- On the cells named attack, cast and work-b, every blade, haft, point, flexible, unarmed, natural or companion item also gets "swing": where its tip (or head or strike point) was HALFWAY through the motion that ends in this frame. The motion starts from the pose in the windup, cast-windup or work cell.
- "sources": only what the drawing itself shows burning, glowing, dripping or smoking (a flaming weapon, glowing eyes, a lantern, a glowing collar, a pipe's smoke, a sleeper's head), each {{"type", "x", "y", "w", "h", "color"}} with x/y its centre and w/h its size as fractions of the frame, color as a hex code like "#ff8a30", strength 1 faint, 2 normal or 3 bright (how strongly it glows or how thick it is; most are 2), and a type from: {types}. Most cells have none. Plain metal, cloth and skin are not sources.

{hint}Answer with only JSON: {{"cells": [{{"cell": "attack", "points": {{"head": [0.5, 0.2], "ground": [0.45, 0.98]}}, "items": [{{"slot": "main", "shape": "haft", "grip": [0.55, 0.45], "head": [0.8, 0.6], "glow": [[0.8, 0.6, 0.07]], "swing": [0.75, 0.2]}}], "sources": []}}]}}"""


def frame_paths(spec):
    name, rest = spec.split('=', 1)
    hint = ''
    if '|' in rest: rest, hint = rest.split('|', 1)
    base, layout = rest.rsplit(':', 1)
    d, prefix = os.path.split(base)
    groups = []
    for g in LAYOUTS[layout]:
        roles = [r for r in g if os.path.exists(os.path.join(d, f'{prefix}-{r}.webp'))]
        if roles: groups.append([(r, os.path.join(d, f'{prefix}-{r}.webp')) for r in roles])
    return name, layout, groups, hint


def attack_view(path):
    """Crop only empty horizontal canvas, giving measured anchors room at both sides."""
    with Image.open(path) as frame:
        width, height = frame.size
        mask = frame.getchannel('A').point(lambda value: 255 if value > 40 else 0)
        box = mask.getbbox()
    if not box:
        raise ValueError('Wide attack has no visible silhouette')
    left, top, right, bottom = box
    padding = max(1, math.ceil(0.02 * max(right - left, bottom - top)))
    return (max(0, left - padding), 0, min(width, right + padding), height), (width, height)


def montage(group, out, *, numbered=False, attack_crop=None):
    ims = [(r, Image.open(p).convert('RGBA')) for r, p in group]
    if attack_crop is not None:
        ims = [(role, im.crop(attack_crop) if role == 'attack' else im) for role, im in ims]
    H0 = max(im.height for _, im in ims)
    # rows of cells, each frame at one scale; pick the scale so the montage is about 1.15 MP
    for s in [x / 100 for x in range(90, 15, -2)]:
        W = 1500; rows, row, x = [], [], 0
        for r, im in ims:
            w = int(im.width * s) + 12
            if numbered and r == 'attack' and im.width > 640:
                if row:
                    rows.append(row)
                rows.append([(r, im)])
                row, x = [], 0
                continue
            if row and x + w > W: rows.append(row); row, x = [], 0
            row.append((r, im)); x += w
        if row:
            rows.append(row)
        Ht = len(rows) * (int(H0 * s) + 34)
        Wt = max(sum(int(im.width * s) + 12 for _, im in rw) for rw in rows)
        if Wt * Ht <= 1_150_000: break
    canvas = Image.new('RGB', (Wt, Ht), (128, 128, 128)); d = ImageDraw.Draw(canvas)
    try:
        f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 20); g = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
    except Exception:
        f = g = ImageFont.load_default()
    y = 0
    for rw in rows:
        x = 0
        for r, im in rw:
            w, h = int(im.width * s), int(im.height * s)
            d.text((x + 6, y + 4), r, fill=(255, 255, 0), font=f, stroke_width=3, stroke_fill=(0, 0, 0))
            top = y + 30
            canvas.paste(im.resize((w, h)), (x + 6, top), im.resize((w, h)))
            for i in range(11):
                gx, gy = x + 6 + round(i * (w - 1) / 10), top + round(i * (h - 1) / 10)
                d.line([(gx, top), (gx, top + h)], fill=(0, 230, 230), width=1); d.line([(x + 6, gy), (x + 6 + w, gy)], fill=(0, 230, 230), width=1)
                if numbered or i % 5 == 0:
                    label_x = gx - 14 if numbered and i == 10 else gx + 2
                    label_y = min(gy + 1, top + h - 13) if numbered else gy + 1
                    d.text((label_x, top + 2), str(i), fill=(0, 255, 255), font=g, stroke_width=2, stroke_fill=(0, 0, 0))
                    if i or not numbered:
                        d.text((x + 8, label_y), str(i), fill=(0, 255, 255), font=g, stroke_width=2, stroke_fill=(0, 0, 0))
            x += w + 12
        y += int(H0 * s) + 34
    canvas.save(out, quality=88)


def ask(img, roles, hint=''):
    import base64
    # the hint is what the game already knows of the set at import (its archetype or fight style, E-0399): it steers the shapes
    prompt = PROMPT.format(n=len(roles), names=', '.join(roles), types=', '.join(f'{k} ({v})' for k, v in TYPES.items()), hint=f'What this character is: {hint}\n\n' if hint else '')
    for attempt in range(2):
        try:
            if use_luna():
                reply = read_luna([img], prompt, 'You locate points on game character sprites and answer with JSON only.')
                return json.loads(re.search(r'\{[\s\S]*\}', reply).group(0)), 0
            msg = {'type': 'user', 'message': {'role': 'user', 'content': [
                {'type': 'image', 'source': {'type': 'base64', 'media_type': 'image/jpeg', 'data': base64.b64encode(open(img, 'rb').read()).decode()}},
                {'type': 'text', 'text': prompt}]}}
            with tempfile.TemporaryDirectory(prefix='fx-read-') as work:
                out = subprocess.run(['claude', '-p', '--model', 'haiku', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--tools', '',
                                      '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--system-prompt',
                                      'You locate points on game character sprites and answer with JSON only.'],
                                     input=json.dumps(msg) + '\n', capture_output=True, text=True, cwd=work, timeout=240).stdout
            res = [json.loads(l) for l in out.strip().split('\n') if l.strip()]
            res = [o for o in res if o.get('type') == 'result'][-1]
            m = re.search(r'\{[\s\S]*\}', str(res['result']))
            return json.loads(m.group(0)), res.get('total_cost_usd', 0)
        except Exception as e:
            err = str(e)[:200]
    return {'error': err}, 0


# the glow (D-1103 points 257-258): the item's glowing part as circles [x, y, r] in px; the handle, shaft, hilt and hand never glow.
# A read circle must sit on the figure; on a haft or point item it must lie past the middle of the grip-to-end line (an axe's head,
# a spear's head), on a blade past the hilt; a circle reaching the grip is shrunk clear of it. With none left, code makes them from
# the grip and the end: one circle at a haft's head, a row of dots along a blade, each sized to the sprite's width there.
GLOW_FROM = {'blade': 0.12, 'point': 0.55, 'haft': 0.5, 'flexible': 0.3, 'launcher': 0.0, 'focus': 0.5}


def snap_dot(x, y, r, inside, H):
    """A blade's or a spearhead's dot moved onto the blade's centre line and sized to its full width (E-0399: the read's dots sat a
    little off-centre and covered half a sword's width, so a thin blade barely lit). The centre line is where the distance to the
    outline peaks in a small window; only a thin part is snapped (that peak at most 3% of the frame), so a dot over the body stays."""
    w = int(max(r, 0.02 * H)); y0, y1, x0, x1 = max(0, int(y) - w), min(inside.shape[0], int(y) + w + 1), max(0, int(x) - w), min(inside.shape[1], int(x) + w + 1)
    win = inside[y0:y1, x0:x1]
    if not win.size: return x, y, r
    m = float(win.max())
    if m <= 0 or m > 0.03 * H: return x, y, r
    yy, xx = np.unravel_index(int(np.argmax(win)), win.shape)
    return float(x0 + xx), float(y0 + yy), max(r, min(1.6 * m, 0.035 * H))


def full_part(it, inside, H, hands=()):
    """The glowing part made whole from the item's own points (E-0399: the read's dots stopped partway down a sword, so its glow ended
    above the crossguard, "clipping"): a blade or spearhead gets a row of dots from its base to its tip, each snapped to the centre line
    and sized to the width; an axe's or hammer's head a circle spanning it from its base to its far end. The read's circles stay
    beside them (a trident's prongs); a read dot already covered by the row is dropped."""
    sh, b = it['shape'], it.get('base'); e = it.get('tip') or it.get('head')
    if not b or not e or sh not in ('blade', 'point', 'haft') or float(np.hypot(e[0] - b[0], e[1] - b[1])) < 2: return it.get('glow', [])
    L = float(np.hypot(e[0] - b[0], e[1] - b[1]))
    if sh == 'haft':
        c0 = [(b[0] + e[0]) / 2, (b[1] + e[1]) / 2]; r0 = min(L * 0.62, 0.16 * H)
        g = it.get('grip')
        if g: r0 = min(r0, 0.8 * float(np.hypot(c0[0] - g[0], c0[1] - g[1])))  # never reaching the hand on the handle
        made = [[c0[0], c0[1], r0]]
    else:
        step = max(3.0, 0.02 * H); n = max(3, int(np.ceil(L / step)) + 1)
        made = [list(snap_dot(b[0] + (e[0] - b[0]) * t, b[1] + (e[1] - b[1]) * t, 0.012 * H, inside, H)) for t in np.linspace(0.03, 0.97, n)]
    keep = [c for c in it.get('glow', []) if not any(np.hypot(c[0] - m[0], c[1] - m[1]) < m[2] for m in made)]
    # no circle (with its soft edge, 1.25 r) reaches a hand: the hand on the handle never lights (the orc's fist under its axe head)
    out = []
    for c in made + keep:
        r = c[2]
        for hp in hands: r = min(r, 0.75 * float(np.hypot(c[0] - hp[0], c[1] - hp[1])) / 1.25)
        if r >= 0.006 * H: out.append([c[0], c[1], r])
    return [[round(float(v), 1) for v in c] for c in out]


def resnap(outdir, spec):
    """Re-run the dot snap on a set's saved read (no new AI call)."""
    name, layout, groups, hint = frame_paths(spec)
    p = os.path.join(outdir, f'{name}.fx.json'); d = json.load(open(p))
    for g in groups:
        for role, path in g:
            f = d['frames'].get(role)
            if not f: continue
            a = np.asarray(Image.open(path).convert('RGBA').getchannel('A')) > 40; inside = ndimage.distance_transform_edt(a); H = a.shape[0]
            for it in f['items']:
                it['glow'] = full_part(it, inside, H, [f['points'][k] for k in ('handF', 'handB') if k in f['points']])
                if it['shape'] in ('flexible',) and it.get('glow'):
                    gp = it.get('grip')
                    new = []
                    for x, y, r in it['glow']:
                        x, y, r = snap_dot(x, y, r, inside, H)
                        if gp: r = min(r, 0.9 * np.hypot(x - gp[0], y - gp[1]))
                        new.append([round(x, 1), round(y, 1), round(r, 1)])
                    it['glow'] = new
    json.dump(d, open(p, 'w'), indent=1, default=float); print(f'{name}: resnapped')


def glow_circles(role, raw, q, e, a, dist, tol, H, flags):
    inside = ndimage.distance_transform_edt(a)  # px to the outline, inside the figure: half the width of a blade there
    g, end = q.get('grip'), q.get(e)
    def along(c):  # 0 at the grip, 1 at the end
        if not g or not end: return 1.0
        dx, dy = end[0] - g[0], end[1] - g[1]; L2 = dx * dx + dy * dy
        return ((c[0] - g[0]) * dx + (c[1] - g[1]) * dy) / L2 if L2 else 1.0
    out, lo = [], GLOW_FROM.get(q['shape'], 0.0)
    for c in (raw if isinstance(raw, list) else [])[:8]:
        if not (isinstance(c, list) and len(c) == 3 and all(isinstance(v, (int, float)) for v in c)): continue
        x, y, r = c[0] * q['_W'], c[1] * H, c[2] * H
        if not (0 <= x < q['_W'] and 0 <= y < H) or dist[int(y), int(x)] > tol: flags.append(f'{role}: {q["shape"]} glow circle off the figure'); continue
        if along([x, y]) < lo: flags.append(f'{role}: {q["shape"]} glow circle on the handle'); continue
        r = min(max(r, 0.006 * H), 0.16 * H)
        if q['shape'] in ('blade', 'point', 'flexible'): x, y, r = snap_dot(x, y, r, inside, H)
        if g: r = min(r, 0.9 * np.hypot(x - g[0], y - g[1]))
        out.append([x, y, r])
    if out: return out, 'read'
    if not end: return [], 'none'
    if q['shape'] in ('blade', 'point', 'flexible') and g:
        n = 5 if q['shape'] == 'blade' else 2
        pts = [[g[0] + (end[0] - g[0]) * t, g[1] + (end[1] - g[1]) * t] for t in (np.linspace(0.25, 1, n) if q['shape'] == 'blade' else [0.8, 0.95])]
    else:
        pts = [end]
    res = []
    for x, y in pts:
        xi, yi = int(min(max(x, 0), q['_W'] - 1)), int(min(max(y, 0), H - 1))
        w = float(inside[yi, xi]) if a[yi, xi] else 0.0
        r = max(0.012 * H, min(0.12 * H, (2.2 if q['shape'] == 'haft' else 1.6) * w)) if q['shape'] != 'haft' else max(0.03 * H, min(0.12 * H, 0.3 * np.hypot(end[0] - g[0], end[1] - g[1]) if g else 0.06 * H))
        if g: r = min(r, 0.9 * np.hypot(x - g[0], y - g[1]))
        res.append([x, y, r])
    return res, 'code'


def check(role, path, cell):
    """Code checks (part 2): points on the mask, ground at the figure's foot, fallbacks from the outline. Pixels of this frame."""
    im = Image.open(path).convert('RGBA'); W, H = im.size
    a = np.asarray(im.getchannel('A')) > 40
    ys, xs = np.nonzero(a)
    box = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else [0, 0, W, H]
    dist = ndimage.distance_transform_edt(~a)
    tol = 0.02 * max(box[2] - box[0], box[3] - box[1])
    P = lambda v: [v[0] * W, v[1] * H]
    on = lambda p, k=1: 0 <= p[0] < W and 0 <= p[1] < H and dist[int(p[1]), int(p[0])] <= tol * k
    flags, pts = [], {}
    for k, v in (cell.get('points') or {}).items():
        if k not in BODY or not (isinstance(v, list) and len(v) == 2): continue
        p = P(v)
        if k == 'ground':
            ok = p[1] >= box[3] - 0.04 * (box[3] - box[1]) and box[0] - tol <= p[0] <= box[2] + tol
        else:
            ok = on(p)
        if ok: pts[k] = p
        else: flags.append(f'{role}: {k} off the figure')
    hgt = box[3] - box[1]; cx = (box[0] + box[2]) / 2
    for k, fb in [('head', [cx, box[1] + 0.1 * hgt]), ('chest', [cx, box[1] + 0.38 * hgt]), ('ground', [cx, box[3]])]:
        if k not in pts: pts[k] = fb; pts.setdefault('_fallback', []).append(k)
    items = []
    for it in (cell.get('items') or [])[:2]:
        sh = it.get('shape')
        if sh not in END: flags.append(f'{role}: unknown shape {sh}'); continue
        q = {'slot': it.get('slot', 'main'), 'shape': sh, 'ok': True, '_W': W}
        for k in ['grip', 'base', 'tip', 'head', 'emit', 'face', 'rim', 'strike', 'swing']:
            v = it.get(k)
            if isinstance(v, list) and len(v) == 2: q[k] = P(v)
        e = END[sh]
        if e not in q: q['ok'] = False; flags.append(f'{role}: {sh} has no {e}')
        q['glow'], q['glowFrom'] = glow_circles(role, it.get('glow'), q, e, a, dist, tol, H, flags)
        # an end read just past the drawn tip is pulled back along the grip -> end line onto the figure (E-0399: a soldier's sword
        # tip a little above the blade failed the whole item); more than a quarter of the item's length off still fails
        if 'grip' in q and e in q and e in ('tip', 'head') and not on(q[e]):
            g0, e0 = q['grip'], q[e]
            for t in np.linspace(0.98, 0.75, 24):
                c = [g0[0] + (e0[0] - g0[0]) * t, g0[1] + (e0[1] - g0[1]) * t]
                if on(c): q[e] = c; flags.append(f'{role}: {sh} {e} pulled onto the figure'); break
        for k in ['grip', 'tip', 'head', 'face', 'rim', 'strike']:
            if k in q and not on(q[k]): q['ok'] = False; flags.append(f'{role}: {sh} {k} off the figure')
        # the base (D-1103 point 260): where the blade or head begins, between the grip and the end; else made from them
        if sh in BASE_AT and 'grip' in q and e in q:
            b, g0, e0 = q.get('base'), q['grip'], q[e]
            L2 = (e0[0] - g0[0]) ** 2 + (e0[1] - g0[1]) ** 2
            tb = ((b[0] - g0[0]) * (e0[0] - g0[0]) + (b[1] - g0[1]) * (e0[1] - g0[1])) / L2 if b and L2 else -1
            if not (b and on(b) and 0.02 < tb < 0.95):
                if b: flags.append(f'{role}: {sh} base not between grip and end')
                q['base'] = [g0[0] + (e0[0] - g0[0]) * BASE_AT[sh], g0[1] + (e0[1] - g0[1]) * BASE_AT[sh]]; q['baseFrom'] = 'code'
        else: q.pop('base', None)
        if 'emit' in q and not on(q['emit'], 2): q['ok'] = False; flags.append(f'{role}: {sh} emit off the figure')
        if 'grip' in q and any(h in pts for h in ['handF', 'handB']):
            dh = min(np.hypot(q['grip'][0] - pts[h][0], q['grip'][1] - pts[h][1]) for h in ['handF', 'handB'] if h in pts)
            if dh > 0.1 * hgt: flags.append(f'{role}: {sh} grip far from a hand')
        q.pop('_W', None); items.append(q)
    # a sprite's own source is small (a lantern, eyes, a burning blade); a huge one is a painted effect misread (E-0399: a 0.59 x 0.55
    # "flame" on the greenskins' painted swoosh); colours must be hex
    srcs = [s for s in (cell.get('sources') or []) if s.get('type') in TYPES and float(s.get('w', 1)) * float(s.get('h', 1)) <= 0.12
            and re.fullmatch(r'#[0-9a-fA-F]{6}', str(s.get('color', '')))]
    for s in srcs: s['strength'] = int(s['strength']) if str(s.get('strength')) in ('1', '2', '3') else 2  # point 259
    inside_all = ndimage.distance_transform_edt(a)
    for q in items: q['glow'] = full_part(q, inside_all, H, [pts[k] for k in ('handF', 'handB') if k in pts])
    return {'role': role, 'size': [W, H], 'box': box, 'low': box[3], 'front': box[2], 'points': pts, 'items': items, 'sources': srcs}, flags


def derive(frames, flags):
    """Item lengths across frames, shape per slot, facing, and the swing arcs through the read points (part 6)."""
    # an item is known by its shape across frames (a frame may hold a second thing, a bomb to throw, in either hand); its length is
    # checked only on upright poses, where it isn't foreshortened (E-0399: corpse, kneel and hurt tripped the check falsely)
    by_shape = {}
    for f in frames.values():
        for it in f['items']:
            by_shape.setdefault(it['shape'], []).append((f['role'], it))
    UPRIGHT = {'idle', 'idle-b', 'windup', 'walk', 'walk-b', 'celebrate', 'cast-windup'}
    for shape, lst in by_shape.items():
        L = [(r, np.hypot(it[END[shape]][0] - it['grip'][0], it[END[shape]][1] - it['grip'][1])) for r, it in lst if r in UPRIGHT and 'grip' in it and END[shape] in it and shape in {'blade', 'haft', 'point', 'launcher', 'focus'}]
        if len(L) >= 3:
            med = float(np.median([l for _, l in L]))
            for r, l in L:
                if med and abs(l - med) > 0.35 * med: flags.append(f'{r}: {shape} length {l / med:.2f}x its median')
    arcs = {}
    for a, b in PAIRS:
        if a not in frames or b not in frames: continue
        fa, fb = frames[a], frames[b]
        for it in fb['items']:
            if it['shape'] not in SWINGERS or not it['ok']: continue
            e = END[it['shape']]
            prev = next((j for j in fa['items'] if j['shape'] == it['shape'] and END[j['shape']] in j), None)
            if not prev or e not in it: continue
            p0, p2 = prev[END[prev['shape']]], it[e]
            hgt = fb['box'][3] - fb['box'][1]
            travel = float(np.hypot(p2[0] - p0[0], p2[1] - p0[1]))
            arc = {'item': it['slot'], 'shape': it['shape'], 'from': p0, 'to': p2, 'travel': round(travel / hgt, 3), 'trail': travel > 0.15 * hgt}
            # the sweep's inner edge (point 260): the grip and the base at both ends, so the trail fills the band the blade sweeps
            for k in ('grip', 'base'):
                if k in prev and k in it: arc[k + 'From'], arc[k + 'To'] = prev[k], it[k]
            if it.get('swing'):
                v = it['swing']; d0, d2 = np.hypot(v[0] - p0[0], v[1] - p0[1]), np.hypot(v[0] - p2[0], v[1] - p2[1])
                if travel and d0 < 1.3 * travel and d2 < 1.3 * travel and min(d0, d2) > 0.1 * travel: arc['via'] = v
                else: flags.append(f'{b}: swing point not between the tips')
            if 'via' not in arc:  # the fallback: an arc round the grip hand
                g = it.get('grip') or fb['points'].get('handF') or fb['points']['chest']
                arc['pivot'] = g
            if b in ('attack', 'cast') and p2[0] < fb['points']['chest'][0] - 0.05 * hgt: flags.append(f'{b}: {it["shape"]} ends behind the chest')
            arcs[b + ':' + it['shape']] = arc
    return arcs


def overlay(frames, arcs, flags, out, name):
    cells = []
    for f in frames.values():
        im = Image.open(f['_path']).convert('RGBA'); bg = Image.new('RGBA', im.size, (110, 112, 118, 255)); bg.alpha_composite(im); d = ImageDraw.Draw(bg)
        R = max(4, im.height // 90)
        for k, p in f['points'].items():
            if k.startswith('_'): continue
            col = (255, 80, 80) if k in f['points'].get('_fallback', []) else (255, 210, 40)
            d.ellipse([p[0] - R, p[1] - R, p[0] + R, p[1] + R], fill=col, outline=(0, 0, 0))
            d.text((p[0] + R + 2, p[1] - R), latin(k), fill=(255, 255, 255), stroke_width=2, stroke_fill=(0, 0, 0))
        for it in f['items']:
            col = (60, 220, 255) if it['ok'] else (255, 60, 60)
            e = END[it['shape']]
            if 'grip' in it and e in it: d.line([tuple(it['grip']), tuple(it[e])], fill=col, width=R)
            for k in ['grip', e, 'rim']:
                if k in it: d.ellipse([it[k][0] - R, it[k][1] - R, it[k][0] + R, it[k][1] + R], fill=col, outline=(0, 0, 0))
            if e in it: d.text((it[e][0] + R + 2, it[e][1]), latin(f"{it['slot']} {it['shape']}"), fill=col, stroke_width=2, stroke_fill=(0, 0, 0))
            for x, y, r in it.get('glow', []):
                d.ellipse([x - r, y - r, x + r, y + r], outline=(255, 150, 40) if it.get('glowFrom') == 'read' else (255, 80, 200), width=max(2, R // 2))
        for key, arc in arcs.items():
            if key.split(':')[0] != f['role']: continue
            p0, p2 = arc['from'], arc['to']
            if 'via' in arc:
                v = arc['via']; c = [2 * v[0] - (p0[0] + p2[0]) / 2, 2 * v[1] - (p0[1] + p2[1]) / 2]  # the quadratic through the three points
                pts = [((1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * c[0] + t * t * p2[0], (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * c[1] + t * t * p2[1]) for t in np.linspace(0, 1, 30)]
            else:
                g = arc['pivot']; r0, r2 = np.hypot(p0[0] - g[0], p0[1] - g[1]), np.hypot(p2[0] - g[0], p2[1] - g[1])
                a0, a2 = np.arctan2(p0[1] - g[1], p0[0] - g[0]), np.arctan2(p2[1] - g[1], p2[0] - g[0])
                if a2 - a0 > np.pi: a2 -= 2 * np.pi
                if a0 - a2 > np.pi: a2 += 2 * np.pi
                pts = [(g[0] + (r0 + (r2 - r0) * t) * np.cos(a0 + (a2 - a0) * t), g[1] + (r0 + (r2 - r0) * t) * np.sin(a0 + (a2 - a0) * t)) for t in np.linspace(0, 1, 30)]
            d.line(pts, fill=(255, 120, 30) if arc['trail'] else (180, 180, 180), width=R)
        bg = bg.convert('RGB'); s = 300 / bg.height
        cells.append((f['role'], bg.resize((int(bg.width * s), 300))))
    W = sum(c.width for _, c in cells) + 8 * len(cells)
    rows, row, x = [], [], 0
    for r, c in cells:
        if row and x + c.width > 1600: rows.append(row); row, x = [], 0
        row.append((r, c)); x += c.width + 8
    rows.append(row)
    sheet = Image.new('RGB', (min(1600, W), len(rows) * 330 + 30 + 16 * min(len(flags), 12)), (30, 32, 38)); d = ImageDraw.Draw(sheet)
    d.text((8, 6), latin(f'{name}: {len(flags)} flags'), fill=(255, 255, 255))
    y = 26
    for rw in rows:
        x = 0
        for r, c in rw:
            sheet.paste(c, (x, y + 18)); d.text((x + 4, y + 2), latin(r), fill=(255, 230, 120)); x += c.width + 8
        y += 330
    for i, fl in enumerate(flags[:12]): d.text((8, y + 4 + 16 * i), latin(fl), fill=(255, 140, 140))
    sheet.save(out, quality=85)


def run(spec, outdir):
    name, layout, groups, hint = frame_paths(spec)
    frames, flags, cost = {}, [], 0.0
    for g in groups:
        with tempfile.TemporaryDirectory(prefix='fx-m-') as folder:
            tmp = os.path.join(folder, 'm.jpg')
            montage(g, tmp)
            ans, c = ask(tmp, [role for role, _ in g], hint)
        cost += c or 0
        if 'error' in ans: flags.append(f'read failed: {ans["error"]}'); continue
        cells = {c.get('cell'): c for c in ans.get('cells', [])}
        for r, p in g:
            if r not in cells: flags.append(f'{r}: not answered'); continue
            f, fl = check(r, p, cells[r]); f['_path'] = p; frames[r] = f; flags += fl
    return write_read(name, layout, outdir, frames, flags, cost)


def write_read(name, layout, outdir, frames, flags, cost):
    arcs = derive(frames, flags)
    overlay(frames, arcs, flags, os.path.join(outdir, f'{name}-overlay.jpg'), name)
    for f in frames.values(): f.pop('_path', None)
    rnd = lambda o: [round(v, 1) for v in o] if isinstance(o, list) and o and isinstance(o[0], float) else o
    for f in frames.values():
        f['points'] = {k: rnd(v) for k, v in f['points'].items()}
        for it in f['items']:
            for k in list(it): it[k] = [[round(v, 1) for v in c] for c in it[k]] if k == 'glow' else rnd(it[k])
    json.dump({'v': 1, 'set': name, 'layout': layout, 'frames': frames, 'arcs': arcs, 'checks': {'ok': not flags, 'flags': flags}, 'cost': round(cost, 4)},
              open(os.path.join(outdir, f'{name}.fx.json'), 'w'), indent=1, default=float)
    n_pts = sum(len([k for k in f['points'] if not k.startswith('_')]) for f in frames.values())
    n_fb = sum(len(f['points'].get('_fallback', [])) for f in frames.values())
    print(f'{name}: {len(frames)} frames, {n_pts} points ({n_fb} fallback), {sum(len(f["items"]) for f in frames.values())} items, {len(arcs)} arcs ({sum(a["trail"] for a in arcs.values())} trails), {len(flags)} flags, ${cost:.4f}', flush=True)
    return cost


if __name__ == '__main__':
    if sys.argv[1] == '--resnap':
        for sp in sys.argv[3:]: resnap(sys.argv[2], sp)
        sys.exit(0)
    outdir, specs = sys.argv[1], sys.argv[2:]
    os.makedirs(outdir, exist_ok=True)
    with ThreadPoolExecutor(int(os.environ.get('READS', 3))) as ex:
        total = sum(ex.map(lambda s: run(s, outdir), specs))
    print(f'total ${total:.4f}')
