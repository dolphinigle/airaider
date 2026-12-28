"""The page's folder: python3 mock/pack.py -> raw/out/ (index.html, style.css, map.js, book.js, data.js, a pack of pictures for each chapter p-*.js, mw.woff2, i/*.webp), published as it is"""
import glob, os, re, shutil; os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); O = 'raw/out/'; shutil.rmtree(O, ignore_errors=True); os.makedirs(O + 'i')
for f in glob.glob('mock/play/*') + [f for f in ('raw/page/big.js',) if os.path.exists(f)] + ['raw/page/data.js', 'raw/page/mw.woff2'] + [f'raw/page/p-{k}.js' for k in ('ui', 'map', 'goods', 'buildings', 'traits', 'items')] + glob.glob('raw/page/f-*.js'): shutil.copy(f, O)
for f in glob.glob('raw/page/i/*'):
    if not re.search(r'/(h-embassy|pen|back|mark-\w+)\.webp', f): shutil.copy(f, O + 'i/')
shutil.copytree('raw/page/m', O + 's'); os.path.isdir('raw/page/b') and shutil.copytree('raw/page/b', O + 'b'); os.makedirs(O + 'art'); from PIL import Image
for f in ('journal-left',): Image.open(f'raw/pics/{f}.png').convert('RGB').save(O + f'art/{f}.webp', quality=92, method=5)
print(len(glob.glob(O + 'i/*')), 'files', sum(os.path.getsize(f) for f in glob.glob(O + '**', recursive=True) if os.path.isfile(f)) >> 10, 'KB')
