"""Cursory sample: two skills for each race/gender, plus the other seed 135496 starters."""
from pathlib import Path
from PIL import Image, ImageDraw

folder = Path(__file__).resolve().parent
units = folder.parent.parent / 'v5/public/img/units'
keys = [f'{group.name}/{skill}' for group in sorted(units.iterdir()) if group.is_dir() and group.name != 'foes'
        for skill in ['two-handed', 'leadership']]
keys += ['dragonkin-woman/alchemy', 'dragonkin-man/leadership']
contact = Image.new('RGB', (6 * 180, ((len(keys) + 5) // 6) * 212), '#efe9dc')
draw = ImageDraw.Draw(contact)
for i, key in enumerate(keys):
    face = Image.open(units / f'{key}-face.webp').convert('RGBA')
    face.thumbnail((160, 160))
    x, y = (i % 6) * 180, (i // 6) * 212
    contact.paste(face, (x + 10, y), face)
    group, skill = key.split('/')
    draw.text((x + 8, y + 165), group, fill='#23201b')
    draw.text((x + 8, y + 183), skill, fill='#23201b')
(folder / 'raw').mkdir(exist_ok=True)
contact.save(folder / 'raw/contact.png')
print(f'Spot-check contact sheet: {len(keys)} entries.')
