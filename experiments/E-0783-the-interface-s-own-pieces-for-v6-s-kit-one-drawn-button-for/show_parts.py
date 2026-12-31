#!/usr/bin/env python3
"""The other pieces put together as the game will: tabs, field, switch, scroll bar, signs. raw/show/parts.png, at the size of a 4K screen."""
from PIL import Image, ImageDraw

import show
from show import CREAM, DEEDS, INK, PAPER, printed

DIM = (224, 207, 172)
GREEN = DEEDS['the deed'][0]
SIGNS = ['cross', 'arrow', 'plus', 'minus', 'tick', 'sort', 'funnel', 'glass']

sheet = Image.new('RGB', (1900, 900), PAPER)
draw = ImageDraw.Draw(sheet)


def put(piece, x, y): sheet.paste(piece, (x, y), piece)


def part(name, x, y, wide, high, ground, words=''):
    put(printed(show.frame(name, wide, high), ground, INK), x, y)
    draw.text((x + 40, y + high / 2), words, font=show.font(36, 700), fill=INK, anchor='lm')


for i, (word, ground) in enumerate((('Mercs', CREAM), ('Thralls', DIM), ('Captives, a long name', DIM))):
    part('tab', 60 + i * 330, 60, 330 if i < 2 else 560, 92, ground, word)
part('field', 60, 230, 700, 92, CREAM, 'The Misfits')
for x, ground, right in ((860, GREEN, True), (1060, DIM, False)):
    part('switch', x, 236, 168, 76, ground)
    put(printed(show.frame('knob', 60, 60), CREAM, INK), x + (100 if right else 8), 244)
part('scroll-bar', 60, 400, 1500, 40, DIM)
part('scroll-handle', 300, 396, 460, 48, CREAM)
grip = Image.open('raw/cut/scroll-grip.webp'); put(printed(grip.resize((40, 23)), INK, INK), 510, 408)
for i, name in enumerate(SIGNS):
    put(printed(show.frame('button-round', 104, 104), CREAM, INK), 60 + i * 150, 520)
    for size, x, y in ((52, 86 + i * 150, 546), (24, 100 + i * 150, 670)):
        sign = Image.open(f'raw/cut/{name}.webp'); sign.thumbnail((size, size), Image.LANCZOS)
        put(printed(sign, INK, INK), x + (size - sign.width) // 2, y + (size - sign.height) // 2)
sheet.crop((0, 0, 1620, 740)).save('raw/show/parts.png')
