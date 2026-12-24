# Packs mock/ into one page, raw/page/index.html, its pictures inside
import base64, os, re
H = os.path.dirname(os.path.abspath(__file__)); M = H + '/mock/'; os.makedirs(H + '/raw/page', exist_ok=True)
uri = lambda f: f'data:image/{"jpeg" if f.endswith("jpg") else "webp"};base64,' + base64.b64encode(open(M + 'art/' + f, 'rb').read()).decode()
P = {f: uri(f) for f in sorted(os.listdir(M + 'art'))}
css = open(M + 'style.css').read().replace('url(art/wool.jpg)', f'url({P["wool.jpg"]})')
js = open(M + 'app.js').read(); a = 'A = n => `art/${n}`'; b = 'url(art/bg-${cap() ? \'pens\' : \'gate\'}.jpg)'; assert js.count(a) == 1 and js.count(b) == 1
js = js.replace(a, 'A = n => ART[n]').replace(b, "url(${A(`bg-${cap() ? 'pens' : 'gate'}.jpg`)})")
h = open(M + 'index.html').read().replace('<link rel="stylesheet" href="style.css">', f'<style>{css}</style>').replace('<script src="app.js"></script>', '<script>const ART = {\n' + ',\n'.join(f'{k!r}: "{v}"' for k, v in P.items()) + '};</script>\n<script>' + js + '</script>')
assert 'art/' not in re.sub(r'data:[^"\')]+', '', h); open(H + '/raw/page/index.html', 'w').write(h); print(len(h) // 1024, 'KB')
