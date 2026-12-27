"""The page's folder: python3 mock/pack.py -> raw/out/ (index.html, style.css, map.js, data.js, mw.woff2, i/*.webp), published as it is"""
import glob, os, re, shutil; os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); O = 'raw/out/'; shutil.rmtree(O, ignore_errors=True); os.makedirs(O + 'i')
for f in glob.glob('mock/play/*') + ['raw/page/data.js', 'raw/page/mw.woff2']: shutil.copy(f, O)
for f in glob.glob('raw/page/i/*'):
    if not re.search(r'/(h-embassy|pen|back|mark-\w+|b-(?!colosseum|gate|armory)[\w-]+)\.webp', f): shutil.copy(f, O + 'i/')
print(len(glob.glob(O + 'i/*')) + 5, 'files', sum(os.path.getsize(f) for f in glob.glob(O + '**', recursive=True) if os.path.isfile(f)) >> 10, 'KB')
# the same as one page with everything inside, for the artifact: raw/out/page.html
import base64, json; T = lambda f: open(O + f).read(); d = lambda f, m: f'data:{m};base64,' + base64.b64encode(open(O + f, 'rb').read()).decode(); U = {os.path.basename(f)[:-5]: d('i/' + os.path.basename(f), 'image/webp') for f in sorted(glob.glob(O + 'i/*.webp'))}
css = T('style.css').replace('mw.woff2', d('mw.woff2', 'font/woff2')); n = set(re.findall(r'i/([\w-]+)\.webp', css)); css = re.sub(r'i/([\w-]+)\.webp', lambda m: U[m[1]], css)
h = T('index.html').replace('<link rel="stylesheet" href="style.css">', '<style>' + css + '</style>').replace('<script src="data.js"></script><script src="map.js"></script>', '<script>window.URLS=' + json.dumps({k: v for k, v in U.items() if k not in n}) + '</script><script>' + T('data.js') + '</script><script>' + T('map.js') + '</script>')
open(O + 'page.html', 'w').write(h); print('page.html', len(h) >> 10, 'KB')
