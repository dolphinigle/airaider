"""looks.py <sheet n> ...: raw/look/small-<n>.png (size on screen, 2x) and seam-<n>.png (the join at half height, 3x)."""
import sys; from PIL import Image; from strips import SHEETS
for n in map(int, sys.argv[1:]):
    S = SHEETS[n - 1]; v = Image.new('RGB', (len(S) * 92, 860), (238, 226, 196)); w = Image.new('RGB', (len(S) * 380, 700), 'white')
    for i, (b, _) in enumerate(S):
        k = Image.open(f'raw/strips/{b}-t3.webp'); s = k.resize((56, k.height // 2), Image.LANCZOS)
        for y in range(0, 860, s.height): v.paste(s, (i * 92 + 18, y))
        t = Image.new('RGB', (112, k.height * 2)); t.paste(k, (0, 0)); t.paste(k, (0, k.height)); w.paste(t.crop((0, k.height - 115, 112, k.height + 115)).resize((336, 690), Image.LANCZOS), (i * 380 + 20, 5))
    v.resize((v.width * 2, 1720), Image.LANCZOS).save(f'raw/look/small-{n}.png'); w.save(f'raw/look/seam-{n}.png')
