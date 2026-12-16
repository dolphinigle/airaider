# the drawn set over the stock files (assets repo); the two specks beside the idle frame cleared. The old set: raw/old-set and the assets repo's history
import glob, os, shutil
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); R = H + '/raw/runs/wmi-mxq08cng/'; O = os.path.expanduser('~/airaider/assets/v5/public/img/units/westerner-man/intimidation')
for p in sorted(glob.glob(R + 'u-*.webp')): shutil.copyfile(p, O + '-' + os.path.basename(p)[2:])
shutil.copyfile(R + 'u.fx.json', O + '.fx.json')
im = Image.open(O + '-idle.webp').convert('RGBA'); im.paste((0, 0, 0, 0), (490, 100, 505, 150)); im.save(O + '-idle.webp', lossless=True)
