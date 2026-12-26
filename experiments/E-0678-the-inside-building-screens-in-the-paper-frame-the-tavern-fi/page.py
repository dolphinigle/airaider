"""The page: python3 page.py -> raw/page/"""
import os, shutil
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('raw/page', exist_ok=True); shutil.copy('page.html', 'raw/page/index.html')
B = 'halls warehouse broker prison museum torture pit training warroom gate messhall bathhouse laundry infirmary commonroom thrallmess discipline captiveyard tavern dormitory'.split()
for f in (*(f'art-{b}.js' for b in B), 'inside.html', 'hall.html', 'halls.js', 'art.js', 'buildings.js', 'frame.css', 'glow.js', 'spectral.woff2'): shutil.copy('mock/play/' + f, 'raw/page/')
print(sorted(os.listdir('raw/page')))
