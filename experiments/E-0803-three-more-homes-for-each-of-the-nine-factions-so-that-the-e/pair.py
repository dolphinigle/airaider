"""pair.py <picture a> <picture b> '<question>': two pictures side by side (LEFT, RIGHT) for Haiku, blind to which is new"""
import pathlib, random, subprocess, sys
from PIL import Image
h = pathlib.Path(__file__).resolve().parent; a, b = (Image.open(p).convert('RGB').resize((1536, 1024)) for p in sys.argv[1:3]); p = Image.new('RGB', (3096, 1024)); p.paste(a, (0, 0)); p.paste(b, (1560, 0)); f = h / f'raw/look/tmp-{random.random()}.png'; p.save(f)
print(subprocess.run(['nice', '-n', '19', 'python3', str(next(h.parent.glob('E-0792*')) / 'look.py'), str(f), sys.argv[3]], capture_output=True, text=True).stdout.strip()); f.unlink()
