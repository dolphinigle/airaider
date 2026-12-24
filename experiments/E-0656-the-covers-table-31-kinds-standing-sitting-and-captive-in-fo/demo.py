# The ten-cover demo on the page's "Demo" tab: packs the art into <page folder>/img/d-*.webp and writes demo.html (markup + style + script), which build.py puts in. Motion and timing as E-0650's accepted mock.  python3 demo.py <page folder>
import json, os, sys, glob, numpy as np
from PIL import Image
from scipy import ndimage as N
H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0650-*')[0] + '/mock/art/'; O = sys.argv[1] + '/img/'
def person(s): # the grey sample figure's height on that very sheet = one person
    a = np.asarray(Image.open(f'{H}/raw/pics/{s}.png').convert('RGB')).astype(int); f = ~((a[..., 0] > 190) & (a[..., 2] > 190) & (a[..., 1] < 90)); x = int(np.argmin(f[:, 270:430].sum(0))) + 270; y = np.nonzero(f[:, :x].sum(1) > 6)[0]; return int(y[-1] - y[0] + 1)
R = 600
# version, kind, star, who is inside, name; five behind, five in front
L = [('standing', 'ranged', 5, 'elf-woman--bow-4', 'Ilyra'), ('caged', 'ranged', 3, 'southerner-man--thrall-melee-3', 'Jaro'), ('sitting', 'eastern-human', 4, 'easterner-man--frost-3', 'Renji'), ('tied', 'negotiation', 5, 'southerner-woman--thrall-leadership-3', 'Amara'), ('standing', 'catfolk', 3, 'catkin-woman--tailoring-4', 'Mirelle'),
     ('sitting', 'negotiation', 2, 'westerner-man--crafting-3', 'Osric'), ('tied', 'ranged', 4, 'elf-man--thrall-lore-3', 'Faelor'), ('standing', 'eastern-human', 2, 'easterner-man--lightning-3', 'Kaito'), ('caged', 'negotiation', 4, 'westerner-woman--thrall-magic-2', 'Odile'), ('sitting', 'ranged', 3, 'southerner-man--survival-4', 'Idris')]
def put(im, n): im.save(O + 'd-' + n + '.webp', quality=88, method=4); return round(im.height / R, 3)
S = {k: i for i, k in enumerate(('ranged', 'negotiation', 'catfolk', 'eastern-human'))}; seats = {}
def seat(k):
    import cut; a = np.asarray(Image.open(H + '/raw/pics/seats-demo.png').convert('RGB')); q = H + '/raw/key/seats-demo.npy'
    if not os.path.exists(q): v = cut.K.key(a.copy()); np.save(q, np.asarray(v[0] if isinstance(v, tuple) else v).astype('uint8'))
    v = np.load(q).copy(); w = v.shape[1]; l, _ = N.label(v[..., 3] > 60); z = np.bincount(l.ravel()); z[0] = 0; ids = sorted(np.argsort(z)[::-1][:4], key=lambda i: N.find_objects(l)[i - 1][1].start); v[l != ids[S[k]]] = 0; im = Image.fromarray(v, 'RGBA'); return im.crop(im.getbbox())
out = []
for i, (v, k, s, who, name) in enumerate(L):
    cap = v in ('caged', 'tied'); c = Image.open(f'{H}/raw/cut/{k}-{s}-{v}.webp'); e = dict(v=v, s=s, n=name, k=k, ch=round(put(c, f'{i}-cover') * R / person(f'{k}-{v}'), 3)); g = lambda p: Image.open(f'{H}/raw/open/{k}-{s}-{p}.webp')
    put(g('cloth' if v == 'caged' else 'fly-sitting' if v == 'sitting' else 'fly-standing'), f'{i}-fly')
    if v in ('standing', 'sitting'): put(g('thing-' + v), f'{i}-thing')
    if cap: put(g('burst' if v == 'caged' else 'snap'), f'{i}-bits')
    if v == 'sitting': put(seat(k), f'{i}-seat'); e['sh'] = {'ranged': .72, 'negotiation': .36, 'eastern-human': .13, 'catfolk': .17}[k] # as tall as it is under the sitter, a person = 1
    for f, n in (('5k', 'a'), ('0k', 'b')) if cap else (('7', 'a'), ('0', 'b')): Image.open(f'{X}{who}-{f}.webp').save(f'{O}d-{i}-{n}.webp', quality=88, method=4)
    out.append(e)
Image.open(X + 'bg-t3.jpg').convert('RGB').resize((1600, 900)).save(O + 'd-bg.webp', quality=82)
html = open(H + '/demo.tpl.html').read().replace('/*LIST*/[]', json.dumps(out)); open(H + '/demo.html', 'w').write(html); print(len(out), 'covers', [(e['v'], e['k'], e['s'], e['ch'], e.get('sh')) for e in out])
