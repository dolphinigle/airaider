# E-0398: keys the magenta out of the B and C images, measures every image in code (Claude never views them, D-1103 point 197), and
# packs them with the E-0395 sprites into assets.js for the demo page.
#   python3 -I build.py <this folder>      -> assets.js, checks.json, printed numbers
import base64, io, json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.abspath(sys.argv[1])
RAW = os.path.join(HERE, 'raw')
UNITS = os.path.join(HERE, '../../v5/public/img/units')
L3 = os.path.join(HERE, '../E-0393-enemy-sprite-sheets-third-layout-narrow-corpse-pile-battle-c/samples/frames')

def key(rgb):
    """Magenta to alpha: full key near #FF00FF, soft edge, despill (the pink fringe pulled back toward grey)."""
    a = rgb.astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = np.minimum(r, b) - g                       # how magenta a pixel is (0 grey or green, 255 pure magenta)
    alpha = np.clip((200 - m) / (200 - 90), 0, 1)  # m >= 200 gone, m <= 90 kept, a ramp between
    spill = np.clip(m, 0, None) * (alpha < 1) + np.clip(m - 40, 0, None) * (alpha >= 1) * 0.6
    r2, b2 = np.clip(r - spill, 0, 255), np.clip(b - spill, 0, 255)
    out = np.dstack([r2, g, b2, alpha * 255]).astype(np.uint8)
    return out, alpha, m

def bands(mask, h):
    """The share of keyed (transparent) pixels in the top 40%, the middle and the bottom 25%."""
    t, b = int(h * .4), int(h * .75)
    return [round(float(mask[:t].mean()), 3), round(float(mask[t:b].mean()), 3), round(float(mask[b:].mean()), 3)]

def busy(rgb):
    """Edge density by band (top 40%, middle, bottom 25%): a clear walking ground is calmer than the scenery behind it."""
    g = rgb.astype(np.float32).mean(axis=2)
    e = np.abs(np.diff(g, axis=1))[:-1] + np.abs(np.diff(g, axis=0))[:, :-1]
    h = e.shape[0]; t, b = int(h * .4), int(h * .75)
    return [round(float(e[:t].mean()), 1), round(float(e[t:b].mean()), 1), round(float(e[b:].mean()), 1)]

def uri(im, q=82):
    buf = io.BytesIO(); im.save(buf, 'WEBP', quality=q)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()

A, checks = {}, {}
for f in sorted(os.listdir(RAW)):
    if not f.endswith('.png'): continue
    id_ = f[:-4]
    rgb = np.array(Image.open(os.path.join(RAW, f)).convert('RGB'))
    h = rgb.shape[0]
    c = {'size': [rgb.shape[1], h], 'busy_top_mid_bottom': busy(rgb)}
    if id_.endswith('-B') or id_.endswith('-C'):
        rgba, alpha, m = key(rgb)
        gone = alpha < .5
        c['keyed_top_mid_bottom'] = bands(gone, h)
        c['keyed_all'] = round(float(gone.mean()), 3)
        edge = (alpha > 0) & (alpha < 1)
        c['soft_edge_px_share'] = round(float(edge.mean()), 4)
        kept = alpha >= 1
        c['pink_left_in_kept'] = round(float(((m > 40) & kept).sum() / max(kept.sum(), 1)), 4)  # pinkish pixels the key kept
        A[id_] = uri(Image.fromarray(rgba, 'RGBA'))
    else:
        A[id_] = uri(Image.fromarray(rgb, 'RGB'))
    checks[id_] = c
    print(id_, json.dumps(c))

# round 2 (point 201): every room is method B, so every image is keyed
RAW2 = os.path.join(HERE, 'raw2')
for f in sorted(os.listdir(RAW2)) if os.path.isdir(RAW2) else []:
    if not f.endswith('.png'): continue
    id_ = 'r2-' + f[:-4]
    rgb = np.array(Image.open(os.path.join(RAW2, f)).convert('RGB')); h = rgb.shape[0]
    rgba, alpha, m = key(rgb); gone = alpha < .5; kept = alpha >= 1
    c = {'size': [rgb.shape[1], h], 'busy_top_mid_bottom': busy(rgb), 'keyed_top_mid_bottom': bands(gone, h), 'keyed_all': round(float(gone.mean()), 3),
         'pink_left_in_kept': round(float(((m > 40) & kept).sum() / max(kept.sum(), 1)), 4),
         'keyed_at_edges_left_right': [round(float(gone[:, :8].mean()), 3), round(float(gone[:, -8:].mean()), 3)]}
    A[id_] = uri(Image.fromarray(rgba, 'RGBA')); checks[id_] = c
    print(id_, json.dumps(c))

def sprite(p, scale=.5):
    im = Image.open(p).convert('RGBA')
    return uri(im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS), 80)
SQUAD = {'brann': 'northerner-man/weapon-and-shield', 'lyse': 'elf-woman/bow', 'mira': 'catkin-woman/holy'}
for k, p in SQUAD.items():
    for fr in ('idle', 'walk', 'walk-b'):
        A[f'u-{k}-{fr}'] = sprite(os.path.join(UNITS, f'{p}-{fr}.webp'))
A['u-orc-idle'] = sprite(os.path.join(L3, 'greenskins-idle.webp'))
A['u-vamp-idle'] = sprite(os.path.join(UNITS, 'foes/type/vampires-idle.webp'))
A['u-orc-hurt'] = sprite(os.path.join(L3, 'greenskins-hurt.webp'))
A['u-vamp-hurt'] = sprite(os.path.join(UNITS, 'foes/type/vampires-hurt.webp'))
for k, p in SQUAD.items():
    for fr in ('attack', 'celebrate'):
        A[f'u-{k}-{fr}'] = sprite(os.path.join(UNITS, f'{p}-{fr}.webp'))
out = 'const A = ' + json.dumps(A) + ';\n'
open(os.path.join(HERE, 'assets.js'), 'w').write(out)
json.dump(checks, open(os.path.join(HERE, 'checks.json'), 'w'), indent=1)
print('ok', len(A), 'images', round(len(out) / 1e6, 2), 'MB')
