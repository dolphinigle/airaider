#!/usr/bin/env python3
"""The one drawn button in every state, as the game puts it together: ground colour behind, ink over it, live words.
Writes raw/show/buttons.png, at the size of a 4K screen (twice the 1920 x 1080 the screens are laid out for)."""
import glob, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

os.chdir(os.path.dirname(os.path.abspath(__file__)))
PAPER, INK = (241, 230, 204), (52, 34, 22)
CREAM, WHITE = (251, 244, 226), (255, 252, 242)
# state: ground, line, words, how far it moves down
STATES = {
    'at rest': (CREAM, INK, INK, 0), 'under the pointer': (WHITE, (122, 74, 30), INK, -2), 'pressed': ((222, 203, 164), INK, INK, 3),
    'not possible': (PAPER, (158, 142, 116), (108, 94, 74), 0),
}
DEEDS = {'the deed': ((47, 122, 79), (22, 58, 38)), 'lost for good': ((163, 51, 43), (84, 20, 16))}
HIGH = 104  # 52 on a 1080-high screen
PIECES = json.load(open('raw/cut/pieces.json'))
ICONS = glob.glob('../E-0670*/')[0]
WHERE = json.load(open(ICONS + 'where.json'))
font = lambda size, weight: (lambda f: (f.set_variation_by_axes([18, 100, weight]), f)[1])(ImageFont.truetype(glob.glob('../../v6/apps/game/fonts/merriweather/Merriweather[[]*.ttf')[0], size))


def frame(name, wide, high):
    """Corners keep their shape, the plain sides between them are stretched."""
    p = Image.open(f'raw/cut/{name}.webp'); s = high / p.height; k = PIECES[name]
    if name in ('button-round', 'knob'): return p.resize((wide, high), Image.LANCZOS)
    cx = k['cornerX']; tx = round(cx * s); out = Image.new('RGBA', (wide, high))
    for box, x, w in (((0, 0, cx, p.height), 0, tx), ((cx, 0, p.width - cx, p.height), tx, wide - 2 * tx), ((p.width - cx, 0, p.width, p.height), wide - tx, tx)):
        out.paste(p.crop(box).resize((w, high), Image.LANCZOS), (x, 0))
    return out


def printed(piece, ground, ink):
    a = np.asarray(piece).astype(float) / 255
    rgb = np.array(ink) + (np.array(ground) - np.array(ink)) * a[..., :1]
    return Image.fromarray(np.dstack([rgb, a[..., 3] * 255]).round().astype('uint8'), 'RGBA')


def button(sheet, at, name, wide, ground, ink, words, text, icon=None, pale=False, down=0):
    x, y = at[0], at[1] + down
    piece = printed(frame(name, wide, HIGH), ground, ink); sheet.paste(piece, (x, y), piece)
    draw = ImageDraw.Draw(sheet); f = font(40, 700); length = draw.textlength(text, font=f) if text else 0
    size = 60 if icon else 0; gap = 16 if icon and text else 0; left = x + (wide - size - gap - length) / 2
    if icon:
        i = Image.open(f'{ICONS}raw/cut/{WHERE[icon]}.png' if os.path.exists(f'{ICONS}raw/cut/{WHERE[icon]}.png') else f'{ICONS}raw/cut/{WHERE[icon]}.webp').convert('RGBA').resize((size, size), Image.LANCZOS)
        if pale: i = Image.blend(Image.new('RGBA', i.size, PAPER + (0,)), Image.merge('RGBA', (*[i.convert('L')] * 3, i.getchannel('A'))), .7)
        sheet.paste(i, (round(left), y + (HIGH - size) // 2), i)
    if text: draw.text((left + size + gap, y + HIGH / 2 - 2), text, font=f, fill=words, anchor='lm')


def main():
    sheet = Image.new('RGB', (2560, 1500), PAPER); draw = ImageDraw.Draw(sheet); small = font(30, 400)
    columns = [60, 860, 1500, 1900]
    y = 60
    for state, (ground, ink, words, down) in STATES.items():
        draw.text((columns[0], y + HIGH / 2), state, font=small, fill=(110, 92, 70), anchor='lm')
        pale = state == 'not possible'
        button(sheet, (columns[1] - 360, y), 'button-long', 560, ground, ink, words, 'Make a thrall', 'Buttons / Make a thrall', pale, down)
        button(sheet, (columns[1] + 260, y), 'button-short', 300, ground, ink, words, 'Rename', None, pale, down)
        button(sheet, (columns[2] - 20, y), 'button-round', HIGH, ground, ink, words, '', 'Menus and layers / Settings', pale, down)
        y += 170
    for deed, (ground, ink) in DEEDS.items():
        draw.text((columns[0], y + HIGH / 2), deed, font=small, fill=(110, 92, 70), anchor='lm')
        light = tuple(min(255, round(c * 1.18 + 10)) for c in ground); dark = tuple(round(c * .8) for c in ground)
        for x, g, d in ((columns[1] - 360, ground, 0), (columns[1] + 40, light, -2), (columns[1] + 440, dark, 3)):
            button(sheet, (x, y), 'button-short', 360, g, ink, CREAM, 'Keep Fenn' if deed == 'the deed' else 'Dismiss', None, False, d)
        y += 170
    draw.text((columns[0], y + HIGH / 2), 'any length', font=small, fill=(110, 92, 70), anchor='lm')
    button(sheet, (columns[1] - 360, y), 'button-long', 1500, CREAM, INK, INK, 'A much longer name in another language', 'Buttons / Send')
    sheet = sheet.crop((0, 0, 2060, y + 170)); os.makedirs('raw/show', exist_ok=True); sheet.save('raw/show/buttons.png'); print(sheet.size)


if __name__ == "__main__": main()
