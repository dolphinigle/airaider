# The picture's guide: the accepted board (E-0615 FQBg) with the mock's right column in it, for the same seven quests. Usage: frame.py Q1|Q4 -> raw/pics/guide-<id>.png, raw/guide-<id>.json
import sys, glob, io, base64, json, os, subprocess
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); K = sys.argv[1]; B = Image.open(glob.glob(f'{H}/../E-0615*/raw/pics/' + {'Q1': 'FQBg', 'Q4': 'FQC'}[K] + '.png')[0]).convert('RGB')
W = {'Q1': {'snow': (677, 64, 1012, 500), 'raid': (677, 512, 1012, 862)}, 'Q4': {'moon': (362, 60, 708, 532), 'border': (715, 60, 1062, 532), 'blood': (715, 543, 1060, 934)}}[K]; T = {}
for k, (a, b, c, d) in W.items():
    w, h = c - a, d - b; im = B.crop((a + int(w * .30), b + int(h * .245), a + int(w * .72), b + int(h * .415))); s = io.BytesIO(); im.save(s, 'PNG'); T[k] = 'data:image/png;base64,' + base64.b64encode(s.getvalue()).decode()
s = io.BytesIO(); B.crop((20, 900, 160, 941)).save(s, 'PNG'); T['escape'] = 'data:image/png;base64,' + base64.b64encode(s.getvalue()).decode()
json.dump(T, open(f'{H}/raw/thumbs.json', 'w')); subprocess.run(['nice', '-n', '19', 'node', f'{H}/frame.cjs', K], check=True)
c = Image.open(f'{H}/raw/column.png').convert('RGB'); k = 1672 / 1600; c = c.resize((round(c.width * k), round(c.height * k))); g = B.copy(); g.paste(c, (1672 - c.width, round(54 * k))); g.save(f'{H}/raw/pics/guide-{K}.png'); print(g.size, c.size)
