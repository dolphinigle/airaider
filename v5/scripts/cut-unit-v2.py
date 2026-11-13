# Cuts D-0565/D-0569 unit art (a splash-and-four-faces image, then a 5x3 sprite sheet) into the files the GUI loads, under the same
# names as the D-0327 set so every screen picks them up, plus the new frames. E-0206's cutter (cut8.py) finds each box by its own cyan
# lines, keys the magenta and measures each frame's ground and torso; this script scales a sheet so its idle figure stands as tall as the
# old cells' (FIG of 512) and places every frame on the old canvases (341x512, the attack 683x512): feet on GROUND, torso on x 170.
# It also records the key in src/web/unit-art.json "v2", which tells look.ts the extra frames and faces exist.
#   python3 scripts/cut-unit-v2.py <art key>=<splashfaces png>,<sprite sheet png> ...      (from v5/; the PNGs in E-0206 raw/)
#   e.g. wolfkin-man/two-handed=final-splashfaces-wolf-s1.png,final-sprites-wolf-s1b.png
import importlib.util, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); V5 = os.path.dirname(HERE); EXP = os.path.join(os.path.dirname(V5), 'experiments')
E206 = os.path.join(EXP, next(d for d in os.listdir(EXP) if d.startswith('E-0206-'))); RAW = os.path.join(E206, 'raw')
OUT = os.path.join(V5, 'public', 'img', 'units'); META = os.path.join(V5, 'src', 'web', 'unit-art.json')
spec = importlib.util.spec_from_file_location('old', os.path.join(HERE, 'cut-unit-sheets.py')); old = importlib.util.module_from_spec(spec); spec.loader.exec_module(old)
GROUND, CX, FIG = 501, 170, 417  # the old cells: feet at y 500, torso on the narrow cell's centre, an idle figure about 417 px tall
# The sheet's 14 boxes in reading order (D-0565 layout) and the file each becomes; the first eight keep the D-0327 names.
NAMES = ['idle', 'idle-b', 'leisure', 'rest', 'rest-b', 'serious', 'hurt', 'celebrate', 'work', 'work-b', 'walk', 'walk-b', 'windup', 'attack']
FACES = ['face', 'face-happy', 'face-serious', 'face-shocked']  # neutral, happy/confident, serious/angry, shocked/flustered (D-0565)

def cut(key, sf, sheet):
    dest = os.path.join(OUT, key)
    # Splash: the 768-wide panel, keyed and trimmed to the figure (it may run past the panel line: D-0569).
    img = np.asarray(Image.open(os.path.join(RAW, sf)).convert('RGB'))
    sp = old.clean(old.key(img[6:1018, 6:762]))
    x0, y0, x1, y1 = old.bbox(sp[..., 3]); p = 6
    old.save(sp[max(0, y0 - p):y1 + p, max(0, x0 - p):x1 + p], dest + '-splash.webp', 1, quality=90)
    # Faces: the four 256 boxes of the right column, inside their lines.
    for i, n in enumerate(FACES):
        f = old.key(img[i * 256 + 5:(i + 1) * 256 - 5, 773:1019])
        Image.fromarray(f, 'RGBA').resize((256, 256), Image.LANCZOS).save(dest + f'-{n}.webp', 'WEBP', quality=90, method=4)
    # Frames: cut at full size by cut8.py, then scaled and placed.
    tmp = tempfile.mkdtemp(); tag = sheet[:-4]
    subprocess.run(['python3', os.path.join(E206, 'cut8.py')], env={**os.environ, 'FINAL_ONLY': '1', 'ONLY': tag, 'FIG': '9999', 'OUT': tmp}, check=True, capture_output=True)
    meta = json.load(open(os.path.join(tmp, 'meta-final.json')))
    m = next(v for k, v in meta.items() if k.startswith(f"mini-{tag.split('-')[2]}-final_"))
    s = FIG / m['fig']
    for i, (fr, n) in enumerate(zip(m['frames'], NAMES)):
        im = Image.open(os.path.join(tmp, next(k for k in meta if meta[k] is m) + f'-{i}.webp')).convert('RGBA')
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        cv = Image.new('RGBA', (683 if n == 'attack' else 341, 512))
        cv.paste(im, (round(CX - fr['ax'] * s), round(GROUND - fr['gy'] * s)), im)
        cv.save(dest + f'-{n}.webp', 'WEBP', quality=90, method=4)
    print(key, 'fig', round(m['fig']), 'scale', round(s, 2), 'edge frames', [NAMES[i] for i, f in enumerate(m['frames']) if f['edge'] > 0])

if __name__ == '__main__':
    meta = json.load(open(META)); v2 = set(meta.get('v2', []))
    for a in sys.argv[1:]:
        key, files = a.split('='); sf, sheet = files.split(','); cut(key, sf, sheet); v2.add(key)
    meta['v2'] = sorted(v2)
    json.dump(meta, open(META, 'w'), indent=1); open(META, 'a').write('\n')
