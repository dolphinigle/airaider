"""Exercise native registration, guide proof, clipping and delivered ground offline."""
import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image, ImageDraw


REPO = Path(__file__).resolve().parents[2]
TOOLS = REPO / 'v6' / 'tools' / 'merc-looks'
sys.path.insert(0, str(TOOLS))
import cut as native


def guide_vs_contact():
    rgba = np.zeros((28, 30, 4), dtype=np.uint8)
    rgba[7:18, 9:18] = (20, 19, 18, 255)
    rgba[-1, 12:15] = (0, 255, 255, 255)
    art = rgba[..., 3] > 40
    art[-1] = False  # The game's figure mask has classified this as divider color.
    registered = np.zeros_like(art)
    registered[-1] = True
    evidence = []
    assert native.verify_key_fringe(art, rgba, registered, evidence, inset=True)
    assert evidence == [{'bottom': 3}]
    assert not native.verify_key_fringe(art, rgba, np.zeros_like(registered), [], inset=True)
    art[-3:-1, 12:15] = True  # A painted object runs into the suspected divider.
    assert not native.verify_key_fringe(art, rgba, registered, [], inset=True)
    art[-1, 12:15] = True
    assert not native.frame_fits(art, rgba, inset=True)
    assert native.frame_fits(art, rgba)  # Archived feet-on-edge behavior stays reproducible.


def fixture(directory, sheet):
    splash = Image.new('RGBA', (1024, 1024))
    draw = ImageDraw.Draw(splash)
    draw.ellipse((50, 50, 720, 970), fill=(115, 78, 44, 255))
    draw.rectangle((765, 0, 770, 1023), fill=(0, 255, 255, 255))
    for top in range(30, 1024, 256):
        draw.ellipse((803, top, 987, top + 190), fill=(130, 92, 66, 255))
    splash.save(directory / 'splash.png')
    sheet.save(directory / 'sheet.png')
    (directory / 'spec.json').write_text(json.dumps({
        'height_cm': 170, '_offlinePoseDelivery': 'webp-q95-v1', '_offlineArtLayout': 'inset-layout-v1',
    }))


def cut_directory(directory):
    process = subprocess.run([sys.executable, TOOLS / 'cut.py', directory, '--sprite-review'],
                             capture_output=True, text=True)
    return process, json.loads((directory / 'report.json').read_text())


def main():
    guide_vs_contact()
    with Image.open(TOOLS / 't-inset-mag.png') as template:
        sheet = template.resize((1413, 1113), Image.NEAREST)
    with TemporaryDirectory() as output:
        folder = Path(output)
        fixture(folder, sheet)
        process, report = cut_directory(folder)
        checks = report['checks']
        assert process.returncode == 0 and checks['ok'], process.stderr
        assert checks['cells_found'] == checks['frames_pass'] == 14 and not checks['canvas_clip']
        assert report['art_layout'] == 'inset-layout-v1'
        gaps = [frame['feet_gap_px'] for frame in checks['frames'].values()]
        assert min(gaps) >= 20 and max(gaps) <= 24, gaps
        for role in native.cut.NAMES:
            with Image.open(folder / f'u-{role}.webp') as delivery:
                alpha = np.asarray(delivery.getchannel('A'))
                assert abs(np.flatnonzero((alpha > 40).any(1))[-1] - native.cut.GROUND) <= 1
        # Add non-guide ink to the actual native side and bottom cut boundaries.
        attack = checks['frames']['attack']['cell']
        hurt = checks['frames']['hurt']['cell']
        draw = ImageDraw.Draw(sheet)
        draw.rectangle((hurt[0], hurt[1] + 170, hurt[0] + 80, hurt[1] + 177), fill=(19, 19, 19))
        draw.rectangle((attack[0] + 70, attack[3] - 75, attack[0] + 90, attack[3] - 1), fill=(19, 19, 19))
        sheet.save(folder / 'sheet.png')
        failed, report = cut_directory(folder)
        assert failed.returncode != 0 and 'Some frames touch their edge: hurt, attack' in report['checks']['flags']
        # The unchanged splash gate still holds a nontransparent vignette on the outer edge.
        with Image.open(folder / 'splash.png') as image:
            clipped = image.copy()
        ImageDraw.Draw(clipped).rectangle((0, 334, 80, 369), fill=(115, 78, 44, 200))
        clipped.save(folder / 'splash.png')
        failed, report = cut_directory(folder)
        assert failed.returncode != 0 and 'The splash touches its edge or the line' in report['checks']['flags']
    print(json.dumps({'registered_frames': len(gaps), 'native_floor_gap_px': [min(gaps), max(gaps)],
                      'delivered_ground_px': native.cut.GROUND,
                      'preserved_holds': ['true side contact', 'true bottom contact', 'splash edge', 'ambiguous cyan']}))


if __name__ == '__main__':
    main()
