#!/usr/bin/env python3
"""Run the two untouched restraint cases with the larger reviewed visual strip."""

import argparse
from contextlib import redirect_stdout
from html import escape
from importlib import import_module
import io
import json
from pathlib import Path
import shutil
import sys

from PIL import Image

import pilot

followup = import_module('pilot-followup')
SCRIPT = Path(__file__).resolve()
CASES = SCRIPT.with_name('pilot-grounded-looks.json')
VIEW_CHECK = SCRIPT.with_name('check-grounded-visual.py')
SECOND = followup.RUN
RUN = SECOND.with_name('first-attempt-pilot-v3-r2')
PLAN = RUN / 'plan.json'
VIEW = 'grounded-visual-v1'
IMAGE = 'sprite-visual.png'
LAYOUT = 'sprite-visual-layout.json'
SECOND_END = 'b00b5d1e7a9edafdbca2267a5c7346abd7f60f4eb7073f5a54a73113f8f99900'
read, hashes, digest, once = pilot.read, pilot.hashes, pilot.digest, pilot.once
original_gallery = pilot.gallery


def evidence():
    if digest(SECOND / 'finished.json') != SECOND_END:
        raise ValueError('Second pilot terminal changed')
    return {**followup.evidence(), 'second_terminal_sha256': SECOND_END}


def roster():
    looks = read(CASES)
    first_two = {row['id'] for groups in (pilot.read(pilot.CASES), read(followup.CASES))
                 for rows in groups.values() for row in rows}
    inventory = read(pilot.DRAIN)
    if digest(pilot.DRAIN) != pilot.DRAIN_SHA or set(looks) != {'merc', 'thrall'} or looks['merc']:
        raise ValueError('The larger-view pilot contains thralls only from the untouched ledger')
    cases = looks['thrall']
    keys = {row['id'] for row in cases}
    if (len(keys) != 2 or len(cases) != 2 or keys & first_two
            or not keys <= set(inventory['thrall']['untouched_ids'])
            or {row['weight'] for row in cases} != {'light', 'middle'}):
        raise ValueError('Expected two fresh light and middle captive cases')
    catalog = read(pilot.REPO / pilot.tool_path('thrall') / 'looks.json')
    for row in cases:
        restraint = catalog[row['id']]['restraint']
        if any(restraint[key] != row[key] for key in ('weight', 'signature')):
            raise ValueError(f"{row['id']}: authored gear changed")
    return looks


def untouched(cases):
    followup.untouched(cases)
    evidence()
    if any((SECOND / 'thrall' / row['id']).exists() for row in cases['thrall']):
        raise ValueError('A second-pilot source or preparation overlaps')


def dependencies():
    return (*followup.dependencies(), SCRIPT.relative_to(pilot.REPO), CASES.relative_to(pilot.REPO),
            VIEW_CHECK.relative_to(pilot.REPO))


def freeze_review_fixtures():
    files = followup.freeze_receipt_fixtures()
    raw = pilot.HERE / 'raw'
    case_dirs = (SECOND / 'thrall/westerner-man/thrall-cooking-2', SECOND / 'thrall/catkin-woman/thrall-mining-3')
    names = [path for directory in case_dirs for path in sorted(directory.rglob('*')) if path.is_file()]
    names.extend(raw / 'combined-review-keyed-v1' / variant / 'sprite-review-prompt.txt'
                 for variant in ('merc-normal', 'merc-standing', 'thrall-normal', 'thrall-standing'))
    keyed = SECOND / 'merc/northerner-woman/weapon-and-shield-4'
    receipt = read(keyed / 'sprite-read.json')
    names.extend(keyed / name for name in (*receipt['sources'], *receipt['sha256'], *receipt['images'],
                 'sprite-read.json', 'sprite-cut-report.json', 'sprite-review-prompt.txt'))
    for source in names:
        try:
            relative = source.relative_to(raw)
        except ValueError:
            relative = source.relative_to(raw.resolve())
        name = str(raw.relative_to(pilot.REPO) / relative)
        target = pilot.RUNTIME / name
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)
        files[name] = digest(source.resolve())
        if digest(target) != files[name] or digest(source.resolve()) != files[name]:
            raise ValueError(f'Frozen sprite fixture changed while copying: {name}')
    return files


def capture():
    cases = roster()
    pilot.stopped_units()
    untouched(cases)
    files = pilot.freeze()
    fixtures = freeze_review_fixtures()
    rendered = {row['id']: row for row in read(followup.GEAR_RENDER)}
    looks = {'merc': {}, 'thrall': {row['id']: followup.prepare('thrall', row['id'], rendered[row['id']])
                                  for row in cases['thrall']}}
    plan = {'at': pilot.trial.timestamp(), 'source_sha256': files, 'looks': looks,
            'publication_sha256': {str(path): files[str(path)] for path in pilot.publication_code()},
            'initial_evidence': evidence(), 'review_format': followup.FORMAT, 'visual_view': VIEW,
            'thrall_profile': followup.PROFILE, 'receipt_fixtures_sha256': fixtures,
            'maximum_image_calls': 4, 'maximum_luna_reads': 2}
    once(PLAN, plan)
    print(digest(PLAN), flush=True)


