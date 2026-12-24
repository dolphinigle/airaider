# The newcomers' pictures and the trait icons for the page where the player decides: art names pk-* and tr-*. Usage: choose_art.py (after dump36.mts)
import json, os
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__)); I = os.path.abspath(H + '/../../v5/public/img'); A = H + '/mock/art/'; M = json.load(open(H + '/mock/met.json')); seen = set(); tr = set(); miss = []
slug = lambda s: s.lower().replace(' ', '-')
for k in ('recruit', 'captive'):
    for u in M[k]:
        tr |= {(a, slug(b)) for a, b in u['traits']} | {('race', slug(u['race'])), ('gender', u['gender'])}
        if u.get('pid') or u['art'] in seen: continue
        seen.add(u['art']); n = u['art'].replace('/', '--'); f = f"{I}/units/{u['art']}"
        im = Image.open(f + '-face.webp').convert('RGBA'); im.thumbnail((150, 150), Image.LANCZOS); im.save(f'{A}pk-{n}-f.webp', quality=84)
        im = Image.open(f + '-splash.webp').convert('RGBA'); im.thumbnail((560, 760), Image.LANCZOS); g = Image.radial_gradient('L').resize(im.size); b = Image.composite(Image.new('RGB', im.size, (176, 146, 102)), Image.new('RGB', im.size, (240, 226, 194)), g); b.paste(im, (0, 0), im); b.save(f'{A}pk-{n}-s.webp', quality=82)
for a, b in sorted(tr):
    f = f'{I}/traits/{a}-{b}.png'
    if not os.path.exists(f): miss.append(f'{a}-{b}'); continue
    im = Image.open(f).convert('RGBA'); im.thumbnail((72, 72), Image.LANCZOS); im.save(f'{A}tr-{a}-{b}.webp', quality=86)
print(len(seen), 'people', len(tr), 'traits', 'no picture:', miss, sum(os.path.getsize(A + f) for f in os.listdir(A) if f.startswith(('pk-', 'tr-'))) // 1024, 'KB')
from PIL import ImageFilter, ImageEnhance # the foyer blurred and darkened beforehand: a live blur over the whole screen is slow
for t in range(1, 7): ImageEnhance.Brightness(Image.open(f'{A}bg-t{t}.jpg').convert('RGB').resize((800, 450)).filter(ImageFilter.GaussianBlur(4))).enhance(.4).save(f'{A}pk-bg-t{t}.webp', quality=80)
