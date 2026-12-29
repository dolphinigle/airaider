"""The tab "New ideas, shown": real marks from E-0738 raw/data on real pictures, and what the game does with each. python3 -B demo.py -> i/d-*.webp, demo.json (build.py puts it in the page)"""
import sys, glob, json, os
X = glob.glob('/mnt/work/airaider/4/experiments/E-0738-*')[0]; OUT = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, X); os.chdir(X)
from pairs import *; from scipy import ndimage as N
J = lambda u: json.load(open(f'{DATA}/{u}.json')); O = {}
def pic(u, n, key): im = load(u)[0][n]['im']; im.save(f'{OUT}/i/d-{key}.webp', quality=92); return [f'i/d-{key}.webp', *im.size]
r = lambda p: [round(v, 1) for v in p]
u = 'wolfkin-man--smithing-4'; D = J(u); t = D['sameHand']['thing']; s = pair(u)['work']['shift']; O['anvil'] = dict(a=pic(u, 'work', 'wa'), b=pic(u, 'work-b', 'wb'), pa=r(t['work']), pb=r(t['work-b']), today=s, now=r([t['work'][i] - t['work-b'][i] for i in (0, 1)]), name=t['name'])
u = 'orc-man--intimidation-7'; f = J(u)['frames']['idle']; O['sword'] = dict(a=pic(u, 'idle', 'sword'), p=[r(f['items'][0]['rests'])])
u = 'catkin-man--fae-1'; f = J(u)['frames']['idle']; O['jug'] = dict(a=pic(u, 'idle', 'jug'), p=[r(i['emit']) for i in f['items']])
u = 'northerner-woman--two-handed-graceful-2'; f = J(u)['frames']['sad']; O['tears'] = dict(a=pic(u, 'sad', 'tears'), p=[r(e) for e in f['shut']])
u = 'northerner-woman--thrall-melee-1'; f = J(u)['frames']['angry']; O['angry'] = dict(a=pic(u, 'angry', 'angry'), p=[r(f['contact']['at'])], word=f['contact']['flies'])
u = 'westerner-woman--leadership-4'; f = J(u)['frames']['work-b']; O['suds'] = dict(a=pic(u, 'work-b', 'suds'), p=[r(f['contact']['at'])], word=f['contact']['flies'])
u = 'wolfkin-woman--cooking-6'; im = load(u)[0]['surprised']['im']; a = np.asarray(im).copy(); l, k = N.label(a[..., 3] > 40, np.ones((3, 3))); z = np.bincount(l.ravel()); z[0] = 0; big = int(z.argmax()); near = N.distance_transform_edt(l == 0, return_indices=True)[1]; L = l[near[0], near[1]]; body = a.copy(); body[L != big] = 0; Image.fromarray(body).save(f'{OUT}/i/d-air.webp', quality=92); P = []
for i in np.argsort(z)[::-1][1:]:
    if z[i] < 25: continue
    c = a.copy(); c[L != i] = 0; m = Image.fromarray(c); b = m.getbbox(); m.crop(b).save(f'{OUT}/i/d-air{len(P)}.webp', quality=92); P.append([f'i/d-air{len(P)}.webp', *b])
O['air'] = dict(a=['i/d-air.webp', *im.size], pieces=P)
json.dump(O, open(OUT + '/demo.json', 'w')); print({k: {a: b for a, b in v.items() if a != 'pieces'} for k, v in O.items()}, len(P))
