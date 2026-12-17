#!/usr/bin/env python3
"""Admit one opaque subscription PNG into the offline splash delivery contract."""

import argparse
from hashlib import sha256
from io import BytesIO
import json
import os
from pathlib import Path
import sys
from tempfile import TemporaryDirectory

import numpy as np
from PIL import Image

unitart = Path(os.environ.get('AIRAIDER_UNITART', Path(__file__).resolve().parents[2] / 'v5/server/unitart'))
if not all((unitart / name).is_file() for name in ('magenta_key.py', 'splash_panel.py')):
    raise SystemExit(f'Unit art runtime is incomplete at {unitart}')
sys.path.insert(0, str(unitart.resolve()))
from magenta_key import key_sheet
from splash_panel import OPAQUE_PANEL, guide_tone, ranges, raster, run_mode, sha, validate_native

TRANSPORT = 'opaque-magenta-portraits-v1'


def convert(source):
    with Image.open(BytesIO(source)) as image:
        width, height = image.size
        if image.format != 'PNG' or abs(width - height) * 100 > height * 2:
            raise ValueError('Expected a native PNG square within two percent')
        original = np.asarray(image.convert('RGBA'))
    if (original[..., 3] != 255).any():
        raise ValueError('Expected a fully opaque provider canvas')

    r, g, b = np.moveaxis(original[..., :3].astype(np.int16), -1, 0)
    cyan = (g >= 130) & (b >= 150) & (g - r >= 60) & (b - r >= 60) & (abs(g - b) <= 85)
    candidates = [(left, right) for left, right in ranges(cyan.mean(0) >= .90)
                  if .55 * width < left < right < .90 * width and right - left <= max(4, round(.025 * width))
                  and cyan[:3, left:right].any() and cyan[-3:, left:right].any()]
    if len(candidates) != 1:
        raise ValueError('Expected one registered cyan divider')
    _, end = candidates[0]
    joined = guide_tone(r, g, b).mean(0) >= .70
    right = end
    while right < end + 3 and joined[right]:
        right += 1
    if joined[right]:
        raise ValueError('Cannot register the right side of the divider')

    faces = original[:, right:, :3]
    distance_squared = ((faces.astype(np.int32) - [255, 0, 255]) ** 2).sum(-1)
    if (distance_squared < 60 ** 2).mean() < .05:
        raise ValueError('Expected a magenta background around the four portraits')
    result = original.copy()
    keyed, _ = key_sheet(faces)
    # A divider pixel blended into the magenta key can leave an opaque rail.
    # Clear only first-column pixels whose original RGB follows the
    # guide-to-magenta blend and whose next two pixels form a keyed
    # magenta gutter. Leave any contact with the painted figure for cut.py.
    magenta = np.array([255, 0, 255])
    guide = original[:, right - 1, :3].astype(float)
    edge = faces[:, 0].astype(float)
    axis = guide - magenta
    blend = ((edge - magenta) * axis).sum(1) / np.maximum((axis ** 2).sum(1), 1)
    residual = np.linalg.norm(edge - (magenta + blend[:, None] * axis), axis=1)
    gutter = ((keyed[:, 1:3, 3] <= 20) & (distance_squared[:, 1:3] < 60 ** 2)).all(1)
    fringe = gutter & (keyed[:, 0, 3] > 20) & (blend >= .35) & (blend <= .65) & (residual <= 24)
    keyed[fringe, 0, 3] = 0
    result[:, right:] = keyed
    return result, int(right), int(fringe.sum())


def admit(work):
    prompt = work / 'splash-prompt.txt'
    spec = work / 'spec.json'
    source = work / 'splash.opaque-v1.png'
    proof = work / 'splash.opaque-v1.proof.json'
    candidate = work / 'splash.candidate.png'
    final = work / 'splash.png'
    if run_mode(work) != OPAQUE_PANEL:
        raise ValueError('Expected a prepared opaque-panel-v1 splash')
    lines = prompt.read_text().splitlines()
    if not lines or not lines[-1].startswith('Background:') or '#FF00FF' not in lines[-1]:
        raise ValueError('Expected a prepared magenta portrait Background line')
    inputs = ''.join(f'{sha(path)}  {path.name}\n' for path in (spec, prompt))
    if (work / 'splash.opaque-v1.inputs.sha256').read_text() != inputs:
        raise ValueError('Prepared splash inputs changed after the draw started')

    source_bytes = source.read_bytes()
    source_hash = sha256(source_bytes).hexdigest()
    checksum = work / 'splash.opaque-v1.source.sha256'
    source_record = f'{source_hash}  {source.name}\n'
    if checksum.exists():
        if checksum.read_text() != source_record:
            raise ValueError('Original provider PNG differs from its recorded checksum')
    elif proof.exists() or candidate.exists() or final.exists():
        raise ValueError('Existing opaque transport evidence lacks the original PNG checksum')
    else:
        with checksum.open('x') as record:
            record.write(source_record)
    result, right, fringe_pixels = convert(source_bytes)
    if candidate.exists() and final.exists():
        raise ValueError('Conflicting candidate and final splash')
    current = final if final.exists() else candidate
    with TemporaryDirectory(dir=work, prefix='.opaque-splash-') as temporary:
        staged = Path(temporary) / candidate.name
        Image.fromarray(result).save(staged, format='PNG')
        geometry = validate_native(staged)
        if geometry['separator_px'][1] + 1 != right:
            raise ValueError('Keying moved the registered portrait boundary')
        height = geometry['native_size'][1]
        panel = geometry['crop'][2]
        shorter, longer = sorted((4 * panel, 3 * height))
        if 100 * shorter < 95 * longer:
            raise ValueError('The painted splash loses more than five percent in a 3:4 game card')
        checked = current if current.exists() else staged
        if current.exists() and not np.array_equal(raster(current), result):
            raise ValueError('Existing splash differs from the exact keyed pixels')
        evidence = {
            'transport': TRANSPORT,
            'source': source.name,
            'source_sha256': source_hash,
            'spec_sha256': sha(spec),
            'prompt_sha256': sha(prompt),
            'keyed_sha256': sha(checked),
            'card_crop_loss': 1 - shorter / longer,
            'detached_divider_fringe_pixels_cleared': fringe_pixels,
            **geometry,
        }
        if proof.exists():
            if json.loads(proof.read_text()) != evidence:
                raise ValueError('Opaque splash proof conflicts with current inputs or output')
        elif current.exists():
            raise ValueError('Existing splash lacks its opaque transport proof')
        else:
            staged_proof = Path(temporary) / proof.name
            staged_proof.write_text(json.dumps(evidence, indent=2) + '\n')
            staged_proof.rename(proof)
        if not current.exists():
            staged.rename(candidate)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('work', type=Path)
    args = parser.parse_args()
    try:
        admit(args.work)
    except (OSError, ValueError) as error:
        parser.exit(65, f'{error}\n')
