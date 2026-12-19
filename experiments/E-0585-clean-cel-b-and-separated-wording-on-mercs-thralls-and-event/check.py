"""Measure alpha and geometry only. All source artwork stays intact."""
from PIL import Image
from pathlib import Path
import json
for p in sorted(Path('raw/pics').glob('*.png')):
    im=Image.open(p)
    a=im.convert('RGBA').getchannel('A')
    if int(p.stem[:2])>7:
        print(p.stem, im.size, a.getextrema())
        assert a.getextrema()==(255,255)
        continue
    d=Path('raw/cuts')/p.stem
    checks=json.loads((d/'report.json').read_text())['checks']
    s=checks['splash']
    assert s['separators_found']==1 and s['face_lines_found']==3
    x=s['separator_px'][1]+2
    clear=[a.crop((x,y,im.width,z)).getextrema()[0] for y,z in s['faces_split']['bands']]
    faces=[Image.open(f).convert('RGBA').getchannel('A').getextrema() for f in sorted(d.glob('u-face*.webp'))]
    scene=Image.open(d/'u-splash.webp').convert('RGBA').getchannel('A').getextrema()
    coverage=[]
    for f in sorted(d.glob('u-face*.webp')):
        channel=Image.open(f).convert('RGBA').getchannel('A')
        coverage.append(round(100*sum(channel.histogram()[:16])/(channel.width*channel.height),2))
    print(p.stem,'near-clear percentages',coverage)
    print(p.stem,im.size,clear,faces,scene,checks['flags'])
    assert len(faces)==4 and scene==(255,255)
