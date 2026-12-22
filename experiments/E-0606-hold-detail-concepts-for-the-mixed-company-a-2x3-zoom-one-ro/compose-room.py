# E-0606 detail 11 (pt 1908): compose9.py for any room: python3 compose-room.py <room id> <foreground id> <workers sheet id> <tag> <worker centres, comma-separated>
# The room image raw/pics/<room>.png, its foreground raw/parts/<fore>-keyed.png (show8.py), the workers' magenta sheet raw/parts/<sheet>-keyed.png
# (cut-parts.py: three columns, two frames each, found by the alpha's gaps); the shared T3 facade (F2), stairs, walkway, decorations and rail
# as in the Smithy's demo. Only the recess shadow of the depth effects (pt 1908), softer: 40% at the stone's edge over ~120 px.
# Writes raw/parts/layout-<tag>.json, raw/parts/demo-<tag>/ and raw/pics/stacked-<tag>.png. Derived from compose9.py by a text patch.
import json, os, sys, numpy as np
ROOM, FORE, SHEET, TAG = sys.argv[1:5]; WX = [int(v) for v in sys.argv[5].split(',')]
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); P = f'{here}/raw/parts'; out = f'{P}/demo-{TAG}'; os.makedirs(out, exist_ok=True)
im = lambda n: Image.open(f'{P}/{n}.png').convert('RGBA')
def save(img, name, s=1.0):
    if s != 1.0: img = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    img.save(f'{out}/{name}.png', optimize=True); return img
# facade (F2): its opening x 82-1583 at mid height, the arch's underside 84 px from the top at the crown (measured); the room image
# fills the opening with MARGIN px to spare on each side, hidden under the piers, which the parallax uses
TIER = os.environ.get('TIER', 'T3')  # pt 1914: the shared pieces at the room's own tier (T4: the Q1-Q3 sheets)
T = dict(T3=dict(fac='F2', open=(82, 1583, 84), walk='P2-01', walk_s=1.0, rail='P2-00', rail_s=0.6, stairs='P3-00', stairs_s=0.8, d1='P3-01', d1_s=0.54, d2='P3-02', d2_s=0.6),
         T4=dict(fac='Q1', open=(131, 1540, 119), walk='Q2-01', walk_s=0.92, rail='Q2-00', rail_s=0.5, stairs='Q3-00', stairs_s=0.66, d1='Q3-01', d1_s=0.56, d2='Q3-02', d2_s=0.5))[TIER]
MARGIN = 16; OPEN_L, OPEN_R, CROWN = T['open']  # the facade's opening, measured on its keyed sheet
fac = Image.open(f'{P}/{T["fac"]}-keyed.png'); sf = (1672 - 2 * MARGIN) / (OPEN_R - OPEN_L); fac = save(fac, 'facade', sf)
RX = round(OPEN_L * sf) - MARGIN; RY = round(CROWN * sf)  # the room's top-left in the world; its top edge at the arch's crown
STAIR_EXTRA = 0
W = fac.width + STAIR_EXTRA
YW = RY + 941 - 70            # walkway top (it covers the room floor's front 70 px)
def tile(img, period, n):
    # a tileable stretch of n periods from the strip's middle: the length nudged so its two ends match best
    a = np.array(img).astype(float); W0 = a.shape[1]; x0 = W0 // 2 - round(n * period / 2)
    def err(L): return np.abs(a[:, x0:x0 + 8] - a[:, x0 + L:x0 + L + 8]).mean()
    L = min(range(round(n * period) - 6, round(n * period) + 7), key=err)
    return Image.fromarray(a[:, x0:x0 + L].astype(np.uint8))
def period(img, lo=40, hi=400):  # the strip's repeat, by autocorrelation of its column means (as P2's 143 and 112.4 were found)
    a = np.array(img).astype(float); v = (a[..., :3].mean(2) * (a[..., 3] > 0)).mean(0); v = v - v.mean()
    return max(range(lo, hi), key=lambda L: (v[:-L] * v[L:]).mean())
