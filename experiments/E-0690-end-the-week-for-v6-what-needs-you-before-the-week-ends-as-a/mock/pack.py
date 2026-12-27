"""The mock as one page: python3 mock/pack.py OUT.html (the pictures it uses inside it)"""
import base64, json, os, re, sys; O = os.path.abspath(sys.argv[1]); os.chdir(os.path.dirname(os.path.abspath(__file__)) + '/play'); T = lambda f: open(f).read(); d = lambda f, m: f'data:{m};base64,' + base64.b64encode(open(f, 'rb').read()).decode()
t = T('game.js') + T('data.js'); NO = re.compile(r'^(k-(?!survival)|w-(mood|quest)|b-(brewery|tailor|workshop)|f-z(ane|elda|eno|fenn|hodge|liss|ora)$|empty)'); URLS = {f[:-5]: d('i/' + f, 'image/webp') for f in sorted(os.listdir('i')) if not NO.match(f[:-5])}
css = re.sub(r'i/([\w-]+)\.webp', lambda m: URLS[m[1]], T('style.css')).replace('mw.woff2', d('mw.woff2', 'font/woff2'))
h = T('index.html').replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>').replace('<script src="data.js"></script>', '<script>window.URLS=' + json.dumps(URLS) + ';\n' + T('data.js') + '</script>').replace('<script src="game.js"></script>', '<script>' + T('game.js') + '</script>')
os.makedirs(os.path.dirname(O), exist_ok=True); open(O, 'w').write(h); print(len(URLS), 'pictures', len(h) >> 10, 'KB')
