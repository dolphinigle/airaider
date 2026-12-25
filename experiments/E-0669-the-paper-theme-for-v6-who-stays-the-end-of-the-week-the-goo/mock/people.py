"""Who stays: E-0650's forty newcomers (v5's own rolls) with v6 pictures, and the unit page's look taken out of E-0663 -> mock/play/{who.js, small.js, big-N.js, unit.css, unit.js, deco.js, strips.js, fonts}. Usage: people.py (needs E-0663 mock/art.py run once)"""
import base64, glob, json, os, re, shutil, sys
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); X = os.path.dirname(os.path.dirname(H)); U = glob.glob(X + '/E-0663*')[0]; M = json.load(open(glob.glob(X + '/E-0650*/mock/met.json')[0])); O = H + '/play/'; A = U + '/mock/play/art/'
s = open(U + '/mock/play/merc.html').read(); open(O + 'unit.css', 'w').write(re.search(r'<style>(.*?)</style>', s, re.S)[1]); j = s[s.index('const $ = (q'):s.index('const show = i =>')]; open(O + 'unit.js', 'w').write("// taken from E-0663's merc.html by people.py\nlet SYM = 4, PAT = '2';\n" + j)
open(O + 'unit.css', 'a').write('\n:root{--paper:' + re.search(r'--paper:(url\(data:image/jpeg;base64,[^)]*\))', open(U + '/mock/play/strokes.js').read())[1] + '}\n') # the paper itself
open(O + 'paper-ground.css', 'w').write(re.search(r':root\{--paper:url[^}]*\}', open(O + 'unit.css').read())[0].replace('--paper', '--ground'))
for f in ('deco.js', 'strips.js', 'sans.woff2', 'spectral.woff2'): shutil.copy(f'{U}/mock/play/{f}', O)
old = {p['n']: p for f, a, b in (('people', 15, -2), ('others', 15, -3)) for p in json.loads(open(f'{U}/mock/play/{f}.js').read()[a:b])}
W = [dict(u, kind=k) for k, n in (('recruit', 24), ('captive', 16)) for u in M[k][:n]]; new = []; used = {p['pid'] for p in old.values()}
for u in W:
    q = old.get(u['full']); q = q if q and ('thrall' in q['pid']) == (u['kind'] == 'captive') else None
    if q: u.update({k: q[k] for k in ('pid', 'f', 'z', 'pal', 'cm', 'body')})
    else: new.append(u)
sys.argv = ['art.py']; a = open(U + '/mock/art.py').read(); cwd = os.getcwd(); exec(compile(a[:a.index('for p in P:\n')].replace('__file__', repr(U + '/mock/art.py')).replace("P = json.load(open('mock/people.json')); M = len(P); P += json.load(open('mock/others.json'));", 'P = [];').replace("O = 'mock/play/art/'", f'O = {A!r}'), 'art', 'exec')) # its helpers: icon, edge, clean, faces, BA, PT, S, FX, V
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/play/'; A = U + '/mock/play/art/' # art.py's own H, O and A out of the way
_icon = icon; icon = lambda src, n: None if os.path.exists(A + n) else _icon(src, n)
for u in new:
    rg = f"{dict(catfolk='catkin').get(u['race'], u['race'])}-{u['gender']}"; cap = u['kind'] == 'captive'; st = [slug(n) for k, n in u['traits'] if k == 'style']; want = ['thrall-' + slug(u['main'])] if cap else (st + BA[u['main']]) if u['main'] in BA else [slug(u['main'])]
    L = [x for x in PT if x.startswith(rg + '--') and ('thrall' in x) == cap and x not in used and os.path.exists(f"{S}pics/{rg}/{x.split('--')[1]}.png")]; i = next((x for w in want for x in L if x.split('--')[1].rsplit('-', 1)[0] == w), None) or L[0]; used.add(i); u['pid'] = i; sk = i.split('--')[1]
    J = json.load(open(f'{FX}cut/{i}.json')); u['f'] = {k: v['box'] for k, v in J['frames'].items()}; u['z'] = J['size']; g = json.load(open(glob.glob(X + '/E-0564*/tables')[0] + f"/{rg}/rows/{sk.rsplit('-', 1)[0]}.json")); r = next(y for y in (g if isinstance(g, list) else g['rows']) if y['id'] == sk); u.update(cm=r['heightCm'], pal=[c for _, c in r['palette']], body=BODY.get(r['body'], r['body'].capitalize()))
    if not os.path.exists(f'{A}{i}.webp'): im = Image.open(f'{S}pics/{rg}/{sk}.png').convert('RGB'); im.crop((0, 0, edge(rg, sk), 1254)).save(f'{A}{i}.jpg', quality=86); Image.open(f'{FX}cut/{i}.png').convert('RGBA').save(f'{A}{i}.webp', quality=86, method=4)
    if not os.path.exists(f'{A}{i}-f.webp'): faces(rg, sk, edge(rg, sk), i)
need = {f'at-{a}.webp' for a in ('str', 'dex', 'int', 'cha', 'con')} | {f'sy-4-{k}.webp' for k in ('merc', 'captive')}
for u in W:
    for k, n in u['traits']: f = f'tr-{k}-{slug(n)}.webp'; os.path.exists(V + f'traits/{k}-{slug(n)}.png') and (icon(V + f'traits/{k}-{slug(n)}.png', f), need.add(f))
    for k in [x[0] for x in u['sk']] + [u['atk']['skill']]: icon(V + f'skills/{slug(k)}.png', f'sk-{slug(k)}.webp'); need.add(f'sk-{slug(k)}.webp')
    for k, n in (('race', u['race']), ('gender', u['gender'])): icon(V + f'traits/{k}-{slug(n)}.png', f'tr-{k}-{slug(n)}.webp'); need.add(f'tr-{k}-{slug(n)}.webp')
    need.add(u['pid'] + '-f.webp')
uri = lambda f: f'data:image/{"jpeg" if f.endswith("jpg") else "webp"};base64,' + base64.b64encode(open(A + f, 'rb').read()).decode(); pack = lambda n, L: open(O + n, 'w').write('Object.assign(window.ART ??= {}, ' + json.dumps({f: uri(f) for f in L}, indent=0) + ');\n')
W.sort(key=lambda u: -max(x[1] for x in u['sk'])); pack('small.js', sorted(need)); N = 8
for i in range(0, len(W), N): pack(f'big-{i // N}.js', [u['pid'] + x for u in W[i:i + N] for x in ('.jpg', '.webp')])
keep = ('full', 'race', 'gender', 'main', 'attr', 'sk', 'at', 'traits', 'atk', 'say', 'wk', 'kind', 'pid', 'f', 'z', 'pal', 'cm', 'body'); open(O + 'who.js', 'w').write('const PEOPLE = ' + json.dumps([{k: u.get(k) for k in keep} for u in W], ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(W), 'people,', len(new), 'new pictures:', [(u['full'], u['main'], u['pid']) for u in new]); print({f: os.path.getsize(O + f) // 1000 for f in os.listdir(O)}); print('drawings', sorted({f"{u['pid'].split('--')[0]}-{'captive' if u['kind'] == 'captive' else 'merc'}" for u in W if f"dc-{u['pid'].split('--')[0]}-{'captive' if u['kind'] == 'captive' else 'merc'}-1.webp" in open(O + 'deco.js').read()}))