def strip(name):
    img = im(name); per, n = {'P2-01': (143.0, 10), 'P2-00': (112.4, 12)}.get(name, (None, None))
    if per is None: per = float(period(img)); n = max(2, int(img.width * 0.6 // per))
    return tile(img, per, n)
walk = save(strip(T['walk']), 'walkway', T['walk_s'])
rail = save(strip(T['rail']), 'rail', T['rail_s'])
H = YW + walk.height
BG = (29, 26, 23)  # the dark stone behind everything: the wall below the walkway in the game
FEET_W = YW + 55              # walkers' feet on the walkway's top surface
FEET_R = RY + 941 - 105       # workers' feet on the room floor, just behind the walkway's top lip
items = {k: [] for k in ['room', 'workers', 'fore', 'facade', 'stairs', 'walkway', 'decor', 'rail']}
def shadow(layer, cx, y, w): items[layer].append(dict(shadow=1, x=round(cx - w / 2), y=round(y - w * 0.09), w=round(w), h=round(w * 0.18)))
def put(layer, name, img, x, y, **kw): items[layer].append(dict(src=f'{name}.png', x=round(x), y=round(y), w=img.width, h=img.height, **kw))
Image.open(f'{here}/raw/pics/{ROOM}.png').resize((1672, 941), Image.LANCZOS).convert('RGB').save(f'{out}/room.jpg', quality=90)
items['room'].append(dict(src='room.jpg', x=RX, y=RY, w=1672, h=941))
# workers: each column's two frames cropped to one shared box, feet on one line (P4 keyed sheet, columns by x)
k4 = np.array(Image.open(f'{P}/{SHEET}-keyed.png')); a4 = k4[..., 3] > 40
if os.environ.get('SIL_DARK'):  # pts 1909-1910: the trained thralls are flat grey silhouettes; mid-grey vanished on the grey stone, so
    # every pixel of the sheet's one flat silhouette grey (about 120,120,120: measured, the commonest colourless tone) and its soft edge
    # is recoloured a dark slate, alpha kept; a piece touching its agent (the cane's tip) is caught too
    rgb = k4[..., :3].astype(int); sat = rgb.max(2) - rgb.min(2); v = rgb.mean(2)
    sil = (k4[..., 3] > 0) & (sat < 14) & (np.abs(v - 121) < 16)
    from scipy import ndimage as _nd
    lab4, n4 = _nd.label(sil); keep = np.zeros_like(sil)
    for i, sl4 in enumerate(_nd.find_objects(lab4), 1):
        if (lab4[sl4] == i).sum() > 2500: keep[sl4] |= lab4[sl4] == i  # big flat regions only: not a grey glint on an agent
    keep = _nd.binary_dilation(keep, iterations=2) & (k4[..., 3] > 0) & (sat < 30)
    k4[..., :3][keep] = (52, 56, 66)
def runs(v, gap):  # spans of True in v, joined across gaps shorter than `gap`
    idx = np.where(v)[0]; out = []; s0 = idx[0]; p = idx[0]
    for i in idx[1:]:
        if i - p > gap: out.append((s0, p + 1)); s0 = i
        p = i
    out.append((s0, p + 1)); return out
spans = runs(a4.any(0), 8)  # occupied x spans, then join across the smallest gaps until one span per worker (an agent and the
while len(spans) > len(WX):  # silhouette beside it in the same piece are one column)
    g = min(range(len(spans) - 1), key=lambda i: spans[i + 1][0] - spans[i][1]); spans[g:g + 2] = [(spans[g][0], spans[g + 1][1])]
cols = [(x0 + 20, x1 - 20) for x0, x1 in spans]
occ = a4.sum(1); h3 = a4.shape[0] // 3; ysplit = h3 + int(np.argmin(occ[h3:2 * h3]))  # the emptiest row in the middle third
rows = [(0, ysplit), (ysplit, a4.shape[0])]
assert len(cols) == len(WX), cols
for c, (x0, x1) in enumerate(cols):
    fr = []
    for r, (y0, y1) in enumerate(rows):
        m = a4[y0:y1, x0 - 20:x1 + 20]; ys = np.where(m.any(1))[0]
        crop = k4[y0 + ys.min():y0 + ys.max() + 1, x0 - 20:x1 + 20]; fr.append(crop)
    h = max(f.shape[0] for f in fr)
    names = []
    for r, f in enumerate(fr):
        pad = np.zeros((h, f.shape[1], 4), np.uint8); pad[h - f.shape[0]:] = f
        if str(c) in os.environ.get('FLIP', '').split(','): pad = pad[:, ::-1].copy()  # a worker mirrored to face the other way (Claude's placement)
        img = save(Image.fromarray(pad), f'worker{c}{"ab"[r]}'); names.append(f'worker{c}{"ab"[r]}')
    shadow('workers', RX + WX[c], FEET_R - 4, img.width * 0.85)
    items['workers'].append(dict(frames=names, x=RX + WX[c] - img.width / 2, y=FEET_R - img.height, w=img.width, h=img.height))
for it in items['workers']: it['x'] = round(it['x']); it['y'] = round(it['y'])
# room foreground (F1f, pt 1902): drawn in the room image's own frame; its hung pieces stay where drawn (chains off the top edge),
# its low pieces are lifted, if need be, so their bases sit just above the band the walkway's top covers: they show whole
S5 = 0.8
from scipy import ndimage
fk = np.array(Image.open(f'{P}/{FORE}-keyed.png').convert('RGBA').resize((1672, 941), Image.LANCZOS))
lab, n = ndimage.label(ndimage.binary_dilation(fk[..., 3] > 40, iterations=4))
hung = fk.copy(); BASE = 941 - 36  # a low piece's base in room pixels (pt 1903: lower): its feet just behind the walkway's top, which covers the floor's front 70
for i, sl in enumerate(ndimage.find_objects(lab), 1):
    if sl[0].start < 941 // 2: continue  # hung pieces start near the top
    piece = fk[sl].copy(); piece[..., 3] = np.where(lab[sl] == i, piece[..., 3], 0); hung[sl][lab[sl] == i] = 0
    LS = float(os.environ.get('LOW_SCALE', 1))  # a low piece drawn too large may be scaled down about its base's centre (LOW_X: moved to a centre of Claude's choosing)
    if LS != 1:
        pim = Image.fromarray(piece); cx = float(os.environ.get('LOW_X', (sl[1].start + sl[1].stop) / 2)); pim = pim.resize((round(pim.width * LS), round(pim.height * LS)), Image.LANCZOS)
        piece = np.array(pim); sl = (slice(sl[0].stop - pim.height, sl[0].stop), slice(round(cx - pim.width / 2), round(cx - pim.width / 2) + pim.width))
    lift = max(0, sl[0].stop - BASE); img = save(Image.fromarray(piece), f'low{i}')
    shadow('fore', RX + (sl[1].start + sl[1].stop) / 2, RY + sl[0].stop - lift - 6, (sl[1].stop - sl[1].start) * 0.95)  # whole now, so a contact shadow as the decorations have (pt 1880's reason for none no longer holds)
    put('fore', f'low{i}', img, RX + sl[1].start, RY + sl[0].start - lift)
fore = save(Image.fromarray(hung), 'fore'); items['fore'].insert(0, dict(src='fore.png', x=RX, y=RY, w=1672, h=941))
put('facade', 'facade', fac, 0, 0)
st = save(im(T['stairs']), 'stairs', T['stairs_s']); put('stairs', 'stairs', st, W - st.width + 10, YW + 30 - st.height)
# walkway and rail tile across the world
for x in range(0, W, walk.width): put('walkway', 'walkway', walk, x, YW)
for x in range(0, W, rail.width): put('rail', 'rail', rail, x, YW + 112 - rail.height)
def same_box(names, out_names, s):
    # frames padded to one box: bottom-aligned, centred, so the feet stay on one line
    ims = [im(n) for n in names]; bw = max(i.width for i in ims); bh = max(i.height for i in ims)
    for i, o in zip(ims, out_names):
        c = Image.new('RGBA', (bw, bh), (0, 0, 0, 0)); c.alpha_composite(i, ((bw - i.width) // 2, bh - i.height)); last = save(c, o, s)
    return last.width, last.height
ww, wh = same_box(['P5-00', 'P5-01'], ['walkerA', 'walkerB'], S5)
items['walkway'].append(dict(shadow=1, x=round(ww * 0.15), y=round(FEET_W - 4 - ww * 0.06), w=round(ww * 0.7), h=round(ww * 0.12), walk=dict(from_=-ww, to=W, dur=16)))
items['walkway'].append(dict(frames=['walkerA', 'walkerB'], x=0, y=FEET_W - wh, w=ww, h=wh, walk=dict(from_=-ww, to=W, dur=16)))
DB = YW + 112 - 6  # pts 1903, 1905: decorations stand touching the rail from behind, their bases on its base line (the rail hides their feet and pot bottoms)
PALM_X = 230  # inside the demo's view (it crops the pan's 150 px at each side)
palm = save(im(T['d1']), 'palm', T['d1_s']); shadow('decor', PALM_X + palm.width / 2, DB - 4, palm.width * 0.7); put('decor', 'palm', palm, PALM_X, DB - palm.height)
rack = save(im(T['d2']), 'rack', T['d2_s']); shadow('decor', RX + int(os.environ.get('RACK_X', 1100)) + rack.width / 2, DB - 4, rack.width * 0.9); put('decor', 'rack', rack, RX + int(os.environ.get('RACK_X', 1100)), DB - rack.height)
# depth (pts 1903, 1905, Claude's from the survey): the facade's soft inner shadow on everything behind it (room, workers,
# foreground), so the room reads recessed behind the stone, inside the opening only
from PIL import ImageFilter
fa = np.array(fac)[..., 3] > 128; sm = np.zeros((H, W), bool); sm[:fa.shape[0], :fa.shape[1]] = fa
# an inner shadow by distance from the stone (the survey's ranges: top of its range and past it: 55% at the edge, fading over ~150 px, a sixth of the
# room's height; the stone shifted 12 px down first so the arch's shadow is the stronger, as light from above would cast)
sh = np.zeros_like(sm); sh[12:] = sm[:-12]; sh |= sm
d = ndimage.distance_transform_edt(~sh)
al = 0.40 * np.exp(-d / 120); al[sm] = 0; al[YW:] = 0
shade = Image.fromarray(np.dstack([np.full((H, W, 3), (14, 10, 8), np.uint8), (al * 255).astype(np.uint8)])); shade = save(shade, 'shade')
if os.environ.get('SHADE'):  # pt 1916: no recess shadow by default (the parallax is the depth); SHADE=1 brings the layer back
    items = {**{k: v for k, v in items.items() if k in ('room', 'workers', 'fore')}, 'shade': [dict(src='shade.png', x=0, y=0, w=W, h=H)], **{k: v for k, v in items.items() if k not in ('room', 'workers', 'fore')}}
NAMES = dict(room='Room image', workers='Workers', fore='Room foreground', shade='Recess shadow (depth)', facade='Facade', stairs='Stairs', walkway='Walkway + walkers', decor='Decorations', rail='Rail')
PX = dict(room=0.92, workers=0.94, fore=0.97)  # parallax shares (pt 1901)
PXW = PX  # the rail stays at 1: it stands on the walkway, so a faster rail would slide along it  # parallax: the share of the view's move each layer follows (1 = with the facade)
L = dict(W=W, H=H, tick=300, pan=150, bg='#%02x%02x%02x' % BG, layers=[dict(key=k, name=NAMES[k], px=PX.get(k, 1), pxw=PXW.get(k, 1), off=k in os.environ.get('HIDE', '').split(','), items=v) for k, v in items.items()])  # HIDE: layers shown off (pt 1913)
for l in L['layers']:
    for it in l['items']:
        if 'walk' in it: it['walk'] = {'from': it['walk'].pop('from_'), 'to': it['walk']['to'], 'dur': it['walk']['dur']}
json.dump(L, open(f'{P}/layout-{TAG}.json', 'w'), indent=1)
# the frozen moment: frame A, the walker between the anvil and the grindstone
canvas = Image.new('RGBA', (W, H), BG + (255,))
from PIL import ImageDraw, ImageFilter
def shadow_img(w, h):
    m = Image.new('L', (w * 2, h * 4), 0); ImageDraw.Draw(m).ellipse((w // 2, h * 3 // 2, w * 3 // 2, h * 5 // 2), fill=110)
    m = m.filter(ImageFilter.GaussianBlur(h / 3)); s = Image.new('RGBA', m.size, (0, 0, 0, 0)); s.putalpha(m); return s
for l in L['layers']:
    if l.get('off'): continue
    for it in l['items']:
        x = it['x'] + (RX + int(os.environ.get('WALKER_AT', 1000)) if 'walk' in it else 0)  # the walker's place in the frozen still
        if 'shadow' in it:
            img = shadow_img(it['w'], it['h']); canvas.alpha_composite(img, (x - it['w'] // 2, it['y'] - it['h'] * 3 // 2)); continue
        f = it['frames'][0] + '.png' if 'frames' in it else it['src']
        img = Image.open(f'{out}/{f}').convert('RGBA')
        canvas.alpha_composite(img, (x, it['y'])) if x >= 0 and x + img.width <= W and it['y'] >= 0 else canvas.paste(img, (x, it['y']), img)
canvas.convert('RGB').save(f'{here}/raw/pics/stacked-{TAG}.png')
print('world', W, H, 'room at', RX, RY, 'facade scale', round(sf, 3))
