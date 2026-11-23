# E-0389: pack the demo's sprites (the game's own frames at half size), the blade masks and the anchors into assets.js.
# Blade masks: two anchor points a frame (hilt, tip; placed by Claude reading the frames, standing in for a vision-model pass)
# plus a metal-colour filter (low saturation, bright) inside a 7 px capsule between them.
import base64, io, json, math, colorsys, sys
from PIL import Image
U = '../../v5/public/img/units/'
ANCH = {'idle': ((265, 345), (503, 468)), 'idle-b': ((268, 330), (508, 468)), 'windup': ((275, 160), (315, 32)),
        'attack': ((560, 215), (785, 182)), 'hurt': ((318, 112), (240, 82))}
K = 0.5
def uri(im, fmt='WEBP', q=88):
    b = io.BytesIO(); im.save(b, fmt, quality=q) if fmt == 'WEBP' else im.save(b, fmt, optimize=True)
    return f"data:image/{fmt.lower()};base64," + base64.b64encode(b.getvalue()).decode()
def half(im): return im.resize((round(im.width * K), round(im.height * K)), Image.LANCZOS)
def mask(im, h, t):
    W, H = im.size; px = im.load(); m = Image.new('RGBA', (W, H), (255, 255, 255, 0)); mp = m.load()
    (hx, hy), (tx, ty) = h, t; L2 = (tx - hx) ** 2 + (ty - hy) ** 2
    for y in range(max(0, min(hy, ty) - 12), min(H, max(hy, ty) + 12)):
        for x in range(max(0, min(hx, tx) - 12), min(W, max(hx, tx) + 12)):
            u = max(0, min(1, ((x - hx) * (tx - hx) + (y - hy) * (ty - hy)) / L2))
            if math.hypot(x - (hx + u * (tx - hx)), y - (hy + u * (ty - hy))) > 7: continue
            r, g, b, a = px[x, y]
            if a < 128: continue
            _, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if s < 0.28 and v > 0.45: mp[x, y] = (255, 255, 255, 255)
    return m
out = {'merc': {}, 'mask': {}, 'anch': {}, 'foeA': {}, 'foeB': {}}
for k, (h, t) in ANCH.items():
    im = Image.open(U + f'westerner-man/single-weapon-{k}.webp').convert('RGBA')
    out['merc'][k] = uri(half(im)); out['mask'][k] = uri(half(mask(im, h, t)), 'PNG')
    out['anch'][k] = {'hilt': [h[0] * K, h[1] * K], 'tip': [t[0] * K, t[1] * K], 'w': im.width * K, 'h': im.height * K}
for k in ['idle', 'hurt', 'attack']:
    out['foeA'][k] = uri(half(Image.open(U + f'foes/humanoid-{k}.webp').convert('RGBA')))
    out['foeB'][k] = uri(half(Image.open(U + f'foes/undead-{k}.webp').convert('RGBA')))
s = 'const ASSETS = ' + json.dumps(out) + ';\n'
open('assets.js', 'w').write(s); print(len(s) // 1024, 'KB')
