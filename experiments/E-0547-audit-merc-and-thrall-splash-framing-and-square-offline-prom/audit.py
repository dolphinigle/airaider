"""Measure the WebP headers of installed and stock unit splashes. Run from repo root."""
import csv
import json
import sys
from pathlib import Path


def dimensions(path):
    # VP8L stores width and height minus one as consecutive 14-bit values.
    with path.open('rb', buffering=0) as source:
        header = source.read(36)
    if header[:4] != b'RIFF' or header[8:12] != b'WEBP':
        raise ValueError(path)
    kind = header[12:16]
    if kind == b'VP8L':
        bits = int.from_bytes(header[21:25], 'little')
        return (bits & 16383) + 1, ((bits >> 14) & 16383) + 1, bool((bits >> 28) & 1)
    if kind == b'VP8X':
        width = int.from_bytes(header[24:27], 'little') + 1
        height = int.from_bytes(header[27:30], 'little') + 1
        return width, height, bool(header[20] & 16)
    if kind == b'VP8 ':
        width = int.from_bytes(header[26:28], 'little') & 16383
        height = int.from_bytes(header[28:30], 'little') & 16383
        return width, height, False
    raise ValueError(path)


public = Path('v5/public')
registry = json.loads(Path('v6/tools/merc-looks/installed.json').read_text())
paths = {public / (v['base'] + '-splash.webp'): (k, v['source'].split(':')[0])
         for k, v in registry.items()}
assert len(paths) == len(registry)
for folder in (public / 'img/units').iterdir():
    if folder.name.endswith(('-man', '-woman')):
        for path in folder.glob('*-splash.webp'):
            paths.setdefault(path, ('', 'stock'))

with Path(sys.argv[1]).open('w') as stream:
    writer = csv.writer(stream)
    writer.writerow(('path', 'look', 'source', 'kind', 'library', 'width', 'height',
                     'alpha_flag', 'full_card_loss_pct', 'axis'))
    for path, (key, source) in paths.items():
        width, height, alpha = dimensions(path)
        ratio = (4 * width) / (3 * height)
        loss = 100 * (1 - min(ratio, 1 / ratio))
        axis = 'vertical' if ratio < 1 else 'horizontal' if ratio > 1 else 'none'
        kind = 'thrall' if path.name.startswith('thrall-') else 'merc'
        library = 'shared' if '/shared/' in str(path) else 'stock'
        writer.writerow((str(path), key, source, kind, library, width, height, int(alpha),
                         round(loss, 5), axis))
print('Checked', len(paths), 'distinct installed splash paths.')
