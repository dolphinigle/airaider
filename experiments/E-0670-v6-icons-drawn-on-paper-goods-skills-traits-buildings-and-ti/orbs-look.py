"""The orbs beside other item icons, at play sizes, on paper and on dark: python3 orbs-look.py OUT.png"""
import json, sys; from PIL import Image, ImageDraw; import all as A
print(A.cut('orb-0') or 'cut ok'); W = json.load(open('where.json')); N = ['orb-0-0', 'orb-0-1', 'orb-0-2', 'orb-0-3', 'k-6-1'] + [W['Prizes and items / ' + k] for k in ('Healing Potion', 'Raise a star', 'Raise a random skill', 'Trade attributes', 'New attack')]
s = Image.new('RGB', (1500, 1000), (244, 234, 211)); d = ImageDraw.Draw(s); d.rectangle((0, 640, 1500, 1000), fill=(38, 30, 26))
def row(y, z, rim=''):
    for i, n in enumerate(N): q = Image.open(f'raw/cut/{n}{rim}.webp').convert('RGBA').resize((z, z), Image.LANCZOS); s.paste(q, (10 + i * 149, y), q)
for i in range(4): q = Image.open(f'raw/cut/orb-0-{i}.webp').convert('RGBA').resize((340, 340), Image.LANCZOS); s.paste(q, (10 + i * 370, 5), q)
row(360, 140); row(515, 48); row(580, 32); row(660, 140, '-r'); row(820, 48, '-r'); row(890, 32, '-r'); s.save(sys.argv[1])
