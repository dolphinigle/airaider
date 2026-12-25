"""The picture attached to a room's prompt: its five people already on their places from picture.txt, on plain grey. One room at a time (the designer: never many pictures before the first is judged).
  python3 place_five.py ask <room>            -> E-0664 raw/mercs/<room>.png and prompts/<room>.txt, for its api.py
  python3 place_five.py put <room> [bar y]    -> raw/mercs/<room>-put.png: our people back on the same places; bar y: the front piece's back edge, in px of 941, hides the first person below it"""
import os, sys, glob; H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0664-*')[0]; [sys.path.insert(0, p) for p in (glob.glob(H + '/../E-0651-*')[0], H)]
from PIL import Image, ImageDraw
import spots as S, prompt as Q
NEAR, BACK, FAR = (48, 92), (43, 85), (38, 78)   # height and feet, % of the picture
# room: [(unit, frame, x %, depth)], as the table says; the first stands behind the front piece where there is one
FIVE = {'minstrels-taproom': [('catkin-woman--alchemy-1', 8, 12, BACK), ('orc-woman--mining-2', 2, 73, NEAR), ('northerner-man--fae-1', 2, 57, FAR), ('easterner-man--mining-4', 0, 38, NEAR), ('elf-woman--elemental-4', 0, 89, BACK)]}
def stand(im, P):
    for u, n, x, (h, y) in sorted(P, key=lambda p: p[3][1]): S.paste(im, u, n, x, y, h)
    return im
if __name__ == '__main__':
    k, r = sys.argv[1:3]
    if k == 'ask':
        im = Image.new('RGBA', (1672, 941), (214, 212, 208)); ImageDraw.Draw(im).rectangle([0, 72*9.41, 1672, 941], fill=(176, 172, 166)); stand(im, FIVE[r])
        t = Image.new('RGB', (1672, 1115), (214, 212, 208)); t.paste(im.convert('RGB'), (0, 174)); t.save(f'{X}/raw/mercs/{r}.png')
        import re; p = next(p for _, n, p in Q.every() if re.sub('[^a-z]+', '-', n.lower()) == r); open(f'{X}/prompts/{r}.txt', 'w').write('\n\n'.join(t for _, t in p) + '\n')
    else:
        im = Image.open(f'{X}/raw/pics/tall/{r}.png').convert('RGB'); im = im.crop((0, im.height-1728, im.width, im.height)).resize((1672, 941), Image.LANCZOS).convert('RGBA')
        im.convert('RGB').resize((2560, 1440), Image.LANCZOS).save(f'{X}/raw/mercs/{r}-empty.png'); F = FIVE[r]
        if len(sys.argv) > 3: y = int(sys.argv[3]); im.paste(stand(im.copy(), F[:1]).crop((0, 0, 1672, y)), (0, 0)); F = F[1:]
        stand(im, F).convert('RGB').resize((2560, 1440), Image.LANCZOS).save(f'{X}/raw/mercs/{r}-put.png')
