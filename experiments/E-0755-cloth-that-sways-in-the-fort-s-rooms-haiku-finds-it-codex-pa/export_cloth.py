"""Into the game: python3 -B export_cloth.py fort|quest ROOM..  cuts again at WebP 95 (raw/cut95) and writes v6/fort/cloth or v6/quests/cloth: <room>.webp (the room without its cloth, same size, same openings), <room>-1.webp .. (the pieces), <room>-1-move.webp (red: how far it moves, green: how far along it lies), <room>-over.webp (what stands before the cloth), and cloth.json (written new from all rooms there)"""
import os, sys, json, io, base64, glob; from concurrent.futures import ThreadPoolExecutor as X
H = os.path.dirname(os.path.abspath(__file__)); SET, R = sys.argv[1], sys.argv[2:]; os.makedirs(H + '/raw/cut95', exist_ok=True); O = os.path.realpath(H + '/../../v6/fort') + ('' if SET == 'fort' else '/../quests'); O = os.path.realpath(O) + '/cloth'; os.makedirs(O, exist_ok=True)
from PIL import Image
raw = lambda s: base64.b64decode(s.split(',', 1)[1])
def one(r):
    e = {**os.environ, 'SET': SET, 'WEBPQ': '95', 'OUTDIR': 'cut95'}; import subprocess; p = subprocess.run(['python3', '-B', H + '/cut.py', r], env=e, capture_output=True, text=True)
    if p.returncode: return r, 'FAILED ' + p.stderr[-200:]
    d = json.load(open(f'{H}/raw/cut95/{r}.json'))
    if not d['parts']: return r, 'nothing moves'
    open(f'{O}/{r}.webp', 'wb').write(raw(d['plate'])); P = []
    for i, t in enumerate(d['parts'], 1): open(f'{O}/{r}-{i}.webp', 'wb').write(raw(t['src'])); Image.open(io.BytesIO(raw(t['w']))).convert('RGB').save(f'{O}/{r}-{i}-move.webp', lossless=True, method=6); P.append(dict(what=', '.join(t['names']), box=t['box'], reach=t['A'], waves=t['k'], speed=t['sp']))
    if 'over' in d: open(f'{O}/{r}-over.webp', 'wb').write(raw(d['over']['src']))
    json.dump(dict(size=d['size'], wind=d['wind'], pieces=P, **({'over': d['over']['box']} if 'over' in d else {})), open(f'{H}/raw/cut95/{r}.meta', 'w')); os.remove(f'{H}/raw/cut95/{r}.json'); return r, len(P)
with X(2) as ex: [print(*t, flush=True) for t in ex.map(one, R)]
M = {os.path.basename(f)[:-5]: json.load(open(f)) for f in sorted(glob.glob(H + '/raw/cut95/*.meta')) if os.path.exists(f'{O}/{os.path.basename(f)[:-5]}.webp')}
json.dump({'what': 'Cloth that sways in a room. Draw <room>.webp in place of the room, then its pieces <room>-1.webp .. each in its box, bent by a wave (airaider docs/design/particles.md, "What sways"; the shader to copy: E-0744 swayplay.js, mode 2), then <room>-over.webp in its box. -move.webp: red = how far a point moves, green = how far along the cloth it lies. reach: pixels at wind 1. wind: 0 none, .35 faint, .65 light, 1 breeze, 1.7 strong.', 'rooms': M}, open(O + '/cloth.json', 'w'), indent=1); print('ALLDONE', len(M))
