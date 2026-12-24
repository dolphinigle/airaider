# Packs mock/ into one page: raw/page/index.html and art.js (the pictures inside). Writes only what changed
import base64, json, os
H = os.path.dirname(os.path.abspath(__file__)); M = H + '/mock/'; A = H + '/raw/art/'
def put(f, t):
    if not (os.path.exists(f) and open(f).read() == t): open(f, 'w').write(t); print('wrote', os.path.basename(f), len(t) // 1024, 'KB')
D = json.load(open(M + 'data.json'))
for u in D['units']: u['f'] = f"pk-{u.get('pid') or u['art'].replace('/', '--')}-f.webp"
put(H + '/raw/page/art.js', 'const ART = {\n' + ',\n'.join(f'{f!r}: "data:image/webp;base64,{base64.b64encode(open(A + f, "rb").read()).decode()}"' for f in sorted(os.listdir(A)) if f != 'room.webp') + '};\n')
js = open(M + 'app.js').read(); a = 'A = n => `raw/art/${n}`'; assert js.count(a) == 1
h = open(M + 'index.html').read().replace('<link rel="stylesheet" href="style.css">', '<style>' + open(M + 'style.css').read() + '</style>').replace('<script src="app.js"></script>', '<script src="art.js"></script><script>const DATA = ' + json.dumps(D, ensure_ascii=False) + ';\n' + js.replace(a, 'A = n => ART[n]') + '</script>')
put(H + '/raw/page/index.html', h)
