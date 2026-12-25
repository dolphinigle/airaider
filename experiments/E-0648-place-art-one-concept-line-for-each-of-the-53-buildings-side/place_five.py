"""The picture attached to a room's prompt: its five people already on their places from picture.txt, on plain grey. One room at a time (the designer: never many pictures before the first is judged).
  python3 place_five.py ask <room>            -> E-0664 raw/mercs/<room>.png and prompts/<room>.txt, for its api.py
  python3 place_five.py put <room>            -> raw/mercs/<room>-put.png: our people back on the same places; EDGE: the back edge of the bar's top as drawn, px of 1672 x 941, hides the first person below it"""
import os, sys, glob; H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0664-*')[0]; [sys.path.insert(0, p) for p in (glob.glob(H + '/../E-0651-*')[0], H)]
from PIL import Image, ImageDraw
import spots as S, prompt as Q
NEAR, BACK, FAR, BEHIND = (48, 92), (43, 85), (38, 78), (43, 66)   # height and feet, % of the picture; BEHIND: behind a front piece, its top at their waist
# room: [(unit, frame, x %, depth)], as the table says; the first stands behind the front piece where there is one
FIVE = {'minstrels-taproom': [('catkin-woman--alchemy-1', 8, 12, BEHIND), ('orc-woman--mining-2', 2, 73, NEAR), ('northerner-man--fae-1', 2, 57, FAR), ('easterner-man--mining-4', 0, 38, NEAR), ('elf-woman--elemental-4', 0, 89, BACK)],
  'well-run-contracts-office': [('dragonkin-man--bow-4', 0, 10, BACK), ('wolfkin-woman--two-handed-heavy-4', 0, 28, NEAR), ('southerner-man--negotiation-5', 0, 49, BACK), ('elf-man--mining-4', 0, 69, NEAR), ('dragonkin-woman--melee-unorthodox-4', 0, 89, FAR)]}
EDGE = {'minstrels-taproom': [(0, 485), (100, 480), (150, 470), (200, 460), (250, 460), (300, 447), (350, 418), (420, 400)]}   # Haiku over a numbered ladder, three reads at each x
# after the drawing: the five moved by hand into the open floor of the picture as drawn (the designer: "you can do the move yourself"), from a map of floor dots read by Haiku
MOVED = {'well-run-contracts-office': [('dragonkin-man--bow-4', 0, 9, (43, 84)), ('wolfkin-woman--two-handed-heavy-4', 0, 28, (48, 92)), ('southerner-man--negotiation-5', 0, 62, (40, 79)), ('elf-man--mining-4', 0, 88, (47, 91)), ('dragonkin-woman--melee-unorthodox-4', 0, 76, (36, 70))]}
def stand(im, P):
    for u, n, x, (h, y) in sorted(P, key=lambda p: p[3][1]): S.paste(im, u, n, x, y, h)
    return im
if __name__ == '__main__':
    k, r = sys.argv[1:3]
    if k == 'ask':
        im = Image.new('RGBA', (1672, 941), (214, 212, 208)); ImageDraw.Draw(im).rectangle([0, 72*9.41, 1672, 941], fill=(176, 172, 166)); stand(im, FIVE[r])
        for u, n, x, d in FIVE[r]:   # the piece in front of whoever stands behind it, else their legs show and the painter keeps the bar behind them (take 2)
            if d is BEHIND: y = (d[1]-d[0]*.4)*9.41; ImageDraw.Draw(im).rectangle([(x-12)*16.72, y, (x+12)*16.72, y+230], fill=(140, 136, 130))
        t = Image.new('RGB', (1672, 1115), (214, 212, 208)); t.paste(im.convert('RGB'), (0, 174)); t.save(f'{X}/raw/mercs/{r}.png')
        import re; p = next(p for _, n, p in Q.every() if re.sub('[^a-z]+', '-', n.lower()) == r); open(f'{X}/prompts/{r}.txt', 'w').write('\n\n'.join(t for _, t in p) + '\n')
    else:
        im = Image.open(f'{X}/raw/pics/tall/{r}.png').convert('RGB'); im = im.crop((0, im.height-1728, im.width, im.height)).resize((1672, 941), Image.LANCZOS).convert('RGBA')
        im.convert('RGB').resize((2560, 1440), Image.LANCZOS).save(f'{X}/raw/mercs/{r}-empty.png'); F = MOVED.get(r, FIVE[r])
        if r in EDGE: m = Image.new('L', im.size); e = EDGE[r]; ImageDraw.Draw(m).polygon([(0, 0)]+e+[(e[-1][0], 0)], fill=255); im.paste(stand(im.copy(), F[:1]), (0, 0), m); F = F[1:]
        stand(im, F).convert('RGB').resize((2560, 1440), Image.LANCZOS).save(f'{X}/raw/mercs/{r}-put.png')
