#!/usr/bin/env python3
"""Measure E-0488 held exports and source contacts without changing the artifacts."""

import json
from collections import Counter
from pathlib import Path
import re
import sys

import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
BASE = next((REPO / 'experiments').glob('E-0488-*')) / 'raw/e0487-v1'
sys.path.insert(0, str(REPO / 'v6/tools/merc-looks'))

import cut
from install import digest, load
import sprite_review as review


def span(values):
    positions = np.flatnonzero(values)
    return [int(positions[0]), int(positions[-1])] if len(positions) else []


def sheet_contacts(directory, checks):
    im, _ = cut.sheet_image(directory / 'sheet.png')
    im, outer_clean = cut.clean_outer_guides(im)
    im, _ = cut.clean_inner_fringe(im)
    cells, _, _, _, _ = cut.registered_cells(im)
    cyan, lines, alpha = cut.cut.masks(im)
    contacts = {}
    for role, (x, y, right, bottom) in zip(cut.cut.NAMES, cells):
        row = checks['frames'][role]
        if row['cell'] != [x, y, right, bottom]:
            raise ValueError(f'{directory}: different coordinates for {role}')
        if row.get('pass'):
            continue
        rgba = im[y:bottom, x:right]
        figure = cut.cut.figure(lines[y:bottom, x:right], alpha[y:bottom, x:right])
        shape = figure | (rgba[..., 3] >= 160)
        contacts[role] = {}
        for side, mask, opacity in (('top', shape[0], rgba[0, :, 3]),
                                    ('left', shape[:, 0], rgba[:, 0, 3]),
                                    ('right', shape[:, -1], rgba[:, -1, 3])):
            values = opacity[mask]
            if values.size:
                contacts[role][side] = {'pixels': int(values.size), 'max_alpha': int(values.max()),
                                        'opaque_pixels': int((values >= 160).sum()), 'span': span(mask)}
    return {'contacts': contacts, 'outer_clean': outer_clean,
            'bottom_cyan_runs_px': cut.cut.bands(np.flatnonzero(cyan[-2:].any(0)))}


def splash_alpha(directory):
    names = ('splash.png', 'u-splash.webp')
    result = {}
    for name in names:
        with Image.open(directory / name) as im:
            alpha = np.asarray(im.getchannel('A'))
            result[name] = {'min': int(alpha.min()), 'max': int(alpha.max()),
                            'zero_pixels': int((alpha == 0).sum()), 'pixels': int(alpha.size),
                            'max_value_pixels': int((alpha == alpha.max()).sum())}
    return result


def diagnostic_answer(text):
    try:
        return json.loads(text), None
    except json.JSONDecodeError:
        corrected, count = re.subn(r'("glow":\[\[[\d.,]+\]\]\})(?=,"sources":)', r'\1]', text)
        if count != 1:
            raise
        return json.loads(corrected), 'Inserted the missing items array close for diagnostic parsing'


def attack_checks(directory, fx):
    receipt = load(directory / 'sprite-read.json')
    answer, note = diagnostic_answer(receipt['answer'])
    cell = answer['cells']['attack']
    for item in cell['items']:
        swing = item.get('swing')
        if isinstance(swing, list) and len(swing) == 1 and isinstance(swing[0], list):
            item['swing'] = swing[0]
            note = 'Unwrapped a singleton array around the swing pair for diagnostic parsing'
    path = directory / 'u-attack.webp'
    with Image.open(path) as im:
        mask = np.asarray(im.getchannel('A')) > 40
    h, w = mask.shape
    yy, xx = np.where(mask)
    distance = distance_transform_edt(~mask)
    tolerance = .02 * max(int(yy.max() - yy.min()), int(xx.max() - xx.min()))

    def pixel_distance(values):
        if not isinstance(values, list) or len(values) != 2:
            return None
        x, y = values
        return round(float(distance[min(h - 1, int(h * y / 10)), min(w - 1, int(w * x / 10))]), 2)

    result = {'visual_failures': [flag for flag in review.FIELDS if answer.get(flag) is not True],
              'visual_notes': answer.get('notes'), 'diagnostic_parse': note,
              'mask_tolerance_px': round(tolerance, 2),
              'point_mask_distances_px': {key: pixel_distance(value) for key, value in cell['points'].items()},
              'item_mask_distances_px': [{key: pixel_distance(item[key]) for key in review.ITEM_POINTS if key in item}
                                         for item in cell['items']]}
    try:
        frame, flags = fx.check('attack', path, review.fractions(cell))
        result.update(fx_flags=flags, required_point_fallbacks=frame['points'].get('_fallback', []),
                      main_strike_ok=any(it['slot'] == 'main' and it['ok'] for it in frame['items']))
    except (TypeError, ValueError, KeyError) as error:
        result['attack_schema_error'] = str(error)
    return result


def audit():
    records = {}
    fx = review.fx_module()
    artifacts = ('splash.png', 'sheet.png', 'report.json', 'sprite-cut-report.json',
                 'result.json', 'sprite-review.log', 'review.json', 'sprite-read.json')
    for result in sorted(BASE.glob('*/*/result.json')):
        first = load(result)
        if first['stage'] == 'verified':
            continue
        directory = result.parent
        row = {'sha256': {name: digest(directory / name) for name in artifacts if (directory / name).is_file()}}
        if first['stage'] in ('splash', 'sheet'):
            role = first['stage']
            row.update(category='missing-source', missing_role=role,
                       provider_block='moderation_blocked' in (directory / f'{role}.hold').read_text())
        else:
            last = (directory / 'sprite-review.log').read_text().strip().splitlines()[-1]
            checks = load(directory / 'report.json')['checks']
            row['result'] = last.rsplit('/', 1)[-1] if 'u-splash.webp:' in last else last
            if last.startswith('Native art layout'):
                row.update(category='native-layout', flags=checks['flags'])
                if any(flag.startswith(('Some frames touch', 'A cyan line')) for flag in checks['flags']):
                    row.update(sheet_contacts(directory, checks))
                if 'The splash touches its edge or the line' in checks['flags']:
                    row['splash'] = checks['splash']['splash']
            elif 'u-splash.webp:' in last:
                row.update(category='export-alpha', alpha=splash_alpha(directory))
            elif last.startswith('Sprite review held'):
                saved = load(directory / 'review.json')
                row.update(category='combined-review', notes=saved['notes'],
                           visual_failures=[flag for flag in review.FIELDS if saved.get(flag) is not True],
                           scale=load(directory / 'report.json').get('standing_scale_resolution'))
            else:
                row.update(category='read-validation', attack=attack_checks(directory, fx))
        records[str(directory.relative_to(BASE))] = row
    return {'categories': Counter(row['category'] for row in records.values()), 'looks': records}


if __name__ == '__main__':
    print(json.dumps(audit(), indent=2))
