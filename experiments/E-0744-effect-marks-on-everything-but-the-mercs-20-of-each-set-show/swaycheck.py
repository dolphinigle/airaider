"""The second look for what sways (D-1103 point 3901): cuts everybody (swaycut.py), bends each piece as the shader does, at three moments, and Haiku calls it GOOD, SMALL or BAD. What is BAD stays still: raw/a/still-<id>.json, which swaycut.py reads; then the person is cut once more without it.
  python3 -B swaycheck.py ID..   -> raw/a/seen-<id>.json {name: verdict}; raw/swaycut/<id>.json the finished pieces"""
import os, sys, json, io, base64, glob; import numpy as np; from PIL import Image; from scipy import ndimage as nd; from concurrent.futures import ThreadPoolExecutor as X
H = os.path.dirname(os.path.abspath(__file__)); sys.argv, A = sys.argv[:1], sys.argv[1:]; os.makedirs(H + '/raw/swaycut', exist_ok=True); import swaycut as C; from art_vision import read_haiku; TMP = H + '/raw/sway-tmp/tmp/sw/'; os.makedirs(TMP, exist_ok=True)
im = lambda s: Image.open(io.BytesIO(base64.b64decode(s.split(',', 1)[1])))
R = 80
def bent(p, size, swing):
    """swayplay.js mode 1: q = root + turned(p - root) by A * w^1.5 * swing(w along the piece)"""
    W, HH = size[0] + 2 * R, size[1] + 2 * R; b = p['box']; t = np.asarray(im(p['src']).convert('RGBA')).astype(np.float32); w = np.asarray(im(p['w']).convert('RGB')).astype(np.float32)[..., 0] / 255; t[..., :3] *= t[..., 3:] / 255; zx, zy = t.shape[1] / (b[2] - b[0]), t.shape[0] / (b[3] - b[1]); wx, wy = w.shape[1] / (b[2] - b[0]), w.shape[0] / (b[3] - b[1])
    yy, xx = np.mgrid[0:HH, 0:W].astype(np.float32); xx -= R; yy -= R; qx, qy = xx.copy(), yy.copy(); rx, ry = p['root']
    for _ in range(6):
        v = nd.map_coordinates(w, [(qy - b[1]) * wy, (qx - b[0]) * wx], order=1, mode='nearest'); th = -np.radians(p['A']) * v ** 1.5 * swing; dx, dy = xx - rx, yy - ry; qx = rx + np.cos(th) * dx - np.sin(th) * dy; qy = ry + np.sin(th) * dx + np.cos(th) * dy
    return np.dstack([nd.map_coordinates(t[..., k], [(qy - b[1]) * zy, (qx - b[0]) * zx], order=1, mode='constant') for k in range(4)])
def scene(d, swing):
    o = np.zeros((d['size'][1] + 2 * R, d['size'][0] + 2 * R, 3), np.float32) + (107, 96, 102); pl = np.asarray(im(d['plate']).convert('RGBA')).astype(np.float32); P = np.zeros(o.shape[:2] + (4,), np.float32); P[R:-R, R:-R] = np.dstack([pl[..., :3] * pl[..., 3:] / 255, pl[..., 3]])
    for l in [bent(p, d['size'], swing) for p in d['parts'] if p['z'] < 0] + [P] + [bent(p, d['size'], swing) for p in d['parts'] if p['z'] > 0]: o = l[..., :3] + o * (1 - l[..., 3:] / 255)
    return Image.fromarray(o.clip(0, 255).astype(np.uint8))
ASK = "The %s of a game character at three moments of a swing. The drawing has black outlines. Is the moving piece really the %s and nothing heavy like a chain, whole, and does it keep its black outline in all three? Or is a part of the body or of something else torn off with it, a line left behind, a gap opened? Answer GOOD, SMALL (a flaw one sees only close up) or BAD (anybody sees it) with the place in twelve words."
def safe(u):
    try: return check(u)
    except Exception as e: print('FAILED', u, repr(e)[:160], file=sys.stderr, flush=True); return u, {}
def check(u):
    d = C.cut(u); S = [scene(d, s) for s in (-1, 0, 1)] if d['parts'] else []; V = {}
    for k, p in enumerate(d['parts']):
        c = np.array(p['curve']) + R; m = 70; b = [int(max(0, c[:, 0].min() - m)), int(max(0, c[:, 1].min() - m)), int(min(S[0].width, c[:, 0].max() + m)), int(min(S[0].height, c[:, 1].max() + m))]; w, h = b[2] - b[0], b[3] - b[1]; I = Image.new('RGB', (w * 3 + 20, h), '#fff'); [I.paste(s.crop(b), (n * (w + 10), 0)) for n, s in enumerate(S)]; z = min(2, 1560 / I.width); f = f'{TMP}seen-{u}-{k}.png'; I.resize((int(I.width * z), int(I.height * z)), Image.LANCZOS).save(f)
        V[p['name']] = read_haiku([f], ASK % (p['name'], p['name']), 'You look at pictures strictly and honestly.').replace('*', '').strip()[:160]; os.remove(f)
    json.dump(V, open(f'{H}/raw/a/seen-{u}.json', 'w')); bad = [n for n, v in V.items() if v.upper().startswith('BAD')]
    if bad: f = f'{H}/raw/a/still-{u}.json'; old = json.load(open(f)) if os.path.exists(f) else []; json.dump(old + [[bool(os.environ.get('ONE')), n] for n in bad], open(f, 'w')); d = C.cut(u)
    json.dump(d, open(f'{H}/raw/swaycut/{u}.json', 'w')); return u, V
if __name__ == '__main__':
    import contextlib
    with X(int(os.environ.get('SLOTS', 3))) as ex:
        for u, V in ex.map(safe, A): print(u, {k: v[:60] for k, v in V.items()}, flush=True)
