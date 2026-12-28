"""raw/page -> raw/out: the pictures packed into a dozen scripts, for the artifact. python3 mock/bundle.py"""
import base64, glob, json, os, shutil
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); O = 'raw/out/'; shutil.rmtree(O, ignore_errors=True); os.makedirs(O + 'i')
for f in ('style.css', 'data.js', 'mw.woff2', 'i/ground.webp', 'i/bar.webp', 'i/strip-gold.webp'): shutil.copy('raw/page/' + f, O + f)
L = sorted(f for f in glob.glob('raw/page/i/*.webp') if os.path.basename(f) not in ('ground.webp', 'bar.webp', 'strip-gold.webp')); sheet = [f for f in L if os.path.exists(f[:-5] + '-f.webp')]; small = [f for f in L if f not in sheet]
def pack(name, F): open(O + name, 'w').write('Object.assign(window.A??={},' + json.dumps({os.path.basename(f)[:-5]: 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in F}) + ');')
S = [f'a{i}.js' for i in range(3)]; B = [f'b{i}.js' for i in range(7)]
for i, n in enumerate(S): pack(n, small[i::3])
for i, n in enumerate(B): pack(n, sheet[i::7])
g = open('raw/page/game.js').read(); n = g.count('src="i/${'); g = g.replace('src="i/${k}.webp"', 'src="${A[k]}"').replace('src="i/${u.pid}.webp"', 'src="${A[u.pid]??\'data:,\'}"').replace('url(i/ws-${kind}-${WORD[Math.floor(s) - 1]}${s % 1 ? \'-half\' : \'\'}.webp)', 'url(${A[`ws-${kind}-${WORD[Math.floor(s) - 1]}${s % 1 ? \'-half\' : \'\'}`]})'); assert 'i/$' not in g and 'i/ws' not in g, n
g += f"\nfor (const f of {json.dumps(B)}) {{ const s = document.createElement('script'); s.src = f; s.onload = () => {{ if (!busy && cur && A[cur.u.pid] && $('.sp img')?.src === 'data:,') draw(); }}; document.body.append(s); }}\n"; open(O + 'game.js', 'w').write(g)
h = open('raw/page/index.html').read().replace('<script src="data.js">', ''.join(f'<script src="{s}"></script>' for s in S) + '<script src="data.js">'); open(O + 'index.html', 'w').write(h)
F = [os.path.relpath(os.path.join(d, f), O) for d, _, x in os.walk(O) for f in x]; print(len(F), 'files', sum(os.path.getsize(O + f) for f in F) >> 20, 'MB')
