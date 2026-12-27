"""The finished pieces of one tier, spring and winter (a snowy twin is the piece's name + w), for the game: python3 export.py <tier> | shared -> assets v6/fort/t<tier>/<piece>.webp and kit.json
kit.json (page units: a room is 1440 x 720, a column 1600, a storey 784):
  pieces: piece -> [width, height, ax, ay]; (ax, ay) is the point of the piece that sits on its place
  alive:  each roof's chimneys [x, y] and lit windows [x, y, glow]
  lips:   each roof's end brackets, how far each reaches (page4.html span: a roof is widened a hair so that its brackets stand on the outer wall)
  flags:  where the company's flag flies: a pole's tip [x, y, height] or a rod {rod: [x from, x to, y]}
  tall:   how high each thing in the yard stands
  front:  how far in front of the floor line the walkway's railing lies: upper storeys, ground floor, cellars
How the pieces go together: page4.html and docs/design/scene-art.md, "The fort's pieces"."""
import sys, os, json, re, shutil; import cut as C
O = C.H + '/raw/page/k'; A = os.path.realpath(C.H + '/../../../assets/v6/fort'); J = lambda n: json.load(open(f'{C.H}/raw/kit/{n}.json')); K = {**J('kit'), **J('kit3')}
PER = r'(edge-|wall-[ud]\d+$|lamp-|newel|rail-r|wrap-[12]$|crown-|slope-|vale-|stair-[0-2](-below)?$|curb-[a-e]w?$|deck-[a-e](w|-below)?$|yard-|cart|pal-(wide|gate)|fence|woodpile|(bush|clump|tuft)w?$)'; ALL = r'(decor-[01367]$|cloth|flag$|floor|rim-lip|heap-|tuft|turf-|bush|clump)'
def put(d, names, p='', extra={}):
    D = f'{A}/{d}'; os.makedirs(D, exist_ok=True); [os.remove(f'{D}/{x}') for x in os.listdir(D)]   # this script's own folder, written whole each time
    for n in names: shutil.copy(f'{O}/{p}{n}.webp', f'{D}/{n}.webp')
    json.dump({'pieces': {n: K[p+n] for n in names}, **extra}, open(f'{D}/kit.json', 'w'), indent=0); print(d, len(names), 'pieces', sum(os.path.getsize(f'{D}/{x}') for x in os.listdir(D))//2**20, 'MB')
if __name__ == '__main__':
    if sys.argv[1] == 'shared': put('shared', sorted(n for n in K if re.match(ALL, n) and os.path.exists(f'{O}/{n}.webp'))); [shutil.copy(f'{O}/{n}.webp', f'{A}/shared/{n}.webp') for n in ('ground3', 'land', 'landw')]; sys.exit()
    t = int(sys.argv[1]); p = f't{t}-'; h = open(C.H + '/page4.html').read(); own = lambda q: {k[3:]: v for k, v in J(q).items() if k.startswith(p)}
    YX = {5: {'pal-wide': 525, 'pal-gate': 541}}; assert "YX={5:{'pal-wide':525,'pal-gate':541}}" in h   # tier 5's wall and gate are long and low
    YH = json.loads(re.sub(r"([{,])'?([\w-]+)'?:", r'\1"\2":', re.search(r'const YH=(\{.*?\})', h)[1])); YT = json.loads(re.search(r'YT=(\[\[.*?\]\])', h)[1])[t-1]; R = [json.loads(x) for x in re.search(r'RO=f=>\(f\?(\[[\d,]+\]):(\[[\d,]+\])\)', h).groups()]
    names = sorted(n[3:] for n in K if n.startswith(p) and re.match(PER, n[3:]) and os.path.exists(f'{O}/{n}.webp')); left = sorted(n for n in K if n.startswith(p) and n[3:] not in names)
    put(f't{t}', names, p, {'alive': own('alive'), 'lips': own('lips'), 'flags': own('flags'), 'tall': {**YH, **YX.get(t, {}), **{f'yard-{i}': v for i, v in enumerate(YT)}}, 'front': {'above': R[0][t-1], 'ground': R[1][t-1], 'below': R[0][t-1]-(9 if t == 4 else 0)}}); print('  not sent:', left)
