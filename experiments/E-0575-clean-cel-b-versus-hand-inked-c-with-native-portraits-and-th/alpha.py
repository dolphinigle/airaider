"""Check native alpha separately from alpha added when cutting a face."""
from pathlib import Path
import json
from PIL import Image

def raw(n):
    return next(Path('..').glob(f'E-0{n}-*')) / 'raw'

def measure(p):
    with Image.open(p) as image:
        a = image.convert('RGBA').getchannel('A')
        return dict(min_alpha=a.getextrema()[0], clear_percent=round(100*sum(a.histogram()[:16])/(a.width*a.height),2))

rows = {}
for style in ['B','C']:
    for setting in ['low','medium','high','25medium','codex']:
        if style == 'B':
            d = Path('raw/unit-'+setting)
        elif setting == '25medium':
            d = raw(573)/'unit01'
        elif setting == 'codex':
            d = raw(567)/'01C'
        else:
            d = raw(574)/('unit-'+setting)
        faces = [measure(d/('u-'+n+'.webp')) for n in ['face','face-happy','face-serious','face-shocked']]
        rows[style+'-'+setting] = dict(source=measure(d/'splash.png'),faces=faces)
        assert measure(d/'u-splash.webp')['min_alpha'] == 255
        print(style, setting, rows[style+'-'+setting]['source'], [f['clear_percent'] for f in faces])
Path('alpha.json').write_text(json.dumps(rows,indent=2)+'\n')
