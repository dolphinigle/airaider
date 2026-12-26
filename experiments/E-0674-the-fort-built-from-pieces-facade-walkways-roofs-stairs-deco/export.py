"""The finished pieces of one tier, spring and winter (a snowy twin is the piece's name + w), for the game: python3 export.py <tier> -> assets v6/fort/t<tier>/<piece>.webp and kit.json
kit.json: piece -> [width, height, ax, ay] in page units (a room is 1440 x 720, a column 1600, a storey 784; walls and outer walls are narrowed x 0.75 and stretched x 1.12 (page4.html WS, WT)); (ax, ay) is the point of the piece that sits on its place. alive: each roof's chimneys [x, y] and lit windows [x, y, glow]. How the pieces go together: page4.html (layout; RO = how far in front of the floor line each walkway's front edge and its railing lie) and docs/design/scene-art.md, "The fort's pieces"."""
import sys, os, json, re, shutil; import cut as C
O = C.H + '/raw/page/k'; A = os.path.realpath(C.H + '/../../../assets/v6/fort'); t = int(sys.argv[1]); K = {**json.load(open(C.H + '/raw/kit/kit.json')), **json.load(open(C.H + '/raw/kit/kit3.json'))}
PER = r'(edge-(u|d|f|deck|curb|rail-r)|wall-|lamp-|newel|rail-r|wrap-[12]$|crown-|slope-|vale-|stair-[0-5]$|curb-[a-e]w?$|deck-[a-e]w?$|yard-|cart|pal-(wide|gate)|fence|woodpile)'; ALL = r'(decor-[01367]$|cloth|flag$|floor|rim-lip|heap-|tuft|turf-|bush|clump)'
def put(d, names, extra={}):
    os.makedirs(f'{A}/{d}', exist_ok=True); k = {}; [os.remove(f'{A}/{d}/{x}') for x in os.listdir(f'{A}/{d}')]   # this script's own folder, written whole each time
    for n in names: f = ('t%d-' % t if t > 1 and d != 'shared' else '')+n; shutil.copy(f'{O}/{f}.webp', f'{A}/{d}/{n}.webp'); k[n] = K[f]
    json.dump({'pieces': k, **extra}, open(f'{A}/{d}/kit.json', 'w'), indent=0); print(d, len(k), 'pieces', sum(os.path.getsize(f'{A}/{d}/{x}') for x in os.listdir(f'{A}/{d}'))//2**10, 'KB')
if __name__ == '__main__':
    p = f't{t}-' if t > 1 else ''; put(f't{t}', sorted(n[len(p):] for n in K if n.startswith(p) and re.match(PER, n[len(p):]) and os.path.exists(f'{O}/{n}.webp')), {'alive': {k[len(p):]: v for k, v in json.load(open(C.H + '/raw/kit/alive.json')).items() if k.startswith(p) and (p or k[0] != 't')}})
    if t == 1: put('shared', sorted(n for n in K if re.match(ALL, n) and os.path.exists(f'{O}/{n}.webp'))); [shutil.copy(f'{O}/{n}.webp', f'{A}/shared/{n}.webp') for n in ('ground3', 'land', 'landw')]
