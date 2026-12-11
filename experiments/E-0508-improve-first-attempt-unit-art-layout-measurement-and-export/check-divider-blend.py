"""Replay exact source-edge proofs and protect real silhouette pixels without providers."""
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image


HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
TOOLS = REPO / 'v6' / 'tools' / 'merc-looks'
sys.path.insert(0, str(TOOLS))
import cut as native


ARCHIVE = HERE / 'raw'
CASES = {
    'light': ('first-attempt-pilot-v3-r2/thrall/orc-man/thrall-cooking-2', 'celebrate', 'detached', 3),
    'middle': ('first-attempt-pilot-v3-r2/thrall/elf-woman/thrall-alchemy-3', 'work', 'detached', 34),
    'doctor': ('first-attempt-pilot-v2-r3/thrall/dragonkin-man/thrall-doctor-2', 'celebrate', 'transparent-gap', 4),
}


def layers(path):
    with Image.open(path) as image:
        source = np.asarray(image.convert('RGBA')).copy()
    keyed, _ = native.sheet_image(path)
    outer, _ = native.clean_outer_guides(keyed)
    cleaned, _ = native.clean_inner_fringe(outer)
    return source, keyed, cleaned


def accepted_fits(im, role):
    cells, rows, lines, _, _ = native.registered_cells(im)
    cyan, line, alpha = native.cut.masks(im)
    near = native.cut.grow(cyan & native.guide_core(im, rows, lines), 3)
    left, top, right, bottom = cells[native.cut.NAMES.index(role)]
    cell = np.s_[top:bottom, left:right]
    figure = native.cut.figure(line[cell], alpha[cell])
    return native.verify_key_fringe(figure, im[cell], near[cell], [], inset=True)


def replay(output, tag, rel, role, kind, count):
    source = ARCHIVE / rel
    sheet = source / 'sheet.png'
    sheet_hash = native.digest(sheet)
    raw, keyed, original = layers(sheet)
    cleaned, components = native.clean_divider_blends(raw, keyed, original)
    points = {(p['xy'][0], p['xy'][1]) for component in components for p in component['pixels']}
    assert all((component['role'], component['kind']) == (role, kind) for component in components)
    assert len(points) == count
    assert np.array_equal(original[..., :3], cleaned[..., :3])
    changed = np.transpose(np.where(cleaned[..., 3] != original[..., 3]))
    assert {(int(x), int(y)) for y, x in changed} == points
    assert all(cleaned[y, x, 3] == 0 for x, y in points)
    assert not accepted_fits(original, role) and accepted_fits(cleaned, role)

    directory = output / tag
    directory.mkdir()
    for name in ('sheet.png', 'splash.png', 'spec.json'):
        shutil.copyfile(source / name, directory / name)
    request = directory / native.DIVIDER_REQUEST
    request.write_text(json.dumps({'policy': native.DIVIDER_POLICY, 'sheet_sha256': sheet_hash}) + '\n')
    command = [sys.executable, TOOLS / 'cut.py', directory, '--sprite-review']
    result = subprocess.run(command, capture_output=True, text=True)
    assert result.returncode == 0, result.stderr
    report_path = directory / 'report.json'
    report_sha = native.digest(report_path)
    report = json.loads(report_path.read_text())
    assert report['checks']['ok'] and report['divider_blend'] == {
        'policy': native.DIVIDER_POLICY, 'sheet_sha256': sheet_hash, 'request_sha256': native.digest(request),
        'components': components, 'removed_pixels': count,
    }
    assert native.digest(sheet) == native.digest(directory / 'sheet.png') == sheet_hash
    # A previously prepared workspace cannot be recut by adding the opt-in file.
    (directory / 'sprite-prepared.json').write_text('{}\n')
    blocked = subprocess.run(command, capture_output=True, text=True)
    assert blocked.returncode and native.digest(report_path) == report_sha
    return {'role': role, 'kind': kind, 'count': count, 'sheet_sha256': sheet_hash, 'report_sha256': report_sha}


def protect_art():
    source, keyed, base = layers(TOOLS / 't-inset-mag.png')
    role = 'celebrate'
    cells, _, _, _, _ = native.registered_cells(base)
    x, top, _, _ = cells[native.cut.NAMES.index(role)]
    y = top + 32
    ambiguous = (116, 116, 165, 255)
    ink = (12, 12, 12, 255)
    mix = (170, 85, 255, 255)
    fixtures = {
        'real-ink': [(0, 0, ink, ink), (1, 0, ink, ink)],
        'real-fill': [(0, 0, (230, 150, 30, 255), (230, 150, 30, 255)), (1, 0, ink, ink)],
        'turquoise-art': [(0, 0, (15, 215, 218, 255), (15, 215, 218, 255)), (1, 0, ink, ink)],
        'ambiguous-color': [(0, 0, (125, 90, 155, 255), ambiguous)],
        'recognized-divider-without-two-clear-pixels': [
            (0, 0, mix, (90, 90, 215, 255)), (2, 0, ink, ink), (3, 0, ink, ink),
        ],
        'partly-proven-component': [(0, 0, mix, ambiguous), (0, 1, (125, 90, 155, 255), ambiguous)],
        'diagonal-ink-contact': [(0, 0, mix, ambiguous), (1, 1, ink, ink)],
    }
    for name, patches in fixtures.items():
        raw, preclean, original = source.copy(), keyed.copy(), base.copy()
        for dx, dy, native_pixel, keyed_pixel in patches:
            raw[y + dy, x + dx] = native_pixel
            preclean[y + dy, x + dx] = original[y + dy, x + dx] = keyed_pixel
        assert not accepted_fits(original, role), name
        revised, components = native.clean_divider_blends(raw, preclean, original)
        assert not components and np.array_equal(revised, original), name
        assert not accepted_fits(revised, role), name
    return list(fixtures)


if __name__ == '__main__':
    negatives = protect_art()
    with TemporaryDirectory() as folder:
        cases = {tag: replay(Path(folder), tag, *case) for tag, case in CASES.items()}
    print(json.dumps({'cases': cases, 'negative_holds': negatives}, indent=2))
