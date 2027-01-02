"""rings.py: Haiku looks for earrings on every drawn sheet, a row of three at a time; raw/rings.json"""
import json, pathlib, subprocess, sys; from concurrent.futures import ThreadPoolExecutor; from PIL import Image
H = pathlib.Path(__file__).resolve().parent; L = next(H.parent.glob('E-0792*')) / 'look.py'; out = H / 'raw/rings.json'; seen = json.loads(out.read_text()) if out.exists() else {}; (H / 'raw/rings').mkdir(exist_ok=True)
def one(k):
    s, r = k.split('/'); p = H / f'raw/rings/{s}-{r}.png'; im = Image.open(H / f'raw/pics/{s}.png').convert('RGB'); y = im.height // 2; c = im.crop((0, y * int(r), im.width, y * int(r) + y)); c.resize((1568, round(c.height * 1568 / c.width)), Image.LANCZOS).save(p)
    a = subprocess.run(['python3', str(L), str(p), 'Three cartoon people. Look only at their ears. Does anyone wear an earring (a ring, hoop, stud or pendant in or hanging from an ear)? First word YES or NO, then who (left, middle, right).'], capture_output=True, text=True).stdout.strip(); return k, a
if __name__ == '__main__':
    have = sorted(p.stem for p in (H / 'raw/pics').glob('[0-9F]*.png')); todo = [f'{s}/{r}' for s in (sys.argv[1:] or have) for r in '01' if f'{s}/{r}' not in seen or sys.argv[1:]]
    with ThreadPoolExecutor(6) as e:
        for k, a in e.map(one, todo): seen[k] = a; out.write_text(json.dumps(seen, indent=1))
    bad = sorted({k[:3] for k, a in seen.items() if a.upper().lstrip('* ').startswith('YES')}); print(len(seen) // 2, 'sheets seen, with earrings', len(bad), ' '.join(bad))
