"""The mock as one page with its pictures inside: python3 mock/pack.py -> raw/out/index.html"""
import base64, json, os, re; os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); T = lambda f: open(f).read(); d = lambda f, m: f'data:{m};base64,' + base64.b64encode(open(f, 'rb').read()).decode()
U = {f[:-5]: d('raw/page/i/' + f, 'image/webp') for f in sorted(os.listdir('raw/page/i'))}
css = T('mock/play/style.css').replace('mw.woff2', d('raw/page/mw.woff2', 'font/woff2')); n = set(re.findall(r'i/([\w-]+)\.webp', css)); css = re.sub(r'i/([\w-]+)\.webp', lambda m: f'{U[m[1]]}', css)
h = T('mock/play/index.html').replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>').replace('<script src="game.js"></script>', '<script>window.URLS=' + json.dumps({k: v for k, v in U.items() if k not in n}) + '\n' + T('mock/play/game.js') + '</script>')
os.makedirs('raw/out', exist_ok=True); open('raw/out/index.html', 'w').write(h); print(len(U), 'pictures', len(h) >> 10, 'KB')
