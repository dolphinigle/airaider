"""The page: python3 mock/assets.py; python3 page.py -> raw/page/"""
import os, shutil
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('raw/page', exist_ok=True); shutil.copy('page.html', 'raw/page/index.html')
for f in 'menu.html building.html goods.js art.js art-market.js art-mats.js costs.js ups.js frame.css paper-ground.css glow.js spectral.woff2'.split(): shutil.copy('mock/play/' + f, 'raw/page/')
print(sorted(os.listdir('raw/page')))
