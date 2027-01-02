"""rings2.py: each person of a row that rings.py suspects, the upper half of the cut-out large, asked alone; raw/rings2.json"""
import json, pathlib, subprocess; from concurrent.futures import ThreadPoolExecutor; from PIL import Image
H = pathlib.Path(__file__).resolve().parent; L = next(H.parent.glob('E-0792*')) / 'look.py'; out = H / 'raw/rings2.json'; seen = json.loads(out.read_text()) if out.exists() else {}
R = json.loads((H / 'raw/rings.json').read_text()); todo = [f'{k[:3]}-{int(k[4]) * 3 + i}' for k, a in R.items() if a.upper().lstrip('* ').startswith('YES') for i in (1, 2, 3)]; todo = [t for t in todo if t not in seen and (H / f'raw/cut/{t}.webp').exists()]
def one(t):
    im = Image.open(H / f'raw/cut/{t}.webp'); im = im.crop((0, 0, im.width, round(im.height * .62))); g = Image.new('RGBA', im.size, (58, 74, 92, 255)); g.alpha_composite(im); p = H / f'raw/rings/{t}.png'; g.convert('RGB').resize((im.width * 2, im.height * 2), Image.LANCZOS).save(p)
    return t, subprocess.run(['python3', str(L), str(p), 'Look at the ears of this person. Is there an earring (ring, hoop, stud, drop) in or hanging from an ear? Hair beads, hat cords and necklaces do not count. Answer one word, YES or NO, then in five words what you see.'], capture_output=True, text=True).stdout.strip()
with ThreadPoolExecutor(8) as e:
    for t, a in e.map(one, todo): seen[t] = a; out.write_text(json.dumps(seen, indent=1))
bad = [t for t, a in seen.items() if a.upper().lstrip('* ').startswith('YES')]; print(len(seen), 'seen,', len(bad), 'with an earring:', ' '.join(bad))
