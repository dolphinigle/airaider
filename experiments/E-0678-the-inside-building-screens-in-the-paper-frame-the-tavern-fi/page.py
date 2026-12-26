"""The page: python3 page.py -> raw/page/"""
import os, shutil
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('raw/page', exist_ok=True); shutil.copy('page.html', 'raw/page/index.html')
for f in ('inside.html', 'art.js', 'art-tavern.js', 'art-dormitory.js', 'buildings.js', 'frame.css', 'glow.js', 'spectral.woff2'): shutil.copy('mock/play/' + f, 'raw/page/')
print(sorted(os.listdir('raw/page')))
