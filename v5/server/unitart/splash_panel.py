"""Registered, lossless delivery for new fully painted splash panels."""

from hashlib import sha256
import json
from pathlib import Path

import numpy as np
from PIL import Image

FIELD = '_offlineSplashDelivery'
OPAQUE_PANEL = 'opaque-panel-v1'


def delivery_mode(spec):
    mode = spec.get(FIELD)
    if mode not in (None, OPAQUE_PANEL):
        raise ValueError(f'Unknown splash delivery version: {mode}')
    return mode


def run_mode(directory):
    directory = Path(directory)
    spec, look = directory / 'spec.json', directory / 'look.json'
    if spec.is_file():
        return delivery_mode(json.loads(spec.read_text()))
    if look.is_file():
        envelope = json.loads(look.read_text())
        look_data = envelope.get('look')
        if isinstance(look_data, dict) and isinstance(look_data.get('spec'), dict):
            return delivery_mode(look_data['spec'])
        if isinstance(envelope.get('spec'), dict):
            return delivery_mode(envelope['spec'])
    return None


def raster(path):
    with Image.open(path) as source:
        if source.format != 'PNG' or 'A' not in source.getbands():
            raise ValueError('The painted splash and transparent faces require a native PNG with alpha')
        return np.asarray(source.convert('RGBA'))


def ranges(mask):
    edges = np.diff(np.r_[False, mask, False].astype(np.int8))
    return list(zip(np.flatnonzero(edges == 1), np.flatnonzero(edges == -1), strict=True))


def layout(rgba):
    """Find the authored divider and validate the original opacity of both panels."""
    height, width = rgba.shape[:2]
    r, g, b, a = np.moveaxis(rgba.astype(np.int16), -1, 0)
    cyan = (g >= 130) & (b >= 150) & (g - r >= 60) & (b - r >= 60) & (abs(g - b) <= 85) & (a > 40)
    narrow = max(4, round(.025 * width))
    candidates = [(start, end) for start, end in ranges(cyan.mean(0) >= .90)
                  if .55 * width < start < end < .90 * width and end - start <= narrow
                  and cyan[:3, start:end].any() and cyan[-3:, start:end].any()]
    if len(candidates) != 1:
        raise ValueError('Expected one narrow cyan splash divider reaching the top and bottom')
    start, end = candidates[0]
    # Only a long colour-continuous blend adjacent to the registered line
    # joins its crop bounds. The painting itself is neither keyed nor trimmed.
    near = (g >= 80) & (b >= 95) & (g - r >= 22) & (b - r >= 22) & (abs(g - b) <= 95) & (a > 40)
    joined = near.mean(0) >= .70
    left, right = int(start), int(end)
    while left > start - 3 and joined[left - 1]:
        left -= 1
    while right < end + 3 and joined[right]:
        right += 1
    if joined[left - 1] or joined[right]:
        raise ValueError('Cannot separate the splash divider fringe from the adjacent painting')
    if (a[:, :left] != 255).any():
        raise ValueError('The entire native left splash panel must already be fully opaque')
    painting = rgba[:, :left, :3]
    if not (painting != painting[0, 0]).any():
        raise ValueError('The opaque left splash panel contains only a solid colour')
    faces = a[:, right:]
    if not (faces == 0).any() or not (faces == 255).any():
        raise ValueError('The native faces column needs real transparency and opaque portrait pixels')
    bands = ranges((faces > 40).any(1))
    if (len(bands) != 4 or any(end - start < max(8, round(height * .05)) for start, end in bands)
            or any(np.count_nonzero(faces[start:end] == 0) < .05 * faces[start:end].size
                   or not (faces[start:end] == 255).any() for start, end in bands)
            or any(not (faces[before[1]:after[0]] == 0).all(1).any()
                   for before, after in zip(bands, bands[1:]))):
        raise ValueError('The native faces column needs four distinct portraits separated by transparent rows')
    return {'native_size': [width, height], 'crop': [0, 0, left, height], 'separator_px': [left, right - 1],
            'faces_bands': [[int(top), int(bottom) - 1] for top, bottom in bands]}


def validate_native(path):
    return layout(raster(path))


def sha(path):
    return sha256(Path(path).read_bytes()).hexdigest()


def proof(native, artwork):
    """Bind the exact crop to the admitted source and to delivered pixels."""
    rgba = raster(native)
    geometry = layout(rgba)
    left, top, right, bottom = geometry['crop']
    with Image.open(artwork) as result:
        if result.format != 'WEBP':
            raise ValueError('The painted splash must be delivered as WebP')
        actual = np.asarray(result.convert('RGBA'))
    if not np.array_equal(actual, rgba[top:bottom, left:right]):
        raise ValueError('The painted splash differs from the exact opaque native panel')
    return {'policy': OPAQUE_PANEL, **geometry, 'native_sha256': sha(native),
            'delivery_sha256': sha(artwork)}
