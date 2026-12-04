"""List completed offline reviews with an isolated idle-pair defect."""
import argparse
import hashlib
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
TOOLS = REPO / 'v6/tools/merc-looks'
RUN = (HERE / 'raw/draws').resolve()
sys.path.insert(0, str(TOOLS))
from height import completed_height_read
from install import PORTRAITS, SPRITES
from repair import base_evidence
from review import REVIEW_FIELDS


def read(path):
    return json.loads(path.read_text())


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def candidate(work, installed):
    key = work.relative_to(RUN).as_posix()
    if key in installed or any((work / 'repair').glob('*/attempt')):
        return None
    result = read(work / 'result.json')
    review = read(work / 'review.json')
    if (result.get('stage') != 'review' or review.get('model') != 'gpt-6-luna'
        or review.get('ok') is not False or review.get('idle') is not False
        or any(review.get(field) is not True for field in REVIEW_FIELDS if field != 'idle')
        or any(pair != 'idle' for pair in review.get('near_duplicates', []))):
        return None
    if not mentions_weak_idle(review.get('notes', '')):
        return None
    report = read(work / 'report.json')
    checks = report['checks']
    if (checks.get('ok') is not True or checks.get('flags') or checks.get('canvas_clip') != []
        or checks.get('frames_pass') != 14 or not completed_height_read(report['read'])):
        return None
    spec = read(work / 'spec.json')
    if read(work / 'concept.json').get('id') != key:
        return None
    names = {f'u-{role}.webp' for role in (*SPRITES, *PORTRAITS)}
    hashes = review.get('sha256', {})
    if hashes.keys() != names or {file.name for file in work.glob('u-*.webp')} != names:
        return None
    try:
        base_evidence(work)
    except (OSError, ValueError, KeyError):
        return None
    fx = report.get('fx', {})
    return {'look': key, 'gear': spec['gear'].split('. Finish the carried tools', 1)[0],
            'body': spec['body'], 'outfit': spec['clothes'], 'review_note': review.get('notes', ''),
            'review_sha256': sha(work / 'review.json'), 'report_sha256': sha(work / 'report.json'),
            'fx_diagnostics': fx.get('flags', []), 'fx_clear': fx.get('ok') is True}


def mentions_weak_idle(note):
    simple = note.lower()
    return 'idle' in simple and any(word in simple for word in ('identical', 'similar', 'same', 'difference'))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--look', help='Check one known look without spending its edit')
    args = parser.parse_args()
    installed = read(TOOLS / 'installed.json')
    results = []
    for path in sorted(RUN.glob('*/*/review.json')):
        if args.look and path.parent.relative_to(RUN).as_posix() != args.look:
            continue
        if not (path.parent / 'result.json').is_file():
            continue
        try:
            result = candidate(path.parent, installed)
        except (OSError, ValueError, KeyError, TypeError):
            # Ignore unfinished or inconsistent receipts until explicitly reviewed.
            continue
        if result:
            results.append(result)
    print(json.dumps(results, indent=2))


if __name__ == '__main__':
    main()
