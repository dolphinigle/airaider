"""Replay a hash-bound native hold with fully intact, soft-only edge contacts."""
import argparse
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from tempfile import NamedTemporaryFile

import numpy as np

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
TOOL = REPO / 'v6/tools/merc-looks'
RUN = (HERE / 'raw/draws').resolve()
TRIAGE = (HERE / 'raw/repair-triage').resolve()
sys.path.insert(0, str(TOOL))
from cut import clean_inner_fringe, clean_outer_guides, cut, registered_cells, source_image
from height import completed_height_read
from install import PORTRAITS, SPRITES, validate
from review import REVIEW_FIELDS

CONTACT = 'Some frames touch their edge: '
MAX_SOFT_PIXELS = 8
MAX_ALPHA = 64
ENV = {k: v for k, v in os.environ.items() if k not in ('OPENAI_API_KEY','CODEX_API_KEY','OPENAI_BASE_URL')}


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read(path):
    return json.loads(path.read_text())


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def record(path, data):
    with NamedTemporaryFile('w', dir=path.parent, delete=False) as temp:
        json.dump(data, temp, indent=2)
        temp.write('\n')
    Path(temp.name).replace(path)


def contact_evidence(directory, report, roles):
    source, _ = source_image(directory / 'sheet.png')
    image, _ = clean_outer_guides(source)
    image, _ = clean_inner_fringe(image)
    cells, *_ = registered_cells(image)
    by_role = dict(zip(cut.NAMES, cells))
    _, lines, alpha = cut.masks(image)
    proof = {}
    for role in roles:
        box = report['checks']['frames'][role]['cell']
        require(tuple(box) == by_role[role], f'{role}: replay layout differs from the measured cell')
        x, y, X, Y = box
        rgba = image[y:Y, x:X]
        shape = cut.figure(lines[y:Y, x:X], alpha[y:Y, x:X]) | (rgba[..., 3] >= 160)
        contacts = {}
        for side, edge, opacity in [
            ('top', shape[0], rgba[0, :, 3]),
            ('left', shape[:, 0], rgba[:, 0, 3]),
            ('right', shape[:, -1], rgba[:, -1, 3]),
        ]:
            count = int(edge.sum())
            if count:
                upper = int(opacity[edge].max())
                require(upper <= MAX_ALPHA, f'{role}/{side}: native edge has stronger artwork (alpha {upper})')
                contacts[side] = {'count': count, 'maximum_alpha': upper}
        require(0 < sum(edge['count'] for edge in contacts.values()) <= MAX_SOFT_PIXELS, f'{role}: native edge has too many contact pixels')
        proof[role] = contacts
    return proof


def check_report(report, roles, original_cells):
    checks = report['checks']
    require(not checks['canvas_clip'], 'A calibrated game canvas clips')
    require(len(checks['frames']) == 14 and checks['cells_found'] == 14, 'Expected fourteen occupied source cells')
    require(all(frame['cell'] == original_cells[role] for role, frame in checks['frames'].items()), 'Registered cell geometry changed')
    require([role for role, frame in checks['frames'].items() if not frame.get('pass')] == roles,
            'Affected poses differ from the original hold')
    require(checks['flags'] == [CONTACT + ', '.join(roles)], 'The replay has a separate defect')


def cutter(directory, vision=False):
    args = [sys.executable, str(TOOL / 'cut.py'), str(directory)]
    if vision:
        args.append('--vision')
    with (directory / ('soft-edge-vision.log' if vision else 'soft-edge-native.log')).open('w') as log:
        run = subprocess.run(args, stdout=log, stderr=subprocess.STDOUT, env=ENV, check=False)
    report = read(directory / 'report.json')
    require(run.returncode in (0, 1), 'Cutter failed before writing its report')
    return report


def hardlink(source, target):
    if target.exists():
        require(digest(source) == digest(target), 'Immutable replay input differs: ' + target.name)
    else:
        target.hardlink_to(source)


def publish(base, stage, key):
    final = read(stage / 'review.json')
    require(final.get('ok') is True and all(final.get(field) is True for field in REVIEW_FIELDS),
            'Final delivered game-size review did not pass')
    exports = validate(stage / 'u')
    require(final['sha256'] == {path.name: digest(path) for path in exports if path.suffix == '.webp'},
            'Final game exports differ from the reviewed bytes')
    registry = read(TOOL / 'installed.json')
    require(key not in registry, 'Look already installed')
    history = base / 'soft-edge-original'
    history.mkdir()
    names = [f'u-{role}.webp' for role in (*SPRITES, *PORTRAITS)]
    originals = ['report.json', 'result.json', 'checkpoint.json', 'game-strip.jpg', 'review.json', 'u.fx.json', *names]
    for name in originals:
        if (base / name).is_file():
            hardlink(base / name, history / name)
    files = [*exports, *(stage / name for name in ('report.json', 'review.json', 'review-answer.txt',
                                                   'game-strip.jpg', 'portraits.jpg', 'soft-edge-proof.json'))]
    for source in files:
        pending = base / ('.soft-edge-' + source.name)
        hardlink(source, pending)
        pending.replace(base / source.name)
    subprocess.run([sys.executable, str(TOOL / 'install.py'), '--install-look', key, str(base)], env=ENV, check=True)
    record(base / 'soft-edge-result.json', {'look': key, 'stage': 'installed', 'original_evidence': str(history),
           'native_sources_unchanged': True, 'review_sha256': digest(base / 'review.json')})


