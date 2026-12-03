"""Make paired evidence from corresponding warm-up captures (the exact impact instant may differ)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageStat
import sys
godot, web, target = map(Path, sys.argv[1:])
out = Image.new('RGB',(1440,1302),'#131921')
pen = ImageDraw.Draw(out)
pairs = [('Jobs','01-jobs-assigned.png','result.jobs.png'),
         ('Fire axe','beat-2-fire-axe.png','result.fire-axe.png'),
         ('Storm bolt','beat-5-storm-bolt.png','result.storm-bolt.png')]
for row,(subject,a,b) in enumerate(pairs):
    for col,path in enumerate([godot/'result-stills'/a, web/b]):
        with Image.open(path) as im:
            assert im.width * 9 == im.height * 16 and max(ImageStat.Stat(im.convert('RGB')).stddev)>10
            out.paste(im.convert('RGB').resize((720,405),Image.LANCZOS),(720*col,434*row+26))
        pen.text((col*720+9,row*434+6),f"{'Godot' if col==0 else 'PixiJS'}  |  {subject}",fill='white')
out.save(target,quality=88)
