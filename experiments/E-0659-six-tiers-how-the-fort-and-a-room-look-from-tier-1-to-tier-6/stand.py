"""The torturers standing (idle frame, no silhouette at their hands) on the spots Haiku chose; the work poses' kneeling silhouettes read as sexual, one as a child (Haiku).  python3 stand.py"""
import sys, os, json, pathlib
H = pathlib.Path(__file__).resolve().parent; O = next(H.parent.glob('E-0651-*')); os.chdir(O); sys.path.insert(0, str(O)); sys.argv = sys.argv[:1]+['']
import spots as S; from PIL import Image
for n, i in enumerate(('1b', '2b', '3b', '4', '5b', '6b'), 1):
    im = Image.open(H/f'raw/shown/free-torture-T{i}-empty.jpg').convert('RGBA'); j = json.loads((O/f'raw/places/spots/six-torture-T{i}.json').read_text())
    for q, u in sorted(zip(j['chosen'], ('westerner-man--intimidation-2', 'elf-woman--intimidation-7', 'orc-man--intimidation-3')), key=lambda t: t[0]['y']): S.paste(im, u, S.I, q['x'], q['y'], 48*q['size']/100)
    im.convert('RGB').save(H/f'raw/page/torture-T{n}.jpg', quality=88); im.convert('RGB').save(O/f'raw/six/p-torture{n}.jpg', quality=92)
