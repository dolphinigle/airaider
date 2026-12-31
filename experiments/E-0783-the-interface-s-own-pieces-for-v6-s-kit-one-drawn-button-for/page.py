#!/usr/bin/env python3
"""The buttons on a page to try: raw/page/index.html with the drawn frames, coloured as the game will colour them."""
import json, os, shutil
from PIL import Image
import show

STATES = {'rest': show.STATES['at rest'], 'over': show.STATES['under the pointer'], 'down': show.STATES['pressed'], 'off': show.STATES['not possible']}
KINDS = {'plain': STATES}
for kind, (ground, ink) in zip(('deed', 'lost'), show.DEEDS.values()):
    KINDS[kind] = {'rest': (ground, ink), 'over': (tuple(min(255, round(c * 1.18 + 10)) for c in ground), ink), 'down': (tuple(round(c * .8) for c in ground), ink)}
ICONS = {'thrall': 'Buttons / Make a thrall', 'send': 'Buttons / Send', 'settings': 'Menus and layers / Settings', 'roster': 'Menus and layers / Roster', 'map': 'Menus and layers / Map'}

os.makedirs('raw/page', exist_ok=True)
css = []
for kind, states in KINDS.items():
    for state, look in states.items():
        for shape in ('long', 'round'):
            piece = show.printed(Image.open(f'raw/cut/button-{shape}.webp'), look[0], look[1]); name = f'{kind}-{state}-{shape}.webp'
            piece.resize((round(piece.width * 208 / piece.height), 208), Image.LANCZOS).save(f'raw/page/{name}', lossless=True)
corner = round(show.PIECES['button-long']['cornerX'] * 208 / show.PIECES['button-long']['height'])
for kind in KINDS:
    when = {'rest': '', 'over': ':hover', 'down': ':active', 'off': ':disabled'}
    for state in KINDS[kind]:
        for shape, sel in (('long', ''), ('round', '.round')):
            url = f'url({kind}-{state}-{shape}.webp)'
            rule = f'background-image:{url}' if shape == 'round' else f'border-image-source:{url}'
            css.append(f'.{kind}{sel}{when[state]}{{{rule}}}')
for name, key in ICONS.items(): shutil.copy(f'{show.ICONS}raw/cut/{show.WHERE[key]}.webp', f'raw/page/{name}.webp')
page = open('page.html').read().replace('/*STATES*/', '\n'.join(css)).replace('CORNER', str(corner))
open('raw/page/index.html', 'w').write(page); print(corner, len(os.listdir('raw/page')))
