"""The new icons cut out and laid side by side at play sizes, on paper and on dark: python3 missing-look.py OUTDIR a|z"""
import json, sys, os; from PIL import Image, ImageDraw, ImageFont; import all as A
S = json.load(open('missing-sheets.json')); R = {r['id']: r for r in json.load(open('missing.json'))}; out, t = sys.argv[1:3]; os.makedirs(out, exist_ok=True); at = {}
for k, L in S.items():
    if k[2] == t:
        print(A.cut(k) or f'{k} ok')
        for c, i in enumerate(L): at.setdefault(i, f'{k}-{c}')
if t == 'a': print(A.cut('m-x0'), A.cut('m-x1')); at.update({f'raise-{x}': f'm-x{j // 4}-{j % 4}' for j, x in enumerate(('2.5', '3', '3.5', '4', '4.5', '5'))}); print(A.cut('m-vol')); at['body-voluptuous'] = 'm-vol-2'; print(A.cut('m-mat')); at['body-mature-woman'] = 'm-mat-0'; print(A.cut('m-ton'), A.cut('m-mus')); at['body-toned'] = 'm-ton-0'; at['body-muscular-woman'] = 'm-mus-0'; print(A.cut('m-thi')); at['body-thick'] = 'm-thi-0'   # drawn alone, point 3568
if t == 'z': print(A.cut('m-y0'), A.cut('m-y1')); at.update({'family-is-gone': 'm-y0-0', 'good-riddance': 'm-y0-1', 'fog': 'm-y0-2', 'blizzard': 'm-y0-3', 'ashfall': 'm-y1-0'})   # drawn again, point 3580
f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15); ids = [i for i in R if i in at]; at = {i: at[i] for i in ids}
G = {}
for i in ids: G.setdefault(i.rsplit('-', 1)[0] if R[i]['group'] == 'Items' else R[i]['group'], []).append(i)
rows = [(g, L[j:j + 9]) for g, L in G.items() for j in range(0, len(L), 9)]; n = 0
for p in range(0, len(rows), 3):
    s = Image.new('RGB', (1500, 1020), (244, 234, 211)); d = ImageDraw.Draw(s)
    for y, (g, L) in enumerate(rows[p:p + 3]):
        Y = y * 340; d.rectangle((0, Y + 245, 1500, Y + 325), fill=(38, 30, 26))
        for x, i in enumerate(L):
            X = 8 + x * 165; d.text((X, Y + 4), R[i]['name'].replace('Raise a ', '').replace('★', '')[:19], font=f, fill=(60, 34, 20))
            for z, dx, dy, rim in ((150, 0, 26, ''), (48, 0, 186, ''), (32, 60, 194, ''), (48, 0, 260, '-r'), (32, 60, 268, '-r')): q = Image.open(f'raw/cut/{at[i]}{rim}.webp').convert('RGBA').resize((z, z), Image.LANCZOS); s.paste(q, (X + dx, Y + dy), q)
    s.save(f'{out}/{t}{n}.png'); n += 1
json.dump(at, open(f'missing-at-{t}.json', 'w'), indent=1); print(n, 'pages', len(ids), 'icons')