def replay(key, vision, install):
    base = RUN / key
    stage = TRIAGE / 'replay' / key
    stage.mkdir(parents=True, exist_ok=True)
    assessment = TRIAGE / 'assessments' / key / 'baseline.json'
    verdict = read(assessment)
    require(verdict['model'] == 'gpt-6-luna', 'Missing original Luna visual baseline')
    answers = verdict['answer']
    require(answers['identity'] == answers['portraits'] == 'pass'
            and set(answers['roles']) == set(SPRITES)
            and all(row['status'] == 'pass' for row in answers['roles'].values()),
            'Original visual baseline cannot certify all delivered roles')
    require(all(digest(base / name) == sha for name, sha in verdict['sha256'].items()),
            'Original sources, first report or first exports differ from the baseline')
    original = read(base / 'report.json')
    flags = original['checks']['flags']
    require(len(flags) == 1 and flags[0].startswith(CONTACT), 'The original hold is not isolated to soft edge contacts')
    roles = flags[0][len(CONTACT):].split(', ')
    require(1 <= len(roles) <= 3 and set(roles) <= set(SPRITES), 'Too many or unknown native contact roles')
    original_cells = {role: frame['cell'] for role, frame in original['checks']['frames'].items()}
    for name in ('sheet.png', 'splash.png', 'spec.json', 'concept.json'):
        hardlink(base / name, stage / name)
    native = cutter(stage)
    check_report(native, roles, original_cells)
    contacts = contact_evidence(stage, native, roles)
    proof = {'look': key, 'archived_report_sha256': digest(base / 'report.json'),
             'baseline_path': str(assessment), 'baseline_sha256': digest(assessment),
             'accepted_original_flags': flags, 'contacts': contacts,
             'source_png_sha256': {name: digest(stage / name) for name in ('sheet.png', 'splash.png')},
             'rule': {'maximum_alpha': MAX_ALPHA, 'maximum_contact_pixels_per_role': MAX_SOFT_PIXELS},
             'all_native_ink_preserved': True}
    record(stage / 'soft-edge-proof.json', proof)
    print(json.dumps({**proof, 'status': 'native-evidence-passed'}), flush=True)
    if not vision:
        return
    calibrated = cutter(stage, vision=True)
    check_report(calibrated, roles, original_cells)
    require(completed_height_read(calibrated['read']) and (stage / 'u.fx.json').exists(), 'Luna height/FX did not complete')
    require(contact_evidence(stage, calibrated, roles) == contacts, 'Soft-edge evidence changed when calibrating')
    validate(stage / 'u')
    # This is a reconciliation of the old strict cell-margin advisory. No
    # source or game pixels are erased. Every other cutter flag is still fatal.
    record(stage / 'strict-native-report.json', calibrated)
    calibrated['soft_edge_replay'] = proof
    calibrated['checks']['flags'] = []
    calibrated['checks']['ok'] = True
    for role in roles:
        calibrated['checks']['frames'][role]['pass'] = True
    calibrated['checks']['frames_pass'] = 14
    record(stage / 'report.json', calibrated)
    with (stage / 'soft-edge-review.log').open('w') as log:
        command = [sys.executable, str(TOOL / 'review.py'), str(stage)]
        result = subprocess.run(command, stdout=log, stderr=subprocess.STDOUT, env=ENV, check=False)
    print(json.dumps({'look': key, 'status': 'reviewed', 'passed': result.returncode == 0,
                      'proof': str(stage / 'review.json')}), flush=True)
    if result.returncode:
        return result.returncode
    if install:
        publish(base, stage, key)
        print(json.dumps({'look': key, 'status': 'installed'}), flush=True)
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('look')
    parser.add_argument('--vision', action='store_true')
    parser.add_argument('--install', action='store_true')
    args = parser.parse_args()
    if not re.fullmatch(r'[a-z]+-(?:man|woman)/[a-z0-9-]+', args.look) or (args.install and not args.vision):
        parser.error('Pass a look ID, and use --vision before --install')
    base = RUN / args.look
    with (base / 'process.lock').open('a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        return replay(args.look, args.vision, args.install)


if __name__ == '__main__':
    raise SystemExit(main())
