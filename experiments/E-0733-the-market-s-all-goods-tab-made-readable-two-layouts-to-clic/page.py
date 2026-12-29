"""python3 mock/build.py; python3 page.py -> airaider-splash/pages/better-screens/: the Market to click, and Morale and Terror with carved bars"""
import glob, os, shutil
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = '/mnt/work/airaider/airaider-splash/pages/better-screens/'; os.makedirs(O, exist_ok=True)
for f in 'menu.html building.html goods.js art.js art-market.js art-mats.js costs.js ups.js frame.css paper-ground.css glow.js spectral.woff2 fort.html fort.webp art-rim.js'.split(): shutil.copy('mock/play/' + f, O)
R = glob.glob('../E-0732-*')[0] + '/raw/pics/'; C = '../../docs/img/concept-art/screens/'
for k, new, old in (('mood-1', 'bar-mood-1', 'mood-1-morale'), ('mood-2', 'bar-mood-2c', 'mood-2-terror')):
    Image.open(f'{R}{new}.png').convert('RGB').save(f'{O}{k}.webp', quality=92, method=5); a = Image.open(f'{C}{old}.jpg').convert('RGB'); a.resize((1672, 941), Image.LANCZOS).save(f'{O}{k}-old.webp', quality=86, method=5)
shutil.copy('page.html', O + 'index.html'); print(sum(os.path.getsize(O + f) for f in os.listdir(O)) / 1e6, 'MB', len(os.listdir(O)), 'files')
