"""The picture attached to a room's prompt: its five people already on their places from picture.txt, on plain grey. One room at a time (the designer: never many pictures before the first is judged).
  python3 place_five.py ask <room>            -> E-0664 raw/mercs/<room>.png and prompts/<room>.txt, for its api.py
  python3 place_five.py put <room>            -> raw/mercs/<room>-put.png: our people back on the same places; EDGE: the back edge of the bar's top as drawn, px of 1672 x 941, hides the first person below it"""
import os, sys, glob; H = os.path.dirname(os.path.abspath(__file__)); X = glob.glob(H + '/../E-0664-*')[0]; [sys.path.insert(0, p) for p in (glob.glob(H + '/../E-0651-*')[0], H)]
from PIL import Image, ImageDraw
import spots as S, prompt as Q
NEAR, BACK, FAR, BEHIND = (48, 92), (43, 85), (38, 78), (43, 66)   # height and feet, % of the picture; BEHIND: behind a front piece, its top at their waist
# The dummies stand calmly on both feet, never jump, crouch, sit or swing, and fit the place (the designer: "ensure the sprites are the proper ones"); Haiku read each unit's frames. 0 idle, 2 leisure
BAR, CAT, LAUGH, PICK, LAMP = ('orc-man--cooking-5', 0), ('orc-woman--mining-2', 2), ('northerner-man--two-handed-heavy-4', 2), ('easterner-man--mining-4', 0), ('elf-man--mining-4', 0)
BOW, BOOK, ORB, FLAG = ('dragonkin-man--bow-4', 0), ('wolfkin-man--crafting-2', 2), ('southerner-man--mining-5', 0), ('dragonkin-woman--melee-unorthodox-4', 0)
CHICK, PARCEL, KITTEN, ROPE, SWEET = [(u, 0) for u in ('easterner-man--thrall-cooking-1', 'elf-woman--thrall-lore-3', 'wolfkin-man--thrall-smithing-3', 'orc-man--thrall-mining-4', 'northerner-woman--thrall-cooking-2')]   # thralls
# room: [(unit, frame, x %, depth)], as the table says; the first stands behind the front piece where there is one
FIVE = {'minstrels-taproom': [(*BAR, 12, BEHIND), (*CAT, 73, NEAR), (*LAUGH, 55, FAR), (*PICK, 38, NEAR), (*LAMP, 89, BACK)],
  'well-run-contracts-office': [(*BOW, 10, BACK), (*BOOK, 28, NEAR), (*ORB, 49, BACK), (*LAMP, 69, NEAR), (*FLAG, 89, FAR)],
  'comfortable-captive-yard': [(*CHICK, 10, FAR), (*PARCEL, 27, NEAR), (*KITTEN, 49, BACK), (*ROPE, 71, NEAR), (*SWEET, 90, FAR)]}
EDGE = {'minstrels-taproom': [(0, 485), (100, 480), (150, 470), (200, 460), (250, 460), (300, 447), (350, 418), (420, 400)]}   # Haiku over a numbered ladder, three reads at each x
# after the drawing: the five moved by hand into the open floor of the picture as drawn (the designer: "you can do the move yourself"), from a map of floor dots read by Haiku
MOVED = {'well-run-contracts-office': [(*BOW, 9, (43, 84)), (*BOOK, 28, (48, 92)), (*ORB, 62, (40, 79)), (*LAMP, 91, (47, 91)), (*FLAG, 74, (36, 70))],
  'comfortable-captive-yard': [(*CHICK, 13, (34, 62)), (*PARCEL, 24, (48, 92)), (*KITTEN, 45, (44, 86)), (*ROPE, 59.5, (47, 91)), (*SWEET, 84, (33, 60))]}
