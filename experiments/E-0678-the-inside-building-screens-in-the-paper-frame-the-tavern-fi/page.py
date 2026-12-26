"""The page: python3 page.py -> raw/page/"""
import os, shutil
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('raw/page', exist_ok=True); shutil.copy('page.html', 'raw/page/index.html')
B = 'halls market warehouse broker prison museum torture pit training warroom gate infirmary tavern dormitory'.split()
for f in (*(f'art-{b}.js' for b in B), 'inside.html', 'hall.html', 'market.html', 'halls.js', 'art.js', 'buildings.js', 'frame.css', 'glow.js', 'ups.js', 'costs.js', 'art-mats.js', 'spectral.woff2'): shutil.copy('mock/play/' + f, 'raw/page/')
print(sorted(os.listdir('raw/page')))
