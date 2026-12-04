"""Replay the extraction repairs for the two immutable E-0450 pilot sheets."""
import hashlib
import json
from pathlib import Path

import numpy as np
from PIL import Image


ROOT = Path(__file__).resolve().parent
SOURCE = {
    'wolfkin-man/ranged-6': '2983b5904a5a3f3f5a62531ec3e7cc0705165f70bdb7bb981fae08c8e9cdfeb4',
    'easterner-woman/tailoring-2': 'fc80cdac91131bb23086c48123210ac344cab360f955aa4d1615e38eb6a35c8e',
}


def remove_only_guide_columns(canvas, y, x, width, delta):
    sample = canvas[y:, x:x + width]
    red, green, blue, alpha = np.moveaxis(sample.astype('int16'), -1, 0)
    assert not np.any((alpha > 40) & ((green - red < delta) | (blue - red < delta)))
    sample[..., 3] = 0


def normalize_tailor(image):
    # The lossless mask records the pilot-specific short guide margins and outer
    # border cleanup. The source hash above binds the mask to the original artwork.
    with Image.open(ROOT / 'pilot-tailor-guide-mask.png') as source:
        verified_guide = np.asarray(source.convert('1'))
    assert verified_guide.shape == image.shape[:2]
    alpha = image[..., 3]
    alpha[(alpha <= 20) | verified_guide] = 0
    return image, {'matte_to_zero': 20, 'guide_mask': 'pilot-tailor-guide-mask.png',
                   'guide_pixels_cleared': int(verified_guide.sum())}


def main():
    for key, signature in SOURCE.items():
        source = ROOT / 'raw' / 'draws' / key
        png = source / 'sheet.png'
        assert hashlib.sha256(png.read_bytes()).hexdigest() == signature, f'{key} source differs'
        out = source / 'guide-normalized'
        out.mkdir(exist_ok=True)
        for name in ('splash.png', 'sheet.png', 'spec.json', 'concept.json'):
            target = out / ('original-sheet.png' if name == 'sheet.png' else name)
            if not target.exists():
                target.hardlink_to(source / name)
        before = np.asarray(Image.open(png))
        image = before.copy()
        if key == 'wolfkin-man/ranged-6':
            remove_only_guide_columns(image, 741, 566, 2, 50)
            metadata = {'windup_guide_columns': [566, 567]}
        else:
            image, metadata = normalize_tailor(image)
        changed = image[..., 3] != before[..., 3]
        assert np.array_equal(image[..., :3], before[..., :3])
        assert np.all(image[..., 3][changed] == 0)
        # This can re-emit identical data during replay while keeping any cut or review
        # result tied to the existing derivative bytes.
        result = out / 'sheet.png'
        if not result.exists():
            Image.fromarray(image).save(result)
        else:
            assert np.array_equal(np.asarray(Image.open(result)), image)
        (out / 'replay-normalization.json').write_text(json.dumps({
            'original_sha256': signature, 'alpha_pixels_cleared': int(changed.sum()), **metadata,
        }, indent=2) + '\n')


if __name__ == '__main__':
    main()
