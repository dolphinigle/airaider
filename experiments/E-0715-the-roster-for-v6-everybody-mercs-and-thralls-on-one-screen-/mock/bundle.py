"""raw/page -> raw/out: the pictures packed into three scripts, for the artifact. python3 mock/bundle.py"""
import base64, glob, json, os, re, shutil; from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); O = 'raw/out/'; shutil.rmtree(O, ignore_errors=True); os.makedirs(O + 'i')
for f in ('style.css', 'data.js', 'paint.js', 'mw.woff2', 'i/ground.webp', 'i/bar.webp'): shutil.copy('raw/page/' + f, O + f)
for k in re.findall(r'data-p="([^"]+)"', open('raw/page/index.html').read()): Image.open(f'raw/pics/{k}.png').convert('RGB').save(f'raw/page/i/pt-{k}.webp', quality=93); shutil.copy(f'raw/page/i/pt-{k}.webp', O + 'i/')   # the paintings
L = sorted(f for f in glob.glob('raw/page/i/*.webp') if os.path.basename(f) not in ('ground.webp', 'bar.webp') and '/pt-' not in f); B = [f for f in L if re.search(r'/s\d+\.webp$', f)]; L = [f for f in L if f not in B]
def pack(n, F): open(O + n, 'w').write('Object.assign(window.A??={},' + json.dumps({os.path.basename(f)[:-5]: 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in F}) + ');')
for i in range(3): pack(f'p{i}.js', L[i::3]); pack(f's{i}.js', B[i::3])
g = open('raw/page/game.js').read(); a = g
g = g.replace('src="i/${k}.webp"', 'src="${A[k]}"').replace('src="i/${mark(u)}.webp"', 'src="${A[mark(u)]}"').replace("url(i/ws-${u.t ? 'thrall' : 'merc'}-${WORD[Math.floor(u.r) - 1]}${u.r % 1 ? '-half' : ''}.webp)", "url(${A[`ws-${u.t ? 'thrall' : 'merc'}-${WORD[Math.floor(u.r) - 1]}${u.r % 1 ? '-half' : ''}`]})")
g = g.replace('url(i/s${u.i}.webp)', 'url(${A[`s${u.i}`]??\'data:,\'})').replace('src="i/s${P.i}.webp"', 'src="${A[`s${P.i}`]??\'data:,\'}"')
g += "\nfor (let i = 0; i < 3; i++) { const s = document.createElement('script'); s.src = `s${i}.js`; s.onload = () => draw(1); document.body.append(s); }\n"
assert '"i/' not in g and '(i/' not in g; open(O + 'game.js', 'w').write(g)
open(O + 'index.html', 'w').write(open('raw/page/index.html').read().replace('<script src="data.js">', ''.join(f'<script src="p{i}.js"></script>' for i in range(3)) + '<script src="data.js">'))
print(sum(os.path.getsize(os.path.join(d, f)) for d, _, x in os.walk(O) for f in x) >> 10, 'KB')
