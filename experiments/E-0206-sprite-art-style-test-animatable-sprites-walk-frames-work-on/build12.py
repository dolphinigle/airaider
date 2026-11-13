# E-0206 refined prompt page (build12.py; designer, 2026-11-13: "go ahead and let fable refine the prompt as best as it can", quality first): page12.html
# (from page11.html), per character the splash + faces image, the cut frames animated and the sheet; wolf and alchemist also against the accepted
# r9 c + r13 images.   python3 build12.py <out.html>
import os, sys, json, base64, io, subprocess
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); FR = os.path.join(HERE, 'raw', 'frames8'); IMG = os.path.join(HERE, '..', '..', 'v5', 'public', 'img')
def uri(path, fmt='WEBP', q=86, h=None):
    im = Image.open(path)
    if h: im = im.resize((round(im.width * h / im.height), h), Image.LANCZOS)
    if fmt == 'JPEG': im = im.convert('RGB')
    b = io.BytesIO(); im.save(b, fmt, quality=q); return f'data:image/{fmt.lower()};base64,' + base64.b64encode(b.getvalue()).decode()
M = {**json.load(open(os.path.join(FR, 'meta.json'))), **json.load(open(os.path.join(FR, 'meta-final.json')))}
CL = {x['tag']: x for x in json.load(open(os.path.join(HERE, 'cost.json'))) if x.get('ok')}
SP = {**json.load(open(os.path.join(HERE, 'specs-final.json'))), **json.load(open(os.path.join(HERE, 'specs-final-extra.json')))}
CH = [('wolf', [('before', 'Before (accepted r9 c + r13)', 'r9-splashfaces-wolf-c', 'r13-mini-wolf-eat', 'mini-wolf-r13eat'), ('after', 'Refined prompt', 'final-splashfaces-wolf-g', 'final-sprites-wolf-z2', 'mini-wolf-final_z2')]),
      ('alch', [('before', 'Before (accepted r9 c + r13)', 'r9-splashfaces-alch-c', 'r13-mini-alch-sip', 'mini-alch-r13sip'), ('after', 'Refined prompt', 'final-splashfaces-alch-e', 'final-sprites-alch-z2', 'mini-alch-final_z2')]),
      ('dragon', [('after', 'Refined prompt', 'final-splashfaces-dragon-a', 'final-sprites-dragon-p1-px', 'mini-dragon-final_p1_px')]),
      ('elf', [('after', 'Refined prompt', 'final-splashfaces-elf-a', 'final-sprites-elf-z1', 'mini-elf-final_z1')]),
      ('cat', [('after', 'Refined prompt', 'final-splashfaces-cat-a', 'final-sprites-cat-p2-px', 'mini-cat-final_p2_px')]),
      ('pyro', [('after', 'Refined prompt', 'final-splashfaces-pyro-a', 'final-sprites-pyro-p2-px', 'mini-pyro-final_p2_px')])]
D = {}
for c, vs in CH:
    D[c] = {'name': SP[c]['name'], 'vars': [[v, l] for v, l, *_ in vs], 'new': c not in ('wolf', 'alch')}
    for v, l, sf, sheet, tag in vs:
        m = M[tag]
        g = subprocess.run(['python3', os.path.join(HERE, 'grid-check.py'), os.path.join(HERE, 'raw', sheet + '.png'), '1,1,1,1,1', '1,1,1,1,1', '1,1,1,2'], capture_output=True, text=True).stdout.split('|', 1)[1].strip()
        D[c][v] = dict(frames=m['frames'], fig=m['fig'], f=[uri(os.path.join(FR, f'{tag}-{i}.webp')) for i in range(len(m['frames']))], grid=g,
                       cost=CL[sheet]['cost'], splashCost=CL[sf]['cost'], sheet=uri(os.path.join(HERE, 'raw', sheet + '.png'), 'JPEG', q=82, h=900),
                       splash=uri(os.path.join(HERE, 'raw', sf + '.png'), 'JPEG', q=85, h=760))
A = {'ground': uri(os.path.join(IMG, 'ground.jpg'), 'JPEG', q=80)}
out = open(os.path.join(HERE, 'page12.html')).read().replace('/*DATA*/', 'const D=' + json.dumps(D) + ';const A=' + json.dumps(A) + ';')
open(sys.argv[1], 'w').write(out); print('wrote', round(len(out) / 1e6, 2), 'MB')
