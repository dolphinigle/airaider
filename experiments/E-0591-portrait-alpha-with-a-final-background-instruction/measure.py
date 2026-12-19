"""Inspect only the alpha plane of the original and exports."""
from pathlib import Path
from PIL import Image
import json

def channel(path):
    return Image.open(path).convert('RGBA').getchannel('A')

def stats(a):
    return round(100 * sum(a.histogram()[:16]) / (a.width * a.height), 2)

rows = {}
for f in sorted(Path("raw/pics").glob('*.png')):
    d = Path("raw/cuts") / f.stem
    if not (d / 'report.json').exists(): continue
    s = json.loads((d / 'report.json').read_text())['checks']['splash']
    right = s['separator_px'][1] + 2
    a = channel(f)
    bands = [stats(a.crop((right, y, a.width, z))) for y,z in s['faces_split']['bands']]
    exports = [stats(channel(webp)) for webp in sorted(d.glob('u-face*.webp'))]
    rows[f.stem] = dict(source=bands, exports=exports, opaqueScene=channel(d/'u-splash.webp').getextrema()==(255,255), separators=[s['separators_found'],s['face_lines_found']])
print(json.dumps(rows, indent=2))
