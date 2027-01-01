"""E-0795: twenty.py DIR: 20 by chance from sizes.json, each beside a merc on the stage -> DIR/img/t-<n>.webp and raw/twenty.json"""
import sys, json, random; sys.path.insert(0, '.'); import heights as H
from concurrent.futures import ThreadPoolExecutor; from pathlib import Path; from PIL import Image, ImageDraw, ImageFilter
D = Path(sys.argv[1]); S = json.loads((H.HERE / 'sizes.json').read_text()); K = random.Random(2027).sample(list(H.ALL), 20); W, HI = 1500, 815
rooms = sorted((next((H.REPO / 'experiments').glob('E-0676-*')) / 'raw/pics').glob('q*-r10.webp')); R = random.Random(5).sample(rooms, 20)
M = Image.open('/mnt/work/airaider/airaider-data/curio-size-page-bulk/img/merc.webp').convert('RGBA'); z = 448 / M.height; M = M.resize((round(M.width * z), 448), Image.LANCZOS)
def draw(n):
    k = K[n]; i, _, low, feet = H.body(k); z = H.CM / S[k]['pxPerCm']; e = i.resize((round(i.width * z), round(i.height * z)), Image.LANCZOS).transpose(Image.FLIP_LEFT_RIGHT)
    g = Image.open(R[n]).convert('RGBA').resize((2160, 1080), Image.LANCZOS).crop((330, 0, 1830, 1080)); s = Image.composite(Image.new('RGB', (W, 1080), (226, 150, 96)), Image.new('RGB', (W, 1080), (62, 66, 104)), Image.linear_gradient('L').resize((W, 1080))); s.paste(g, (0, H.FLOOR - round(.93 * 1080)), g)
    at = max(430, min(620, W - 20 - e.width)); q = Image.new('L', s.size, 0); d = ImageDraw.Draw(q)
    for c, r in ((230, 100), (at + e.width - feet * z, max(90, e.width * .3))): d.ellipse((c - r, H.FLOOR - r * .17, c + r, H.FLOOR + r * .17), fill=190)
    s.paste(Image.new('RGB', s.size, (12, 9, 20)), (0, 0), q.filter(ImageFilter.GaussianBlur(8))); s.paste(M, (230 - M.width // 2, H.FLOOR - 448), M); s.paste(e, (at, round(H.FLOOR - low * z)), e)
    s.crop((0, 0, W, 900)).save(D / f'img/t-{n + 1}.webp', quality=88); return [n + 1, k, H.ALL[k]['rank'], H.ALL[k]['about'], S[k]['cm']]
if __name__ == '__main__':
    with ThreadPoolExecutor(3) as p: rows = list(p.map(draw, range(20)))
    (H.HERE / 'raw/twenty.json').write_text(json.dumps(rows, indent=0)); [print(*r) for r in rows]
