"""E-0795: a true dragon against a whole squad on the game's stage: huge.py <sheet> <room> <name> <width on the stage> [left edge]"""
import sys, json; sys.path.insert(0, '.'); import heights as H, numpy as np; from PIL import Image, ImageDraw, ImageFilter
CAST = H.SHEETS.parent / 'cast'; SQUAD = ['orc-man--melee-unorthodox-1', 'westerner-woman--magic-unorthodox-1', 'elf-man--ranged-unorthodox-1']; Q = '/mnt/work/airaider/assets/v6/quest-ui/'
def stage(k, room, wide, left, squad=SQUAD):
    r = Image.open(next((H.REPO / 'experiments').glob('E-0676-*')) / f'raw/pics/{room}.webp').convert('RGBA').resize((2160, 1080), Image.LANCZOS); sky = Image.linear_gradient('L').resize((1920, 1080)); s = Image.composite(Image.new('RGB', (1920, 1080), (226, 150, 96)), Image.new('RGB', (1920, 1080), (62, 66, 104)), sky); r = r.crop((120, 0, 2040, 1080)); s.paste(r, (0, H.FLOOR - round(.93 * 1080)), r)
    down = H.FLOOR + (30 if wide > 800 else 0); i, tall, low, feet = H.body(k); z = wide / i.width; e = i.resize((round(wide), round(i.height * z)), Image.LANCZOS).transpose(Image.FLIP_LEFT_RIGHT); men = []
    for n, m in enumerate(squad):
        d = json.loads((CAST / f'{m}.json').read_text()); p = d['poses']['idle']; x0, y0, x1, y1 = p['box']; g = Image.open(CAST / f'{m}.webp').convert('RGBA').crop((x0, y0, x1, y1)); q = H.CM / d['pxPerCm']; men.append((g.resize((round(g.width * q), round(g.height * q)), Image.LANCZOS), p['low'] * g.height * q, 190 + n * 250))
    sh = Image.new('L', s.size, 0); dr = ImageDraw.Draw(sh); top = down - low * z
    [dr.ellipse((x - 100, H.FLOOR - 15, x + 100, H.FLOOR + 15), fill=200) for _, _, x in men]
    # the shadow of a large one follows its own lower edge: wherever the body comes down to the floor there is dark under it
    a = np.asarray(e.getchannel('A')) > 120; edge = np.where(a.any(0), a.shape[0] - 1 - a[::-1].argmax(0), -1)
    for x in range(0, e.width, 6):
        if edge[x] > (low - .16 * i.height) * z: y = top + edge[x]; dr.ellipse((left + x - 46, y - 13, left + x + 46, y + 19), fill=235)
    s.paste(Image.new('RGB', s.size, (10, 7, 16)), (0, 0), sh.filter(ImageFilter.GaussianBlur(9))); s.paste(e, (round(left), round(down - low * z)), e)
    for g, lo, x in men: s.paste(g, (x - g.width // 2, round(H.FLOOR - lo)), g)
    b = Image.open(Q + 'boss-bar.webp').convert('RGBA'); b = b.resize((864, round(864 * b.height / b.width)), Image.LANCZOS); s.paste(b, (528, 160), b); s.paste(Image.new('RGB', (1920, 175), (23, 19, 31)), (0, 905))
    print(k, room, 'crown', round(tall * z), 'points =', round(tall * z / H.CM), 'cm; top at y', round(H.FLOOR - low * z), 'right edge', round(left + wide)); return s
if __name__ == '__main__':
    k, room, name, wide = sys.argv[1:5]; stage(k, room, float(wide), float(sys.argv[5]) if len(sys.argv) > 5 else 980).save(f'raw/{name}.jpg', quality=90)
