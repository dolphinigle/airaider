"""The page's folder: python3 mock/pack.py -> raw/out/ (index.html, style.css, map.js, data.js, mw.woff2, i/*.webp), published as it is"""
import glob, os, re, shutil; os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); O = 'raw/out/'; shutil.rmtree(O, ignore_errors=True); os.makedirs(O + 'i')
for f in glob.glob('mock/play/*') + ['raw/page/data.js', 'raw/page/mw.woff2']: shutil.copy(f, O)
for f in glob.glob('raw/page/i/*'):
    if not re.search(r'/(h-embassy|pen|back)\.webp', f): shutil.copy(f, O + 'i/')
print(len(glob.glob(O + 'i/*')) + 5, 'files', sum(os.path.getsize(f) for f in glob.glob(O + '**', recursive=True) if os.path.isfile(f)) >> 10, 'KB')
