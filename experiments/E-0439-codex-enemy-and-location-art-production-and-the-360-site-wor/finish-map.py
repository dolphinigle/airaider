"""Verify a native map, encode the game JPEG, and prepare review copies."""
import argparse
import hashlib
import json
from pathlib import Path
import runpy
import sys

from PIL import Image, ImageDraw, ImageFont, JpegImagePlugin

STAGE = Path(__file__).resolve().parent
REPO = STAGE.parent.parent
TRIAL = next((REPO / 'experiments').glob('E-0408-*'))
ORIGINAL = TRIAL / 'paint-4-high-v6-3072x2048.jpg'
NATIVE = (3072, 2048)


def read_opaque(path):
    image = Image.open(path)
    assert image.size == NATIVE, (path, image.size)
    alpha = image.convert('RGBA').getchannel('A').getextrema()
    assert alpha == (255, 255), (path, alpha)
    return image, alpha


def prepare_overlay(layout, painting, out):
    # Adapt the staged fine-grid layout for the original E-0408 biome and home overlay.
    biome_layout = {
        **layout['painted'],
        'homes': [{**h, 'cell': h['paintedCell']} for h in layout['homes']],
    }
    geometry = out / 'overlay-input-360.json'
    geometry.write_text(json.dumps(biome_layout) + '\n')
    output = out / 'overlay-360-biomes.jpg'
    previous = sys.argv
    try:
        sys.argv = [str(TRIAL / 'overlay.py'), str(geometry), str(painting), str(output)]
        runpy.run_path(str(TRIAL / 'overlay.py'), run_name='__main__')
    finally:
        sys.argv = previous
    return output


def prepare_territory_overlay(layout, painting, out):
    # The exact full-port territory edges and runtime center for each site.
    with Image.open(painting) as candidate:
        base = candidate.convert('RGBA')
    marked = Image.new('RGBA', base.size)
    draw = ImageDraw.Draw(marked)
    w, h = layout['W'], layout['H']
    cw, ch = [p / c for p, c in zip(base.size, (w, h))]
    owners = {cell: t['id'] for t in layout['terr'] for cell in t['cells']}
    for cell, owner in owners.items():
        x, y = cell % w, cell // w
        if x < w - 1 and owners.get(cell + 1) not in (None, owner):
            draw.line(((x + 1) * cw, y * ch, (x + 1) * cw, (y + 1) * ch), fill=(255, 244, 206, 120), width=2)
        if y < h - 1 and owners.get(cell + w) not in (None, owner):
            draw.line((x * cw, (y + 1) * ch, (x + 1) * cw, (y + 1) * ch), fill=(255, 244, 206, 120), width=2)
    for t in layout['terr']:
        if t.get('home'):
            continue
        cell = t['seed']
        x, y = (cell % w + 0.5) * cw, (cell // w + 0.5) * ch
        draw.ellipse((x - 3, y - 3, x + 3, y + 3), outline=(255, 227, 145, 240), width=1)
    for home in layout['homes']:
        cell = home['paintedCell']
        x = (cell % layout['painted']['W'] + 0.5) * base.width / layout['painted']['W']
        y = (cell // layout['painted']['W'] + 0.5) * base.height / layout['painted']['H']
        draw.ellipse((x - 26, y - 26, x + 26, y + 26), outline=(255, 56, 45, 230), width=4)
    output = out / 'overlay-360-territories.jpg'
    Image.alpha_composite(base, marked).convert('RGB').save(output, quality=92, optimize=True)
    return output


def prepare_contact(old, new, guide, overlay, out):
    panels = [('Shipped map', old), ('New painting', new), ('360-site reference', guide), ('Biome and home overlay', overlay)]
    wide, tall, gutter, caption = 768, 512, 12, 30
    sheet = Image.new('RGB', (2 * wide + gutter, 2 * (tall + caption) + gutter), '#1c211f')
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf', 17)
    for i, (label, path) in enumerate(panels):
        x, y = i % 2 * (wide + gutter), i // 2 * (tall + caption + gutter)
        with Image.open(path) as image:
            sheet.paste(image.convert('RGB').resize((wide, tall), Image.LANCZOS), (x, y + caption))
        draw.text((x + 8, y + 4), label, fill='#f5f2e8', font=font)
    output = out / 'review-360-contact.jpg'
    sheet.save(output, quality=91, optimize=True)
    return output


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--input', type=Path, default=STAGE / 'paint-360-high-v6-3072x2048.png')
    parser.add_argument('--output-dir', type=Path, default=STAGE)
    args = parser.parse_args()
    layout = json.loads((STAGE / 'layout-360.json').read_text())
    assert [layout['W'], layout['H'], len(layout['terr']), len(layout['homes'])] == [60, 40, 369, 9]
    source, alpha = read_opaque(args.input)
    args.output_dir.mkdir(parents=True, exist_ok=True)
    final = args.output_dir / 'world-360-native.jpg'
    with Image.open(ORIGINAL) as accepted:
        source.convert('RGB').save(final, qtables=accepted.quantization, subsampling=JpegImagePlugin.get_sampling(accepted), optimize=True,
                                   icc_profile=source.info.get('icc_profile'))
    with Image.open(final) as saved:
        assert saved.size == NATIVE and saved.mode == 'RGB'
    overlay = prepare_overlay(layout, final, args.output_dir)
    territories = prepare_territory_overlay(layout, final, args.output_dir)
    contact = prepare_contact(ORIGINAL, final, STAGE / 'layout-360.png', overlay, args.output_dir)
    files = [args.input, final, overlay, territories, contact]
    manifest = {
        'nativeSize': NATIVE, 'sourceMode': source.mode, 'sourceAlphaExtrema': alpha,
        'sha256': {p.name: hashlib.sha256(p.read_bytes()).hexdigest() for p in files},
    }
    (args.output_dir / 'art-verification.json').write_text(json.dumps(manifest, indent=2) + '\n')
    print(json.dumps(manifest))


if __name__ == '__main__':
    main()
