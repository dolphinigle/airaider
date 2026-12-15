"""D-1103 point 923: the sheet's look reference for a merc still on the shared set art (E-0213 / E-0354, public/img/units).

A redraw's sheet is drawn from its run's splash.png: the splash left of one vertical cyan line, four face portraits stacked right of
it, on transparency (1024x1024, the layout cut.py splash_gaps reads). A shared-set merc has no such file, so this composes one from
the set's own cut pictures: <prefix>-splash.webp fitted left of the line at x 766-769, the four <prefix>-face*.webp right of it.

  python3 setref.py <prefix> <out.png>      (prefix: .../public/img/units/<race>-<gender>/<key>)
"""
import json
from pathlib import Path
import sys
from PIL import Image
from splash_panel import OPAQUE_PANEL, delivery_mode

W = H = 1024
LINE_X, LINE_W, MARGIN, FACE = 766, 4, 16, 232
FACES = ['face', 'face-happy', 'face-serious', 'face-shocked']


def main(prefix, out):
    sheet = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    sheet.paste((0, 255, 255, 255), (LINE_X, 0, LINE_X + LINE_W, H))
    sp = Image.open(f'{prefix}-splash.webp').convert('RGBA')
    spec = Path(f'{prefix}.spec.json')
    mode = delivery_mode(json.loads(spec.read_text())) if spec.is_file() else None
    if mode == OPAQUE_PANEL:
        if sp.getchannel('A').getextrema() != (255, 255):
            raise ValueError('The installed painted splash must be fully opaque')
        sheet.paste(sp.resize((LINE_X, H), Image.LANCZOS), (0, 0))
    else:
        sp = sp.crop(sp.getbbox() or (0, 0, *sp.size))
        bw, bh = LINE_X - 2 * MARGIN, H - 2 * MARGIN
        k = min(bw / sp.width, bh / sp.height)
        sp = sp.resize((max(1, round(sp.width * k)), max(1, round(sp.height * k))), Image.LANCZOS)
        sheet.alpha_composite(sp, (MARGIN + (bw - sp.width) // 2, H - MARGIN - sp.height))
    col0, col_w = LINE_X + LINE_W, W - LINE_X - LINE_W
    gap = (H - 4 * FACE) / 5
    for i, name in enumerate(FACES):
        f = Image.open(f'{prefix}-{name}.webp').convert('RGBA').resize((FACE, FACE), Image.LANCZOS)
        sheet.alpha_composite(f, (col0 + (col_w - FACE) // 2, round(gap + i * (FACE + gap))))
    sheet.save(out)


if __name__ == '__main__':
    if len(sys.argv) != 3:
        print(__doc__, file=sys.stderr); sys.exit(2)
    main(sys.argv[1], sys.argv[2])
