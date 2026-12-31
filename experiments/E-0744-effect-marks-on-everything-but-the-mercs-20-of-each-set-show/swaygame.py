"""What sways on people and enemies while they stand, in the game's files: python3 -B swaygame.py [ID ..]   (from swaycheck.py's raw/swaycut/<id>.json, only what passed the look)
  -> raw/game/sway/<id>.json {size, pieces: [{what, box, root, curve, reach, seconds, lag, behind, mode}]}, <id>.webp (the standing picture without them), <id>-1.webp .. (the pieces), <id>-1-move.webp (how each point moves). The shader to copy: swayplay.js."""
import sys, os, json, glob, io, base64, re; import numpy as np; from PIL import Image; from concurrent.futures import ProcessPoolExecutor as X
H = os.path.dirname(os.path.abspath(__file__)); ARG, sys.argv = sys.argv, sys.argv[:1]; sys.path.insert(0, H); from swaytail import idle; O = H + '/raw/game/sway'; os.makedirs(O, exist_ok=True); im = lambda s: Image.open(io.BytesIO(base64.b64decode(s.split(',', 1)[1])))
def small(p, wh):
    """the pieces are cut at twice the sprite's size (swaycut.py): back to the sprite's own, by premultiplied colour"""
    a = np.asarray(p).astype(np.float32); a[..., :3] *= a[..., 3:] / 255; a = np.dstack([np.asarray(Image.fromarray(a[..., k]).resize(wh, Image.BOX)) for k in range(4)]); a[..., :3] = np.where(a[..., 3:] > 0, a[..., :3] * 255 / np.maximum(a[..., 3:], 1e-3), 0); return Image.fromarray(a.round().clip(0, 255).astype(np.uint8), 'RGBA')
def one(u):
    d = json.load(open(f'{H}/raw/swaycut/{u}.json')); P = []; m = 0 if '--' in u else 8      # enemies and envoys: 8 clear pixels on every side, as their other pictures are packed
    if not d['parts']: return u, 0
    S = idle(u)[0].convert('RGBA'); k = d['size'][0] / S.width; assert abs(d['size'][1] / S.height - k) < .01, (u, d['size'], S.size); mv = lambda q: [round(v / k + m, 1) for v in q]
    pl = small(im(d['plate']).convert('RGBA'), S.size); a, o = np.asarray(pl).astype(int), np.asarray(S).astype(int); same = np.abs(np.dstack([a[..., :3] * a[..., 3:] / 255, a[..., 3]]) - np.dstack([o[..., :3] * o[..., 3:] / 255, o[..., 3]])).max(2) < 26; pl = Image.fromarray(np.where(same[..., None], o, a).astype(np.uint8), 'RGBA')      # untouched places: the sprite's own pixels
    b = Image.new('RGBA', (pl.width + 2 * m, pl.height + 2 * m)); b.paste(pl, (m, m)); b.save(f'{O}/{u}.webp', quality=95, method=4, exact=True)
    for i, p in enumerate(d['parts'], 1):
        x0, y0, x1, y1 = p['box']; q = im(p['src']).convert('RGBA'); f = q.width / (x1 - x0); wh = (max(1, round((x1 - x0) / k)), max(1, round((y1 - y0) / k)))
        small(q, wh).save(f'{O}/{u}-{i}.webp', quality=95, method=4, exact=True); im(p['w']).convert('RGB').resize(wh, Image.BILINEAR).save(f'{O}/{u}-{i}-move.webp', lossless=True, method=4)
        P.append({'what': p.get('name') or ', '.join(p.get('names', [])), 'box': mv(p['box']), 'root': mv(p['root']), 'curve': [mv(c) for c in p['curve']], 'reach': p['A'], 'seconds': p.get('T'), 'lag': p.get('lag'), 'mode': p['mode'], **({'behind': True} if p.get('z', 0) < 0 else {})})
    json.dump({'size': list(b.size), 'pieces': P}, open(f'{O}/{u}.json', 'w'), ensure_ascii=False, separators=(',', ':')); return u, len(P)
if __name__ == '__main__':
    U = ARG[1:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(H + '/raw/swaycut/*.json') if '/gen_' not in f)
    with X(3) as ex: R = list(ex.map(one, U, chunksize=8))
    print(len(R), 'people,', sum(n > 0 for _, n in R), 'with something that sways,', sum(n for _, n in R), 'pieces')
