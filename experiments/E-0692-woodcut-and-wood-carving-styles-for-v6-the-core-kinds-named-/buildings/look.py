"""python3 buildings/look.py key ...: raw/look/<key>.png, a building's two drawings side by side, and prints what each should show; for the Haiku lookers"""
import os, sys
from PIL import Image
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.makedirs('raw/look', exist_ok=True)
T = {c[0]: c for c in ([x.strip() for x in l.split('|')] for l in open('buildings/table.txt') if l.strip() and l[0] != '#')}
for k in sys.argv[1:]:
    a, b = (Image.open(f'raw/pics/wb-{k}-{s}.png').convert('RGB') for s in ('tl', 'br')); c = Image.new('RGB', (3092, 1024), (120, 120, 120)); c.paste(a, (0, 0)); c.paste(b, (1556, 0)); c.save(f'raw/look/{k}.png')
    print(f'- {k}. LEFT: {T[k][2]} RIGHT: {T[k][1]} Plants: {T[k][3]}.')
