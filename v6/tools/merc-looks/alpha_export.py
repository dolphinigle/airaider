"""Prove an alpha-254 splash crop against its native source before exact export."""

from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image

from cut import cut, source_image
from install import CutoutAlphaError, PORTRAITS, SPRITES, digest, replace_json, splash_delivery, validate_images

REPO = Path(__file__).resolve().parents[3]
EXPORTS = tuple(f'u-{role}.webp' for role in (*SPRITES, *PORTRAITS))
ALPHA_PROOF = 'splash-alpha-254.json'
ORIGINAL = 'u-splash.source-alpha254.webp'


def rgba(path):
    with Image.open(path) as source:
        return np.asarray(source.convert('RGBA'))


def encode_exact(path, pixels):
    Image.fromarray(pixels).save(path, 'WEBP', lossless=True, exact=True)
    if np.array_equal(rgba(path), pixels):
        return 'pillow-lossless-exact'
    tool = next((REPO / 'experiments').glob('E-0492-*/recovery-webp.c'), None)
    if tool is None:
        raise ValueError('Exact export requires the frozen E-0492 WebP encoder')
    with TemporaryDirectory(dir=path.parent, prefix='.alpha-encode-') as folder:
        encoder = Path(folder) / 'encoder'
        subprocess.run(['cc', '-O2', tool, '-lwebp', '-o', encoder], check=True)
        height, width = pixels.shape[:2]
        with path.open('wb') as output:
            subprocess.run([encoder, str(width), str(height)], input=pixels.tobytes(), stdout=output, check=True)
    if not np.array_equal(rgba(path), pixels):
        raise ValueError('Exact WebP changed pixels beyond alpha canonicalization')
    return f'libwebp-exact:{digest(tool)}'


def canonicalize_alpha(prefix):
    if splash_delivery(prefix) is not None:
        raise CutoutAlphaError('A painted splash must retain the native panel exactly')
    directory = prefix.parent
    target = directory / 'u-splash.webp'
    source = directory / 'splash.png'
    original = directory / ORIGINAL
    report = directory / ALPHA_PROOF
    if any((directory / name).exists() for name in
           ('sprite-read.json', 'sprite-read-inflight.json', 'review.json', ALPHA_PROOF, ORIGINAL)):
        raise ValueError('An earlier read or alpha derivation already exists')
    names = tuple(name for name in EXPORTS if name != target.name)
    before = {name: digest(directory / name) for name in (source.name, *EXPORTS)}
    pixels = rgba(target).copy()
    alpha = pixels[..., 3]
    if (alpha.min(), alpha.max()) != (0, 254):
        raise ValueError('Expected an exact left splash crop with alpha from 0 to 254')
    changed = alpha == 254
    with TemporaryDirectory(dir=directory, prefix='.alpha-candidate-') as temporary:
        folder = Path(temporary)
        native_pixels, _ = source_image(source)
        separator = cut.splash_gaps(native_pixels, folder)
        replay = folder / target.name
        if not replay.is_file() or not np.array_equal(rgba(replay), pixels):
            raise ValueError('Derived export does not match the exact left crop of the native splash')
        alpha[changed] = 255
        encoder = encode_exact(replay, pixels)
        for name in names:
            # The replay also writes portraits. Validate the original deliveries.
            local = folder / name
            local.unlink(missing_ok=True)
            local.symlink_to(directory / name)
        validate_images(folder / 'u')
        if before != {name: digest(directory / name) for name in before}:
            raise ValueError('Source or delivery changed during alpha derivation')
        shutil.copy2(target, original)
        replay.replace(target)
    replace_json(report, {
        'source_sha256': before[source.name], 'original_sha256': before[target.name],
        'canonical_sha256': digest(target), 'unchanged_exports': {name: before[name] for name in names},
        'pixels_changed': int(changed.sum()), 'encoder': encoder,
        'native_left_crop': {'separator_px': separator['separator_px'], 'alpha_range': [0, 254]},
    })


def validate_with_alpha(prefix):
    try:
        return validate_images(prefix)
    except CutoutAlphaError as error:
        if splash_delivery(prefix) is not None or not str(error).startswith(f'{prefix}-splash.webp:'):
            raise
        canonicalize_alpha(prefix)
        return validate_images(prefix)


def bound_alpha(directory):
    paths = (directory / ALPHA_PROOF, directory / ORIGINAL)
    present = [path for path in paths if path.is_file()]
    if present and len(present) != len(paths):
        raise ValueError('Missing first-attempt splash alpha evidence')
    return {path.name: digest(path) for path in present}
