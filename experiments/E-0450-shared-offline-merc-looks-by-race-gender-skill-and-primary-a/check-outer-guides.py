"""Regression for isolated outer cyan guide fragments and protected foreground."""
import hashlib
import json
from pathlib import Path
import sys

import numpy as np
from PIL import Image


HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / 'v6/tools/merc-looks'))
import cut


def compare(source, cleaned):
    delta = source[..., 3] != cleaned[..., 3]
    assert np.array_equal(source[..., :3], cleaned[..., :3])
    assert not np.any(cleaned[..., 3][delta])
    assert np.all(cut.guide_tone(source)[delta])
    assert cut.registered_cells(source)[0] == cut.registered_cells(cleaned)[0]
    return int(delta.sum())


def synthetic():
    # The edge cases share the project template's real separator geometry.
    source, _ = cut.source_image(HERE / 't-v76-idle.png')
    source[-8:, :32] = 0
    width = source.shape[1]
    for start, end in [(18, 35), (154, 215), (300, 340), (565, 615)]:
        source[-1, start:end] = (13, 220, 235, 85)
    # This cyan-painted gear is opaque and extends inside the edge.
    source[-9:, 400:533] = (30, 219, 232, 255)
    source[-1, 395:400] = (30, 219, 232, 82)
    # Even inside a valid guide run, the sole's touch point wins.
    source[-7:-1, 586:604] = (64, 46, 30, 255)
    # A three-row translucent cyan shape is too thick to be a thin guide.
    source[-3:, 72:112] = (16, 227, 237, 105)
    cleaned, _ = cut.clean_outer_guides(source)
    assert compare(source, cleaned) > 0
    for start, end in [(154, 215), (300, 340), (565, 615)]:
        patch = source[-2:, start:end]
        art = patch[..., 3] >= 160
        assert np.array_equal(cleaned[-2:, start:end][art], patch[art])
        assert np.any(cleaned[-1, start:end, 3] == 0)
    assert np.array_equal(cleaned[-9:, 395:533], source[-9:, 395:533])
    assert np.array_equal(cleaned[-7:, 586:604], source[-7:, 586:604])
    assert np.array_equal(cleaned[-3:, 72:112], source[-3:, 72:112])
    assert np.array_equal(cleaned[-1, 18:35], source[-1, 18:35])
    single, _ = cut.source_image(HERE / 't-v76-idle.png')
    # One cyan edge stroke alone can be a long effect and is ambiguous.
    single[-1, 50:225] = (16, 227, 237, 105)
    original = single.copy()
    single, _ = cut.clean_outer_guides(single)
    assert np.array_equal(single[-1, 50:225], original[-1, 50:225])
    return {'partial_fragments_removed': True, 'short_marks_preserved': True,
            'thick_translucent_cyan_preserved': True, 'ambiguous_single_stroke_preserved': True,
            'opaque_gear_and_nearby_fringe_preserved': True}


def inset():
    template, _ = cut.source_image(HERE / 't-v76-idle.png')
    for edge, orient in (
        ('top', lambda im: im), ('bottom', lambda im: im[::-1]),
        ('left', lambda im: im.transpose(1, 0, 2)), ('right', lambda im: im.transpose(1, 0, 2)[::-1]),
    ):
        source = template.copy()
        side = orient(source)
        side[:12] = 0
        side[2:6] = (15, 228, 236, 246)
        side[1] = (34, 133, 145, 85)
        side[6] = (34, 133, 145, 128)
        side[6, 50:64] = (15, 220, 228, 168)
        side[5:16, 211:221] = (30, 218, 231, 255)
        cleaned, report = cut.clean_outer_guides(source)
        assert report['inset_guide_pixels'][edge] > 0
        assert not orient(cleaned)[1:7, 30:40, 3].any()
        assert not orient(cleaned)[6, 50:64, 3].any()
        assert np.array_equal(orient(cleaned)[5:16, 211:221], side[5:16, 211:221])
        compare(source, cleaned)
    # Cyan gear that does not run nearly the whole length is foreground.
    close = template.copy()
    close[-10:] = 0
    close[-6:-2, 200:350] = (28, 214, 227, 255)
    cleaned, report = cut.clean_outer_guides(close)
    assert 'bottom' not in report['inset_guide_pixels']
    assert np.array_equal(cleaned[-10:], close[-10:])
    return {'all_four_inset_orientations': True, 'opaque_and_short_gear_preserved': True}


def main():
    original = HERE / 'raw/draws/southerner-man/lore-2/sheet.png'
    source, _ = cut.source_image(original)
    cleaned, repair = cut.clean_outer_guides(source)
    delta = source[..., 3] != cleaned[..., 3]
    assert not np.any(delta[-2:, 6:-6] & (source[-2:, 6:-6, 3] >= 128))
    proof = {
        'source_sha256': hashlib.sha256(original.read_bytes()).hexdigest(),
        'removed': compare(source, cleaned), 'repair': repair,
        'bottom_cyan_percent': cut.cut.border(cut.cut.masks(cleaned)[0])['bottom'],
    }
    assert proof['bottom_cyan_percent'] < cut.cut.BORDER_PCT
    prior = next((ROOT / 'experiments').glob('E-0448-*'))
    e0448 = {}
    for name in ('b', 'c'):
        original, _ = cut.source_image(prior / f'raw/{name}/sheet.png')
        cleaned, report = cut.clean_outer_guides(original)
        count = compare(original, cleaned)
        assert not report['inset_guide_pixels']
        e0448[name] = {'removed': count, 'partial_fragment_pixels': report['thin_fragment_pixels']}
    print(json.dumps({'lore': proof, 'e0448': e0448, 'synthetic': synthetic(), 'inset': inset()}, indent=2))


if __name__ == '__main__':
    main()