def check_plan(expected):
    plan = read(PLAN)
    if ((plan['maximum_image_calls'], plan['maximum_luna_reads']) != (4, 2)
            or plan['visual_view'] != VIEW or plan['initial_evidence'] != evidence()
            or digest(PLAN) != expected or hashes(pilot.RUNTIME, plan['source_sha256']) != plan['source_sha256']
            or hashes(pilot.RUNTIME, plan['receipt_fixtures_sha256']) != plan['receipt_fixtures_sha256']
            or hashes(pilot.REPO, plan['publication_sha256']) != plan['publication_sha256']):
        raise ValueError('The reviewed two-look capture or procedure changed')
    cases = roster()
    for kind in pilot.KINDS:
        if list(plan['looks'][kind]) != [row['id'] for row in cases[kind]]:
            raise ValueError(f'{kind}: look list changed after preparation')
        for key, item in plan['looks'][kind].items():
            if hashes(RUN / kind / key, item['inputs']) != item['inputs']:
                raise ValueError(f'{key}: prepared bytes changed')
    return plan


def check_view(work, staged):
    followup.check_response(work)
    if (staged['visual_view'] != VIEW or staged['image_order'][0] != IMAGE
            or set(staged['image_order']) != set(staged['images']) or 'game-strip.jpg' in staged['images']
            or len(staged['images']) not in (5, 6)
            or digest(work / IMAGE) != staged['images'][IMAGE]
            or digest(work / LAYOUT) != staged['visual_layout_sha256']):
        raise ValueError('The larger ungridded review image or layout evidence is missing')
    with Image.open(work / IMAGE) as image:
        if image.format != 'PNG' or image.width * image.height > 1_150_000:
            raise ValueError('The approved higher-resolution clean view exceeds its pixel budget')


def phase(work, name, command):
    if name == 'sprite-review':
        check_view(work, read(work / 'sprite-prepared.json'))
    return followup.original_phase(work, name, command)


def preflight(expected):
    with redirect_stdout(io.StringIO()):
        pilot.preflight(expected)
    folder = RUN / 'offline-preflight'
    work = folder / 'thrall-normal'
    check_view(work, read(work / 'sprite-read.json'))
    result = pilot.command(sys.executable, pilot.RUNTIME / VIEW_CHECK.relative_to(pilot.REPO),
                           '--output', RUN / 'grounded-view-preflight', capture_output=True)
    log = RUN / 'grounded-view-preflight.log'
    log.write_text(result.stdout)
    marker = RUN / 'preflight.json'
    proof = {**read(marker), 'grounded_view_log_sha256': digest(log)}
    pilot.producer.marker(marker, proof)
    print(digest(marker), flush=True)


def gallery(plan):
    index = original_gallery(plan)
    html = RUN / 'index.html'
    page = html.read_text()
    for key, row in index['thrall'].items():
        work = RUN / 'thrall' / key
        if not (work / IMAGE).is_file():
            continue
        for name in (IMAGE, LAYOUT):
            row['files_sha256'][str((work / name).relative_to(RUN))] = digest(work / name)
        relative = escape(str(work.relative_to(RUN)))
        page = page.replace(f'<img alt="game-strip.jpg" src="{relative}/game-strip.jpg">',
                            f'<img alt="Exact visual read view" src="{relative}/{IMAGE}">'
                            f'<p><a href="{relative}/{LAYOUT}">Exact visual view layout</a></p>')
    pilot.producer.marker(RUN / 'receipt-index.json', index)
    html.write_text(page)
    return index


def configure():
    # Keep the original two pilot launchers and all their artifacts immutable.
    pilot.RUN = followup.RUN = RUN
    pilot.RUNTIME, pilot.PLAN = RUN / 'runtime', PLAN
    pilot.roster, pilot.check_untouched = roster, untouched
    pilot.dependency_roots, pilot.check_plan, pilot.gallery = dependencies, check_plan, gallery
    pilot.producer.run_phase = phase


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('action', choices=('roster', 'capture', 'preflight', 'run', 'status'))
    parser.add_argument('plan_sha', nargs='?')
    parser.add_argument('preflight_sha', nargs='?')
    args = parser.parse_args()
    configure()
    if args.action == 'roster':
        print(json.dumps(roster(), indent=2))
    elif args.action == 'capture':
        capture()
    elif args.action == 'preflight':
        preflight(args.plan_sha)
    elif args.action == 'run':
        p = read(RUN / 'preflight.json')
        if p['grounded_view_log_sha256'] != digest(RUN / 'grounded-view-preflight.log'):
            raise ValueError('Grounded-view preflight proof changed')
        return pilot.run(args.plan_sha, args.preflight_sha)
    else:
        print(json.dumps(read(RUN / 'finished.json', {'prepared': PLAN.exists(),
                         'started': (RUN / 'started.json').exists()}), indent=2))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