# who faces left; every sprite is drawn facing right (the designer: not all to the right): each faces the one they talk to or what they use, and nobody at an edge faces out of the room
LEFT = {'minstrels-taproom': {38, 73, 89}, 'well-run-contracts-office': {28, 74, 91}, 'comfortable-captive-yard': {45, 84}}
# rooms whose people come from cast.txt (from the Mage Tower on): room -> (building, [(x %, (height of a 185 cm person, feet), faces left)] in the cast's order), then the same after the move
import cast as C
CAST = {'master-mage-s-study': ('Mage Tower', [(12, BACK, False), (50, FAR, False), (31, NEAR, True), (70, NEAR, False), (89, BACK, True)])}
CAST_MOVED = {'master-mage-s-study': [(15, (40, 80), False), (52, (46, 96), False), (32, (46, 96), True), (71, (46, 96), False), (89, (43, 88), True)]}   # the platform by the telescope is far back behind a rail: all five on the main floor
def put(im, k, f, x, h, y, left):   # one of the cast, true height
    s, c = C.sprite(k, f); z = h*9.41/(185*c); s = s.resize((round(s.width*z), round(s.height*z)), Image.LANCZOS); s = s.transpose(Image.FLIP_LEFT_RIGHT) if left else s
    X = min(max(x*16.72, s.width/2+8), 1664-s.width/2); r = s.width*.34; sh = Image.new('RGBA', im.size); ImageDraw.Draw(sh).ellipse([X-r, y*9.41-r*.16, X+r, y*9.41+r*.16], fill=(0, 0, 0, 90)); im.alpha_composite(sh.filter(S.ImageFilter.GaussianBlur(4)))
    t = Image.new('RGBA', im.size); t.paste(s, (round(X-s.width/2), round(y*9.41-s.height))); im.alpha_composite(t); return round((X-s.width/2)/16.72), round((X+s.width/2)/16.72)
def people(r, moved=False): b, P = CAST[r]; return [(k, f, x, h, y, l) for (k, f), (x, (h, y), l) in zip(C.five(b), CAST_MOVED.get(r, P) if moved else P)]
def stand(im, P, r):
    if r in CAST:
        for p in sorted(P, key=lambda p: p[4]): print(p[0], p[1], put(im, *p))
        return im
    for u, n, x, (h, y) in sorted(P, key=lambda p: p[3][1]): S.paste(im, u, n, x, y, h, left=x in LEFT[r])
    return im
if __name__ == '__main__':
    k, r = sys.argv[1:3]
    if k == 'ask':
        im = Image.new('RGBA', (1672, 941), (214, 212, 208)); ImageDraw.Draw(im).rectangle([0, 72*9.41, 1672, 941], fill=(176, 172, 166)); stand(im, people(r) if r in CAST else FIVE[r], r)
        for u, n, x, d in FIVE.get(r, []):   # the piece in front of whoever stands behind it, else their legs show and the painter keeps the bar behind them (take 2)
            if d is BEHIND: y = (d[1]-d[0]*.4)*9.41; ImageDraw.Draw(im).rectangle([(x-12)*16.72, y, (x+12)*16.72, y+230], fill=(140, 136, 130))
        t = Image.new('RGB', (1672, 1115), (214, 212, 208)); t.paste(im.convert('RGB'), (0, 174)); t.save(f'{X}/raw/mercs/{r}.png')
        import re; p = next(p for _, n, p in Q.every() if re.sub('[^a-z]+', '-', n.lower()) == r); open(f'{X}/prompts/{r}.txt', 'w').write('\n\n'.join(t for _, t in p) + '\n')
    else:
        im = Image.open(f'{X}/raw/pics/tall/{r}.png').convert('RGB'); im = im.crop((0, im.height-1728, im.width, im.height)).resize((1672, 941), Image.LANCZOS).convert('RGBA')
        im.convert('RGB').resize((2560, 1440), Image.LANCZOS).save(f'{X}/raw/mercs/{r}-empty.png'); F = people(r, True) if r in CAST else MOVED.get(r, FIVE[r])
        if r in EDGE: m = Image.new('L', im.size); e = EDGE[r]; ImageDraw.Draw(m).polygon([(0, 0)]+e+[(e[-1][0], 0)], fill=255); im.paste(stand(im.copy(), F[:1], r), (0, 0), m); F = F[1:]
        stand(im, F, r).convert('RGB').resize((2560, 1440), Image.LANCZOS).save(f'{X}/raw/mercs/{r}-put.png')
