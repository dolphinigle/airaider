"""Few files for the page online: python3 mock/pack.py -> raw/web/ (the pictures in JSON bundles, {path: base64})"""
import base64, glob, json, os, shutil
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); O, W = 'raw/out/', 'raw/web/'; os.makedirs(W + 'i', exist_ok=True)
b = lambda F: {f[len(O):]: base64.b64encode(open(f, 'rb').read()).decode() for f in F}; g = lambda d: sorted(glob.glob(O + d + '/*.webp'))
json.dump(b([f for f in g('i') if 'ground' not in f and 'fort' not in f and 'goals-menu' not in f and 'painted' not in f] + g('s')), open(W + 'small.json', 'w'))
for k in range(0, 106, 18): json.dump(b(g('l')[k:k + 18]), open(f'{W}large-{k // 18}.json', 'w'))
for f in ('i/ground.webp', 'i/fort-old.webp', 'i/goals-menu.webp', 'i/painted.webp', 'mw.woff2', 'index.html', 'style.css', 'data.js', 'game.js'): shutil.copy(O + f, W + f)
t = open(W + 'index.html').read().replace('<script src="data.js">', '<script>window.PACK=1</script><script src="data.js">'); open(W + 'index.html', 'w').write(t)
print([(f[len(W):], os.path.getsize(f) >> 10) for f in sorted(glob.glob(W + '**', recursive=True)) if os.path.isfile(f)])
