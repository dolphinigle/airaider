"""Select combat looks that have no image sources or unresolved draw attempts."""
import argparse
from collections import Counter
from contextlib import ExitStack
from datetime import datetime, timezone
import fcntl
from hashlib import sha256
import json
from pathlib import Path
import subprocess

from inventory import PILOT, PRODUCTION, TOOLS, VERSIONED, load

HERE = Path(__file__).resolve().parent
NATIVE_SOURCES = ('splash.png', 'sheet.png', 'splash.candidate.png', 'sheet.candidate.png')
PREPARATION_FILES = {
    'spec.json', 'concept.json', 'splash-prompt.txt', 'sheet-prompt.txt',
    'template.png', 'prepare.log', 'draw.lock', 'process.lock',
}


def lock(path, stack, mode='a'):
    handle = stack.enter_context(path.open(mode))
    fcntl.flock(handle, fcntl.LOCK_EX | fcntl.LOCK_NB)


def classify(key, installed, catalog):
    if key in installed or catalog[key].get('legacyKey'):
        return 'installed_or_stock'
    work = PRODUCTION / key
    pilot = PILOT / key
    preserved = (work, pilot, *(root / key for root in VERSIONED.values()))
    if any((folder / file).exists() for folder in preserved for file in NATIVE_SOURCES):
        return 'native_source_preserved'
    if any(work.parent.glob(f'{work.name}.attempt*')):
        return 'prior_attempt_needs_recovery'
    files = {file.name for folder in preserved if folder.is_dir() for file in folder.iterdir()}
    if any(name.endswith('.hold') for name in files):
        return 'moderation_or_source_hold'
    if any(name.endswith(('.attempt', '-request.json')) for name in files):
        return 'unresolved_draw_attempt'
    if any(name.endswith('.limit') for name in files):
        return 'previous_provider_limit'
    if files - PREPARATION_FILES:
        return 'other_receipt_needs_recovery'
    return 'undrawn_prepared' if files else 'new'


def select(limit):
    installed = load(TOOLS / 'installed.json')
    catalog = load(TOOLS / 'looks.json')
    mapping = load(TOOLS / 'style-mapping.json')
    eligible = []
    excluded = {}
    counts = Counter()
    for group, skills in mapping['tables'].items():
        for skill, styles in skills.items():
            for style, (ids, *_assignments) in styles.items():
                if len(ids) < 6 or any(key not in installed for key in ids[6:]):
                    raise ValueError(f'Expected six mapped slots and only installed additions for {group}/{skill}/{style}.')
                group_key = '\0'.join((group, skill, style)).encode()
                current = sum(
                    bool(key and all((PILOT / key / role).is_file() for role in ('splash.png', 'sheet.png')))
                    or bool(key and installed.get(key, {}).get('portraitReview') == 'pending')
                    for key in ids
                )
                order = sha256(group_key).digest()
                for slot, key in enumerate(ids):
                    if key is None:
                        counts['installed_or_stock'] += 1
                        continue
                    state = classify(key, installed, catalog)
                    counts[state] += 1
                    if state in ('new', 'undrawn_prepared'):
                        eligible.append((current, slot, order, key, state))
                    elif state not in ('installed_or_stock', 'native_source_preserved'):
                        excluded[key] = state
    eligible.sort()
    selected = eligible[:limit]
    return (
        {'mapped_eligible': len(eligible), 'image_calls': 2 * len(selected),
         'counts': dict(sorted(counts.items())), 'recovery_holds': dict(sorted(excluded.items())),
         'selected': [key for _, _, _, key, _ in selected]},
        [key for _, _, _, key, state in selected if state == 'undrawn_prepared'],
    )


def archive_preparation(key, receipt_dir):
    work = PRODUCTION / key
    with ExitStack() as stack:
        for filename in ('process.lock', 'draw.lock'):
            if (work / filename).exists():
                lock(work / filename, stack, 'r')
        if {file.name for file in work.iterdir()} - PREPARATION_FILES:
            raise ValueError(f'Draw or recovery files appeared in {work}')
        archive = receipt_dir / 'undrawn-preparation' / key
        archive.parent.mkdir(parents=True, exist_ok=True)
        work.rename(archive)


def launch(args):
    pause = PRODUCTION / 'pause'
    with ExitStack() as stack:
        lock(PRODUCTION / 'cohort.lock', stack)
        if (PRODUCTION / 'active-cohort.json').exists():
            raise ValueError('An active cohort receipt needs inspection.')
        if pause.exists():
            if args.resume_reason is None or args.resume_reason != load(pause).get('reason'):
                raise ValueError('Production paused. Resume only with its exact recorded reason.')
        elif args.resume_reason is not None:
            raise ValueError('The expected pause is absent.')
        plan, prepared = select(args.limit)
        if len(plan['selected']) != args.limit:
            raise ValueError(f'Requested {args.limit} looks with only {len(plan["selected"])} eligible.')
        stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
        receipt_dir = HERE / 'raw' / 'production-cohorts' / stamp
        receipt_dir.mkdir(parents=True)
        (receipt_dir / 'plan.json').write_text(json.dumps(plan, indent=2) + '\n')
        for key in prepared:
            archive_preparation(key, receipt_dir)
        backup = receipt_dir / 'prior-pause.json'
        if pause.exists():
            pause.rename(backup)

    operator = PRODUCTION.parent.parent / 'launch-production.sh'
    try:
        subprocess.run(['bash', str(operator), '--workers', str(args.workers), *plan['selected']], check=True)
    except (OSError, subprocess.CalledProcessError):
        if backup.exists() and not pause.exists():
            pause.write_bytes(backup.read_bytes())
        raise
    print(receipt_dir)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--limit', type=int, default=8, help='Exact cohort size when launching')
    parser.add_argument('--workers', type=int, default=3, choices=(1, 2, 3))
    parser.add_argument('--launch', action='store_true', help='Start the finite subscription cohort')
    parser.add_argument('--resume-reason', help='Exact reason in the active pause receipt')
    args = parser.parse_args()
    if args.limit < 1:
        parser.error('Use a positive cohort size.')
    if args.resume_reason is not None and not args.launch:
        parser.error('--resume-reason requires --launch.')
    try:
        if args.launch:
            launch(args)
        else:
            plan, _ = select(args.limit)
            print(json.dumps(plan, indent=2))
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        parser.exit(75, f'{error}\n')


if __name__ == '__main__':
    main()
