"""What sways on people and enemies while they stand, in the game's files: python3 -B swaygame.py [ID ..]   (from swaycheck.py's raw/swaycut/<id>.json, only what passed the look)
  -> raw/game/sway/<id>.json {size, pieces: [{what, box, root, curve, reach, seconds, lag, behind, mode}]}, <id>.webp (the standing picture without them), <id>-1.webp .. (the pieces), <id>-1-move.webp (how each point moves). The shader to copy: swayplay.js."""
import sys, os, json, glob, io, base64, re; from PIL import Image; from concurrent.futures import ProcessPoolExecutor as X
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/raw/game/sway'; os.makedirs(O, exist_ok=True); im = lambda s: Image.open(io.BytesIO(base64.b64decode(s.split(',', 1)[1])))
def one(u):
    d = json.load(open(f'{H}/raw/swaycut/{u}.json')); P = []
    if not d['parts']: return u, 0
    im(d['plate']).convert('RGBA').save(f'{O}/{u}.webp', quality=95, method=4, exact=True)
    for i, p in enumerate(d['parts'], 1):
        im(p['src']).convert('RGBA').save(f'{O}/{u}-{i}.webp', quality=95, method=4, exact=True); im(p['w']).convert('RGB').save(f'{O}/{u}-{i}-move.webp', lossless=True, method=4)
        P.append({'what': p.get('name') or ', '.join(p.get('names', [])), 'box': p['box'], 'root': p.get('root'), 'curve': p.get('curve'), 'reach': p['A'], 'seconds': p.get('T'), 'lag': p.get('lag'), 'mode': p['mode'], **({'behind': True} if p.get('z', 0) < 0 else {})})
    json.dump({'size': d['size'], 'pieces': P}, open(f'{O}/{u}.json', 'w'), ensure_ascii=False, separators=(',', ':')); return u, len(P)
if __name__ == '__main__':
    U = sys.argv[1:] or sorted(os.path.basename(f)[:-5] for f in glob.glob(H + '/raw/swaycut/*.json'))
    with X(3) as ex: R = list(ex.map(one, U, chunksize=8))
    print(len(R), 'people,', sum(n > 0 for _, n in R), 'with something that sways,', sum(n for _, n in R), 'pieces')
