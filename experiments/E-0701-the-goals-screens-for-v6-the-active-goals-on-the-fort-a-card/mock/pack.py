"""The mock as one page with its pictures inside: python3 mock/pack.py -> raw/out/index.html"""
import base64, json, os, re; os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); T = lambda f: open(f).read(); d = lambda f, m: f'data:{m};base64,' + base64.b64encode(open(f, 'rb').read()).decode()
U = {f[:-5]: d('raw/page/i/' + f, 'image/webp') for f in sorted(os.listdir('raw/page/i'))}; u = lambda s: re.sub(r'i/([\w-]+)\.webp', lambda m: U[m[1]], s)
css = T('mock/play/style.css').replace('url(i/ground.webp)', 'var(--pap)').replace('#g{position', '#g{--pap:url(' + U['ground'] + ');position').replace('mw.woff2', d('raw/page/mw.woff2', 'font/woff2'))
h = T('mock/play/index.html').replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>').replace('<script src="data.js"></script>', '<script>window.URLS=' + json.dumps(U) + ';\n' + T('raw/page/data.js') + '</script>').replace('<script src="game.js"></script>', '<script>' + T('mock/play/game.js') + '</script>')
os.makedirs('raw/out', exist_ok=True); open('raw/out/index.html', 'w').write(h); print(len(U), 'pictures', len(h) >> 10, 'KB')
