"""The page: python3 page.py -> raw/page/"""
import os, shutil; from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))); O = 'raw/page/'
for x in ('fort.html', 'goods.html', 'art.js', 'art-goods.js', 'spectral.woff2', 'paper-ground.css'): shutil.copy('mock/play/' + x, O)
Image.open('../../docs/img/concept-art/screens/fort-1-busy.jpg' if not os.path.exists('raw/before.jpg') else 'raw/before.jpg').convert('RGB').resize((1920, 1080), Image.LANCZOS).save(O + 'before.jpg', quality=90)
if not os.path.exists('raw/before.jpg'): shutil.copy('../../docs/img/concept-art/screens/fort-1-busy.jpg', 'raw/before.jpg')
shutil.copy('page.html', O + 'index.html'); print({f: os.path.getsize(O + f) // 1024 for f in os.listdir(O)})
