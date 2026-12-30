"""Step 5. Haiku sees each piece of a room move: python3 -B sway3.py ROOM..  bends it as the game's shader does (E-0744 swayplay.js mode 2) at three moments, in the room's own wind (half as hard again, to be safe); what is BAD hangs still: raw/cut/<room>-still.json, and the room is cut again.
  -> raw/cut/<room>.seen {piece: verdict}"""
import os, sys, json, io, base64; import numpy as np; from PIL import Image; from scipy import ndimage as nd; from concurrent.futures import ThreadPoolExecutor as X
H = os.path.dirname(os.path.abspath(__file__)); A, sys.argv = sys.argv[1:], sys.argv[:1]; sys.path.insert(0, H + '/../../tools'); from art_vision import read_haiku
im = lambda s: Image.open(io.BytesIO(base64.b64decode(s.split(',', 1)[1])))
def waved(p, amp, t, bx):
    """the piece on the window bx of the room, premultiplied"""
    b = p['box']; T = np.asarray(im(p['src']).convert('RGBA')).astype(np.float32); T[..., :3] *= T[..., 3:] / 255; w = np.asarray(im(p['w']).convert('RGB')).astype(np.float32) / 255; yy, xx = np.mgrid[bx[1]:bx[3], bx[0]:bx[2]].astype(np.float32); qx, qy = xx.copy(), yy.copy(); dx, dy = p['dir']; n = (-dy, dx); at = lambda a, x, y: nd.map_coordinates(a, [(y - b[1]) * a.shape[0] / (b[3] - b[1]), (x - b[0]) * a.shape[1] / (b[2] - b[0])], order=1, mode='nearest')
    for _ in range(5):
        r, g = at(w[..., 0], qx, qy), at(w[..., 1], qx, qy); a = p['k'] * 6.2832 * g - t; o = p['A'] * amp * r ** .8 * (np.sin(a) + .35 * np.sin(a * 1.9 + 1.3)); s = p['A'] * amp * (.35 * r * np.cos(a + .6) - .2 * r); qx, qy = xx - n[0] * o - dx * s, yy - n[1] * o - dy * s
    I = [(qy - b[1]) * T.shape[0] / (b[3] - b[1]), (qx - b[0]) * T.shape[1] / (b[2] - b[0])]; return np.dstack([nd.map_coordinates(T[..., k], I, order=1, mode='constant') for k in range(4)])
ASK = 'A painted game place at three moments, side by side. The hanging cloth in it (%s) sways a little in the wind; everything else stands still. Would a player notice anything wrong with it: a piece of wall, wood or rope that bends along, a part of the cloth torn off and left behind, a gap, a double edge? Compare the three. Answer GOOD, SMALL (seen only close up) or BAD (anybody sees it), then where, in at most 15 words.'
def go(r):
    J = json.load(open(f'{H}/raw/cut/{r}.json')); W, HH = J['size']; amp = max(.35, J.get('wind') or 0) * 1.5; pl = np.asarray(im(J['plate']).convert('RGBA')).astype(np.float32); pl = pl[..., :3] * pl[..., 3:] / 255 + np.array([150, 175, 195]) * (1 - pl[..., 3:] / 255); ov = J.get('over'); Q = []
    for i, p in enumerate(J['parts']):
        b = p['box']; n = max(1, round((b[2] - b[0]) / 620))
        for k in range(n):
            x0, x1 = b[0] + (b[2] - b[0]) * k // n, b[0] + (b[2] - b[0]) * (k + 1) // n; bx = [max(0, x0 - 40), max(0, b[1] - 40), min(W, x1 + 40), min(HH, b[3] + 40)]; F = []
            for t in (0, 2.1, 4.2):
                o = pl[bx[1]:bx[3], bx[0]:bx[2]].copy()
                for q in J['parts']:
                    if q['box'][0] < bx[2] and q['box'][2] > bx[0] and q['box'][1] < bx[3] and q['box'][3] > bx[1]: l = waved(q, amp, t, bx); o = l[..., :3] + o * (1 - l[..., 3:] / 255)
                if ov: z = np.zeros((HH, W, 4), np.float32); c = ov['box']; z[c[1]:c[3], c[0]:c[2]] = np.asarray(im(ov['src']).convert('RGBA').resize((c[2] - c[0], c[3] - c[1]))); z = z[bx[1]:bx[3], bx[0]:bx[2]]; o = z[..., :3] * z[..., 3:] / 255 + o * (1 - z[..., 3:] / 255)
                F.append(o.clip(0, 255).astype(np.uint8))
            w, h = F[0].shape[1], F[0].shape[0]; S = Image.new('RGB', (w * 3 + 20, h), '#fff'); [S.paste(Image.fromarray(f), (j * (w + 10), 0)) for j, f in enumerate(F)]; s = min(1540 / S.width, 1100 / S.height, 3); f = f'{H}/raw/tmp/{r}-s{i}-{k}.jpg'; S.resize((round(S.width * s), round(S.height * s)), Image.LANCZOS).save(f, quality=93); Q.append((i, f, ASK % ', '.join(p['names'])))
    with X(4) as ex: V = list(ex.map(lambda q: read_haiku([q[1]], q[2], 'You look at pictures strictly and honestly.').replace('*', '').strip().replace('\n', ' ')[:170], Q))
    bad = sorted({n for (i, _, _), v in zip(Q, V) if v.upper().startswith('BAD') for n in J['parts'][i]['ns']}); json.dump([[J['parts'][i]['names'], v] for (i, _, _), v in zip(Q, V)], open(f'{H}/raw/cut/{r}.seen', 'w'), indent=1); f = f'{H}/raw/cut/{r}-still.json'; old = json.load(open(f)) if os.path.exists(f) else []
    if set(bad) - set(old): json.dump(sorted(set(old) | set(bad)), open(f, 'w')); os.system(f'python3 -B "{H}/cut.py" {r} > "{H}/raw/cut/{r}.log" 2>&1')
    return r, [v.split()[0].strip('.:,').upper() for v in V], [(J['parts'][i]['names'][0], v[:110]) for (i, _, _), v in zip(Q, V) if v.upper().startswith('BAD')]
if __name__ == '__main__':
    for r in A: print(*go(r), flush=True)
