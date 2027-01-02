"""hand.py <picture ...>: Haiku puts each picture beside the accepted party sheet and says whether it is the same hand, and its faults."""
import pathlib, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
H = pathlib.Path(__file__).resolve().parent; L = next(H.parent.glob('E-0792*')) / 'look.py'; (H / 'raw/hand').mkdir(exist_ok=True)
def one(n):
    a = Image.open(H / 'raw/party.png').convert('RGB'); b = Image.open(H / n).convert('RGBA'); g = Image.new('RGBA', b.size, (58, 74, 92, 255)); g.alpha_composite(b); b = g.convert('RGB'); h = 900
    a, b = (i.resize((round(i.width * h / i.height), h), Image.LANCZOS) for i in (a, b)); t = Image.new('RGB', (a.width + b.width + 20, h), 'white'); t.paste(a, (0, 0)); t.paste(b, (a.width + 20, 0)); p = H / 'raw/hand' / (pathlib.Path(n).stem + '.jpg'); t.save(p, quality=92)
    return n, subprocess.run(['python3', str(L), str(p), 'Left: the accepted sheet of paper cut-outs of a game. Right: a new picture that must look drawn by the same artist, to stand beside it. Short answers. 1) SAME HAND, score 1 to 10: line thickness and colour, hatching, flat inks, faces, cream border; the biggest difference? 2) Right picture: every word on it, spelled letter by letter, or none. 3) Right picture: faults in letters, faces, ears, hands, arms (count them), weapons; anything cut off at an edge? 4) If it shows a person: good-looking and cool, 1 to 10? 5) Any flag, banner or bird in the right picture?'], capture_output=True, text=True).stdout
with ThreadPoolExecutor(6) as e:
    for n, r in e.map(one, sys.argv[1:]): print('==', n); print(r[:1100])
